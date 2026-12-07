REVISE

# netcode-architect: the one review pass at the close of 4d's second pull request (the aim line)

Head 4be2b41ae530473d976a614f4cb28bd730c30751, diff `ddf117cf..4be2b41a`, read in place in the worktree, 2026-12-07.
Seat: the simulation as a shared, server-authoritative, fixed-tick thing, and what the server and the page must agree on.
One finding is High (NC-1), so the verdict is REVISE. Its fix is small, and nothing else I found blocks.

## High

### NC-1. When he stands with the cursor inside the close aim, the page's figure and line keep the page's own facing, not the server's, and the difference does not heal
Files: `packages/client/src/cast/line.ts:131-141`, `:148`; `packages/client/src/cast/cast.ts:319-327`;
`packages/client/src/cast/line.test.ts:151-158`.

**The code chain.**
- `AimLine` reads the server's facing only when it first sees a soldier id (`line.ts:131-141`: `ownFacing(newer, facing)`
  runs only when `soldier !== this.#soldier`).
- After that, each frame, `facingToward(...)` (`line.ts:148`) writes the page's own `#facing` only when the aim turns him.
  Inside the close aim it returns false and writes nothing (`cast.ts:319-327`), so the figure (`turn`, `line.ts:150-151`)
  and the line's kept direction (`shotPath`'s CASE_KEEP takes `facing`, `cast.ts:405-407`) stay at the page's last turned facing.
- The test pins this design: `line.test.ts:156-158`, "The same soldier: the server's facing is not read again."
- The server's facing comes from rule 2i once a tick (`crates/sim/src/movement.rs:322`, through `aim::turn`,
  `crates/sim/src/aim.rs:158-171`). That command is built once per tick from the page's newest post
  (`crates/sim-wasm/src/local_match.rs:5`, `:121`; `crates/client-endpoint/src/endpoint.rs:292-305`). The page, by contrast,
  posts and updates every frame (`packages/client/src/app/boot.ts:310-335`).

