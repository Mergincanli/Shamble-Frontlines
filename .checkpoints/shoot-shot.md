# Card: "the shot", Shoot's first half, pull request 2 of 4 (lane 1: Builder V11; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-13 21:07 UTC: steps 1a to 3 are pushed; draft #130 follows the branch._
## Goal
He fires and sees and hears each shot the server fires: a flash at his gun, a tracer to where the shot stops, a short
stand-in sound; the aim line dark grey while his gun comes back up after a sprint; in a development build the readout's
click-to-flash time. Stop line 6,600 counted lines (his GUN-SIZE (a)); merged by 18 December; it merges on his typed go
for its exact head, after his listen on the preview (SHOT-EARS (a)). Class needs-mustafa, risk tier 1.
## Branch and last pushed commit
`claude/nice-hypatia-7u6c9z` (stands in for `cs/<slug>`; draft #130, opened by his Advisor), from main
4ba4519414c7a764fb16597cc739a71c90b18e4b. Last pushed: 312d69b7 (step 3); before it daa95c3c (2), bcad6f0a (1c),
e3cba68f (1b), 69363843 (1a).
## Done
Guard check, first report, status thread; the reads; the plan (`.gate/notes/shoot-shot/plan.md`) and the advisor agent's
APPROVE on 24 conditions (`.gate/notes/shoot-shot/advisor-plan.md`, both outside git); base: 647 Rust tests pass.
Steps 1a to 3: E2-3's `Secret`, N4's either column; the shot in the simulation, the recordings anew, C2's test; the
shoot recording's shots read part by part; protocol 3 and the room's snapshots with the tick's shots; the block's shots
section (3,528 bytes, hash 0x3e207630), the endpoint's list, the hostile-bytes tests with shots, the made gun's 45 turned
shots by bits (native writes `spread-shots.txt`, Node and the browser replay it on the built Wasm). At 312d69b7: 662 Rust
tests, 572 in release, clippy and rustfmt clean, the Wasm builds, the generated types stable, the gate PASS (5a skipped
here: the toolkit's Playwright wants Chromium 1194, this container has 1243 and forbids installs; CI's smoke runs it).
TypeScript tests and type checks run in CI only: `npm test` and `npx vitest` are refused here. Counted 2,405 of 6,600.
## Steps (each its own green commit, the gate after each)
1a. E2-3 and N4. 1b. The shot in the simulation. 1c. `shoot`'s shots read part by part (PM-0004-54's tie).
2. Wire and room. 3. Block, endpoint, Worker; the made gun's shots by bits, native, Node and browser.
4. The page; `fire.spec.ts`. 5. Docs lines, renders, the close.
## Symbols (condition 24). Added, by file; nothing public removed but `Gun`'s `Eq`
- sim `rng.rs`: `SPREAD_STREAM` (2), `signed_unit`. `fmath.rs`: `tangent_of`. `weapon.rs`: `Gun.range_m`,
  `Gun.spread_tan`, `Gun.spread_tan_sights`. `shot.rs`: `Shot`, `STOP_NONE`, `STOP_REACH`, `STOP_FLOOR`, `STOP_SHAPE`,
  `spread_turn`, `fire`. `world.rs`: `World.spread`, `World.shots`, `World.shot_count`, `World::shots`, `visit_shot`,
  `Secret`. `state_hash.rs`: `Fnv1a64` public.
- protocol: `ShotEvent`, `MAX_SHOTS` (48), `SHOT_STOP_*`, `Snapshot.shots` (a fixed array) and `Snapshot.shot_count`,
  `FLAG_SHOTS`, `DecodeError::Stop`, `EncodeError::Shot`; `PROTOCOL_VERSION` 3. room: `shot_event`.
- client-endpoint: header `shot_count`; section `shots`, `SHOT_ROWS`; `Endpoint::shots_dropped`. sim-wasm test
  `spread_shots`; vectors `spread-shots.txt` and `.content.json`; boundary test `spread-shots.test.mjs`.
- page `packages/client/src/shot/`: `events.ts` (`ShotEvents`), `effects.ts` (`ShotEffects`), `sound.ts` (`ShotSound`,
  `noiseBurst`), `latency.ts` (`ClickToFlash`), `feel.json`; `picture.ts`: `PLAIN_LINES_MOST` 32, `PLAIN_LINE_DARK`,
  `PLAIN_LINE_TRACER`, `PLAIN_LINE_FLASH`; `cast/line.ts`: a reach argument, `DARK`; `soldier/rows.ts`: shot readers.
## Conditions to keep in view for step 4 (full text in the notes)
Brave list (0) to (5) and "merge #<n>"; comments of three-picture.ts:76-79 and picture.ts:88; one merged plain-line
buffer, the aim line's segments first, oldest effect dropped at 32 and counted, a Node test; the event pool's size, its
overflow rule, events older than a set age dropped; another's shot drawn from its row's start; reach =
`Math.fround(range_m)` tied by a content-ties test, AIM_REACH_M with no gun; noise from a fixed-seed generator, never
Math.random, resumed on the first press. Defaults for his veto: no crosshair; the hard end at the range; the sound's
character, length and level; the darker grey; the tracer's and flash's look and length; the line ending at the aimed
spot; the map's sides stopping nothing; spread uniform in its tangent; tracer and flash over walls; no art-director look.
## Size
Planned against about 4,000 (steps 1 to 3 forecast 2,390, counted 2,405; page 1,465 and browser 90 to come); count
posted at 5,610; stop at 6,600.
## Next
Step 4, the page: `packages/client/src/shot/`, picture and three-picture, cast/line, content's `range_m`, boot wiring,
worker-link's shots on arrival, rows' shot readers, the readout's click-to-flash, one `fire.spec.ts` test.
## Open questions for Mustafa
None. To come: his listen and his typed go for the final head.
## Slips (this seat's own)
Chained git reads and one git inside another's argument; one `git -C` (refused by the guard); board thread reads piped
into jq, one with a changed page size. Stopped: one git per call, git first; board commands as given.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/shoot-shot/`.
