# Netcode check: eight answers for Mustafa's Advisor

netcode-architect, 2026-12-07 (his word to answer the eight questions; due Wednesday 9 December). Read only: main at
ddf117cf (read with `git show`), this branch's plan.md rev 3.3, replan.md (NPT-TRIM), replan-marks.md, u4-report.md,
the card, for-advisor.md, `spikes/netcode-proof/ops/runs/R1.md` and the spike's code.
**Complete: Q1 to Q8, the facts not confirmed and the closing section.**

How to read it:
- Nothing has run on a server yet. Every R2, R3 or R5 result below is what that run will show if it passes. Dates
  (for-advisor.md, 2026-12-06 23:1x UTC): R1 Tuesday 8 December at the earliest, R2 about Monday 14, then R3 and R5;
  the close moves about a day or more past Friday 18.
- L1 is the link simulator on simulated time in this container, with the real room code and 48 headless clients in one
  process; its results exist today. RS is the reference server (one Hetzner CCX23). LG is the load machine.
- Marks: "-21" is ADR 0001's PM-0001-21. "Moved" means the re-plan (NPT-TRIM, 2026-11-22) took the mark out of this
  test and gave it to a slice of the real game.

## Q1. What the proof test will prove at 48, what only with a stand-in, and what stays on paper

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
| 6 Snapshots, events | downstream (-12, R2), datagram cap (-14), decoded equals the server's (-17: PASS on L1 at P0, P2, P3; R3), loss bursts heal (-18, R3, both transports), mid-match join (-19), throttle and bottleneck (-23, -24), datagrams in time (-37): R2, R3 | record sizes and encode cost are for the stand-in's records | projectile flight or E3b (-54): CS9; Safari's datagram size: later |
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
and their destinations: CS6-CS9 = Slice 1's change-sets, S3, S6, SB, RP) and §2 (52 kept, 29 moved); u4-report.md:69-77
(the L1 verdicts); plan.md §4.3 E1 and §4.6 (the stand-in sim and its 2.80 ms top-up); `crates/room/src/interest.rs`
(region grid, area flood, accumulator; no sight pass).

## Q2. What would confirm 16 a team, and what would make me say 12

- 16 a team in three teams is already in his words: 48 players on one map, three teams, then 24 against 24 after a
  knock-out. "Promised only once the server runs confirm it, with 12 as the fallback" is the question's premise: I find
  it nowhere on main or in this branch's notes, and VISION_V2 §3 still names "12v12v12 or 24v24" as the decided goal.
- The confirmation runs already use 16 a team: the proof test's load is three teams of 16 in one fight, with 15 big
  vehicles and 300 projectiles. R2's three 30-minute soaks on one vCPU (-4 to -15), R3's behaviour marks at 48 and
  R5's rooms per machine (-27, PM-0006-13, -14) are that confirmation, for the netcode. The sim's own fit is Slice 6's.
- I would say 12 if R2 fails at 48 for a reason that grows with players: the server-only share over 8.33 ms (p99), the
  whole tick over 16.67 ms (with a light sim, the real one would be worse), the per-client cap broken, or memory
  growing. I would also say 12 if R5's count makes the goal fleet too dear: that is money, so his call.
- 12 has no confirming run of its own: -10 runs N = 36 (three teams of 12) for 10 minutes and judges only how cost
  grows, and R5's N = 36 search moved to Slice 6. A pass at 48 covers 36. After a fail, R2's 36 data are a reading, not
  a pass, so a 36 bar would be a new mark: his to set.
- No mark assumes two teams. The only "24v24" label is ADR 0006's egress row, and its formula counts players and
  vehicles, not teams. Three teams are the harder case for pair tests: 768 enemy pairs at 16v16v16, 576 at 24v24.

Sources: his words in main's DECISIONS.md: TEAM-SIZE (line 190: "48 stays 48: the 16 knocked-out players split 8 and 8,
making two teams of 24"), SPLIT-TEAMS (line 233), LEVEL-C12 (line 130); LOOP_V2 §2 ("[DECIDED] … The target is
12v12v12 to 16v16v16, possibly more"; "[DEFAULT] … The prototype starts at 4 per team and scales after the scale
test"); VISION_V2 §3 (the goal line and its 2026-12-02 note); ADR 0001 lines 1470-1473 (the stress scene) and the rows
PM-0001-2, -9 and -10 (lines 1589, 1597, 1598); replan-marks.md row -10 and row PM-0006-14 (its N = 36 part moved);
ADR 0006 PM-0006-17; ADR 0004 PM-0004-52 (both team shapes).

## Q3. Above 48: what gives way first at 64 and at 96

