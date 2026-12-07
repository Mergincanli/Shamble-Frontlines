REVISE

# engine-architect: the one review pass at the close of 4d's second pull request (the aim line)

Head read in place: 4be2b41ae530473d976a614f4cb28bd730c30751 (`git rev-parse HEAD`; `git status --short` empty), diff
ddf117cf..4be2b41a. 2026-12-07. Two Highs, so REVISE: EA-H1 is mine; EA-H2 is the same defect as the netcode seat's
NC-1, which I first filed as a Medium and now rate High with it. Every finding with an id is a real defect. The two
Highs go in the fix pass whatever their size. The two Mediums fit in 15 changed lines by the counts given under them,
so they go in it too.

How this report is shaped: my caller passed on Mustafa's word of 7 December (saved at
`.gate/notes/cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`, paragraphs A, B and C at lines 40,
42 and 44) and asked me to apply it:
- A: a real defect whose fix is at most 15 changed lines is fixed in the one fix pass, whatever its severity.
- B: a Low that is not a real defect gets no id; those Lows are listed at the end, under "Lows, not carried".
- C: changes to STATUS and REPO_MAP stay as small as they can, at most one clause for a real open line.
I take these as my caller's direction for how to shape the report; a file is not his word to me.

What I ran, all outside the tree (Node 22.23.5):
- Two scratch scripts on copies of the copy, pasted whole in the appendix:
  `/tmp/claude-0/s/816022815228/scratchpad/sweep/sweep.mjs` and
  `/tmp/claude-0/s/816022815228/scratchpad/sweep/facing-rate2.mjs`. An earlier `facing-rate.mjs` measured one variant
  wrongly and is superseded.
- `/tmp/claude-0/s/816022815228/scratchpad/adr-count.mjs`, which counts the ADR lines a replacement changes (EA-M2).
- `node --v8-options`; one call of `module.stripTypeScriptTypes`, to see its warning.
- `sha256sum` of the heap test's files and of the copy; greps of the production bundle in `.gate/dist-production`.
- No unit test, browser test or cargo run: `npx vitest run` was refused by the permission system. The suite results I
  cite are CI's (`main-in-2/ci-toolchain-08a241bc.log`).

## Each finding at a glance

