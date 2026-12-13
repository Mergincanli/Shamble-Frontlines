# Card: "the shot", Shoot's first half, pull request 2 of 4 (lane 1: Builder V11; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-13 21:35 UTC: steps 1a to 4 are pushed; draft #130 follows the branch._
## Goal
He fires and sees and hears each shot the server fires: a flash at his gun, a tracer to where the shot stops, a short
stand-in sound; the aim line dark grey while his gun comes back up after a sprint; in a development build the readout's
click-to-flash time. Stop line 6,600 counted lines (his GUN-SIZE (a)); merged by 18 December; it merges on his typed go
for its exact head, after his listen on the preview (SHOT-EARS (a)). Class needs-mustafa, risk tier 1.
## Branch and last pushed commit
`claude/nice-hypatia-7u6c9z` (stands in for `cs/<slug>`; draft #130, opened by his Advisor), from main
4ba4519414c7a764fb16597cc739a71c90b18e4b. Last pushed: 026e3e81 (step 4); before it 312d69b7 (3), daa95c3c (2),
bcad6f0a (1c), e3cba68f (1b), 69363843 (1a).
## Done
Steps 1a to 3 (CI green on 312d69b7: gate, smoke, toolchain): E2-3, N4, the shot in the simulation, C2, the recordings,
protocol 3, the block's shots section, the made gun's turned shots by bits native, Node and browser.
Step 4 (026e3e81; CI gate and smoke green, toolchain was running): `packages/client/src/shot/` (events, effects, sound,
latency, feel.json), the merged plain-line buffer (32), the dark line and the gun's reach in `cast/line.ts`, the weapon
read in content.ts with its ties, the readout's shots line, one `fire.spec.ts` test. Checked here: scratch Node runs of
every pinned number; both page builds with their checks; the development page in Chromium (one click: 4 segments, then
the tracer, then none; heard; click to flash 80 to 93 ms; 17 shots held for a second, all drawn and heard; 0 errors).
TypeScript tests and type checks run in CI only (`npm test`, `npx vitest` and `npx tsc` are refused here).
Counted 3,837 of 6,600 (data and generated left out). docs/status/lane-1.md lines written, not yet committed.
## Next
Step 5: commit the lane-1 lines; renders (after: one click, held fire; before: main draws nothing); the review pass
(rust-reviewer, netcode-architect, engine-architect at opus xhigh, SMALL-FIX paragraph A; netcode-architect's prompt
with C2's source text, E2-3 and the decoder refusals); one small-fix pass; CI green; the advisor agent's look; main in
if it moved; the card out of the tree; READY. At READY say whether the walkers (24 Dec) and slopes (27 Dec) move.
## Conditions still to show at the close (full text in the notes)
Brave list (0) to (5) and "merge #<n>" in the PR text. Defaults for his veto: no crosshair; the hard end at the range;
the sound's character, length and level; the darker grey; the tracer's and flash's look and length; the line ending at
the aimed spot; the map's sides stopping nothing; spread uniform in its tangent; tracer and flash over walls; no
art-director look. The event age is 10 ticks, not 3: the browser tests' machines draw a frame every 3 to 5 ticks.
## Symbols added (condition 24); nothing public removed but `Gun`'s `Eq`
sim: `SPREAD_STREAM`, `signed_unit`, `tangent_of`, `Gun.range_m`, `Gun.spread_tan`, `Gun.spread_tan_sights`, `Shot`,
`STOP_*`, `spread_turn`, `fire`, `World.spread`, `World.shots`, `World.shot_count`, `World::shots`, `visit_shot`, `Secret`,
`Fnv1a64` public. protocol: `ShotEvent`, `MAX_SHOTS`, `SHOT_STOP_*`, `Snapshot.shots`, `Snapshot.shot_count`, `FLAG_SHOTS`,
`DecodeError::Stop`, `EncodeError::Shot`, version 3. room: `shot_event`. client-endpoint: header `shot_count`, section
`shots`, `SHOT_ROWS`, `Endpoint::shots_dropped`. page: `ShotEvents`, `tickOf`, `ShotEffects`, `drawnTip`, `ShotSound`,
`noiseBurst`, `ClickToFlash`, `PLAIN_LINES_MOST` 32, `PLAIN_LINE_DARK/TRACER/FLASH`, `DARK`, `readWeapon`,
`WEAPON_NUMBERS`, `NOT_THE_WEAPON`, `SightsContent.rangeM`, `WorkerLink.shots`, `ShotRows`.
## Open questions for Mustafa
None. To come: his listen and his typed go for the final head.
## Slips (this seat's own)
Chained git reads and one git inside another's argument; one `git -C` (refused by the guard); board thread reads piped
into jq, one with a changed page size; one `npx tsc` tried after `npx vitest` was refused (also refused). Stopped: one
git per call, git first; board commands as given; no other way to run the TypeScript tests.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/shoot-shot/`.
