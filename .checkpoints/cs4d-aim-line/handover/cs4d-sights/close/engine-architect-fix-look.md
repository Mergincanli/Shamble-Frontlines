HOLDS

# engine-architect: the one look at the fix of EA-H1 (the aim line's close, lane 1)

2026-12-08. The fix: `git diff 4be2b41a f3d66f43` for the files the brief names, and the committed text
`crates/devtools/vectors/sights-cases.txt` (blob d81c970c at f3d66f43 and at the head I judged,
27d7044a381cd141909eae5a8f56fba9eb2cbd8b). On this fix only (CLAUDE.md, the loop, point 5); Mustafa's word of
7 December, paragraphs A to E, read at `his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48` and applied
as my caller directs. Read only: `git status --short` is empty before and after. No cargo, vitest, build or browser
was run. The head moved twice while I looked (6914c67, c3185bc, 27d7044a): docs and the card only, nothing under
`crates/` or `packages/`.

## Verdict
The committed text now holds the copy's facing at an ordinary centre. Each of the four narrowings of EA-H1, taken
out alone, fails the text on a seeded facing line. No Critical, High or Medium. Nothing goes to Mustafa from this look.

## What I ran (plain Node 22.23.5, in `close/scratch/ea-fix-look/`, my own folder)
- Preconditions: of the sweep's inputs only `check.ts`'s one comment line differs between 4be2b41a and the head
  (`git diff --stat 4be2b41a HEAD -- cast.ts f32.ts world.ts check.ts app/content.ts`); the old text I used,
  `close/sights-cases-4be2b41a.txt`, hashes to 4be2b41a's blob 9c754ba8; `fix-diff-eah1.txt` equals git's diff
  (sha256 38955862...); no file under `crates/` or `packages/` changed after f3d66f43.
- `ea-sweep.mjs` (log `ea-sweep.log`): my close-review sweep, one set of mutated copies asked both texts, printing the
  first line each one differs on.
  - Unchanged: both texts pass. Old text: 25 fail, 53 unseen. New text: 29 fail, 49 unseen.
  - Unseen on the old and seen on the new: exactly four, EA-H1's. `:303` outer, `:304` outer and `:305` `dx * dx`
    first differ at `seed-facing-0000`; `:304` `az / 100` at `seed-facing-0001`. So it is the seeded facings that
    see them, not the three new shots (those stand earlier in the text).
  - Seen on the old and unseen on the new: none. Every other narrowing is seen or unseen at the same line as before.
- `ea-facing-count.mjs` (log `ea-facing-count.log`): each narrowing of `turn` taken out alone, counted over the facing
  lines by check.ts's own reading of a facing line (`check.ts:106-113`).

  | Narrowing taken out | Seeded lines wrong (of 1,000) | Named lines wrong (of 24) | My close-review rate |
  |---|---|---|---|
  | `:303` outer (dx) | 37 | 0 | 4.11 % |
  | `:304` outer (dz) | 74 | 0 | 8.14 % |
  | `:304` `az / 100` | 397 | 0 | 32.32 % |
  | `:305` `dx * dx` | 69 | 0 | 8.46 % |
  | `:303` `ax / 100` | 480 | 0 | 48.18 % |
  | `:305` the sum | 133 | 1 | 13.00 % |
  | `:305` `dz * dz` | 70 | 3 | 8.84 % |
  | `:305` the square root's | 0 | 6 | 0.00 % |

  Among the seeded lines every catch is by the turned facing's bits; none flips kept and turned. (The square root's
  narrowing is caught by named lines alone, first at `near-2cm`, a kept that would turn.) The unchanged copy gives
  all 1,024 lines.

