# Netcode check: eight answers for Mustafa's Advisor

netcode-architect, 2026-12-07 (his word to answer the eight questions; due Wednesday 9 December). Read only: main at
ddf117cf (read with `git show`), this branch's plan.md rev 3.3, replan.md (NPT-TRIM), replan-marks.md, u4-report.md,
the card, for-advisor.md, `spikes/netcode-proof/ops/runs/R1.md` and the spike's code.
**Complete so far: Q1, Q2, Q3.** (This line is updated as each answer lands.)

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
