# Card: the gun tuning panel (lane 1: Builder V11), the pull request after the dummy and the hit
_Overwritten, never appended. Written 2026-12-22 13:50 UTC: steps 1 to 6 pushed; the one review pass runs._
## Goal (his order of 11 December, item 1, his words)
"the gun tuning panel (development builds only, modeled on the development camera panel: fire rate, spread, recoil and
the sprint-to-fire delay tuned live in Brave, with copy or export of the values, stripped from production builds)".
## Branch and last pushed commit
`claude/gun-panel-179752972618753` at 1b0b3d1b, from main f486a0e1 (#131 merged); draft #132 (his Advisor's). Counted lines
1,833 of the 4,000 stop line. He typed on 21 December: "You have full permission, don't ask for it and just get the task
done"; merging and his typed go for content/source/ stay with him.
## Done
Steps 1 to 6: weapon version 3 with the kick; the live swap (Room, LocalMatch, Sim); the Worker's two messages; the kick and
the jolt; the panel; its Chromium test; the dummy test's walk in a small window (CI's slow wide frames carried him past his
place). lane-1.md and REPO_MAP. Here: Rust 699 and 607, all six type checks, gate PASS, heap loops 0 bytes, the picture pairs.
## Next
1. The three reviews (.gate/notes/gun-panel/review-rust.md, review-security.md, review-art.md), then one SMALL-FIX pass.
2. CI green on the fixed head; the development zip of the exact head (its sha256 in the PR text), sent in his chat.
3. The card's last version, the card out of the tree, the advisor agent's look, READY, needs-musti.
## PR text (draft)
- His go is needed: content/source/ changes (SOURCE-GO: one row of his Export, the SMG's kick, 0), and security lines stay
  open in lane 1's status.
- What it does: in a development build the backquote key shows a gun panel beside the camera's: the time between shots, the
  spread from the hip and in the sights, the wait after a sprint, the kick. A change is played by the running match from
  its next tick; a number no gun can have is refused by name; Reset gives the content's back; Copy values gives his
  Export's names. A production build holds none of it, and the build refuses one that would.
- Seen by players: his drawn gun jolts back 6 cm on each of his shots and comes home in 0.08 s; his line, tracer and flash
  start from it. The view's kick is built and reads his Export's number.
- KICK-WHAT, the builder chat's recommendation his "all as recommended" took: "the view's kick is built and reads his
  Export's number, which is 0 for the SMG, so none shows until he raises it; the drawn gun jolts a little on each shot, as
  part of the figure".
- Defaults for his veto: GUN-LIVE (a), his Advisor's ruling: a tune is played live, in local development play only (veto: GUN-LIVE
  b); KICK-WHEN (a), his Advisor's: the kick comes here, where his GUN-WORK 6d said "The kick stays in the third pull request.";
  the kick widens the view about the cursor, so the aimed spot stays put, falls back in step with the lens and stops at 7 of
  52 degrees; the jolt's 6 cm and 0.08 s; no yellow in-use mark on this panel; the names' plain words are the builder's; one
  WebAssembly file for both builds, in which the tune call lies unused in production (veto: a second file).
- Same as before: a match nobody tunes runs tick for tick as main's (the four recordings' step hashes are main's).
- His Brave list A, the preview: (0) the head is this one; (1) backquote opens no gun panel; (2) the gun jolts a little on each
  shot, the view does not kick, the SMG's pace is as before. B, the zip (`node serve.mjs`, http://127.0.0.1:4173): backquote
  shows the panel; 0.2 s between shots is slower; hip spread 0.08 scatters; wait 1 s delays the shot after a sprint; kick 5
  widens the view at each shot and the spot under the cursor stays; Copy values and paste; Reset. All pass: "merge #132".
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/gun-panel/`.
