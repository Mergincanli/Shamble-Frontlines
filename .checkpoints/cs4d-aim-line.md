# Card: change-set 4d, second pull request, "the aim line" (lane 1: Builder V8 hands the seat to Builder V9)
_Overwritten, never appended. Written 2026-12-07 about 19:10 UTC, set right 19:20 UTC, at the seat move (SEAT-OUT)._
## State: a1 to k pushed and green (k's head 4be2b41a); the one review pass is back; the one fix pass is half built
and **pushed as work in progress at f9d653cf7a1f5da32893351b1d42ce5a83b2f296** (17 files, +1,308 / -67). CI has not
run on it: it went out with this card's `[skip ci]` commit. No commit so far is the READY head. **His word of
7 December, 18:59 UTC** (`his-words/mustafa-2026-12-07-seat-out-for-builder-v9.md`): the first rating's model alone
finishes and reviews the close, in Builder V9's chat (8 December, 20:00 Amsterdam). This seat-out ran on the second
rating's model by his switch: it packed and pushed, wrote no code and ran no review. Board add-on active.
**His word of 7 December, 14:13 Amsterdam** (`his-words/mustafa-2026-12-07-four-decisions-after-audit.md`, lines 40
to 48): paragraphs A to E (SMALL-FIX, LOW IDS, STATUS and REPO_MAP, CI, nothing in DECISIONS) hold in this close;
reviewers' and the advisor agent's prompts carry them, and lane 1's status file stands for STATUS.
## Goal: 4d's second pull request (his SIGHTS-CUT (a)): his aim line, cast by a vector-held copy. Stop: 8,400 lines.
## Branch: `claude/brave-cray-s4ba3l` (V8's worktree `.gate/cs4d-aim-line`, local `v8-cs4d-aim-line`), from c1e67fda
(V7's SEAT-OUT); Builder V8 pushes nothing more there. Main: ba4be1f0 in at 455954f2; ddf117cf in at 08a241bc; the
count's base is ddf117cf (6,465 at k; the fix pass not yet counted, projection about 6,750). Main is now 9f03a931
(#108, the rules lane's 8b-2, at 3601476d, 14:58 UTC; then #109, lane 2, 18:23 UTC); the docs and CI diets follow.
## The fix pass so far (notes `.gate/notes/cs4d-sights/close/`: `findings.md`, the ruling `advisor-fix-ruling.md`)
1. The close-aim High (NC-1 = EA-H2), done: after a keep the page's facing becomes the server's once the frame's
   newer block holds the page's aim (none equals none) and its tick ran a post made at the page's last turn or after
   it (`line.ts`, `rows.ts` `postUsed`, `boot.ts`). Red on 4be2b41a in 4 tests, green now; 13 bites; real page 85.62
   degrees apart before, equal after (`latch-*.log`).
2. The heap files, done: a twelfth kind (at rest, the server caught up), red on the old `line.ts`, frozen first; 60
   runs alone, 0 failed (`heap-60.log`, `heap-60-report.md` with the four new hashes).
3. The vector High (EA-H1), done: 1,000 seeded facings on stream 102 after every old line (3,077 of 3,077 kept in
   order, `old-lines-stay.mjs`); three named shots for RR-AL-1 and 2 (`reach-minus-zero`, `start-level-with-a-top`,
   `-side`); the text 4,080 lines, 3,201 cases (18, 1,080, 5, 1,024, 1,074), every count literal moved; each shot's
   wrong variant fails natively (scratch copy) and in the copy (`copy-mutants-*.log`), unseen on the old text.
4. Small fixes (paragraph A), done: the fence (only `app/boot.ts` imports `cast/`, only `line.ts` and `world.ts`;
   nine plants found); ADR 0004 parts 7 and 10 (his to approve at the merge). Not done: the docs lines.
Checks on f9d653cf's tree: sim 277 + 18, native sights 6, page cast and soldier 58, gate PASS (smoke skipped). Not
run: the WebAssembly sights test in both profiles, the browsers' sights spec, `local-checks-v8.sh all`, CI.
## Paused at, where Builder V9 starts: two readings not yet explained
(a) The sweep (each of `cast.ts`'s 78 `Math.fround` taken out alone): the engine seat reported 38 unseen on the old
text; the same script here gives 53 on the old text and 49 on the new (`sweep2-old-text.log`, `sweep2-new-text.log`,
`sweep-after-fix.log`; the seat's `scratch/sweep.mjs`). The four steps EA-H1 named are seen now. 53 against 38 is
untraced; STATUS's N waits on it.
(b) `heap-60.log` run 36 (lines 2591-2665): "a wall's top" held 528 and 696 bytes in 2 of 9 windows, one under
`enterRamp` (`cast.ts:187`); median 0, the run passed. Step h's 360 runs had strays in the idle only. Read it against
`step-h/heap2-fix-360.log` and the test's rule before STATUS's heap sentence is written.
## Builder V9's steps, in order (the ruling's condition 13 takes the order of `advisor-fix-brief.md` part 3.6)
1. Seat-in by his message; finish (a) and (b); the advisor agent rules if either is a finding.
2. The rest of the fix pass: STATUS line 21 and REPO_MAP rows 83, 101, 109, 130, 173 by paragraph C (3,201 cases, 12
   kinds, the heap sentence with both run sets and the hashes, the sweep's N, RR-AL-5, NC-5, Safari open, NC-6 by
   id, `post_used`'s exception); each small fix's lines counted; gate; local checks whole; the count; push; CI.
3. The finders' one looks: netcode-architect on point 1, engine-architect on point 3: new agents (this chat's cannot
   be resumed), each given its own finding (`*-close.md`) and the fix's diff only; a High there goes to Mustafa.
4. Both page builds; the find pass and both shoot passes (`renders.cjs`); look at every picture.
5. art-director apart on the renders against LOOK_V2 (`art-brief.md`; its High stops READY).
6. Main's last take-in by 3.6, on 8b-2's MAIN MOVED (15:02 UTC); both sides whole, paragraph C if the docs diet is in.
7. The six heap files hashed again; the advisor tool; the advisor agent's look at the final head.
8. The PR text (`pr-text-draft.md`, advisor-report form); this card out; CI green on the exact head; READY naming
   455954f2, 08a241bc and the last merge, with ALLOC-BROWSER's plan.
## For the PR text: fixes with no review (A); the ADR words (Safari open); the settle's angle, Brave step 7's line;
`post_used`'s risk; NC-6 by id; h's and j's stories; old and new heap hashes; "Lows, not carried" from all three.
## Slips: two `cd` in a longer command, the container restart, h's fix unpushed an hour (told at 09:26 UTC); then a
`git -C`, a `git branch -d` and a `git -c` (about 19:00 UTC), each refused by the guard; a `gh`, a `git log` and a `git
status` after other programs; the merge 08a241bc on a stale read of main; two more `cd` in a longer command; the
fix pass unpushed from about 14:18 UTC to the seat-out (the chat stopped at 14:51 on the usage limit, back at 17:59).
## HAND-OVER: `.checkpoints/cs4d-aim-line/handover/` (412 files with its README and SHA256SUMS): Builder V9 checks
it, copies it to `.gate/notes/` and takes it out of the tree in its first commit. Waits on Mustafa: nothing.