- No run goes above 48. N = 64 is the drafts' headroom run, at Slice 6 only; 96 appears nowhere. Everything below is my
  arithmetic on the drafts' own ceilings, with its inputs named; none of it is measured.
- At 64, bandwidth fits: 732 B per snapshot and 183.7 kbps per client with everyone in view, one datagram, under the
  256 kbps cap. The server-only share grows to about 4.9 ms (if work grows with players) or 6.5 ms (if it grows with
  players times what each client sees), 7.5 ms on a re-flood tick, of 8.33 ms: it fits, thinly.
- At 64 the first thing to give way is the sight pass, if one enemy pair costs what its budget allows at 48: 1,024 to
  1,365 enemy pairs make 2.2 to 3.0 ms against its 1.67 ms share.
- At 96, in one centre fight, three things break together: each client's snapshot needs 1,056 B and 265.6 kbps, over
  the 256 kbps cap (the accumulator then sends far enemies less often: designed, not a crash); encoding alone reaches
  about 9.7 ms, over the whole 8.33 ms server-only share; the sight pass 5.0 to 6.7 ms. Rooms per machine fall by half
  or more.
- 64 needs the headroom run measured and the sight pass measured. 96 needs real work, my proposals, none in the drafts:
  encode each entity once per baseline and share it across clients, or spread encoding over the three free vCPUs;
  interest that cuts what each client gets; a cheaper sight test (a precomputed visibility table, as VALORANT moved to,
  or the pass spread over ticks); and the budgets set again for 96, which is an ADR change.

Sources: ADR 0001 line 25 (the N = 64 headroom run) and its test plan (soaks "2 to 64 players", lines 1828-1831);
ADR 0002 PM-0002-76 (slice 6, "N = 64 labelled headroom"); r2-netcode.md lines 1754-1782 (the bytes-per-snapshot
formula, 65 + 16 + (P − 1) × 7.5 + V × 9.4 + 9 B plus 15.8 × P B/s of events; the 64 row's 183.7 kbps); GLOSSARY.md
lines 53-80 (the 30 Hz ceilings: encode 2.40, rewind 0.47, interest 0.70, pairs 0.08, re-flood 1.00 ms; its linear
N = 54 check); R2-INT-F20 (enemy-pair counts). Mine: at 96, V = 27 (24 squads plus 3 harvesters, r2's rule); the cap
check 1,056 + 29 B of QUIC and WebTransport overhead + 28 B = 1,113 B against 1,067 B; encode 2.40 × (96 × 95) ÷ (48 × 47)
= 9.7 ms; the sight pass 1.67 ms × pairs ÷ 768.

## Q4. The proven techniques: what we copy, what we change, what is ours

- Six of the nine follow shipped games closely, as read in their released source code: server authority, prediction
  with replay and interpolation in the past (Quake III), delta snapshots against the last acknowledged one (Quake III),
  rewind for hitscan (Source), and input redundancy (Quake III).
- Three are changed. Interest uses a circle sized from the top-down camera where Quake III and Source use visibility
  sets, plus Fiedler's byte-budget accumulator (an article's demo, not a shipped game). Server-side hiding adds
  per-pair sight, which only VALORANT has shipped, at 10 players, before swapping it for a precomputed table.
  Congestion uses a per-client cap and priority order; the shipped references only set a rate.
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
  only within 200 ms of the server's estimate, `sv_maxunlag` 1 s, no rewind for bots (player_lagcompensation.cpp,
  R2-SYNC-F28 to F32); shipped Quake III had none (F27). Changed: a tolerance of one interval (33 ms), the estimate adds
  the input-buffer wait and half a tick, and the cap comes from the measured honest rewind (OQ-0001-5).
- Interest management (region; priority under a byte budget): changed. Quake III and Source cull by visibility sets,
  not a region (R2-INT-F1, F8); our circle from camera data has no read shipped source (Unreal's relevancy docs were
  not read). The budget is Fiedler's priority accumulator (R2-BUD-F34; r2 tiers Fiedler "other"); Quake III slows the
  whole stream instead (R2-SYNC-F10); Valve's own library sets a per-connection rate (R2-BUD-F31).
- Server-side hiding: changed. Enclosures use Quake III's area flood numbers, compared in constant time (R2-INT-F4), as
  shipped. Per-pair sight from the soldier's eyes with a 190° cone is ours at 48. VALORANT checked sight per pair for
  10 players, then moved to a precomputed table for cost (Riot's write-up: Q5's sources).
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

## Q5. His sight rule: its cost, pop-in at corners, and the fallback