| Id | Severity | Real defect? | Fits in 15 lines? | So |
|---|---|---|---|---|
| EA-H1 | High | yes: evidence that does not hold (the vector's hold on the facing; STATUS's "six") | the fix is test material (the writer's cases) plus one STATUS clause | fix pass; my one look |
| EA-H2 (= NC-1) | High | yes: the code and a recorded premise of his disagree | no count of mine (I write no code); as a High it is fixed either way | fix pass; the netcode seat's one look covers it |
| EA-M1 | Medium | yes, in my seat's terms: the ADR exception's condition is a boundary rule held by nothing | the fix is the change to `reaches`, which is 7 lines today (`fence.test.mjs:86-92`); the planted cases are the proof | fix pass, no new review |
| EA-M2 | Medium | yes: a false sentence in ADR 0004 part 7 | 11 changed lines (4 out, 7 in; my wrap count at the file's 122-column width; the builder's real count may differ by a line) | fix pass; his go at merge for the words (Decisions needed) |

## Critical

None.

## High

**EA-H1. The committed text does not hold the copy's facing at an ordinary centre, and the "six unseen steps" are a
sample, not the list.**
- Where:
  - `packages/client/src/cast/cast.ts:303` (dx's narrowing), `:304` (dz's narrowing, and `Math.fround(az / 100)`) and
    `:305` (`Math.fround(dx * dx)`);
  - `crates/devtools/src/sights_cases.rs:488` (`FACINGS`, 24 cases) and
    `crates/devtools/vectors/sights-cases.txt:982-1005`;
  - `docs/STATUS.md:21`: "six `f32` steps of the copy can each be taken out and no committed case fails, because the
    committed worlds cannot see them".
- What is wrong:
  - 22 of the 24 facing cases have the centre (0, 0) or NaN. The other two have (10.5, -3.25), with the aim straight
    along x.
  - At such centres `f32(ax / 100) - centre` is exact. So the narrowing of dx and dz cannot change a committed answer.
    Nor can the narrowing of `az / 100`, whose work the outer narrowing takes over when the centre is 0.
  - In play, the centre is his drawn feet, anywhere on the map.
- What I ran:
  - (1) `sweep.mjs`. I copied cast.ts and took out each of its 78 `Math.fround` calls alone, replacing the call with its
    bracketed argument. world.ts, f32.ts and check.ts were copied beside it. I asked the whole committed text through
    the copy's own `checkCases`, with the page's `readMap`.
  - Unchanged, the copy passes. 25 removals fail and 53 pass unseen. Of the 53:
    - 1 is in a comment (`:35`);
    - 13 narrow a value written straight into a `Float32Array`, so they change nothing: `:180`, the outer ones at
      `:264`, `:272`, `:273` and `:448-450`, and `:324-325`, `:405-407` and `:415`;
    - 1 is the reach's entry narrowing (`:413`), which `cast.test.mjs`'s hand-built "A reach" case holds.
  - That leaves 38 that the text does not see. That count is against the text only, so it is an upper bound for the
    whole suite.
    - 2 of the 38 are the constants `FACING_NEAR` and `HOLD` (`:47`, `:49`), which matter for ties only.
    - STATUS's six are among the 38.
    - So are: `:140` (the first face's division; step h tried only `:141`), the aim point's products (`:264`, `:273`),
      the ramp's differences (`:178-179`, `:192-193`), the shot's length (`:411`), `onShape`'s steps (`:340`, `:349`,
      `:361-362`) and the facing's (`:303-305`).
  - (2) `facing-rate2.mjs`. I took the sweep's own mutated copies for the eight narrowings in `turn` (`:303-305`). Each
    was asked the same 200,000 ordinary facings as the unchanged copy:
    - his centre is drawn uniformly on the test scene's floor, x in [-30, 80] and z in [-22, 22];
    - the aim lies within 30 m of him on each axis;
    - the close aim is 0.3 m, and the draws are seeded.
  - All 200,000 aims turn him. A facing counts as different when its turn-or-keep answer differs, or either of its two
    numbers differs by its bits. I ran it twice, before and after rewriting these notes, with the same counts.

  | Narrowing taken out | Facings that differ | Does the committed text see it? |
  |---|---|---|
  | `:303` outer (dx) | 4.11 % (8,218) | no |
  | `:303` `ax / 100` | 48.18 % | yes |
  | `:304` outer (dz) | 8.14 % (16,276) | no |
  | `:304` `az / 100` | 32.32 % (64,648) | no |
  | `:305` `dx * dx` | 8.46 % (16,924) | no |
  | `:305` `dz * dz` | 8.84 % | yes |
  | `:305` the sum | 13.00 % | yes (`odd-angle`) |
  | `:305` the square root's | 0.00 % | yes |

- Why the rest of the suite does not see them either (read, not run):
  - `line.test.ts:168-182` compares the line's turn with the copy's own `facingToward`: the copy against itself.
  - `line-scene.test.mjs:59-62` compares to within 1e-4.
  - `cast.test.mjs`'s hand-built cases hold only the entry narrowings.
  - The Chromium page's-turn spec compares the server's facing with the drawn turn to the bit, but only at two cursor
    places. A sample that small finds a fault of 4 to 32 % only by chance.
- Where the six came from:
  - The step-h sweep tried 19 changes (`step-h/bites-after-c.txt:21`: "NOTATION: 10 of 19 changes fail a test; 9
    missed").
  - Two of the 19 are in f32.ts: `wholeCmOf` at `:19` (bites), and the same change at `:20`, judged by f32's own test
    alone (missed). So that sweep touched 17 of cast.ts's 78 narrowings.
  - By my reading of the notation's names, the 9 missed are:
    - STATUS's six;
    - two narrowings before a `Float32Array` store, which change nothing: `:17` "facingToward: the unit vector's x" (my
      `:324`) and `:16` "shotPath: the aimed way along x" (my `:405-407`);
    - and `:20`.
  - So the six were everything that sweep could find.
- Why High:
  - It is the class of gap (a), which the advisor agent's ruling rated High and closed in step h
    (`step-h/advisor-ruling-h-c.md`: "The vector's claim to hold the copy bit for bit does not hold at `turn`'s root:
    about 12 % of ordinary aims would differ unseen").
  - `odd-angle` closed the sum's narrowing only because its centre is 0.
  - STATUS presents the six as the whole of what the text misses, and that record does not hold.
  - ADR 0004 part 7's exception stands on this vector.
  - The High covers the facing's four because they are measured, at 4 to 32 % of ordinary aims. The other 34 are not
    measured. They go with slopes' closure, as the six do.
- Is the code right today? By a read, yes:
  - `crates/sim/src/aim.rs:163-174` (`turn`) and `cast.ts:301-311` take the same f32 steps in the same order. Each
    divides by 100, takes the two differences, the two squares, their sum and its square root, then tests
    `distance > FACING_NEAR && distance >= aim_dead_zone`.
  - For each of these operations, one operation in doubles, rounded once to f32, gives the f32 operation's own answer.
    That is a standard result on double rounding; I cite it from memory and did not fetch it this pass.
  - The Chromium spec agreed to the bit at its two places.
  - What the committed text cannot do is say so at ordinary centres. That is the finding.
- Smallest fix I accept:
  - Facing cases at odd centres, made by the writer (never by hand), such that each of the four unseen narrowings in
    the table fails the text when taken out alone. A seeded block of facings, like the ones the casts and shots have,
    does it.
  - One clause in STATUS's existing sentence on the six, edited in place (paragraph C), for example: "found among 19
    changes tried; a one-at-a-time sweep of all 78 leaves N unseen by the committed text, all closed by slopes". N is
    38 today; `sweep.mjs` in the appendix re-counts it after the new cases.
  - This is a real defect. The fix is test material plus that clause. It goes in the fix pass, and I give it my one look.

**EA-H2 (the same defect as the netcode seat's NC-1). After a keep, standing still, the page's facing can stay
different from the server's, and nothing brings it back.**
- Where:
  - `cast/line.ts:131-141`: the page takes the server's facing and aim only on a new soldier id;
  - `cast/line.ts:145`, `:148` and `:158`: a kept facing goes into `shotPath`, which runs the line level along it
    (`cast.ts:405-407`);
  - `crates/client-endpoint/src/endpoint.rs:2` and `:286-288`: one command a tick, from the page's newest post;
  - `cast/line.test.ts:151-158`, the rule the test pins: "The same soldier: the server's facing is not read again".
- What is wrong:
  - The page turns him from every frame's ray; the server turns him from the newest ray at each tick.
  - A keep is an aim that leaves his facing as it was: an aim inside the close aim, an aim within `FACING_NEAR`, or a
    ray that gives no aim. After a keep, each side holds the facing it last turned to. The two differ when the page's
    last turning frame and the server's last tick saw different rays.
  - In play the case that matters is the close aim. With a top-down camera every ray meets the floor (NC-1's note), and
    `FACING_NEAR` lies inside the 0.3 m.
  - The difference lasts as long as the cursor stays where it is.
  - Lag does not close it. The page's facing is its own state, seeded once per soldier and never replayed (my read's
    section 3).
  - An example with the specs' own `holdRay`:
    - hold the server's cursor to his left;
    - move the cursor to his right, then into the close aim;
    - let go;
    - the server keeps the left facing, and the page keeps the right one.
  - NC-1's model measures 1.8 to 45 degrees apart on four cursor paths (`netcode-architect-close.md:47-56`).
- What is recorded:
  - `line.ts:11-12` and my read's section 3 say the two differ "while he moves, or the mouse moves within a tick".
  - The plan's "Known and not asked" (`plan-delta-aim.md:244-246`, and `:341-342`) names only the moving case.
  - Neither STATUS nor the review brief records the case after a keep: I grepped both for "close aim", "kept facing",
    "latch", "rests" and "keep".
- Why High, not my first Medium (NC-1's argument, which I had underweighted):
  - AIM-LINE-4's recorded premise is false at this head in a case where he stands still: "standing still, the aim line
    agrees with the shot to the centimetre" (`docs/DECISIONS.md:207`).
  - His Brave step 7 (`plan-delta-aim.md:227-228`: "the cursor near his feet, inside 0.3 m: he keeps facing where he
    faced") and AIM-CLOSE-WHERE (`docs/DECISIONS.md:43`: "his Brave check near his feet shows the final rule", read on
    the line) show him the page's latch. His check cannot tell that latch from the server's rule.
- Fix: NC-1's, not the one I first gave.
  - I withdraw my first fix, re-reading the block's facing on every keep. The block is 1 to 3 ticks old, so that would
    snap him back to an older facing (NC-1, `netcode-architect-close.md:86-88`).
  - Instead, while the page keeps, take the block's facing only when the block's held aim equals the page's aim, held
    by NC-1's property test.
  - `line.test.ts:151-158` changes with it; it is the test, and not counted.
  - `line.ts:11-12` should say "after a keep", where it now says only "within a tick".
  - A cost to name: `line.ts` is one of the files the 360 heap runs stand on. CI's heap test reads the new bytes once.
  - This is a real defect and a High, so it goes in the fix pass. One fix, one look: the netcode seat's.

## Medium

**EA-M1. The condition "nothing it gives enters a command, the state or the wire" is held by no test.**
- Where:
  - `docs/adr/0004-simulation-core.md:289`: the exception's condition;
  - `docs/REPO_MAP.md:162`: "what it makes reaches the picture alone";
  - `packages/client/src/cast/fence.test.mjs:86-92`: `reaches` refuses only `cast/check`, `castWorldOf` and
    `line-heap`.
- What is wrong:
  - Any page file (`app/worker-link.ts`, `input/`) may import `aimPoint` or `facingToward`, and no test fails.
  - The condition is true of the code today:
    - only `app/boot.ts:11-12` imports the folder (grep);
    - its results go to `picture.plainLines` and `PictureFrame.ownTurn` alone (`boot.ts:329-335`);
    - the camera reads his place, never his turn (`three-picture.ts:174-176`).
  - The post's typed shape (a ray, not an aim) is a second, structural guard.
- Why it counts as a real defect: it is a rule held by nothing (scope item 5). The exception in ADR 0004 part 7 is
  allowed only on this condition. Once he accepts the draft it becomes a hard rule, and the boundary rests on it
  unguarded.
- Smallest fix:
  - In `reaches`: only `app/boot.ts` may import from `cast/`, and only `line.ts` and `world.ts`.
  - The proof: a planted import from `app/worker-link.ts` and one from `input/`, each refused.
  - It goes in the fix pass, with no new review.

**EA-M2. ADR 0004 part 7's new sentences are false of the code.**
- The first sentence (`0004:286-287`): "No value of the simulation's state, a command or the wire is computed in
  TypeScript."
  - The page computes the command's buttons, its press counts, its move word (`input/move.ts:45-55`) and the cursor's
    ray (NC-2, `netcode-architect-close.md:108-127`).
  - I checked `endpoint.rs:301-304` and `:320-324`: the post's `presses`, `move_x`, `move_y` and `buttons` go into the
    command.
  - I take NC-2's replacement as written.
- The exception (`0004:287-289`):
  - "A copy of a simulation query (today the sights' line)" leaves out the page's turn of his own figure by a copy of
    rule 2i.
  - His CAST-COPY allows that turn ("and to turn his own figure between ticks", `docs/DECISIONS.md:205`), and the code
    does it (`line.ts:148`, `three-picture.ts:153`).
- Where I part from NC-2:
  - NC-2 keeps the exception sentence as written. I change one thing in it, the parenthesis: "(today the cast, the aim
    point, the facing rule 2i and the shot's path, for the sights' line and his own figure's turn between ticks)".
  - Everything else in the sentence stays, "on every target" included.
- The whole part 7 text, for one decision with the netcode seat (his to take at merge): "Of what a command or the wire
  carries, the page computes only the player's own inputs (the held keys and press counts, the move under the camera's
  turn, the cursor's ray); everything the simulation computes from them, the command's aim among it, the state and the
  snapshots, is computed in Rust. One exception, for presentation only: the page may run a copy of simulation functions
  (today the cast, the aim point, the facing rule 2i and the shot's path, for the sights' line and his own figure's turn
  between ticks) when a committed vector, written by the simulation, holds it to the simulation's answers bit for bit
  on every target, and nothing it gives enters a command, the state or the wire."
- "On every target" is not met yet: EA-H1 for the facing, and Safari's engine is not run
  (`packages/e2e/playwright.config.ts:25-46`; NC-3). NC-3's own second option covers this: one open clause in STATUS,
  until the lane's file under docs/status/ exists: "Safari's run of the sights' cases waits with the other Safari rows
  (OQ-0002-5)".
- ADR 0001 Q4 (`0001:838`) and Q7 (`0001:862`) are true of the code: the page's only simulation maths is the copy, and
  it makes no Wasm call. I sign them as written.
- This is a real defect: 11 changed lines by `adr-count.mjs`. It goes in the fix pass; the words go to him at merge
  (Decisions needed).

## Low

None carried; see "Lows, not carried" at the end.

## Rules held by nothing (scope item 5)

- Who may import the copy, so that nothing it gives reaches a command: EA-M1, fixed in the pass.
- The facing's four narrowings at an ordinary centre: EA-H1, fixed in the pass.
- The page and the server agreeing after a keep: EA-H2, fixed in the pass.
- Not carried (plain words at the end):
  - no allocation on the picture's path: `blendRows` over every row, `turnOwn` given `frame.ownTurn`, and boot's
    per-frame `PictureFrame` literal;
  - "no DOM", beyond the folder's imports;
  - the order of `AimLine`'s three numbers at `boot.ts:84`;
  - the minified bundle meeting the cases.

## The header rule (step h's four things, (c))

- The code obeys its headers' own words.
  - Inside `cast.ts`, no internal function takes or returns a float: `within`, `enterBox`, `riseAxis`, `risesUp`,
    `over`, `enterRamp`, `firstMet`, `turn` and `onShape` pass arrays, indices, whole centimetres and booleans.
  - `castRay`, `facingToward` and `shotPath` narrow their plain numbers on entry (`:219`, `:322`, `:392`, `:396`,
    `:413`).
  - The import from `f32.ts` is `wholeCmOf` alone, held by `fence.test.mjs:43-46`.
  - In `line.ts`, `floorUnder`, `#segment` and `#cross` take and return no float.
- The brief's paraphrase is stricter than the header.
  - `cast.ts:30-34` exempts "a number written at its place, as in `let enter = 0`".
  - The code's merges of a float with a literal 0 (`:130`, `:230`, `:344-345`, `:399`, `:401`, `:415`) are inside that
    wording, and the heap test measures them.
- Each header names its holder, except `f32.ts:8-12` and `soldier/rows.ts:3-4` (not carried: wording).
- No sentence anywhere claims the result is independent of the optimiser. I grepped STATUS, REPO_MAP, ADR 0001, ADR 0004
  and the folder for "optimis", "independent", "whatever the engine" and "regardless". `cast.ts:40` says the opposite:
  "no claim about what an engine may do".

## Checked and found sound

- **The copy is the right shape** against the drafts.
  - ADR 0002's page makes no Wasm call; the copy is JavaScript.
  - ADR 0003 already allows a presentation copy of static geometry.
  - The alternative, a reply from the Worker every frame, would arrive a frame late and cost a message a frame.
  - Dependencies point one way: `app/boot.ts` -> `cast/` -> `soldier/rows.ts` and `soldier/stand-in.ts`; `render/` ->
    `soldier/`. `cast/` imports neither `render/` nor `picture.ts` (the fence holds that). The sim-worker's boundary
    test imports no client file.
- **The fence**:
  - holds what the folder imports, and fails closed on any import it cannot read;
  - keeps the line out of the copy;
  - keeps the check, `castWorldOf` and the loops out of page code (planted cases at `fence.test.mjs:124-208`);
  - who imports the folder is EA-M1.
- **Drift between the Rust and the copy** fails a test wherever the text sees it.
  - The writer's text is checked natively, in Wasm in both profiles (`packages/sim-worker/boundary/sights.test.mjs`),
    and by the copy, under Node and in both browsers.
  - The constants line ties `AIM_REACH_M`, `RAY_REACH`, `FACING_NEAR`, `HOLD` and the two centimetre bounds.
  - `PLAIN`, `RED` and `SEGMENTS_MOST` are tied to `picture.ts` (`line.test.ts:96-97`).
  - Where the text does not see is EA-H1.
- **The six recorded steps**: each is unseen, for the reason STATUS gives; they are not the whole list (EA-H1).
- **(a) The heap test's method and its story.** The method holds "no allocation per frame" as far as STATUS claims it.
  - A float boxed on every call reads about 320,000 bytes a window (planted loop B).
  - A band of 0 needs 5 of the 9 windows at exactly 0.
  - The widest band seen, 2,704 bytes a window, comes to about 0.14 bytes a call, by arithmetic.
  - Verified in the logs:
    - 121 runs by whole totals (`heap-fix-first.log` 1, `heap-fix-20.log` 20, `heap-fix-100.log` 100), with one
      failure: run 81 of the 100, where the idle's range was 240 and five loops were 1.10 to 1.47 ranges off (from log
      line 3366);
    - the files frozen at the hashes STATUS gives: my `sha256sum` matches, and cast.ts, f32.ts, line.ts and rows.ts
      match the 360-run log's BEFORE and AFTER;
    - 360 runs, 360 passed;
    - all 3,960 subject readings say "0 of 9 windows hold a byte" (35,640 windows);
    - the idle read above 0 in 6 runs, from 952 to 2,704 bytes: in `step` four times and `nothing` twice;
    - the seven bites, by the ruled reading (`heap2-bites.txt`).
  - STATUS tells the change of reading whole, including that run 81's bytes under `run` were seen before the count was
    chosen.
  - The change removes the profiler's own bytes and loses none of the page's: those are always under `run`, and a page
    frame outside it fails the stray check. Told straight.
- **(b) The rewritten copy** is the same arithmetic in another form.
  - `git diff 3d64875 f879331 -- cast.ts`: helpers inlined, the limit and `over`'s answer moved into scratch arrays, no
    step added or dropped.
  - The record backs it: the text passes, and h against g on 4,177,878 questions gives 0 differences
    (`step-h/old-new-proof.txt`).
- **(d) `blendRow`** (`rows.ts:217-240`) merges no float and gives the same poses as before.
  - A broken facing in either block ends the row exactly where the old NaN turn did.
  - `rows.test.ts` holds both blocks at shares 0, 0.5 and 1, and the step-h rows bites each fail.
  - The evidence that it allocates nothing is better than the brief says. The Node heap test runs it, blend branch
    included, on every call through `ownPose` (`line-heap.loops.mjs:100-104`: one id in both blocks, share 0.5). Bite
    (g), which put `turnOf` back in `blendRow`, failed 11 of 11 by the ruled reading (`step-h/heap2-bites.txt`).
- **Step g and j's TypeScript.**
  - `PictureFrame.ownTurn` (NaN means "use the server's") is a narrow, one-way interface.
  - `turnOwn` touches his row alone, and only while he is up (`rows.test.ts`).
  - The picture turns him after `blendRows` and before placing him (`three-picture.ts:148-153`). Bites (a) and (b) hold
    that in Chromium (`step-j/bites.md`).
  - The camera takes only his place (`three-picture.ts:174-176`).
  - Boot hands the line the replay's state, held by bite (c).
  - `app/content.ts` gives the sights' two numbers from their own fields (`content.test.ts`, with distinct values).
  - The line and the post read the same `Float32Array` ray (`boot.ts:307-320`), which is what the Worker casts.
- **picture.ts's dev readers** return null in a production build.
  - In `.gate/dist-production/assets/index-DYV_1dAd.js` (built 12:26 today): `drawnOwnTurn(){return null` and
    `drawnSegments(){return null`.
  - That comes from `__SHAMBLE_DEVTOOLS__ ? ... : null` (`three-picture.ts:212-218`).
  - `Soldiers.drawnTurn` is live in that build and never called.
- **overlay/**: the report gains the picture's two read-backs, `drawnOwnTurn` and `drawnSegments`.
  - They appear in the report text only (`report.ts:113-119`, `:285-286`); the readout keeps its 12 lines.
  - A null prints "(none)".
  - `report.test.ts:53-65` holds both, including null and the print of a negative zero.
- **The specs.**
  - The rule spec serves the five source files with their types erased.
  - `stripTypeScriptTypes` is experimental in this Node (it printed "ExperimentalWarning: stripTypeScriptTypes is an
    experimental feature"), so `transpileModule` is the sound pick.
  - The toolchain's own type check holds the same files to `--erasableSyntaxOnly` (`toolchain.yml:173`), so what is
    served is the source less its types.
  - `holdRay` changes only the six ray numbers of a post, and `watch`'s doc says so.
  - The paced replay's case carries its own live control.
- **Step j's size** (436 counted lines against 80 planned) is earned.
  - Each test holds something nothing else holds: the copy in two browser engines; the line drawn only while aiming,
    against the committed render counts; the picture's call of `turnOwn`; boot's replay wiring.
  - Each of the five bites fails its test (`step-j/bites.md`).
- **STATUS and REPO_MAP** in my field match the code, except EA-H1's six and the sentences listed under "Lows, not
  carried".
- **CI on 08a241bc** (`main-in-2/ci-toolchain-08a241bc.log`), by log line:
  - `rows.test.ts` 3252, `line.test.ts` 3269, `fence.test.mjs` 3270, `line-scene.test.mjs` 3275, `cast.test.mjs` 3276,
    `world.test.ts` 3281, `f32.test.mjs` 3288, `line-heap.test.mjs` 3361;
  - the rule spec in Chromium 3972 and 3974, and in Firefox 4076 and 4078;
  - the line and the page's turn 4029 and 4031;
  - the paced replay 3958.

## Not checked

- The Rust side (rust-reviewer's seat): `shot.rs`, `aim.rs`, the writer `sights_cases.rs` and its model. The exception
  is `aim.rs`'s `whole_cm`, `aim_point`, `turn` and `facing_toward`, which I read against the copy.
- My sweep against the whole unit suite (vitest was refused): its 53 and 38 are against the committed text only.
- EA-H2's case in a browser: worked out from the code and NC-1's model, not run by me.
- The rendering of the line (graphics-engineer's and art-director's seats) and his look defaults.
- Firefox runs of anything: there is no Firefox here; I have CI's Firefox lines only.
- The one-off proofs' scripts (the generator of `old-new-proof.txt`), the Chromium probe's raw files, step g's bite
  logs one by one, the counted-lines method, and CI's `toolchain` run on 4be2b41a.
- EA-H2's and EA-M1's line counts: I have none for EA-H2. For EA-M1 I give only today's size of `reaches`. The builder
  counts the real diffs.

## Lows, not carried

These are wording or notes, not defects. They go in the pull request text and nowhere else.
- STATUS does not say why the production scan cannot hold the dev readers. Their names ship, as methods that return
  null, and `Soldiers.drawnTurn` ships live and uncalled. This is in `index-DYV_1dAd.js`, not the build named in
  `step-j/build-prod-1.log`, whose file is `index-MWNCBvo4.js`.
- The heap test's "inlining off" rests on Node 22's default of Maglev off (`node --v8-options` prints `--maglev`
  "default: --no-maglev"). On a Node that turns Maglev on, its inlining comes back, and the test would pass while
  being a little less strict. Starting the child with `--no-maglev` as well would remove the dependence; `engines` pins
  22.x today.
- Some sentences are loose, though true as worded:
  - `line-heap.test.mjs:1-2` and its test's name at `:66` ("in every kind of frame") mean every kind of frame the test
    scene gives;
  - `docs/REPO_MAP.md:162` ("leaves nothing on the heap") is wider than "no sampled byte under the calls";
  - `cast.ts:40` ("what was measured on the warm page") follows line 39, which names the Chromium readings, so its
    "this" is true, though the measure of record is Node with inlining off;
  - `line.ts:14` is limited four lines on;
  - `f32.ts:10-11` ("whenever") is true of floats in V8's sense, since a small whole number is held as an integer and
    not boxed (`line-heap.test.mjs:34-35`).
  - STATUS's own sentence ("leave no sampled byte under their calls in the heap test") is the exact one.
- `f32.ts:8-12` and `soldier/rows.ts:3-4` state a rule of no allocation and name nothing that holds it. On the picture's
  path, nothing committed holds it: `blendRows` over every row, `turnOwn` given `frame.ownTurn`, and boot's per-frame
  `PictureFrame` literal at `boot.ts:335`, which carries one float more.
- "No DOM" in REPO_MAP's cast row and "a fence test keeps the folder to numbers" in STATUS hold for imports only. The
  page's type check gives the folder the DOM library (`.github/workflows/toolchain.yml:198`).
- Two consequences of the copy are worth a sentence in ADR 0004's open questions some day:
  - it holds the static world alone, and Shoot's shot will meet soldiers and vehicles, which the page holds only
    blended;
  - a later turn decided on the server (vehicles, knockback) reaches his figure only when the aim turns him again.
    EA-H2's fix narrows this.
- `AimLine` takes the movement table's numbers as three positional numbers (`boot.ts:84`). A swap of the first two
  passes the type check, and no committed test I found would fail. Taking `SightsContent` by name would prevent it.
- Nothing runs the cases through the minified bundle the page ships. That the minifier keeps the floats' meaning is
  trusted.
- The rule spec's `COPY` import lists repeat the fence's job: a second list to keep in step.
- ADR 0004 part 10 (`0004:371-373`, "the aim query") is narrower than the copy (NC-4). It is loose rather than false.
  Its wording is in the decision below as an option, not as a defect.

## Appendix: the scratch scripts, verbatim

`facing-rate.mjs` is superseded and not cited. Its "dx" variant took out a narrowing the real code does not have in that
form: the real `turn` re-narrows dx through the `way[0] = dx` store at `cast.ts:307` before `:324` reads it. That
variant read 9.77 %. `facing-rate2.mjs` replaces it by importing the sweep's own mutated modules; its rates are the ones
in EA-H1. Both scripts read the tree and write only under `/tmp/claude-0/s/816022815228/scratchpad/sweep/`. Run
`sweep.mjs` first: it makes the `m-<i>` copies that `facing-rate2.mjs` imports.

### sweep.mjs

```js
// Scratch sweep (engine-architect close review, not committed): take out each Math.fround of cast.ts alone, in a
// copy outside the tree, and ask the committed sights text through the copy's own check. Reads the tree; writes
// only under this scratch folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const src = `${tree}/packages/client/src/cast`;
const here = "/tmp/claude-0/s/816022815228/scratchpad/sweep";
const text = readFileSync(`${tree}/crates/devtools/vectors/sights-cases.txt`, "utf8");
const { readMap } = await import(pathToFileURL(`${tree}/packages/client/src/app/content.ts`).href);
const read = (file) => {
  const map = readMap(JSON.parse(file));
  return map.ok ? map.value : null;
};
const cast = readFileSync(`${src}/cast.ts`, "utf8");
const others = ["world.ts", "f32.ts", "check.ts"].map((name) => [name, readFileSync(`${src}/${name}`, "utf8")]);

/** Every Math.fround( call: its start, the end of its argument, the line. */
const calls = [];
for (let at = cast.indexOf("Math.fround("); at >= 0; at = cast.indexOf("Math.fround(", at + 1)) {
  let depth = 0;
  let end = -1;
  for (let k = at + "Math.fround".length; k < cast.length; k += 1) {
    if (cast[k] === "(") depth += 1;
    else if (cast[k] === ")") {
      depth -= 1;
      if (depth === 0) {
        end = k;
        break;
      }
    }
  }
  calls.push({ at, end, line: cast.slice(0, at).split("\n").length });
}

async function ask(name, source) {
  const dir = `${here}/m-${name}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/package.json`, '{"type":"module"}');
  writeFileSync(`${dir}/cast.ts`, source);
  for (const [file, body] of others) writeFileSync(`${dir}/${file}`, body);
  const { checkCases } = await import(pathToFileURL(`${dir}/check.ts`).href);
  return checkCases(text, read);
}

const base = await ask("base", cast);
console.log(`unchanged: ${base === "" ? "passes" : "FAILS"}; ${calls.length} Math.fround in cast.ts`);
const missed = [];
for (const [i, call] of calls.entries()) {
  const inner = cast.slice(call.at + "Math.fround(".length, call.end);
  const source = `${cast.slice(0, call.at)}(${inner})${cast.slice(call.end + 1)}`;
  const said = await ask(String(i), source);
  if (said === "") missed.push(`line ${call.line}: Math.fround(${inner.length > 70 ? `${inner.slice(0, 70)}...` : inner})`);
}
console.log(`taken out one at a time: ${calls.length - missed.length} fail the check, ${missed.length} pass it unseen`);
for (const one of missed) console.log(`  unseen: ${one}`);
```

### facing-rate2.mjs

```js
// Scratch (engine-architect close review, not committed): the sweep's own mutated copies (m-<i>/cast.ts, each with one
// Math.fround of cast.ts taken out) for the narrowings in `turn` at lines 303 to 305, asked the same 200,000 ordinary
// facings as the unchanged copy (m-base). His centre anywhere on the test scene's floor, the aim within 30 m of him,
// the close aim 0.3 m. Counts the facings whose bits differ, or whose turn/keep answer differs.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const here = "/tmp/claude-0/s/816022815228/scratchpad/sweep";
const cast = readFileSync(`${tree}/packages/client/src/cast/cast.ts`, "utf8");
const calls = [];
for (let at = cast.indexOf("Math.fround("); at >= 0; at = cast.indexOf("Math.fround(", at + 1)) {
  let depth = 0;
  let end = -1;
  for (let k = at + "Math.fround".length; k < cast.length; k += 1) {
    if (cast[k] === "(") depth += 1;
    else if (cast[k] === ")") {
      depth -= 1;
      if (depth === 0) {
        end = k;
        break;
      }
    }
  }
  calls.push({ line: cast.slice(0, at).split("\n").length, inner: cast.slice(at + "Math.fround(".length, end) });
}
const chosen = calls.map((call, i) => ({ ...call, i })).filter((call) => call.line >= 303 && call.line <= 305);
const base = await import(pathToFileURL(`${here}/m-base/cast.ts`).href);
const variants = [];
for (const call of chosen) {
  const mod = await import(pathToFileURL(`${here}/m-${call.i}/cast.ts`).href);
  variants.push({ ...call, facingToward: mod.facingToward, differ: 0 });
}

let seed = 12345;
const random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const N = 200_000;
const centre = new Float32Array(2);
const want = new Float32Array(2);
const got = new Float32Array(2);
let turned = 0;
for (let n = 0; n < N; n += 1) {
  centre[0] = -30 + 110 * random();
  centre[1] = -22 + 44 * random();
  const ax = Math.round((centre[0] + (random() * 60 - 30)) * 100);
  const az = Math.round((centre[1] + (random() * 60 - 30)) * 100);
  want.fill(Number.NaN);
  const turns = base.facingToward(0.3, centre, ax, 0, az, want);
  if (turns) turned += 1;
  for (const variant of variants) {
    got.fill(Number.NaN);
    const also = variant.facingToward(0.3, centre, ax, 0, az, got);
    if (also !== turns || !Object.is(got[0], want[0]) || !Object.is(got[1], want[1])) variant.differ += 1;
  }
}
console.log(`${N} ordinary aims, ${turned} of them turn him (the unchanged copy)`);
for (const variant of variants) {
  console.log(`  line ${variant.line}, Math.fround(${variant.inner}) taken out: ${variant.differ} answers differ (${((100 * variant.differ) / N).toFixed(2)} %)`);
}
```

## Decisions needed

- **ADR-WORDS** (EA-M2, settled together with the netcode seat's NC-2, NC-3 and NC-4).
  - The question: should ADR 0004 part 7 take the replacement text in EA-M2 before he accepts the drafts, and part 10
    NC-4's wording with it?
  - Why it matters: as written, part 7 is broken by the page's own input path, and it does not allow the page to turn
    his own figure, which his CAST-COPY allows and the code does.
  - Options:
    - (a) Take the part 7 text at merge, keeping "on every target". Its condition is then met once EA-H1's facing cases
      and EA-M1's fence test land in the fix pass; for Safari, only once its engine runs (one open clause says so).
      Optionally, also take part 10 as NC-4 words it: "a second implementation held equal by the vector, never an
      authority", naming the cast, the aim, the facing rule and the shot's path.
    - (b) Take it with "on every target" narrowed to "on every target CI runs". That loosens the condition, so he would
      choose it by name (NC-3's first option).
    - (c) Leave the words as they are.
  - Recommendation: (a).

## For Mustafa

1. If the fix pass changes how his figure turns while the cursor rests near his feet (EA-H2, the netcode seat's NC-1;
   I expect it will), his Brave step 7 gains one line:
   - aim, then sweep the cursor quickly from one side of his soldier onto his feet and leave it there;
   - his figure and the line may settle by a small turn a moment later;
   - after that they should not move again while the cursor stays.
   Otherwise, nothing from this seat beyond the decision above.