## Question 1: do the seeded facings cover what the finding asked? Yes.
- Centres off the grid: no centre of the 1,000 stands on whole metres, or on the centimetre grid, on both axes; x runs
  -31.94 to 79.96 m and z -23.95 to 23.98 m (the scene's floor). What "ordinary centre" meant in the finding: 440 of
  the 1,000 have a difference of the rule that is inexact in f32 on at least one axis (x 171, z 335, both 66). Of the
  24 named: 0 (my script prints 1, which is the centre that is no number).
- Near and far: 204 aims within 0.37 m on both axes (96 kept, 108 turned), 796 farther (all turned); distances
  0.054 to 41.08 m; 72 within 5 cm of the 0.3 m close aim.
- Both rule sets: 889 under his rules (96 kept, 793 turned), 111 without the close aim (all turned).
- The writer, `crates/devtools/src/sights_cases.rs:861-876`: made by the writer, never by hand. `x` and `z` are below
  2^24, so `x as f32` is exact and the centre is one f32 division; the aim stays inside i16 (-6,200 to 10,999 on x)
  and can never be the no-aim word. Read, not run.
- The stream and the place: 102 is free (`sights_cases.rs:822` and `:828` take 100 and 101; `world_proofs.rs:814`
  takes 0 to 11 on the same seed). The block is drawn after the shots'. `git diff --numstat`: 1,004 lines added, 1
  removed, and the removed one is `counts`; the hunks are `@@ -1057,9 +1057,12 @@` (the three shots) and
  `@@ -3074,4 +3077,1004 @@` (1,000 `seed-facing-` lines at text lines 3080-4079, and `counts` at 4080). So every
  old line stays, in order.
- The counts: 18 + 1,080 + 5 + 1,024 + 1,074 = 3,201, and 3,201 lines hold ` -> `; no `broken:` line.
  `tests/sights_cases.rs:697-701` pins the total and 1,000 names of each seeded kind. A grep of the head for the old
  numbers (`2,198`, `1071]`, `5, 24, 10`) finds only STATUS's own "2,198 at step j".
- CI's toolchain run on f3d66f43 (`ci-toolchain-f3d66f43.log`, by log line; no `##[error]` line in it): the text
  stands on its own 825, the Rust model of the copy gives it line for line 828, each shadow found 830;
  `cast.test.mjs` 3274; Wasm release and dev, "4080 lines, 3,201 cases" 3861 and 3864; Chromium, the module and the
  copy, `counts [18,1080,5,1024,1074]`, `same ""` 3975-3978; Firefox the same 4079-4082.

## Question 2: N and the STATUS clause
- N is right as recorded: 49 by the script, 34 by my count. The same 15 I set aside are all in the new unseen list
  (`:35`; `:180`, `:264` outer, `:272` outer, `:273` outer, `:324`, `:325`, `:405`, `:406`, `:407`, `:415`, `:448`
  to `:450` outer; `:413`). The six are among the 34 (`:141`, `:200`, and one each on `:255`, `:269`, `:350`,
  `:420`; those six lines hold 16 of the 34, the other 18 are elsewhere).
- The clause was ruled again while I looked. The brief quotes 6914c67's words ("the rest of the 34 are not measured,
  and slopes closes them too"); the head has c3185bc's ("how often any of the 34 changes an answer is not measured,
  and slopes closes the others too"). Both are true to my finding. The head's is the better word: my finding's "the
  other 34 are not measured" meant their rates, the six's included.
- The whole clause in row 21 (`docs/STATUS.md:21`, at the head) is true to my finding, sentence by sentence: 19
  changes tried (`step-h/bites-after-c.txt:21`); 78, 53, 15 and 38; four in the turn rule; the 1,000 seeded facings
  see those four; 34 stay (49 by the script), the six among them. The open line `docs/STATUS.md:83` says the same in
  157 characters.
- What I would change, one thing, and it corrects my own review (`engine-architect-close.md:71`, "matter for ties
  only"): that is right for `:49` and wrong for `:47`. Taking out `cast.ts:47`'s narrowing alone can change no answer.
  `FACING_NEAR` is read at `cast.ts:306` (`distance > FACING_NEAR`, the distance an f32) and at `check.ts:155`
  (through `hex`, which narrows), and nowhere else under `packages/`. f32(0.02) = 0.019999999552965164 is below the
  double 0.02, and the next f32 up, 0.020000001415610313, is above it (printed by `ea-facing-count.mjs`), so no f32
  distance answers the two comparisons differently. So "slopes closes them" can hold for `:47` only by reading, never
  by a case. My words for it:
  - row 21: after "slopes closes the others too" add ", `cast.ts:47` by reading (it can change no answer)";
  - line 83 (157 characters, counted): "- **Aim line, EA-H1's rest:** 34 of the copy's 78 narrowings are unseen by
    the committed text (49 by the script alone); slopes closes them, `:47` by reading."
  N stays 34: it is the count by the recorded method, and "can each be taken out unseen" is true of all 34.

## Question 3: new defects in this diff
None with an id. Lows, not carried (wording and notes; paragraph B):
- The `:47` wording above. It causes no push by itself; it rides if the docs lines are touched again, else it goes in
  the pull request's text and slopes' re-count sets `:47` aside.
- `sights_cases.rs:818`, "the named facings stand at whole centres": two of the 24 stand at (10.5, -3.25), exact in
  f32 but not whole. "at centres where the rule's differences are exact" is the true word.
- A note for slopes' rewrite of the text, not a defect: the seeded block holds no kept facing without the close aim
  (nearest aim 5.4 cm; the 2 cm rule is held at whole centres by the named facings and by the shot
  `zone-none-2cm-off-centre`). No narrowing is unseen because of it. And the hold on the four is the committed lines
  themselves; nothing committed re-runs the sweep, so slopes' rewrite re-counts N, as the open line already asks.

## Not checked
- Nothing run in cargo, vitest, a build or a browser: the native, Wasm, Node-suite, Chromium and Firefox results are
  CI's log lines on f3d66f43 and the builder's local log. That the committed text is the writer's own output is CI's
  `the_committed_text_stands_on_its_own ... ok`, not regenerated by me.
- The three named shots' rules (RR-AL-1, RR-AL-2; the rust-reviewer's seat, and no review by paragraph A): only that
  they are additions and that `copy-mutants-new-text.log` says "3 variants, 0 unseen".
- Whether any other of the 34 can change no bit: only `:47` is shown. The 34's rates stay unmeasured.
- The sweep is against the committed text only, under Node's engine; the mutated copies were not run in a browser.
- The rest of the pull request (the netcode seat's fix, the heap test, the other docs lines), and Safari.

## Decisions needed
None from this look.

## For Mustafa
Nothing.
