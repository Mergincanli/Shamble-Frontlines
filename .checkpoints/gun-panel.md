# Card: the gun tuning panel (lane 1: Builder V11), the pull request after the dummy and the hit
_Overwritten, never appended. Written 2026-12-22 14:20 UTC: its last version; next the card out, the look, READY._
## Goal and branch
His order of 11 December, item 1. `claude/gun-panel-179752972618753` at 31bb0f78, from main f486a0e1. Draft #132.
## Done
Steps 1 to 6 (1b0b3d1b); the one review pass (notes outside git: .gate/notes/gun-panel/review-*.md); the one fix pass
(31bb0f78). The zip and the pictures, built from 31bb0f78 (the commits after it touch only this card), go to his chat.
## Next
The card out of the tree (that commit runs CI); the advisor agent's look at that head; READY, needs-mustafa.
## PR text
- His go is needed: content/source/ changes (SOURCE-GO: one row of his Export, the SMG's kick), and security lines stay
  open in lane 1's status.
- What it does, in development builds: the backquote key shows a gun panel beside the camera's. Time between shots, spread
  from the hip and in the sights, wait after a sprint, kick: the running match plays a change from its next tick. A number no
  gun can have is refused with the reason. Reset gives the content's back; Copy values uses his Export's names.
- What players see: his drawn gun jolts back 6 cm on each of his shots and starts home at once (0.08 s); that is 3.5 to 7
  pixels at 1920 x 1080, by his facing. His line, tracer and flash start from it. Pace, aim and view are as before.
- KICK-WHAT, the builder chat's recommendation his "all as recommended" took: "the view's kick is built and reads his
  Export's number, which is 0 for the SMG, so none shows until he raises it; the drawn gun jolts a little on each shot, as
  part of the figure".
- On a kick the spot under the cursor stays and all else, his soldier too, draws in towards it; no aim moves. With the SMG
  held, a kick from about 2 up keeps the view wide and shaking lightly: his to judge.
- A production build holds no panel and nothing that asks for a tune; the build refuses one that would. The simulation's tune
  call itself lies unused in the one WebAssembly file (+525 bytes).
- Defaults for his veto: GUN-LIVE (a), his Advisor's: a tune is live, in local development play only (veto: GUN-LIVE b);
  KICK-WHEN (a), his Advisor's: the kick comes here, where GUN-WORK 6d said "The kick stays in the third pull request."; the
  kick's slope and most (7 of 52 degrees), the old game's, its fall in step with the lens, about the cursor, no shake; the
  jolt's size and time; one WebAssembly file for both builds; no yellow in-use mark; the sliders' spans; the names' plain
  words; the readout's "tuned live". The sights spread starts at 0 by SPREAD-SIGHTS (b), taken as recommended by his answer
  of 30 November; Copy values says so.
- Brave list A, the preview, 2 minutes: (0) the head is this one; (1) backquote opens no gun panel; (2) tap fire facing
  sideways, then up the screen: the gun jumps back a little; hold it 3 seconds: too little, right or too much? (3) fire with the
  sights up: the line stays on the gun; the view never kicks; the pace is as before.
- Brave list B, the development zip in his chat (`node serve.mjs`, then http://127.0.0.1:4173; sha256 349a92527ae7461a21b3
  5358f95fc9056e1c5fed07f80a70177e3f08be993592; its readout says 31bb0f78a, the same code as this head). Set a number, press
  backquote, fire: 0.2 s between shots is slower; hip spread 0.08 scatters; wait 1 s delays the shot after a sprint; kick 1
  held, 5 in taps, 5 held; Copy values and paste; Reset. All pass: "merge #132".
- Review pass: rust-reviewer, security-auditor, art-director, each REVISE; no Critical or High. Fixed in the one fix pass: CI's
  allocation test counted the kick's own `frame` as the link's (renamed `advance`; the test and its limit unchanged; its about
  130 bytes a frame, until the browser optimises it, now lie outside that sum); a production build that calls the tune is
  refused by the call itself (SEC-132-1); a refusal says why (AD-2); a test that running timers end as they were (RR-1).
- Listed in lane 1's status: the server must never swap a gun (SEC-132-2, security); the content fuzz holds no weapon file
  (RR-3, older than this).
- Lows, not carried: a typed text that is no number leaves the last refusal standing; the kick's plain words say "before it
  settles"; two test comments say 15 ticks for 16; a typed 10 s interval keeps the gun silent up to 10 s after Reset.
- Tests: Rust 700 (debug) and 608 (release); a match nobody tunes keeps main's step hashes in all four recordings; CI at
  1b0b3d1b: Chromium 126 of 127, the one the allocation count above. The dummy's browser test now walks in a small window
  (CI's slow wide frames carried him past his place). Pictures from 31bb0f78 in his chat: the jolt, the kick, the panel.
- Not verified: Brave, a real GPU, 60 frames a second, Firefox's page; how the jolt and the kick feel is his.
- Size: 1,902 counted lines of the 4,000 stop line (about 3,230 planned). The walkers and the punch follow only once the
  first hit, the shooting range and this panel feel good to him.
