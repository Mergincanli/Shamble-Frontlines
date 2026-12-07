# Verifier spot-check: netcode-check.md (research, read-only)

verifier, 2026-12-07. Deliverable: .checkpoints/netcode-proof-test/netcode-check.md (287 lines, mtime 2026-12-07 13:34).
Main read as ddf117cf23104aa50349c7e18bdbe85d50ab2700 via `git show`; branch files read directly.
Severity scale: CLAUDE.md (Critical / High / Medium / Low).

## Plan
1. Q1 table: ADR 0001 part list and lines; replan-marks.md destinations of the marks named; u4-report L1 verdicts.
2. Q2: DECISIONS.md lines 130, 190, 233; LOOP_V2 §2; VISION_V2 §3; ADR 0001 1470-1473, 1589/1597/1598; replan-marks rows -10, PM-0006-14.
3. Q4: r2-netcode.md findings F-ids per technique; spot-check shipped sources (Quake III, Source) where reachable.
4. Q5: archive DECISIONS lines 722-760, 481-486; adr/README 183; STATUS 55; DECISIONS 107; arithmetic (pop-in, per-test cost).
5. Q6: r2 R2-TRN-F7 etc.; browser support from official sources (MDN / caniuse / WebKit).
6. Q8: arithmetic against for-advisor.md "2026-12-07 06:4x UTC" prices; r6 F15-F17; ADR 0006 part 8.
7. "Facts I could not confirm" list.
8. Public-repo hygiene: no quotation of the questions, no board address, command or post.

## Findings log (one line each, as found)

### Block 1: Q1 table (done)
Sources read: main ADR 0001 (parts 1-14 at :117-611, confirmed; "What has no measurable mark here" :1684-1700, confirmed;
migration plan :1768-1813, confirmed); replan-marks.md §1-2; u4-report.md:63-79; history.md:7561-7593 (NPT-TRIM, his words).
- CONFIRMED: kept/moved/destination for -2, -3, -4, -5 to -13, -14, -15, -16, -17, -18, -19, -20, -22, -23, -24, -26, -59,
  -27, -30, -31, -37, -38, -39/-40/-63 (S6), -41 to -47, -60 to -62 (CS7/CS8), -48 to -50 (S3), -51 (CS8 then S3), -54 (CS9),
  PM-0004-67, PM-0006-13, PM-0006-14 (N=48 only); 52 kept / 29 moved by leans (replan-marks.md:103).
- CONFIRMED: L1 verdicts -3 (P1-P4, B1), -17 (P0, P2, P3), -20, -21 ("13 bites shown", u4-report.md:74), -22, -47 (u4-report.md:69-76).
- CONFIRMED: -7 measured at the 2,000 ms default span (replan-marks.md:122-124, F9); -12's ES half waits for carry 93, -2 ES FAIL (replan-marks.md:19, :29).
- CONFIRMED: -24 records NewReno against Cubic (ADR 0001 PM-0001-24, :1614).
- FINDING F1 (Low): netcode-check.md:33 puts "floods and fuzzing (-25, -34)" in "the security baseline". Only -25 (R4,
  hostile input) goes there; -34 ("No decoder panics or over-allocates") moved to RP, "the real protocol and its
  dependency checks" (replan-marks.md:54; his NPT-TRIM, history.md:7578 "-34 and -35 move to the real protocol and
  its dependency checks", and :7579 R4 to the security baseline). Destination detail only; the column (on paper) is right.
- NOTE (Low, wording): :42 lists -32 under Slice 3; replan-marks.md:52 has CS6 measure both backends first, browsers online
  at S3. Not wrong for the browser half; the CS6 half is missing.

### Block 2: Q2 (done)
- CONFIRMED: main DECISIONS.md:190 TEAM-SIZE ("48 stays 48: the 16 knocked-out players split 8 and 8, making two teams of
  24"), :233 SPLIT-TEAMS, :130 LEVEL-C12 (in his Advisor's wording); LOOP_V2.md:24 ("[DECIDED] ... 12v12v12 to 16v16v16,
  possibly more") and :27 ("[DEFAULT] ... starts at 4 per team and scales after the scale test"); VISION_V2.md:50 (the goal
  "12v12v12 or 24v24") with its 2026-12-02 note :52.
