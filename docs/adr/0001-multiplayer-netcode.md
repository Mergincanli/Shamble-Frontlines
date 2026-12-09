# ADR-0001: Multiplayer and netcode

**Status:** Proposed
**Date:** 2026-10-31
**Author:** netcode-architect (the "Pass marks" table: test-engineer, plan step 4) ·
**Reviewed by:** (filled in at review) ·
**Signed off by Mustafa:** as the basis for the spikes (2026-11-03, SPIKE-ORDER (b)); not yet accepted

This record decides how v2 plays online. One match server decides everything that counts; players send only their
inputs, one command per tick; the server sends each player a compressed picture of what that player may see, 30 times
a second. A player's own movement and own gun react at once on their screen and are corrected smoothly when the server
disagrees; everyone else is drawn about 100 ms in the past; a shot is judged against what the shooter saw, within a
cap. The server ticks at 30 Hz; it moves to 60 Hz only if the 60 Hz margin passes and the goal budget holds at the rooms
per VM measured at 60 Hz, both judged at slice 6 on the real sim, with the netcode proof test's 60 Hz run as an early
signal only (part 2). The record also sets the budgets the netcode proof test is judged against, the message catalogue,
the transport (WebTransport with a WebSocket fallback
behind one interface, plus a local backend so the game runs as a client plus a local server from slice 1), rooms,
private matches and bots on the server. The reason: VISION_V2 asks for matches of up to 48 players that feel fair to
about 100 ms of ping, and the R2 research found one path that shipped games use.

## Context

