# Card: "the shot", Shoot's first half, pull request 2 of 4 (lane 1: Builder V11; goal: his GUN-FIRST (a), GUN-SIZE (a))
_Overwritten, never appended. Written 2026-12-13 20:55 UTC: steps 1a and 1b are pushed; draft #130 follows the branch._
## Goal
He fires and sees and hears each shot the server fires: a flash at his gun, a tracer to where the shot stops, a short
stand-in sound; the aim line dark grey while his gun comes back up after a sprint; in a development build the readout's
click-to-flash time. Stop line 6,600 counted lines (his GUN-SIZE (a)); merged by 18 December; it merges on his typed go
for its exact head, after his listen on the preview (SHOT-EARS (a)). Class needs-mustafa, risk tier 1.
## Branch and last pushed commit
`claude/nice-hypatia-7u6c9z` (stands in for `cs/<slug>`; draft #130, opened by his Advisor), from main
4ba4519414c7a764fb16597cc739a71c90b18e4b. Last pushed: e3cba68f (step 1b), before it 69363843 (step 1a).
## Done
Guard check, first report, status thread; the reads; the plan (`.gate/notes/shoot-shot/plan.md`) and the advisor agent's
APPROVE on 24 conditions (`.gate/notes/shoot-shot/advisor-plan.md`, both outside git); base: 647 Rust tests pass.
Step 1a (E2-3's `Secret`, N4's either column) and step 1b (the shot in the simulation, the recordings anew, C2's test,
condition 6's test): 657 Rust tests, clippy and rustfmt clean, the Wasm build, the gate PASS (5a skipped here: the
toolkit's Playwright wants Chromium 1194, this container has 1243 and forbids installs; CI's smoke runs it).
Counted 1,128 of 6,600. A worker restart lost about three hours with step 1b unpushed (nothing lost).
## Steps (each its own green commit, the gate after each)
1a. E2-3 and N4: `StateSink::secret` takes a `Secret` its outside readers can only count or hash; the replay report
    names the first step either column differs at. 1b. The shot in the simulation, the recordings made anew, C2's test,
    the hashes of before with the new fields left out. 1c. `shoot`'s shots read part by part (PM-0004-54's tie).
2. Wire and room. 3. Block, endpoint, Worker; the made gun's shots by bits, native and Node. 4. The page; `fire.spec.ts`;
   the browser's turned shots. 5. Docs lines, renders, the close.
## Symbols (condition 24). Added, by file; nothing public removed but `Gun`'s `Eq`
- sim `rng.rs`: `SPREAD_STREAM` (2), `signed_unit`. `fmath.rs`: `tangent_of`. `weapon.rs`: `Gun.range_m`,
  `Gun.spread_tan`, `Gun.spread_tan_sights` (f32: `Gun` keeps `PartialEq`, loses `Eq`; the module's float sentence
  says the owner's step stays whole numbers). `shot.rs`: `Shot` (slot, generation, gun, stop, start, end), `STOP_NONE`,
  `STOP_REACH`, `STOP_FLOOR`, `STOP_SHAPE`, `spread_turn`, `fire`. `world.rs`: `World.spread` (u64), `World.shots`,
  `World.shot_count`, `World::shots`, `visit_shot`, `Secret`. `state_hash.rs`: `Fnv1a64` public. `lib.rs`: exports.
- protocol: `ShotEvent`, `MAX_SHOTS` (48), `Snapshot.shots` and `Snapshot.shot_count` (a fixed array), `FLAG_SHOTS`,
  `DecodeError::Stop`, `EncodeError::Shot`, `decode_snapshot_into`; `PROTOCOL_VERSION` 3.
- client-endpoint `layout.rs`: header `shot_count`; section `shots` (`shooter`, `start_x/y/z`, `end_x/y/z`, `gun`,
  `stop`), `SHOT_ROWS`. devtools: `spread_shots`, vector `spread-shots.txt`.
- page `packages/client/src/shot/`: `events.ts` (`ShotEvents`), `effects.ts` (`ShotEffects`), `sound.ts` (`ShotSound`,
  `noiseBurst`), `latency.ts` (`ClickToFlash`), `feel.json`; `picture.ts`: `PLAIN_LINES_MOST` 32, `PLAIN_LINE_DARK`,
  `PLAIN_LINE_TRACER`, `PLAIN_LINE_FLASH`; `cast/line.ts`: a reach argument, `DARK`; `soldier/rows.ts`: shot readers.
## Conditions to keep in view (full text in the notes)
Brave list (0) to (5) and "merge #<n>"; C2 to its source words (state_lines equal at tick 0 and after equal draws, at
spread 0; the hip spread's limit stated); `World` holds the position, never a `ChaCha8`; shots after the push, one draw
each, refused shots draw too, the spread by the row's AIMING flag; `u` by 24 bits; `k == 0` leaves the bits;
native and Wasm by bits on the made gun; the Lag mark cites SHOOT and ADR 0001:303 and the unquantised 1,440 B; no
`Vec` in `Snapshot`, step_alloc 0 with shots; hostile-bytes tests; comments of three-picture.ts:76-79 and picture.ts:88;
one merged plain-line buffer, oldest effect dropped at 32; event pool size, age drop; another's shot from its start;
reach = `Math.fround(range_m)`, AIM_REACH_M with no gun; noise from a fixed-seed generator. Defaults for his veto add:
spread uniform in its tangent; tracer and flash drawn over walls; no art-director look.
## Size
Planned against 4,808 (1,882 at 2.555); count posted at 5,610; stop at 6,600.
## Next
Step 1c (`shoot`'s shots read part by part, PM-0004-54's tie on his standing shots), then step 2 (wire and room).
## Open questions for Mustafa
None. To come: his listen and his typed go for the final head.
## Slips (this seat's own)
Chained git reads and one git inside another's argument; one `git -C` (refused by the guard); board thread reads piped
into jq, one with a changed page size. Stopped: one git per call, git first; board commands as given.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/shoot-shot/`.
