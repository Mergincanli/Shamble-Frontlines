HOLDS

# netcode-architect: the one look at the fix of NC-1 (the engine seat's EA-H2), the aim line's close

Read 2026-12-08 in the worktree `.gate/cs4d-aim-line`, read only. The fix is `git diff 4be2b41a f3d66f43` for the
eight files of `close/fix-diff-nc1.txt`; nothing under `packages`, `crates` or `content` changed after f3d66f43
(`git diff --stat f3d66f43 HEAD`: the card, STATUS and REPO_MAP only). This look is on that fix and nothing else.
His word of 7 December (paragraphs A to E) read at its source, `his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`.

**The fix closes NC-1 as I found it. No Critical, no High, no Medium. One Low; four notes.**

## 1. Does it close NC-1, in every case
Yes. The rule is `packages/client/src/cast/line.ts:156-170`: a frame that turns him stores the frame's post
(`#turned`, :157); a frame that keeps him takes the newer block's facing only when that block holds the page's aim
(or none, as the page) and `post_used` of that block is at the stored post or past it, around the 32-bit circle (:169).

Why this is the server's truth and never an older facing:
- The frame's post is the post that carries the frame's ray: `boot.ts:321` posts (`worker-link.ts:500-501`: the count
  goes up, the post takes it), then `boot.ts:331` hands `link.posts | 0`.
- A block's `post_used`, its facing and the aim it holds are one snapshot's: one step builds the command from the
  newest post, runs the tick, takes the snapshot and writes the block (`crates/sim-wasm/src/local_match.rs:146-181`;
  `crates/client-endpoint/src/endpoint.rs:292-305`, `:383-400`; `block.rs:183`, `:215`, `:231`). The room names the
  last command it ran and sends his row as it stands after that tick (`crates/room/src/lib.rs:420-443`).
- Where `post_used` cannot follow (no new command, a ring miss, `endpoint.rs:393-398`) it stays older, so a take
  comes later, never earlier.
- So a block at or past the turn's post holds a state that has seen input at least as new as the page's last turn.
  Every post after that turn was a keep on the page; standing still the two centres are one, so they are keeps on
  the server too, and its facing is final. The page takes it once.

A model on the real `AimLine` (scratch, outside git; method below): my finding's four cursor paths, the brief's
cases A and D, and three walk-then-stop runs; both phases of the server's sample, the picked block 0 to 3 ticks
behind, and post numbers that cross 2^31 and 2^32.
- 186 runs: at rest the drawn turn equals the server's facing to the bit in all of them; 0 breaches of the property.
- It reproduces the defect's sizes under the old rule (1.8, 2.2, 9.0 and 45.0 degrees, as in `netcode-architect-close.md:48-56`)
  and shows each healed by exactly one take, 1 to 19 frames after the page's last turn.
- Case A (rest, one frame outside, back at the same centimetre while the picked block is the old one): the page keeps
  its own turn until a block at or past the turn's post, then one take. No take from a block before the turn.
- Case B (walk, then stop): equal to the bit at rest in all 18 runs. Case C (no aim on either side): `line.test.ts:154-170`.
- The model can fail: with the post compare taken out (M1) 33 runs breach, with the aim compare taken out (M3) 44,
  with the take taken out 94 stay apart at rest.
The real page agrees: `close/latch-before-4be2b41a.log` (85.62 degrees apart, 3 of 3 rounds) against
`close/latch-after-fix.log` (the same to the 32 bits, 3 of 3 rounds, and four walks).

Can the page take a facing older than its own last turn? Not by this rule in today's build. The one way is the
stale row the reader's comment states (`rows.ts:134-138`): a snapshot without his soldier keeps his row while
`post_used` moves on (`endpoint.rs:383-385`, `:400`), and the room leaves him out only for an empty slot
(`room/src/lib.rs:428-431`), which no match has today. STATUS:84 carries it. Checked and right.

## 2. `post_used`, and what the fix can reach
- The circle: both numbers are whole 32-bit (`rows.ts:141` reads it signed; `#turned` is an `Int32Array`,
  `line.ts:104`), and `((a - b) | 0) >= 0` is the right compare for a circle of 2^32. `rows.test.ts:274-285` and
  `line.test.ts:253-269` hold it at both wraps; my model crossed both too.