**Why the two differ.** Outside 0.3 m the facing is a function of (centre, aim): both sides get the same bits from the
same inputs, and any difference heals by itself. The page's-turn spec proves exactly that case. Inside 0.3 m the facing is
latched state: it is whatever the last turning step left. The page's last turning step is a frame, at display rate,
from the drawn place. The server's is a tick, from the newest post, from its own place. When the two last turning aims
differ (the cursor swept in between two of the endpoint's samples) or the two centres differ (he was moving), both sides
then keep different facings. That stays true once the cursor rests and he stands still. Only a new soldier id, a replay,
a frame with no pose of his, or the cursor leaving the close aim brings them back together. The committed vector tests
single calls of `facing_toward` and cannot see a latched value. No test covers it: the page's-turn spec keeps the cursor
far from him (`packages/e2e/tests/skeleton/sights.spec.ts:569-570`, at a quarter and three quarters of the window's width).

**Model (evidence, not a browser run).** A scratch script, outside git, that anyone can write again from this
description and run with `node --experimental-strip-types` (Node 22.23).
- It imports `facingToward` from `packages/client/src/cast/cast.ts`, with the close aim at 0.3 m. He stands at centre
  (0, 0), so the drawn place and the server's are one, and both sides start facing (0, 1).
- The page applies `facingToward(0.3, centre, x, 0, z, page)` at every frame of the cursor's path.
- The server applies the same call only on frames where `frame % 2 === phase`, for phase 0 and phase 1: one command a tick
  at 30 Hz from the newest post, with the page at 60 Hz.
- Then the cursor rests at the path's last point for 600 more calls on each side.
- The turn is reported as `atan2(x, z)` in degrees.

The paths, in centimetres, one point a frame, and the results:
- flick `[[100,0],[80,30],[55,45],[30,40],[20,25],[10,10]]`: phase 0, both keep 38.7 degrees; phase 1, the page keeps 38.7
  and the server 36.9, **1.8 degrees apart** (12.5 m off at 400 m).
- slow drag: x from 60 down to 0 in steps of 2, z 20 throughout. Phase 0, both keep 50.2; phase 1, the page keeps 50.2 and
  the server 52.4, **2.2 degrees** (15.6 m).
- moderate sweep `[[110,40],[85,35],[60,30],[35,25],[10,20],[-5,10]]` (about 25 cm of floor a frame; at roughly 3 cm a
  pixel that is some 500 pixels a second, an estimate): phase 0, the page keeps 54.5 and the server 63.4, **9.0 degrees**
  (62.4 m); phase 1, both keep 54.5.
- round him, then in, `[[35,0],[25,25],[0,35],[-10,10]]`: phase 0, both keep 0.0; phase 1, the page keeps 0.0 and the
  server 45.0, **45 degrees** (282.8 m).

The honest range: 0 on a radial approach, otherwise up to the angle the cursor sweeps around him between the server's last
turning sample and the page's. It is larger on displays faster than 60 Hz.

**What this contradicts at this head.**
- `docs/DECISIONS.md:207`, AIM-LINE-4, the option he chose, in the builder chat's words: "standing still, the aim line
  agrees with the shot to the centimetre for every static shape".
- `crates/sim/src/shot.rs:1-3`: "so the line agrees with the shot".
- `docs/DECISIONS.md:205`, CAST-COPY: the copy is there "to turn his own figure between ticks". Here it holds a different
  facing for as long as he stands.
- `line.ts:11-12` says the page and the server "may differ" "while he moves, or the mouse moves within a tick". The point
  here is that the difference does not end when the mouse stops.
- The brief's and the plan's "known and not asked" list (`plan-delta-aim.md:244-245`, `:341-342`) names only the moving
  case.
- His Brave step 7 (`plan-delta-aim.md:227-228`) and AIM-CLOSE-WHERE (`docs/DECISIONS.md:43`, "his Brave check near his
  feet shows the final rule") will show him the page's latch. That is not necessarily the rule's outcome on the server,
  and his check cannot tell the two apart.

**Why High, not Medium.** No shot exists yet, and nothing acts on the line today. But a recorded premise of his decision
(AIM-LINE-4: standing still, the line agrees with the shot) is false at this head in a case that is on his Brave list.
The next session (Shoot, whose plan inherits "exact standing still", `plan-4d.md:144-148`) would hit it the first time a
shot leaves along a kept facing. If the fix pass rates it Medium instead, it must still be fixed before Shoot fires along
a kept facing, as a named must of Shoot's first step, and the statements above must be corrected now.

**The fix I would accept.**
- *The property*, held by a unit test in `line.test.ts`: he stands, and the cursor rests inside the close aim after a
  sweep whose last turning frame differs from the server's last turning tick. Then:
  - within a few blocks, the drawn turn and the line's kept direction equal the block's facing to the bit;
  - there is no jump back to an older facing when he enters the close aim.
- *Do not* simply re-read the block's facing whenever the page keeps. The block is 1 to 3 ticks behind
  (`plan-4d.md:151`), so each entry into the close aim would snap the figure back to an older facing: an invisible drift
  traded for a visible snap.
- *One mechanism to try against the property* (unbuilt and untested here; the builder may find a better one): while the
  page keeps (`facingToward` false), adopt the block's facing (`ownFacing(newer, …)`) only when the block's held aim
  (`ownAimCm(newer, …)`) equals the page's aim. The server's tick has then seen the same aim, so its facing is its own
  keep, or its turn, at its own place. Otherwise keep the page's own.
- `line.test.ts:151-158` then changes: with no aim on either side, the server's facing is the truth.

**Costs to name.**
- `line.ts` is one of the six files whose bytes the 360 heap runs stand on (the last lines of `step-j/bites.md`). CI's
  heap test reads the new bytes once. The two reads write into typed arrays, so I expect no boxing, but that is a
  prediction, not a measurement.
- The figure near his feet can settle by a small turn a moment after the cursor stops. He sees that, so his Brave step 7
  gains one line.

**Same root, smaller.** `#aim` (`line.ts:98`, `:145`) is also page-held. A frame whose ray gives no aim keeps the last
frame's aim, while the server keeps the last command's. Today that is negligible: with a top-down camera, every ray
inside the box comes down onto the floor. A note only, for the same fix or the lag stop.

## Medium

### NC-2. ADR 0004 part 7's new sentence is false of the input path
File: `docs/adr/0004-simulation-core.md:286-287`.

The sentence: "No value of the simulation's state, a command or the wire is computed in TypeScript." It was "No sim value
is computed in TypeScript" before this pull request. The code contradicts it:
- The command's buttons and press counts are the page's own. `boot.ts:321` (`link.frame(keys, wish)`) posts them, and
  `endpoint.rs:301-304` and `:321-324` copy the post's `buttons`, `presses`, `move_x` and `move_y` into the command and
  onto the wire.
- The move word is computed in TypeScript with `Math.sin`, `Math.cos` and `Math.hypot`
  (`packages/client/src/input/move.ts:45-55`, `boot.ts:313`).
- The cursor's ray, which decides the command's aim, comes from the page's camera (`boot.ts:314`).

These are the player's inputs and are rightly the page's. But once he accepts ADR 0004, the sentence becomes a hard
constraint the shipped code already breaks. A later session would then either flag the input path or loosen the rule.

Smallest fix, one sentence, his to approve at merge (the ADR sentences already need his go). Replace that sentence with:
"Of what a command or the wire carries, the page computes only the player's own inputs (the held keys and press counts,
the move under the camera's turn, the cursor's ray); everything the simulation computes from them, the command's aim among
it, the state and the snapshots, is computed in Rust." Then keep the exception sentence as written; its "nothing it gives
enters a command, the state or the wire" is true of the copy (see below).

## Low

### NC-3. ADR 0004 part 7 says "on every target"
File: `docs/adr/0004-simulation-core.md:288-289`.

The sights' cases run under Node, in Chromium and in Firefox. Safari is a target browser (`docs/adr/0001-multiplayer-netcode.md:35`)
and has no run, like the project's other Safari rows, which wait for a Mac. The risk is small: each step is one
correctly rounded double operation and one `Math.fround`. But the sentence states as met a condition that is not met yet.
Fix: "on every target CI runs (Node, Chromium, Firefox; Safari with the other Safari rows)", or one STATUS line.

### NC-4. ADR 0004 part 10 understates the copy
File: `docs/adr/0004-simulation-core.md:371-373`.

"The page's presentation copy of the aim query ... is not a second query set." The copy covers the cast, the aim, rule
2i's facing and the shot's path with `on_shape` (`cast.ts:5-13`). It is a second implementation that the vector holds
equal and that is never an authority. Wording fix: "of the cast, the aim, the facing rule and the shot's path ... a
second implementation held equal by the vector, never an authority".

### NC-5. The moving gap is stated, but not in the STATUS row the brief calls the fullest account
I searched STATUS for "while he moves", "where the server has him" and "0.35 m" and found nothing. The gap is stated
honestly in `docs/DECISIONS.md:207` ("up to 0.35 m apart while aiming in the local build": 3 ticks of about 0.12 m at
the aimed 3.465 m/s) and in `line.ts:11-12`.
- Online it grows by about RTT times the speed: about 0.35 m more at 100 ms. The local match is the only match today.
- The lag stop is the right home. Prediction of his own soldier puts the drawn start where the server will have him;
  lag compensation is for the other bodies, as `plan-delta-aim.md:320-327` corrected.
- Fix: one clause in the row: "while he moves, up to 0.35 m in the local build (more online), the lag stop's", and,
  after NC-1, the close-aim case or its fix.

### NC-6. Note for Shoot's plan (anti-cheat): the aim's height alone says floor or shape
`aim::on_floor` decides floor or shape by the y value alone (`aim.rs:146-157`, and `shot.rs:75-85` takes the shot level
or to the point by it). The room checks only `holds_cm` (`crates/room/src/lib.rs:340-344`).
- Once Shoot fires along `shot_path`, a crafted command can name any point in the box as a shape aim: a shot pitched to an
  exact height over cover where no shape is.
- It can also call a point on a wall a floor spot.
- Shoot's server step should check ADR 0001 Q7 B's "plausibility": a shape aim must lie on a shape as the start sees it
  (`on_shape` with `HOLD`), or on a body.

No rule reads this today, so it is not a defect of this pull request.

## Checked and sound
- **Recordings re-frozen in step c2 only.** `git log -- crates/devtools/recordings` shows bc6dc48 alone. Parsed by a
  scratch script:
  - all three `.rec` files stay at format 1, with the same seed, start tick, first sequence, 30 Hz rate and map id;
  - the old inputs are a byte-for-byte prefix of the new ones;
  - the header's content hash is the new `*.content.json`'s sha256, 77c0fa0f…;
  - the frozen content changes only by the window wall, `aim_dead_zone_m` and version 4.
- **Per-tick hashes.** `first-loop` and `lane-walk` keep every per-tick hash; only the first line moved, the `.rec` file's
  sha256. `walk` differs in exactly 32 of its first 2,552 steps, in 7 runs (378-380, 456-458, 1027-1036, 1170-1172,
  1696-1703, 1723-1725, 2292-2293), equals the old file at step 2,552, and gains 196 steps (2,748). This is the latch healing
  outside 0.3 m, as expected.
- **The re-freeze is justified.** Three disclosed causes, each borne out: the rule (the 32 steps), the scene (no
  per-tick hash moves) and the route's 196 steps.
- **No stale numbers.** No old hash or sha is left anywhere in the tree. No old step count (2,552) is left in code, tests
  or data. The tests read `.hashes` and `manifest.txt`, and `scripts.rs`, `walk_reaches.rs`, `two_instances.rs` and
  `replay.test.mjs` are moved to 2,748. REPO_MAP's rows keep 2,552 as history ("since step c2: 2,748").
- **CI replays them** at 08a241bc, whose code is the head's (`git diff --stat 08a241bc 4be2b41a`: docs and the card only):
  - natively: `every_recording_replays_to_its_hashes`, `the_walk_recording_meets_everything_its_route_names`;
  - in Chromium 158 and Firefox 161 WebAssembly: "walk.rec: 2748 steps, every shared hash as in the file"
    (`main-in-2/ci-toolchain-08a241bc.log:817`, `:881`, `:3965`, `:4069`).
- **The rules' hash.** I found no hash of the rules as such (grep for `rules_hash`, `content_hash` and their camel-case
  forms). The only hash that follows the rules is the content hash, in the `.rec` header and in Join/JoinAccepted. The
  unchanged per-tick hashes of `first-loop` and `lane-walk` show the state hash does not take in `Rules`' two new fields.
- **Nothing else changed silently.** Not the kept state (the soldier row), the state hash's field list, `PlayerCommand`,
  the protocol, the block layout, or the recording and hashes format versions. The test scene's tree vector moves (27
  shapes, depth 9), and the casts do not depend on the tree's layout. The only version change is the movement table, from 3 to 4.