- The premise holds: his VISION-RULE (version 2, 2026-11-26) answers R2-INT-OQ1 with "the character's sight". ADR 0001
  has not taken it in yet: part 9 (c) still says "only if", and STATUS's follow-up says the cost measurement at 48 is
  now due.
- Its cost at 48 is measured nowhere. The proof test's room has no sight pass, main's crates have none, and R2's
  stand-in does not even budget it (its top-up is the 2.80 ms remainder and the effects step). Only R5's padding to
  8.33 ms covers it. Its mark, ADR 0004's PM-0004-52 (at most 1.67 ms at 16v16v16 and 24v24), comes with Slice 2's
  bots. To fit, one eye-to-body test may cost about 0.36 µs; legacy JavaScript took 2.7-5.7 µs.
- Pop-in at 100 ms of ping: an enemy who walks into view arrives in time, since the client draws others about 150 ms
  in the past. When the player himself steps out or turns his cone, he sees his move at once, but the enemy appears
  about 0.23-0.33 s later at P2: 1.5-2.1 m of walking, 2.1-3.4 m of sprinting past the corner. The research's remedy,
  which VALORANT uses too, is to reveal early by about that time and let the client hide exactly by its own sight
  test. The price: a cheat sees about that far round a corner.
- His rule says an enemy who leaves sight "is gone at once. No fade"; his later LEVEL-A6 (2026-12-02, in his Advisor's
  wording) says "enemies fade in and out in about 0.1 s". Both are on record; I do not rule between them.
- Fallback: no document decides one. The drafts name options: spread the pass over ticks (ADR 0004 part 13's rays per
  tick; a later reveal), sight only through doors, windows and sight-blocking walls (B4), or enclosures only (B2: the
  screen still hides, a memory reader does not). Outside the drafts: a precomputed visibility table, which took
  VALORANT from 50 % of its server frame time to under 2 %.

Sources: the rule: main's docs/archive/DECISIONS-to-2026-11-28.md lines 722-760 (version 2, points 1-5) and 481-486
(item 9, the eyes at face height), the file main's DECISIONS.md split it into; docs/adr/README.md line 183 (R2-INT-OQ1
answered); STATUS.md line 55 (the follow-up for ADR 0001 part 9 (c) and Q14); DECISIONS.md line 107 (LEVEL-A6). The
plan: ADR 0001 part 9 (c) and Q14 (B3, "pop-in at corners under latency"); r2 R2-INT-REC3 (one pass per snapshot
interval, several sample points, "a look-ahead of one RTT", at most 1.7 ms at 30 Hz), R2-INT-F20 (legacy's cost),
R2-INT-OQ5; ADR 0004 part 6 (the sim share: the visibility pass 1.67 ms; the 2.80 ms rest is projectiles, economy,
objectives, bot decisions, moments and events), part 13 and PM-0004-52; SPIKE_PLAN.md lines 222-224 (the stand-in's
top-up), 100-112 (his decision of 2026-11-14: such marks are measured on the real game at the first build that can
show them) and its later milestones ("the visibility pass with slice 2's bots"). Outside: Riot Games, "Demolishing
Wallhacks with VALORANT's Fog of War" (riotgames.com/en/news/demolishing-wallhacks-valorants-fog-war; a shipped game's
own write-up; read 2026-12-07 through a fetch summary only, so its quotes are unconfirmed): "less than 2% of server
frame time (down from 50% in our first prototype)"; boxes grown by velocity times a look-ahead "bigger than the
expected ping time"; 5v5 at 128 ticks, over a static map. Mine: 1,536 viewer-enemy pairs × 3 body points = 4,608 tests
a tick in 1.67 ms; the delay is 50 ms up, 33-100 ms of input buffer, up to one 33 ms tick, 50 ms down and the 100 ms
interpolation delay before a newcomer's first record is drawn (ADR 0001 part 7); 133-233 ms if a newcomer were drawn on
arrival; walking 6.3 m/s, sprinting 9-10.2 m/s (r2's interest legacy facts; the target course's 9 m/s).

## Q6. Browsers, and how much worse the WebSocket fallback plays under loss

- What rides on each browser's WebTransport: that it connects at all (browsers and the Rust crates speak drafts 02 and
  07 of a protocol still in draft), the test certificate pinned by its hash, the datagram size (the cap stays at
  1,000 B until all four browsers report theirs) and each browser's own datagram API. Chrome and Firefox give no
  connection statistics, so the round trip comes from our own pings; Safari can open a reliable-only session over
  HTTP/2 unless the page forbids it.