### Requirements
- **Players:** the largest mode is 24v24, so [N](../research/GLOSSARY.md#player-count-n) = 48 (MODES-3 (a); brief §1),
  with a headroom run at N = 64 ([the design point and headroom](../research/GLOSSARY.md#the-design-point-and-headroom)).
  The start modes are 1v1 to 4v4 and 2v2v2 to 6v6v6; the goal is 12v12v12 or 24v24 (VISION_V2 §3). Bots fill empty
  slots (VISION_V2 §3 [DEFAULT], LOOP_V2 §2).
- **Tick:** TICK-30 (brief §1): "a 30 Hz server tick is the baseline for 48 players; 60 Hz only if the netcode proof
  test shows at least 25 % headroom on the target hardware" (STATUS, TICK-30), read as
  [the 60 Hz margin](../research/GLOSSARY.md#the-60-hz-margin) (TICK-60-HEADROOM, the advisor's reading of 2026-10-31),
  confirmed by Mustafa (2026-11-03) "with one addition: 60 Hz also needs the goal budget to hold at the rooms per VM
  measured at 60 Hz" (OQ-0001-1). The final 60 Hz call is measured at slice 6 with the real sim; the netcode proof
  test's 60 Hz run is an early signal only (TICK-60-SETUP, the Advisor, 2026-11-03: OQ-0001-2; part 2).
- **Latency and region:** matches feel fair up to about 100 ms of ping; servers start in one EU region (VISION_V2 §4
  [DEFAULT]). Desktop Chrome, Edge, Firefox and Safari (VISION_V2 §4 [DECIDED]).
- **VISION_V2 §6 items served:** 6.1 (rooms and private matches, modes as data), 6.2 (aiming at height; what is hidden
  follows floors and interiors), 6.3 (abilities as input edges; the prediction scope), 6.4 (vehicles: the pilot's
  prediction, parts in snapshots and in the hit history), 6.5 (economy and objectives server-side), 6.6 (the room
  writes the match record), 6.8 (tick-stamped events for moments). §6.4's seats are [OPEN], §6.8's kill-cams, replays
  and highlights and §6.10's accounts are [LATER]: this record builds none of them and says what keeps them possible.
- **LOOP_V2:** §7 split feedback ("the shot feels instant; hit feedback arrives when the hit is confirmed"); §4 the
  uplink countdown and steals, and a cache location everyone is told; §3 personal money; §9 aiming at height and gentle
  aim help ([OPEN], technical); §8 a match of about 20 minutes; §10 bots across three teams.
- **LOOK_V2:** §3 interiors and upper floors; §4 ruins you can enter and roofs that fade when the player is inside
  [DEFAULT]. What a player is sent follows the same enclosures; how the cutaway looks is ADR 0003's.
- **Settled inputs:** the stack (WebTransport with a WebSocket fallback, our own netcode, server authority:
  STATUS, "Decisions pending"; brief §1); MODES-3 (a); TICK-30; SLICE-ORDER and its three conditions
  (STATUS, "Decisions pending"); SEC-SPREAD (a); ABL-PREDICT (waits for a Feel Lab test); BASELINE-WHEN (b);
  UPGRADE-SCOPE (Mustafa, 2026-10-31); SPIKE-SCOPE (a); PREVIEW-WALL (a); [the foundation](../research/GLOSSARY.md#the-foundation) and
  [the netcode proof test](../research/GLOSSARY.md#the-netcode-proof-test) (GLOSSARY §8; brief §2; below also "the proof test").

### The findings the decision turns on
1. Delta snapshots against each client's last acknowledged snapshot tolerate loss and reordering without stalls, cost
   nothing for unchanged entities, support joining mid-match, and need no bit-exact agreement between browsers (Quake
   III and Fiedler: r2-netcode.md, Recommendations, Brief question 1, R2-SYNC-REC1, lines 1996–2024). The netcode must
   not depend on identical results between Wasm and native; lockstep is rejected (r1-simulation-core.md,
   Recommendations, unit determinism, R1-DET-REC1, lines 2129–2145).
2. At N = 48, everyone in view, delta encoding (E3) at 30 Hz costs about 146.1 kbps per client; 60 Hz snapshots cost
   about 286.1 kbps, over Fiedler's 256 kbps example budget (r2-netcode.md, Options, Brief question 2, worked bandwidth
   estimate, lines 1770–1790; R2-BUD-REC1, lines 2302–2325).
3. The parts of [the server tick budget](../research/GLOSSARY.md#the-server-tick-budget) at N = 48 add up, as a planning
   check of ceilings, to 9.18 of 16.67 ms at 30 Hz (10.18 on a tick that re-floods after a portal change) and 7.28 of
   8.33 ms at 60 Hz, where a re-flood tick that also encodes a snapshot reaches 8.28 ms and its server-only share 4.41
   of 4.17 ms (GLOSSARY.md, §1 Tick budgets, lines 53–80). This is why TICK-30 makes 30 Hz the baseline.
4. In a browser every received byte is readable, so withholding data is the only defence against wallhacks that holds
   (r2-netcode.md, Recommendations, Brief question 3, R2-INT-REC2, lines 2445–2465).
5. QUIC guarantees only 1,200-byte UDP payloads and forbids IP fragmentation, and a datagram cannot be fragmented, so a
   48-player snapshot must split into datagrams that decode alone (r2-netcode.md, R2-BUD-REC3, lines 2345–2360).
6. Neither Rust WebTransport crate claims production readiness, and some networks do not carry QUIC, so the
   WebTransport layer sits behind a thin interface with a WebSocket fallback (r2-netcode.md, Recommendations, Brief
   question 4, R2-TRN-REC1, lines 2565–2615; R2-TRN-REC3, lines 2639–2671).
7. A spread seed the client knows lets a cheat cancel the spread through the aim point it sends (the security review's
   finding H2: r2-netcode.md, R2-SYNC-REC3, lines 2068–2105).

### What this record takes from and gives to the other drafts
- **Takes:** from ADR 0004, the fixed-tick mechanism, the sim step share and its parts, determinism and the state hash,
  the player record that holds the upgrade tracks, weapon drops and pickups as sim entities, the random stream kind for
  upgrade offers, bot behaviour, the ray and sight queries, and the Worker restart after a trap; from ADR 0002, the
  Worker, the per-tick output block's layout, the page-to-Worker posting, the generated types, the network simulator
  and the load harness; from ADR 0005, the content bundle and its hash, the mode file format, unit data, the ability
  data model and the upgrade tracks as data; from ADR 0006, the reference server, the VMs and their supervisor, the
  firewall, the lobby's hosting and store, the certificates, the staging game server, the monitoring and the goal budget
  of its part 8, which this record's 60 Hz rule reads (part 2; OQ-0001-1, 2026-11-03); from ADR 0003, the client
  reference machines and everything drawn or played on the page.
- **Gives:** the tick rate rule and the 60 Hz margin; the server tick budget's total and its server-only share; the
  message protocol between the Worker and the server, and on the local server path; the command's fields, including
  the aim point; the snapshot fields the output block is filled from online; the visibility classes; the network
  profiles; rooms, bots and the lobby protocol; the room writing the match record when the match ends; the netcode
  proof test and its budgets.

### What the legacy game proves (docs/LEGACY_INVENTORY.md)
- CS1 (line 169, mark: drop): the input command (sequence, tick, buttons, move, aim) and a 1/60 s fixed step were
  declared but never wired; the v2 command and tick are this record's.
- CS7 (line 175, rewrite in Rust): `resolveShot` is a pure query that never changes the world, written so a server can
  run it against a rewound snapshot.
- GC5 (line 244, rewrite in Rust): shots leave from a fixed chest point, not the animated muzzle, so nothing animated
  decides a hit; spread drew from the shared `Math.random`.
- GC2 (line 241, rewrite in Rust): slot id equals sim id, so a human can take over a bot's slot without a remap.
- GP2 (line 312, port to TypeScript): actions run at key-event time outside the step; in v2 they become press edges in
  the command.
- GC13 (line 252, rewrite in Rust): the throw preview and the real launch start from different points; one shared
  trajectory function fixes it.
- GN8 (line 273, port to TypeScript): bot-shot sound is culled beyond 90 m and visuals beyond 50 m, two radii.
- GC1 (line 240, rewrite in Rust) and STATUS's ADR-001 inputs (STATUS, the ADR-001 entry): the server must repeat the team
  allow-list, and humans take over bot slots.
- GP13 (line 323, redesign): a variable step inside `requestAnimationFrame` that freezes the world for pause, shop and
  hit-stop cannot survive multiplayer.

## Decision
v2's multiplayer is server-authoritative: an authoritative room process per match, running the same Rust simulation
as the browser's Worker, receives only sequenced input commands and sends each client delta-compressed, quantised,
interest-filtered snapshots at 30 Hz over WebTransport datagrams, with a WebSocket fallback behind one thin transport
interface. The client predicts only its own player and corrects smoothly; it draws everyone else about 100 ms in the
past; hitscan shots are lag-compensated within a cap. From slice 1 the same messages run between the client and a local
server in the browser. The parts:

1. **Authority.** The match server is [the authority](../research/GLOSSARY.md#the-authority) online; in a local match it
   is the client's own Worker running the same build. Clients send only input commands and room control messages: the
   server never takes client state, a hit the client reports or an RTT the client reports. Every outcome (movement
   results, shots, damage, deaths, economy, objectives, upgrade offers and picks, drops and pickups) comes from the
   authority's sim. *Why:* one source of truth, and every client message can be checked. *Research:* R2-SYNC-REC1,
   R2-SYNC-REC3, R1-DET-REC1 (lockstep rejected), R2-SYNC option 3.5 C rejected (client-side hit detection is an
   authority leak: r2-netcode.md, Options, Brief question 1, lines 1647–1653). *Need:* VISION_V2 §6.1, §6.5 ("all
   server-side").
2. **The tick rate rule (TICK-30).** The server ticks at 30 Hz ([the tick period](../research/GLOSSARY.md#tick-period)
   33.3 ms). It moves to 60 Hz only if one run shows all of this, on
   [one vCPU](../research/GLOSSARY.md#the-measuring-unit-one-vcpu) of
   [the reference server](../research/GLOSSARY.md#the-reference-server), in
   [the stress scene](../research/GLOSSARY.md#the-stress-scene) at N = 48 with a snapshot-receiving client on every
   soldier, over R2-BUD-REC6's 30-minute soak, re-flood ticks included: a p99
   [server tick time](../research/GLOSSARY.md#server-tick-time) of at most 6.25 ms against the server tick budget at
   60 Hz, 8.33 ms (a 60 Hz margin of at least 25 %: 1 − 6.25 ÷ 8.33 = 25 %), and every 60 Hz mark the research sets, as
   written (R2-BUD-REC6's two shares, 4.17 ms each; R1-TICK-REC2 P1–P3 at 60 Hz); and only if the goal budget holds at
   the rooms per VM measured at 60 Hz, Mustafa's addition (2026-11-03, OQ-0001-1): "60 Hz also needs the goal budget to
   hold at the rooms per VM measured at 60 Hz". The goal budget is ADR 0006 part 8's as it stands when the call is made,
   at slice 6 the figure OQ-0006-19 fixes, and it holds when the fleet the goal modes need at the rooms per VM measured
   at 60 Hz (part 8's formula, the same machine, N = 48) costs no more than that figure (the advisor's reading,
   2026-11-03; PM-0001-63). Otherwise the tick stays at 30 Hz. The run that decides is slice 6's, with the real sim,
   whatever the early signal showed (migration step 8). The wave-1 60 Hz run, on the netcode proof test's kept server
   and harness after the sim core spike (SPIKE-ORDER (b)), with the sim core spike's sim and ADR 0004's S1 stand-ins
   (OQ-0001-2 (a)), is an early signal only (TICK-60-SETUP, the Advisor, 2026-11-03: "(a), as an early signal only. The
   final 60 Hz call is measured again with the real sim at slice 6."): it decides nothing, its rooms-per-VM cost is
   reported beside part 8's provisional figures, a pass starts no 60 Hz work before slice 6 and a fail closes nothing
   (the advisor's reading, 2026-11-03). Snapshots go out 30 times a second: on every tick at 30 Hz, and on every second
   tick in each 60 Hz margin run (R2-BUD-REC1's snapshot half, below); inputs are sampled and sent every tick. 60 or
   64 Hz is asked only if slice 6's 60 Hz run passes (R1-TICK-OQ1; the advisor's reading, 2026-11-03). *Why:* at N = 48
   the 60 Hz marks leave almost no margin (finding 3), while every legacy
   weapon still fits one shot per tick at 30 Hz and the replay work per correction halves (r1-simulation-core.md,
   Recommendations, unit tick, R1-TICK-REC2, lines 2029–2064). *Research:* R1-TICK-REC2 (changed), R2-BUD-REC1
   (changed), R1-TICK-OQ1. *Need:* VISION_V2 §6.2 and §6.4 (movement, jumps and big vehicles step with the tick) and
   §4 (fair up to about 100 ms of ping). This part replaces four research lines (the research files do not change in
   this PR):
   - R1-TICK-REC2's rule (r1-simulation-core.md:2029, its heading, and the decision rule at lines 2061–2062, "60 Hz if
     P1–P3 pass at 60 Hz; otherwise 30 Hz if they pass at 30 Hz … otherwise back to the drafts") now reads: "30 Hz is
     the baseline; 60 Hz only with a 60 Hz margin of at least 25 % and every 60 Hz mark as written; P1–P3 stay marks:
     at 30 Hz for the baseline, at 60 Hz for the 60 Hz margin run."
   - R2-BUD-REC1's tick half (r2-netcode.md:2302, "simulation tick 60 Hz if R1's tick spike meets its CPU mark, else
     30 Hz") is replaced the same way; its snapshot half (30 Hz) stands.
   - "… and the rule does not change" (r2-netcode.md:2415–2416, R2-BUD-REC6) now reads: "The mark is checked at
     30 Hz, the baseline, and at 60 Hz in the 60 Hz margin run; a failure at 30 Hz goes back to the drafts, a failure
     at 60 Hz keeps the tick at 30 Hz."
   - "… which does not change" (GLOSSARY.md:85, the Tick period entry) is replaced by GLOSSARY §8's closing note: "30 Hz
     is the baseline, 60 Hz needs a 60 Hz margin of at least 25 %."
3. **The server tick budget at 30 Hz.** p99 server tick time at most 16.67 ms (50 % of the tick period), max under one
   tick period (33.33 ms), zero overruns, split into
   [the sim step share and the server-only share](../research/GLOSSARY.md#the-sim-step-share-and-the-server-only-share),
   at most 8.33 ms p99 each, measured separately. The sim step share and its parts are ADR 0004's; this record adds that
   share into the total and never restates its parts. Inside the server-only share (ceilings, a planning check, not a
   bound: [time statistics](../research/GLOSSARY.md#time-statistics)): snapshot encoding at most 50 µs per client per
   snapshot (48 × 50 µs = 2.40 ms); a rewound shot at most 20 µs at 700 shots per second (700 ÷ 30 × 20 µs = 0.47 ms per
   tick); the region query at most 0.2 ms and ranking and packing at most 0.5 ms (0.70 ms); the enclosure pair test at
   most 0.1 µs per enemy pair (768 pairs at 16v16v16: 0.08 ms); on a tick with a portal change a re-flood of at most
   1 ms; command handling and the tick's non-waiting send calls share what is left (each send call at most 1 ms). The
   parts sum to 3.64 of 8.33 ms (4.64 on a re-flood tick), and the whole server tick to 9.18 of 16.67 ms (10.18)
   (GLOSSARY.md, §1, lines 53–69). The p99 is always measured directly, in one run. The
   [transport runtime](../research/GLOSSARY.md#transport-runtime-time) runs beside the tick on other threads, at most
   1 vCPU per process with 48 sessions; it counts in rooms per VM, not in server tick time. R2-BUD-REC6's reason
   (r2-netcode.md:2402–2403) is restated: "the topics' own part marks fit inside the server tick budget's 50 % of the
   tick period at 30 Hz, and at 60 Hz on every tick but one that both encodes a snapshot and
   re-floods after a portal change (at N = 54, MODES-3 (b)); at N = 48 that tick fits by 0.05 ms (8.28 of 8.33 ms)
   while its server-only share is 0.24 ms over its own 25 % (4.41 of 4.17 ms) (GLOSSARY.md:62–75)." At 30 Hz the
   marks fit with re-flood ticks included (10.18 of 16.67 ms: GLOSSARY.md:69, 76–77). *Why:* one
   accounting for the whole server tick, sized at the baseline rate. *Research:* R2-BUD-REC6 (changed), R2-SYNC-REC9,
   R2-XU-OQ8 (settled by the glossary), R2-TRN-REC1 mark 2. *Need:* VISION_V2 §6.1 (rooms at 48 players).
4. **The prediction scope.** The client's Worker predicts, for the local player only,
   [the prediction scope](../research/GLOSSARY.md#the-prediction-scope): its own movement, its own weapon state (ammo,
   fire timers, reload and active reload), the vehicle it pilots, and cosmetic shot feedback. It does so in the client
   endpoint, ADR 0002's `client-endpoint` crate (no bindings, transport or clock), which the native headless test
   clients run too. On every snapshot it
   resets the local player (and its vehicle) to the server's state for the last command the server ran and replays
   the newer commands through the same Rust code (Quake III's method), in ADR 0004 part 3's prediction step (only the
   prediction scope's phases, for the local slot and its vehicle, against the static world and the movers as last
   decoded, drawing from no random stream); it skips the replay when the server's state
   matches the stored prediction. A replay emits no event its first run already emitted: the player's own cues are
   keyed by (entity, weapon, command sequence), so a replayed shot plays its muzzle flash and sound once ("Cues are
   events keyed by (entity, ability or weapon, command sequence)": r1-simulation-core.md, Recommendations, unit
   abilities, R1-ABL-REC4, lines 2427–2428), and the server never sends a client its own cosmetic shot events (part
   6). The replay covers 200 ms of game time (6 ticks at 30 Hz) within 1 ms p99 on the minimum laptop (R1-TICK-REC2
   P3); its real depth is the round trip plus the input buffer plus one tick, 5 to 7 ticks at P2 with a 1–3 tick
   buffer ((100 + 33.3 + 33.3) ÷ 33.3 to (100 + 100 + 33.3) ÷ 33.3, arithmetic) and deeper at P3 and P4, so the proof
   test records the depth per profile. Nothing else is re-simulated: there is no whole-world replay, so ADR 0004 may
   drop R1-ECS-REC1 mark 3. A correction fades over a data-set time (proposed 100 ms), snaps above a data-set distance
   (proposed 2 m), and clears on respawn or teleport. The snapshot's own-state section carries everything the replay
   reads for the local soldier and its vehicle: position and velocity, its weapon state, and the active effect rows
   (or the attribute values they produce) that own movement and own weapon state read, upgrade picks and ability
   effects included (ADR 0005 leaves how the predicting sim gets them to this record), so a pick or an effect that
   changes move speed or a fire interval causes no correction after the first snapshot that carries it; that section is
   sent unquantised, or the server quantises its own copy the same way each tick, and like every field it is sent when
   it changes (its real size is measured, R2-XU-OQ15). Never predicted: damage, deaths and hits on others; the uplink
   countdown and steals; purchases; upgrade offers and picks; weapon pickups (interim: OQ-0001-10); the player's own
   abilities until ABL-PREDICT is answered (interim: an ability press waits for the server's confirmation; ADR 0005's
   ability system carries both answers). SEC-SPREAD (a) applies: weapon spread is known only to the server (in a local
   match, the Worker's authority sim), drawn from an
   [authority-only stream](../research/GLOSSARY.md#shared-stream-and-authority-only-stream) (ADR 0004); the client draws
   its tracers from a similar-looking cosmetic spread, and the hit event corrects them. *Why:* no input lag for what the
   player controls, no authority given to the client, and no spread a cheat can cancel. *Research:* R2-SYNC-REC3,
   R1-ABL-REC4, R1-TICK-REC2 P3, R1-ECS-OQ3, R1-DET-OQ6, R1-XU-OQ2, R2-XT-OQ7, R2-SYNC-OQ11, SEC-SPREAD, ABL-PREDICT
   (open). *Need:* VISION_V2 §4; LOOP_V2 §7 (split feedback); §6.4 (the vehicle the player drives); §6.3 (abilities
   wait for ABL-PREDICT).
5. **Input commands, time and the aim point.** One command per tick, sent every tick in a datagram that repeats every
   command the server has not acknowledged, up to a cap (data, proposed 8). The repeats are delta-coded against the
   newer command beside them: option U2, which R2-BUD-REC1 takes up "once measured" (r2-netcode.md, Recommendations,
   Brief question 2, lines 2302–2303), adopted from the start because this command, with its aim point, is about twice
   R2's 8 B input, and sent whole at the cap it would break the upstream mark (the bandwidth estimate); the proof test
   measures both forms (R2-XU-OQ4). A command holds: its tick and sequence; the move vector; the button bitfield; a
   press counter per button (a resent command can neither lose nor double a press); the quantised world aim point (at
   most 80 bits); the view time (the interpolation tick plus a fraction). Each input datagram also carries the newest
   snapshot the client decoded, the acknowledgement deltas are built on. Each snapshot acknowledges two commands: the
   newest one the server received, which ends its repeats, and the last one it ran, the state the client's replay
   starts from (part 4); with only the second, the repeats would also span the input buffer's 1–3 ticks.
   The server checks every command (every limit is data): its tick is not too far ahead of the server's and strictly
   newer than the last command run, so a client whose clock runs fast never runs more commands than the server has
   ticked plus that lead bound (equal ticks would let it run the per-tick cap on every tick: the security review,
   2026-11-02); sequence numbers only move forward, wrap-around handled; the move vector's length is at most 1; a
   press counter advances by at most one edge per button for each tick the command covers; the aim point lies inside
   the map bounds (a point beyond the weapon's reach is clamped, not refused: below); fire, ability and reload edges
   meet the server's own cooldown, ammunition and reload state; the acknowledged snapshot is one the server sent; a
   datagram with trailing bytes or unknown fields is dropped whole; the commands it runs per client per tick are
   capped, the catch-up cap no larger than the redundancy cap (the lag-switch guard). *Time:* the client estimates
   server time from its own ping samples (the browsers' `getStats()` is missing on Chrome and Edge and throws on
   Firefox), drifting at most 1–2 ms per frame, halving errors over 100 ms and resetting over 500 ms (Quake III's
   rules). Every sample, and every jitter sample of part 7, is timed by its datagram's arrival: the Worker's host
   passes in, with each tick's input call, every datagram received since the last tick with the time it arrived, the
   time it sent the previous step's datagrams and its current time, all as plain values (ADR 0002 part 5), since
   timing a datagram at the tick that reads it would add up to one tick period (33.3 ms) of false jitter. The client
   endpoint reads no clock itself (std's clock panics on the browser's Wasm target: the Rust review of 2026-11-02,
   reading std's source). The server answers pings on its I/O runtime as they arrive; the client answers the server's
   at its next tick, and its pong carries the hold time, from the ping's arrival to the host's time at that step, which
   the server subtracts, at most one tick period's worth (a client that misreports it can only shrink its own RTT, or
   inflate it as part 8's accepted latency faking already allows). The server keeps a per-client input buffer of
   1–3 ticks (proposed), adapted per client; each command is stamped with the server tick it is meant for. When the
   server runs commands and how the client keeps them just in time are the proof test's to decide (OQ-0001-6), aiming
   for "the smallest input buffer that holds" (Mustafa, 2026-11-03, REWIND-CAP): of the options that pass its marks
   (corrections, fairness, the fast-clock bound), the smallest buffer, with commands run on arrival counting as none
   (the advisor's reading, 2026-11-03); sub-tick fire stamps are OQ-0001-7. *The aim point:* the page posts its newest
   input once per drawn frame, with its cursor ray from
   the camera and the view time of the frame it drew (ADR 0002 part 5), and each tick the Worker builds the one network
   command from the newest post (running press totals, so a superseded post loses no press); it casts that ray with the
   sim crate's ray query (ADR 0004) against the static world and the interpolated remote entities it published for that view
   time, and quantises the hit point into the network command. The server rebuilds the ray from its own fire origin at
   the command's tick (the `playerFireOrigin` rule, GC5) toward that point, extends it to or cuts it at the weapon's
   range and resolves it with part 8. A point beyond the weapon's reach is clamped, never refused: a top-down cursor
   names points about 28 m from the look point, 44 m with the ADS pan (r2-netcode.md, Findings, R2-INT-F18, lines
   847–851), against legacy's Beam Katana range of 3.6 m and Molotov range of 0 (LEGACY_TUNING.md:181), and a clamped
   point gives a cheat nothing, since the server builds the ray from its own origin. Throws and charged shots take
   their heading and pitch from the same point; a melee swing and a throw stop at their own reach, and what a throw
   aimed past it does is rule data (ADR 0005). If gentle aim help onto bodies is adopted (LOOP_V2 §9 [OPEN]), the
   server applies it, never the client.
   *Why:* redundancy removes retransmission; a point keeps the player's intent at height and lets the server check it;
   the Worker holds the interpolated state, so it casts against what is drawn while the page makes no Wasm calls
   (R1-BND-REC1 mark 2). *Research:* R2-SYNC-REC2 (changed: an aim point beyond reach is clamped, a command's tick
   must be strictly newer), R2-SYNC-REC8, R2-BUD-REC4 (the input buffer and the clock), R2-BUD-REC1 (changed:
   redundancy as R2-SYNC-REC2, the repeats delta-coded as its U2), R2-XU-OQ4, R1-XT-OQ1 = R2-XT-OQ1 = R4-XT-OQ1,
   R1-XT-OQ5 = R2-XT-OQ5, R1-TICK-OQ4, R1-TICK-OQ8; R4-LOS-REC3 (the same queries on both sides, ADR 0004's). *Need:*
   VISION_V2 §6.2 (aiming at height), §6.3 (abilities as input edges), §4.
6. **Snapshots, encoding and events.** Each snapshot is a delta against the last snapshot that client acknowledged:
   unchanged entities cost nothing, new ones are coded from per-entity-type defaults, removals are explicit; with no
   usable baseline the server codes against the per-entity defaults. The server keeps one shared ring of per-tick world
   states and, per client, a ring of the snapshots it sent (data, proposed 32, about 1.07 s at 30 Hz). Encoding E3:
   positions to 1 cm in 16, 16 and 12 bits (±327.68 m across, 0–40.95 m of height), yaw in 16 bits, pitch in 10 bits,
   changed-entity lists. Projectiles are trajectory records (type, start tick, start position, velocity, fuse) re-sent
   only when the trajectory changes, evaluated by one shared trajectory function in the sim crate; a client gets a
   projectile only from the tick it becomes relevant, re-based to that tick. A desync of client-side flight against
   the server is a defect of that function (ADR 0004's PM-0004-73 holds it bit-identical on every target), fixed
   there, not a reason to change the encoding: whole, E3b (projectiles in every snapshot) cannot pass the budgets
   (about 188.3 kbps at N = 48 in R2's estimate, above the 160 kbps mean: r2-netcode.md line 1779; in the stress
   scene 300 live projectiles × 5.5 B = 1,650 B per snapshot, above the 1,067 B cap before any soldier: arithmetic on
   line 1755), so it is kept only per projectile kind: a kind whose flight still desyncs rides in every snapshot, its
   live count × 5.5 B shown against the cap.
   A per-client hard cap (proposed 256 kbps, counted at the UDP payload plus 28 B per datagram: about 1,067 B per
   snapshot interval at 30 Hz) is enforced through the priority accumulator (part 9). *Datagrams:* a snapshot datagram
   never exceeds min(the smallest `maxDatagramSize` the four browsers report, 1,150 B of WebTransport payload); the
   proof test's load uses 1,000 B until that is measured. A snapshot that does not fit splits by entity groups into
   datagrams that each decode alone, deltas against the same baseline, acknowledged per group. The first full state,
   at join and after a resync, goes over a reliable stream; deltas resume once the client acknowledges it. The server
   forces a resync when a client's event queue overflows (below); a client that has lost its state (a Worker restart,
   a long hidden tab) asks for one with `Resync` (message catalogue). *Events:* tick-stamped gameplay events (the
   gameplay events of ADR 0004 part 19: hits, deaths and kills, purchases, uplink cache events, harvester deliveries
   and kills, structure kills and stage changes, tech tiers, upgrade picks and pickups) ride in the snapshot's event
   section, filtered per client by visibility class (part 9 (e); which economy events are team-private is
   R2-INT-OQ3), and are resent until the client's acknowledgement covers them; the per-client queue of unacknowledged
   events is bounded (data), and on overflow the server forces a full resync of that client or disconnects it.
   Cosmetic events (shots, muzzle flashes, sounds) go once, and never to the client whose own shots they are (part 4).
   Blasts are not cosmetic, since a lost one would hide an explosion: a blast that ends a projectile is that
   projectile's final trajectory change (its explosion, with tick and position), which the delta coding repeats until
   the client acknowledges it, so it needs no event of its own; any other blast (a vehicle's or a structure's) is a
   gameplay event, resent like one; beyond a projectile's relevance its blast reaches a client only as a cosmetic
   sound event inside part 9 (f)'s sound radius. When each event plays is part 7's rule. The shooter's hit
   confirmation is a gameplay event (LOOP_V2 §7). *Remote soldiers* carry position, yaw, pitch, health, flag bits
   for stance and action states (crouch, sprint, aiming down sights, reloading, carrying a cache) and the weapon id;
   action starts (fire, reload, throw, melee, an ability's cue) are tick-stamped cosmetic events. That is what the page
   animates remote soldiers from (what animation reads: ADR 0003; the block layout: ADR 0002), and it fits the
   estimate's 90-bit full and 60-bit delta soldier records, whose 8 flag bits change rarely. Vehicles carry hull and
   turret transforms and health per part; parts, and the pilot, travel with their parent. *Wire widths:* entities
   are named by the sim's own id (kind, index, generation; never a library id); a record names kind and index, and the
   generation travels in the record that brings the entity into a client's set; a generation change at an index the
   client holds (a respawn in the same slot, ADR 0004 part 18) is sent as a removal plus an addition, which also tells
   the client to place that soldier, not slide it (part 7). The snapshot header carries the full
   32-bit server tick, other ticks are 16-bit offsets from it: a 16-bit tick wraps after 36.4 minutes at 30 Hz (65,536
   ÷ 30 s) and 18.2 minutes at 60 Hz, inside a 30-minute soak (proposed; +2 B on the estimate's 8 B header, about
   +0.5 kbps at 30 Hz). *Not the block:* the wire format is per client, delta-coded and bit-packed, so the Worker
   decodes it into its own state and interpolation buffer and then writes the block in ADR 0002's layout. *Divergence:*
   no state hash is exchanged with clients (a client holds only its interest set, and a compared
   [state hash](../research/GLOSSARY.md#state-hash) must leave authority-only streams out); the Worker counts
   prediction mismatches and correction sizes from part 4's replay check, which the proof test reads; whether they are
   reported from players' machines is client field data (ADR 0003 measures, ADR 0006 stores). *Why:* loss-tolerant
   deltas near half a datagram, bounded bursts, no fragment loss. *Research:* R2-SYNC-REC1, R2-BUD-REC2, R2-BUD-REC3,
   R2-SYNC-REC6, R2-SYNC-REC7, R2-SYNC-OQ4, R2-BUD-OQ8, R1-XT-OQ4 = R2-XT-OQ3, R1-XT-OQ9 = R2-XT-OQ8 = R3-XT-OQ2,
   R1-XT-OQ11 = R2-XT-OQ11, R1-XT-OQ6 = R2-XT-OQ6, R1-BND-OQ8, R1-DET-OQ9, R2-XU-OQ5, R2-XU-OQ6, R2-XU-OQ15. *Need:*
   VISION_V2 §6.1, §6.4, §6.5, §6.8 (events stamped with ticks).
7. **Interpolation and the clock.** Remote entities are drawn at the delayed time, "server time minus the
   interpolation delay", from a snapshot buffer kept in the Worker. Server time here is the client's own reading: the
   newest snapshot's server tick, advanced by the local clock since that snapshot arrived (its arrival stamp, part 5),
   so the delayed time trails the server's present by the downlink's one-way delay plus the interpolation delay. The
   Worker publishes already-delayed remote poses in each per-tick block, and the page interpolates between the two
   newest blocks (R1-TICK-REC5, ADR 0004; drawing, ADR 0003), so what the page draws trails the newest block by up to
   one tick; that fraction is inside the view time the page reports (part 5). The delay starts at 3 snapshot
   intervals (100 ms at 30 Hz), widens with jitter measured from the arrival stamps and narrows slowly on a clean
   link, within 2 to 5 intervals (66.7 to 166.7 ms at 30 Hz), as data. A late snapshot is extrapolated for at most one
   interval, then held. Respawns, teleports and first appearances are placed, not interpolated. Linear first; Hermite
   only if the proof test shows artefacts on fast movers at 30 Hz. Remote projectiles are evaluated on the same
   delayed timeline, so a frag lands where the interpolated target is drawn. *Events* follow the timeline of what they
   belong to: the Worker writes each spatial event (a remote soldier's action start or cosmetic shot, a hit on or the
   death of a remote entity, a blast, a structure kill) into the first block whose delayed time reaches the event's
   tick, so it plays with the drawn poses it belongs to ("Blasts are server events with a tick, played on the timeline
   of the entity they hit": r2-netcode.md, R2-SYNC-REC6, line 2210); the local player's own and predicted events,
   owner events (offers, pick and purchase results, the shooter's hit confirmation) and events tied to no entity on
   the delayed timeline (tech tiers, the uplink countdown) go into the next block at once, online and in a local match
   alike, since both run the client endpoint. The client announces its
   delay on the control stream; the server clamps it to the mode's range and lets it change by at most one interval
   per second. *Why:* three intervals is Fiedler's measured rule for 2–5 % loss, and with the buffer in the Worker the
   view time, the aim ray and the command are built in one place; an event played on arrival would run one
   interpolation delay ahead of its entity, so a remote death would start 0.9–1.5 m from the drawn soldier at 9 m/s
   (100–166.7 ms × 9 m/s, arithmetic). *Research:* R2-SYNC-REC4 (changed: the buffer's side, one bound),
   R2-BUD-REC4 (changed), R2-SYNC-REC6 (its blast rule), R2-XU-OQ3, R1-XT-OQ3 = R2-XT-OQ2 = R3-XT-OQ1 = R5-XT-OQ2,
   R2-SYNC-OQ12 = R2-BUD-OQ7. *Need:* VISION_V2 §4; §6.4 (big vehicles drawn smoothly); §6.8 (events stamped with
   ticks).
8. **Lag-compensated hitscan.** The server rewinds to the shooter's view time as a pure query on a per-tick history of
   sim-owned hit volumes: soldiers (position, facing, stance, alive, Riot Shield up), vehicles and big units (position,
   hull and turret transforms, alive per part) and harvesters; no animation is stored. The ray leaves the server's own
   fire origin at the command's tick toward the command's aim point, and is tested against movers at the view time and
   the static world at present. The view time is accepted if it lies within a tolerance of the server's own estimate,
   the tolerance at most one snapshot interval (33.3 ms at 30 Hz, data); otherwise the estimate is used. The estimate
   is R2's "RTT plus that client's interpolation delay" (r2-netcode.md, R2-SYNC-REC5, lines 2145–2146), which is
   Source's model, where a command runs on arrival, plus the two waits that model has not got: the time this command
   waited in the server's input buffer (part 5), which the server knows, and half a tick for the page's blend of two
   blocks (part 7: 0 to 1 tick, so half a tick centres the estimate; proposed). The RTT is the server's own: quinn's
   `rtt()`, or over WebSocket the lowest recent sample of the server's own pings. Neither holds against a cheat: a
   client can delay its replies (r2-netcode.md, lines 2150–2152) or, outside a browser, its QUIC acknowledgements, and
   so claim rewind up to the cap, an accepted risk. The cap bounds the final rewind on every path: data, its value set
   by Mustafa's rule (2026-11-03, OQ-0001-5): "the cap covers the honest rewind the proof test measures at P2, rounded
   up; beyond the cap, the victim's view wins", read as the honest rewind's p99 at P2, rounded up to a whole number of
   ticks at the run's tick rate (the advisor's reading, 2026-11-03), its value recorded when the proof test reports;
   beyond it, shooters lead by the excess. The history keeps the cap plus a margin (data), at most 1 MB
   for the stress scene. Filters: targets the shooter could hit (friendly fire from mode data), targets sent to and
   acknowledged by the shooter, targets within the ray's reach; a target that died or teleported stops at that record.
   Bots shoot at present state, with no rewind. For cheat detection later (detection is the security baseline's, ADR
   0006), the server records each player's view-time offset and aim per command, and each client's quinn `rtt()`
   beside its own ping RTT once a second (proposed: a gap between the two is a detection signal), as raw entries in a
   per-match side file written beside the match record, keyed by slot and never by guest id, never in the `tracing`
   log stream: 48 × 30 = 1,440 entries a second, 1,728,000 in a 20-minute match (LOOP_V2 §8), about 518 MB as log
   lines at A-9's 300 B against its 200 lines a match (r6-infrastructure.md, lines 568–569) and about 27.6 MB at 16 B a
   raw entry (a slot, a tick, a view-time offset and a two-axis aim point: ADR 0006 part 9's scale figure; arithmetic).
   Raw entries, not per-player summaries (proposed: until the detection policy, item B7 of ADR 0006, says what it
   needs, nothing is summarised away); ADR 0006 part 9 uploads the file with the record and keeps it 14 days. On the
   round-trip reading of R2's profiles, a P2 player with a 100–150 ms delay needs a rewind of 200–250 ms by R2's formula
   (R2-SYNC-REC5's arithmetic), and 233–383 ms once the buffer (33.3–100 ms at 1–3 ticks) and the blend (0–33.3 ms) are
   added (arithmetic), so a 200 ms cap would clip every honest shot at the latency VISION_V2 §4 names, and a 250 ms cap
   all but those with the shortest buffer and blend; the cap instead follows the measured honest rewind (OQ-0001-5's
   rule): the proof test records each shot's RTT, delay, buffer wait, blend and rewind, and sets the cap from them.
   *Why:* without it, a 100 ms player
   leads a sprinting soldier by about 1.8 m; with it, the shooter's view is the truth up to the cap.
   *Research:* R2-SYNC-REC5 (changed: the estimate adds the buffer wait and the blend), R2-BUD-REC4 (changed: history
   and cap follow R2-SYNC-REC5), R2-XU-OQ1, R2-XU-OQ2, R2-XU-OQ7, R2-SYNC-OQ2, R2-SYNC-OQ8, R2-SYNC-OQ9, R2-SYNC-OQ15.
   *Need:* VISION_V2 §4; LOOP_V2 §7; §6.4 (hits on each part of a multi-part vehicle).
9. **Interest management and visibility classes.** (a) A relevance region per client: a yaw-proof circle derived from
   the camera's worst-case view held as data per mode (height, boom, field of view, the largest allowed aspect, the
   largest client-side camera offset, the maximum height of interest) plus a motion margin, with enter and exit
   hysteresis; candidates come from a uniform grid. (b) Enclosure hiding: each building interior and each of its floors
   is an area, each door, window, stairwell and breakable wall a portal; connectivity is flood-numbered, compared in
   constant time and re-flooded when a portal opens or closes; an enemy in an area not connected to the viewer's is not
   sent, unless the visibility rule lets the camera see in. The area ids come from map data shared with navigation
   (ADR 0004; ADR 0005's map document). (c) One shared visibility pass serves the bots, and hides by line of sight only
   if the game rule says the character's sight limits what the player sees (R2-INT-OQ1, a design question for Mustafa).
   (d) A per-client priority accumulator packs entities under the per-client cap (part 6): the player's own state and
   vehicle always; the nearest 8 enemies in every snapshot; every relevant entity at least every 4 snapshots. (e) A
   visibility class on every field, event and message type, held as data: public, team, owner or spatial; which
   economy state is team-private is R2-INT-OQ3 (a design question). (f) Events have a radius per event type (data;
   sound larger than visuals) and pass the area test; shots at or hitting the viewer are always sent; an event whose
   shooter is not relevant to the viewer carries no shooter id, and its origin is clipped to where the shot enters the
   viewer's region; big units are relevant by their bounds plus a per-type visual radius; parts, and the pilot,
   travel with their parent. A shooter can only hit what it was sent (part 8). The client's cutaway follows the same
   visibility rule (R2-XT-OQ15: how it looks is ADR 0003's). Spectators get no interest profile unless Mustafa wants
   them (R2-XU-OQ17); one would be one more profile, as R2-INT-REC7 designs it. *Why:* withholding data is the only
   anti-wallhack measure that holds in a browser; interest bounds the average, the accumulator the peak. *Research:*
   R2-INT-REC1 to R2-INT-REC6, R2-INT-REC7 (changed: not built), R1-ABL-OQ8, R2-INT-OQ5, R2-INT-OQ6, R2-INT-OQ7.
   *Need:* VISION_V2 §6.2 (floors, interiors, line of sight across heights), §6.5 (the economy's secrets), §6.1 (48
   players in one match), §6.4 (big units and their parts).
10. **Transport.** The server runs on quinn 0.11.x; the WebTransport layer is picked by the netcode proof test between
    wtransport 0.7.x and web-transport-quinn 0.13.x; h3-webtransport and a hand-written handshake are ruled out. The
    fallback is binary WebSocket through tokio-tungstenite 0.30.x: the room process serves no HTTP pages, so R2's
    alternative, axum's `ws`, brings nothing. One transport per client, never both at once; `requireUnreliable: true`
    where supported; WebTransport is tried first with a timeout (proposed 1.5 s), then WebSocket; no WebTransport over
    HTTP/2. Over WebSocket the server sends only the newest snapshot and never lets snapshots queue behind TCP: it
    writes a tick's snapshot, all its messages, only while the bytes the client has not yet acknowledged (written but
    unsent, and in flight: the socket's SIOCOUTQ, plus any still held above the socket) leave room for it within N
    snapshots of its size, N being 1.5 × the smoothed round trip (the socket's TCP_INFO; 100 ms before its first sample)
    ÷ the tick period, rounded up, plus 1, and at least 3; a snapshot that does not fit is skipped and counted, never
    sent later, and the next tick tries with its own (Mustafa, 2026-11-07: "Measure fix 1 (the newest-snapshot-only
    buffer) in the proof test"). In the netcode proof test the stream wrapper's model of TCP (part 13's key) gives both
    readings; by that model the first fresh snapshot after B1 arrives a median 1.12 s after the link comes back with a
    64 KB send buffer of stale snapshots, and 0.65 s with this budget (netcode proof test commit bf9d248). Inputs,
    snapshots
    and pings travel as datagrams (binary messages on the fallback); one bidirectional control stream per session
    carries room control; the first full state goes on its own unidirectional stream. *Ports:* the port plan is
    OQ-0006-16 (infra-engineer with netcode-architect, confirmed by the Advisor); until it is answered (answered in part
    for the netcode proof test, 2026-11-06: ADR 0006, OQ-0006-16), each room
    process listens on one UDP port for WebTransport and one TCP port for the WebSocket fallback, taken from the VM's
    two firewall ranges (ADR 0006 part 5; that question's option (a)), and the lobby hands the client the host and both
    ports (one process per room gives one port per room: r2-netcode.md, Findings, R2-ROOM-F18, line 1562); whether the
    fallback must also answer on TCP 443 is the same question's. A thin transport interface on
    both sides (send unreliable, send reliable on a named channel, receive, link state and RTT), outside the sim crate,
    has three backends: WebTransport, WebSocket, and a local loopback backend that carries the same encoded bytes
    between the client side and the local server in the browser (SLICE-ORDER condition 1). The network simulator's
    first layer plugs in behind the same interface (ADR 0002). Every decoder returns an error and never panics, and
    checks sizes before it allocates; the sim thread never parses raw network bytes. The protocol version rides in the
    `protocols` option where supported and in `Join` everywhere. Congestion: quinn's NewReno or Cubic, picked by
    measurement (BBR is out while quinn calls it experimental); the non-waiting `send_datagram` with a check of
    `datagram_send_buffer_space`; a short `outgoingMaxAge` on client input datagrams (proposed 100 ms); quinn's RTT and
    loss feed rate adaptation; under pressure the server drops low-priority entities first, then falls back to 20 Hz
    snapshots (two of every three ticks), never above the cap. Hostile-input limits, all data and all set explicitly:
    at most 2 client-opened streams each way, stream windows of about 64 KB, a connection window of about 128 KB, a
    datagram receive buffer of about 16 KB; an input datagram larger than the command size times the redundancy cap is
    dropped; per-connection rate limits; `Join` within 2 s, counted from the TCP accept or the QUIC handshake's first
    packet, so TLS and the WebSocket upgrade fall inside it (until then one stream, datagrams dropped), and a cap on
    handshakes in progress; a modest cap on connections per address (above 1), where an address is an IPv4 /32 or an
    IPv6 /64 (the prefix length is data: an IPv6 interface id is 64 bits, so one subnet gives a client 2^64
    addresses: RFC 4291 §2.5.1, read by the security review on 2026-11-02, not in the research), and every
    per-address limit of parts 10 and 11 keys the same way; new sessions rate-limited, with quinn's retry or
    refusal under load and
    `H3_EXCESSIVE_LOAD` for abusers; an Origin allow-list answered with 403 on both transports; `wss` only; explicit
    WebSocket frame, message and write-buffer limits. Version floors: quinn-proto ≥ 0.11.18, rustls ≥ 0.23.46, ring ≥
    0.17.12, tokio ≥ 1.54.1, wtransport's `dangerous-configuration` feature off, kept current by
    [the advisories check](../research/GLOSSARY.md#the-advisories-check) (its policy is
    [the security baseline](../research/GLOSSARY.md#the-security-baseline)'s). Certificates are ADR 0006's: in
    production [a certificate per hostname](../research/GLOSSARY.md#game-server-certificate) (R6-HOST-REC4;
    carry-forward 4); development servers and the netcode proof test use self-signed, pinned certificates for
    WebTransport, valid at most 14 days, whose hash the page fetches from its own HTTPS origin (R2-TRN-REC5), as Mustafa
    set for the spikes (2026-11-03, SPIKE-MACHINES): "a private hash-pinned certificate for WebTransport"; whether the
    staging server that multiplayer previews use presents such a pinned certificate or the browser-trusted one on both
    transports (a hash written into a static preview goes stale) is OQ-0006-5's, with ADR 0002 part 10's two shapes; the
    WebSocket fallback cannot pin a hash, since its constructor takes only a URL and sub-protocols (r2-netcode.md,
    Findings, R2-ROOM-F12, lines 1494–1500), so in the proof test it presents a browser-trusted certificate on
    shamblefrontlines.com, registered (Mustafa, 2026-11-03: "DOMAIN: done. shamblefrontlines.com is registered at
    Cloudflare."; his earlier words, SPIKE-MACHINES, 2026-11-03: "for the WebSocket leg, a domain I register"),
    OQ-0006-5's development case (i), issued by a method the proof test's plan sets with security-auditor (the
    advisor's reading, 2026-11-03). *Why:*
    datagrams suit newest-wins data; both crates
    sit on quinn and the interface keeps a swap cheap; WebSocket reaches networks without QUIC; the loopback backend
    runs the network's own messages from slice 1. *Research:* R2-TRN-REC1, R2-TRN-REC2, R2-TRN-REC3, R2-TRN-REC4
    (changed: a third backend), R2-TRN-REC6, R2-BUD-REC5, R2-TRN-OQ1, OQ2, OQ3, OQ5, OQ6, OQ7, OQ8, OQ9, R2-XU-OQ10,
    R2-XU-OQ11. *Need:* VISION_V2 §6.1; §4 (four browsers); the loopback backend: SLICE-ORDER condition 1 and GLOSSARY
    §8's foundation only; congestion handling (R2-TRN-REC6, R2-BUD-REC5): VISION_V2 §4 only.
11. **Rooms, the lobby and bots.** A room lives through Created → Open → Countdown → Running → Ended → Closed, with a
    timeout in each state (activation, an empty room, the mode's match length) and a health check for the supervisor.
    `room` reads no clock and no OS randomness, since it also runs as the local server in the browser's Worker, where
    std's clock panics (the Rust review of 2026-11-02, reading std's source): its timers count ticks, their lengths in
    data (the state timeouts and the reconnect grace window, 60 s = 1,800 ticks at 30 Hz), while the `server` crate
    keeps the wall-time ones on its I/O side (the `Join` deadline and the handshake cap, per-connection and
    per-address rate limits, the ping schedule; part 10), and the host passes time in as a value. A match never
    pauses or restarts for one player, and every match starts from a new sim instance, which also resets every player
    record, upgrade tracks included (UPGRADE-SCOPE; the record is ADR 0004's). One room per OS process to start: the
    sim on its own thread, network I/O on an async runtime, `panic = "unwind"`, each connection's work isolated from
    the tick; many rooms per process only if the proof test shows per-process memory or start-up cost too high. The
    tick thread and the I/O runtime share only bounded channels, never a lock the tick unwraps (a connection that
    panics while holding a lock would poison it for the tick: std's `Mutex`, the Rust review). A panic on the tick
    thread is fatal to the room: the loop catches it at its top (`catch_unwind`), reports it (ADR 0006 part 10), sends
    `RoomEnded` with a crash reason where it can, marks the match record as crashed and exits the process non-zero, so
    the supervisor records the exit and the VM's other rooms go on; under `unwind` an uncaught panic "ends only its
    own thread" (r2-netcode.md, Findings, R2-ROOM-F8, lines 1459–1462) and would leave a room that holds its
    connections and sends nothing (ADR 0004 part 20 says the same). A match never resumes instead: OQ-0001-18, answered
    by the Advisor (2026-11-03): "end the match, as proposed, and keep the crash and match records", both written and
    kept under ADR 0006 part 11's proposed retention (the advisor's reading, 2026-11-03). *Join:* a
    short-lived token from the lobby, checked by the room offline (claims: player id, guest flag, display name, room id
    as audience, team or slot if pre-assigned, expiry 30 s after issue with at most 5 s of leeway, a unique id), sent
    in the first message of the control stream and never in a URL. The lobby validates display names, and the room
    re-checks the length before the roster: bounds as data (a length in bytes and in code points), no Unicode control
    or format characters (categories Cc and Cf), NFC (proposed; the security review's). The signature follows the
    security review's answer to R2-ROOM-OQ2: an asymmetric signature (the lobby signs; rooms hold only the public key),
    one pinned algorithm, an explicit token type and a key id for rotation, and a separate signing key per environment,
    each with its own key id, so staging rooms take only staging-key tokens and a production room refuses every staging
    or preview token whatever its Origin (ADR 0006 part 4 and item B5), the signature
    verified before the replay cache is touched, a bounded cache that refuses new tokens when full, and the room
    re-checking any pre-assigned team or slot against the mode; key storage waits on the security baseline (ADR 0006).
    The room, not the client, assigns team and squad. *Reconnect:* slot, team and squad are held for a grace window
    (data, proposed 60 s); the client fetches a fresh token; the newest connection for a player id wins and the older
    one is closed; whether a player who returns after the window gets their record (tracks, money) back is ADR 0004's
    OQ-0004-10 (GD-REJOIN: Mustafa's, with OQ-0005-AB10; the record is ADR 0004's). Over the WebSocket fallback the
    client also reconnects without waiting out TCP's backed-off retransmissions: a requirement of the real client, built
    and measured before the first online playtest (migration step 5, slice 3) with today's model as its target, 99 % of
    client-bursts decoding a fresh delta within about 1.05 s of the link coming back after a 1 s outage at P2 (Mustafa,
    2026-11-07); its design, the credential an attempt presents (RESUME-CRED, "deferred with the reconnect": Mustafa,
    2026-11-07) and what it changes in this part and in part 10's per-address cap wait for that work (OQ-0001-19; [the
    reconnect record](../design/ws-reconnect.md)). *Private rooms:* a short code
    that only locates the room, from a secure random source, with lookups limited per client, per address and
    globally and guest creation limited per address (addresses keyed as in part 10); the creator is the host, and the
    room checks every host
    command (start, kick, lock, team and faction settings) against the host's player id (whether a kick also bars that
    player for the rest of the match is OQ-0001-17); settings are fixed at start and carry a faction per team
    (VISION_V2 §3 [DECIDED]). *Bots:* the slot table marks each slot human, bot or empty; bots per team = team size −
    humans on that team; a joining human takes a bot's slot, keeping its sim id; bots run on the server (in the Worker
    in a local match) and produce the same input commands a client sends. *Modes:* a room is a mode id plus the
    overrides the mode allows; the mode file's format and validation are ADR 0005's. *Guests:* the lobby issues a
    guest id and a secret of at least 64 bits in an HttpOnly, Secure, SameSite=Strict cookie (where the secret finally
    lives is R2-ROOM-OQ11, ADR 0006's); SameSite=Strict sends it only with requests from the site that set it, a site
    being the registrable domain (MDN, Set-Cookie and Glossary "Site", read by the security review on 2026-11-02), so
    the client host and the lobby sit on one registrable domain (ADR 0006 part 6 and item B4; the domain is
    OQ-0006-15); the room
    only ever sees the join token. The room writes the match record before Closed (its shape is ADR 0006's, its events
    ADR 0004's). Where the lobby and supervisor run, the room directory and the guest store are ADR 0006's; the
    directory records each room's build, protocol version and content hash, so the lobby can send a client only to
    rooms that match it (needed if releases run live, harmless in a release window: how releases reach running rooms
    is OQ-0006-14); the lobby asks a VM's supervisor for a new room and learns its host and ports (message catalogue;
    the link is ADR 0006 part 6's). *Why:* shipped hosting services model a session as a bounded
    life, one process each; offline token checks keep the lobby off the join path; bots through the human input path
    keep one sim path. *Research:* R2-ROOM-REC1 to R2-ROOM-REC8, R2-ROOM-OQ1, R2-ROOM-OQ2, R2-ROOM-OQ8, R2-ROOM-OQ10.
    *Need:* VISION_V2 §6.1; §3 ("Bots fill empty slots"); §6.6 (the record at Ended); §6.10 [LATER] prepared by the
    guest id, not built.
12. **In-match upgrades, purchases, weapon drops and pickups (UPGRADE-SCOPE, the network side).** The server is the
    authority over every player's upgrade tracks, the offers, the picks, the purchases, the weapon drops and the world
    pickups. Offers (three choices by default; the offer's size is data, ADR 0005 AB-8) reach only their owner (owner
    class), in the owner's section of the snapshot, each with an offer id. A pick is `PickUpgrade{offerId, choice}`
    on the control stream; the authority applies it at its next tick and reports the result to the owner as an event;
    it refuses a pick whose offer id is not an open offer to that player, a choice outside the offer, or a second pick
    of one offer. It counts a malformed pick (an offer id it never issued, a choice out of range) like a forged
    command, and a stale or repeated one (a double click, or a pick in flight when the offer closed) apart, so honest
    races are not counted with cheats. Track state (levels and picks per unit type and per weapon type) is owner class
    and is sent to the owner when it changes; owner is the starting class, and who else sees picks is ADR 0005's
    OQ-0005-AB15 (GD-PICK-VIS, Mustafa's); what a pick changes inside the prediction scope reaches the owner in the
    own-state section (part 4).
    A purchase is `Buy{unitId}` on the control stream, for a unit or a vehicle ("the purchase names a unit, never a
    weapon": ADR 0005 AB-8's table); the authority applies it at its next tick only if the id exists in the
    mode's content, the team has reached its tier (ADR 0005 AB-5), the player can pay the price (personal money,
    LOOP_V2 §3, power-plant pricing included) and stands at the team's own buy terminal (LOOP_V2 §2, §5), these
    conditions being rule data (ADR 0005 AB-5); it reports the result to the owner as an event, counts refusals as it
    counts picks, and never predicts a purchase. A dropped weapon is a sim entity (ADR 0004) replicated like any
    spatial entity: relevant through the region and the enclosure test, and sent from the tick it becomes relevant to
    a client. A pickup is asked for through the command's existing button edges, with no message of its own; which act
    a press means where a pickup lies within reach of an uplink or a cache (a steal is holding E, LOOP_V2 §4 step 4;
    picking up and placing a cache, steps 2 and 3, name no key) is
    rule data (ADR 0005, OQ-0005-AB9's list). The authority picks the pickup from its own state, so a command can never
    name a pickup into existence, and it refuses one it did not place, one already taken, or one outside the pickup
    rule (rule data: ADR 0005). Neither offers, picks, purchases nor pickups are predicted (pickups interim:
    OQ-0001-10). The room writes pick and pickup telemetry into the match record (fields: ADR 0006). No rule is
    decided here: carry slots, ammo for looted weapons, how fast tracks level, the drop rules and bots' records are
    Mustafa's (ADR 0005 lists them; the last two are OQ-0005-AB9 and OQ-0005-AB10). *Why:* the tracks belong to the
    player, so they are owner data the server holds, and offers that are never predicted need no client copy of the
    random stream that draws them (its kind is ADR 0004's); a purchase changes money, the authority's alone. *Research:*
    no research id concerns upgrades; the parts used are R2-INT-REC5's classes, R2-SYNC-REC2's validation and
    R2-SYNC-F17 (Quake III's predicted pickups, the alternative OQ-0001-10 weighs); R2's estimate already counts buys
    among the reliable gameplay events (r2-netcode.md, worked bandwidth estimate, line 1760). *Need:* UPGRADE-SCOPE;
    purchases: VISION_V2 §6.5 (the economy server-side).
13. **The network profiles.** One named set for every network mark, latency as the round trip, every run also
    reordering: P0 = 0 ms, no jitter, 0 % loss; P1 = 50 ms, ±10 ms, 1 %; P2 = 100 ms, ±20 ms, 2 %; P3 = 150 ms,
    ±30 ms, 5 %; P4 = 200 ms, ±40 ms, 5 %; B1 = P2 plus one burst of 1 s at 100 % loss (r2-netcode.md, Recommendations,
    Brief question 1, lines 1987–1992). Each direction carries half the profile's latency and a uniform jitter of ± half
    its jitter, so the round trip keeps the profile's mean and range, and each direction loses packets at the profile's
    loss rate, independently: at P2, 2 % each way, so about 4 % of round trips lose a packet (decided: OQ-0001-16,
    answered by the Advisor, 2026-11-03: "Latency and jitter split half each way; loss as P2 defines it"; the loss per
    direction is the advisor's reading, 2026-11-03, as PM-0001-3 measures it). Every R2 mark is restated against one:
    the budgets unit's "100 ms RTT, ±10 ms jitter, 2 % loss" becomes P2; the interest unit's "0, 50, 100 and 200 ms
    latency with ±20 ms jitter and 0–5 % loss" becomes P0, P1, P2 and P4; the rooms unit's "0-200 ms simulated latency"
    with 0–5 % loss becomes P0 to P4. The netcode proof test's "100 ms of simulated latency" is P2, VISION_V2 §4's
    "about 100 ms of ping" (OQ-0001-3, answered by the Advisor, 2026-11-03: "yes", P2 is "100 ms round trip, ±20 ms
    jitter, 2 % loss"). The simulator that runs the profiles is ADR 0002's. At P2 and P3 the profile's jitter alone
    cannot reorder 30 Hz inputs (±10 ms one way against 33 ms spacing). So L1, and `ImpairSocket` on L2, add an explicit
    reorder step per flow and direction: 1 % of adjacent datagram pairs swapped, on inputs upstream and on snapshot
    datagrams downstream, recorded beside the profile. A mark that names reordering (PM-0001-20, -58) counts only if
    each stream's measured reorder share is above 0. One run at P4, whose jitter reorders on its own, is also recorded
    (the advisor's reading, 2026-11-06). *Research:* R2-XU-OQ12,
    R2-XT-OQ14 = R5-XT-OQ10. *Need:* VISION_V2 §4 only.
14. **The netcode proof test and its budgets.** The netcode proof test is judged against the budgets below
    ("Budgets for the netcode proof test"). It runs before the foundation (SLICE-ORDER condition 3), throwaway, in
    `spikes/` (SPIKE-SCOPE (a)), now that Mustafa has signed the drafts off as the basis for the spikes (2026-11-03,
    SPIKE-ORDER (b)), first in wave 1: "wave 1 runs one heavy spike at a time: the netcode proof test first". It takes
    in the research spikes of
    R2-BUD-REC6 (the server tick budget in the stress scene with a snapshot-receiving client on every soldier),
    R2-SYNC-REC9 (48 clients for 30 minutes), R2-TRN-REC1 and R2-TRN-REC3 (both transports: interop, load, hostile
    input), R2-ROOM-REC2 (a room holds its tick; memory per room) and R1-TICK-REC2's P1 and P3, with R2-SYNC-REC3's and
    R2-SYNC-REC5's marks for the one human client. *Need:* GLOSSARY §8 (the netcode proof test); VISION_V2 §6.1.

### Components and data flow
```
 Browser                                                     | Game server VM (ADR 0006: supervisor, firewall)
 page (TypeScript)        Worker (Rust sim crate as Wasm)    | room process (native Rust, one per match)
 ---------------------    -------------------------------    | ------------------------------------------------
 input, camera, draw  --> newest input + ray, each frame     |  network I/O runtime (async, other threads):
 HUD, audio (ADR 0003)    client endpoint (client-endpoint): |   WebTransport on quinn | WebSocket (tokio-
       ^                   - command builder + aim ray cast  |   tungstenite) -> decode, check sizes, bounded
       |                   - prediction + replay (part 4)    |   per-client queues; encode -> non-waiting send
       |                   - snapshot decode, ack            |  tick thread (30 Hz, ADR 0004's loop):
       |                   - interpolation buffer (part 7)   |   commands -> sim step (bots, weapons; hitscan via
       +---- per-tick  <-- - writes the output block         |   the lag-compensation query) -> hit history ->
             block         thin transport interface:         |   interest per client -> delta encode + events
             (ADR 0002)    [WebTransport | WebSocket |       |   -> hand datagrams to the I/O runtime; metrics
                            loopback]                        |  match record written at Ended (ADR 0006's shape)
                           local match only: the local       |
                           server (authority sim, room       | lobby (HTTPS; hosted by ADR 0006): guest id,
                           logic, bots) on the loopback side |  private-room create, code lookup, join token
```
- **The boundaries:** the page never handles a network packet and makes no Wasm calls; the Worker owns the connection
  (R1-BND-REC6, ADR 0002); the sim crate depends on no transport crate (R2-TRN-REC4 mark 3).
- **One server tick (30 Hz):** take the due ticks (ADR 0004); pick each client's command for this tick from its
  bounded queue (already decoded on the I/O side) and check it; run the sim step, in which bots produce commands
  through the same path and hitscan shots resolve through the lag-compensation query (counted in the server-only
  share); record the tick's hit volumes; for each client, query the region, run the enclosure test (re-flood on a
  portal change), rank and pack, delta-encode against its acknowledged snapshot and add its events; hand the datagrams
  to the I/O runtime without waiting; emit the counters (server tick time, per-phase time, bytes, overruns).
- **One client tick online (Worker):** decode the snapshots that arrived and acknowledge the newest; reset the local
  player to the server's state for its last processed command and replay the newer commands (skipped when they
  match); advance the interpolation clock; build this tick's command from the page's newest post, casting the aim ray
  against the state published for the page's view time; send the input datagram; write the block: the predicted local
  player, remote entities at the delayed time, and the events due at this block (part 7).
- **A local match (slices 1 and 2):** the same Worker build also runs the local server, the authority, with room logic
  and bots; the client endpoint reaches it through the loopback backend with the same encoded messages, and tests put
  the network simulator's profiles between them.

### State ownership
| State | Authority (online · local match) | Predicted on the client? | Sent to | Class |
|---|---|---|---|---|
| Soldier movement and position | room sim · Worker's local server | local player only (part 4) | everyone relevant | spatial; own state owner, full precision |
| Own weapon state (ammo, fire timers, reload, active reload) | room sim · local server | yes, local player | owner | owner |
| Weapon spread | room sim, authority-only stream · local server | never (cosmetic spread for tracers) | nobody | none |
| Hits, damage, deaths | room sim · local server | never | relevant clients; the shooter's hit confirmation | spatial; owner |
| Own ability activation, cost, cooldown | room sim · local server | not until ABL-PREDICT | owner; its effects to relevant clients | owner; spatial |
| Projectiles | room sim · local server | owner's cosmetic copy only | relevant clients, from the tick they become relevant | spatial |
| A piloted vehicle | room sim · local server | the pilot | relevant clients (parts with the parent) | spatial |
| Personal money | room sim · local server | never | owner | owner |
| Team economy and tech | room sim · local server | never | team, or public (R2-INT-OQ3, a design question) | team or public |
| Uplinks, countdown, steals, cache location | room sim · local server | never | everyone | public (whether a carried cache's position stays public is ADR 0004's OQ-0004-9, GD-CARRIER: Mustafa's) |
| Upgrade tracks, offers, picks | room sim (the player record, ADR 0004) · local server | never | owner | owner |
| Weapon drops and world pickups | room sim (sim entities, ADR 0004) · local server | not for now (OQ-0001-10) | relevant clients | spatial |
| Slot table, teams, squads, bots | room · local server | never | everyone (roster) | public |
| Room phase, host, settings | room (host commands checked) · local server | never | everyone in the room | public |
| Server tick and clock | room | client keeps an estimate | everyone (snapshot header) | public |
| Interpolation delay | client chooses, room clamps to the mode's range | n/a | room | n/a |
| View time and aim point | client stamps; room accepts within tolerance and rebuilds the ray | n/a | room | n/a |
| RTT used for lag compensation | room's own measurement | n/a | n/a | n/a |
| Camera and framing | page (ADR 0003); bounds held as mode data for interest | n/a | n/a | n/a |
| Animation, visual effects, sound, presentation randomness | page (ADR 0003) | n/a (cosmetic) | n/a | n/a |
| Guest identity and join tokens | lobby (signs); room verifies | n/a | the guest's own browser (cookie) | n/a |
| Content bundle and its hash | ADR 0005 builds; room names the hash at join | n/a | client host serves it (ADR 0006) | public |
| Match record | room writes it at Ended | n/a | storage (ADR 0006) | n/a |

### Message catalogue
Every message type has a visibility class; one with none fails the audit test (R2-INT-REC5). Sizes are the R2
estimate's where it has one; the rest are measured by the proof test (R2-XU-OQ15). The local server path carries the
same messages over the loopback backend.

| Message | Direction | Channel | Class | When | Contents | Server checks |
|---|---|---|---|---|---|---|
| `Input` | client → room | datagram | n/a | every tick (30 Hz) | newest snapshot decoded (ack, per entity group); every unacknowledged command up to the cap, the repeats delta-coded (part 5): tick, sequence, move, buttons, press counters, aim point, view time | part 5's list; size ≤ command size × cap; rate limit |
| `Snapshot` (one or more datagrams per tick) | room → client | datagram | per field | every tick (30 Hz) | header (32-bit server tick, baseline tick, newest command received, last processed command, group index); own-state section (owner: part 4's list); spatial records; team and public sections; event section (gameplay events until acknowledged, cosmetic once and never the client's own shots; written into the block at part 7's time) | n/a (the client drops what it cannot decode) |
| `Ping` / `Pong` | both ways | datagram | n/a | a few per second (proposed) | sender's time; on the answer, the receiver's tick and the hold time from the ping's arrival to the answer (part 5) | rate limit; a reported hold time counted up to one tick period |
| `Join` | client → room | control stream, first message | n/a | once, within 2 s | join token, protocol version, content hash | token (signature first, audience, expiry, unique id), version, hash |
| `JoinAccepted` / `JoinRejected` | room → client | control stream | owner | once | slot, team, squad, mode id, mode hash, content hash, server tick, tick and snapshot rates / reason | n/a |
| `FullState` | room → client | unidirectional stream | per field | at join and on resync | the client's whole relevant world at one tick | n/a |
| `Resync` | client → room | control stream | n/a | when the client has lost its state (a Worker restart, a long hidden tab) | none | rate limit (proposed: one in flight, since a full state is the largest message a client can make the server send); answered with `FullState` |
| `ClientSettings` | client → room | control stream | n/a | on change | announced interpolation delay | clamped to the mode's range, at most one interval per second |
| `RoomState` | room → client | control stream | public | on change | phase, countdown, roster (human or bot per slot) | n/a |
| `HostCommand` | client → room | control stream | n/a | private rooms, before start | start, kick, lock, settings (factions per team, allowed overrides) | sender is the host; values inside the mode's allowed overrides |
| `PickUpgrade` | client → room | control stream | n/a | when an offer is open | offer id, choice (an index into the offer; the offer's size is data) | open offer to this player, choice in range, not already picked; malformed picks counted like forged commands, stale or repeated ones apart (part 12) |
| `Buy` | client → room | control stream | n/a | when the player buys | unit or vehicle id | the id exists in the mode's content; the team has its tier; the player can pay the price; the player stands at the team's own buy terminal (part 12; the conditions are rule data, ADR 0005 AB-5); refusals counted as for picks |
| `ContentReload` (development builds only) | room → client | control stream | public | on a valid content change | the changed set and the tick it applies from | only if OQ-0005-CD4 chooses option (b), the mid-match swap (R1-DATA-REC5); under its option (a) nothing in a running match changes and no message is sent |
| `RoomEnded` | room → client | control stream | public | at Ended | results | n/a |
| `Leave` / `Kick` | either way | control stream | owner | once | reason | n/a |
| Lobby calls (HTTPS) | browser → lobby | HTTPS | n/a | per visit or room | guest create (sets the cookie), private-room create, code lookup, token request; crash reports and client field data (one report endpoint on the lobby: ADR 0006 part 10) | Origin check; rate limits per client, per address (part 10's IPv4 /32 and IPv6 /64) and global |
| Supervisor calls | supervisor ↔ room | local to the VM (ADR 0006) | n/a | per room | spawn with room id, mode id, overrides and the lobby's public key; health check; exit; record upload | ADR 0006 |
| Lobby ↔ supervisor | both ways | between the lobby and each game VM (ADR 0006 part 6) | n/a | per room, and when a VM's state changes | the supervisor registers its VM, its free room slots and the build and protocol version of the room binaries it holds; the lobby asks it to start a room (room id, mode id, overrides); it answers with the host and the room's ports (part 10) or a refusal; it reports Closed, an abnormal exit and draining | ADR 0006 part 6 (the link authenticated, item B5; not researched) |

Upgrade offers, pick and purchase results, track changes, hit confirmations, kills and drops are not separate message
types: they are gameplay events or owner-section fields inside `Snapshot`, each with its class.

### Bandwidth estimate
- **Downstream per client (N = 48, everyone in view, E3, 30 Hz):** about 584 B per snapshot (609 B with events) and
  about 146.1 kbps; projectiles in every snapshot (E3b) about 188.3 kbps; the start modes' upper ends 44.2 kbps (4v4)
  and 70.3 kbps (6v6v6); 12v12v12 116.2 kbps; the N = 64 headroom run 183.7 kbps (r2-netcode.md, Options, Brief
  question 2, worked bandwidth estimate, lines 1764–1782). Interest management cuts the per-entity part and the events,
  not the overhead; on the Octopon-3 greybox the mark is a mean of at most 100 kbps (R2-BUD-REC2). This record adds the
  32-bit server tick (about +0.5 kbps, part 6) and action-start events for remote animation (not in the estimate; the
  proof test measures them, R2-XU-OQ15). IPv6 adds 20 B per datagram: +4.8 kbps at 30 Hz. The estimate is R2's own
  scene, not the stress scene (GLOSSARY.md:415–416): the proof test's load fires 700 shots a second (R2-SYNC-REC5
  mark 4), which alone adds (700 − 72) × 4 B × 8 ≈ 20.1 kbps (R2's shot events: 1.5 per player per second at 4 B,
  r2-netcode.md line 1759, so 72 a second at N = 48; arithmetic), so the 160 kbps mean is judged in R2's estimate
  scene and the stress scene is held by the cap (the budgets table).
- **The per-client cap:** 256 kbps (proposed), about 1,067 B per snapshot interval at 30 Hz, counted like R2-BUD-REC2's
  mark (UDP payload plus 28 B per datagram); Fiedler's example budget is the same 256 kbps (r2-netcode.md, line 1789).
- **Upstream per client:** R2's estimate assumes 8 B commands, newest plus 3 repeats: about 22.3 kbps at 30 sends per
  second (option U1's 44.6 kbps at 60 sends per second, halved; r2-netcode.md, Options, Brief question 2, table C,
  lines 1704–1710). Part 5's command is larger: its aim point alone is up to 80 bits, beside the tick, sequence, move
  vector, buttons, press counters and view time, about 15–20 B in all (proposed: the perf review's estimate, 2026-11-02;
  the real size is measured, R2-XU-OQ4). With the newest-received acknowledgement (part 5), a datagram carries the
  commands of one round trip plus up to two ticks of waiting (the snapshot's and the client's): 80–186.7 ms at P2's
  100 ± 20 ms, so 3 to 6 commands ((80 to 186.7) ÷ 33.3, rounded up; arithmetic). Sent whole (U1), with a header of
  about 6 B (proposed: the same estimate) and the 57 B of IPv4 transport overhead (r2-netcode.md, line 1742), at
  30 datagrams a second (240 bits a second per byte of datagram), that is (3 × 15 + 63) × 240 ≈ 25.9 to
  (6 × 20 + 63) × 240 ≈ 43.9 kbps at P2, and at the cap of 8, reached at P3 and P4 or after a loss, (8 × 15 + 63) × 240
  ≈ 43.9 to (8 × 20 + 63) × 240 ≈ 53.5 kbps, against a mark of at most 48 kbps (IPv4: R2-BUD-REC1), 200 B per datagram
  (48,000 ÷ 8 ÷ 30). So the repeats are delta-coded (U2, part 5), and the proof test records the real datagram at P2
  and at the cap; QUIC's acknowledgements riding on input packets add about 1.9 kbps (r2-netcode.md, line 1785:
  about 3.8 kbps at 60 Hz, an assumption there, halved).
- **One room of 48 humans:** about 48 × 146 kbps ≈ 7.0 Mbit/s out and about 3.2 GB per match-hour (r2-netcode.md,
  line 1786); about 48 × 25.9 to 48 × 43.9 kbps ≈ 1.2 to 2.1 Mbit/s in at P2 before delta coding (arithmetic). Bots
  cost no network traffic. R6 prices 3.16 GB per
  room-hour inside the 20 TB each VM includes (r6-infrastructure.md, R6-COST-REC1, lines 703–719; ADR 0006).
- **WebSocket fallback:** the same payload plus TCP, TLS and WebSocket framing; not estimated here, measured in the
  proof test.

### Budgets for the netcode proof test
The netcode proof test's "48 simulated clients run at a 30 Hz tick, with tick time, bandwidth per client and memory
all within the budgets that ADR 0001 sets" (GLOSSARY §8) is judged against these. Every server mark is measured on one
vCPU of the reference server (R6-HOST-REC2's CCX23; ADR 0006), in the stress scene at N = 48 with a snapshot-receiving
client on every soldier, over a 30-minute soak, re-flood ticks included, unless the row says otherwise.

| Budget | Value | Basis |
|---|---|---|
| Server tick time, 30 Hz (the baseline) | p99 ≤ 16.67 ms; max < 33.33 ms; 0 overruns (0 missed ticks) | R2-BUD-REC6 (r2-netcode.md:2398–2416) restated from GLOSSARY §1's 30 Hz column (GLOSSARY.md:53–69, 167–188); R1-TICK-REC2 P1 |
| Its two shares, 30 Hz | sim step time p99 ≤ 8.33 ms (ADR 0004's parts); server-only work p99 ≤ 8.33 ms, measured separately | R2-BUD-REC6; R2-SYNC-REC9 mark 1; GLOSSARY.md:189–213 |
| Parts of the server-only share | snapshot encode ≤ 50 µs per client per snapshot p99; rewound shot ≤ 20 µs p99 at 700 shots/s; region query ≤ 0.2 ms p99; ranking and packing ≤ 0.5 ms p99; pair test ≤ 0.1 µs per pair p99; re-flood ≤ 1 ms p99 (reported beside the whole, never summed into it) | R2-BUD-REC6; R2-SYNC-REC5 mark 4; R2-INT-REC1 (c); R2-INT-REC4; R2-INT-REC2 (b) |
| The 60 Hz margin run (an early signal in wave 1; slice 6's run with the real sim decides 60 Hz) | p99 server tick time ≤ 6.25 ms against 8.33 ms; each share ≤ 4.17 ms p99; R1-TICK-REC2 P1–P3 at 60 Hz; one run, same setup; the rooms per VM at 60 Hz counted (N = 48, the machine of ADR 0006 part 8's formula) and the goal budget holding at that count (PM-0001-63; in wave 1 that cost is reported beside part 8's provisional figures and decides nothing) | TICK-60-HEADROOM (the advisor's reading, confirmed by Mustafa on 2026-11-03 with his addition, the goal budget); TICK-60-SETUP (the Advisor, 2026-11-03); GLOSSARY §8, the 60 Hz margin |
| Prediction replay | 200 ms of game time (6 ticks at 30 Hz) ≤ 1 ms p99, minimum laptop | R1-TICK-REC2 P3 (r1-simulation-core.md:2058–2060) |
| Transport runtime | ≤ 1 vCPU per process with 48 sessions; p99 send call ≤ 1 ms | R2-TRN-REC1 mark 2 (r2-netcode.md:2565–2615), load restated at 30 Hz: 30 input datagrams per second per session |
| Downstream per client | in R2's estimate scene, where R2-BUD-REC2 set the mark (48 soldiers and 15 big vehicles all in view, a 10-minute bot match): mean ≤ 160 kbps and p99 of 1-second windows ≤ 256 kbps, 30 Hz, counted at UDP payload + 28 B per datagram; in the stress scene: every 1-second window ≤ 256 kbps (the hard cap, proposed) and 0 datagrams above the cap rule, its mean reported (its shots alone add about 20.1 kbps to R2's 146.1: the bandwidth estimate) | R2-BUD-REC2 (r2-netcode.md:2326–2344; its scene, lines 2339–2340); R2-BUD-REC3; GLOSSARY.md:415–416 |
| Upstream per client | ≤ 48 kbps (IPv4) under P2 | R2-BUD-REC1 (r2-netcode.md:2302–2325), restated against P2 |
| Memory per room | resident memory reported at start and after 20 minutes, ≤ 64 MB at N = 48 (proposed); memory per session flat over the soak (no queue growth); hit history ≤ 1 MB | R2-ROOM-REC2 mark 3 (r2-netcode.md:2762–2782); R2-TRN-REC6 mark 1; R2-SYNC-REC5 mark 3 |
| Room start-up | process spawn to Open < 2 s | R2-ROOM-REC2 mark 5 |

### Failure modes
| Failure | What happens | Bound or mark |
|---|---|---|
| Loss, jitter, reordering | deltas against the last acknowledged snapshot; commands repeated until acknowledged; extrapolate one interval, then hold | P0–P4; R2-SYNC-REC1, REC2, REC4 marks |
| A burst of total loss (B1) | the client holds; on return the server deltas from an older baseline or the defaults; over WebSocket TCP resends what the burst lost, and part 10's send budget keeps stale snapshots from queueing behind it | deltas again within 500 ms on WebTransport (R2-SYNC-REC1 mark 2); on the WebSocket fallback PM-0001-18's three checks, set from a model of Linux's TCP and one practice run (Mustafa, 2026-11-07); the real client's fast reconnect over WebSocket is required before the first online playtest (OQ-0001-19) |
| No QUIC on the player's network | WebTransport times out, WebSocket takes over | playing ≤ 3 s after the page starts connecting (R2-TRN-REC3 mark 1) |
| A browser moves to a WebTransport draft the crate lacks | connections fail on that browser; WebSocket keeps it playable | the recurring test against beta browsers (R2-TRN-OQ1; ADR 0002) |
| Congestion (the window can fall to 2 datagrams) | low-priority entities first, then 20 Hz snapshots; the local player's own state never dropped | R2-BUD-REC5 mark; R2-TRN-REC6 marks |
| A client never acknowledges events | its event queue stops at the cap; resync or disconnect | R2-BUD-REC2's mark |
| Server tick overrun | catch-up bounded, dropped time recorded (ADR 0004's loop) | 0 overruns in the soak; counters (ADR 0006) |
| A panic in one connection's handler | that connection closes; the room's tick and other connections go on (connections share only bounded channels with the tick, never a lock it unwraps: part 11) | R2-ROOM-REC2 mark 6 |
| A panic on the room's tick thread | the match ends: `RoomEnded` with a crash reason where possible, the match record marked crashed, the process exits non-zero and the supervisor records the exit (part 11; OQ-0001-18, answered (a) by the Advisor, 2026-11-03) | the process gone within 1 s and every client told or closed (PM-0001-59) |
| A room process dies | that match ends; other rooms on the VM are unaffected | R2-ROOM-REC2 mark 4 |
| A trap in the client's Wasm sim | the Worker restarts (ADR 0004) and asks for a `FullState` with `Resync` | the join mark (What a spike must prove, item 2) |
| A hidden tab or a sleeping laptop | online, the client does not simulate the gap; it resyncs (`Resync`) | back in step within 0.5 s (R1-TICK-REC5, ADR 0004) |
| A player drops | slot held for the grace window; fresh token; newest connection wins | 100 % rejoin the same slot (R2-ROOM-REC4) |
| The lobby is down | no new joins; running rooms go on (tokens are checked offline) | none |
| Version or content mismatch | the lobby can send a client only to rooms of its own build and content hash (part 11); a `JoinRejected` for a mismatch reloads the client once, and only if the lobby names a newer build than its own; otherwise the client shows the reason and returns to the lobby, so a refused client never loops (proposed) | R1-DATA-REC6's mark (ADR 0005); the release path is OQ-0006-14 |
| A tick or sequence counter wraps | wire ticks are 32-bit in the header, 16-bit offsets elsewhere; sequence numbers wrap, handled (part 5) | a deterministic L1 gate test that starts every counter just below its wrap (Test plan); the soaks are a second check |
| Certificate expiry | ADR 0006's alert and renewal | ADR 0006 |
| No Hetzner capacity in the EU | the reference server or a load generator's CAX21 cannot be created in `fsn1` on a run day: both are created fresh each run day ("They'll be created fresh on run day": Mustafa, 2026-11-03), so his console check does not promise that day's capacity (the advisor's reading, 2026-11-03); that run waits for capacity (proposed), and a lasting shortage takes OQ-0006-1's option (b) route, the fallbacks read and a new reference server named | OQ-0006-1, answered by his check, and its option (b) (ADR 0006; R6-HOST-OQ1) |

### Anti-cheat implications
- Server authority: the client's sim online is a predicting copy, never the authority; no hit, state or RTT a client
  reports is trusted.
- Command checks, strictly newer command ticks (the fast-clock guard) and the lag-switch cap (part 5); forged
  commands are rejected and counted, with no effect beyond their valid part (R2-SYNC-REC2 mark 3).
- Lag compensation: the view-time tolerance of one snapshot interval and the final cap bound the rewind any client can
  claim; the server's own RTT does not, since a client can delay its pongs or, outside a browser, its QUIC
  acknowledgements, so a client faking latency gets rewind up to the cap (an accepted risk; OQ-0001-5); view-time
  offsets and aims are logged per command, and quinn's RTT beside the ping RTT per client, for later detection
  (part 8).
- Spread lives in an authority-only stream (SEC-SPREAD (a)), so a cheat cannot cancel it through the aim point.
- Aim help, if adopted, is applied by the server; aim help shaped on a client cannot be told from an aimbot.
- Interest management withholds what a player may not see: enclosures, the region, the stripped shooter id and the
  re-based projectile records; a "reader" test client and a byte-level audit prove it (R2-INT-REC2, REC5).
- Upgrades, purchases and pickups: a pick the server did not offer, a purchase the purchase rule does not allow, or a
  pickup it did not place, is refused (part 12).
- Hostile input: the transport limits, Origin checks, `wss` only, decoders that never panic, fuzzing (part 10).
- Admission: asymmetric join tokens checked before the replay cache, single use, signed with a key per environment;
  room codes only locate; host commands checked against the host's id; the guest secret out of script's reach;
  per-address limits keyed by IPv4 /32 and IPv6 /64 (parts 10 and 11).
- Not decided here: cheat detection, the content security policy and key storage wait on the security baseline,
  listed open in ADR 0006 (BASELINE-WHEN (b)).

## Options considered
One table per question this record answers, with the template's dimensions as columns. Options and their facts are
the research's (r2-netcode.md, Options, lines 1606–1975, unless a row says otherwise); "chosen" marks the proposed
option. An option that contradicts a settled input appears as one line and is not weighed.

### Q1. The state-sync model (sync options 3.1, lines 1612–1620)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. Deterministic lockstep | high | lowest bandwidth | latency is the worst player's; stalls on a missing input; 48 browsers must agree bit for bit | every client holds the whole state: a wallhack sees everything | one slow player lags everyone | legacy is not deterministic (STATUS: 11 wall-clock reads) | least bandwidth | late join hard; one divergent client breaks the match; R1-DET-REC1 rejects it |
| B. Predict everything, roll back | high | unassessed | client cost grows with entities at 48+ | unassessed | unassessed | none | (no source read: the Overwatch talk is video only) | unassessed, so not proposable |
| C. State synchronisation | medium | low bandwidth | built for physics objects, not authority over many players | medium | divergence and pops | none | low bandwidth | "approximate and lossy" |
| D. Full snapshots, no delta | low | about 251 kbps at N = 48 (E2) | bandwidth grows with entities × rate | server authority | robust to loss | none | simplest | over budget at 48+ |
| **E. Delta against each client's acknowledged snapshot (chosen)** | medium | about 146 kbps at N = 48 (E3) | per-client encoding, bounded by interest | server is the only authority; no client determinism needed | tolerates loss and reordering | CS7's pure shot query fits a rewound server | shipped (Quake III), documented (Fiedler); late join from defaults | a spike when a baseline expires; per-client rings |

### Q2. What the client predicts (sync options 3.2, lines 1622–1629)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. Nothing | lowest | none | none | nothing to exploit | every input waits a round trip | none | simplest | fails VISION_V2 §4 and LOOP_V2 §7 "the shot feels instant" |
| B. Own movement only | low | small | flat per client | none | weapons lag a round trip | legacy has no prediction | Quake III, QuakeWorld | shots and reloads still lag |
| **C. Own movement, weapon state, vehicle, cosmetic shot feedback (chosen, with a cosmetic spread)** | medium | replay ≤ 1 ms per 200 ms | flat per client: only the local player and its vehicle replay | with a shared seed a cheat cancels spread, so the spread stays authority-only (SEC-SPREAD (a)) | serves LOOP_V2 §7's split feedback | weapon state already lives in the sim (GC4) | instant feel for what the player controls | tracers corrected by the hit event |
| D. Abilities and projectiles too | high | cosmetic rollback of effects | larger replays | more client state | better ability feel | none | best feel for abilities | no source read on ability rollback; ABL-PREDICT decides |

### Q3. Correction smoothing (sync options 3.3, lines 1631–1637)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. Snap | lowest | none | none | none | visible jumps | none | exact at once | pops on every correction |
| **B. Linear error decay over a set time, plus a snap threshold (chosen)** | low | a visual offset per frame | none | none | smooth; Quake III's 100 ms | none | shipped default | lags the truth for 100 ms |
| C. Exponential pull, snap above 2 m | low | none | none | none | smooth, long tail | none | simple | a slow tail on large errors |

### Q4. The interpolation delay and where its buffer lives (sync options 3.4, lines 1639–1645; R2-XT-OQ2, lines 3333–3339)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. Under one interval, then extrapolate (Quake III) | low | none | none | none | every late or lost snapshot extrapolates | none | smallest delay | poor smoothness at 2–5 % loss |
| B. A fixed number of intervals | low | none | none | none | steady | none | simple | no answer to changing jitter |
| **C. Adaptive, starting at 3 intervals (chosen)** | medium | a jitter estimate | none | the server clamps the announced delay | smooth at 2–5 % loss (Fiedler) | none | measured rule | 100–167 ms of delay |
| Buffer on the page (TypeScript) | medium | a snapshot buffer per frame on the page | page CPU | none | as C | GP13's loop is replaced anyway | close to drawing | the page would need the view time, the aim ray and sim maths in TypeScript (only as ADR 0004 part 7's presentation copy) or Wasm calls from the page (ruled out by R1-BND-REC1) |
| **Buffer in the Worker (chosen)** | medium | delayed poses written into each block | page stays light | none | as C | none | view time, aim ray and command built in one place | the block carries delayed poses (ADR 0002's layout) |

### Q5. Lag compensation for hitscan (sync options 3.5, lines 1647–1653)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. None (Quake III) | lowest | none | none | none | a 100 ms shooter leads by about 1.8 m | none | simple | unfair for VISION_V2 §4 |
| **B. Server rewind to the view time, capped (chosen)** | medium | ≤ 20 µs per shot; ≤ 1 MB of history | grows with shots per second | the tolerance and the cap bound the abuse (a client can inflate the RTT up to the cap: part 8) | the shooter's view is the truth up to the cap | `resolveShot` is a pure query built for this (CS7) | Source's shipped model | the victim's side unmeasured (R2-SYNC-OQ15) |
| C. Client-side hit detection | low | none | none | an authority leak, trivially cheatable | instant | none | instant | rejected |

### Q6. Projectiles (sync options 3.6, lines 1655–1664; encodings E3 and E3b, lines 1694–1702)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. Server only, shown when the spawn arrives | low | none | none | server authority | the owner sees the throw a round trip late | GC14, GC15's sim logic | simple | breaks LOOP_V2 §7's instant feel |
| **B. Server-simulated; the owner's cosmetic copy at once (chosen)** | medium | a hand-over blend | none | server decides every landing point | instant for the owner | GC13's shared trajectory idea | serves LOOP_V2 §7 | a match rule (owner, command sequence) and a hand-over |
| C. Client-authoritative | low | none | none | authority leak | instant | none | none | rejected |
| **E3: trajectories, flight on the client (chosen)** | medium | about 146 kbps at N = 48 | bytes only on change | landings are server events | a divergence shows only until the next change event | one trajectory function | cheapest | rests on bit-identical flight for display |
| E3b: projectiles in every snapshot | low | about 188 kbps | +42 kbps | same | always matches | none | no client flight needed | more bytes: whole, it breaks the mean and, in the stress scene, the cap (part 6); kept per projectile kind only |

### Q7. The aim in the command, and who casts the cursor ray (sync options 3.7, lines 1666–1671; R2-XT-OQ1, lines 3326–3332)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A. Direction: yaw and pitch, 16 bits each | low | 32 bits | none | the server cannot check a clicked point | an origin error shifts the whole ray | legacy aims at the ground plane | compact | misses the clicked point by the origin error |
| **B. A quantised world aim point (chosen)** | medium | at most 80 bits | none | the server checks range and plausibility | keeps the clicked point at any height | GC3 already rays into the SIM | intent exact at height | more bits |
| The page casts the ray | medium | page-side ray code | none | none | as B | GC3's ray | near the camera | sim maths in TypeScript (only as ADR 0004 part 7's presentation copy) or Wasm calls from the page (ruled out by R1-BND-REC1) |
| **The Worker casts it against what it published (chosen)** | medium | one ray per tick | none | none | as B | none | the same query and world as the server (R4-LOS-REC3) | the page posts its cursor ray and view time (ADR 0002) |

### Q8. The tick and snapshot rates (budgets option table A, lines 1675–1692)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| T1. 60 Hz tick, 30 Hz snapshots, 60 Hz input | medium | 2 × T2's step cost | 146 kbps down; the 60 Hz marks leave almost no margin at N = 48 | as T2 | finer input and fire timing (±8 ms) | legacy `FIXED_DT` is 1/60 | legacy parity | only with the 60 Hz margin (TICK-30) |
| **T2. 30 Hz tick, snapshots and input (chosen, TICK-30's baseline)** | low | lowest step cost | 146 kbps down; 9.18 of 16.67 ms | as T1 | about +25 ms from input to screen on average (+8.3 ms of input wait, +16.7 ms of display: trade-off 2; OQ-0001-15); fire intervals quantise harder (remainders carried) | none | the baseline TICK-30 sets | coarser timing (OQ-0001-7) |
| T3. 60 Hz tick and snapshots | medium | 2 × the encoding | 286 kbps, over the 256 kbps example | as T1 | shorter delay | none | interpolation 50–85 ms | over the bandwidth budget |
| T4. 20 Hz tick, snapshots 20 Hz | settled by TICK-30 (a tick below the 30 Hz baseline) | | | | | | | |

### Q9. Downstream encoding (budgets option table B, lines 1694–1702)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| E1. Raw floats, full state | trivial | about 536 kbps | two datagrams per snapshot | none | none | none | trivial | far over budget |
| E2. Quantised, full state | low | about 251 kbps | 1,373 B with projectiles: over the datagram | none | none | none | simple | over budget |
| **E3. E2 + delta + spawn-event projectiles (chosen)** | medium | about 146 kbps | about 609 B per snapshot | none | none | none | half a datagram | per-client rings, acks |
| E3b. E3 with projectiles every snapshot | medium | about 188 kbps | +42 kbps | none | none | none | no client flight | per projectile kind only (part 6) |
| E4. E3 + range coding | high | about 25 % below E3 (one data point) | CPU per client | none | none | none | fewer bytes | deferred until E3 is measured |

### Q10. Upstream (budgets option table C, lines 1704–1710)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| U1. Every tick, newest + repeats sent whole (at 30 Hz, every unacknowledged command up to the cap) | low | about 22.3 kbps at 30 Hz with 8 B commands; with part 5's command 25.9–43.9 kbps at P2 and 43.9–53.5 kbps at the cap (bandwidth estimate) | ≤ 48 kbps only below the cap | the catch-up cap no larger than the redundancy cap | no extra input delay | CS1's command record | an input is lost only after several lost packets in a row | over the 48 kbps mark at the cap with part 5's command |
| **U2. U1 with delta-coded repeats (chosen)** | low | about 36 kbps at 60 Hz with 8 B commands; with part 5's command, measured (R2-XU-OQ4) | fewer bytes | as U1 | as U1 | none | keeps the larger command under the mark at the cap | a little more code; R2-BUD-REC1 takes it up once U1 is measured, adopted here at once (part 5) |
| U3. Send at 30 Hz with two new ticks | low | about 22.3 kbps | fewer sends | as U1 | adds up to one tick of delay at a 60 Hz tick | none | cheap | applies only to a 60 Hz tick |

### Q11. Packet size (budgets option table D, lines 1712–1719)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **P1. Datagrams under the cap; split by entity groups that decode alone (chosen for deltas)** | medium | per-group baselines | a lost datagram loses only its entities | none | none | none | no reassembly | per-group acks |
| P2. Application fragmentation | low | none | loss multiplies with fragments | none | stalls under loss | none | simplest encoder | fragile at 2–5 % loss |
| P3. Grow to a probed path MTU | medium | none | fewer splits | none | none | none | fewer datagrams | depends on each browser's `maxDatagramSize` |
| **P4. Join and resync over a reliable stream (chosen)** | low | a stream per transfer | none | none | a one-off wait at join | none | the large message never meets the limit | head-of-line wait at join only |

### Q12. Server CPU per tick (budgets option table E, lines 1721–1729)
Settled by the glossary's resolution 1 (GLOSSARY.md:167–188: the server tick budget is 50 % of the tick period with two
25 % shares; 25 % for the whole server tick was weighed and not taken, the advisor, 2026-10-30).

### Q13. The relevance region (interest Q-A, lines 1796–1803)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| A1. No region | none | highest bandwidth | serialisation grows with N² | every enemy position reaches every client | none | legacy sends nothing (single player) | none | fails §6.2's hiding |
| A2. A fixed circle | low | trivial | good | some | pop-in if the framing changes | none | simple | wrong once the framing or aspect changes |
| **A3. A circle from camera parameters as data, with hysteresis (chosen)** | medium | grid query + one test per candidate | good (about 10 times fewer bytes when spread out, none in a centre fight) | the circle also covers ground behind the camera (an accepted risk) | no pop-in if the client stays in the bound | CD5's framing values become the data | follows the data per mode | needs the client rig inside the server's bound |
| A4. A3 shifted toward the aim | medium+ | same | slightly better | smaller leak behind the camera | a quick flick may show an edge first | none | fewer bytes | a later optimisation only if the spike needs it |

### Q14. Hiding what a player must not see (interest Q-B, lines 1805–1812)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| B1. Region only | lowest | none | none | weak: occupants of buildings and hidden floors are sent | none | none | free | fails pillar 6 ("I sat in a building…") |
| **B2. Enclosures as areas with portals (chosen)** | medium | O(1) per pair plus a re-flood | ≤ 0.1 µs per pair, ≤ 1 ms per re-flood | strong for interiors and floors | low risk if portals are conservative | the cutaway (GW17) follows the same rule | Q3's shipped area test | needs area and portal data from the map |
| B3. Per-pair line of sight (fog of war) | high | highest | amortisable | strongest | pop-in at corners under latency | GN4's sight budget | strongest | only if R2-INT-OQ1's rule says the character's sight limits the view |
| B4. B2 plus B3 through portals and sight-blocking walls | high | between B2 and B3 | between | strong | as B3 at fewer places | none | targeted | its weight depends on R2-INT-OQ1 |

### Q15. Rate control inside the region (interest Q-C, lines 1814–1820)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| C1. Everything relevant, slow the whole stream when over | low | none | rate only | none | a crowded fight stales everyone at once | none | Quake III | no peak bound per snapshot |
| **C2. Per-client priority accumulator under a byte budget (chosen)** | medium | ≤ 0.5 ms per tick for 48 clients | a hard bound per snapshot | none | close threats stay fresh; far ones degrade, never starve | none | Fiedler | tuning per type |
| C3. Fixed tiers | low–medium | none | approximate | none | ignores threat | none | simple | no read source; can exceed the budget |

### Q16. The WebTransport server stack (transport Q1, lines 1837–1846)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. wtransport 0.7.x on quinn (a candidate)** | low | one crate | the spike's load mark | inherits quinn's advisories; `dangerous-configuration` off | none | new | one crate, certificate helper | "not considered completely production-ready" |
| **B. web-transport-quinn 0.13.x on quinn (a candidate)** | low–medium | crate family | the spike's load mark | inherits quinn's advisories | none | new | mirrors quinn's API | frequent 0.x releases |
| C. h3 + h3-webtransport | medium | none | unknown | not checked | none | new | hyperium's | "still very experimental", idle since 2025-05: ruled out |
| D. Our own handshake on quinn | high | upkeep on every draft change | ours | ours | none | new | full control | generic protocol work no §6 item asks for: ruled out |

The netcode proof test picks between A and B (R2-TRN-OQ5).

### Q17. The fallback when WebTransport fails (transport Q2, lines 1848–1855)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. Binary WebSocket (chosen)** | low | mature crates | head-of-line blocking; no unreliable channel | Origin check, `wss`, explicit limits | stalls under loss (the newest-snapshot rule bounds them) | none | everywhere, also in workers | worse under loss |
| C. qmux over WebSocket | medium | a young crate, draft -02 | still head-of-line blocked | as A | as A | none | one stream and datagram API on both | early draft; revisit only if needed (R2-TRN-OQ6) |

B (WebTransport over HTTP/2) and D (no fallback): settled by the stack (WebTransport with a WebSocket fallback: STATUS, "Decisions pending"; brief §1).

### Q18. One transport interface over both, and the local path (transport Q4, lines 1866–1875; SLICE-ORDER condition 1)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. Our own thin interface, both sides, with a loopback backend for the local server (chosen)** | low | four operations, three backends | none | bounded queues; decoders outside the sim thread | none | CS11's fence becomes a crate boundary | smallest, game-specific; the simulator's L1 plugs in behind it (R5-TEST-REC4) | written twice (Rust, TypeScript) |
| B. web-transport-trait plus qmux | medium | a fast-moving 0.x family | none | young code | none | none | real streams over WebSocket | ties us to an early draft |
| C. A WebTransport polyfill over WebSocket | unknown | unknown | unknown | unknown | unknown | none | none | not assessed (the lead was not read) |

A local server reached by direct calls instead of messages: settled by SLICE-ORDER condition 1 ("no offline-only shortcuts").

### Q19. Congestion control for a real-time stream (transport Q6, lines 1887–1896)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. Choose the server controller in quinn (chosen: NewReno or Cubic by measurement)** | low | none | measured | none | snapshot age under a bottleneck | none | pluggable | BBR experimental |
| **B. Drop stale data, never queue (chosen)** | low | none | no queue growth | none | fresh snapshots | none | the tick never blocks on a send | lost snapshots |
| **C. Adapt the rate (chosen)** | medium | none | degrades by priority, then rate | none | fewer updates under pressure | none | stays playable | tuning |

The three combine; they are not alternatives.

### Q20. Where a room runs (rooms 3.1, lines 1900–1906)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. One OS process per room (chosen)** | lowest | per-process memory unknown (measured) | density from processes per host | a crash or leak ends one room | a fair tick (no noisy neighbour inside) | legacy resets in place (GE12) | GameLift's and PlayFab's default | one port per room |
| B. Many rooms per process, a thread each | higher | a shared baseline | one port and certificate | an abort or out-of-memory takes all rooms | as A while healthy | none | cheaper for tiny rooms | the fallback only if A is too costly |
| C. Rooms as tasks on one async runtime | lower | cheapest | a long tick stalls other tasks | as B | tick jitter across rooms | none | none | ruled out |

### Q21. How a player is admitted (rooms 3.2, lines 1908–1919)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. A signed token checked offline by the room (chosen, asymmetric)** | medium | none | no lobby call on the join path | a compromised room cannot mint tokens (asymmetric); replay blocked by the used-id cache | fast joins | none | lobby off the hot path | keys to publish and rotate |
| B. netcode.io-style encrypted token | medium | none | same | every server holds a key that can mint tokens | same | none | hides contents | shared key risk |
| C. A ticket checked by a call to the lobby | low | none | a round trip per join | the lobby a live dependency | slower joins | none | simplest crypto | lobby on every join |

### Q22. Reconnecting (rooms 3.3, lines 1921–1931)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. Hold the slot, rejoin with a fresh token (chosen)** | low | none | none | one verification path | the player returns to their slot | slot id = sim id (GC2) | one join path | a held slot during the window |
| B. A room-issued resume secret | medium | none | saves a lobby call | a second credential to protect | as A | none | faster | more to secure |
| C. No hold | lowest | none | none | none | the slot goes to a bot or another player | none | simplest | splits the match record |

### Q23. Private matches and room codes (rooms 3.4, lines 1933–1943)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. A short code that only locates; joining needs a token (chosen)** | low | none | none | rate limits; the code is not the secret (about 30 bits) | easy to read out over voice | none | simple | brute-force bounded only by limits (OQ-0001-11) |
| B. A long invite link as the credential | low | none | none | unguessable, but URLs leak | poor over voice | none | strong | leaks through logs and history |
| C. Both | medium | two paths | none | as A and B | most convenient | none | flexible | two paths to build and test |

### Q24. Bots filling slots (rooms 3.5, lines 1945–1953)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. A per-team fill quota on the server (chosen)** | low | bots' CPU in the sim step share | teams always full | bots use the human input path | full matches at any human count | GC2's slots, STATUS's "humans take over bot slots" | meets "bots fill empty slots" | when a human replaces a bot is a game rule |
| B. A ratio of bots to humans | low | none | teams not kept full | none | uneven | none | none | fails VISION_V2 §3 |
| C. Fixed or no bots | lowest | none | none | none | empty slots | none | for a host who turns bots off | only if Mustafa allows it (R2-ROOM-OQ5) |

### Q25. Modes as data (rooms 3.6, lines 1955–1962)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. Validated mode files; a room is a mode id plus allowed overrides (chosen)** | low | none | none | unknown and prototype keys refused (SEC-MDL-2) | none | CD10's teams as data | VISION_V2 §3 and §6.1 | format work (ADR 0005) |
| B. Modes in Rust code | low | none | none | none | none | none | simple at first | every mode a code change |
| C. Per-map rules only | low | none | none | GW2's unchecked merge | none | legacy GW2 | none | cannot say "same map, 2 or 3 teams" |

### Q26. Guest identity (rooms 3.7, lines 1964–1971)
| Option | Complexity | Cost | Scalability and performance | Security and anti-cheat | Look and feel | Effort from the current code | Pros | Cons |
|---|---|---|---|---|---|---|---|---|
| **A. An anonymous guest account from the lobby (chosen, secret in an HttpOnly cookie)** | low | a lobby store (ADR 0006) | none | a secret of at least 64 bits no script can read | zero input before play | the guest id may sit in the KVStore successor | reconnect and later linking | needs the lobby |
| B. No identity | lowest | none | none | none | none | none | simplest | no reconnect across a reload |

C (login required): contradicts VISION_V2 §5 [DECIDED] "guest play first".

## Trade-off analysis
- **Why this design wins.** Server authority with delta snapshots, local-only prediction, interpolation and a capped
  rewind is the model the research could verify in shipped code (Quake III, Source) and in Fiedler's measurements; it
  needs no bit-exact agreement between 48 browsers, joins mid-match from defaults, and makes every server cost scale
  with what each client sees rather than with the match (R2-SYNC-REC1, R2-SYNC-REC9). The alternatives either fail the
  fairness target (no prediction, no lag compensation), leak authority (client-side hits or projectiles), break the
  bandwidth budget (60 Hz snapshots, full snapshots), or rest on sources nobody could read (predict-everything with
  rollback).
- **Why 30 Hz.** At N = 48 the 60 Hz marks leave 0.05 ms on the worst tick and overrun the server-only share there
  (finding 3); 30 Hz leaves 7.49 ms of the 16.67 ms budget on the planning check (16.67 − 9.18; 6.49 on a re-flood
  tick), keeps one shot per tick for every legacy weapon, and halves the replay per correction. The 60 Hz path stays
  open through the 60 Hz margin rule.
- **The strongest arguments against.**
  1. *Fairness against the rewind cap.* At P2 (100 ms round trip) a 30 Hz client with a 100–150 ms delay needs a
     rewind of 200–250 ms by R2's formula, and 233–383 ms once the server's input buffer (1–3 ticks) and the page's
     blend (0–1 tick) are counted (part 8), so the security review's 200 ms cap would clip every honest shot at the very
     latency VISION_V2 §4 names and 250 ms nearly every one, while a longer cap lengthens the victim's "hit behind
     cover" window, which no source measures. Running commands on arrival (OQ-0001-6 (a)) would remove the buffer's
     term. This is a feel trade-off, not an engineering one, and Mustafa's rule settles the value (OQ-0001-5,
     2026-11-03): the cap covers the honest rewind the proof test measures at P2, rounded up, and beyond it the victim's
     view wins; the "hit behind cover" window inside the cap is recorded (the netcode checklist) and weighed by feel
     when he checks the measured cap in Brave (the advisor's reading, 2026-11-03).
  2. *Coarser input at 30 Hz.* About +25 ms from input to screen against 60 Hz on average: +8.3 ms of input wait
     (half of each tick period: 16.7 − 8.3) and +16.7 ms of display, since the page draws the local player between the
     two newest blocks, one tick behind its newest prediction (33.3 against 16.7 ms; R1-TICK-REC5,
     r1-simulation-core.md line 2099; arithmetic). Whether the local player is drawn from its newest predicted tick
     instead is OQ-0001-15; the moment of a click inside a 33 ms tick is not carried (OQ-0001-7).
  3. *Pre-1.0 transport crates.* Neither WebTransport crate claims production readiness; the thin interface, the
     version floors, the per-browser interop marks and the WebSocket fallback are the hedge.
  4. *Client flight for E3.* Correctness never rests on identical trajectories (landings are server events), but what a
     remote client draws between change events does; a desync is a defect of the shared trajectory function
     (PM-0004-73), and E3b remains only per projectile kind, since E3b for every projectile breaks the budgets (part 6).
  5. *Weight in the Worker.* The interpolation buffer and the aim ray live in the Worker, and in a local match the
     Worker also encodes and decodes every message for the loopback path; that cost is not measured yet. It is
     reported beside the client's sim share (ADR 0004's), not inside it, since that share is sim step time only
     (GLOSSARY.md:214–218); ADR 0002's PM-0002-25 reports the Worker's time per tick in a local match.
  6. *One process per room* may cost more memory than shared processes; option B is the fallback the proof test can
     trigger.

## Consequences
- **Easier:** one simulation path for local and online play, so every slice exercises the network's own messages;
  anti-cheat by construction (authority, withholding, checks); a WebTransport crate swap confined to one module; bots
  that fill slots through the human input path; costs that scale with what each client sees; tests that replay
  recorded inputs to the same state hash on both transports.
- **Harder:** every gameplay feature must be an input, an authoritative result and replicated state or events, each
  field with a visibility class; the local player's code must be replayable; the Worker carries the interpolation
  buffer, the aim ray and, in local matches, the loopback codec; testing needs the network simulator, soaks and real
  browsers; players on the WebSocket fallback see head-of-line stalls under loss.
- **Revisit when:** the netcode proof test reports (the WebTransport crate, the rewind cap's value by OQ-0001-5's rule,
  any per-kind E3b, the process model, the datagram cap); Mustafa checks the measured cap's feel in Brave (the advisor's
  reading, 2026-11-03); slice 6's 60 Hz run reports (the tick rate: part 2); a browser moves to a new WebTransport
  draft; connection
  telemetry shows the fallback share (OQ-0001-13); Mustafa decides seats (§6.4 [OPEN]), spectators (R2-XU-OQ17) or the
  line-of-sight rule (R2-INT-OQ1); ABL-PREDICT is answered; the real sim's step times at slice 6 differ from the proof
  test's; the security baseline is researched (BASELINE-WHEN (b)).
- **Hard constraints in CLAUDE.md that change** (for v2 code only, under SPIKE-SCOPE (a); nothing in CLAUDE.md or
  `.claude/` changes in this PR):
  - "the game runs by double-clicking index.html (file://)": WebTransport works only in secure contexts (HTTPS)
    (r2-netcode.md, Findings, Brief question 4, R2-TRN-F35, lines 1268–1272), so the online client is served over
    HTTPS; how the v2 build is opened locally is ADR 0002's.
  - "Persistence only through `KVStore`": the guest secret lives in an HttpOnly cookie on the lobby's origin that no
    script can read (R2-ROOM-REC8); the guest id may stay in the KVStore successor.
  - "Animation is cosmetic: shots come from `playerFireOrigin()`" is kept and becomes a server rule (part 8).
  - The classic-script, three.js r128 and "no external assets" constraints are ADR 0002's, ADR 0003's and LOOK_V2 §8's
    (ADR 0005), not this record's.
- **Legacy inventory rows** (the inventory itself changes only once Mustafa accepts the drafts):

| Row | Mark now | Proposed mark | Why |
|---|---|---|---|
| GC3 (cursor aim and ADS sight line, line 242) | port to TypeScript; look brief pending; the height-aim rule pending LOOP_V2 §9 [OPEN] | split: the camera-to-cursor ray stays port to TypeScript; the aim ray query against the world is rewrite in Rust (the sim crate in the Worker); the sight line's appearance is ADR 0003's | part 5: the Worker casts the aim ray against the state it published (R2-SYNC-REC8, R2-XT-OQ1); aiming at height is served through VISION_V2 §6.2, aim help stays LOOP_V2 §9 [OPEN] |
| GN8 (bot-shot effects and sound cull, line 273) | port to TypeScript; look brief pending | split: the per-event-type radii (sound 90 m, visuals 50 m) become the server's event interest radii as data, rewrite in Rust; the client's cosmetic cull stays port to TypeScript; how the effects look is ADR 0003's | part 9 (f): events filtered by a radius per type on the server (R2-INT-REC6) |

## Open questions
- **OQ-0001-1. Is TICK-60-HEADROOM's reading confirmed?** Answered by Mustafa (2026-11-03): "confirm, with one addition:
  60 Hz also needs the goal budget to hold at the rooms per VM measured at 60 Hz." So (a) is decided, with his addition:
  part 2 holds the goal-budget condition and its reading, and PM-0001-63 counts the rooms per VM at 60 Hz with the
  goal-budget check. The question as asked: the 60 Hz margin is measured against the server tick budget
  at 60 Hz (8.33 ms), so 60 Hz needs a p99 server tick time of at most 6.25 ms in part 2's setup, plus every 60 Hz mark
  the research sets. · *Why it matters:* it decides whether and how 60 Hz can ever be chosen. · *Options:* (a) confirm
  the advisor's reading as ruled on 2026-10-31; (b) not confirmed: Mustafa and the Advisor name the base, and part 2's
  mark and GLOSSARY §8 follow. · *Decider:* Mustafa
  and the Advisor, "confirm at the stop". · *What decides it:* their confirmation. · *Research ids:* R1-TICK-REC2,
  R2-BUD-REC6, R1-TICK-OQ1.
- **OQ-0001-2. How does the stress scene's sim load reach the 60 Hz margin run (TICK-60-SETUP)?** Answered by the
  Advisor (2026-11-03): "(a), as an early signal only. The final 60 Hz call is measured again with the real sim at
  slice 6." So (a) is decided for the wave-1 run, which decides nothing: slice 6 runs the final 60 Hz measurement on the
  real sim, whatever the early signal shows; a pass starts no 60 Hz work before slice 6 (PM-0004-71 and -72 run with
  each 60 Hz run but decide only at slice 6, and R1-TICK-OQ1 is asked only after slice 6 passes), and a fail closes
  nothing (the advisor's reading, 2026-11-03). The options below stay as the record of what was weighed, (c) and (d)
  included. · *Why it matters:*
  the proof test runs before the foundation with a throwaway sim, and the margin must be measured in one run, since
  p99s do not add; at 60 Hz the parts' ceilings already take 3.87 of 4.17 ms (ADR 0004 part 6), so a part the run
  leaves out can decide the tick rate, and the wave-1 sim has no ability and effect step, economy, objectives or
  moments yet (the test review, 2026-11-02). · *Options* (test set-ups, not research options): (a) the sim core
  spike's sim (ADR 0004's spike) runs inside the proof-test server for that run, and each part of the sim step share
  it lacks is stood in as ADR 0004's S1 stands it in, each stand-in named in the run's record: the effect step, which
  arrives with the content and ability spike (wave 3), as 384 rows in the effect pool (8 per soldier at N = 48) with
  its 1 ms ceiling burned per tick, and economy, objectives, moments and events as the remainder topped up per tick
  after the built projectiles and bot decisions, to 0.30 ms at 60 Hz (4.17 − 3.87, arithmetic on ADR 0004 part 6; 2.80
  ms at 30 Hz); (b) a stand-in burns, tick by tick, the step times the sim core spike recorded; (c) the 60 Hz check
  waits until the real sim runs the stress scene (slice 6), and the tick stays at 30 Hz until then; (d) the 60 Hz
  check waits until the content and ability spike's effect step has joined the sim core spike's sim. **Recommended:
  (a)** with its burns: it keeps the single run, delays nothing and errs toward 30 Hz, since a pass still holds once
  the real parts meet their ceilings (the test review's reasoning); (c) is the fallback if the sim core spike's sim
  cannot run the stress scene in time. (b) is weaker because a replayed series loses the link between the sim's load
  and the server-only load in the same fight, and the margin is a tail statistic (our inference). The 30 Hz baseline
  marks may use a stand-in (with S1's stand-ins at 30 Hz: 384 effect rows and a 1 ms burn, the 2.80 ms remainder topped
  up): on the planning check they leave 4.69 ms (16.67 − 9.18 − 2.80). · *Decider:* the Advisor. · *What decides it:*
  the Advisor's reading of the options and the sim core spike's readiness. · *Research ids:* R2-BUD-REC6, R1-TICK-REC2.
- **OQ-0001-3. Is "100 ms of simulated latency" P2?** Answered by the Advisor (2026-11-03): "yes. '100 ms' is P2: 100 ms
  round trip, ±20 ms jitter, 2 % loss (VISION_V2 §4's 'about 100 ms of ping'). Latency and jitter split half each way;
  loss as P2 defines it." So (a) is decided (its last sentence answers OQ-0001-16). The proof test's human client runs
  at P2: 100 ms round trip,
  ±20 ms jitter, 2 % loss (part 13). · *Why it matters:* it sets what "look correct" is judged at. · *Options:* (a) P2,
  the round trip, as VISION_V2 §4's "ping"; (b) 100 ms each way, a 200 ms round trip (P4's latency). · *Decider:* the
  Advisor, who wrote the definition. · *What decides it:* the Advisor's reading. · *Research ids:* R2-XU-OQ12,
  R2-XU-OQ2.
- **OQ-0001-4. Does the client predict the player's own abilities (ABL-PREDICT)?** · *Why it matters:* it sets how an
  ability press feels at 100 ms and how much the Worker replays. · *Options:* (yes) R1-ABL-REC4's prediction key (the
  command's sequence number), a rejected press rolled back, cues keyed so they play once; (no) a press waits for the
  server's confirmation (the interim). · *Decider:* Mustafa. · *What decides it:* a Feel Lab test that compares both
  ways on the Molotov and the Riot Shield, once abilities are playable. · *Research ids:* ABL-PREDICT, R2-SYNC-OQ10,
  R1-ABL-OQ4, R1-ABL-REC4.
- **OQ-0001-5. The rewind cap: which value, and the victim's side?** Answered in part by Mustafa (2026-11-03): "no value
  now. Rule: the cap covers the honest rewind the proof test measures at P2, rounded up; beyond the cap, the victim's
  view wins. Aim for the smallest input buffer that holds." The rule is decided, in option (c)'s shape: the honest
  rewind is its p99 at P2, as option (c) and the stop report's recommendation he answered define it, with the run's
  largest rewind reported beside it; rounded up means to a whole number of ticks at the run's tick rate, as PM-0001-48
  rounds; the one-interval tolerance and part 8's anti-cheat text are unchanged; the victim's side is decided, since
  beyond the cap the victim's view wins (shooters lead by the excess); the buffer aim guides OQ-0001-6 (the advisor's
  reading, 2026-11-03). Still open: the cap's value, decided by the proof test's measured honest rewind at P2 under that
  rule and recorded when the proof test reports. · *Why it matters:* at P2 a 30 Hz client needs 200–250 ms of rewind by
  R2's formula and 233–383 ms once the input buffer and the page's blend are counted (part 8), so both candidate caps
  clip honest shots at VISION_V2 §4's latency, while a longer cap lengthens the window in which a victim is hit just
  after reaching cover; the cap is also the most rewind a client faking its latency can claim (part 8). · *Options:* (a)
  200 ms (the default principles; the security review prefers it, with a tolerance of one snapshot interval); (b) 250 ms
  (the sync unit's proposal); (c) a cap set from the proof test's measured honest rewind (the p99 at P2), the
  one-interval tolerance unchanged (not researched: the research weighs 200 and 250 ms only); (d) run commands on
  arrival (OQ-0001-6 (a), Source's model), which removes the buffer's term from every rewind; (e) start the
  interpolation delay at 2 intervals instead of 3, at the cost of more extrapolation under loss (part 7). ·
  *Recommendation:* none until the proof test reports; the netcode review leans to (c) with (d) measured beside it,
  but (c) is not researched, so choosing it is the deciders' call. · *Decider:* Mustafa and the Advisor. · *What decides
  it:* the value: the proof test's measured honest rewind at P2 (each shot's measured rewind), with the "hit after
  cover" window inside the cap recorded beside it; the share each candidate cap clips and a later Feel Lab weighing no
  longer decide anything, since no candidates are left to weigh (the advisor's reading, 2026-11-03). · *Research ids:*
  R2-XU-OQ1, R2-SYNC-OQ2, R2-SYNC-OQ15, R2-XU-OQ2.
- **OQ-0001-6. When does the server run each client's commands, and how does the client keep them just in time?** ·
  *Why it matters:* arrival order affects corrections, fairness and speed-hack exposure, and the choice sets the
  honest rewind: a buffered command waits 1–3 ticks before it runs, which adds 33.3–100 ms to every rewind (part 8),
  while a command run on arrival adds none. · *Options:* (a) run commands as they arrive, several in one tick within
  the cap (Source), each command's tick strictly newer than the last one run, which with the lead bound stops a fast
  clock (part 5); (b) buffer them and run exactly one per client per tick, repeating the last on a miss, late commands
  dropped and catch-up limited to the redundancy window; for the client, nudging its tick pace or re-aligning by
  skipping or repeating a tick (not researched). · *Decider:* the netcode proof test. · *What decides it:* correction
  rates, fairness and the measured rewind under P2 to P4, aiming for "the smallest input buffer that holds" (Mustafa,
  2026-11-03, REWIND-CAP): of the options that pass the proof test's marks (corrections, fairness, the fast-clock
  bound), the smallest buffer, with (a), run on arrival, counting as none; the options stay (the advisor's reading,
  2026-11-03). · *Research ids:* R2-SYNC-OQ3, R1-TICK-OQ8, R1-XT-OQ5 = R2-XT-OQ5 (the time-sync part).
- **OQ-0001-7. Do shots and the active-reload tap carry their moment inside a tick at 30 Hz?** · *Why it matters:* a
  33 ms tick quantises when a click happens; for LOOP_V2 §7's Gears-style active reload ([DECIDED]) the page draws the
  window at the display's rate while the authority judges the tap by its tick, so near the window's edge the bar can
  show "in" and the verdict say "out". · *Options:* (a) no: the command's tick and the view time's fraction only; (b) a
  sub-tick offset in the command for fire and for the reload tap. Not researched (no source read). · *Decider:* for
  shots, the netcode proof test, then Mustafa in the Feel Lab if it fails or feels late; for the reload tap, Mustafa
  in the Feel Lab. · *What decides it:* R2-SYNC-REC5 mark 1's registration at 30 Hz; for the tap, the Feel Lab's
  timing check. · *Research ids:* R1-TICK-OQ4.
- **OQ-0001-8. How far does a new projectile move forward on spawn?** · *Why it matters:* throws landing where aimed at
  high ping, against projectiles appearing mid-flight for others. · *Options:* none; a fixed prestep (Quake III's
  50 ms); the shooter's latency up to the cap. · *Decider:* Mustafa. · *What decides it:* a Feel Lab test under P2 and
  P3 once projectiles are playable (slice 4). · *Research ids:* R2-SYNC-OQ6.
- **OQ-0001-9. What else does lag compensation cover?** Destructible statics and moving vehicles as cover (judged at
  present or rewound), and melee and short-range abilities (the Banzai blade, the bayonet, the Riot Shield block) at
  the attacker's view time. Answered in part, the cover half's rule, by the Advisor (2026-11-06): the proof test
  applies it, Mustafa may overrule it at the close, and the melee half stays open. This follows OQ-0001-5's rule as
  Mustafa answered it: inside the cap, the shooter's view wins. Each cover
  item (the destructible-wall stand-in, the moving vehicle stand-in, the doors) is judged rewound with the victim, at
  the shooter's view time. An item is judged at its present state instead only if rewinding it fails PM-0001-7's memory
  or PM-0001-6's or PM-0001-51's cost. Both variants run on L1, with honest-rewind shots run twice. The results record,
  per item and per OQ-0001-6 option: the share of hits landing after the victim reached cover, and the share of
  on-target shots blocked by cover that moved after the shooter saw it. The pick and those shares go to Mustafa at the
  close, and he may overrule it (the advisor's reading, 2026-11-06). · *Why it matters:* at 9 m/s a target moves about
  1.8 m in 200 ms, half the blade's reach.
  · *Options:* per item, present state or rewound. · *Decider:* the netcode proof test for cover; for melee, a design
  call by Mustafa with the game-designer. · *What decides it:* the rewind test extended with a destructible wall, a
  moving Juggernaut as cover, and melee. · *Research ids:* R2-SYNC-OQ8, R2-SYNC-OQ9.
- **OQ-0001-10. Are weapon pickups predicted?** · *Why it matters:* a pickup that waits for the server shows one round
  trip late. · *Options:* (a) not predicted (the interim); (b) Quake III's predicted pickups, the item hidden at once
  (R2-SYNC-F17), rolled back if the server refuses. · *Decider:* Mustafa. · *What decides it:* a Feel Lab test once
  drops exist, alongside ABL-PREDICT's. · *Research ids:* none owned (UPGRADE-SCOPE; R2-SYNC-F17).
- **OQ-0001-11. Room codes: length, alphabet and access.** · *Why it matters:* guests are free, so in practice the code
  is the access secret. · *Options:* 6 symbols from 32 (the proposal); 8 or more; tokens for a private room only on the
  host's approval; the host lock on by default for organized play. · *Decider:* Mustafa (what a host may set,
  R2-ROOM-OQ5) with the security review's options. · *What decides it:* Mustafa's call. · *Research ids:*
  R2-ROOM-OQ10.
- **OQ-0001-12. Do far sound events reveal too much?** · *Why it matters:* an exact position on a gunshot 80 m away is
  a radar for a cheat. · *Options:* a coarser origin at distance; direction only; an accepted leak. · *Decider:* Mustafa
  with the game-designer. · *What decides it:* their call, checked by the reader-client test. · *Research ids:*
  R2-INT-OQ6.
- **OQ-0001-13. What do real players' networks show?** How many need the WebSocket fallback, the IPv6 share, and how
  often an address change forces a reconnect. · *Why it matters:* how good the fallback must feel, the IPv6 overhead,
  how often reconnect runs (not its design). · *Options:* none (measurements). · *Decider:* connection telemetry from
  the first online playtest (ADR 0006's monitoring). · *What decides it:* the measured shares. · *Research ids:*
  R2-TRN-OQ7, R2-BUD-OQ11, R2-ROOM-OQ8.
- **OQ-0001-14. Is a VISION_V2 §3 or §4 target trace enough for an engine feature?** Answered by the Advisor
  (2026-11-03): "yes, a VISION_V2 §3 or §4 trace counts, marked as such." So (a) is decided: the needs written
  "VISION_V2 §4 only" and listed in `docs/adr/README.md` stand as written. The question as asked: R2-BUD-REC4,
  R2-BUD-REC5 and
  R2-TRN-REC6 serve only VISION_V2 §4's "matches feel fair up to about 100 ms of ping". · *Why it matters:* the trace
  rule admits a feature only with its need, and these three carry the fairness target. · *Options:* (a) yes: a §3 or §4
  target counts like LOOP_V2, written "need: VISION_V2 §4 only" and listed in `docs/adr/README.md` (the reading these
  drafts use until the ruling); (b) no: each is traced to a §6 item its own reasoning supports, or dropped. ·
  *Decider:* the Advisor, at the stop. · *What decides it:* the Advisor's ruling. · *Research ids:* R2-XU-OQ18
  (r2-netcode.md, Open questions, lines 3260–3269).
- **OQ-0001-15. Is the local player drawn from the blend of the two newest blocks, one tick behind its prediction?**
  The page draws every entity between the two newest blocks (R1-TICK-REC5, r1-simulation-core.md line 2099), so the
  local player shows one tick behind its newest predicted state: 33.3 ms at 30 Hz against 16.7 ms at 60 Hz, about
  +25 ms from input to screen in all against 60 Hz (trade-off 2). · *Why it matters:* LOOP_V2 §7's "the shot feels
  instant" and the gun feel. · *Options:* (a) keep the blend for the local player too, and measure the absolute delay
  from input to screen; (b) draw the local player from the newest predicted tick, moved forward by the frame's
  fraction, while remote entities keep the blend (not researched; it risks small jitter); (c) decide after the proof
  test's numbers and Mustafa's feel check at P0. · *Recommendation:* (c), with (a)'s measurement in the proof test
  from the start (the engine review's). · *Decider:* Mustafa, by feel, with netcode-architect. · *What decides it:*
  the proof test's absolute input-to-screen p50 and p99 at P0 on ML and RD (reported), then his check. · *Research
  ids:* none carried (R1-TICK-REC5 is ADR 0004's; option (b) is not researched).
- **OQ-0001-16. How does each network profile split its latency and jitter over the two directions?** Answered by the
  Advisor (2026-11-03): "Latency and jitter split half each way; loss as P2 defines it." So (a) is decided, and each
  direction loses packets at the profile's loss rate, independently: at P2, 2 % each way, as PM-0001-3 measures it, so
  about 4 % of round trips lose a packet (the advisor's reading, 2026-11-03). Part 13 gives
  the round trip only ("the injected latency is round-trip time": r2-netcode.md, lines 1987–1988) and proposes half
  the latency and a uniform ± half the jitter each way. · *Why it matters:* several marks pass or fail on the split:
  at P2 a snapshot is late if it arrives more than two intervals (66.7 ms) after sending, and with ±20 ms on the
  downlink (20 − 16.7) ÷ 40 = 8.3 % of snapshots are late against a 3 % mark, with ±10 ms none are, and with the
  whole round trip on the downlink every one is (the netcode review's arithmetic, 2026-11-02). · *Options:* (a) half
  each way, uniform (proposed: the round trip keeps the profile's mean and range); (b) the whole profile on each
  direction (stricter: P2 becomes a 200 ms round trip, P4's latency); (c) left to the simulator's builder and
  recorded. · *Recommendation:* (a). · *Decider:* the Advisor. · *What decides it:* the Advisor's reading, before the
  proof test starts. · *Research ids:* none carried (it refines part 13's answer to R2-XU-OQ12).
- **OQ-0001-17. Does a host's kick bar that player from the room for the rest of the match?** Today a kicked player
  who knows the room code can fetch a fresh token and rejoin (part 11). · *Why it matters:* a kick that does not hold
  leaves a host no way to keep a private room orderly but the lock. · *Options:* (a) yes: the room keeps the kicked
  player ids for its life (a guest who makes a new identity is held back by the per-address guest limit, keyed as in
  part 10); (b) no: a kick is only a disconnect, and the host uses the lock. · *Recommendation:* (a) (the security
  review's). · *Decider:* Mustafa (what a host may do, with R2-ROOM-OQ5). · *What decides it:* his call. · *Research
  ids:* none carried.
- **OQ-0001-18. When a room's simulation panics mid-match, does the match end (ROOM-CRASH)?** Answered by the Advisor
  (2026-11-03): "end the match, as proposed, and keep the crash and match records." So (a) is decided: the match ends,
  and the crash report and the match record are written and kept under ADR 0006 part 11's proposed retention, with no
  new period, the record marked crashed as part 11 and PM-0001-59 word it (the advisor's reading, 2026-11-03). The
  options below stay as the record of what was weighed. Part 11's proposal: the
  match ends, the crash is reported, clients get `RoomEnded` with a crash reason, and the process exits non-zero. ·
  *Why it matters:* it sets what players see when the server's sim fails, and what the supervisor and the match record
  handle. · *Options:* (a) the match ends (proposed): no VISION_V2 §6 item asks for resuming, and a tick that stopped
  halfway leaves state that cannot be trusted; (b) the room restores its last snapshot and continues (not
  researched; a generic feature no §6 item needs, which the trace rule keeps out). · *Recommendation:* (a) (the Rust
  review's). · *Decider:* the Advisor. · *What decides it:* the Advisor's ruling. · *Research ids:* none carried
  (R2-ROOM-REC2 mark 4: a room process that dies ends only its own match).
- **OQ-0001-19. How does the client reconnect fast over the WebSocket fallback, and with which credential (WS-RECONNECT,
  RESUME-CRED)?** Mustafa (2026-11-07): "The reconnect becomes a requirement for the real client, built and measured
  before the first online playtest, with today's model as its target (buffer + reconnect: 99 % within about 1.05 s)."
  and "RESUME-CRED: deferred with the reconnect." After B1 over WebSocket, TCP's backed-off retransmissions leave 1 % of
  client-bursts more than 2.16 s after the link comes back without a fresh delta, even with part 10's send budget; a
  fresh connection opened once the client has heard nothing for a short while, one attempt at a time, its session
  resumed on the newest `Join`, brings that to about 1.05 s after the link comes back by the proof test's model (a 1 s
  outage at P2 over 600,000 burst phases, a Linux client; the budget alone: p50 0.65 s, p99 2.16 s, max 11.4 s; the
  budget and the reconnect: p50 0.65 s, p99 1.05 s, p99.9 1.86 s, max 4.2 s; model `linux-6.8-tcp v3`, the netcode proof
  test's rows printed at commit 1e020a7 and unchanged at bf9d248). · *Why it matters:* how long a WebSocket player stays
  frozen after a short outage; the proof test measures the send budget alone (PM-0001-18). · *Options:* the trigger, the
  attempts, the takeover and when an attempt is abandoned (a policy more robust across outage lengths measured a p99 of
  about 1.13 s at the 1 s outage in a smaller run; whether that meets "about 1.05 s" is Mustafa's call in that work);
  for the credential, a fresh lobby token per attempt (part 11 today) or spare single-use lobby tokens held in memory
  only, short-lived and bound to the session (Mustafa's earlier answer, 2026-11-06, now deferred), Q22 having weighed a
  room-issued resume secret (option B) and chosen fresh tokens (option A); each weighed in [the reconnect
  record](../design/ws-reconnect.md), with what the reconnect changes in part 11 (the newest connection wins) and part
  10 (the per-address connection cap). · *Recommendation:* none yet (that work's). · *Decider:* Mustafa (the credential,
  and the target if the chosen policy misses it), netcode-architect with security-auditor (the design), the Advisor
  confirming. · *What decides it:* the reconnect built in the real client (migration step 5, slice 3) and measured
  before the first online playtest against the target, with the loss applied below TCP so handshakes are lost too, on
  each browser engine and on Windows' TCP (its first SYN retry after 1 s). The trace is part 10's fallback: VISION_V2
  §6.1; §4 (four browsers). · *Research ids:* R2-ROOM-REC4 (the rejoin it speeds up); Q22.

## What a spike must prove
The spike is the netcode proof test (GLOSSARY §8; brief §2), in the Advisor's words:

> - **The netcode proof test.** A throwaway spike that proves the online path:
>   - the Rust simulation runs natively as a server, and as Wasm in the client;
>   - they connect over WebTransport, with the WebSocket fallback;
>   - 48 simulated clients run at a 30 Hz tick, with tick time, bandwidth per client and memory all within the budgets that
>     ADR 0001 sets;
>   - one human client at 100 ms of simulated latency sees prediction, reconciliation and lag-compensated hits that look
>     correct.

It runs before the foundation (SLICE-ORDER condition 3), throwaway, in `spikes/` (SPIKE-SCOPE (a)), now that Mustafa has
signed the drafts off as the basis for the spikes (2026-11-03, SPIKE-ORDER (b)), as the first of wave 1's heavy spikes,
which run one at a time. Its sim is a throwaway one with movement, hitscan and bots as protocol
clients, native and Wasm. It takes in the research spikes named in part 14. What it must prove, by decision part, with
candidate marks from the research (all proposed there; restated at 30 Hz and against part 13's profiles):

1. **The online path runs end to end on four browsers (parts 1 and 10).**
   - Each WebTransport candidate crate: Chrome, Edge, Firefox and Safari each succeed in at least 99 of 100 connection
     attempts on a clean local network, the negotiated draft recorded (R2-TRN-REC1 mark 1); switching crates changes no
     code outside the transport module (mark 3); the lockfile meets the version floors (mark 5).
   - With UDP blocked, each browser reaches a playing WebSocket session within 3 s (R2-TRN-REC3 mark 1); one recorded
     input replay drives both transports to identical server state hashes on every tick (mark 2; a run counts only if
     every command ran at the tick stamped on it and the server's late-command counter reads 0, whatever OQ-0001-6
     picks for play: a late command makes the run invalid, not failed, and the input buffer is set deep enough for P0
     on both transports); over WebSocket, the
     p99 extra snapshot delay is reported and at most 250 ms at P2 (restated from "100 ms RTT and 1 % loss"), and the
     server never holds more than one unsent snapshot per client (mark 3).
   - One client build runs unchanged on the four browsers over both backends; app-level RTT agrees with quinn's `rtt()`
     within ±5 ms at P2; the sim crate depends on no transport crate (`cargo tree`); 10 million random and mutated
     inputs per message type give 0 panics and 0 allocations above the size limits (R2-TRN-REC4 marks 1–4).
   - `maxDatagramSize` recorded at session start and every 10 s on the four browsers, at least 1,000 B on loopback and on
     a real EU path, otherwise the cap drops to the smallest value measured; lost-or-late snapshots at most the injected
     loss plus 1 percentage point at P2; 0 of 10,000 one-shot actions lost at P3; a 1 MB bulk transfer adds at most 5 ms
     to the control stream's p99 (R2-TRN-REC2 marks 1–4).
   - Development certificates (ADR 0006's): all four browsers connect with a pinned self-signed certificate in 20 of 20
     attempts, and reject one valid for 15 days (R2-TRN-REC5 marks 1 and 3), the "private hash-pinned certificate for
     WebTransport" Mustafa set (SPIKE-MACHINES, 2026-11-03); the WebSocket leg first needs a browser-trusted certificate
     on the domain, registered (Mustafa, 2026-11-03; his earlier words: "for the WebSocket leg, a domain I register"),
     OQ-0006-5's development case (i), issued by a method the proof test's plan sets with security-auditor (the
     advisor's reading, 2026-11-03; ADR 0006's PM-0006-15).
2. **48 simulated clients stay within the budgets (parts 2, 3, 6, 11, 14).** The "Budgets for the netcode proof test"
   table above, plus: every decoded snapshot rebuilds the server's quantised state for that client by hash under P0,
   P2, P3 and B1, deltas again within 500 ms after B1 on WebTransport and within PM-0001-18's three checks on the
   WebSocket fallback (Mustafa, 2026-11-07), no datagram above the payload cap (R2-SYNC-REC1 marks 1–4); the
   server's sync cost growing no faster than linearly in players × visible entities at 24, 36 and 48 (R2-SYNC-REC9
   mark 2); a client joining mid-match has a complete world within 300 ms at P2 (R2-BUD-REC3, the one join mark,
   R2-XU-OQ6); at least 99.9 % of commands reach the server before their tick at P3, 0 lost and 0 doubled of 10,000
   presses, every forged command rejected and counted, a lag-switch client held to the catch-up cap (R2-SYNC-REC2 marks
   1–4); missing inputs at most 0.1 % of player-ticks at P3 (R2-BUD-REC1); a never-acknowledging client capped and
   resynced or dropped (R2-BUD-REC2); with the link throttled to 128 kbps for 10 s, at most 2 missing snapshots per
   second, the own state never deprioritised, the full rate back within 2 s (R2-BUD-REC5); with a bottleneck at 50 % of
   the snapshot rate, the newest snapshot never older than 3 intervals and memory per session flat, server tick p99
   within 5 % of a clean run, NewReno against Cubic recorded (R2-TRN-REC6 marks 1–3); a flood (1,000 sessions that never
   join, 10 clients sending oversize datagrams and opening streams) leaves server tick p99 within 10 % of a clean run
   and memory under the ceiling, and a wrong origin gets 403 on all four browsers (R2-TRN-REC1 mark 4); a panic in one
   connection's handler closes only that connection (R2-ROOM-REC2 mark 6). For rooms per VM: 8 rooms as 8 processes on
   one reference server, each room's p99 within 10 % of one room, and a killed room leaves the others unchanged
   (R2-ROOM-REC2 marks 2 and 4, on the CCX23 (ADR 0006)).
3. **The 60 Hz margin (part 2):** in one run with part 2's setup, p99 server tick time at most 6.25 ms at a 60 Hz tick,
   both shares within 4.17 ms, and R1-TICK-REC2 P1–P3 at 60 Hz, with the rooms per VM at 60 Hz counted and the goal
   budget checked at that count (PM-0001-63; Mustafa's addition, OQ-0001-1). In wave 1 this run is an early signal only,
   on the netcode proof test's kept server and harness, in its own VM session after the sim core spike
   (SPIKE-ORDER (b)), with the sim core spike's sim and ADR 0004's S1 stand-ins (OQ-0001-2 (a), the Advisor,
   2026-11-03): it reports separately and decides nothing, and the proof test closes at 30 Hz without it (the advisor's
   reading, 2026-11-03). Slice 6 runs it again with the real sim and decides the tick rate (migration step 8); a failure
   there keeps 30 Hz.
4. **The human client at P2 sees prediction, reconciliation and lag-compensated hits that look correct (parts 4, 7,
   8).** Mustafa judges "look correct" in Brave (test-engineer writes his checklist); the measurable marks beside it:
   - corrections: 0 larger than 1 mm whenever every command arrived in time, P0 to P4; in a brawl of 48 at P3,
     corrections larger than 5 cm in fewer than 1 % of snapshots and never more than 5 cm in one frame below the snap
     threshold; input-to-screen latency for own movement and muzzle flash the same at P0 and P4 within one tick
     (R2-SYNC-REC3 marks 1–3); the 6-tick replay within 1 ms p99 (R1-TICK-REC2 P3);
   - interpolation: extrapolation in fewer than 1 % of rendered frames at P2 and 3 % at P3, never beyond one interval
     under B1, the adaptive delay settled within 5 s of a profile change, 0 visible slides in 1,000 scripted respawns
     (R2-SYNC-REC4 marks 1–4, the one mark R2-XU-OQ3 asks for); clock offset error at most 5 ms after 2 s of samples,
     against the simulator's true clock (R2-BUD-REC4);
   - hits: shots whose ray hits the target in the shooter's view register on the server in at least 99 % of cases up to
     P2 and 95 % at P3, false hits below 0.5 %, against a strafing, sprinting target at 9 m/s (R2-SYNC-REC5 mark 1); no
     shot rewound beyond the cap, the cap set by OQ-0001-5's rule from the measured honest rewind at P2 (mark 6; the
     rule is Mustafa's, 2026-11-03); a cheat client at
     the edge of the tolerance gains no more rewind than the tolerance (mark 5); history at most 1 MB and a rewound shot
     at most 20 µs p99 (marks 3 and 4); server hit points within 5 cm of the client-picked point in at least 99.9 % of
     shots at the ground, 2.5 m and 4 m, P0 to P3, and the aim at most 80 bits per command (R2-SYNC-REC8 marks 1–2);
   - feedback: no damage number or kill on another soldier shown before the server's confirmation (R1-ABL-REC4).
5. **What the proof test decides:** the WebTransport crate (R2-TRN-OQ5), and whether each candidate runs on a custom
   quinn endpoint so the network simulator's second layer sits under it (R5-TEST-OQ2); the datagram cap from the measured
   `maxDatagramSize` (R2-BUD-OQ3 = R2-TRN-OQ3, R2-XU-OQ5); whether any projectile kind needs E3b's per-snapshot
   updates (0 desyncs of client-side flight over 1,000 throws, R2-BUD-REC2; a desync is first a defect of the
   trajectory function, PM-0004-73; only if projectiles are in the load); the process model (R2-ROOM-OQ1); the
   encoding cost per client (R2-BUD-OQ9); the controllers' behaviour under 2–5 % loss, server and browser side
   (R2-BUD-OQ10, R2-TRN-OQ8); each browser's negotiated draft and its behaviour with UDP blocked (R2-TRN-OQ1,
   R2-TRN-OQ2); the honest rewind, by measuring how far behind the server's present the client's view is when its
   command runs, with each shot's RTT, delay, buffer wait and blend (R2-XU-OQ2), and from it the rewind cap by
   OQ-0001-5's rule (Mustafa, 2026-11-03): the honest rewind's p99 at P2, rounded up to a whole number of ticks, the
   run's largest rewind reported beside it (the advisor's reading, 2026-11-03); the
   real record and command sizes, whole and delta-coded (R2-XU-OQ15, R2-XU-OQ4); linear against Hermite
   (R2-SYNC-OQ12); command timing (OQ-0001-6); whether shots need sub-tick stamps (OQ-0001-7). Reported, not judged:
   the egress per 48-player match-hour and the spike's own bill (R6-COST-REC1, ADR 0006), and the absolute delay from
   input to screen at P0, p50 and p99 on ML and RD (OQ-0001-15).

**LG's clients on Arm: where a client's result is judged.** LG's headless bot clients (the key below names LG, RS and
L1) run on Hetzner CAX21s, Arm64 VMs ("a CAX21 for the 48 simulated players", "so their build targets aarch64":
Mustafa, 2026-11-03), while RS is x86-64. No pass mark's verdict rests on native aarch64 agreeing with x86-64 or Wasm.
That agreement is unproven: ADR 0004's PM-0004-73 checks the trajectory function on CI's native x86-64 build and on
Wasm only, and its PM-0004-26 adds native AArch64 only before ADR 0006 may pick Arm hosts; ADR 0004 part 7's float
rules are not enough on their own. So every row that compares a result an LG client computes with the server's
(PM-0001-17, -19, -48 and -54) names one of two ways: (i) its verdict comes from L1, an x86-64 client or a browser
(Wasm), with LG's clients as load only; or (ii) a mismatch seen on LG counts only if the same inputs, replayed on L1 on
x86-64, show it too. A mismatch that shows only on aarch64 is reported as a cross-architecture finding and decides
nothing. The rule holds whatever LG turns out to be, and it adds no row (the advisor's reading, 2026-11-03).

### Pass marks
Written by test-engineer (plan step 4). One row per mark, in the order of "What a spike must prove": three
preconditions (PM-0001-1 to PM-0001-3); the 48 simulated clients within the budgets at the 30 Hz baseline (PM-0001-4
to PM-0001-27, with PM-0001-57 and PM-0001-58 after PM-0001-17 and PM-0001-59 after PM-0001-26); the online path on four browsers (PM-0001-28 to PM-0001-38); the
60 Hz margin and the goal budget at 60 Hz (PM-0001-39, PM-0001-40, PM-0001-63);
the human client at P2 (PM-0001-41 to PM-0001-53, with PM-0001-60 after PM-0001-42, PM-0001-61 after PM-0001-46 and
PM-0001-62 after PM-0001-52; Mustafa's checklist inside PM-0001-53); what the proof test decides
and records (PM-0001-54 to PM-0001-56). Every number is a research mark (cited), arithmetic on research numbers
(shown), a settled input, or marked proposed with its reason. Line numbers are r2-netcode.md's at 9e7db28 unless
another file is named; "the draft" is this record.

**How to read the table**
- **Machines.** **RS**, the reference server: a Hetzner Cloud CCX23 (4 dedicated vCPU, 16 GB, x86-64 AMD) in Falkenstein
  (`fsn1`), "a CCX23 for the game server" (Mustafa, 2026-11-03; ADR 0006's RS key quotes his words), the machine every
  server row runs on (r6-infrastructure.md, R6-HOST-REC2, lines 645–650;
  [the reference server](../research/GLOSSARY.md#the-reference-server)); every server time mark is the work's elapsed
  time on one vCPU of it with no other room on that vCPU
  ([the measuring unit](../research/GLOSSARY.md#the-measuring-unit-one-vcpu)): the room's tick thread is pinned alone to
  one vCPU and the transport runtime runs on the other three (proposed placement, so the measured vCPU holds only the
  tick), in every server time mark but the rooms-per-VM rows PM-0001-27 and PM-0001-63, which run unpinned as ADR 0006's
  PM-0006-13 sets it (eight tick threads cannot each be alone on one of four vCPUs). No shared host is measured beside
  RS: the CX33 cannot be ordered in Falkenstein (Mustafa, 2026-11-03). **LG**, the load generator: "a CAX21 for the 48
  simulated players" (Mustafa, 2026-11-03), Arm64, "so their build targets aarch64" (Mustafa, 2026-11-03, his console
  check), created in `fsn1` on the run day, running the headless bot clients, which speak the real protocol
  (r5-toolchain-quality.md, R5-TEST-REC5, lines 1475–1480), never on RS; each CAX21 stays under 80 % of its CPU, as a
  5-minute calibration run at the session's load shows first (ADR 0006's LG key). A run whose bots one CAX21 cannot
  carry under 80 % adds as many CAX21s as its 5-minute calibration shows are needed, inside the cost cap Mustafa OKs for
  that run (LG-COUNT, the option he chose, 2026-11-03); their count goes into the run plan, which names the CAX21 that
  carries MV (ADR 0006's metrics role), and their hours into the spike's bill (ADR 0006's spike item 2 and its LG key,
  PM-0006-18); on LG's addresses, the day's (the VMs are new at every run: ADR 0006's key), the per-address connection
  cap (part 10) is raised to the run's session count and recorded, except in PM-0001-25's run with the cap on (proposed:
  clients on RS would take CPU from the measured work; one 4-vCPU VM may not carry 384 encrypted sessions, and the cap
  would refuse most sessions from one address: the infra review of 2026-11-02, findings 9 and 10). LG's clients are
  native aarch64 builds, so no mark's verdict rests on them agreeing with x86-64 or Wasm: in the rows whose client side
  does float work (PM-0001-17, -19, -48 and -54), a mismatch seen on LG counts only once the same inputs, replayed on
  x86-64 (L1 on CI's x86-64 runner), mismatch too, and one that shows only on aarch64 is reported as a
  cross-architecture finding and decides nothing (the advisor's reading, 2026-11-03). **ML, RD, MAC** as ADR 0003's pass
  marks name them (r3-rendering.md, R3-BUDGET-REC1, lines
  1096–1102): ML, the minimum laptop, runs Chrome, Edge and Firefox on Windows 11; RD, the recommended desktop,
  Chrome; MAC runs Safari, the fourth target browser (VISION_V2 §4). Their models are OQ-0003-1, answered in part by
  Mustafa (2026-11-03): "minimum: a typical student laptop with integrated graphics; recommended: a desktop with a
  mid-range card (RTX 3060/4060 class); Mac: a MacBook Air, M1 or newer, for Safari. All borrowed." (REF-MACHINES).
  Still open: the actual machines, named by Mustafa before the look proof test. The stand-in for ML (REF-MACHINES,
  Mustafa, 2026-11-03): "Until then, my laptop's integrated graphics (Brave set to "Power saving") stands in for the
  minimum, for rough checks only." A rough check is reported, never judged against a pass mark. MP stays what he
  judges, never a measured result, and nothing stands in for RD, nor for MAC beyond the macOS runner below
  (the advisor's reading, 2026-11-03). For the netcode proof test's Safari rows, Mustafa put one step first
  (MACHINES-TIMING, 2026-11-03): its plan checks "whether GitHub's macOS runners (real Safari, free while the
  repository is public) have a Safari new enough for WebTransport and can reach the test servers"; if they can, "that
  is the Safari check" (if not, "I borrow the Mac before the netcode proof test") (overtaken by Mustafa's answer of
  2026-11-06, SPIKE_PLAN's Machines: no Mac is available, and the Safari rows wait for one), and a runner stands as MAC
  once the
  run's results record (i) the runner image's Safari version on the day, at least 26.4 (R2-TRN-F7), (ii) real Safari
  driven through safaridriver, not a WebKit build, and (iii) from the runner, one WebTransport session to RS that
  opens and carries datagrams and one WebSocket session on the domain, and then only in yes-or-no and count rows
  (PM-0001-28's four-browser path and library pick, its server then RS, since a runner sits on no local network of
  ours; PM-0001-14; PM-0001-25's Origin; ADR 0006's PM-0006-15), while a row whose limit is a time and ADR 0003's
  look proof test stay on the borrowed Mac and the runner's workflow is the proof test's plan's, reviewed by
  security-auditor and infra-engineer (the advisor's reading, 2026-11-03). Mustafa
  on the proof test (REF-MACHINES, 2026-11-03): "the netcode proof test doesn't measure client frames". It reads: no
  client frame-time budget is judged in the proof test; PM-0001-43 times input-to-screen latency through presented
  frames on ML and RD, and like every row on ML, RD or MAC it is judged only on a named machine
  (the advisor's reading, 2026-11-03). **MP**, Mustafa's PC in Brave on Windows, the proof test's test PC
  (SPIKE-MACHINES, Mustafa, 2026-11-03: "Test PC: my own, in Brave"): only what he judges, and the transport Brave
  uses; never a measured result. **L1**: the link simulator on simulated time, any
  machine or CI: logic marks only (counts, shares, hashes), never a time mark. Browser versions: the stable releases on
  the day of the run, recorded (R2-TRN-REC1 mark 1 names Chrome 156, Edge 156, Firefox 158 and Safari 27 on macOS,
  line 2586).
- **Scenes.** **SS**, the proof test's load: [the stress scene](../research/GLOSSARY.md#the-stress-scene) at N = 48
  (three teams of 16 in one combat cluster in the centre field; 15 big vehicles, 4 of them very large units; 300 live
  projectiles; up to 8 active effects per soldier) with a snapshot-receiving client on every soldier, on one DM_Tri-sized
  greybox that holds enterable buildings with areas and portals (part 9 (b)); PM-0001-2 checks the counts on every
  run. **ES**, R2's estimate scene, where PM-0001-12 judges the downstream mean and p99 (R2-BUD-REC2 set them on it,
  lines 2339–2341, and GLOSSARY lines 415–416 keep it apart from the stress scene): 48 soldiers and 15 big vehicles,
  every client's relevant set holding all 47 other soldiers and all 15 vehicles on at least 99 % of its snapshots
  (the estimate assumes every entity in view, lines 1765–1766; the share is PM-0001-2's, proposed), 1.5 shots per
  player per second (72 a second), 10 reliable gameplay events a second, 32 live projectiles at 0.44 spawns per player
  per second (worked bandwidth estimate, lines 1754–1779; rates from lines 1759–1761), with a snapshot-receiving client
  on every soldier; PM-0001-2's counter script checks these counts on every ES run (the rates within ±5 %, proposed). **CO**,
  a scripted course with no other players (R2-SYNC-REC3 mark 1). **TC**, the target course: a scripted target soldier
  sprinting at 9 m/s and changing direction at random, and static targets on the ground, at 2.5 m and at 4 m
  (R2-SYNC-REC5 mark 1, R2-SYNC-REC8 mark 1).
- **The sim in the run.** The proof test's throwaway sim has movement, hitscan and bots as protocol clients (the draft,
  "What a spike must prove", lines 927–928). For the 60 Hz runs the sim is the sim core spike's sim with ADR 0004's S1
  stand-ins in wave 1's early signal, and the real sim at slice 6, where the final 60 Hz call is measured (migration
  step 8; OQ-0001-2, answered by the Advisor (2026-11-03): "(a), as an early signal only. The final 60 Hz call is
  measured again with the real sim at slice 6."), recorded with each run. A 30 Hz row run on a stand-in sim proves the
  server-only share for that load; its sim step time is recorded beside it, and if that is lower than the sim core
  spike's measured sim step time for the stress scene, PM-0001-4's pass is marked "stand-in" until the budgets run again
  with the real sim at slice 6 (migration step 8) (proposed: a lighter sim makes the total easier than the real one).
- **Profiles** (part 13; r2-netcode.md lines 1987–1992): P0 = 0 ms, no jitter, 0 % loss; P1 = 50 ms, ±10 ms, 1 %; P2 =
  100 ms, ±20 ms, 2 %; P3 = 150 ms, ±30 ms, 5 %; P4 = 200 ms, ±40 ms, 5 %; B1 = P2 plus one 1 s burst of 100 % loss.
  Latency is the round trip, and each direction carries half the profile's latency, a uniform jitter of ± half its
  jitter and the profile's loss, drawn on its own, so the round trip keeps the profile's mean and range, and at P2
  about 4 % of round trips lose a packet (1 − 0.98 × 0.98 = 3.96 %, arithmetic) (part 13; OQ-0001-16, answered by the
  Advisor (2026-11-03): "Latency and jitter split half each way; loss as P2 defines it"; loss on each direction on its
  own is the advisor's reading, 2026-11-03; the half split of latency is R5-TEST-REC4's, r5-toolchain-quality.md lines
  1455–1456, and the jitter's uniform shape is part 13's proposal): at P2, 50 ± 10 ms each way. A packet's expected
  arrival is its send time plus that one-way delay, and every lateness in these marks is counted from it. L1 runs the headless clients; L2 is the impairment layer under quinn's socket (and a
  delaying TCP proxy for WebSocket) for real browsers and LG (R5-TEST-REC4, lines 1454–1461; ADR 0002's simulator). For
  the proof test, the WebSocket delay is a stream wrapper inside the server's accept path, above TLS and below the
  WebSocket library (U3-Q4 (b), Mustafa, 2026-11-06), so the room sees real source addresses. Per direction it models
  Linux's TCP as Ubuntu 24.04's 6.8 kernel runs it with default settings (Mustafa, 2026-11-06: "model Linux TCP
  faithfully, so the result shows how the fallback really behaves"; the model `linux-6.8-tcp v3`, its rules read in the
  kernel's source and checked line by line in three reviews): segments of at most 1,448 B, each delayed by the profile's
  one-way delay plus jitter and lost at the profile's rate on its own, and acknowledgements, delayed and selective as
  Linux sends them, crossing the other direction with their own delay and loss. A lost segment is resent when Linux
  would resend it: by RACK (RFC 8985), once a later segment is acknowledged and a recent round trip plus a reordering
  window has passed since its send; by a tail-loss probe two smoothed round trips after the last send, plus 200 ms when
  only one segment is out (else 2 ms); or at the retransmission timeout, the smoothed round trip plus its variance, the
  variance never below 200 ms (about 300 ms at P2), doubling at each consecutive expiry, after which the sender restarts
  in slow start from the segments still in flight plus one; F-RTO, the timestamp option, the loss undos and Cubic's
  window as Linux has them. Every resend draws its own fate, and bytes are delivered in order, so a lost segment holds
  back every later byte; the stream never reorders (the reorder step below is the datagrams'). The write side holds at
  most 64 KB unsent or unacknowledged, returning Pending beyond, and gives part 10's send budget its smoothed round trip
  and those bytes, as TCP_INFO and SIOCOUTQ give them to the real server. Stalls are counted per run, by repair path,
  and every WebSocket run's header names the model; U3 checks the model against the kernel on loopback and R1 against
  RS's own kernel, its version and CONFIG_HZ recorded. The Join deadline runs from TCP accept. Bytes buffered per
  connection are capped and counted, and the message size limit applies to whole frames before buffering (the advisor's
  reading, 2026-11-06). The
  human client's "100 ms of simulated latency" is P2 (part 13; OQ-0001-3, answered by the Advisor (2026-11-03):
  "yes. '100 ms' is P2: 100 ms round trip, ±20 ms jitter, 2 % loss"). Reordering is what the simulator
  produces under the profile's jitter; each run records its measured reorder share, and a mark that names reordering
  counts only if that share is above 0 (proposed: R2 asks every spike to cover reordering, lines 1991–1992, and names
  no rate). An explicit reorder step joins the profiles (part 13, the advisor's reading, 2026-11-06).
- **Soaks.** **S30**: all 48 clients join, a 60 s warm-up starts once the last client has acknowledged its first full
  state, then 30 minutes are measured: 54,000 ticks at 30 Hz (proposed warm-up: joins and first full states are not the
  steady state). **S60**: the same at a 60 Hz tick, 108,000 measured ticks. A p99 reads the measured ticks; a max, an
  overrun count and a dropped-time count read the whole run, joins included (proposed: a real match has its join burst
  too). The run's tick counter starts 1,800 ticks (1 minute at 30 Hz) below 65,536, so every S30 crosses a 16-bit wrap
  (proposed: a second check beside PM-0001-58's deterministic wrap test, which the "Failure modes" row "A tick or
  sequence counter wraps" names; from 0, the 54,000 ticks of an S30 never reach 65,536). Portal changes are scripted at one
  per second (doors opening and closing near the fight), which puts re-flood ticks on 3.3 % of ticks at 30 Hz and 1.7 %
  at 60 Hz (1 ÷ 30, 1 ÷ 60), above the 1 % tail a p99 reads (proposed: "re-flood ticks included" names no rate). At
  60 Hz a snapshot is encoded on every second tick (part 2), and changes 60 ticks apart all land on one parity, all on
  encoding ticks or none (the perf review of 2026-11-02, finding 9), so the door script is phase-locked to the encoder
  and every re-flood tick also encodes: the tight case of part 3's restated reason, 8.28 of 8.33 ms on the planning
  check (GLOSSARY.md:62–75) (proposed: the case a 60 Hz pass must cover). Each re-flood's tick and whether it encoded
  are logged, and the share is reported.
- **Statistics.** Percentiles by nearest rank: the p99 of n values is the ⌈0.99 n⌉-th smallest (53,460th of an S30's
  54,000 ticks; 106,920th of an S60's 108,000) (proposed: one definition, so two people get the same number). A time
  mark that names no statistic is a p99, p99s are never added, and the server tick time's p99 is always measured
  directly, never summed from its parts ([time statistics](../research/GLOSSARY.md#time-statistics), lines 141–147). A
  one-off deadline (a join, a recovery after a burst, a room start) is a plain limit: every event meets it (the same
  entry). A share (hits, extrapolated frames, corrections) is a count over the run's whole sample. A bandwidth mark with
  no statistic is read as a mean, as R2-BUD-REC2's main mark is (proposed). kbps is 1,000 bits per second; MB is
  10^6 bytes (proposed: the stricter reading of the research's units).
- **Timers.** Server: the tick thread reads a monotonic clock at the start and end of the tick and of each phase, on
  every tick; the counters stay on in every run, as in production (R6-OBS-REC2, r6-infrastructure.md lines 741–742),
  so their cost is inside the measured time. The clock's resolution is not researched: the harness measures it once per
  machine (the smallest non-zero difference over 10^6 back-to-back reads) and records it, and a part whose mark is under
  1 µs is timed per tick and divided by its count (proposed: one clock read per pair would cost as much as the work).
  CPU shares come from per-thread CPU time read every second (Linux `/proc`). Client: `performance.now()` in the page
  and in the Worker; a mark of 1 ms or less runs with [the isolation flag](../research/GLOSSARY.md#preview-isolation-and-the-isolation-flag)
  on, whose timers have 5 µs resolution instead of 100 µs (r3-rendering.md, R3-MEASURE-F7, lines 641–646), and
  `crossOriginIsolated` is read inside the Worker and recorded (that a Worker of an isolated page is isolated too is
  not researched). L2 times on the client use its server-clock estimate, whose error bound (PM-0001-47) is stated
  beside them. Frames on ML and RD are presented frames (vsync on, a 60 Hz display, refresh rate recorded): no mark here
  is a frame-time budget, and the one frame-based tolerance (PM-0001-43, one tick = 33.33 ms) is two refresh periods, so
  the frame step cannot hide it.
- **Runs and validity (V-S).** A timed server mark runs 3 times and every run must meet it (R1-TICK-REC2 P1's "3 runs",
  r1-simulation-core.md line 2047; proposed for every timed server mark). A run is valid when: the tick thread was alone
  on its vCPU (PM-0001-1); the vCPU's steal time stayed at or under 1 % of the run (proposed: a VM's neighbours show as
  steal; not researched); LG's clients sent their 30 inputs per second each within 1 %, and each LG VM's CPU use stayed
  under 80 % in every second (ADR 0006's LG key) (proposed: a starved load generator lightens the load). The first two
  clauses and the 30-inputs count hold for single-room marks only: the rooms-per-VM rows PM-0001-27 and PM-0001-63
  run under ADR 0006's PM-0006-13 rules instead (no pinning, its bracket B and LG's 80 % rule, 3 sessions at 3 times
  of day, steal recorded per second and reported, never a validity condition), since eight tick threads cannot each be
  alone on four vCPUs (the 3 times of day: r6-infrastructure.md, R6-HOST-REC2's mark, lines 668–669). A mark
  compared with "a clean run" uses the median of 3 clean runs whose p99s lie within
  2.5 % of their median (proposed: half the tightest tolerance compared against, R2-TRN-REC6 mark 2's 5 %, so the
  comparison can tell a change from noise). An invalid run is neither a pass nor a fail: its cause is found and written
  down before it is measured again.
- **Bites.** Each automated mark names a planted defect that must make it fail on the spike's own build, in a 5-minute
  run (proposed length), before its pass counts: "a check without a failing case can't be shown to work"
  (r5-toolchain-quality.md, R5-GATE-REC3 and its reason, lines 1706–1728). The planted defects are proposed. **Rule B-S**, for a server
  time mark: a per-tick busy-wait inside the phase under test, sized to the mark minus the measured p99 plus 10 % of the
  mark, must fail it. **Rule B-N**, for a bandwidth mark: padding per snapshot (or per input datagram) sized to the
  measured margin plus 10 % of the mark must fail it. Memory and queue marks bite over a full S30 (the advisor's
  reading, 2026-11-06).
- **No retries.** A failing run is never re-run until green: its data, seed, build commit, machine, browser and profile
  are kept and its cause is found (R5-TEST-REC6, r5-toolchain-quality.md lines 1490–1505).

| mark | what it proves (decision part) | number and statistic | hardware | method and tool | runs and noise | basis |
|---|---|---|---|---|---|---|
| **Preconditions** | | | | | | |
| PM-0001-1 | The rig is named and the measuring unit holds (part 14; a precondition of every server mark) | RS and LG named with plan, CPU model, vCPU count, memory, location, kernel and the day's address (the VMs are created fresh on the run day: ADR 0006's key); ML, RD and MAC as ADR 0003 names them; the tick thread's CPU affinity is one vCPU that no other thread of any process uses, in every run but those of PM-0001-27 and PM-0001-63, whose unpinned rooms record each process's affinity instead (ADR 0006's PM-0006-13); steal time recorded per second; the number of threads on each core that `lscpu` reports and the map of which vCPUs are SMT siblings, with the tick thread's sibling kept free of the transport runtime where a core carries 2 threads (as ADR 0006's PM-0006-11 records it; proposed) | RS, LG, ML, RD, MAC | a results-log header per machine, written before the first run; the tick thread's affinity and the other threads' affinities read from the operating system at the start and end of every run | checked before the first run and in every run's log. Bites: a single-room run with a second room's tick thread on the same vCPU is flagged invalid (the rooms-per-VM rows PM-0001-27 and PM-0001-63 are exempt: they run unpinned under PM-0006-13's rules) | GLOSSARY, the reference server (lines 225–243) and the measuring unit (lines 244–264); r6 R6-HOST-REC2 (lines 645–650); r3 R3-BUDGET-REC1 (lines 1096–1102) |
| PM-0001-2 | The load is the stress scene (parts 3, 14; the setup of the 60 Hz margin) | on every measured tick: 48 soldiers in three teams of 16, each with a connected snapshot-receiving client; 15 big vehicles, 4 of them very large units of at least 20 parts; 300 live projectiles; up to 8 active effects per soldier where the sim has effects; hitscan fire at 700 shots per second (run mean within ±5 %, proposed); portal changes at 1 per second (at 60 Hz on encoding ticks: the key's "Soaks"); for the downstream rows, every client's relevant set holds all 47 other soldiers on at least 99 % of its snapshots ("everyone in view"; proposed share) | RS (counters); LG | the server's own per-tick counters written to the results log and checked by script. A sim that lacks vehicles, projectiles or effects adds stand-in entities that are replicated, hit-tested and filtered by interest at the same counts, their change and spawn rates recorded (proposed: the server-only share must carry the stress scene's load, or its marks cannot fail where the real sim's would); the sim step share's missing parts are stood in as OQ-0001-2 (a) stands them in (ADR 0004's S1: 384 effect rows with the effect step's 1 ms ceiling burned per tick, and the remainder topped up to 2.80 ms at 30 Hz and 0.30 ms at 60 Hz), each stand-in named in the run's record. ES's counts and rates (the key) are checked the same way on every ES run | every run of PM-0001-4 to PM-0001-27, PM-0001-39 and PM-0001-63. Bites: a load script that stops firing after 10 minutes fails the 700 shots per second | GLOSSARY §3, the stress scene (lines 397–437); R2-BUD-REC6 (line 2412, "a snapshot-receiving client on every soldier"); R2-SYNC-REC5 mark 4 (lines 2186–2187) and R2-SYNC-REC9 (line 2280): 700 shots per second |
| PM-0001-3 | The network profiles are what they say (part 13) | per profile P1 to P4 and B1, on L1 and on L2, in each direction: measured loss, mean one-way delay and jitter over 1,000,000 packets per profile and direction on both layers, so PM-0001-3 and PM-0002-49 read one count (the advisor's reading, 2026-11-06), within 5 % (relative) of the profile's per-direction values (its loss, half its latency and a uniform jitter of ± half its jitter: the key's split, OQ-0001-16, answered by the Advisor, 2026-11-03), and the round trip's mean within 5 % of the profile's latency; on L1, the same seed and profile give an identical packet-fate log on two runs; P0 on L2 is the real path, its delay and jitter recorded; for MP's session, the server-measured RTT median within 100 ± 5 ms at P2, his own base RTT recorded. On L2 the count runs on a dedicated probe: a free slot port with its own `ImpairSocket`, 10,000 packets per second per direction, one-way delays stamped on RS's clock, at the start of every L2 block (the advisor's reading, 2026-11-06) | L1; L2 on RS with LG, ML and MP | the simulator's packet-fate log against the profile; on L2, the injected delay in each direction set to (the profile's RTT − the path's measured base RTT) ÷ 2 (the advisor's reading, 2026-11-06) (median of 10 s of pings at session start; proposed), each direction's delays logged at the impairment layer | once per profile and layer before any mark under that profile counts, and at the start of every L2 block (the advisor's reading, 2026-11-06). Bites: the full round trip applied each way fails the mean-delay band; loss drawn once per round trip fails the per-direction loss; a normal jitter in place of the uniform fails the jitter check; the RNG seeded from the clock fails the fate-log identity; on L2, the delay not net of the base RTT fails MP's 100 ± 5 ms (the advisor's reading, 2026-11-06) | r5 R5-TEST-REC4's mark (lines 1469–1473; ADR 0002's simulator, applied here to L2: proposed); r2 profiles (lines 1987–1992); R2-TRN-REC4 mark 2's ±5 ms (line 2694) for MP's RTT (proposed) |
| **48 simulated clients within the budgets, 30 Hz (the baseline)** | | | | | | |
| PM-0001-4 | The server tick budget holds at 30 Hz (parts 2, 3) | [server tick time](../research/GLOSSARY.md#server-tick-time) p99 at most 16.67 ms; max under 33.33 ms; 0 overruns and 0 dropped time (the loop's own counters) | one vCPU of RS | SS at P2, S30; the server tick time measured directly on the tick thread, from the start of its work to its end (sim step, commands, lag-compensation queries, interest, encoding, sends) | 3 runs, each passes; V-S; rule B-S | the draft, the budgets table ("Budgets for the netcode proof test"), row "Server tick time, 30 Hz (the baseline)"; r2 R2-BUD-REC6 (lines 2411–2416) restated at 30 Hz; GLOSSARY, the server tick budget (lines 167–188); r1 R1-TICK-REC2 P1 (lines 2044–2053); R2-ROOM-REC2 mark 1 (lines 2775–2776: its 20 minutes fall inside S30) |
| PM-0001-5 | Its two shares hold, each on its own (part 3) | sim step time p99 at most 8.33 ms; server-only work p99 at most 8.33 ms; each its own per-tick series, in the same runs as PM-0001-4; the sim step share's own parts are ADR 0004's rows | one vCPU of RS | per tick, the server-only work is command handling, the lag-compensation queries (timed inside the step), interest, encoding and the tick's sends; the sim step time is the step's elapsed time minus its lag-compensation queries (proposed: the queries run inside the step but count in the server-only share, part 3) | as PM-0001-4; rule B-S in each share | the draft, the budgets table ("Budgets for the netcode proof test"), row "Its two shares, 30 Hz"; r2 R2-BUD-REC6 (lines 2398–2401, 2413–2414), R2-SYNC-REC9 mark 1 (lines 2292–2296); GLOSSARY, the sim step share and the server-only share (lines 189–213) |
| PM-0001-6 | Snapshot encoding fits (part 6; measures R2-BUD-OQ9) | encoding p99 at most 50 µs per client per snapshot (48 × 50 µs = 2.40 ms, a planning check); reported: mean, p50, max and bytes per snapshot per client | one vCPU of RS | each client's encode timed per snapshot in PM-0001-4's runs (48 × 30 = 1,440 samples per second) | as PM-0001-4; rule B-S | r2 R2-BUD-REC6 (lines 2414–2415); GLOSSARY, the tick-budget table (lines 55–69) |
| PM-0001-7 | Lag compensation stays cheap and small (part 8) | a rewound shot against 48 candidates p99 at most 20 µs at 700 shots per second (700 ÷ 30 × 20 µs = 0.47 ms per tick, a planning check); the hit history for the stress scene's soldiers and big vehicles at most 1 MB | one vCPU of RS | each rewound-shot query timed in PM-0001-4's runs; the history's bytes read from its own capacity counters every minute | as PM-0001-4; rule B-S for the time. Bites: a history kept for the whole match (never trimmed) fails the 1 MB | r2 R2-SYNC-REC5 marks 3–4 (lines 2184–2187); the draft, part 8 (the history: "at most 1 MB for the stress scene") |
| PM-0001-8 | Interest picks under the cap, in time (part 9 (a), (d); part 6's cap) | the region query for 48 clients p99 at most 0.2 ms per tick; ranking and packing p99 at most 0.5 ms per tick; 0 snapshots over the per-client budget (256 kbps: 256,000 ÷ 8 ÷ 30 = 1,067 B per snapshot interval, counted at the UDP payload plus 28 B per datagram); the nearest 8 enemies in every snapshot; every relevant entity at least once in every 4 snapshots | one vCPU of RS | SS with its fight in the centre field (R2-INT-REC4's scene), PM-0001-4's runs; each phase timed per tick; the per-client checks from the packer's own log, by script | as PM-0001-4; rule B-S for the times. Bites: an accumulator that ranks by entity id fails "the nearest 8" | r2 R2-INT-REC1 (c) (lines 2440–2441); R2-INT-REC4 (lines 2497–2500); the draft, part 9 (d) (the per-client priority accumulator) and part 6's per-client hard cap |
| PM-0001-9 | The enclosure test fits, re-flood ticks included (part 9 (b)) | the pair test p99 at most 0.1 µs per enemy pair (768 pairs at 16v16v16: 48 × 32 ÷ 2; 0.08 ms); a re-flood after a portal change p99 at most 1 ms over the run's re-floods; the map's area count recorded | one vCPU of RS | PM-0001-4's runs with the doors scripted (one portal change per second); the pair test timed per tick and divided by that tick's pair count; each re-flood timed | as PM-0001-4; rule B-S | r2 R2-INT-REC2 (b) (lines 2463–2464); GLOSSARY, the tick-budget table (lines 55–69) |
| PM-0001-10 | The server's sync cost grows with what clients see, not faster (parts 3, 9) | mean server-only work per tick ÷ (clients × mean relevant entities per client) at N = 48 at most 1.1 × the same figure at N = 24 and at N = 36 (the tolerance proposed: the research names none; means compare cost per unit of work, where p99s would compare tails) | one vCPU of RS | SS at its scale steps N = 24 and 36 (three teams of 8 and of 12), 10 minutes each at P2, beside PM-0001-4's N = 48 runs | 3 runs per N; V-S. Bites: an encoder that walks every client's list once more per client (work growing with the square of N) | r2 R2-SYNC-REC9 mark 2 (lines 2297–2298); GLOSSARY, the stress scene's scale steps (lines 400–402) |
| PM-0001-11 | The transport runtime fits beside the tick (part 10) | the transport runtime's threads use at most 1 vCPU (p99 of 1-second windows: GLOSSARY's no-statistic rule, read per second) with 48 sessions sending 30 input datagrams per second each and receiving 30 snapshots per second; p99 send call at most 1 ms | RS (the three vCPUs outside the tick's) | PM-0001-4's runs; the runtime threads' CPU time read every second; every `send_datagram` call timed | as PM-0001-4; rule B-S on the send call | r2 R2-TRN-REC1 mark 2 (lines 2589–2594; its 60 input datagrams per second are the 60 Hz form, 30 at TICK-30: the draft, the budgets table ("Budgets for the netcode proof test"), row "Transport runtime"); GLOSSARY, transport runtime time (lines 130–140) |
| PM-0001-12 | The downstream fits per client (parts 6, 9) | in ES, the scene R2-BUD-REC2 set its mark on: mean at most 160 kbps and p99 of 1-second windows at most 256 kbps; in SS, the load the cap must hold: every 1-second window at most 256 kbps (the hard cap; proposed reading of "hard cap") and 0 datagrams above the cap rule, its mean reported beside R2's formula evaluated at the run's own counts (entities in each client's set, shots, spawns and events per second: lines 1764–1766), as ADR 0006's PM-0006-17 evaluates it for egress (SS's 700 shots a second alone add about 20.1 kbps to R2's 146.1: the draft's bandwidth estimate); both counted per client at the server's send side, UDP payload plus 28 B per datagram. Reported beside it: if LG reaches RS over IPv6, the IPv6 figure | RS (send-side counters) | ES at P2 for 10 minutes (R2-BUD-REC2's own length), 3 runs (proposed, as PM-0001-4); SS at P2, everyone in view (PM-0001-2), PM-0001-4's runs | as PM-0001-4, in each scene; rule B-N in each | r2 R2-BUD-REC2 (lines 2339–2344); the draft, the budgets table ("Budgets for the netcode proof test"), row "Downstream per client", and part 6's per-client hard cap; worked estimate (lines 1754–1779, 1784: +4.8 kbps for IPv6); GLOSSARY lines 415–416 ("R2's worked bandwidth estimate is not the stress scene"); the netcode and perf reviews of 2026-11-02 (findings 2 and 1) |
| PM-0001-13 | The upstream fits per client (part 5; measures R2-XU-OQ4) | mean at most 48 kbps per client (IPv4), counted at the UDP payload plus 28 B per datagram (the mean: proposed reading); reported: the p99 of 1-second windows, the largest input datagram, the commands per datagram (median and max; 3 to 6 at P2 by the draft's bandwidth estimate) and the real command size, whole and delta-coded (U1 against U2, part 5), with the same counts at P4, where the redundancy cap of 8 is reached | RS (receive-side counters) | P2, PM-0001-4's runs; P4 for 10 minutes for the report; every input datagram's size and command count logged per client, and each command's size whole and as sent | as PM-0001-4; rule B-N | r2 R2-BUD-REC1 (lines 2320–2325), restated against P2 (part 13); the draft, "Bandwidth estimate", the bullet "Upstream per client" |
| PM-0001-14 | No datagram is ever too big (part 6) | 0 snapshot datagrams above the cap (min(the smallest `maxDatagramSize` of PM-0001-36, 1,150 B); 1,000 B until measured) and 0 above any browser's reported maximum, server and browser side; 0 fragmented IP packets | RS; LG; ML and MAC browsers | S30 at P2: every datagram's size checked against the cap at the send side; a packet capture on RS counts fragments (proposed tool) | every S30 and every browser session. Bites: an entity group that is never split | r2 R2-SYNC-REC1 mark 3 (line 2021); R2-BUD-REC3 (lines 2345–2348, 2358–2360); the draft, part 6 (*Datagrams:* the size cap, the split by entity groups, the first full state over a reliable stream) |
| PM-0001-15 | A room's memory stays bounded and flat (parts 10, 11; decides R2-ROOM-OQ1 with PM-0001-16) | resident memory at most 64 MB at the start (all 48 clients joined) and after 20 minutes, and its peak over 1-second samples at most 64 MB (proposed: a ceiling read at two moments misses a peak between them); slope within 1 MB per 10 minutes after warm-up; every per-client queue (outbound, unacknowledged events) flat: its max over the last 10 minutes at most its max over the first 10 minutes after warm-up (proposed reading of "flat") | RS | S30 at P2; resident memory read every second; queue lengths from the server's counters | as PM-0001-4. Bites: R5-TEST-REC5's planted leak (one buffer kept per snapshot) is flagged within the run | r2 R2-ROOM-REC2 mark 3 (lines 2778–2779); R2-TRN-REC6 mark 1 (line 2742); r5 R5-TEST-REC5's mark (lines 1486–1489); the draft, the budgets table ("Budgets for the netcode proof test"), row "Memory per room" |
| PM-0001-16 | A room starts fast (part 11) | every room start, process spawn to Open, under 2 s (a plain limit) | RS | every room start in the spike, at least 20 (proposed), timed by the supervisor's stand-in | every start. Bites: a start that loads its mode file twice over a 1 s delay | r2 R2-ROOM-REC2 mark 5 (line 2780); the draft, the budgets table ("Budgets for the netcode proof test"), row "Room start-up" |
| PM-0001-17 | Every decoded snapshot is the server's state (part 6) | 100 % of decoded snapshots rebuild the server's quantised state for that tick and that client's entity set, checked by [the client-held state's hash](../research/GLOSSARY.md#state-hash); also across the 16-bit tick wrap of every S30 | L1 (48 headless clients); L2: LG's 48 clients | 10 minutes each under P0, P2, P3 and B1; the server logs each client's quantised hash per tick, the client logs its decoded hash, and each LG client also logs the bytes of every datagram and stream it receives (for the replay); compared by script | L1: 3 seeds per profile; L2: 1 run per profile; 0 mismatches in each. An L2 mismatch counts only once that client's logged bytes, decoded again from the start on x86-64 (L1's decoder on CI's x86-64 runner), miss the server's logged hash too; one that shows only on LG's aarch64 is reported as a cross-architecture finding and decides nothing (the key). Bites: a 16-bit tick in the snapshot header (fails at the wrap); a client quantiser that rounds differently from the server's | r2 R2-SYNC-REC1 mark 1 (lines 2017–2019); the draft, part 6 (the snapshot header's 32-bit server tick and its 16-bit offsets) |
| PM-0001-57 | Decoded values keep the protocol's precision (part 6; R2-BUD-REC2's precision mark as Appendix A restates it) | over every entity value a client decodes in a run, the max error against the server's value before quantising: positions at most 1 cm; yaw at most 0.01°; pitch at most one 0.18° step (the restated mark, proposed there: the 10-bit field's own resolution) | L1 (48 headless clients) | PM-0001-17's L1 runs: the server logs each sent entity's position, yaw and pitch before quantising, the client logs the values it decodes, and a script takes the max error per field (proposed: PM-0001-17's hash proves the decoded values equal the server's quantised ones, not how far quantising moved them) | as PM-0001-17's L1: 3 seeds per profile under P0, P2, P3 and B1; each meets the mark. Bites, one per field: positions quantised to 4 cm (errors up to 2 cm); yaw in 12 bits (0.088° steps); pitch in 8 bits (0.70° steps) | R2-BUD-REC2 (line 2341, "decoded positions within 1 cm and angles within 0.01°"); the 10-bit pitch (line 1748); the 16-bit yaw step, about 0.0055° (line 2263); the draft, part 6 and Appendix A |
| PM-0001-58 | Every counter survives its wrap (parts 5, 6; the failure mode "A tick or sequence counter wraps") | across every wrap: 100 % of decoded snapshots rebuild the server's quantised state by [the client-held state's hash](../research/GLOSSARY.md#state-hash) on every tick (PM-0001-17's check); 0 commands refused, lost or doubled and 0 presses lost or doubled (PM-0001-20's counts); 0 corrections larger than 1 mm (PM-0001-41's count) | L1 (48 headless clients): the proof test's harness, then the gate's network step (G11) from the foundation | a deterministic run that starts the server tick 30 ticks below a multiple of 65,536 and every 16-bit or narrower counter the protocol carries (command sequence numbers, press counters, the snapshot's tick offsets, event and acknowledgement numbers) a few steps below its own wrap (proposed: within the run's first 2 s, as the draft's test plan asks), then runs 10 s; at P0 and at P3 (so reordering crosses the wrap) | 3 seeds per profile; 0 mismatches in each. Bites, one per counter: the counter compared with a plain `<` instead of its wrap-aware comparison; the header tick narrowed to 16 bits (PM-0001-17's bite, caught here within seconds) | the draft, "Failure modes", row "A tick or sequence counter wraps", and the test plan's "Counter wraps" (proposed there: the 30 Hz soak's 54,000 ticks never reach 65,536 from 0); part 5 (sequence numbers only move forward, wrap-around handled); part 6 (the 32-bit header tick, 16-bit offsets); the test review of 2026-11-02, finding 4 |
| PM-0001-18 | A loss burst heals (part 6) | per client and burst after B1's burst: the time from the link coming back until the client decodes a delta encoded at or after that moment, so deltas queued during the burst do not count (the advisor's reading, 2026-11-06). On WebTransport, every client within 500 ms (a plain limit). On the WebSocket fallback, with part 10's send budget, three checks over the run's client-bursts: the median at most X, at most k of them over Y, none over Z (Mustafa, 2026-11-07: "WS-BAR: the three-part form now; its numbers after one practice run on the real test setup, but never looser than the model predicts for a correct build with fix 1"). The bound: the values a correct build with the send budget stays within by the proof test's model of Linux's TCP (part 13's key), computed for the run as it runs (its snapshot sizes, 48 clients sharing each burst, each client's bursts in turn), in 99 % of runs for the median, 98 % for the count over Y and 98 % for the maximum (the advisor's reading, 2026-11-07); first bound, for 480 independent single bursts with 1,050 B snapshots: half within 0.67 s, at most 5 over 2.5 s, none over 6.9 s (model `linux-6.8-tcp v3`, netcode proof test commit bf9d248). The numbers come from that bound and one practice run, with a tolerance of 10 % fixed before it (Mustafa, 2026-11-07: "If the practice run is up to 10 % slower than the model, the numbers may move by that much; beyond 10 %, investigate first and never loosen"): the practice run's slowdown is its median divided by the model's median run median for the same run (the 50th percentile over the bound's simulated runs, which also give how much a correct build's slowdown varies); up to 1.10, X, Y and Z are multiplied by it and k stays, the bound for a build that much slower; at or below 1 the bound stands, never tightened from one run (the advisor's reading, 2026-11-07); beyond 1.10, or failing the count or maximum check at the moved numbers, the cause is found before any number is set, and no number is ever looser than the bound times a slowdown measured within the tolerance, so a practice run beyond it loosens nothing (Mustafa, 2026-11-07: "If the practice run comes out worse than the model, find out why before setting the numbers"), and a practice run faster than a correct build's spread is explained too (the advisor's reading, 2026-11-07); a bound recomputed after the practice run that comes out looser than the one fixed before it counts as a changed model and goes to Mustafa with its numbers before any number is set; the tolerance may only be lowered, before the practice run, if the bound shows a send budget twice the formula's coming out within it in more than 1 % of runs (the advisor's reading, 2026-11-07). Reported on WebSocket, not judged: p99, p99.9, the unacknowledged bytes at each return, and the time until a decoded snapshot's extra delay is back under PM-0001-31's 250 ms. The client's fast reconnect over WebSocket is not measured here (OQ-0001-19) | L1 (WebTransport's shape); L2 with LG on each transport | B1 with 48 clients, 10 bursts per run (proposed), each burst's start moved by a random offset of 0 to one tick period against the room's tick (the advisor's reading, 2026-11-07); the WebSocket run through the accept path's delay wrapper (part 13's key), whose clients run Linux's TCP as the model's do | L1: 3 seeds; L2: 1 run per transport, the WebSocket one after its practice run with the same build, which is not judged; every client after every burst (480 records a run). Bites: on WebTransport, a baseline that never falls back (the advisor's reading, 2026-11-06); on WebSocket, a send budget twice the formula's (the advisor's reading, 2026-11-07) | r2 R2-SYNC-REC1 mark 2 (line 2020), WebTransport's 500 ms; the WebSocket checks, their practice run and its tolerance, Mustafa's decisions (2026-11-07); the draft, part 10 (the send budget) and "Failure modes", row "A burst of total loss (B1)" |
| PM-0001-19 | A client joining mid-match, or resyncing, has the whole world fast (parts 6, 11; the failure mode "a trap in the client's Wasm sim") | every join: a complete world (the client-held state's hash equal to the server's for that client) within 300 ms of sending `Join` at P2 (a plain limit); reported: p50, p99, max, and the time from the page's first connect call | L2: LG's clients and ML's Chrome | 100 joins into a running S30 room (proposed), including rejoins after a trap injected into the client's Worker (ADR 0004's S20 injects them; this row times them) | every join. ML's Chrome (Wasm) is judged as it stands; on an LG join, a hash mismatch counts only once the join's logged stream and datagram bytes, decoded again on x86-64 (L1's decoder on CI's x86-64 runner), miss the server's hash too, and one that shows only on LG's aarch64 is reported as a cross-architecture finding and decides nothing (the key); the 300 ms limit counts as measured. Bites: the first full state sent as datagrams instead of on its stream | r2 R2-BUD-REC3 (line 2359: 100 ms RTT and 2 % loss, restated as P2), "the one join mark" (the draft, "What a spike must prove" item 2; R2-XU-OQ6); the draft, "Failure modes", row "A trap in the client's Wasm sim" |
| PM-0001-20 | Commands arrive in time and count once (part 5) | under P3: at least 99.9 % of commands reach the server before their tick runs; missing inputs at most 0.1 % of player-ticks; 10,000 scripted presses with reordering: 0 lost and 0 doubled; recorded: the input buffer depth the server settles on per client (median and max, in ticks), since each buffered tick adds 33.3 ms to every honest rewind (part 8) and PM-0001-49 reads it | L1; L2 with LG | 48 clients, 10 minutes, under each of OQ-0001-6's two command-timing options (PM-0001-56); the server logs each command's arrival against its tick, each press counter's edges and each client's buffer depth every second | L1: 3 seeds; L2: 1 run. Bites: a redundancy cap of 1 (no repeats) fails the 99.9 % | r2 R2-SYNC-REC2 marks 1–2 (lines 2058–2059); R2-BUD-REC1 (lines 2323–2324: 5 % random loss, restated as P3) |
| PM-0001-21 | Forged commands and lag switches change nothing (parts 1, 5) | every forged command of R2-SYNC-REC2 mark 3's set as part 5 changes it (an aim point off the map stays in it; one beyond the weapon's reach leaves it, and a tick equal to or older than the last command run joins it) rejected and counted, with 0 effect beyond the command's valid part (the state hash of a run with the forged set equals that of a run with only their valid parts); an aim point beyond the weapon's reach clamped, never refused or counted (the state hash of a run with such points equals that of a run with each point moved along its ray to the reach); a client whose clock runs 1.5 times fast for 60 s runs at most the server's ticks in that time plus the lead bound of commands, and moves no further than an honest client on the same inputs plus that many ticks of movement; a lag-switch client (inputs held 200 ms under P1, then sent in one burst) moves no further in any tick than the catch-up cap allows | L1 | 1,000 forged commands per kind (proposed); 1,000 aim points beyond reach per weapon kind the sim has (hitscan, melee, throw where built; proposed); 100 lag-switch bursts (proposed); 10 fast-clock runs of 60 s (proposed), under each of OQ-0001-6's two options | 3 seeds; 0 accepted in each. Bites: each check removed in turn lets its forged kind through; the tick check relaxed to "not older than" lets the fast clock run the per-tick cap on every tick under OQ-0001-6 (a); a refusal in place of the clamp counts honest far clicks as forged | r2 R2-SYNC-REC2 marks 3–4 (lines 2060–2066), changed by part 5 (the clamp; strictly newer ticks; Appendix A's row); the draft, part 5 (the server's checks on every command); the game-design and security reviews of 2026-11-02 (findings 1 and 8) |
| PM-0001-22 | A client that never acknowledges cannot grow the server (part 6) | its event queue held at the cap; the client resynced or dropped | L1 | one non-acknowledging client among 48 for 10 minutes | 3 seeds. Bites: an unbounded event queue | r2 R2-BUD-REC2 (lines 2342–2344); the draft, part 6 (*Events:* the bounded queue of unacknowledged events) |
| PM-0001-23 | A throttled link degrades by priority (parts 6, 9, 10) | with the link throttled to 128 kbps for 10 s: at most 2 missing snapshots per second at the client; the local player's own state in 100 % of the snapshots sent; the full rate back within 2 s of the throttle's end (a plain limit) | L2 (rate limit) on RS with LG | 10 throttles per run (proposed), P2 otherwise. The drop-tail queue holds at least 4 full datagrams (about 4.1 KB) for PM-0001-23's 128 kbps limit. For PM-0001-24's bottleneck it holds the larger of 200 ms at the bottleneck rate and 4 datagrams. Both values go in the run header (the advisor's reading, 2026-11-06) | 1 run; every throttle. Bites: the own state ranked like any entity | r2 R2-BUD-REC5 (lines 2395–2397) |
| PM-0001-24 | A bottleneck never stacks stale snapshots (part 10; decides R2-BUD-OQ10 server side) | with a bottleneck at 50 % of the snapshot stream's rate: the newest snapshot the client holds never older than 3 snapshot intervals (100 ms at 30 Hz); memory per session flat over 10 minutes (PM-0001-15's rule); server tick time p99 within 5 % of a clean run; NewReno and Cubic each run at P2, the p99 snapshot age of each recorded, the lower one picked | L2 on RS with LG | 10 minutes per controller; snapshot age on the client from the server's send stamp and the clock estimate. The drop-tail queue holds at least 4 full datagrams (about 4.1 KB) for PM-0001-23's 128 kbps limit. For PM-0001-24's bottleneck it holds the larger of 200 ms at the bottleneck rate and 4 datagrams. Both values go in the run header (the advisor's reading, 2026-11-06) | 1 run per controller; V-S's clean reference. Bites: a blocking send that queues every snapshot | r2 R2-TRN-REC6 marks 1–3 (lines 2741–2744) |
| PM-0001-25 | Hostile input is contained on both transports (part 10) | a flood (1,000 sessions that never send `Join`, plus 10 clients sending oversize datagrams at full rate and opening streams) leaves server tick time p99 within 10 % of a clean run and resident memory under 64 MB; the same suite over WebSocket, plus oversized frames and messages, with the same marks; a `ws://` connection and a wrong Origin refused (403) from all four browsers; a session without `Join` 2 s after its TCP accept or its QUIC handshake's first packet closed, and 10 slow-loris clients (one byte a second into the TLS ClientHello, and over WebSocket into the upgrade headers) each closed by that deadline, the handshakes in progress held at their cap; with the per-address cap on, the first connection over the cap from one address refused, and the same from a client cycling 1,000 addresses inside one IPv6 /64 (where LG has IPv6; recorded if it has not) | RS with LG (flood); ML and MAC (Origin) | S30's room under each flood for 10 minutes (proposed), run twice: with the per-address cap raised to the run's session count on LG's addresses (the never-`Join` flood as R2-TRN-REC1 mark 4 states it), then with it on (the refusals) | 1 run per transport and cap setting; V-S's clean reference. Bites: the library's default limits restored; the `Join` deadline counted from the upgrade's end (the slow-loris stays open); per-address limits keyed by the whole IPv6 address (the /64 cycler gets through) | r2 R2-TRN-REC1 mark 4 (lines 2597–2609); R2-TRN-REC3 mark 4 (lines 2670–2671); the draft, part 10 (the deadline from the accept, the handshake cap, keys by IPv4 /32 and IPv6 /64); the security review of 2026-11-02 (findings 7 and 9) and the infra review (findings 9 and 10); ADR 0006's spike item 2 (the cap raised for LG) |
| PM-0001-26 | A panic in one connection ends only that connection (part 11) | the panicking connection closes; the room's other 47 connections stay (0 disconnects) and its tick goes on (0 overruns in the following minute, proposed) | RS with LG | a panic injected into one connection's handler, 10 times in one S30 room (proposed) | every injection. Bites: `panic = "abort"` in the build; a `std::sync::Mutex` shared by the tick and the connection handlers, held by the handler when it panics (the poisoned lock's next `lock().unwrap()` panics the tick: part 11's bounded-channels rule) | r2 R2-ROOM-REC2 mark 6 (lines 2780–2782) |
| PM-0001-59 | A panic on the tick thread ends the match and the process (part 11; OQ-0001-18, answered (a) by the Advisor, 2026-11-03) | after a panic injected into the sim step: the process exits with a non-zero code within 1 s of the panic (a plain limit; proposed in the draft's failure-mode row); every client gets `RoomEnded` with a crash reason or has its connection closed within that second (0 left open); the match record is written and marked crashed, and it and the crash report are kept (ROOM-CRASH, the Advisor, 2026-11-03: "end the match, as proposed, and keep the crash and match records"; kept under ADR 0006 part 11's retention: the advisor's reading, 2026-11-03); the supervisor's stand-in logs the exit; the report reaches the error log (ADR 0006 part 10's endpoint once it exists) | RS with LG | 10 injections (proposed), each in its own S30 room at a random tick after warm-up; the exit code and time from the supervisor's stand-in, each client's last message and close from LG's log; the match record and the crash report read back after the last injection. Each of the 10 panics is injected at a random tick within the first 5 minutes after warm-up, each in its own S30 room (the advisor's reading, 2026-11-06) | every injection. Bites: a tick thread whose panic leaves the process running (the loop without its top-level catch, under `panic = "unwind"`: the thread ends and the room holds its connections and sends nothing) | the draft, part 11 (a panic on the tick thread is fatal to the room) and "Failure modes", row "A panic on the room's tick thread" (its 1 s, proposed there); r2 R2-ROOM-F8 (lines 1459–1462: an uncaught panic "will exit" only its own thread); the Rust review of 2026-11-02, finding 3; OQ-0001-18 (a) |
| PM-0001-27 | Rooms share a VM fairly (part 11; with ADR 0006's density figure) | 8 rooms as 8 processes on one machine: each room's server tick time p99 within 10 % of the single-room figure over 20 minutes, that figure taken as ADR 0006's bracket B takes it (the mean of a lone room's p99, run first and last in the same session), not PM-0001-4's pinned figure; killing one room's process (SIGKILL) leaves the others' p99 within 5 % (proposed reading of "unchanged": R2-TRN-REC6 mark 2 writes "unchanged (within 5 %)") and 0 of their connections dropped | RS with LG | the setup and load of ADR 0006's PM-0006-13: 8 room processes under the supervisor, no CPU pinning, each process's CPU share of one vCPU and the VM's steal recorded per second and reported; each room in SS with a snapshot-receiving client on every soldier (proposed: a room of server-side bots sends no snapshots, so its density would leave out encoding and transport work) | PM-0006-13's: 3 sessions at the 3 times of day, every valid session passes; one set of runs serves both records; validity is PM-0006-13's (bracket B and LG's 80 % rule), not V-S, and each vCPU's steal is recorded per second and reported, never a validity condition (the key) | r2 R2-ROOM-REC2 marks 2 and 4 (lines 2777, 2779–2780); r6 R6-HOST-REC2's mark (lines 667–671); ADR 0006's PM-0006-13 and its bracket B; the engine and infra reviews of 2026-11-02 (findings 7 and 2) |
| **The online path on four browsers** | | | | | | |
| PM-0001-28 | Each WebTransport candidate works in every browser (parts 1, 10; decides R2-TRN-OQ1) | for wtransport 0.7.x and web-transport-quinn 0.13.x each: Chrome, Edge, Firefox and Safari each succeed in at least 99 of 100 connection attempts, exchanging datagrams and one bidirectional stream; the negotiated draft recorded per browser | ML (Chrome, Edge, Firefox), MAC (Safari); the server on the same local network (proposed: the research's "clean local network"). 'The same local network' is read as the browsers' own machine: the server on loopback, the page on `localhost`, and that server's Origin list `localhost` only. The runner's Safari leg runs against RS and is recorded as an internet path (the advisor's reading, 2026-11-06) | a scripted page opens 100 sessions per browser and crate | 100 attempts per browser and crate. Control: a wrong certificate hash fails 100 of 100 | r2 R2-TRN-REC1 mark 1 (lines 2586–2588) |
| PM-0001-29 | The fallback takes over when QUIC is blocked (part 10; decides R2-TRN-OQ2) | with UDP blocked to the server, each of the four browsers reaches a playing WebSocket session at most 3 s after the page starts connecting (a plain limit; WebTransport timeout 1.5 s) | ML, MAC; RS with its UDP range closed | 20 attempts per browser (proposed), one at a time, each session closed before the next, so the per-address cap (part 10, above 1) never refuses one (its setting recorded); the fallback on the TCP port the lobby hands out (part 10's interim, OQ-0006-16's option (a)). Reported, no pass number: one attempt per browser from a network that allows only TCP 443 (proposed by the infra review of 2026-11-02), whether play is reached, for OQ-0006-16's 443 question | every attempt. Bites: no WebTransport timeout (the attempt hangs) | r2 R2-TRN-REC3 mark 1 (lines 2664–2665); the draft, part 10 (WebTransport tried first with a timeout, then WebSocket) |
| PM-0001-30 | Both transports give the same server (part 10) | one recorded input replay drives both transports to identical server [state hashes](../research/GLOSSARY.md#state-hash) on every tick; a run counts only if every command ran at the tick stamped on it and the server's late-command counter reads 0 at its end, whatever OQ-0001-6 picks for play (a late command makes the run invalid, not failed: the draft's item 1) | RS (any machine for the hash) | 3 recordings of 5 minutes (proposed), each replayed over WebTransport and over WebSocket at P0, the input buffer set deep enough for P0 on both transports (the draft's item 1) and recorded | 3 recordings; 0 mismatching ticks. Bites: a wall-clock read on one transport's command path; the validity check itself: one command of a replay delayed past its tick must make that run invalid (counter above 0), never a pass | r2 R2-TRN-REC3 mark 2 (lines 2666–2667); the draft, "What a spike must prove" item 1 and the test plan (the late-command counter at 0); the test review of 2026-11-02, finding 3 |
| PM-0001-31 | The fallback's stalls stay short (part 10) | over WebSocket at P2: p99 extra snapshot delay at most 250 ms (extra delay: a snapshot's age when decoded minus the profile's one-way delay, 50 ms; proposed definition); the server never holds more than one unsent snapshot per client (its max, sampled every tick; unsent means not yet written to the socket, held by the room or its WebSocket library; what part 10's send budget lets into the socket is bounded by that budget, not by this count: the advisor's reading, 2026-11-07) | L2's stream wrapper in RS's accept path (part 13's key); LG; ML (Chrome) | 10 minutes at P2 | 1 run. Bites: a server that queues every snapshot over WebSocket, the ones part 10's send budget skips included | r2 R2-TRN-REC3 mark 3 (lines 2668–2669: "100 ms RTT and 1 % loss", restated as P2 by the draft, "What a spike must prove" item 1) |
| PM-0001-32 | One client build runs in all four browsers on both backends (part 10) | the same build (one hash) runs a scripted 60 s session in each browser on each backend with 0 console errors and 0 page errors (proposed reading of "runs unchanged"); the feature-detection path covered per browser | ML, MAC | the page's own error hook writes every console and page error to the results log | 1 session per browser and backend. Bites: the datagram writer detected by browser name | r2 R2-TRN-REC4 mark 1 (lines 2692–2693) |
| PM-0001-33 | The client's RTT agrees with the server's (parts 5, 8) | p99 of the absolute difference between app-level RTT and quinn's `rtt()`, sampled every second over 10 minutes, at most 5 ms at P2 (the draft's restatement); also recorded at a fixed 100 ms with no jitter or loss (R5-TEST-REC4's reading) | L2 on RS; ML (Chrome) | both estimates logged every second | 1 run per profile. Bites: pongs answered from the tick thread (up to one tick period late); the client's pong sent without its hold time (up to one tick period added: part 5) | r2 R2-TRN-REC4 mark 2 (line 2694); the draft, "What a spike must prove" item 1; r5 R5-TEST-REC4 (lines 1471–1472) |
| PM-0001-34 | No decoder panics or over-allocates (parts 6, 10) | 10 million random and mutated inputs per message type: 0 panics and 0 allocations above the size limits | any machine (cargo-fuzz, a counting allocator) | every message type of the catalogue fuzzed; the decoded control messages in random sequences driven into `room` (a pick on a closing offer, a host kicking itself, settings floods, join, leave and reconnect races: the draft's test plan) are ADR 0004's PM-0004-60's, once `room` exists, with this row's count | 1 run per type. Bites: an unchecked index in one decoder is found within the run | r2 R2-TRN-REC4 mark 4 (lines 2696–2697); r5 R5-TEST-REC4 (lines 1460–1461); the security review of 2026-11-02, finding 13 (the sequences) |
| PM-0001-35 | The transport stays swappable and current (part 10) | switching WebTransport crates changes no code outside the transport module (a diff); the sim crate depends on no transport crate (`cargo tree`); the lockfile resolves quinn-proto ≥ 0.11.18, rustls ≥ 0.23.46, ring ≥ 0.17.12 and tokio ≥ 1.54.1, with wtransport's `dangerous-configuration` feature off | any machine | the diff of the swap; `cargo tree`; the lockfile read by script | once, after the swap. Bites: `quinn` added to the sim crate (R5-GATE-REC3's G5 mutation, r5 line 1717); quinn-proto pinned at 0.11.17 | r2 R2-TRN-REC1 marks 3 and 5 (lines 2595–2596, 2610–2612); R2-TRN-REC4 mark 3 (line 2695) |
| PM-0001-36 | Datagram size is measured per browser (part 6; decides R2-BUD-OQ3 = R2-TRN-OQ3 and R2-XU-OQ5) | `maxDatagramSize` recorded at session start and every 10 s in the four browsers: at least 1,000 B in all four on loopback and on a real EU path; otherwise the cap drops to the smallest value measured | ML, MAC; to a local server and to RS from an EU consumer connection (proposed: the path players use) | the page logs the value; 10 minutes per browser and path | 1 session per browser and path. Bites: the size read once, at start only (the advisor's reading, 2026-11-06) | r2 R2-TRN-REC2 mark 1 (lines 2631–2632); the draft, part 6 (*Datagrams:* the size cap, `maxDatagramSize`) |
| PM-0001-37 | Datagrams arrive in time at P2 (part 6) | the share of snapshots lost or late at most the injected loss plus 1 percentage point: 3 % at P2; late counted from the expected arrival (the send time plus the downlink's one-way delay, 50 ms at P2: the key), more than two snapshot intervals (66.67 ms) after it (proposed, as PM-0001-31 reads extra delay: the research's "after sending" makes the result turn on how the profile splits its latency, OQ-0001-16); reported beside it: the share by the research's own reading, more than 66.67 ms after sending | L2 on RS; LG | 10 minutes with 48 clients | 1 run. Bites: a send queue that holds each snapshot for 3 intervals | r2 R2-TRN-REC2 mark 2 (lines 2633–2634), restated; the netcode review of 2026-11-02, finding 5 (with ±20 ms on the downlink alone, (20 − 16.7) ÷ 40 = 8.3 % of snapshots would be late by the research's reading) |
| PM-0001-38 | One-shot actions survive loss, and bulk data does not delay control (parts 5, 10) | at P3 (5 % loss): 0 of 10,000 scripted one-shot actions dropped; a 1 MB bulk transfer on its own stream during play raises the control stream's p99 message delay by at most 5 ms (p99 with the transfer minus p99 without) | L2 on RS; LG | may share PM-0001-20's presses; 10 transfers (proposed) | 1 run. Bites: bulk data sent on the control stream | r2 R2-TRN-REC2 marks 3–4 (lines 2635–2637) |
| **The 60 Hz margin and the goal budget at 60 Hz** | | | | | | |
| PM-0001-39 | The 60 Hz margin (part 2) | at a 60 Hz tick, every number from the same run: server tick time p99 at most 6.25 ms against [the server tick budget](../research/GLOSSARY.md#the-server-tick-budget) at 60 Hz, 8.33 ms (a 60 Hz margin of 1 − 6.25 ÷ 8.33 = 25 %); sim step time p99 and server-only work p99 at most 4.17 ms each; max under 16.67 ms; 0 overruns and 0 dropped time; encoding p99 at most 50 µs per client per snapshot; and PM-0001-17's hash check holding across tick 65,536 (reached at 18.2 minutes: 65,536 ÷ 60 ÷ 60) | one vCPU of RS | PM-0001-4's setup at a 60 Hz tick (SS at N = 48 with a snapshot-receiving client on every soldier, P2, S60, re-flood ticks at PM-0001-2's rate, each on an encoding tick: the key's "Soaks"), with 30 snapshots a second, encoded on every second tick (part 2; at every tick they would be 60 a second, about 286.1 kbps: r2-netcode.md line 1778), and with the sim the key's "The sim in the run" names (recorded); the server tick time measured directly, never summed from its phases | 3 runs, each a whole measurement in itself (proposed reading of "in one run": every number of a run comes from that run, none is combined across runs), each passes; V-S; rule B-S | the draft, part 2 (the tick rate rule), the budgets table ("Budgets for the netcode proof test"), row "The 60 Hz margin run", and "What a spike must prove" item 3; GLOSSARY §8, [the 60 Hz margin](../research/GLOSSARY.md#the-60-hz-margin) (decision map J1); TICK-60-HEADROOM (confirmed by Mustafa, 2026-11-03); r2 R2-BUD-REC6 (lines 2413–2415) |
| PM-0001-40 | The research's other 60 Hz marks (part 2) | R1-TICK-REC2 P1 at 60 Hz (sim step time p99 at most 4.17 ms at N = 48, max at most 16.67 ms, 0 overruns, 36,000 ticks, 3 runs: ADR 0004's sim core spike row, run at 60 Hz); P2 at 60 Hz (the client's sim share, p99 at most 6.67 ms in Wasm in a dedicated Worker on ML while the page holds 30+ fps on Low: ADR 0004's row); P3 at 60 Hz (12 ticks of replay at most 1 ms p99 on ML: PM-0001-44's method). 60 Hz needs all three, PM-0001-39 and PM-0001-63 | RS (P1); ML (P2, P3) | as each owning row says | as each owning row says | r1 R1-TICK-REC2 P1–P3 (lines 2044–2060); the draft, part 2 ("every 60 Hz mark the research sets, as written") |
| PM-0001-63 | The goal budget holds at the rooms per VM measured at 60 Hz (part 2; TICK-60-HEADROOM's addition; ADR 0006 part 8) | k60, the most rooms of N = 48 at a 60 Hz tick for which every room meets R2-ROOM-REC2 marks 1 and 2 at 60 Hz: server tick time p99 at most 8.33 ms ([the server tick budget](../research/GLOSSARY.md#the-server-tick-budget) at 60 Hz), max under 16.67 ms and 0 overruns, and each room's p99 within 10 % of the single-room figure (PM-0006-14's counting rule, run at 60 Hz). Then the goal fleet at k60 by ADR 0006 part 8's formula, ceil(20 ÷ k60) + 1 CCX23 at 86.49 EUR a month plus 8.99 EUR for the staging VM (the staging VM's placeholder price (the CX33's, R6-HOST-F15); its plan is OQ-0006-22) and the match records (6.49 EUR), with part 8's 19–24 USD and Sentry beside it, costs at most the goal budget as it stands when the call is made: at slice 6, the figure OQ-0006-19 fixes, and there it decides; in wave 1's early signal the cost is reported beside part 8's provisional figures (about 361 EUR at 8 rooms per VM, about 534 EUR at 4) and decides nothing (the advisor's reading, 2026-11-03). Reported beside it: PM-0006-14's count at 30 Hz on the same machine | RS (the CCX23 that part 8's goal fleet prices: the same machine), with LG | PM-0006-14's search at a 60 Hz tick, N = 48 only: in one session with bracket B (its lone room at 60 Hz), k = 4, then 6, 8 and up by 2 until a k fails, then the odd k between the last pass and the first fail; if k = 4 fails, 3, 2, 1; then the count and count + 1 again at the other 2 times of day. Each room in SS with a snapshot-receiving client on every soldier, 30 snapshots a second encoded on every second tick (part 2), P2 on LG; k room processes under the supervisor, no CPU pinning; each run 2 minutes of warm-up, then 20 minutes measured, 72,000 ticks (20 × 60 × 60), the p99 the 71,280th. The sim is the key's "The sim in the run": in wave 1 its step is padded by a busy-wait to the sim step share's ceiling at 60 Hz, 4.17 ms per tick, as PM-0006-14 pads at 30 Hz (proposed: a lower bound for any sim inside its share, provisional until slice 6), and at slice 6 the real sim runs as PM-0006-14's slice-6 count runs it. The cost by script from k60 and part 8's prices, the arithmetic shown | the figure is the lowest count of the 3 sessions (PM-0006-14's rule); validity as PM-0006-13 (bracket B, LG's 80 % rule, steal recorded per second and reported, never V-S); a run plan with every session's VM-hours first, as PM-0006-14's; in the 60 Hz run of wave 1 and again at slice 6. Bites: a busy-wait of 20 % of the single-room p99 planted in every tick of one room must fail that room's row at k = 4 (PM-0006-13's bite, at 60 Hz); the cost script fed k60 = 1 must report 21 CCX23 and 1,831.77 EUR (21 × 86.49 + 8.99 + 6.49) and "does not hold" against both provisional figures | TICK-60-HEADROOM, confirmed by Mustafa (2026-11-03) "with one addition: 60 Hz also needs the goal budget to hold at the rooms per VM measured at 60 Hz"; ADR 0006 part 8 (the goal fleet: A-5's peak of 20 rooms plus one VM for draining, its prices and its two provisional figures), PM-0006-13 and PM-0006-14 (the setup and the counting rule) and OQ-0006-19; r2 R2-ROOM-REC2 marks 1 and 2 (lines 2775–2777: the budget is "50 % of the tick period chosen by the tick-rate unit"); r6 A-2 (lines 516–518: "a density to measure at the tick rate R1-TICK-REC2's rule picks"); the advisor's reading of 2026-11-03 (the goal budget as it stands at the call; what "holds" means) |
| **The human client at P2** | | | | | | |
| PM-0001-41 | Prediction is exact when commands arrive in time (part 4) | on CO under P0 to P4: 0 corrections larger than 1 mm whenever every command arrived in time; every other correction counted and traced to a late or lost command (100 % traced) | L1 (the client endpoint's Rust code, headless); ML: Chrome over L2 | 10 minutes per profile; the Worker counts corrections from part 4's replay check and logs each command's arrival | L1: 3 seeds per profile; ML: 1 run at P2. Bites: the server's run speed 1 % above the client's; the server quantising its own copy differently from what it sends | r2 R2-SYNC-REC3 mark 1 (lines 2101–2102); the draft, part 4 (the prediction scope and its replay) |
| PM-0001-42 | Corrections stay small in a crowd (part 4) | under P3 in a brawl of 48: corrections larger than 5 cm in fewer than 1 % of snapshots, and the visible correction never moves the player more than 5 cm in one rendered frame below the snap threshold (2 m, proposed in the draft) | ML: Chrome over L2 with LG's 47 clients; L1 for the snapshot share | the local player in SS's fight, 10 minutes (proposed); the page logs the drawn correction per frame; the soldier-to-soldier collision rule the spike's sim uses (soldiers pass through each other, collide softly or block) named in the run's record: a pass holds for that rule only, and the row runs again when the rule changes (collision is an open design call: R2-SYNC-OQ5, r2 lines 2920–2924; R2-XT-OQ13) | L1: 3 seeds; ML: 1 run. Bites: smoothing off (a correction applied in one frame) | r2 R2-SYNC-REC3 mark 2 (lines 2103–2104); the draft, part 4 (the correction's fade and snap); the netcode review of 2026-11-02, finding 11 (the collision rule) |
| PM-0001-60 | A server-side change to own movement or fire timing is predicted from the next snapshot on (part 4: the own-state section) | at P2, for each scripted change the server makes to the local soldier's move speed or fire interval (stand-ins for an upgrade pick and an ability effect, which part 4 never predicts): at most one correction, at the first snapshot that carries the change, and 0 corrections larger than 1 mm after it whenever every command arrived in time; reported: that first correction's size beside the change times the time the client predicted without it (about one round trip plus the buffer wait) | L1 (the client endpoint's Rust code, headless); ML: Chrome over L2 | 100 changes of each kind at random ticks (proposed: ±10 % of move speed, ±10 % of the fire interval, set by the server on a stand-in attribute of the throwaway sim, as ADR 0005's effects would set it); the Worker counts corrections from part 4's replay check | L1: 3 seeds; ML: 1 run. Bites: the own-state section without the changed value (the client keeps predicting the old value: a correction on every snapshot while the change lasts) | the draft, part 4 (the own-state section carries the effect rows or attribute values own movement and own weapon state read); R2-SYNC-REC3 mark 1's 1 mm (lines 2101–2102); the game-design review of 2026-11-02, finding 3, as netcode-architect routed it ("0 corrections at P2 from a scripted pick and a scripted effect"), restated: while picks and own abilities are never predicted (part 4), the first snapshot after a change corrects, so the mark is none after it |
| PM-0001-43 | Own movement and own shots feel the same at any latency (part 4) | input-to-screen latency for own movement and for the muzzle flash: p99 at P4 minus p99 at P0 at most 33.33 ms (one tick), and the same for the medians (proposed: "the same" read on both); reported, no pass number: the absolute delay from input to screen for both kinds at P0, p50 and p99, on ML and on RD (spike item 5; OQ-0001-15: the local player drawn one tick behind its prediction) | ML and RD: Chrome on WebGPU, presented frames on a 60 Hz display | 200 scripted inputs per profile and kind (proposed), sent through the Chrome DevTools Protocol; latency from the input event's time stamp to the first frame that draws its effect (the animation-frame time stamp); isolation flag on | 1 run per machine, profile and kind. Bites: own movement drawn from snapshots only (no prediction) | r2 R2-SYNC-REC3 mark 3 (line 2105); the draft, "What a spike must prove" item 5 and OQ-0001-15 (the absolute delay); the engine review of 2026-11-02, finding 2 |
| PM-0001-44 | The replay fits on the minimum laptop (part 4) | resetting and replaying the local soldier over 6 ticks (200 ms at 30 Hz: R1's mark and the budgets row as written) at most 1 ms p99, and over 7 ticks, the deepest replay part 4's arithmetic gives at P2 ((100 + 100 + 33.3) ÷ 33.3 = 7, with a 3-tick buffer), at most 1 ms p99 too (proposed by the netcode review: R1's 200 ms covers a buffer of at most 2 ticks); 12 ticks for the 60 Hz form (PM-0001-40); reported: the real replay depth per profile P0 to P4 (median and max, from PM-0001-41's runs; part 4's formula gives 6.5–8.5 ticks at P3 and 8–10 at P4: (150 + 66.7) ÷ 33.3 to (150 + 133.3) ÷ 33.3 and (200 + 66.7) ÷ 33.3 to (200 + 133.3) ÷ 33.3, arithmetic) and the replay time forced at P3's and P4's measured maximum depths | ML: Chrome and Firefox (proposed: two Wasm engines), in Wasm in the Worker | in SS's fight at P2 for 10 minutes, the replay forced on every snapshot with exactly 6 ticks, then in separate runs with exactly 7 (proposed: with the skip on, too few and too easy replays are timed); `performance.now()` around reset and replay, isolation flag on; the vehicle case only if the sim has a piloted vehicle | 3 runs per depth, each passes (18,000 replays each; p99 = the 17,820th). Bites: rule B-S applied to the replay (a busy-wait in it) | r1 R1-TICK-REC2 P3 (lines 2058–2060); the draft, part 4 (the replay of 200 ms within 1 ms p99) and the budgets table ("Budgets for the netcode proof test"), row "Prediction replay"; r3 R3-MEASURE-F7 (lines 641–646); the draft, part 4 (the real depth, 5 to 7 ticks at P2); the netcode review of 2026-11-02, finding 10 |
| PM-0001-45 | Remote soldiers are drawn without guessing (part 7) | extrapolation in fewer than 1 % of rendered frames at P2 and 3 % at P3; under B1, no extrapolation beyond one snapshot interval (0 frames over it) | ML: Chrome over L2; L1 for the per-tick count | 10 minutes per profile; the Worker flags each block built by extrapolation, and the page counts frames drawn from flagged blocks | L1: 3 seeds; ML: 1 run per profile. Bites: R5-GATE-REC3's G11 mutation, "a snapshot buffer one slot too short for P2" (r5 line 1722) | r2 R2-SYNC-REC4 marks 1–2 (lines 2128–2129); the draft, part 7 (the interpolation delay, its range and the one-interval extrapolation) |
| PM-0001-46 | The delay adapts, and respawns never slide (part 7) | the adaptive delay settles within 5 s of a profile change ("settled": within ± half a snapshot interval of its final value, the mean of the next 30 s, and staying there; proposed); the delay stays within 2 to 5 intervals, and an announced change of more than one interval per second is clamped; 0 visible slides in 1,000 scripted respawns and teleports (a slide: a rendered frame that draws the entity on the line between its old and new place, more than 0.1 m from both; proposed) | ML: Chrome over L2 | 20 changes each way between P1 and P3 (proposed); 1,000 respawns and teleports | 1 run. Bites: respawns interpolated like movement | r2 R2-SYNC-REC4 marks 3–4 (lines 2130–2131); the draft, part 7 (the delay's adaptation, placed respawns and the announced delay) |
| PM-0001-61 | Remote events play with the poses they belong to (part 7: each spatial event in the first block whose delayed time reaches its tick) | at P2, for every remote spatial event (a remote soldier's action start or cosmetic shot, a hit on or the death of a remote entity, a blast, a structure kill): the first frame that plays it at most one tick period plus one refresh period (33.33 + 16.67 = 50.00 ms at 60 Hz; proposed: part 7 places events per block, and the page's blend and frame step add up to that) before the first frame that draws its entity at or past the event's tick, and never after it; the local player's own and predicted events and owner events in the block written at the tick that emitted or received them; reported: the offset's p50, p99 and max | L1 (the client endpoint's release schedule, headless); ML: Chrome over L2 with LG's 47 clients | SS's fight, 10 minutes (proposed); the client endpoint logs each event's tick and the block it went into with that block's delayed time; the page logs, per frame, its drawn time and each event it plays (a test-build log) | L1: 3 seeds, every remote spatial event in the first block whose delayed time reaches its tick (0 exceptions); ML: 1 run. Bites: remote events released on arrival, into the newest block (at P2 they then play one interpolation delay early, 100–166.7 ms: part 7's range) | the draft, part 7 (the events' timing rule; R2-SYNC-REC6, r2 line 2210: blasts "played on the timeline of the entity they hit"); ADR 0002 part 5 (the block's event section); the engine review of 2026-11-02, finding 1 ("an event is drawn within one frame of its entity's pose"), restated at one tick plus one frame, since within one frame needs the page to play each event at the frame whose drawn time passes its tick, which no draft states yet |
| PM-0001-47 | The client's clock is right (parts 5, 7) | clock offset error at most 5 ms after 2 s of samples, against the simulator's true clock, at P2 (p99 over 1,000 connects with random true offsets; proposed count) | L1 (the client endpoint's Rust code) | each connect's estimate compared at 2 s with the simulator's clock | 3 seeds. Bites: an estimator that takes the newest raw sample; receive times quantised to the tick (each sample timed when the tick reads it, not at its message event: up to 33.3 ms of false jitter, part 5) | r2 R2-BUD-REC4 (lines 2378–2380), restated at P2 (part 13); the draft, part 5 (*Time:* the clock estimate and the input buffer) |
| PM-0001-48 | Hits register as the shooter saw them (part 8; decides OQ-0001-7) | a scripted shooter at TC's sprinting target under P0 to P3: of the shots whose ray hits the target's volume in the shooter's view (the state the Worker published for the command's view time), at least 99 % register on the server up to P2 and 95 % at P3; false hits (a miss in the view counted as a hit) below 0.5 %; judged with the cap above every honest rewind of the run (the run's largest measured rewind rounded up to a whole number of ticks, recorded; proposed: the cap OQ-0001-5's rule sets, the honest rewind's p99 at P2 rounded up, may clip up to 1 % of honest shots at P2 by its definition, which alone could spend the 99 % mark's whole margin, so this mark judges registration apart from the cap, and what that cap clips is PM-0001-49's record); recorded: per shot whether the view time was accepted or replaced by the server's estimate (part 8's estimate with the buffer wait and half a tick for the blend), and the share of honest shots replaced, per profile | L1; L2 with LG's shooter | 2,000 shots per profile (proposed: about 20 misses at the 99 % mark, so a handful of shots does not decide the run) | L1: 3 seeds; L2: 1 run per profile. On L2, LG's shooter logs per shot the ray and the target's interpolated pose its view test used; a shot that counts against the mark there (a view hit not registered, or a false hit) counts only once that view test, replayed with the logged inputs on x86-64 (L1's ray query on CI's x86-64 runner), gives the same result, and one that differs only on LG's aarch64 is reported as a cross-architecture finding and decides nothing (the key). Bites: a rewind that leaves out the interpolation delay (at 9 m/s, 100 ms is about 0.9 m); an estimate without the buffer wait (with a buffer of 2 ticks or more, honest view times miss it by more than the 33.3 ms tolerance and are replaced: the netcode review's finding 1) | r2 R2-SYNC-REC5 mark 1 (lines 2179–2181); the draft, part 8 (the estimate and its arithmetic) and OQ-0001-7; the netcode review of 2026-11-02, finding 1 |
| PM-0001-49 | The rewind cap holds; what it clips is known (part 8; sets OQ-0001-5's value; decides R2-XU-OQ2) | 100 % of shots resolved with a rewind at most the cap, honest and cheat clients, P0 to P4; the cap set by OQ-0001-5's rule, answered by Mustafa (2026-11-03): "the cap covers the honest rewind the proof test measures at P2, rounded up; beyond the cap, the victim's view wins": the honest rewind's measured p99 at P2, rounded up to a whole number of ticks at the run's tick rate, its value recorded and the run's largest rewind reported beside it (the advisor's reading, 2026-11-03); per profile, the share of shots that cap clips and the registration PM-0001-48 measures with it recorded; the honest rewind, how far behind the server's present the client's view is when its command runs (median, p99, max) per profile, with each shot's parts recorded: the RTT, the announced delay, the buffer wait, the blend fraction and the wait from the drawn frame to the tick that sent the command (part 5: the page posts once per frame, each tick takes the newest post, so 0 to one frame) | L1; L2 with LG | PM-0001-48's shots: the honest rewind read from PM-0001-48's runs (its test cap above every honest rewind), then a run with the rule's cap; the cheat clients of PM-0001-50 among them | as PM-0001-48. Bites: the cap applied to the estimate only, not to the final rewind; a client that delays every pong by 150 ms (part 8's accepted risk) must still meet the cap on 100 % of its shots | r2 R2-SYNC-REC5 mark 6 (lines 2191–2192), the cap's text (lines 2154–2159); R2-BUD-REC1 (lines 2320–2323); the draft, part 8 (the rewind cap and the share it clips; the estimate with the buffer wait and the blend) and OQ-0001-5 (its rule answered by Mustafa, 2026-11-03; its value set when this row reports); the netcode review of 2026-11-02, finding 1 (e), and the security review, finding 6 |
| PM-0001-50 | A cheat cannot buy rewind (part 8) | a scripted cheat client that announces the largest allowed delay and stamps its view time at the tolerance's edge gains no more rewind than the tolerance (at most one snapshot interval, 33.33 ms) over an honest client at the same RTT, under P0 and P1; a cheat client that delays every pong by 150 ms: with the transport's own RTT (quinn's `rtt()`, L1's link RTT standing in) it gains no more than the tolerance, and its logged gap between that RTT and its ping RTT is at least 145 ms in every one-second sample (150 ms less PM-0001-33's 5 ms honest bound; proposed); on the WebSocket path, where the RTT is the lowest recent ping sample, its extra rewind is recorded (part 8's accepted risk, held to the cap by PM-0001-49) | L1 | 1,000 shots per profile and client | 3 seeds. Bites: the view time accepted without the tolerance check | r2 R2-SYNC-REC5 mark 5 (lines 2188–2190); the draft, part 8 (the view-time tolerance, the server's own RTT, quinn's `rtt()` logged beside the ping RTT); the security review of 2026-11-02, finding 6 |
| PM-0001-51 | Aiming at height hits the clicked point (part 5) | at TC's static targets on the ground, at 2.5 m and at 4 m, under P0 to P3: the server's hit point within 5 cm of the client-picked point in at least 99.9 % of shots; the aim at most 80 bits per command before delta coding | L1; ML: Chrome over L2 at P2 | 1,000 shots per height and profile (proposed: one miss allowed per 1,000); the aim's bits read from the codec's field widths and checked on 1,000 encoded commands | L1: 3 seeds; ML: 1 run. Bites: the server's ray built parallel to the client's (a direction) with a planted 10 cm fire-origin error | r2 R2-SYNC-REC8 marks 1–2 (lines 2272–2274); the draft, part 5 (*The aim point:*) |
| PM-0001-52 | Hit feedback waits for the server (part 4; LOOP_V2 §7) | 0 damage numbers or kills on another soldier shown before the server's event for it | ML: Chrome over L2; MP (in the checklist session) | the page logs each shown number and kill with its event id and the time the Worker received that event; checked by script over every browser session of the spike and 1,000 scripted hits (proposed) | every session. Bites: damage shown on the client's own predicted hit | r1 R1-ABL-REC4's mark (lines 2440–2445); the draft, part 4 ("Never predicted") |
| PM-0001-62 | Own shots play their cues once, however often they are replayed (part 4; R1-ABL-REC4's own-weapon half) | at P2, with replays forced as in PM-0001-44: every own shot's muzzle flash and sound play exactly once over 1,000 scripted shots (0 doubled, 0 missing), and the server sends the shooter 0 cosmetic events for its own shots | L1 (the client endpoint's event log); ML: Chrome over L2 | 1,000 scripted shots at P2 (R1's count); the client endpoint logs each cue it emits with its key (entity, weapon, command sequence), the page each cue it plays; the server's send log for the shooter's own cosmetic events | L1: 3 seeds; ML: 1 run. Bites: cues written from the replay (each replayed shot plays again); the server echoing the owner's shots | r1 R1-ABL-REC4 (lines 2427–2428: "Cues are events keyed by (entity, ability or weapon, command sequence)"; its mark, lines 2443–2444: "every accepted activation plays its cue exactly once"); the draft, part 4 (a replay emits no event its first run emitted) and part 6 (no client gets its own cosmetic shot events); ADR 0005 hands this mark to ADR 0001; the netcode review of 2026-11-02, finding 3 |
| PM-0001-53 | Mustafa's verdict: prediction, reconciliation and lag-compensated hits look correct at P2 (parts 4, 7, 8) | every step of the netcode checklist below judged "achieved"; 0 left "not yet" | MP, Brave on Windows | the netcode checklist below, at P2 (OQ-0001-3, answered by the Advisor, 2026-11-03), beside the measurable marks PM-0001-41 to PM-0001-52 and PM-0001-60 to PM-0001-62 | one session; a step marked "not yet" goes back to the draft and is shown again | GLOSSARY §8, the netcode proof test (brief §2); plan rule 12; the draft, "What a spike must prove" item 4 |
| **What the proof test decides and records** | | | | | | |
| PM-0001-54 | Client-side projectile flight holds, or E3b carries the kinds that still desync (part 6; conditional) | only if live projectiles are in the load: 0 desyncs of client-side flight against the server over 1,000 throws, per projectile kind; a desync is first a defect of the shared trajectory function (ADR 0004's PM-0004-73), fixed there and the row run again; only a kind that still desyncs rides in every snapshot (E3b for that kind alone), its live count × 5.5 B per snapshot shown against the 1,067 B cap and PM-0001-12 run again with it; whole E3b is never the route, since part 6 shows it cannot pass (about 188.3 kbps in ES; 300 × 5.5 = 1,650 B per snapshot in SS) | L1; L2 with LG | 1,000 scripted throws, each landing compared with the server's | 3 seeds. On L2, a throw whose landing on an LG client differs from the server's is fed again (its start position, velocity and fuse, as PM-0004-73 feeds throws) to the trajectory function on x86-64 (L1 on CI's x86-64 runner), and counts as a desync only if it differs there too; one that differs only on LG's aarch64 is reported as a cross-architecture finding and decides nothing (the key). Bites: a client trajectory step of 1/60 s against the server's 1/30 s | r2 R2-BUD-REC2 (line 2342); the draft, part 6 (the desync as a defect; E3b per kind) and "What a spike must prove" item 5; the perf review of 2026-11-02, finding 2 |
| PM-0001-55 | A soldier beside a moving vehicle is not corrected much (part 4; R2-SYNC-OQ5; conditional) | only if the sim moves vehicles: corrections larger than 5 cm in fewer than 2 % of snapshots under P2 | L1 | the local soldier walking beside a moving big vehicle for 10 minutes | 3 seeds. Bites: a vehicle collision that snaps (the advisor's reading, 2026-11-06) | r2 R2-SYNC-REC7 mark 3 (lines 2244–2245); the draft, Appendix A row R2-SYNC-OQ5 |
| PM-0001-56 | The proof test's records are complete (part 14, item 5) | recorded: both crates' results on PM-0001-11, -25, -28, -35 and their pick, with its reason (R2-TRN-OQ5: the draft names no rule beyond the marks); each browser's negotiated draft and its behaviour with UDP blocked (R2-TRN-OQ1, OQ2); the real record sizes per entity kind and the command size (R2-XU-OQ15, OQ4); NewReno against Cubic (PM-0001-24) and each browser's received snapshot rate and age at P2 to P4 (R2-BUD-OQ10, R2-TRN-OQ8); the smoothness of a remote soldier sprinting straight and turning, drawn with linear interpolation (the standard deviation of its per-frame displacement as a share of the mean, R1-TICK-REC5's measure) beside Mustafa's step 5 (R2-SYNC-OQ12); OQ-0001-6's two command-timing options, each run with PM-0001-42's correction share, PM-0001-48's registration and PM-0001-49's honest rewind at P2 to P4; the absolute input-to-screen delay at P0 (PM-0001-43's report, for OQ-0001-15); the replay depth per profile (PM-0001-44); Brave's transport and version on MP | as each row names | read once per item and written to the results log | passes when every item has a number or a value | the draft, "What a spike must prove" item 5; r1 R1-TICK-REC5's measure (lines 2111–2112); OQ-0001-6 |

**When a mark fails.** The netcode proof test passes when every mark that applies passes: a conditional mark
(PM-0001-54, PM-0001-55) only when its condition holds; PM-0001-56 when its record is complete. The 60 Hz group
(PM-0001-39, PM-0001-40, PM-0001-63) is not part of that pass: it runs in the 60 Hz run after the sim core spike, an
early signal that decides nothing, and again at slice 6 on the real sim, where it decides (migration step 8;
OQ-0001-2, answered by the Advisor (2026-11-03): "(a), as an early signal only. The final 60 Hz call is measured again
with the real sim at slice 6."; the proof test closing at 30 Hz without it is the advisor's reading, 2026-11-03). A
failing run is
never re-run until green: its data, seed, build commit, machine, browser and profile are kept, and its cause is found
and written down (R5-TEST-REC6). A run set that fails V-S is neither a pass nor a fail. Then, by this record's own
Rollback section: a server-time mark at the 30 Hz baseline (the times of PM-0001-4 to PM-0001-10) that fails sends
part 2 and part 3 back to the drafts with the measured numbers (the Rollback's "the 30 Hz baseline fails at N = 48"),
while every other baseline row (PM-0001-11 to PM-0001-27, -57, -58, -59) goes back through the decision part it
names, unless a route below names it (the netcode review of 2026-11-02, finding 6: a downstream or a memory failure
is not a tick-rate failure); PM-0001-39, PM-0001-40 or PM-0001-63 failing at slice 6 changes nothing else, and the
tick stays at 30 Hz, while in the wave-1 early signal neither a pass nor a fail decides anything: a pass starts no
60 Hz work before slice 6, and a fail closes nothing (the advisor's reading, 2026-11-03); a
WebTransport crate failing PM-0001-28, -11 or -25 is replaced by the other behind the thin interface, and both failing
goes back to the drafts, where Mustafa and the Advisor decide (the transport is a settled input); PM-0001-54 failing
sends the desync to the shared trajectory function first (ADR 0004's PM-0004-73), and only a kind that still desyncs
takes E3b for itself, never whole E3b (part 6; the perf review of 2026-11-02, finding 2); PM-0001-15 or PM-0001-16 failing selects many rooms per process (option B); a correction, interpolation or
hit-registration mark (PM-0001-41 to PM-0001-52, PM-0001-60 to PM-0001-62) failing is retried once with its data values changed (the delays, the
cap, the tolerance, the smoothing), the change and its reason recorded, and otherwise goes back to the drafts. Every
other failure goes back to the drafts: netcode-architect revises the decision part the row names, and the revised part
returns to the advisor and to Mustafa and the Advisor with the measured numbers. A mark's number changes only in the
draft, with its reason, never inside the spike (R5-GATE-REC4, r5-toolchain-quality.md lines 1734–1744). A step Mustafa
marks "not yet" goes back to the draft the same way, and the checklist shows it again.

**What has no measurable mark here** (one line each)
- Part 1 (authority) has no number of its own: PM-0001-21, -50 and -52 prove it, and the message catalogue carries no
  client field for state, hits or an RTT (a review of the generated message types, no number).
- Part 9 (b)'s hiding, (e) the visibility classes and (f) the event radii are proven by the reader client and the
  byte-level audit at slice 3 (migration step 5); R2-INT-REC1 (a)'s pop-in at slice 5 (step 7). Here only their costs
  (PM-0001-8, PM-0001-9).
- Part 10's loopback backend is the foundation's (migration step 2); the development certificates are ADR 0006's marks
  (R2-TRN-REC5 marks 1–3), run in this spike.
- Part 11's lobby, join tokens, reconnect, private rooms, room lifecycle and server-side bots are slice 2 and slice 3
  milestones (R2-ROOM-REC1, REC3 to REC8); the proof test admits clients with test tokens (proposed).
- Part 12 (upgrades, purchases, drops, pickups) is proven at slice 4 by the refusal tests (migration step 6; the test
  plan's forged picks, purchases and pickups): the proof test's throwaway sim has no economy, offers or pickups.
- Part 13 is proven as a precondition (PM-0001-3).
- OQ-0001-4, -8, -10 and -9's melee half wait for Feel Lab tests; OQ-0001-11 and -12 are design calls; OQ-0001-13 waits
  for telemetry.
- OQ-0001-6 (command timing) and the WebTransport crate pick have no pass number: PM-0001-56 records their measures for
  netcode-architect's pick; for OQ-0001-6 it takes, of the options that pass their marks, the smallest input buffer, run
  on arrival counting as none (REWIND-CAP, Mustafa, 2026-11-03: "Aim for the smallest input buffer that holds"; the
  advisor's reading, 2026-11-03).
- Rooms-per-VM density at 30 Hz (at 60 Hz it is PM-0001-63, above), the firewall checks, egress per match-hour, the
  spike's bill, logging cost, the metrics and the development certificates are ADR 0006's operations marks inside this
  spike; the server loop's jitter and catch-up
  (R1-TICK-REC4) are ADR 0004's row S17, run on this spike's server.

#### The netcode checklist (Mustafa, in Brave on his Windows PC)
Beside it, the measurable marks at the same profile: corrections (PM-0001-41, PM-0001-42), input-to-screen latency
(PM-0001-43), extrapolation and placement (PM-0001-45, PM-0001-46), remote events with their poses (PM-0001-61), hit
registration and the cap's clipped share (PM-0001-48, PM-0001-49), aiming at height (PM-0001-51), the order of hit
feedback (PM-0001-52) and own cues played once (PM-0001-62). The scene: a proof
test room on the reference server with 47 bot clients and Mustafa in the 48th slot (proposed: N stays 48, and a human
takes a bot's slot, part 11), plus the target course (a target soldier sprinting at 9 m/s and changing direction at
random; static targets on the ground, at 2.5 m and at 4 m). An overlay shows the profile, the transport, the server's
measured round trip, the interpolation delay, the rewind cap, and counters of corrections, snaps, extrapolated frames
and clipped shots. The overlay's profile control is spike-only, on the server's impairment layer; his own network's base
round trip is measured at the start and subtracted, so the server measures the profile's latency (PM-0001-3). The
profile changes from the overlay. The
rewind cap is set over the server's local control socket before step 1, and shown read-only on the overlay with the
command-timing option in force (the advisor's reading, 2026-11-06). Each step: what to do, the expected result, and what
he records: "achieved" or "not yet"
(with a note), or the observation the step asks for, in a form on the page that writes to the results log (proposed).

1. Open the proof test's link in Brave and wait for "Playing". Expected: playing within 3 s; the overlay names the
   transport ("WebTransport" or "WebSocket fallback") and the profile P2. Record: the transport and Brave's version.
2. Set P0 (no added latency). Walk, sprint, strafe, jump and crouch for one minute in an empty area; fire at a wall.
   Expected: everything responds at once. This is the feel steps 3 and 4 are compared with.
3. Set P2. Do the same minute. Expected: his own soldier and his muzzle flash feel the same as at P0; his soldier never
   jumps back or stutters.
4. At P2, run through the brawl of 47 bots for two minutes: past soldiers, along walls, round corners. Expected: no
   correction he can see; if his soldier is ever pulled back, it glides, never jumps, and it is rare.
5. At P2, watch bots run, sprint, strafe and turn sharply, near and far. Expected: smooth movement with no warping,
   stutter or sliding on the spot; fast turns look like turns, not cut corners. Record: if fast movers look wrong, say
   where (this is what would bring in the smoother curve, R2-SYNC-OQ12).
6. At P2, watch bots die and respawn. Expected: a respawned soldier appears at its new spot; nothing slides across the
   map.
7. At P2, with the rewind cap that OQ-0001-5's rule sets (the honest rewind's p99 the proof test measured at P2,
   rounded up to a whole number of ticks: PM-0001-49; the overlay names it, so the cap clips almost no honest shot),
   shoot the sprinting target for two minutes. Expected: when his crosshair is on the target as he sees it, the shot
   hits; when it is off, it misses. The shot (flash, tracer) is instant; the hit marker comes a moment later, when the
   server confirms ("the shot feels instant; hit feedback arrives when the hit is confirmed", LOOP_V2 §7).
8. At P2, fight and kill bots in the brawl. Expected: no damage number and no kill is shown before its hit marker.
9. At P2, shoot the static targets on the ground, at 2.5 m and at 4 m. Expected: every shot lands where he clicked, at
   every height.
10. At P2, run from open ground into cover while bots shoot at him, 10 runs with step 7's cap. Expected: being hit
    after reaching cover on his own screen is rare, and never long after. Record: how often it felt unfair (the window
    inside the cap; beyond the cap the victim's view wins: OQ-0001-5's rule, answered by Mustafa, 2026-11-03).
11. At P2, while he moves, trigger the one-second loss burst (B1) from the overlay. Expected: during the burst the
    other soldiers stop where they are (held, not flying off) and his own soldier keeps responding; within half a second
    after it, the world catches up on WebTransport; on the WebSocket fallback (step 1's overlay names it), half the time
    within about two thirds of a second, about one burst in eleven after more than a second and one in forty after more
    than two (TCP resends what the burst lost; PM-0001-18; the fast reconnect that shortens the slow ones is required
    before the first online playtest, OQ-0001-19). His own soldier may be corrected once, because the repeated commands
    cover
    only 8 ticks (267 ms) of the second: a glide back, or a jump if the error is over 2 m, and then nothing more.
12. Set P3 (150 ms), then P4 (200 ms), two minutes each in the brawl and at the target course. Expected: still
    playable; his own soldier and gun still respond at once; others move a little less smoothly and hits land a little
    less often at P3. P4 is not held to P2's feel (P3 and P4 test that play degrades gracefully, r2-netcode.md line
    1991).
13. With the WebSocket fallback forced (UDP blocked) at P2, repeat steps 3, 5 and 7 briefly. Expected: playing within
    3 s; it plays like those steps, except that other soldiers may stall for a moment when a packet is lost (the
    fallback's known cost, the draft's Consequences).
14. The verdict at P2 on WebTransport. Record: "achieved" or "not yet" for each of prediction (steps 3 and 4),
    reconciliation (steps 4 and 11) and lag-compensated hits (steps 7 to 9).


## Migration plan
In the slice order (SLICE-ORDER). The legacy game stays playable, frozen, until v2 replaces it (it moves to `legacy/`
in the foundation).
1. **The netcode proof test** (before the foundation): first in wave 1, now that Mustafa has signed the drafts off as
   the basis for the spikes (2026-11-03, SPIKE-ORDER (b)); wave 1 runs one heavy spike at a time, in
   `docs/SPIKE_PLAN.md`'s order. *Done when:* the pass marks outside the 60 Hz group are met and recorded in this
   record, at the 30 Hz baseline, with the WebTransport crate, E3 and any per-kind E3b, the process model, the datagram
   cap and the rewind cap (OQ-0001-5's rule) named; Mustafa's Brave checklist passed. The 60 Hz early signal runs later,
   on this test's kept server and harness in its own VM session after the sim core spike, and reports separately: it
   decides nothing, and the tick stays at 30 Hz until slice 6 (part 2; the advisor's reading, 2026-11-03).
2. **The foundation** (ADR 0002 carries it): the protocol crate (message types, the codec, the thin transport interface
   with its loopback backend) goes into the client + local server skeleton, its types generated for TypeScript. *Done
   when:* an empty scene runs through the full stack in the browser with CI green and a preview link (GLOSSARY §8), and
   the Worker's client side and local server exchange `Join`, `JoinAccepted`, `Input` and `Snapshot` over the loopback
   backend, with the network simulator's L1 behind it in CI.
3. **Slice 1, move & shoot:** movement and shooting are driven by input commands from day one and replayable
   (SLICE-ORDER condition 2); the local server is the authority; prediction and reconciliation of own movement and
   weapon state run against it through the loopback. *Done when:* a recorded input replay gives the same per-tick state
   hash on two runs, and R2-SYNC-REC2 marks 1–2 and R2-SYNC-REC3 marks 1–3 pass on the loopback under L1's profiles.
4. **Slice 2, bots and three teams, played locally:** bots on the local server through the human input path, the slot
   table and teams built from mode data (the format is ADR 0005's). *Done when:* R2-ROOM-REC6 marks 1–3 and R2-ROOM-REC7
   marks 1–2 pass on the local server.
5. **Slice 3, online:** the room process on the staging game server (ADR 0006), the lobby (guests, tokens, private
   rooms), both transports, interest management, lag compensation and reconnect; the first multiplayer preview behind
   the access wall (PREVIEW-WALL (a)); the security baseline researched before the first online playtest
   (BASELINE-WHEN (b)). *Done when:* R2-ROOM-REC1, REC3, REC4, REC5 and REC8's marks, the reader client (R2-INT-REC2)
   and the byte-level audit (R2-INT-REC5) pass, the WebSocket fallback's fast reconnect is built and measured against
   OQ-0001-19's target before the first online playtest (99 % of client-bursts with a fresh delta within about 1.05 s of
   the link coming back after a 1 s outage at P2; Mustafa, 2026-11-07; [the reconnect
   record](../design/ws-reconnect.md)), a miss going to Mustafa before that playtest, and Mustafa's first online
   playtest is run.
6. **Slice 4, the loop:** economy and objectives with their visibility classes (team-private state as Mustafa decides,
   R2-INT-OQ3), the uplink countdown never predicted, the match record written at Ended, upgrade offers, picks, drops
   and pickups (part 12), and the Feel Lab tests (OQ-0001-4, -8, -10; the rewind cap's feel is Mustafa's Brave check of
   the measured cap, not a Feel Lab weighing, under REWIND-CAP: the advisor's reading, 2026-11-03). *Done when:* the
   refusal tests of part 12 and R2-ROOM-REC1 mark 3 pass, and Mustafa has answered the Feel Lab questions.
7. **Slice 5, Octopon-3 and Editor v2:** enclosure areas and portals from the map document (ADR 0004, ADR 0005); the
   editor's Test plays the map with bots through the local server (EDITOR_V2 §3). *Done when:* the downstream mean is at
   most 100 kbps with interest on the Octopon-3 greybox (R2-BUD-REC2) and R2-INT-REC1 (a) and R2-INT-REC2 (c) show 0
   pop-in frames there.
8. **Slice 6, scale to 48:** the budgets again with the real sim in the stress scene, 8 rooms per VM (with ADR 0006),
   the soaks on the test-mode list, and the final 60 Hz margin run with the real sim, which runs here whatever the
   wave-1 early signal showed, with the rooms per VM at 60 Hz counted and the goal budget checked at that count (part 2;
   PM-0001-63; TICK-60-SETUP, the Advisor, 2026-11-03). *Done when:* the budgets table passes with the real sim, the
   tick rate is set by part 2's rule, and R5-TEST-REC5's soak passes for every mode on
   [the test-mode list](../research/GLOSSARY.md#the-test-mode-list).

## Test plan
- **Network simulation:** L1, our link simulator behind the thin transport interface (seeded, on simulated time, in the
  gate), and L2, an impairment wrapper under quinn's socket for real browsers, with a delaying TCP proxy for WebSocket
  (R5-TEST-REC4, ADR 0002), running part 13's profiles P0 to P4 and B1, each with reordering.
- **Determinism by state hash:** recorded input replays give identical per-tick server state hashes on both transports
  (R2-TRN-REC3 mark 2; a run counts only with 0 late commands, every command run at its stamped tick) and on the
  loopback; the same seed and join-and-leave script give the same hash twice (R2-ROOM-REC6 mark 3); decoded snapshots
  rebuild the server's quantised state by hash (R2-SYNC-REC1 mark 1).
- **Counter wraps:** a deterministic L1 test in the gate starts the server tick a few ticks below a multiple of 65,536
  and every 16-bit counter (sequence numbers, tick offsets) a few ticks below its wrap, so each run crosses every wrap
  within seconds while decoded snapshots still rebuild the server's state by hash; the 32-bit header tick cannot wrap
  inside a match (2^32 ticks at 30 Hz is about 4.5 years: arithmetic), and the soaks stay a second check (proposed:
  the 30 Hz soak's 54,000 ticks never reach 65,536 on their own).
- **Load and soak:** bots as headless protocol clients on ADR 0002's `client-endpoint` crate, the endpoint the browser
  runs, a full room at each mode's N, 30 minutes at P2 for every mode on
  the test-mode list (2 to 64 players: GLOSSARY.md:375–388), with server tick time, bytes per client, memory slope, queue lengths, desyncs, panics and hangs measured, and
  one 3-hour soak before each playtest (R5-TEST-REC5, ADR 0002).
- **Hostile input:** the forged-command and lag-switch suites (R2-SYNC-REC2 marks 3–4), with a client whose clock
  runs fast (part 5's strictly newer ticks); the flood test on both transports (R2-TRN-REC1 mark 4, R2-TRN-REC3 mark
  4), with slow handshakes and with addresses cycled inside one IPv6 /64 (part 10); bad join tokens (R2-ROOM-REC3 mark
  1); decoder fuzzing (R2-TRN-REC4 mark 4); forged upgrade picks, purchases and pickups refused and counted with no
  effect (part 12; proposed, the same harness as R2-SYNC-REC2 mark 3); random sequences of decoded control messages
  driven into `room` (a pick on a closing offer, a host kicking itself, settings floods, join, leave and reconnect
  races) with 0 panics (proposed; the security review's); and a panic injected into the sim step, which ends the
  room's process with a non-zero exit, every client told or closed (part 11; proposed).
- **Anti-wallhack:** the reader client that logs everything it receives (R2-INT-REC2 (a), R2-SYNC-REC6 mark 4) and the
  byte-level audit of every message against its class (R2-INT-REC5).
- **Browsers:** one client build on Chrome, Edge, Firefox and Safari over both backends (R2-TRN-REC4 mark 1), and a
  recurring run against their beta channels (R2-TRN-OQ1; ADR 0002's CI).
- **Playtests:** Mustafa's Brave checklist for the human client at P2 (test-engineer), then online playtests from
  slice 3.

## Rollback
- **The 30 Hz baseline fails at N = 48:** back to the drafts with the measured numbers (part 2's restated rule).
- **The 60 Hz margin fails, or the goal budget does not hold at the rooms per VM measured at 60 Hz:** nothing to undo;
  the tick stays at 30 Hz. A failing early signal in wave 1 closes nothing: slice 6 runs the final 60 Hz measurement
  with the real sim all the same (part 2; the advisor's reading, 2026-11-03).
- **One WebTransport crate fails:** the other one, behind the thin interface (a swap touches only the transport module,
  R2-TRN-REC1 mark 3). **Both fail:** back to the drafts; the transport is a settled input, so Mustafa and the Advisor
  decide.
- **Client-side projectile flight desyncs:** a defect of the shared trajectory function, fixed there (PM-0004-73); for
  a kind that still desyncs, E3b for that kind only, its live count × 5.5 B per snapshot shown against the cap (E3b
  for every projectile breaks the budgets: part 6).
- **One process per room is too heavy:** many rooms per process (option B), with `panic = "unwind"` and per-room
  containment (R2-ROOM-REC2).
- **Corrections, interpolation or hit registration miss their marks:** the delays, the cap, the tolerance and the
  smoothing are data, so a first retry needs no code change; otherwise back to the drafts with the numbers.
- **After acceptance:** the protocol carries its version in `protocols` and in `Join`, so a message change is a
  version bump; the lobby can send each client only to rooms of its own build (part 11), and whether two versions run
  side by side during a release, old rooms finishing while new ones start, is OQ-0006-14 (WT_DRAIN_SESSION can drain
  a session before a server shuts down: r2-netcode.md, R2-TRN-F37, lines 3439–3440); the frozen legacy game stays
  the playable build until v2 replaces it.

## Appendix A: research dispositions
One row per id the decision map gives this record (127).

| id | disposition | where or why |
|---|---|---|
| R1-TICK-REC2 | changed: TICK-30 replaces its rule (r1-simulation-core.md:2029, 2061–2062); 30 Hz is the baseline, 60 Hz only with the 60 Hz margin and the goal budget holding at the rooms per VM measured at 60 Hz, decided at slice 6 on the real sim (part 2; OQ-0001-1, OQ-0001-2, answered 2026-11-03); P1–P3 stay marks at 30 Hz and, for the margin runs, at 60 Hz; P1 and P2 are ADR 0004's, P3 this record's | parts 2, 4; budgets table |
| R1-ABL-REC4 | adopted: the player's own weapon state is predicted, damage never; own cues are keyed by (entity, weapon, command sequence), so a replay never plays one twice, and the server never sends a client its own shots; its ability half waits for ABL-PREDICT | part 4; OQ-0001-4 |
| R1-ECS-OQ3 | answered: only the local soldier and the vehicle it drives are replayed, no whole-world replay | part 4 |
| R1-TICK-OQ1 | spike: only if slice 6's 60 Hz run passes (part 2; the advisor's reading, 2026-11-03); then ADR 0004's determinism suite and ADR 0002's Worker smoothness test decide | part 2 |
| R1-TICK-OQ3 | answered: TICK-30 sets the rate; the shipped rates stay unread and no decision here rests on them | part 2 |
| R1-TICK-OQ4 | open: OQ-0001-7 | part 5 |
| R1-TICK-OQ8 | open: OQ-0001-6 | part 5 |
| R1-DET-OQ6 | answered: own movement, own weapon state, own vehicle and cosmetic shot feedback; abilities per ABL-PREDICT | part 4 |
| R1-DET-OQ9 | answered: no state hash is exchanged with clients; the Worker counts prediction mismatches and correction sizes; the test hash function is ADR 0004's | part 6 (Divergence) |
| R1-BND-OQ8 | answered: no; the wire format is per client and delta-coded, and the Worker writes ADR 0002's block from its own state | part 6 (Not the block) |
| R1-ABL-OQ4 | open: OQ-0001-4 (rides with ABL-PREDICT; the replay from the authoritative state is the model for everything predicted) | parts 4, OQ-0001-4 |
| R1-ABL-OQ8 | answered: tags carry a visibility class; marking makes an enemy team-relevant; the Spy's disguise ([LATER]) would be public with its truth in team and owner fields | part 9 (e) |
| R1-XU-OQ2 | answered: local replay only, 200 ms of game time within 1 ms p99 | part 4 |
| ABL-PREDICT | open: OQ-0001-4 (interim: ability presses wait for the server) | part 4 |
| SEC-SPREAD | answered: (a) applied: spread in an authority-only stream, cosmetic tracers corrected by the hit | part 4 |
| MODES-3 | answered: (a) applied: N = 48 in every mark | parts 2, 3; budgets table |
| R1-XT-OQ1 | answered: the Worker casts the cursor ray against the state it published and the command carries a world aim point; how the page's ray crosses is ADR 0002's | part 5 |
| R1-XT-OQ3 | answered: the interpolation buffer lives in the Worker | part 7 |
| R1-XT-OQ4 | answered: E3; correctness never rests on cross-target identity, since landings are server events; a desync is first a defect of the trajectory function (PM-0004-73), and E3b is kept per projectile kind only | part 6 |
| R1-XT-OQ5 | answered: command stamping, the input buffer and the clock from own pings; tick nudging and sub-tick stamps stay open | part 5; OQ-0001-6, OQ-0001-7 |
| R1-XT-OQ6 | answered: `Join` and `JoinAccepted` carry the content hash, the snapshot is not the block, divergence is counted not hashed, a development reload message only if ADR 0005 keeps it | part 6; message catalogue |
| R1-XT-OQ7 | answered: no whole-world replay; ADR 0004 may drop R1-ECS-REC1 mark 3 | part 4 |
| R1-XT-OQ9 | answered: remote soldiers carry stance flags, weapon id and aim, and action starts as cosmetic events | part 6 |
| R1-XT-OQ11 | answered: records name kind and index, the generation on entry; the header carries a 32-bit tick, other ticks are 16-bit offsets | part 6 (Wire widths) |
| R2-SYNC-REC1 | adopted | part 6 |
| R2-SYNC-REC2 | changed: an aim point beyond the weapon's range is clamped to it, not refused, so it leaves mark 3's forged set (r2-netcode.md line 2062; a top-down cursor reaches about 28 m, 44 m with the ADS pan, R2-INT-F18, past the Beam Katana's 3.6 m and the Molotov's 0, LEGACY_TUNING.md:181); a command's tick must be strictly newer than the last one run, not only "not older" (line 2044; equal ticks allow a sustained speed hack); the snapshot also acknowledges the newest command received | part 5 |
| R2-SYNC-REC3 | adopted, with SEC-SPREAD (a); abilities per ABL-PREDICT | part 4 |
| R2-SYNC-REC4 | changed: the buffer lives in the Worker (R2-XT-OQ2), and its 2–5 interval bound and marks are the one bound and mark R2-XU-OQ3 asks for | part 7 |
| R2-SYNC-REC5 | changed: the server's estimate adds the command's buffer wait and half a tick for the page's blend to R2's RTT plus delay (Source's run-on-arrival model leaves both out); the RTT is client-inflatable, an accepted risk the cap bounds, with quinn's RTT and the ping RTT logged side by side; the per-command log goes to a per-match file, never the log stream; the cap value stays open | part 8; OQ-0001-5 |
| R2-SYNC-REC6 | adopted: E3, with E3b only per projectile kind (a desync is first a defect of the trajectory function, PM-0004-73); blasts on the timeline of the entity they hit | parts 6, 7 |
| R2-SYNC-REC7 | adopted | parts 4, 6 |
| R2-SYNC-REC8 | adopted; the Worker casts the ray | part 5 |
| R2-SYNC-REC9 | adopted | parts 3, 14 |
| R2-BUD-REC1 | changed: the snapshot half (30 Hz) stands; the tick half is replaced by TICK-30; inputs repeat every unacknowledged command up to the cap (R2-SYNC-REC2) instead of 3, delta-coded (its U2, adopted at once, since part 5's command is about twice its 8 B input); marks restated at 30 Hz and against P2 and P3; its Shabzon mark (mean delivered fire rate within 1 % of 13.9 shots/s at the chosen tick, r2-netcode.md:2324–2325) is a sim mark, carried by ADR 0004's mark S4 (one time representation holds every rate, which meets R1-ABL-REC3's 1 % for the Shabzon) | parts 2, 5; budgets table; ADR 0004 |
| R2-BUD-REC2 | changed: its precision mark "decoded positions within 1 cm and angles within 0.01° of the server's values" (r2-netcode.md:2341) cannot pass for pitch, sent in 10 bits of 0.18° steps (line 1748); restated as positions within 1 cm, yaw within 0.01° (a 16-bit step is about 0.0055°, line 2263) and pitch within one 0.18° step (proposed: the field's own resolution); the hard cap proposed at 256 kbps; its mean and p99 are judged in R2's estimate scene, where it set them (lines 2339–2340), and the stress scene is held by the cap | part 6; budgets table |
| R2-BUD-REC3 | adopted, with one cap rule (R2-XU-OQ5) | part 6 |
| R2-BUD-REC4 | changed: the interpolation bound follows R2-SYNC-REC4 (R2-XU-OQ3); the rewind cap follows OQ-0001-5's rule (Mustafa, 2026-11-03: the honest rewind the proof test measures at P2, rounded up; its value from the proof test) and the history keeps the cap plus a margin, not 1 s (R2-XU-OQ7); the input buffer and the clock are adopted; need: VISION_V2 §4 only | parts 5, 7, 8 |
| R2-BUD-REC5 | adopted; need: VISION_V2 §4 only | part 10 |
| R2-BUD-REC6 | changed: restated at 30 Hz, its reason corrected (r2-netcode.md:2402–2403, carry-forward 2), its "the rule does not change" replaced by TICK-30 | parts 2, 3; budgets table |
| R2-INT-REC1 | adopted | part 9 (a) |
| R2-INT-REC2 | adopted | part 9 (b) |
| R2-INT-REC3 | adopted: the pass serves the bots and hides by sight only if R2-INT-OQ1's rule asks; its 5 % is part of ADR 0004's sim step share | part 9 (c) |
| R2-INT-REC4 | adopted | part 9 (d) |
| R2-INT-REC5 | adopted | part 9 (e); message catalogue |
| R2-INT-REC6 | adopted | part 9 (f) |
| R2-INT-REC7 | changed: not built; a spectator profile is added only if Mustafa wants spectators (R2-XU-OQ17); no VISION_V2 §6 item names them | part 9 |
| R2-TRN-REC1 | adopted; its load mark restated at 30 Hz (30 input datagrams per second per session) | part 10; budgets table |
| R2-TRN-REC2 | adopted, with one cap rule | parts 6, 10 |
| R2-TRN-REC3 | adopted; tokio-tungstenite picked, since the room serves no HTTP | part 10 |
| R2-TRN-REC4 | changed: a third, loopback backend for the local server (SLICE-ORDER condition 1) | part 10 |
| R2-TRN-REC6 | adopted; need: VISION_V2 §4 only | part 10 |
| R2-ROOM-REC1 | adopted; the fresh sim per match also resets the player records (UPGRADE-SCOPE) | part 11 |
| R2-ROOM-REC2 | adopted; a panic on the tick thread ends the match and exits the process non-zero (OQ-0001-18, answered (a) by the Advisor, 2026-11-03) | part 11 |
| R2-ROOM-REC3 | adopted, with R2-ROOM-OQ2's signature scheme | part 11 |
| R2-ROOM-REC4 | adopted | part 11 |
| R2-ROOM-REC5 | adopted; code length and access stay open | part 11; OQ-0001-11 |
| R2-ROOM-REC6 | adopted | part 11 |
| R2-ROOM-REC7 | adopted; the file format and validation are ADR 0005's | part 11 |
| R2-ROOM-REC8 | adopted; where the secret finally lives is R2-ROOM-OQ11 (ADR 0006); the SameSite=Strict cookie needs the client host and the lobby on one registrable domain (ADR 0006) | part 11 |
| R2-SYNC-OQ1 | answered: TICK-30 and part 2 (30 Hz tick and snapshots); the marks are restated at 30 Hz | parts 2, 6–8 |
| R2-SYNC-OQ2 | answered in part: the cap follows OQ-0001-5's rule (Mustafa, 2026-11-03), not a fixed 200 or 250 ms; its value is set when the proof test reports | part 8 |
| R2-SYNC-OQ3 | open: OQ-0001-6 | part 5 |
| R2-SYNC-OQ4 | answered: independent entity-group datagrams, deltas against one baseline, acknowledged per group | part 6 |
| R2-SYNC-OQ5 | spike: the netcode proof test measures corrections next to movers (R2-SYNC-REC7 mark 3); the collision rule itself is a design question (R2-XT-OQ13) | What a spike must prove |
| R2-SYNC-OQ6 | open: OQ-0001-8 | part 6 |
| R2-SYNC-OQ8 | open: OQ-0001-9 | part 8 |
| R2-SYNC-OQ9 | open: OQ-0001-9 | part 8 |
| R2-SYNC-OQ10 | open: OQ-0001-4 | part 4 |
| R2-SYNC-OQ11 | answered: SEC-SPREAD (a) | part 4 |
| R2-SYNC-OQ12 | spike: the netcode proof test (linear first; Hermite only on artefacts) | part 7 |
| R2-SYNC-OQ14 | answered: no recommendation rests on the unread Valve pages; the victim's side is answered by OQ-0001-5's rule (Mustafa, 2026-11-03: beyond the cap, the victim's view wins) | part 8 |
| R2-SYNC-OQ15 | answered: beyond the cap, the victim's view wins (OQ-0001-5, Mustafa, 2026-11-03); inside it the proof test records the "hit after cover" window (the netcode checklist) | part 8 |
| R2-BUD-OQ1 | answered: TICK-30 sets the rate; the unread shipped rates decide nothing here | part 2 |
| R2-BUD-OQ2 | answered: no recommendation rests on the unread Source defaults | part 7 |
| R2-BUD-OQ3 | spike: the netcode proof test records each browser's `maxDatagramSize` | part 6 |
| R2-BUD-OQ4 | answered: the protocol holds ±327.68 m and 0–40.95 m at 1 cm; a larger map adds a bit or uses 2 cm once LOOP_V2 §9's map size [OPEN] is set | part 6 |
| R2-BUD-OQ6 | answered: MODES-3 (a) | Context |
| R2-BUD-OQ7 | spike: the netcode proof test (the same question as R2-SYNC-OQ12) | part 7 |
| R2-BUD-OQ8 | answered: E3; E3b only for a projectile kind that still desyncs once the trajectory function holds (PM-0004-73) | part 6 |
| R2-BUD-OQ9 | spike: the netcode proof test measures encoding per client | budgets table |
| R2-BUD-OQ10 | spike: the netcode proof test (R2-TRN-REC6's marks) | What a spike must prove |
| R2-BUD-OQ11 | open: OQ-0001-13 | Open questions |
| R2-INT-OQ5 | spike: only if R2-INT-OQ1's rule asks for sight hiding; the pass's settings and cost are measured in ADR 0004's sim core spike (its 5 % is ADR 0004's number) | part 9 (c) |
| R2-INT-OQ6 | open: OQ-0001-12 | part 9 (f) |
| R2-INT-OQ7 | answered: the hysteresis and margin values are data, set from R2-INT-REC1 marks (a) and (b) when interest management is built in slice 3 | part 9 (a); Migration plan, step 5 |
| R2-TRN-OQ1 | spike: the netcode proof test logs each browser's negotiated draft; then ADR 0002's recurring beta-channel run | What a spike must prove |
| R2-TRN-OQ2 | spike: the netcode proof test with UDP blocked | What a spike must prove |
| R2-TRN-OQ3 | spike: the netcode proof test (R2-TRN-REC2 mark 1) | part 6 |
| R2-TRN-OQ5 | spike: the netcode proof test picks the crate | part 10 |
| R2-TRN-OQ6 | answered: qmux is not adopted; it is re-assessed only if the thin interface needs more than one ordered channel over WebSocket | part 10; Options Q17 |
| R2-TRN-OQ7 | open: OQ-0001-13 | Open questions |
| R2-TRN-OQ8 | spike: the netcode proof test, measured on the client side | What a spike must prove |
| R2-TRN-OQ9 | answered: no transport decision needs the unread page | Sources |
| R2-ROOM-OQ1 | spike: the netcode proof test (R2-ROOM-REC2's marks) | part 11 |
| R2-ROOM-OQ2 | answered: the security review's scheme (asymmetric signature, one pinned algorithm, token type, key id, signature before the cache, a bounded cache), accepted with this record; key storage waits on the security baseline (ADR 0006) | part 11 |
| R2-ROOM-OQ8 | open: OQ-0001-13 | Open questions |
| R2-ROOM-OQ10 | open: OQ-0001-11 | part 11 |
| R2-XU-OQ1 | answered in part: the cap follows OQ-0001-5's rule (Mustafa, 2026-11-03), not a fixed 200 or 250 ms; its value is set when the proof test reports | part 8 |
| R2-XU-OQ2 | spike: the netcode proof test measures how far behind the server's present the client's view is when its command runs, with each shot's RTT, delay, buffer wait and blend | part 8 |
| R2-XU-OQ3 | answered: 2 to 5 intervals, starting at 3, with R2-SYNC-REC4's marks | part 7 |
| R2-XU-OQ4 | answered: every unacknowledged command up to a cap of 8 (data), the repeats delta-coded, within 48 kbps; the real size is measured by the proof test | part 5; bandwidth estimate |
| R2-XU-OQ5 | answered: min(the smallest measured `maxDatagramSize`, 1,150 B), 1,000 B in the load until measured | part 6 |
| R2-XU-OQ6 | answered: the first full state over a reliable stream, deltas after its acknowledgement; one join mark, a complete world within 300 ms at P2 | part 6; What a spike must prove |
| R2-XU-OQ7 | answered: the history keeps the cap plus a margin, at most 1 MB; the load is sized at 700 shots per second | part 8 |
| R2-XU-OQ8 | answered: settled by the glossary (one server tick budget, two 25 % shares), restated at 30 Hz | part 3 |
| R2-XU-OQ10 | answered: own pings and acknowledgements; browser counters only where `getStats()` exists | parts 5, 10 |
| R2-XU-OQ11 | answered: one guard per direction: `outgoingMaxAge` on client inputs, the non-waiting `send_datagram` on the server | part 10 |
| R2-XU-OQ12 | answered: one named set, P0–P4 and B1 | part 13 |
| R2-XU-OQ13 | answered: MODES-3 (a) | Context |
| R2-XU-OQ15 | spike: the netcode proof test measures the record sizes | bandwidth estimate |
| R2-XU-OQ16 | answered: Fiedler's articles are cited as practitioner articles, behind specifications and shipped-game code (the README's order); the one rule here resting on them, three intervals of interpolation, is measured by the proof test | part 7 |
| R2-XU-OQ18 | answered: OQ-0001-14 (a), by the Advisor (2026-11-03), whom r2-netcode.md:3268 left it to: a VISION_V2 §3 or §4 target counts like LOOP_V2, written "need: VISION_V2 §4 only" and listed in docs/adr/README.md, for R2-BUD-REC4, R2-BUD-REC5 and R2-TRN-REC6; R2-BUD-REC3 traces to §6.1; R2-INT-REC7 is not built | parts 7, 10; Open questions |
| R2-XT-OQ1 | answered (= R1-XT-OQ1) | part 5 |
| R2-XT-OQ2 | answered (= R1-XT-OQ3) | part 7 |
| R2-XT-OQ3 | answered (= R1-XT-OQ4) | part 6 |
| R2-XT-OQ5 | answered (= R1-XT-OQ5); its open parts are OQ-0001-6 and OQ-0001-7 | part 5 |
| R2-XT-OQ6 | answered (= R1-XT-OQ6) | part 6; message catalogue |
| R2-XT-OQ7 | answered (= R1-XT-OQ7) | part 4 |
| R2-XT-OQ8 | answered (= R1-XT-OQ9) | part 6 |
| R2-XT-OQ11 | answered (= R1-XT-OQ11) | part 6 |
| R2-XT-OQ14 | answered: every R2 mark restated against a named profile | part 13 |
| R3-XT-OQ1 | answered (= R1-XT-OQ3) | part 7 |
| R3-XT-OQ2 | answered (= R1-XT-OQ9) | part 6 |
| R4-XT-OQ1 | answered (= R1-XT-OQ1) | part 5 |
| R4-XT-OQ3 | answered (= R1-XT-OQ7) | part 4 |
| R5-XT-OQ2 | answered (= R1-XT-OQ3) | part 7 |
| R5-XT-OQ10 | answered (= R2-XT-OQ14) | part 13 |

## Sources
Line numbers are at commit 9e7db28; the research files do not change in this PR.
- `docs/research/r2-netcode.md`: the header and TL;DR (lines 1–76); Options, Brief questions 1–5 (lines 1606–1975),
  with the worked bandwidth estimate (lines 1731–1792); Recommendations, Brief questions 1–5 (lines 1977–2895), with
  the network profiles (lines 1987–1992) and the room control messages (lines 2886–2890); Open questions: the units'
  (lines 2896–3116), the cross-unit questions R2-XU-OQ1–OQ18 (lines 3118–3269), the shared questions (lines
  3271–3320), the cross-topic questions R2-XT-OQ1–OQ15 (lines 3321–3413), the pointers (lines 3414–3531) and the
  recommendations that hinge on a source not read (lines 3532–3546); Findings R2-SYNC-F17 (line 230) and R2-TRN-F35
  (lines 1268–1272).
- `docs/research/r1-simulation-core.md`: Recommendations, unit tick, R1-TICK-REC1–REC5 (lines 2009–2116); unit
  determinism, R1-DET-REC1 (lines 2129–2145) and R1-DET-REC4 (lines 2184–2207); R1-ECS-REC3 (lines 1973–1990); unit
  boundary, R1-BND-REC1–REC6 (lines 2252–2339); R1-ABL-REC4 (lines 2421–2446); R1-DATA-REC5–REC7 (lines 2542–2594);
  Open questions R1-ECS-OQ3 (lines 2619–2621), R1-TICK-OQ1–OQ9 (lines 2640–2677), R1-DET-OQ6 and OQ9 (lines 2697–2709),
  R1-BND-OQ8 (lines 2745–2746), R1-ABL-OQ4 to OQ8 (lines 2766–2780), R1-XU-OQ2 (lines 2848–2853), R1-XT-OQ1–OQ11
  (lines 3015–3083); the shared questions ABL-PREDICT, SEC-SPREAD and MODES-3 (lines 2967–2996).
- `docs/research/r6-infrastructure.md`: R6-HOST-REC2–REC4 (lines 645–701), R6-COST-REC1 (lines 703–719),
  R6-OBS-REC1–REC2 (lines 729–752), R6-TEL-REC1 (lines 784–811).
- `docs/research/r3-rendering.md`: R3-CHAR-REC3; R3-XT-OQ1 and OQ2 (lines 1424–1436).
- `docs/research/r4-physics-navigation.md`: R4-LOS-REC3; R4-FLOORS-REC2 (from line 925); R4-XT-OQ1 and OQ3 (lines
  1168–1188).
- `docs/research/r5-toolchain-quality.md`: R5-TEST-REC4 and REC5 (lines 1454–1495); R5-XT-OQ2 (lines 1971–1977) and
  OQ10 (lines 2016–2020).
- `docs/research/GLOSSARY.md`: §1 Tick budgets (lines 46–264), §2 Modes and scale (lines 265–394), §3 The stress
  scene (lines 395–482), §4 Prediction and random streams (lines 483–558), §5 and §6 for previews, certificates and the
  security baseline (lines 560–725), and §8 (the foundation, the netcode proof test, the 60 Hz margin, and its closing
  note on TICK-30).
- `docs/research/README.md` (the answered questions and the shape of a topic).
- `docs/VISION_V2.md` §1–§6; `docs/LOOP_V2.md` §2–§4, §7–§10; `docs/EDITOR_V2.md` §3; `docs/LOOK_V2.md` §3–§4.
- `docs/STATUS.md`, "Decisions pending": the stack (the drafts brief's settled inputs), SLICE-ORDER, MODES-3,
  PREVIEW-WALL, SEC-SPREAD, ABL-PREDICT, BASELINE-WHEN, TICK-30, the five carry-forwards, SPIKE-SCOPE, R7-MARKS and
  the ADR-001 entry; UPGRADE-SCOPE as Mustafa wrote it on 2026-10-31 (recorded in STATUS with that day's decisions).
- `CLAUDE.md`, "The v2 rebuild", and `docs/V2_PHASE0_BRIEF.md` §0 (line 9): the stack's netcode part as decided (our
  own netcode: server authority, WebTransport with a WebSocket fallback).
- `docs/LEGACY_INVENTORY.md`: the marks and the rows CS1, CS7, CS11, GC1, GC2, GC3, GC5, GC13, GC15, GP2, GP13, GW1,
  GW17, GN4, GN8, CD5 and CD11.
- `docs/adr/0000-template.md`.