- **The page's turn is presentation only.**
  - It reaches only `turnOwn`, the figure's rotation (`three-picture.ts:153`).
  - The camera follows his position only (`:174`). Its yaw is the mouse's turn (`:192-194`). The ray comes from the camera.
    Nothing of the turn reaches the move word, the ray, a post or a command.
  - It is taken anew on a new soldier id (the id carries a generation), on a replay, and while he has no pose.
  - A late or dropped block does not reset it. After the first block, `newer` stays a held block: blocks leave only once
    three newer ones arrive, and `#held` is never set back (`worker-link.ts:172-192`, `:108`). `ownPose` fails only when
    his row is gone or none (`rows.ts:92-100`).
  - Other rows are never touched (`rows.test.ts:277-289`).
- **The copy's use is sound.** The page's copy is drawn and never acted on. The command's aim is cast by the Worker in
  Rust from the same ray the page uses (`endpoint.rs:273-284`; `boot.ts:314`, `:321`, `:331`).
- **`holdRay` is sound.**
  - Only the six ray numbers of "input" posts change, to the last unheld ray. The page's own ray and aim are untouched, so
    the figure following the cursor while the server's facing stays tells the page's turn from the server's.
  - The agreements compare `fround(atan2)` of the server's 32-bit facing with the drawn 32-bit turn: an equality that
    bit-equal facings give.
  - Bites (a) and (b) fail it. Since the guard, the timing modes I can see give a spurious failure, never a false pass.
    The camera stands still in the dead zones, and the swing is read only once two reads agree.
  - It cannot see NC-1: the cursor never goes near him.
