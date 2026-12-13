# Card: "the shot", Shoot's first half, pull request 2 of 4 (lane 1: Builder V11; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-13 16:41 UTC: the plan is written and goes to the advisor agent; no code yet._
## Goal
He fires and sees and hears each shot the server fires: a flash at his gun, a tracer to where the shot stops, a short
stand-in sound; the aim line dark grey while his gun comes back up after a sprint; in a development build the readout's
click-to-flash time. Stop line 6,600 counted lines (his GUN-SIZE (a)); merged by 18 December (his Advisor's tripwire); it
merges on his typed go for its exact head, after his listen on the preview (SHOT-EARS (a); his order of 11 December).
## Branch and last pushed commit
`claude/nice-hypatia-7u6c9z` (the session's branch, standing in for `cs/<slug>`), from main
4ba4519414c7a764fb16597cc739a71c90b18e4b. Last pushed: none before this card.
## Done
The guard check (it asked, he denied); the first report; the status thread; the reads (CLAUDE.md, REPO_MAP, STATUS,
lane-1.md, V10's card at bde77d10, #123's text, Shoot plan revision 8 at 94055a82); the plan, outside git at
`.gate/notes/shoot-shot/plan.md`, its gist below.
## The plan in short (each step its own green commit, the gate after each)
1. Simulation: `Gun` takes the range and two spreads (tangents, the pinned libm at match start); spread stream id 2;
   `World` gains the stream's position (a plain u64) and the tick's shot list with its count, in the authority's part
   after the seed, hashed (condition 11); phase order: fold, moves and weapon steps (answers kept per slot), push, shots
   in slot order from the place after the push, tick; one draw per shot, always; the sideways turn d + k (-dz, 0, dx),
   k = u tan(spread); N4 and C2 met (C2 by my reading: its source wording is not in this container).
2. Wire and room: the snapshot's shots (at most 48; the decoder refuses more, a non-finite point, an unknown stop kind);
   protocol 3; his own shots included until Lag (ADR 0001 part 6's sentence departed from, marked in the code; one line in
   lane-1.md and one in the summary).
3. Block and Worker: the header's `shot_count`; a `shots` section, 48 rows of 32 bytes.
4. Recordings: `shoot` anew, its shots read part by part (PM-0004-54's tie); `walk`, `lane-walk`, `first-loop` anew
   (the whole column only).
5. The page, `packages/client/src/shot/`: events read on arrival, effects (a tracer streak and a flash star as plain
   lines), the sound (Web Audio, made in code, low, capped), the click-to-flash time, `feel.json`; `picture.ts`'s
   `PLAIN_LINES_MOST` 8 to 32 and three colours; `cast/line.ts` dark grey while the gun is not up, the gun's range as its
   reach; `fire.spec.ts` one test.
6. Close: lane-1.md lines (M1; NC-6's reach and where it closes; N4 and C2 met; the Lag departure), REPO_MAP's row,
   renders, the readout pair; one review pass (rust-reviewer, netcode-architect, engine-architect), one small-fix pass,
   CI, the advisor agent's look, READY.
## Conditions carried (V10's cards: bde77d10; 26e472a9 for revision 9)
11: the shot list in `World`'s authority part, hashed. 12: N4, C2; revision 9's condition-7 defaults for his veto; NC-6
open with its reach; the darker line's 0.15 s. 13: class needs-mustafa, the merge route his Advisor's. 15: M1's line in
lane-1.md. Revision 9's condition 1 (the tie restated, four cases) and its four risks.
## Size
Forecast about 4,000 counted lines (2,800 to 5,200), against 6,600; the count is posted at 5,610.
## Next
1. The advisor agent's review of the plan; its conditions folded into the build. 2. Step 1.
## Open questions for Mustafa
None. To come: his listen and his typed go for the final head.
## Slips (this seat's own, none refused but one)
Chained git reads on one shell line, one git inside another's argument, one `git -C` (the guard refused it); board
thread reads piped into jq, one with a changed page size. Stopped: one git per call, git first; board commands as given.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/shoot-shot/`.