- Brave is not one of the four target browsers, and nothing in docs/research covers it: not known yet. R1's Brave legs
  on his PC are the first reading (one smoke session per transport, one pinned-certificate attempt, one fallback
  attempt), and rough. Firefox: R1 on the laptop, rough, judged at R8 on the named laptop. Safari moved to later: this
  test proves nothing on Safari.
- Under loss, WebTransport skips a lost snapshot and the next one arrives on time; WebSocket's TCP holds every later
  byte until the lost one is resent: about one round trip, or about 300 ms when the timeout fires at P2 (the model).
  The bar: at most 250 ms of extra delay at p99 at P2 (-31). After a 1 s outage, WebTransport must heal within
  500 ms (-18); WebSocket's bar comes from the model: half within 0.67 s, at most 5 of 480 over 2.5 s, none over 6.9 s.
- Measured on a real network: nothing yet. R3 measures -18 on both transports and -31 with LG's clients; -31's browser
  part moved to Slice 3, and so did the fallback's fast reconnect (99 % within about 1.05 s).
- How many players will land on WebSocket: not known yet. No source read gives the share of networks that block QUIC;
  field data after Slice 3 settle it.

Sources: r2 R2-TRN-F2 and F4-F6 (draft versions on both sides), F7 (Chrome 97, Firefox 114 with hash pinning from 125,
Safari 26.4; Edge mirrors Chrome), F8 (the datagram APIs), F9 (`getStats()` missing on Chrome, throwing on Firefox),
F11 (`requireUnreliable` not in Chrome), F12 (Safari over HTTP/2, reliable-only), F18 (`maxDatagramSize`), F21 and F22
(TCP's head-of-line blocking; Fiedler); ADR 0001 part 10 (the newest-only budget; the model's median 1.12 s with a
64 KB stale buffer, 0.65 s with it), part 11 (the fast reconnect), the rows PM-0001-18, -29, -31, -36 and the key's
TCP model (retransmission timeout "about 300 ms at P2"); VISION_V2 §4 (the four targets; BROWSER-SET (a));
`spikes/netcode-proof/ops/runs/R1.md` lines 152-166 (the Brave legs); replan-marks.md rows -28, -29, -31, -36. Three
kinds of number, kept apart: the model's (0.65, 1.12, 0.67, 2.5, 6.9 s), the bars (250 ms, 500 ms) and measurements
(none yet). A web search of 2026-12-07 found no Brave source.

## Q7. My three biggest worries, and what settles each

1. **The 48-player numbers come from a light stand-in sim.** If the real sim (bot decisions, navigation, the sight
   pass, vehicles, abilities) misses its 8.33 ms share at 48, the tick, the 16-a-team promise and rooms per machine all
   move. Nothing measures the real sim at 48 before Slice 6: the sim core spike is no longer a separate test (his
   decision of 2026-11-14), and STATUS says no change-set is yet named for PM-0004-20's 48-soldier run. Settles it: the
   first real build that runs 48 soldiers through PM-0004-3 (the sim share) and PM-0004-52 (the sight pass), then
   Slice 6's budgets. When: no date; Slice 2's plan could name that build.
2. **Sight hiding is the costliest part of interest, unmeasured, and not yet in ADR 0001's text.** VALORANT's first
   per-pair version took half its server frame for 10 players and dropped it from 128 to 64 ticks until a precomputed
   table replaced it (fetch summary); we would test 1,536 viewer-enemy pairs at 48. Settles it: PM-0004-52 with Slice
   2's bots, a pop-in mark at P2 when hiding goes online (Slice 3), and an ADR 0001 edit that names the fallback before
   Slice 3's plan. When: Slices 2 and 3, undated.
3. **The feel half is no longer tested before the game is built.** Prediction, interpolation, the clock, the rewind
   cap and his Brave check all moved. The cap's own arithmetic is uncomfortable: at P2 the honest rewind is 233-383 ms,
   so a victim can be hit up to about a third of a second after reaching cover, where Source trusts a client's tick
   only within 200 ms of its estimate. Settles it: -41 and -42 in Slice 1's change-set 7, then -48, -49 and his
   checklist (-53) at Slice 3. When: change-set 7 is next-but-three in ROADMAP's Slice 1 list; Slice 3 is undated.

