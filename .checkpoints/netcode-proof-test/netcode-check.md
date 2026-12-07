# Netcode check: eight answers for Mustafa's Advisor

netcode-architect, 2026-12-07 (his word to answer the eight questions; due Wednesday 9 December). Read only: main at
ddf117cf (read with `git show`), this branch's plan.md rev 3.3, replan.md (NPT-TRIM), replan-marks.md, u4-report.md,
the card, for-advisor.md, `spikes/netcode-proof/ops/runs/R1.md` and the spike's code.
**Complete: Q1 to Q8, the facts not confirmed and the closing section.** The verifier's spot-check: PASS
(verify-netcode-check.md); its one Medium (dates and R1's browser legs after NETCODE-SIMPLIFY) fixed.

How to read it:
- Nothing has run on a server yet. Every R2, R3 or R5 result below is what that run will show if it passes. Dates:
  by his NETCODE-SIMPLIFY (b) of 2026-12-07 19:41 UTC (history.md:9453) R1 runs from one run script he starts himself,
  once it is READY and he has approved it (not before Tuesday 8 December); R2 runs the same way, then R3 and R5; the
  close moves past Friday 18 by as many days as R1 slips.
- L1 is the link simulator on simulated time in this container, with the real room code and 48 headless clients in one
  process; its results exist today. RS is the reference server (one Hetzner CCX23). LG is the load machine.
- Marks: "-21" is ADR 0001's PM-0001-21. "Moved" means the re-plan (NPT-TRIM, 2026-11-22) took the mark out of this
  test and gave it to a slice of the real game.

## Q1. Measured at 48, shown on a simulated stand-in, or not yet tested

- If R2, R3 and R5 pass, they prove the server's side of the wire at 48 clients with numbers: what the server spends to
  encode, filter, rewind and send, the bandwidth both ways, memory, rooms sharing a machine, and how the link behaves
  under loss on both transports.
- "Proven" means the design at this load, on throwaway code: the stand-in sim, protocol, room and client stay in
  `spikes/`, so the game's own crates get their numbers again at Slice 6.
- The stand-in sim has movement and hitscan only, with bots as remote protocol clients (no bot AI, navigation or sight
  pass). So the whole tick (-4) and rooms per machine stay "stand-in" or "a lower bound" until Slice 6.
- Everything the player feels has left the test: prediction, drawing others in the past, the clock, hits registering
  as seen, the rewind cap and Mustafa's Brave check. They go to Slice 1's change-sets 7 (Lag) and 8 (Shoot), and to
  Slice 3. Line-of-sight hiding is in no run.

| ADR 0001 part | Numbers at 48 (the run; if it passes) | Only with the stand-in | On paper until |
|---|---|---|---|
| 1 Authority | forged commands and lag switches change nothing (-21: PASS on L1, 13 planted bugs caught); a never-acking client cannot grow the server (-22: PASS on L1) | the outcomes decided are the stand-in's (movement, hits) | floods and fuzzing (-25, -34): the security baseline; economy outcomes: Slice 4 |
| 2 Tick rule | 30 Hz throughout | | the 60 Hz margin (-39, -40, -63): Slice 6, real sim |
| 3 Tick budget | the server-only share and its parts on one vCPU: encode (-6), rewind cost (-7), interest (-8), enclosures (-9), growth at 24, 36, 48 (-10), transport (-11), the loop (PM-0004-67): R2 | the whole tick (-4, marked STAND-IN) and the sim share (-5's other half) | the real total: Slice 6 |
| 4 Prediction | | | all moved (-41 to -44, -60, -62): Slice 1 CS7 and CS8; online: Slice 3 |
| 5 Commands, time, aim | upstream (-13, R2 at P2 and P4); commands arrive in time, counted once (-20: PASS on L1; R3 at P3); counter wraps (-58, L1) | | aim at height (-51): CS8, then Slice 3; the clock (-47: PASS on L1, moved to CS7); command timing (OQ-0001-6): Slice 3 |
| 6 Snapshots, events | downstream (-12, R2; its estimate-scene half waits for carry 93, as -2's check of that scene fails today), datagram cap (-14), decoded equals the server's (-17: PASS on L1 at P0, P2, P3; R3), loss bursts heal (-18, R3, both transports), mid-match join (-19), throttle and bottleneck (-23, -24), datagrams in time (-37): R2, R3 | record sizes and encode cost are for the stand-in's records | projectile flight or E3b (-54): CS9; Safari's datagram size: later |
| 7 Interpolation, clock | | | all moved (-45, -46, -61, -47): CS7, CS8 |
| 8 Lag-compensated hits | the server cost: all 700 shots a second rewound, history size (-7, R2, at a 2,000 ms history) | against the stand-in's hit volumes | hits as seen (-48), the cap's value (-49, OQ-0001-5), the cheat bound (-50): Slice 3 |
| 9 Interest | costs only: region query and packing under the cap (-8), enclosure test and re-flood (-9): R2 | | correctness (reader client, byte audit): Slice 3; 0 pop-in frames: Slice 5; sight hiding (9 c): Slice 2 (bots), Slice 3 (network) |
| 10 Transport | transport threads at 48 (-11), panics contained (-26, -59), both transports give one server state (-30), WebSocket stalls (-31's LG part), one-shot actions (-38), NewReno against Cubic (-24): R2, R3 | | browser legs rough until R8 (-28, -29, -36); Safari: later; the second crate, one build on four browsers (-32), RTT agreement (-33): Slice 3 |
| 11 Rooms, lobby, bots | room start (-16), memory flat (-15), 8 rooms share RS fairly (-27, PM-0006-13), rooms per VM counted at 48 (PM-0006-14): R2, R5 | rooms per VM: sim padded to its 8.33 ms ceiling, so a lower bound until Slice 6 | lobby, tokens, reconnect, private rooms: Slice 3; server-side bots: Slice 2 |
| 12 Upgrades, buying, drops | | | Slice 4 (the stand-in has no economy) |
| 13 Network profiles | -3: PASS on L1 (P1 to P4, B1); R1 to R3 probe the real path | | Mustafa's PC leg: Slice 3 |
| 14 The proof test | its 52 kept marks | | its 29 moved marks; the crate pick (one crate built), the rewind cap, command timing, E3b: later |

Sources: ADR 0001 parts 1-14 (main, lines 117-611), its "What has no measurable mark here" (lines 1684-1700) and its
migration plan (lines 1768-1813); replan.md, "Kept units", "Runs" and "What changes"; replan-marks.md §1 (the 81 marks
and their destinations: CS6-CS9 = Slice 1's change-sets, S3, S6, SB, RP) and §2 (52 kept, 29 moved; flag F10 on the
estimate scene); u4-report.md:69-77 (the L1 verdicts); plan.md §4.3 E1 and §4.6 (the stand-in sim and its 2.80 ms
top-up); `crates/room/src/interest.rs` (region grid, area flood, accumulator; no sight pass).

## Q2. What would confirm 16 a team, and what would make me say 12

- Three sides of 16 each is in his words: 48 players on one map, then 24 against 24 after a knock-out. That the 16
  waits for the server runs to bear it out, with 12 to fall back on, is the question's premise: I find it
  nowhere on main or in this branch, and VISION_V2 §3 still names 12v12v12 or 24v24 as the decided goal.
- The confirmation is R2 (three 30-minute soaks at 48 on one vCPU), R3 (behaviour at 48) and R5 (rooms per machine);
  their load already is three teams of 16 in one fight. It confirms the netcode; the sim's own fit is Slice 6's.
- I would say 12 if R2 fails at 48 for a cause that grows with players (the server-only share, the whole tick, the
  per-client cap or memory), or if R5's count makes the fleet too dear: money, so his call.
- 12 has no confirming run: R2 runs 36 only to judge how cost grows (-10), and R5's 36 search moved to Slice 6. A 36
  bar after a fail would be a new mark, his to set. No mark assumes two teams; three teams is the harder case.

Sources: his words in main's DECISIONS.md: TEAM-SIZE (line 190: "48 stays 48: the 16 knocked-out players split 8 and 8,
making two teams of 24"), SPLIT-TEAMS (line 233), LEVEL-C12 (line 130); LOOP_V2 §2 ("[DECIDED] … The target is
12v12v12 to 16v16v16, possibly more"; "[DEFAULT] … The prototype starts at 4 per team and scales after the scale
test"); VISION_V2 §3 (the goal line and its 2026-12-02 note); ADR 0001 lines 1470-1473 (the stress scene: three teams
of 16, 15 big vehicles, 300 projectiles) and the rows PM-0001-2, -9 (768 enemy pairs at 16v16v16, against 576 at
24v24) and -10 (lines 1589, 1597, 1598); replan-marks.md row -10 and row PM-0006-14 (its N = 36 part moved); ADR 0006
PM-0006-17 (labelled "24v24", but its formula counts players and vehicles, not teams); ADR 0004 PM-0004-52 (both
team shapes).

## Q3. Above 48: the first limits at 64 players and at 96

- No run goes above 48 (64 is Slice 6's headroom run; 96 is nowhere), so this is my arithmetic on the drafts' own
  ceilings, not a measurement.
- At 64 the first line crossed is the bandwidth mean: 183.7 kbps a client with everyone in view, against the 160 kbps
  mean bar (the 256 kbps hard cap still holds). Next, the sight pass, if a pair costs what its budget allows at 48:
  2.2 to 3.0 ms against 1.67. The server-only share still fits: 4.9 to 6.5 ms of 8.33 (7.5 on a re-flood tick).
- At 96, in a centre fight: 265.6 kbps a client, over the 256 kbps cap (far enemies then come less often, by design);
  the server-only share 7.3 to 14.8 ms against 8.33 (a re-flood tick adds 1.0 ms, as at 64: 8.3 ms at the low end, just
  under, and over above it); the sight pass 5.0
  to 6.7 ms. -10's result in R2 gives the cost per client per entity seen, which says where in those ranges we land.
- 64 needs its headroom run and the sight pass measured. 96 needs work no draft holds (my proposals): encode each
  entity once and share it across clients or the three free vCPUs, tighter interest, a cheaper sight test (a
  precomputed table, or the pass spread over ticks), and the budgets set again for 96, an ADR change.

Sources: ADR 0001 line 25 (the N = 64 headroom run), its budgets table (downstream: mean at most 160 kbps in R2's
estimate scene, 256 kbps hard cap) and its test plan (soaks "2 to 64 players", lines 1828-1831); ADR 0002 PM-0002-76
(slice 6, "N = 64 labelled headroom"); r2-netcode.md lines 1736-1782 (the per-datagram costs and the formula:
65 + 16 + (P − 1) × 7.5 + V × 9.4 + 9 B a snapshot, where the 65 B holds the 57 B of IPv4, UDP, QUIC and WebTransport
overhead and an 8 B header, plus 15.8 × P B a second of events; the 64 row's 183.7 kbps); GLOSSARY.md lines 53-80 (the
30 Hz ceilings: encode 2.40, rewind 0.47, interest 0.70, pairs 0.08, re-flood 1.00 ms; its linear N = 54 check);
R2-INT-F20 (enemy-pair counts). Mine: the low ends scale each ceiling with N ÷ 48, the high ends with
N × (N − 1) ÷ (48 × 47) (every client sees everyone); at 96, V = 27 (24 squads plus 3 harvesters, r2's rule), 1,056 B
a snapshot before events against the 1,067 B cap, 1,107 B with them, and too big for one 1,000 B datagram; the sight
pass 1.67 ms × enemy pairs ÷ 768 (1,024 to 1,365 pairs at 64, 2,304 to 3,072 at 96).

## Q4. The proven techniques: what we copy, what we change, what is ours

- Six of the nine follow shipped games closely, as read in their released source code: server authority, prediction
  with replay and interpolation in the past (Quake III), snapshots sent as changes from the client's last confirmed one (Quake III),
  rewind for hitscan (Source), and input redundancy (Quake III).
- Three are changed. Interest uses a circle sized from the top-down camera where Quake III and Source use visibility
  sets, plus Fiedler's byte-budget accumulator (an article's demo, not a shipped game). Server-side hiding adds
  per-pair sight from the eyes; the one write-up read (VALORANT's, 10 players) moved from per-pair rays in a prototype
  to a precomputed table. Congestion uses a per-client cap and priority order; the shipped references only set a rate.
- Ours, with no shipped game behind it: the WebSocket newest-snapshot-only budget, eye-height sight hiding at 48, the
  world aim point, spread known only to the server, projectile flight identical on Wasm and native, and WebTransport.
- Overwatch's talks (video only) and Valve's developer wiki (HTTP 403, again today) stay unread, so nothing here rests
  on them.

Sources, one technique a line (r2 = docs/research/r2-netcode.md on main):
- Server authority: as shipped. Quake III and Source decide everything on the server from client commands (r2
  R2-SYNC-F8, F28); Fiedler quotes Sweeney, "The Server Is The Man" (R2-SYNC-F12). We also refuse client hit reports
  (r2, option 3.5 C rejected).
- Prediction with reconciliation: as shipped. Quake III re-runs every unacknowledged command on the newest server state
  with the server's own movement code, and suggests skipping it when they match (cg_predict.c, R2-SYNC-F13); smoothing
  as Quake III's fading error and Fiedler's 2 m snap (F15, F16). Changed: own player only; pickups and abilities not
  predicted, where Quake III predicts pickups (F17).
- Interpolation: as shipped. Others drawn in the past, linear, placed on teleport and first sight (Quake III,
  R2-SYNC-F23 to F25); 3 snapshot intervals by Fiedler's two-lost-packets rule (F21, R2-BUD-F32). Changed: the delay
  adapts within 2-5 intervals, and extrapolation stops after one interval (Source extrapolates by default, F26).
- Delta against the last acknowledged snapshot: as shipped. Quake III's 32-frame ring, a delta from the client's last
  reported frame, a full snapshot when it has none (sv_snapshot.c, R2-SYNC-F8, R2-BUD-F24, F25); Fiedler's baseline
  rule (F7). Changed: a snapshot splits into datagrams that each decode alone, as QUIC datagrams cannot fragment
  (R2-BUD-F6), where Quake III fragments its own packets (R2-BUD-F27).
- Rewind for shots: as shipped in Source. The command's tick minus the interpolation delay, the client's tick trusted
  only within 200 ms of the server's estimate, a rewind cap (`sv_maxunlag`) of 1 s, no rewind for bots
  (player_lagcompensation.cpp, R2-SYNC-F28 to F32); shipped Quake III had none (F27). Changed: a tolerance of one
  interval (33 ms), the estimate adds the input-buffer wait and half a tick, and the cap comes from the measured honest
  rewind (OQ-0001-5).
- Interest management (by region, then ranked to fit a per-client byte budget): changed. Quake III and Source cull by visibility sets,
  not a region (R2-INT-F1, F8); our circle from camera data has no read shipped source (Unreal's relevancy docs were
  not read). The budget is Fiedler's priority accumulator (R2-BUD-F34; r2 tiers Fiedler "other"); Quake III slows the
  whole stream instead (R2-SYNC-F10); Valve's own library sets a per-connection rate (R2-BUD-F31).
- Server-side hiding: changed. Enclosures use Quake III's area flood numbers, compared in constant time (R2-INT-F4), as
  shipped. Per-pair sight from the soldier's eyes with a 190° cone is ours at 48. VALORANT's write-up: per-pair rays
  in its first prototype, a precomputed table in the shipped system, for cost (Q5's sources).
- Input redundancy: as shipped, widened. Quake III repeats the commands of 1 earlier packet by default (`cl_packetdup`,
  at most 5), each delta-coded against the one before (R2-SYNC-F18, F10); Fiedler sends every unacknowledged input
  (F18, R2-BUD-F35). Ours: every unacknowledged command up to 8, delta-coded, plus a press counter per button.
- Congestion handling: changed. The shipped references set a rate (Quake III's 3,000 B/s, F10; Valve's 256 KiB/s
  clamp, R2-BUD-F31). Ours: the per-client cap through the accumulator, then 20 Hz snapshots, never a blocking send,
  quinn's NewReno or Cubic picked by R3 (-24) (R2-TRN-REC6, R2-BUD-REC5; the window can fall to 2 packets, R2-TRN-F24).
- Ours, no shipped proof: the WebSocket budget (fix 1) and the Linux TCP model that sets its bars (Fiedler advises
  against TCP for games at all, R2-TRN-F22); the camera-sized circle; eye-height sight hiding; the world aim point,
  at most 80 bits (ADR 0001 part 5); spread on a server-only stream, where Source shares a seed with the client
  (R2-SYNC-F20); projectile flight bit-identical on Wasm and native (ADR 0004 PM-0004-73); WebTransport (r2 read no
  shipped shooter on it).

## Q5. His sight rule: its cost, enemies popping in around corners, and the fallback

- The premise holds: his VISION-RULE (version 2, 2026-11-26) settles R2-INT-OQ1: "the character's sight". ADR 0001
  has not taken it in yet (part 9 (c) still says "only if"); STATUS's follow-up says its cost at 48 is now due.
- Its cost at 48 is measured nowhere: no sight pass in the proof test or in main's crates, and R2's stand-in does not
  budget it; only R5's padding covers it. Its mark is ADR 0004's PM-0004-52 (at most 1.67 ms). The sight check is built
  with Slice 2's bots; which build measures it at 48 is not known yet.
- Pop-in at 100 ms, by my arithmetic and not measured: an enemy who walks into view arrives in time; when the player
  steps out or turns his cone, the enemy shows about 0.23-0.33 s late at P2. The research's look-ahead of one round
  trip would then be too short. My proposal: reveal early by about 0.33 s and let the client hide exactly by its own
  sight test; a cheat then sees that far round a corner. A pop-in mark at P2 settles it when hiding goes online.
- His rule says an enemy who leaves sight "is gone at once. No fade"; his later LEVEL-A6 (2026-12-02, in his Advisor's
  wording) says "enemies fade in and out in about 0.1 s". Both are on record; I do not rule between them.
- Fallback: none decided. The drafts name options: spread the pass over ticks (a later reveal), sight only through
  doors, windows and sight-blocking walls (B4), or enclosures only (B2: the screen hides, a memory reader does not).
  Outside them: a precomputed visibility table, VALORANT's route.

Sources: the rule: main's docs/archive/DECISIONS-to-2026-11-28.md lines 722-760 (version 2, points 1-5) and 481-486
(item 9, the eyes at face height), the file main's DECISIONS.md split it into; docs/adr/README.md line 183 (R2-INT-OQ1
answered); STATUS.md line 55 (the follow-up for ADR 0001 part 9 (c) and Q14); DECISIONS.md line 107 (LEVEL-A6). The
plan: ADR 0001 part 9 (c) and Q14 (B3, "pop-in at corners under latency"), part 7 (first appearances placed on the
delayed timeline); r2 R2-INT-REC3 (one pass per snapshot interval, several sample points, "a look-ahead of one RTT",
at most 1.7 ms at 30 Hz), R2-INT-REC1 (a) (the 0-pop-in mark), R2-INT-F20 (legacy JavaScript: 2.7-5.7 µs a check),
R2-INT-OQ5; ADR 0004 part 6 (the sim share: the visibility pass 1.67 ms; the 2.80 ms rest is projectiles, economy,
objectives, bot decisions, moments and events), part 13 (rays per tick with carried remainders) and PM-0004-52 (at
16v16v16 and 24v24); SPIKE_PLAN.md lines 222-224 (the stand-in's top-up), 100-112 (his decision of 2026-11-14: such
marks are measured on the real game at the first build that can show them) and its later milestones ("the visibility
pass with slice 2's bots"). Outside: Riot Games, "Demolishing Wallhacks with VALORANT's Fog of War"
(riotgames.com/en/news/demolishing-wallhacks-valorants-fog-war; a shipped game's own write-up; read 2026-12-07 through
a fetch summary only, so its quotes are unconfirmed): "less than 2% of server frame time (down from 50% in our first
prototype)"; boxes grown by velocity times a look-ahead "bigger than the expected ping time"; 5v5 at 128 ticks, over a
static map. Mine: one eye-to-body test may cost 0.36 µs (1,536 viewer-enemy pairs × 3 body points each tick in
1.67 ms) to 0.72 µs (768 pairs, if one test serves both directions); the delay is 50 ms up, 33-100 ms of input
buffer, up to one 33 ms tick, 50 ms down and the 100 ms interpolation delay before a newcomer is drawn (133-233 ms if
it were drawn on arrival); in it a player walks 1.5-2.1 m (6.3 m/s) or sprints 2.1-3.4 m (9-10.2 m/s: r2's interest
legacy facts, the target course's 9 m/s).

## Q6. Browsers, and how much worse the WebSocket fallback plays under loss

- What rides on each browser's WebTransport: connecting at all (the protocol is still a draft), the certificate pinned
  by its hash, the datagram size (the cap stays at 1,000 B until all four browsers report theirs) and each browser's
  own datagram API. Chrome and Firefox report no connection statistics, so the round trip comes from our own pings.
- Brave is not one of the four targets and nothing in docs/research covers it: not known yet. R1's Brave legs on his
  PC and its rough Firefox legs were planned for the laptop session; the run script's plan (NETCODE-SIMPLIFY (b)) decides
  which it keeps, and a dropped leg is named with why. Firefox is judged at R8. Safari moved to later: nothing here.
- Under loss, WebTransport skips a lost snapshot; WebSocket stalls until TCP resends it, about one round trip, or about
  300 ms when a timeout fires at P2 (the model). The bars: 250 ms of extra delay at p99 at P2 (-31); after a 1 s
  outage, 500 ms on WebTransport (-18), and on WebSocket the model's bound (half within 0.67 s, none over 6.9 s).
- Measured: nothing yet. R3 measures both; the browser part and the fast reconnect moved to Slice 3. The share of
  players who will land on WebSocket: not known yet; field data after Slice 3 settle it.

Sources: r2 R2-TRN-F2 and F4-F6 (drafts 02 and 07 in Chromium's QUICHE library and both Rust crates; that Chrome uses
that library is r2's inference; Firefox's and Safari's stacks were not read), F7 (Chrome 97, Firefox 114 with hash
pinning from 125, Safari 26.4; Edge mirrors Chrome), F8 (the datagram APIs), F9 (`getStats()` missing on Chrome,
throwing on Firefox), F11 (`requireUnreliable` not in Chrome), F12 (Safari can fall back to a reliable-only session
over HTTP/2 unless the page forbids it), F18 (`maxDatagramSize`), F21 and F22 (TCP's head-of-line blocking; Fiedler);
ADR 0001 part 10 (the newest-only budget; the model's median 1.12 s with a 64 KB stale buffer, 0.65 s with it), part 11
(the fast reconnect: 99 % within about 1.05 s), the rows PM-0001-18 (the bound: half within 0.67 s, at most 5 of 480
over 2.5 s, none over 6.9 s), -29, -31, -36 and the key's TCP model (retransmission timeout "about 300 ms at P2");
VISION_V2 §4 (the four targets; BROWSER-SET (a)); `spikes/netcode-proof/ops/runs/R1.md` lines 152-166 (the Brave legs as
planned before NETCODE-SIMPLIFY (b): one smoke session per transport, one pinned-certificate attempt, one fallback attempt); replan-marks.md rows -28, -29,
-31, -36. Three kinds of number, kept apart: the model's (0.65, 1.12, 0.67, 2.5, 6.9 s), the bars (250 ms, 500 ms) and
measurements (none yet). A web search of 2026-12-07 found no Brave source.

## Q7. My three biggest worries, and what settles each

1. **The 48-player numbers come from a light stand-in sim.** If the real sim (bot decisions, navigation, the sight
   pass, vehicles, abilities) misses its 8.33 ms share at 48, the tick, the 16-a-team promise and rooms per machine all
   move. Nothing measures the real sim at 48 before Slice 6: the sim core spike is no longer a separate test (his
   decision of 2026-11-14), and STATUS lists PM-0004-20's 48-soldier run as open with no change-set named. Settles it:
   the first real build that runs 48 soldiers through PM-0004-3 (the sim share) and PM-0004-52 (the sight pass), then
   Slice 6's budgets. When: no date; Slice 2's plan could name that build.
2. **Sight hiding is the costliest part of interest, unmeasured, and not yet in ADR 0001's text.** VALORANT's
   write-up says its first prototype took 50 % of server frame time for 10 players, and that before its precomputed
   table frame times doubled, from 128 back to 64 ticks (fetch summary); we would test up to 1,536 viewer-enemy pairs
   at 48. Settles it: PM-0004-52 on the real sim, a pop-in mark at P2 when hiding goes online (Slice 3), and an
   ADR 0001 edit that names the fallback before Slice 3's plan. When: Slices 2 and 3, undated.
3. **The feel half is no longer tested before the game is built.** Prediction, interpolation, the clock, the rewind
   cap and his Brave check all moved. The cap's own arithmetic is uncomfortable: at P2 the honest rewind is 233-383 ms,
   above the 200 ms cap the drafts started from, so a victim can be hit up to about 0.4 s after reaching cover (Source
   allows rewinds up to 1 s). Settles it: -41 and -42 in Slice 1's change-set 7, then -48, -49 and his checklist (-53)
   at Slice 3. When: change-set 7 is in Slice 1's list; Slice 3 is undated.

Sources: ADR 0001 lines 1484-1491 (the stand-in rule for -4), part 8 (the 200 ms cap that "would clip every honest
shot" and the 233-383 ms arithmetic) and PM-0001-41, -42, -48, -49, -53; ADR 0004 part 6, PM-0004-3, -52;
SPIKE_PLAN.md lines 100-112; STATUS.md lines 58 and 75 (PM-0004-20's 48-soldier run open, no change-set named);
ROADMAP.md, "Now: Slice 1"; replan-marks.md §1; r2 R2-SYNC-F28 (Source: the client's tick trusted within 200 ms,
`sv_maxunlag` 1 s); Riot's write-up (Q5).

## Q8. How many 48-player rooms one server holds, and what 100 players online cost a month

- Rooms of 48 on one server: not known yet. R5 measures it (PM-0006-14's count on one CCX23, the sim padded to its
  8.33 ms ceiling, so a lower bound until Slice 6), and R2 gives one room's tick. The plan's own figures: 8 rooms (the
  research's proposal; -27 tests exactly 8), 4 (R6's "case to budget", one per vCPU) and 2 (the marks' worst case:
  half a vCPU of tick plus a whole vCPU of transport per room). The padding caps the count near 15.
- Price, on today's numbers: CCX23 at 0.1386 EUR an hour × 730 hours = 101.18 EUR a month before VAT. Hetzner caps a
  month lower, read as 86.49 EUR on 2026-10-28 and found the same in NBG1 on 2026-12-07 (the verifier). The CPX32 and CAX21 are only load machines
  here; the plan has no capacity figure for them.
- Per 100 players online, with full rooms of 48 humans on a fully used server: 26.35 EUR a month at 8 rooms (22.52 at
  the monthly cap), 52.70 at 4 (45.05), 105.39 at 2 (90.09). Traffic fits the 20 TB each server includes at R2's
  3.16 GB per room-hour (8 rooms all month: 18.4 TB); rooms at the 256 kbps cap would add about 3 EUR per 100 players.
- A real fleet costs more per player: ADR 0006's goal case (a peak of 20 rooms, 6 on average, sized to the peak plus
  one server) is 4 servers at 8 rooms, 404.71 EUR a month (345.96 at the cap): about 140 EUR a month for each 100 players online on
  average (120). At 4 rooms: 6 servers, 607.07 EUR, about 211 (180). A room part-filled with bots costs the same as a
  full one, so the cost per human rises.

Sources: for-advisor.md, section "2026-12-07 06:4x UTC" (CCX23 0.1386, CPX32 0.0577, CAX21 0.0176 EUR an hour in FSN1
and NBG1); r6-infrastructure.md R6-HOST-F15 (CCX23 86.49 a month, 0.1386 an hour, read 2026-10-28), F16 (1.00 EUR per
extra TB), F17 (hourly billing with a monthly cap); ADR 0006 part 8 (the fleet formula ceil(20 ÷ rooms) + 1, A-2's
4 rooms, 8 rooms, the 2-room worst case, 3.16 GB per match-hour) and PM-0006-13, -14 (DENSITY-FIGURE (a), "a lower
bound, provisional until slice 6"); plan.md line 853 (the pad caps the count near 15); replan-marks.md row PM-0006-14
(N = 48 only). Mine: 100 ÷ (48 × rooms) × the server's month; the cap case 256 kbps × 48 = 5.53 GB a room-hour, 32.3 TB
for 8 rooms all month, 12.3 TB over at 1.00 EUR; the goal case per 100 = fleet cost ÷ 288 players × 100.

## Facts I could not confirm

- Riot's VALORANT write-up: first read only through a fetch summary; the verifier read the full page on 2026-12-07
  and found its quotes verbatim.
- Whether Brave runs WebTransport as Chrome does: no source found; R1's Brave legs were to be the first reading, and
  whether the run script keeps them is part of its plan.
- The CCX23's monthly cap (86.49 EUR) and the 1.00 EUR price per extra TB: read 2026-10-28; the verifier read both in
  NBG1 on 2026-12-07 (FSN1's not re-read).
- Valve's developer wiki (HTTP 403 again today) and Overwatch's GDC talks (video only) remain unread.

## Where a question misreads the plan

- **Q1, partly.** Its paper bucket, Slices 3 and 6, misplaces four things. Prediction and interpolation go to Slice
  1's change-sets 7 and 8 (Slice 3 only for online); interest's costs are measured in R2, and only its correctness
  waits (Slice 3; pop-in at Slice 5); the sight check is first built with Slice 2's bots; part 12 waits for Slice 4.
- **Q2, partly.** Three sides of 16 each is his. A promise held back until the server runs bear it out, with 12 to
  fall back on, is the question's premise, found nowhere on main; VISION_V2 §3 still names 12v12v12 or 24v24. And the
  server runs can confirm only the netcode: the sim's share is Slice 6's.
- **Q5: no.** The premise holds; the entry now lives in docs/archive/DECISIONS-to-2026-11-28.md. The cost question
  gets a plain no, since the proof test was never set up to measure it.
- **Q6, a small one.** Brave is his test browser, not one of the four targets; Safari's rows are out of this test.
- **The brief behind Q8, not the question.** Its stock phrase that R1 measures capacity does not fit the plan: R1 is
  the bring-up day. Rooms per server is R5's, and one room's tick is R2's.
- **Q3, Q4, Q7: no.** At 96, no run exists anywhere.
