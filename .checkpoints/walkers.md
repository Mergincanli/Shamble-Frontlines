# Card: the walkers and the punch (Shoot's first half, pull request 4 of 4), lane 1, Builder V11
Goal: two of three yard dummies walk; a shot aimed at a moving body as he sees it hits it; health bars over hurt dummies.
Branch: claude/walkers-179805549928218, cut from main 5890fdc2 (23 December). Stop line 2,400 counted lines, count posted at 2,040.
Start word: his typed "I played its good, continue" (23 December, 20:49 Amsterdam, his Advisor's thread; read at its source).
Plan: short, reviewed once by the advisor agent (APPROVE, 14 conditions, folded in). The building model: as he named for the panel.

Sums before step 1 (code / tests): shared 400 / 990; the endpoint's half of the aim 193 / 340: 1,923. The riding hit cross 45 / 75
goes last, only if the count leaves room (2,043). The page's own half (110 / 190: 1,690) is not taken: it misses at low frame rates.

Steps and symbols
1. Walkers: crates/sim/src/walkers.rs (WALK_SUFFIX, WALK_M, TURN_M, command); soldiers.rs (Targets::walker, walks);
   aim.rs (nearest, out of whole_cm); world.rs (take, out of fold; the call in authority_step). The scene: target_yard_a_walk (30, 18)
   facing 90, target_yard_b_walk (24.5, -7) facing 0. The level tool's pinned counts (lane 3 is parked: his Advisor, 23 December).
2. The aim through the shot's tick: aim.rs (carried), world.rs (the places as the tick begins; shoot).
3. The endpoint's half: post.rs (Post.view), endpoint.rs (the bodies seen, cast_aim), sim-wasm input, messages.ts, host.ts,
   recording.ts, replay.rs, worker-link.ts, boot.ts; one table of blend cases for both sides; the hit test on the shipped code.
4. The sights' line on the drawn bodies: rows.ts (drawnOthers), cast/line.ts.
5. Health bars: render/health-bars.ts, three-picture.ts, rows.ts, shot/feel.json.
6. Recordings (shoot anew; the lone three hash by hash against main's), one Chromium test asserting per post.
7. The hit cross rides (events.ts, effects.ts), if the count leaves room.
8. Close: netcode-architect, rust-reviewer, art-director; one SMALL-FIX pass; CI; the advisor agent's look; READY.

Done: steps 1 to 7, 2,248 counted lines (step 7: rows.ts standingPose, events.ts body, effects.ts ride). Step 3's hit test (crates/sim-wasm/tests/walker_hits.rs): every shot at a spot 5 cm
inside the walker he sees hits at 7, 20, 30, 60 and 144 frames a second, but those within 1.5 cm of the rim as the gun sees it (rounding);
with no view time 12 to 86 % do. A cursor on the ground hits from about 0.4 m behind a crossing walker to 0.65 m ahead of it.
Step 6: all four recordings give main's hashes on every tick of before (recordings.rs); shoot's new last part has five hits on a
walker; in Chromium the server's aim was on the walker on every tick whose ray met it as drawn (fire.spec.ts, 36 s with the dummy's part).
For the PR text: a health bar's edge can show over a wall that only just hides the soldier (settle before players have one).
Next: step 8, the review pass on the pushed head. The allocation spec fails on this container for its speed alone: CI decides.
The draft pull request is not open: messages to his Advisor's session are refused (not found), so no CI has run yet.
Open for Mustafa: nothing before the merge; his typed go on the exact head then.