- **The replay cases.** The rule spec (`rules/sights.spec.ts`) holds no replay. I took "the replay case" to be the paced
  first run, as `bites.md` (c) names it.
  - It checks `replay === "running"` at the read, so it cannot pass vacuously after the verdict.
  - Its control runs on a page load of its own. Bite (c) fails it.
  - The browser holds the line only. "Nothing is turned" over a replay is held by `line.test.ts:199-221`, and STATUS
    claims only the line.
  - The rule spec's two cases are deterministic (a fixed text, each changed line named) and green in both browsers on CI
    (`:3971`, `:3973`, `:4075`, `:4077`).
- **The two development readers.** They are `null` in production: `__SHAMBLE_DEVTOOLS__ && …` / `? … : null`
  (`three-picture.ts:212-218`), and `ownRow` is written only under the define (`:155`). They feed only the report object,
  read by the overlay and `window.__shambleReport` (`boot.ts:213-277`). No path leads to a post.
- **ADR 0001 Q4 and Q7.** The two reasons are true: the buffer and the command's ray stay in the Worker.
- **The exception sentence's last clause** (nothing the copy gives enters a command, the state or the wire) is true.
- **STATUS's claims in my field hold:**
  - step c: no keep and no version change;
  - step c2: 32 steps, the first at 378, 2,748 steps, `first-loop` and `lane-walk` unchanged;
  - step g's "the close aim's keep with it" is true of the rule, but the value it keeps is the page's own (NC-1).
