# For the advisor agent: a real defect found by a look, after the fix pass's commits (one question, two parts)

Written 2026-12-08 about 21:38 UTC by Builder V9 (lane 1), in the aim line's close. Read on 27d7044a (the card only
above c3185bc1). Your ruling of tonight is saved word for word as `close/advisor-status-form-ruling.md` and is
followed: the seven lines stay, no fold, no take-in yet, DECISIONS by date. Paths are relative to the notes folder
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/` or to the worktree.
His word of 7 December (paragraphs A to E): `his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`; C
says his lane's status file stands where CLAUDE.md or an agent file says STATUS holds a change-set's lines (until
the docs diet is on main, that is still `docs/STATUS.md`).

## What came back since your ruling
- The engine seat's one look: HOLDS (`close/engine-architect-fix-look.md`). Its one Low is wording (`cast.ts:47`
  closes by reading): under "Lows, not carried" in the pull request's text, no push, by your ruling's reasons.
- The netcode seat's one look: HOLDS, NC-1 is closed (`close/netcode-architect-fix-look.md`). One Low, which the
  seat itself calls "A real defect in what the tests hold, not in the code" (`:72-94`): the line's rule for a kept
  facing needs `link.frame` to run before `sights.update` and the number handed to be `link.posts`
  (`packages/client/src/app/boot.ts:321`, `:331`), and no committed test drives `boot.ts`'s frame, so a wrong number
  there passes every test. In its model on the real `line.ts`: the two calls swapped, 9 runs breach; the newest
  block's `link.postUsed`, 9; a constant 0, 30. Reach, in its words: "one frame to three ticks of a wrong turn, in a
  rare cursor movement, healing by itself. So Low."
- The art-director is still looking. CI's toolchain run on c3185bc1 (48162898857) had not ended at 21:32 UTC.

## The question
**(a) In general:** does his paragraph A reach a real defect of at most 15 changed lines that a look finds after the
fix pass's commits (a finder's one look, or the art-director's)? A's words: "A real defect that takes at most 15
changed lines is fixed in that pass, whatever its severity. The 15 lines count the fix itself, added plus removed;
the test that proves it comes with it and is not counted. Still one pass and never a second round: such a fix gets
no new review". And for the larger ones: "everywhere else a Medium, and a Low that is a real defect, is one line in
your lane's status". Against it: CLAUDE.md step 5, "A Low or a wording finding causes no push and no new review",
and that the brief I gave the art-director says the fix pass is over.

**(b) This Low:** which of the two?
1. **Fix it now under A, with a text test** (my pick). Draft, in notes only: `close/post-handover-test-draft.md`;
   tried outside the tree by `close/scratch/handover-trial.mjs` (TRIAL OK: the real `boot.ts` passes; six plants
   and the seat's three wrong variants written into the real file are each found).
   - Where: `packages/client/src/cast/fence.test.mjs`, this lane's file, which already reads the page's sources as
     text with plants. Not `packages/e2e/tests/node/sources.spec.ts` (the source scan his item 8 fences).
   - About 35 lines, all test; no line of the page changes, so the fix itself is 0 changed lines under A. None of
     the heap test's six frozen files is touched.
   - It holds by text only (the two calls' order and the update's last argument). It drives no frame; the pull
     request's text says "held by text" and names the browser case near his feet as a note for slopes.
   - One plain push, after the toolchain run on c3185bc1 has ended and its heap windows are read; gate, the page's
     unit tests and the count (6,701 at f3d66f43 against his stop line of 8,400) run again first; CI on the new head
     is one more heap run for the tally. Main has not changed `boot.ts`, the copy's folder or `soldier/` since
     ddf117cf, so the take-in cannot turn it red.
   - After it no open line remains for this Low. Is that right, or does the missing driving test still want a line?
   - REPO_MAP: its row for the folder says what `fence.test.mjs` holds (`docs/REPO_MAP.md:162`, last sentence). My
     pick: one clause there ("and holds by its text that boot's frame posts before it updates the line and hands
     it `link.posts`"), nothing in STATUS. Or no docs change at all (C: "as small as you can")?
2. **One open line and no push:** an eighth line under "Open findings and marks" (109 lines after the take-in),
   e.g. "- **Aim line, the post's hand-over:** no test drives the page's frame near his feet: a wrong post handed
   at `boot.ts:331` passes every test; slopes adds the case." (148 characters).

## What I take from the look whatever you rule
- Brave step 7's line: "a small turn" does not hold, the rule has no bound (a made walk in the seat's model settles
  by 85.2 degrees). The pull request's text will say his figure may turn once, shortly after he stops; 0.00 to 0.04
  degrees were measured in four real walks, as measured and not as the most.
- The sentence "each is proven by its bite" (`close/line-tests-red-4be2b41a.log:17-19`) stays out of the pull
  request's text: no bite fails `line.test.ts:198-208`.
- Not verified, in the text: no test with injected latency or loss touches the keep's rule; the look ran no cargo,
  vitest, build or browser.
- The seat's model and its mutants are copied to `close/scratch/nc1-look-model.mjs` and `nc1-look-mutants.mjs`.