- CONFIRMED (negative search): `git grep` of main's docs finds no line for the premise netcode-check.md:56-58 describes;
  DESIGN_NOTES.md:42 says 12-16 a team, LOOP_V2:24 12v12v12 to 16v16v16. The premise call holds.
- CONFIRMED: ADR 0001:1470-1473 stress scene (three teams of 16, 15 big vehicles, 4 very large, 300 projectiles);
  PM-0001-2 (:1589), -9 (:1597, 768 pairs at 16v16v16), -10 (:1598, N = 24 and 36 scale steps); PM-0001-4 (:1592) is
  3 runs of S30 = 30 measured minutes (:1527-1528) on one vCPU; replan-marks.md:27 (-10's N=36 is R2's scale step) and :85
  (PM-0006-14's N = 36 moved to S6); ADR 0006 PM-0006-17 labelled "24v24" (adr0006 :1410).
- NOTE (Low, citation): netcode-check.md:70 cites "576 at 24v24" to ADR 0001's rows; ADR 0001 has no 576 (grep). It is
  r2 R2-INT-F20 (r2-netcode.md:866-867). Number right, source line wrong.

### Block 3: Q3 arithmetic (done; not in the brief's minimum, checked because it is all numbers)
- CONFIRMED sources: ADR 0001:25 (N = 64 headroom run), :1829-1830 (soaks "2 to 64 players"), budgets table :747
  (mean <= 160 kbps in ES, 256 kbps hard cap); ADR 0002 PM-0002-76 (:1351); r2-netcode.md:1736-1782 (57 B IPv4/UDP/QUIC/WT
  overhead + 8 B header = 65; E3 formula 65 + 16 + (P-1)x7.5 + Vx9.4 + 7 + 2, events 15.8 x P B/s; 64 row 183.7 kbps);
  GLOSSARY.md:53-80 (30 Hz ceilings 2.40 / 0.47 / 0.70 / 0.08, re-flood +1.00; N = 54 linear check).
- RECOMPUTED (python): 64: share 4.87-6.52 ms (+1.00 = 7.5 re-flood), sight 2.23-2.97 ms; 96 with V = 27: 1,056.3 B,
  1,106.9 B with events, 265.6 kbps; cap 256 kbps / 30 Hz = 1,066.7 B; sight at 96 5.01-6.68 ms. Pairs 1,024-1,365 (64),
  2,304-3,072 (96). These match netcode-check.md:79-98.
- CORRECTED after the advisor read (my first pass scaled the pair term by 3,072 / 768 at both ends, which is not the
  file's rule): the file's stated rule (:95-96, each ceiling x N / 48 low, x N(N-1) / (48 x 47) high) gives at 96 a share
  of 7.30-14.76 ms, not the file's 7.5-14.7; and 7.30 + 1.00 = 8.30 is under 8.33, so :83's "over on a re-flood tick even
  at the low end" does not follow from the stated rule. It holds if the pair test scales with the enemy-pair counts the
  file itself gives (2,304 pairs: 7.38, re-flood 8.38; 3,072: 7.46, re-flood 8.46); the 7.5 is the 3,072 case.
- FINDING F4 (Low): netcode-check.md:83 and :95-96 disagree: the stated scaling rule does not reproduce 7.5 or the
  re-flood overrun at 96; the pair-count scaling actually used should be stated. Arithmetic labelled as an estimate: Low.

### Block 4: Q4 per-technique claims (done)
Repo: every F-id cited in netcode-check.md:114-151 exists in main's r2-netcode.md, and its text (read for each; BUD-F24, F25, F27 and INT-F4 after the advisor
read) backs Q4's use, but for the Low notes below: SYNC-F7 (:133),
F8 (:142), F10 (:167), F12 (:186, Sweeney quote), F13 (:195), F15-F18 (:212-241), F20 (:262), F21 (:276), F23-F26
(:290-316), F27-F32 (:324-368); BUD-F6 (:499), F24/F25/F27 (:604-625), F31 (:655), F32 (:663), F34 (:675, Fiedler tier
"other"), F35 (:685); INT-F1 (:716), F4 (:742), F8 (:772); TRN-F22 (:1130), F24 (:1151). Count 6 as shipped + 3 changed = 9: right.
Shipped sources, opened today (raw.githubusercontent.com, saved under .gate/vnc/q3 and .gate/vnc/src):
- Quake III cl_main.c:2304-2305 cl_maxpackets "30", cl_packetdup "1"; :2348-2349 rate "3000", snaps "20" -> CONFIRMED.
- Quake III cl_input.c:731-736 packetdup clamped 0..5, :738 MAX_PACKET_USERCMDS cap, :769 MSG_WriteDeltaUsercmdKey -> CONFIRMED.
- Quake III qcommon.h:117 PACKET_BACKUP 32; sv_snapshot.c:137 (PACKET_BACKUP - 3), :144 delta from client's frame -> CONFIRMED.
- Quake III cg_predict.c:402-406 "simulate all unacknowledged commands", "OPTIMIZE: don't re-simulate" -> CONFIRMED.
- Source SDK 2013 player_lagcompensation.cpp:34 sv_maxunlag "1.0"; :367 IsBot "not for bots"; :402 tick_count - lerpTicks;
  :407 fabs(deltaTime) > 0.2f -> CONFIRMED. usercmd.h random_seed / server_random_seed -> CONFIRMED (F20).
- Riot, "Demolishing Wallhacks with VALORANT's Fog of War" (riotgames.com news; full HTML read today, not a summary):
  "less than 2% of server frame time (down from 50% in our first prototype)" (section "Performance", last paragraph);
  "a "look ahead" time which was bigger than the expected ping time" ("Attempt #2"); "committed to 128 tick servers"
  ("Attempt #1"); PVS "lookup table" ("Server-Side Occlusion Culling"); "Frame times were doubled, which basically sent us
  from 128 tick back to 64 tick. In a 10 player game" ("Performance", first paragraph) -> all CONFIRMED verbatim.
  "Over a static map" is the deliverable's inference from the precomputed cells (fair).
- Valve developer wiki: today curl gets HTTP 307 to an anti-bot challenge page, not 403; unreadable either way. Not a finding.
- Classification, judged after the advisor read: "Interpolation: as shipped" (:122-124) is fair for the method (others drawn
  in the past, linear, placed on first sight: Quake III F23-F25), but its 3-interval delay is Fiedler's (tier "other"),
  where Quake III draws under one interval and extrapolates when late (F23; ADR 0001:835, option A, not chosen); the
  file says so in its "Changed" half. NOTE (Low): the same reason :106 gives for calling the accumulator changed.
- NOTE (Low, citation): :115-116 cites F8 (snapshot ring) and F28 (rewind) for "decide everything on the server from client
  commands"; F19, F36 (command time clamped on the server) and F20 (Source's command) fit better.
- NOTE (Low, wording): :130 "no rewind for bots": F31 and player_lagcompensation.cpp:367 mean no lag compensation when the
  shooter is a bot; read as "bots are never rewound as targets" it would be wrong. Say "none for a bot's shots".

### Block 5: public-repo hygiene (done)
Method: the questions' own text is not in the repository (the board is held in chat: the card, netcode-proof-test.md:24),
and I did not fetch the board. Proxy: the quoted strings that the three pushed in-progress saves held and the final
(1a6a2851, equal to the working file) dropped, compared by script, then 3-word runs of each searched in the final.
Dropped quoted strings: 4, at 012417a9:56, a37df05b (Q1 closing line, Q5 cost line, Q8 brief line); cited by commit, not text.
- CONFIRMED: no quote-marked question text in the final; no board address, board command or board post; no URL but the
  cited public Riot page (:181). The only command named is a `git show` read method (:4), not a board command.
- FINDING F2 (Low): close unquoted paraphrases keep runs of the dropped fragments: :56-57 and :279-280 keep a 6-word run
  of the Q2 premise fragment (012417a9:56); :31's column header and :276 keep the Q1 bucket label's words; :285 keeps
  2 words of the Q8 brief's phrase. Paraphrase, not quotation; reword :56-57 and :279-280 if the rule is read strictly.
- Headings and unquoted lines (after the advisor read): the heading lines are identical in all four versions (none
  reworded), so a heading that echoes a question would show in no diff; the headings cannot be judged without the
  questions' text. Of a37df05b's 104 removed unquoted lines (rewraps mostly), none holds a "?", "you" or "question".
- KNOWN, not this file's: the three pushed saves (012417a9, 53bec6db, a37df05b) keep the quoted fragments in public
  history; for-advisor.md:24-27 records it, history not rewritten.

### Block 6: Q5 and VISION-RULE's home (done)
- CONFIRMED his words: main docs/archive/DECISIONS-to-2026-11-28.md:722-760 holds VISION-RULE version 2 (taken 2026-11-26,
  15:51:38 UTC); his point 1 "My answer: the character's sight." (his phrase, not only ADR 0001's); 2b the 190 degrees
  (so Q4:139's cone has a source); 2g "An enemy that leaves my sight is gone at once. No fade and no last-seen mark."
  (Q5:164's fragment is verbatim); point 5 (:766) "the sight check with Slice 2's bots, the hiding over the network in
  Slice 3" (also backs Q1 row 9). :481-486 item 9 a-e, eyes "at the height of the face". Its home moved there from
  DECISIONS.md: right.
- CONFIRMED: main DECISIONS.md:107 LEVEL-A6 "enemies fade in and out in about 0.1 s", labelled "in his Advisor's
  wording" (the deliverable labels it so); adr/README.md:183 (R2-INT-OQ1 answered); STATUS.md:55 (the follow-up: part 9 (c),
  Q14, R2-INT-OQ5's cost at 48 "becomes due"); ADR 0001 part 9 (c) (:403-404) "only if"; Q14 B3 (:914) "pop-in at corners
  under latency"; r2 R2-INT-REC3 (:2467-2483) "a look-ahead of one RTT", 1.7 ms at 30 Hz; R2-INT-F20 (:866-869) 2.7-5.7 us;
  ADR 0004 part 6 (:239-244: visibility 1.67 ms, rest 2.80 ms with the six items named), PM-0004-52 (:1173);
  SPIKE_PLAN.md:222-224 (top-up and pad), :100-112 (his 2026-11-14 words), :640; plan.md:559 (top-up 2.80 ms only).
- CONFIRMED "measured nowhere": no sight or visibility pass in main's crates (git grep: only parry3d collision rays and the
  economy's visibility classes) nor in spikes/netcode-proof/crates/room/src/interest.rs (grid, area flood; 245 lines).
- RECOMPUTED pop-in: P2 = 100 ms RTT, 50 ms each way (ADR 0001:584-586); input buffer 1-3 ticks = 33-100 ms (:199, :230);
  50 + 33..100 + 0..33 + 50 = 133-233 ms, + 100 ms delay = 233-333 ms; 6.3 m/s x 0.233-0.333 = 1.5-2.1 m; 9-10.2 m/s
  -> 2.1-3.4 m (r2:458, :880). Per test 1.67 ms / (1,536 x 3) = 0.36 us; / (768 x 3) = 0.72 us. All match :160-188.
- NOTE (Low, citation): netcode-check.md:170 gives "lines 722-760 (version 2, points 1-5)"; in main's file point 1 is
  :749, 2g :757, point 3 :761, point 4 :762, point 5 :766. The range should run to about :766.

### Block 7: Q6 browsers and the WebSocket fallback (done)
Primary sources opened today (saved under .gate/vnc/mdn):
- MDN browser-compat-data api/WebTransport.json (main, read 2026-12-07): WebTransport Chrome 97, Firefox 114, Safari 26.4,
  Edge "mirror"; serverCertificateHashes Chrome 100, Firefox 125, Safari 26.4; requireUnreliable Chrome false, Firefox 114,
  Safari 26.4; getStats Firefox 114 partial "Method is defined but throws a not-implemented error.", Safari 26.4 -> CONFIRMED
  (Q6:205-206 and r2 R2-TRN-F7, F9, F11).
- getStats on Chrome: MDN now lists "160"; browsers/chrome.json: 158 current (2026-11-17), 159 beta (2026-12-08), 160
  nightly (release 2027-01-05). So Q6:194 "Chrome and Firefox report no connection statistics" holds for every released
  Chrome today. NOTE (Low): it ages on 2027-01-05; r2 F9's "version_added": false is no longer MDN's current value.
- IETF datatracker API, draft-ietf-webtrans-http3: rev 17, updated 2026-11-02, rfc_number null -> "still a draft" CONFIRMED
  (r2 F2 read -16; -17 now).
Repo: r2 R2-TRN-F2 (:914), F4 (:927), F5 (:938, "Chrome uses QUICHE" marked inferred, as Q6 says), F6 (:945), F7 (:959-975),
F8 (:976), F9 (:986), F11 (:1007), F12 (:1020), F18 (:1092); ADR 0001 part 6 (:293, 1,000 B until measured), PM-0001-14
(:1602), -18 (:1608: WebTransport 500 ms; WebSocket bound half within 0.67 s, at most 5 of 480 over 2.5 s, none over
6.9 s), -31 (:1623: 250 ms p99 extra delay at P2), the TCP key (:1512, "about 300 ms at P2"), part 10 (:431-432),
part 11 (:521, about 1.05 s); VISION_V2 §4 (four targets, Brave not one); main docs/research mentions Brave only for
WebGPU (r3), never WebTransport -> CONFIRMED.
- NOTE (Low, wording): Q6:208 "the model's median 1.12 s with a 64 KB stale buffer, 0.65 s with it": "it" reads as the
  stale buffer; ADR 0001:431-432 has 0.65 s "with this budget". Say "with the budget".

### Block 8: Q8 cost arithmetic (done)
- Prices: for-advisor.md:183-184 (section "2026-12-07 06:4x UTC"): CCX23 0.1386, CPX32 0.0577, CAX21 0.0176 EUR an hour
  before VAT, FSN1 and NBG1 -> Q8:258 quotes them right. r6 R6-HOST-F15 (:150-154: CCX23 86.49 a month, 0.1386 an hour,
  20 TB included, read 2026-10-28), F16 (:160-163: 1.00 EUR per extra TB, the per-TB reading itself marked inferred),
  F17 (:164-168: hourly, rounded up, monthly cap) -> CONFIRMED.
- ADR 0006 part 8 (:354-382): goal case A-5 "a peak of 20 rooms ..., an average of 6 rooms, the fleet sized to the peak plus
  one VM"; 8 rooms per VM (R6); 4 rooms "the case to budget" (A-2); the 2-room ceiling 0.5 + 1 vCPU; ceil(20 / rooms) + 1;
  :75 3.16 GB a 24v24 match-hour -> CONFIRMED. plan.md:853-854 (pad caps k at about 15 rooms) -> CONFIRMED.
  CPX32 is R1's LG (R1.md:114), CAX21 the plan's LG (plan.md:678) -> "only load machines" CONFIRMED.
- RECOMPUTED (python): 0.1386 x 730 = 101.18; per 100 players 26.35 / 52.70 / 105.39 (cap 22.52 / 45.05 / 90.09);
  cap case 5.53 GB a room-hour, 32.29 TB, 12.29 TB over, 3.20 EUR per 100 players; fleet 4 x = 404.71 (345.96),
  per 100 140.5 (120.1); 6 x = 607.07 (518.94), per 100 210.8 (180.2). Traffic 8 rooms all month: 18.45 TB at the
  rounded 3.16 GB, 18.43 TB at r2's unrounded 146.1 kbps; Q8's 18.4 holds. All match Q8:247-256.
- NOTE: 101.18 is the hourly rate run all month; Hetzner's cap (86.49, F17) makes the real month lower; Q8 says so and
  gives both. Fine.

### Block 9: gaps closed after the advisor read (done)
- Q1 counts: "52 kept, 29 moved" are replan-marks.md:103's leans, but replan.md:49-50 states them and :105 asks yes to
  "the table's other leans"; his RE-PLAN-OK "yes" (history.md:7600) adopted them -> CONFIRMED as settled. His LAPTOP (b)
  (:7602) backs "browser legs rough until R8" (Q1:42, Q6:196).
- Q2 "nowhere on main or in this branch": widened git grep over main's docs (fallback near 12, 16 a team, promise) and grep of
  the card, history.md, for-advisor.md, plan.md, replan.md: no line states the premise -> CONFIRMED (scope: repo only;
  the board was not read).
- Q4 "Changed"/"Ours" halves, ADR 0001: prediction own player only (:185); never predicted: weapon pickups, own abilities
  "until ABL-PREDICT is answered" (:209-211; Q4:120-121 drops the "until", Low nit); delay 2 to 5 intervals and extrapolation
  at most one interval (:339); repeats up to a cap "proposed 8", delta-coded, press counter per button (:220-226); aim
  point at most 80 bits (:226-227, :861); spread server-only, SEC-SPREAD (a) (:212); 20 Hz under pressure (:450, :765);
  option 3.5 C rejected (:122, :846); NewReno or Cubic (:447) -> CONFIRMED.
- Q7: ADR 0001:388 and :1024-1025 (200 ms cap "would clip every honest shot"; 233-383 ms at P2); STATUS.md:58 (no plan
  names the first build that can show 48 soldiers); ROADMAP.md:13 (7 Lag in Slice 1's list); SPIKE_PLAN.md:100-112;
  r2 R2-SYNC-F28 (200 ms, sv_maxunlag 1 s, also opened in the Source SDK today) -> CONFIRMED.
- Q6: R1.md:150-166 slot table (Brave: one smoke session per transport, one cert attempt, one fallback attempt) -> CONFIRMED.
- FINDING F3 (Medium): netcode-check.md:9-12 is stale since his 19:41 UTC LIFT-HOLD and NETCODE-SIMPLIFY (b)
  (history.md:9453-9470; for-advisor.md:4-17): the operator protocol, its rehearsal and the restart step are void, and R1
  now waits for a run script still to be planned, built and reviewed. "R1 Tuesday 8 December at the earliest" and the
  restart-step line no longer describe the plan; R1.md (cited at Q6:211) stays pinned but its operator steps are void.
  It reaches further (after the advisor read): :195-196 (R1's Brave legs on his PC as the first reading; Firefox rough
  in R1), :211-212 (R1.md:152-166's Brave slots) and :270 (R1's Brave legs) rest on R1's operator shape; for-advisor.md:13
  says only that the certificates and browsers fit within his 15 minutes in the script's design, so whether the Brave and
  Firefox legs keep that shape is not known yet. Workaround: refresh :9-12 and say those legs' shape is open, before
  posting (due Wednesday 9).

### Block 10: "Facts I could not confirm" (netcode-check.md:266-272) (done)
- Riot write-up: CONFIRMED verbatim today from the page's full HTML (Block 4). The bullet can be upgraded: the 50 % and
  2 % figures, the look-ahead quote, 128 tick, 10 players and the 128-to-64 tick drop all stand in the text.
- Brave and WebTransport: a web search today (standard mode) found no Brave source either; MDN's data has no Brave row.
  The bullet stands (inference only: Brave is Chromium-based).
- CCX23 monthly cap and the extra TB: hetzner.com/cloud/general-purpose today (static HTML, saved .gate/vnc/web) lists
  CCX23 at "€ 86.49 per month, excl. VAT" in eu-central NBG1, and "For each additional TB at EU-Central locations we charge
  € 1.00 per hour, excl. VAT" (the same rendering r6 F16 marks). FSN1 has no line of its own there. So 86.49 and 1.00
  are CONFIRMED for NBG1 today; the bullet can be narrowed to FSN1.
- Valve wiki: unreadable today too (HTTP 307 to an anti-bot challenge; the deliverable says 403). Overwatch talks: not tried
  (video). The bullet stands.
- Also checked: plan.md:461 (E1: movement and hitscan, bots as protocol clients, no bot logic) and :559 with SPIKE_PLAN.md:
  219-222 (S1's stand-ins = 384 effect rows at 1 ms plus the 2.80 ms remainder; no navigation or visibility pass) ->
  Q1:25-26 and Q5:157-158 ("R2's stand-in does not budget it") CONFIRMED.

## Verdict
VERDICT: PASS (no Critical, no High). One Medium to fix before the answer is posted; the rest are Low.
Every number recomputed matches (Q5, Q8; Q3 but for F4); every repo citation opened says what the answer says, but for the Lows
below; the shipped-game sources opened today (Quake III, Source SDK 2013, Riot) confirm Q4's per-technique claims; MDN's
data and the IETF datatracker confirm Q6's browser and draft claims as of today.

Findings (project scale):
- F3 Medium: netcode-check.md:9-12 (dates, restart step) is stale since his 19:41 UTC NETCODE-SIMPLIFY (b)
  (history.md:9453-9470): the operator protocol is void and R1 waits for a run script; :195-196, :211-212 and :270 rest
  on R1's old browser legs. Refresh before posting.
- F4 Low: Q3 at 96 (:83, :95-96): the stated scaling rule gives 7.30-14.76 ms, not 7.5-14.7, and no re-flood overrun at
  the low end (8.30 < 8.33); the overrun holds only with pair-count scaling, which the file should state.
- F1 Low: netcode-check.md:33 sends -34 to the security baseline; it moved to the real protocol's checks
  (history.md:7578; replan-marks.md:54).
- F2 Low: :56-57, :279-280 keep a 6-word run of a dropped question fragment, unquoted; :31 and :276 keep the Q1 bucket
  label's words. Paraphrase, no quotation; reword if read strictly. No board address, command or post.
- Low notes: :42 (-32's CS6 half missing); :70 (576 pairs is r2 R2-INT-F20, not ADR 0001); :170 (the archive range
  should run to :766 for point 5); :208 ("with it" should be "with the budget"); :120-121 (abilities unpredicted "until
  ABL-PREDICT is answered"); :194 (Chrome gains getStats in 160, a nightly due 2027-01-05); :115-116 (weak citation for
  server authority); :130 ("no rewind for bots" means a bot's shots); :122-124 (the 3-interval delay is Fiedler's).
- In the deliverable's favour: two "could not confirm" bullets (:268-269, :271) can be upgraded: Riot's quotes are
  verbatim in the page; Hetzner's page shows CCX23 86.49 a month and 1.00 per extra TB in NBG1 today.

Not verified: the questions' own text (the board is held in chat, not fetched), so the quotation check is a proxy
(the earlier drafts' quoted fragments); Brave's WebTransport (no source exists); Valve wiki and Overwatch talks (unreadable);
Hetzner FSN1's own CCX23 line; the Hetzner static page may lag the live price service. No gate run (research only, no code
touched). Scratch copies of main's docs and the fetched sources sit under .gate/vnc (gitignored).
The headings (unchanged across all drafts) cannot be judged for question wording without the questions' text. Only this
file was written in the repository; git status's run-script-plan.md change belongs to the inventory agent, not to me.