- `#turned` is not set back on a new soldier, a replay or a frame without his pose (`line.ts:133-149`). That only
  delays a take by the block's lag; it never brings one forward. Sound, and the brief said so.
- Nothing the fix adds reaches a command, the state or the wire: it reads a getter (`link.posts`) and one field of
  a block, and writes `#facing`, which goes to `turn` and the segments (`boot.ts:332-335`). `three-picture.ts` and
  the input path are not in the diff.

## 3. Do the tests hold the rule
The rule inside `update`: yes. Each wrong variant I could think of fails a named test, and `close/bites-fix.log`
shows 13 of 13 (I read it, I did not run it): no post compare, no aim compare, never taken, taken on a turning
frame, a plain signed or unsigned compare, past and not at, the turn's post not kept, none not equal to none, x and
z only. A take made only once after each turn would pass `line.test.ts` but fails the heap loop's frame check
(`line-heap.loops.mjs:138-140`, facings in turn; `line-heap.test.mjs:86` asks 0 wrong frames). CI on f3d66f43:
`line.test.ts` 14, `rows.test.ts` 16, the heap test with the twelfth kind, 447 unit tests, Chromium 99, Firefox 8
(`close/ci-toolchain-f3d66f43.log:3252`, `:3254`, `:3341`, `:3365`, `:3369`, `:4063`, `:4090`).

**A variant that passes every test: a wrong number handed at `boot.ts:331`.** See the Low.

## 4. Findings

### Low: the hand-over of the post at `boot.ts:331` is held by no test
A real defect in what the tests hold, not in the code: the code at this head is right.
- The rule's second half stands on two things outside `line.ts`: `link.frame` runs before `sights.update`
  (`boot.ts:321`, `:331`), and the number handed is `link.posts`.
- Every committed test calls `update` itself with a post of its own (`line.test.ts`, `line-scene.test.mjs:49`,
  `line-heap.loops.mjs:104`, `:138`). No test drives `boot.ts`'s frame.
  - The search: grep for `startGame` and `app/boot` in every `*.test.ts`, `*.test.mjs` and `*.spec.ts` under
    `packages` finds source scans and the fence's import rules only.
  - The browser specs drive the real page, but none goes near his feet (grep for "close aim", "his feet", "near-feet"
    and "latch" in `packages/e2e` `*.ts`). The page's-turn spec keeps the cursor at a quarter and three quarters of
    the window's width (`packages/e2e/tests/skeleton/sights.spec.ts:569-570`), where no frame is a keep.
- A number that is too old passes them all. It passes the uncommitted real-page check too, which judges only the
  end (`close/latch-check.cjs:80-90`, `:131-133`).
- In my model, on the real `line.ts`, with a wrong number handed in `boot.ts`'s place:
  - the post before (the two calls swapped): 9 runs breach;
  - the newest block's `link.postUsed`: 9 runs breach;
  - a constant 0: 30 runs breach, and 8 stay apart at rest once the posts pass 2^31.
  Each breach is case A's jump back: "took the facing of a block that ran post 50, before the page's last turn at post 51".
- The ruling picked M2 over M1 for exactly this property, and nothing holds the line that gives M2 its number.
- Reach: one frame to three ticks of a wrong turn, in a rare cursor movement, healing by itself. So Low.
- What would hold it: one case that drives the page's own frame through case A (a browser case near his feet with
  the specs' `holdRay`, or a test of the frame's order). The lag stop re-bases the page's facing anyway
  (`netcode-architect-close.md:230-233`).

### Notes (no id)
- **A record sentence that the bites do not bear out.** `close/line-tests-red-4be2b41a.log:17-19` says each of the
  two tests that pass on both sides "is proven by its bite". `close/bites-fix.log` has no bite that fails "where the
  server ran the turning post itself, the kept facing and the server's are one" (`line.test.ts:198-208`): its block
  faces as the page does, so the turn is the same whether the page takes or keeps. The ruling's condition 3 named
  the brief's tests 3, 4 and 6, and those are proven (the M3 bite, "taken after a turn too"). The card and STATUS do
  not repeat the sentence. Keep it out of the pull request's text.