- **The lag stop and Shoot.** `shot_path` is a pure function of (static world, rules, feet, facing, aim, reach), which is
  easy to call at a predicted or rewound state, and its arithmetic is deterministic. The one thing in this diff that makes
  the lag stop harder is NC-1's page-held facing, a second copy of a server state that nothing reconciles. The lag stop
  must re-base it on the predicted facing.
- **A requirement for Shoot.** To keep the shot and the facing from disagreeing at the close aim's edge (`aim.rs:162`),
  Shoot must ask `shot_path` from the same place rule 2i used.

## Not checked
- I ran no cargo test and no browser test. Replays are taken from CI's log at 08a241bc; the recordings were compared by
  parsing their bytes, not by replaying them.
- The fix is unbuilt: the NC-1 model is a model, not a browser run.
- Out of my seat: the depth of `sights_cases.rs`, its model and its variants (rust-reviewer and test-engineer), the heap
  test's method (perf), and the look and the line's parallax from the gun tip (art).
- Safari. CI's `toolchain` job on 4be2b41a itself. Every one of the 2,198 cases one by one.

One slip of my own, disclosed: one read-only command ran `cd … && git show … > scratch; git show … > scratch`, against the
brief's rule that git starts its own command. Its output went only to the scratchpad. Every other git call was its own command.
