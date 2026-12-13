# Card: "the shot", Shoot's first half, pull request 2 of 4 (lane 1: Builder V11; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-13 22:05 UTC, the card's last version: it holds the pull request's text._
## Goal and branch
He fires and sees and hears each shot the server fires. `claude/nice-hypatia-7u6c9z` (draft #130) from main 4ba45194, which
has not moved. Code done at e0e79e8f (the fix pass). Next: the card leaves the tree, CI on that head, the advisor agent's look,
READY. It merges on his typed go for its exact head, after his listen on the preview (SHOT-EARS (a)). Open questions: none.
## Pull request text
- What he gets: each shot the server fires shows a flash at his gun, a tracer to where it stops and a short stand-in sound; the
  aim line is dark grey while his gun comes back up after a sprint and reaches the gun's 55 m range; a development build's
  readout times the click to the flash.
- Simulation: shots leave after the push, in slot order, with one draw of the spread stream each (refused casts too); the
  spread is uniform in its tangent and turns a shot sideways only; the stream's position and the tick's shots live in the
  authority's part of the state. Recordings made anew: every shared column equals main's, byte for byte.
- Closed: N4 (the replay names the first step either column differs at); E2-3 (`Secret`: the seed can only be counted or
  hashed); C2 at spread 0, its limit stated in lane-1.md (with a hip spread two seeds differ in the shots' end and stop alone).
- Wire and room: protocol 3; each snapshot carries the tick's shots, a fixed array of 48 (up to 1,440 B unquantised), his
  own too until Lag: a departure from ADR 0001 part 6, marked in the room's code and in lane-1.md.
- Block and page: a 48-row shots section (block 3,528 B); each block's shots pooled once on arrival (192; older than 10 ticks
  dropped unplayed, counted); one plain-line buffer of 32, the aim line first, the oldest effect dropped and counted; the
  sound is one fixed-seed noise burst made in code, at most 3 voices, started on a press of fire.
- Rust evidence: 663 tests, release tests, clippy, rustfmt, wasm32; the hostile-bytes tests carry shots on all three readers;
  nothing allocated in a tick with shots; the made gun's 45 turned shots equal bit for bit natively, in Node and in Chromium.
- Page evidence: Node tests for the pool, the effects, the cap, the sound's exact length, peak and level, the voice cap, the
  latency, the weapon read and its ties to `Gun::take`; one Chromium fire test (one click: his shot within a window of ticks,
  the drawn segments rise and fall back, the click timed). CI green on 41138664 before the fix pass.
- Readout pair (DEV-READOUT (a)): before (main) the readout has no shots line; after (development page in Chromium here):
  "shots: 1 taken · 1 drawn · 0 unplayed · 0 cut · 1 heard · click to flash: 79.90 ms (median 79.90 ms of 1)".
- Renders, development page in Chromium with the software renderer: the flash star and the tracer at his gun, held fire,
  fire in the sights, the line dark grey right after a sprint and bright once his gun is up; main draws nothing on a click.
- Review: rust-reviewer, netcode-architect, engine-architect (no Critical, no High). One fix pass under SMALL-FIX A: the
  loopback takes the longest snapshot (NA-1, EA-2); a repeated tick keeps the shot pool (NA-2, EA-1); picture.ts's text
  (EA-3); the spread check fires at a slant, so it can tell a fused multiply-add (M1). No second round.
- Defaults for his veto: no crosshair; the hard end at the range; the sound's character, length and level; the darker grey;
  the tracer's and the flash's look and length; the line ending at the aimed spot; the map's sides stopping nothing; spread
  uniform in its tangent; tracer and flash drawn over walls; the event age of 10 ticks; no art-director look.
- Brave list, on the preview: (0) the head the link names is this one. (1) One click: one flash at the gun, one tracer to where
  the shot stops, one short, low sound. (2) Hold the button: shots at the SMG's pace, each with all three; the sound never
  stacks loud. (3) Fire at a wall: the tracer ends on it. (4) Aim with the sights at a spot on the floor and fire: the tracer
  runs on past the line's end. (5) Sprint, then aim: the line is dark grey for about 0.15 s, then bright. All pass: "merge #130".
- Not verified: his ears; Brave; a real GPU; the fire spec in Firefox (Firefox runs rule and replay specs only).
- Size: 3,909 counted lines of 6,600 (6,931 lines of data and generated files left out).
- Lows, not carried: misplaced doc comments (room lib.rs, codec.rs, room any_bytes.rs); no doc on `Gun.spread_tan_sights`
  or `Fnv1a64`'s methods; step_alloc never holds fire and aim together; one tick per block's shots; the block's 48 rows
  online; the palette's order. Carried in lane-1.md as security: SHOT-VIS (every shot goes to every client, unfiltered).
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/shoot-shot/`.