- **The settle's angle has no bound in the rule.** The four real walks settle by 0.00 to 0.04 degrees
  (`close/latch-after-fix.log:5-8`). A made walk with the cursor fixed 6 cm from his drawn feet settles by 85.2
  degrees (my model; the real camera's look-ahead makes that rare, not impossible). Brave step 7's line should say
  his figure may turn once, shortly after he stops, and give 0.04 as what was measured, not as the most.
- **My pass's smaller note stands as it was** (`netcode-architect-close.md:102-104`): the aim the page holds through
  a ray that aims at nothing is the page's own, and this fix does not take it up. A ray that points down always
  gives an aim (`cast.ts:267`). By my arithmetic from today's camera table, not run, every ray points down: the
  resting view is `atan2(height - look height, run)` (`camera/follow.ts:245-246`), a tipped view is never flatter
  than the table's 36 degrees unless it rests flatter (`follow.ts:250-252`, `sights.ts:57-59`), and that leaves the
  ray nearest to level about 10 degrees below it (the 52-degree presets; about 23 with the default 13-degree lens;
  `content/camera/follow.json:5`, `:21`, `:38`). A camera table with a low floor and a wide lens would reach it. The lag stop's.
- After the match has ended, `link.frame` posts nothing and `link.posts` stands still (`worker-link.ts:497`). The
  page may then take from a held block. A dead match; nothing to do.
- STATUS's words in my field hold: the keep's sentence (`docs/STATUS.md:21`), and lines 81, 84 and 86.

## The model's method (so that anyone can run it again)
`/tmp/claude-0/s/792714475757/scratchpad/nc1-look/model.mjs`, run with `node --experimental-strip-types` (Node 22.23.5).
- It imports the worktree's `line.ts`, `cast.ts`, `world.ts` and `rows.ts`, and builds blocks as `line.test.ts:38-57` does.
- The page: 60 frames a second, one post a frame, numbered from 1 (and from 0x7fffffe0 and 0xffffffe0).
- The server: one tick every second frame (two phases) from the newest post. Its aim is the copy's `aimPoint`, its
  facing the copy's `facingToward` at its own centre; a block per tick with that facing, that aim and `post_used`.
- The page's newer block is 0, 1, 2 or 3 ticks behind the newest; the blend is 0.5.
- After each path the cursor rests for 600 frames.
- It judges: the end (the drawn turn is the server's facing to the bit); every turning frame is the page's own
  turn; and a keep that changes the turn takes the newer block's facing, from a block with the page's aim and a
  post at or past the page's last turn.
- `mutants.mjs` beside it writes three changed copies of `line.ts` into the scratchpad; the model's second argument
  hands a wrong post in `boot.ts`'s place (`before`, `used`, `zero`).
- Limits: the server here is the page's copy, which the committed vector holds equal to the simulation, not the
  Rust code; the walks use a camera fixed to his drawn feet, which the real camera is not.

## Not checked
- I ran no cargo, vitest, build or browser (the machine was busy). The tests' green is CI's log on f3d66f43, read;
  the 13 bites and the two real-page logs are read from the builder's logs, not run again.
- The heap test's method, the frozen files' diff and the 60 runs (the ruling's conditions 5 to 7): out of my seat.
  I read only that the twelfth loop takes the server's facing on every call with an aim held.
- The other fixes of the pass (EA-H1, the fence, the ADR words, the docs lines): not this look.
- Play over a real link: `post_used` under loss, latency or a snapshot that comes late is reasoned from
  `endpoint.rs:362-400` to err older, and no test with injected latency or loss touches this rule. The local match
  is the only match today.
- The stale-row exception (no test can reach it today). Safari. Displays faster than 60 Hz were not modelled.
- Whether a ray can aim at nothing in play: arithmetic from the camera table only (the third note).

## Slips of my own, disclosed
- Two `git -C` reads at the start, both refused by the hook; every other git call was its own command, run in the worktree.
- I ran `node` on scratch scripts while a build ran: ten short runs (three of the model alone, then `mutants.mjs`
  and six of the model in one command). The brief names cargo, vitest, builds and browsers; node is none of them, but I say it.
- Scratch files outside the tree, in the session's scratchpad `nc1-look/`: `model.mjs`, `mutants.mjs` and three
  changed copies of `line.ts`. One change to `model.mjs` was a shell write, where the Write tool was the way.
- The advisor tool timed out on my first call, before the model; its second call, after these notes were first
  written, found two wrong citations, the camera claim not read at its source and the Low's wording, all set right here.

Decisions needed: none. For Mustafa: nothing.
