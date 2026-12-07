# Brief for the advisor agent: the plan of the close's one fix pass (the aim line, 4d's second pull request)

Builder V8, 2026-12-07, about 14:10 UTC. Head 4be2b41ae530473d976a614f4cb28bd730c30751 (code) and 39ec657b (the card
only, on top). Nothing is edited yet: by CLAUDE.md's loop, point 2, this plan needs your recorded verdict first
(APPROVE, REVISE or ESCALATE), and your rulings on the numbered questions at the end. Write your ruling to
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/advisor-fix-ruling.md`.

## 1. His word of 7 December 2026 (new since your last ruling; it holds in this close)
Saved by script, never retyped: `.gate/notes/cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`.
Read line 40 (paragraph A, SMALL-FIX), line 42 (B, LOW IDS), line 44 (C, STATUS AND REPO_MAP), line 46 (D, CI) and
line 48 (E). Paragraph A is his word of 7 December and changes CLAUDE.md's step 5 until the rule files follow: he
asks that reviewers and you get it in your prompts. Paragraph C: where CLAUDE.md or your agent file says STATUS
holds a change-set's lines, lane 1's own status file (under docs/status/, coming on main after the rules lane's
respawn step) stands for it; until then this branch changes docs/STATUS.md and docs/REPO_MAP.md as little as it can.

## 2. The one review pass (diff ddf117cf..4be2b41a; notes in `.gate/notes/cs4d-sights/close/`)
- rust-reviewer: APPROVE, five Lows (`rust-reviewer-close.md`).
- netcode-architect: REVISE: NC-1 High, NC-2 Medium, NC-3 to NC-6 Low (`netcode-architect-close.md`).
- engine-architect: REVISE: EA-H1 High, EA-H2 High (the same defect as NC-1), EA-M1 and EA-M2 Medium
  (`engine-architect-close.md`; its "Lows, not carried" at the end).
- `findings.md`: each finding and what I propose becomes of it. I checked NC-1's code chain myself, and I ran the
  engine seat's `facing-rate2.mjs` again: the same counts (4.11 %, 8.14 %, 32.32 %, 8.46 % of 200,000 ordinary facings).

## 3. The plan, fix by fix

### 3.1 NC-1 / EA-H2 (High): after a keep, the page's facing and the server's can stay apart at rest
Files: `packages/client/src/cast/line.ts` (the fix), `packages/client/src/soldier/rows.ts` (one reader),
`packages/client/src/app/boot.ts` (one argument), `cast/line.test.ts` (tests, red first on 4be2b41a),
`cast/line-heap.loops.mjs` and `cast/line-heap.test.mjs` (see 3.2).

Three mechanisms, and the cases that tell them apart:
- **M1, aim equality alone** (what both finders wrote): while the page keeps, take the block's facing when the
  block's held aim equals the page's aim.
- **M2, aim equality and a fresh block (my pick):** while the page keeps, take the newer block's facing when (i) that
  block holds what the page holds (the same aim in centimetres, or no aim on either side) and (ii) that block's tick
  ran a post made at the page's last turning frame or after it. (ii) reads the block's own `post_used`
  (`crates/client-endpoint/src/endpoint.rs:392-400`: the post of the command the room last ran, the same number
  `worker-link.ts:466-476` checks the echo against), from the same `newer` view the facing comes from (not
  `link.postUsed`, which is the newest arrived block's), against the number of the post the page made at its last
  turning frame (`link.posts` after `link.frame`, `worker-link.ts:500-501`), compared around the 32-bit circle.
- **M3, a fresh block alone:** (ii) without (i).

| case | M1 | M2 | M3 |
|---|---|---|---|
| A. He rests at P (the block holds aim P, facing F). One frame just outside 0.3 m turns the page to G; the cursor is back at P while the picked block is still the old one (the pick is 1 to 3 ticks behind). One pixel is about 3 cm of floor, so a pixel of jitter across the edge gives back the same centimetre. | takes F at once: a jump back to an older facing, then, if the server sampled the outside frame, a second jump | keeps G until a block arrives whose tick ran a post from the turning frame on, then takes the server's (F if the server never saw the outside frame, else its own turn) | as M2 |
| B. He walks with the cursor near his feet. The server has him up to 0.35 m ahead of where he is drawn, so the aim at his drawn feet lies behind the server's centre and outside its 0.3 m: the server turns him toward it. The camera follows him, so the page's aim changes every frame and the picked block's aim is never the page's. | the page keeps its own while he walks; a moment after he stops it takes the server's, once | as M1 | the page shows the server's facing while he walks, 1 to 3 ticks late; with the cursor near the edge it can change between the page's own turn and the server's |
| C. No aim on either side (before the first ray; `line.test.ts:151-158`). Both finders wrote that this test changes: the server's facing is the truth. | needs "none equals none" said | the server's (none equals none is part of (i)) | the server's |
| D. The cursor moves inside 0.3 m while he stands and the server is behind on the aim | the page's own until the aims meet | as M1 | the server's, once fresh |

Why M2: case A is reachable in his Brave step 7 (he moves the cursor about his feet), and M1 breaks the property the
netcode seat set ("no jump back to an older facing"). Case B: AIM-LINE-4 (a) as recorded (`docs/DECISIONS.md:207`)
says that while he moves the line is worked out from where he is drawn and no correction is drawn; M3 would draw the
server's facing while he moves, which is a correction, and M2 keeps to "standing still they agree". M2 costs about
ten lines more than M1: one argument of `update` (`post`), one reader in rows.ts, one `Int32Array(1)`.

The code as I would write it (line.ts; numbers only, both arrays made once in the constructor; no float crosses a call):
```ts
  /** The post the page made at the frame it last turned him, around the 32-bit circle; and what the newer block holds for an aim, read each frame he is kept. */
  readonly #turned = new Int32Array(1);
  readonly #held = new Int32Array(3);
  ...
  update(older, newer, blend, ray, aiming, live, post: number): void {
    ...
    aimPoint(world, ray, aim);
    this.#centre[0] = pose[0] ?? 0;
    this.#centre[1] = pose[2] ?? 0;
    if (facingToward(this.#closeAimM, this.#centre, aim[0] ?? 0, aim[1] ?? 0, aim[2] ?? 0, facing)) {
      this.#turned[0] = post;
    } else {
      // Kept. The page turned him last at a frame, the server at a tick, so the two can hold different facings
      // for as long as he is kept. Once the server has caught up (the newer block holds what the page holds, an
      // aim or none, and its tick ran a post made at the page's last turn or after it), his facing is the server's.
      const held = this.#held;
      if (!ownAimCm(newer, held)) { held[0] = NO_AIM_X; held[1] = 0; held[2] = 0; }
      if (held[0] === aim[0] && held[1] === aim[1] && held[2] === aim[2] && ((postUsed(newer) - (this.#turned[0] ?? 0)) | 0) >= 0) ownFacing(newer, facing);
    }
```
rows.ts: `export function postUsed(block: DataView | null): number` (the link section's `post_used` as a signed
32-bit whole number, 0 without a block). boot.ts:331 passes `link.posts`. A new soldier still takes the server's
facing and aim at first sight; `#turned` is left as it is there (a block at or after first sight is never older
than what the page took). The header of line.ts (lines 10 to 12) gains the keep's rule. DECISIONS' AIM-LINE-4 entry
and `shot.rs`'s header stay word for word: the fix makes them true.

Tests, written first and run red on 4be2b41a (on the real `AimLine`, with built blocks that carry `post_used`):
1. Rest after a turn the server did not see: once the block holds the page's aim and its tick ran a post from the
   page's last turn on, `turn` and the line's segments are those of a second `AimLine` that took the server's
   facing at first sight, to the bit.
2. Case A above, with posts: G stays while the block is the old one (same aim, older post); then the server's.
3. Entering the zone while the block still holds the older aim: no change.
4. Case B: a fresh block whose aim is not the page's: the page's own stays.
5. Case D, then rest: the page's own until the aims meet.
6. Leaving the zone: rule 2i again, whatever the block says. While the page turns, the block is never read.
7. The circle: a turn at post 0xffff_fffe, a block at post 1 is fresh, a block at 0xffff_fff0 is not.
8. `line.test.ts:151-158` changed: no aim on either side, the server's facing.
Bites, each must fail a named test: no freshness (2), no equality (4), never taken (1), taken while turning (6), a
plain compare in place of the circle (7).
One check on the real page, not committed (the engine seat's sequence with the specs' own `holdRay`): hold the
server at a cursor to his left, move the cursor to his right and into the close aim, let go; read the drawn turn
against the server's facing in the development report. Run on 4be2b41a's build first (they stay apart), then on the fix.

### 3.2 The heap files (step h's six: cast.ts, f32.ts, line.ts, rows.ts, the loops, the test)
line.ts and rows.ts change; cast.ts and f32.ts stay byte for byte (shown by their sha256 against
`step-h/e7-report.md`). The frozen loops file must change in two places: its one call of `update` passes the call's
number as the post, as the page passes its count of posts; and one new loop whose frame check fails when the facing
is not taken: two newer blocks with two facings and no aim, a ray that aims at nothing, the block alternating by
the call's number, the check that `turn` is the block's of that call. The test file's `KINDS` goes from 8 to 9
plain subject loops. Order: write the loop, run it on the old line.ts (red by its frame check), hash both files,
then read the fix. Of the existing loops, "no aim yet, down an open lane" also runs the taking branch every call.

### 3.3 EA-H1 (High): the committed text does not hold four narrowings of the turn rule at an ordinary centre
Files: `crates/devtools/src/sights_cases.rs` (the writer), `crates/devtools/vectors/sights-cases.txt` (written again
by the writer, never by hand), the literal case count (2,198) in `cast/cast.test.mjs`, `cast/check.ts`,
`packages/e2e/tests/rules/sights.spec.ts`, `packages/sim-worker/boundary/sights.test.mjs` and the docs.
- `seeded` gains a third block after the seeded shots, on its own random stream (`Rng::new(SEED, 102)`), so every
  existing line of the text stays: `count` facings, his centre anywhere in the scene's box (not on the centimetre
  grid), the aim within 30 m of him on each axis and one time in five within 35 cm of him, his rules and one time in
  ten the rules without the close aim. The vector's diff must be additions and the `counts` line only.
- Acceptance: the engine seat's `sweep.mjs` on the new text: each of the four narrowings (`cast.ts:303` outer, `:304`
  outer, `:304` `az / 100`, `:305` `dx * dx`) fails alone; N, the count still unseen of the 78, is recorded (38
  today). The Rust model's wrong variants still fail on their named lines; native, Wasm in both profiles, Node, and
  both browsers (Chromium here, Firefox on CI) read the new text.
- STATUS's clause on the six is edited in place: found among 19 changes tried; a sweep of all 78 leaves N unseen by
  the committed text; slopes closes them.
- The engine seat's one look, at this fix only.

### 3.4 The small real defects (paragraph A: at most 15 changed lines each, no new review)
- **EA-M1** (Medium): `cast/fence.test.mjs`, `reaches`: only `app/boot.ts` may import from `cast/`, and only
  `line.ts` and `world.ts`; a planted import from `app/worker-link.ts` and one from `input/` are each refused.
- **EA-M2 with NC-2** (Medium): ADR 0004 part 7 takes the engine seat's whole text (`engine-architect-close.md:223-229`:
  NC-2's first sentence, and the exception's parenthesis naming the cast, the aim point, the facing rule 2i and the
  shot's path, for the line and his figure's turn). "On every target" stays. An ADR sentence: his at the merge, listed.
- **RR-AL-1, RR-AL-2** (Low, the Rust core): two stated rules of `shot.rs` no test holds (a reach of -0.0 at `:136`;
  the strict side at `:210-211` with the start exactly in a face's plane). My earlier reason to leave them to slopes
  (a vector case would move the vector) no longer holds, since 3.3 moves it: two named shots in the writer's `SHOTS`,
  each shown to fail its mutant in Rust and in the copy.
- **RR-AL-3**: REPO_MAP's byte count of the vector: written once, after the text is written again, checked at its source.

### 3.5 Words and docs (paragraph C: as little as can be)
STATUS and REPO_MAP: false numbers set right in place (the case count, the vector's size, the two heap files'
sha256); the story of the heap files and of this pass goes into the pull request's text, not into STATUS. Each open
item once, as a line of at most 160 characters that serves STATUS now and lane 1's file later: the stopping rule's
known misses (RR-AL-5); the moving gap, 0.35 m in the local build and more online, the lag stop's (NC-5); Safari's
run of the sights' cases waits with the other Safari rows (NC-3, the engine seat's (a)); N narrowings unseen, closed
by slopes; NC-6 by its id for Shoot (anti-cheat, so it stays listed). His Brave step 7 gains the engine seat's line
(`engine-architect-close.md`, "For Mustafa"). "Lows, not carried" (both seats' lists, RR-AL-4 if you call it wording)
go into the pull request's text and nowhere else.

### 3.6 Evidence, order and size
Order: tests red, 3.1, 3.2, gate; 3.3 with the two named shots, gate; 3.4, 3.5, gate; the count against ddf117cf
(6,465 now; I expect about 6,700 to 6,750 of the stop line of 8,400). Then: the heap runs (question 4) with no
reviewer running; the client suite, cargo test for sim and devtools, the Wasm tests, the Chromium specs here; the
two finders' looks (netcode-architect on 3.1, engine-architect on 3.3), each on its fix only; both page builds and
every render again; art-director apart on the renders; the last take-in of main once his Advisor says the respawn
step is on main; the six files hashed again; your look at the final head.

## 4. Questions for your ruling
1. **The mechanism:** M1, M2 or M3 (3.1)? My pick: M2, with case C as "none equals none".
2. **The seats' words on "every target":** the netcode seat's first option narrows ADR 0004's condition to the targets
   CI runs; the engine seat keeps "on every target" and records Safari as open. Narrowing loosens a condition, which
   only he picks, by name. My pick: the engine seat's (a), listed in the pull request as his to change at the merge.
3. **ADR 0004 part 10 (NC-4):** both seats call it loose rather than false. With part 7's parenthesis now naming four
   functions, part 10's "copy of the aim query" would describe the same copy otherwise. Take NC-4's wording (two
   lines, his at the merge), or leave it and list it under "Lows, not carried"? My pick: take it, for one description.
4. **Heap runs on the new bytes:** the 360 runs stood on the old bytes of four of the six files. My pick: the red run
   of the new loop on the old line.ts; then 60 runs alone on the machine with zero failures (about 7 minutes; a
   failure stops the pass and comes to you); CI reads the head once more. Say if you want another number.
5. **RR-AL-1 and RR-AL-2 now, as two named shots** (3.4), or one line each in lane 1's status for slopes? My pick: now.
6. **RR-AL-4** ("pinned by name" in REPO_MAP says more than the tests, which assert counts per tag): a real defect to
   set right in the line that changes anyway for RR-AL-3, or wording for "Lows, not carried"? My pick: set it right.
7. **The seeded facings' count:** `SEEDED` (1,000, as the rays and the shots; about 75 KB more committed text, none of it
   shipped in the page), or fewer? My pick: 1,000, one rule for the three blocks.
8. Anything in this plan that only he may approve before it is built? I see none: the near-feet settle is a look
   default listed for his veto with his Brave step 7's new line; the ADR sentences and the `content/source/` row
   are his at the merge.

## 5. Slips since the card's list
Two more `cd` in a longer command (13:06 and 14:00 UTC; the second left the shell in the start folder for one
command, which I set back before any git command ran).