Sources: ADR 0001 lines 1484-1491 (the stand-in rule for -4), part 8 (the 233-383 ms arithmetic) and PM-0001-41, -42,
-48, -49, -53; ADR 0004 part 6, PM-0004-3, -52; SPIKE_PLAN.md lines 100-112; STATUS.md line 56 (PM-0004-20 not named);
ROADMAP.md, "Now: Slice 1" item 4; replan-marks.md §1; r2 R2-SYNC-F28 (Source's 200 ms); Riot's write-up (Q5).

## Q8. Rooms per server at 48 players, and the monthly cost per 100 players online

- Rooms per server at 48: not known yet. R5 measures it (PM-0006-14's count on one CCX23, the sim padded to its
  8.33 ms ceiling, so a lower bound until Slice 6), and R2 gives one room's tick. The plan's own figures: 8 rooms (the
  research's proposal; -27 tests exactly 8), 4 (R6's "case to budget", one per vCPU) and 2 (the marks' worst case:
  half a vCPU of tick plus a whole vCPU of transport per room). The padding caps the count near 15.
- Price, on today's numbers: CCX23 at 0.1386 EUR an hour × 730 hours = 101.18 EUR a month before VAT. Hetzner caps a
  month lower, read as 86.49 EUR on 2026-10-28 and not re-confirmed today. The CPX32 and CAX21 are only load machines
  here; the plan has no capacity figure for them.
- Per 100 players online, with full rooms of 48 humans on a fully used server: 26.35 EUR a month at 8 rooms (22.52 at
  the monthly cap), 52.70 at 4 (45.05), 105.39 at 2 (90.09). Traffic fits the 20 TB each server includes at R2's
  3.16 GB per room-hour (8 rooms all month: 18.4 TB); rooms at the 256 kbps cap would add about 3 EUR per 100 players.
- A real fleet costs more per player: ADR 0006's goal case (a peak of 20 rooms, 6 on average, sized to the peak plus
  one server) is 4 servers at 8 rooms, 404.71 EUR a month (345.96 at the cap): about 140 EUR per 100 players online on
  average (120). At 4 rooms: 6 servers, 607.07 EUR, about 211 (180). Bots fill seats, not the bill.

Sources: for-advisor.md, section "2026-12-07 06:4x UTC" (CCX23 0.1386, CPX32 0.0577, CAX21 0.0176 EUR an hour in FSN1
and NBG1); r6-infrastructure.md R6-HOST-F15 (CCX23 86.49 a month, 0.1386 an hour, read 2026-10-28), F16 (1.00 EUR per
extra TB), F17 (hourly billing with a monthly cap); ADR 0006 part 8 (the fleet formula ceil(20 ÷ rooms) + 1, A-2's
4 rooms, 8 rooms, the 2-room worst case, 3.16 GB per match-hour) and PM-0006-13, -14 (DENSITY-FIGURE (a), "a lower
bound, provisional until slice 6"); plan.md line 853 (the pad caps the count near 15); replan-marks.md row PM-0006-14
(N = 48 only). Mine: 100 ÷ (48 × rooms) × the server's month; the cap case 256 kbps × 48 = 5.53 GB a room-hour, 32.3 TB
for 8 rooms all month, 12.3 TB over at 1.00 EUR; the goal case per 100 = fleet cost ÷ 288 players × 100.

## Facts I could not confirm

- Riot's VALORANT write-up: read only through a fetch summary, so its quotes and its 50 % and 2 % figures are
  unconfirmed.
- Whether Brave runs WebTransport as Chrome does: no source found; R1's Brave legs are the first reading.
- The CCX23's monthly cap (86.49 EUR) and the 1.00 EUR price per extra TB: read 2026-10-28, not today.
- Valve's developer wiki (HTTP 403 again today) and Overwatch's GDC talks (video only) remain unread.

## Does any question rest on a wrong reading of the plan?

- **Q1, partly.** Its "on paper until Slices 3 and 6" misplaces four things. Prediction and interpolation go to Slice
  1's change-sets 7 and 8 (Slice 3 only for online); interest's costs are measured in R2, and only its correctness
  waits (Slice 3; pop-in at Slice 5); the sight pass is first measured with Slice 2's bots; part 12 waits for Slice 4.
- **Q2, partly.** 16 a team in three teams is his. "Promised only once the server runs confirm it, with 12 as the
  fallback" is the question's premise, found nowhere on main, and VISION_V2 §3 still says "12v12v12 or 24v24". And the
  server runs can confirm only the netcode: the sim's share is Slice 6's.
- **Q5: no.** The premise holds; the entry now lives in docs/archive/DECISIONS-to-2026-11-28.md. Its "measured
  anywhere" gets a plain no, since the proof test was never set up to measure it.
- **Q6, a small one.** Brave is his test browser, not one of the four targets; Safari's rows are out of this test.
- **The brief behind Q8, not the question.** "R1 measures it" does not fit the plan: R1 is the bring-up day. Rooms per
  server is R5's, and one room's tick is R2's.
- **Q3, Q4, Q7: no.** At 96, no run exists anywhere.
