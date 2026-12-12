# The rules lane: its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by the rules builder's lane (`crates/sim/src/loop_rules/`), in the order his RULES-PACE of 2026-12-05 names.
- Merged: rules 8a (#82); 8b-1a to 8b-1f (#90, #91, #93, #96, #97, #99); the rules docs (#102); 8b-2, respawn (#108, 2026-12-07).
- Part 1 of his 7 December step, the claims (#120, `claude/rules-claims`; then the split as 2a and 2b, then LOOP_V2 in place,
  alone and last): his CLAIM-LIFE (b), HEIR-CLAIM (b) and LEAVE-CLAIM (b) of 2026-12-07, as his walk chat relayed them,
  pasted by him, in `match_rules.rs`, called by tests only, not wired. A leader who loses the role, to AFK or by leaving,
  holds the squad's claim if he was active while he led (by CLAIM-GATE, a default): lost to AFK, it waits with no clock
  while he stays idle, then stands `claim_life` (60 s placeholder) from his return; a leaver's stands `reconnect_window`
  from his leave (his WINDOW's 5 minutes) and, back inside it, `claim_life` from then (by reading B, a default).
  `MatchRules::squad` takes the tuning, to hide a lapsed claim. Its five defaults, the rules builder's, for his veto:
  the open items marked #120.
- Part 2a, the split's sharing (#124, `claude/rules-split`): his SPLIT-ORDER (b), SPLIT-TIE (b) and SPLIT-PICK-GAP of
  2026-12-07, as his walk chat relayed them, pasted by him, in `match_rules.rs`, called by tests only, not wired: a
  knocked-out team's players shared closest in players (by a default reading), a level tie to the side a coin drawn
  from the match seed names, and the game's placing kept on that sharing. Its defaults, the rules builder's, for his
  veto: those marked #124.
- Part 2b, the leaders' picks (`claude/rules-picks`): his LEADER-PICKS (a) with his addition and his PICK-WAIT (b) of
  2026-12-07, as his walk chat relayed them, pasted by him, in `match_rules.rs`, called by tests only, not wired: a pick
  for a side that cannot take the squad with the sharing still reachable is refused (SideFull), even with places open
  there (a full side by his Advisor's reading, his once pasted), the pop-up read for a squad tells which sides fit it,
  and with no leader left on the team the game places the rest at once. Its readings, the rules builder's, for his
  veto: those marked part 2b.

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- PICK-WAIT: his (b) of 2026-12-07, as built: no leader left, the rest placed at once; its record rides in part 3. old 3
- SPLIT-PICK-GAP: his two sentences of 2026-12-07 are the rule; built by #124, its record rides in part 3. old 3
- PICK-IDLE: his (a) of 2026-12-07, as built: an idle leader keeps the pick, the game places at the timer. old 3
- UNIT-LINES (Medium): UNITS, LOOP_V2, VISION_V2 lines conflict with his UNIT-LINES answer. old 17
- SWITCHES-2BLC (decision): Whether 2b, 2l and 2c stay fixed rules or become switches. old 17
- (decision) First spawn protected 3 s as a respawn is: a reading, for his veto. old 17
- (decision) respawn.rs header's defaults and readings: for his veto. old 17
- Scripted runs and lockstep never send FirstSpawn; named tests pin it. old 17
- (Low) No protection range in a first spawn's own tick before respawn's step. old 17
- (Medium) core_prompt shows free repair-bot slots of another team's building. old 17
- (Low) A rust-reviewer Low carried to the wiring's plan; its text outside git. old 17
- (Low) A first spawn's protection range has no event. old 17
- (decision) UNITS.md section 0's two lines listed open for his unit walk. old 37
- Squad view: a team's events in the tick its players move reach none of them. old 54
- (decision) Design session after the netcode proof test: 12 LATER and 38 design questions. old 55
- (decision) Progression on rented official private servers and unrented private matches: open. old 55
- (decision) The open design item at LOOP_V2:147 is not in VISION_V2 §7's open questions. old 55
- B3 report's list of changes to his words lacks the plan's approved deviations. old 56
- (Low) VISION_V2 cites DESIGN_NOTES for a team-colour rule that no DESIGN_NOTES version holds. old 56
- 2b (Medium): Advisor default 2b built as rules (one leader, naming per team), not as a tuning switch. old 105
- 2c (Medium): Advisor default 2c (whole squads, leaders' picks) built as rules; its sides one squad apart dropped by a reading of his SPLIT-ORDER (b). old 105
- 2l (Medium): Advisor default 2l (the 'squad' visibility class) built as a rule, not a switch. old 105
- EA-1: Wiring: one resolver per visibility class; SquadLeaders has none outside the tests. old 105
- INCOME-TAIL: his (b) of 2026-12-07, as built: a moved player's income restarts from 0; its record rides in part 3. old 105
- LEADER-PICKS: his (a) of 2026-12-07 with his addition, as built: the leader picks, only from the open slots; its record rides in part 3. old 105
- OVERCAP (decision): More harvesters than spots: the rules builder's default until his final call before wiring. old 105
- RELAY (decision): Two harvesters taking turns at one point: default until his final call before wiring. old 105
- RR-2 (security): Wiring: a pick's sender from the connection; picks capped per player per tick. old 105
- TIER-SEEN: Tier visibility (= DK-D1): his TIER-SEEN answer is not built yet (next step touching the tier view). old 105
- (decision) Rules builder's own defaults and readings (loop_rules/mod.rs, match_rules.rs): his veto. old 105
- CLAIM-GATE (decision): Default: only a leader active while he led earns a claim, to AFK or by leaving; or: every leaver earns one. #120
- (decision) Same-step leave: Default: an heir handed the role by a leave in that step earns no claim by leaving; or: by ids, or all leavers away first. #120
- CLAIM-LEAVE (decision): Default: a claim's holder who leaves keeps it; or: he loses it. #120
- CLAIM-ONE (decision): Default: one claim a squad, the newest kept; or one per player: a second ask takes the role, or the first taken ends the rest. #120
- LEAVE-CLAIM reading B (decision): Default: a leaver back in his 5 minutes may ask 60 s from his return; or A: to the window's end; or C: the earlier. #120
- SPLIT-ORDER reading (decision): Default: shares closest to half each; or: the sides' totals closest (sides of 12 and 4 take 8 and 8, or 4 and 12). #124
- SPLIT-TIE reading (decision): Default: his odd squad is the bigger share, the coin's false to the lower team id; or: the other way round. #124
- (decision) One sharing: Default: fixed when the window opens, so in a tie a squad may fit one side only; or: every closest one open, a pick deciding. #124
- (decision) Split ties: Default: each lower id left (the game's unit order, its last side tie, a tick's picks); or: the coin's. #124
- (decision) Squad counts: Default: in players, so a squad of 3 and three with no squad (2b's squads of one) go 3 and 3; or: 2c's bound kept, 4 and 2. #124
- Wiring: the split's coin is authority-only (ADR 0004 part 8): in the authority's hash and snapshots, never in one a client gets or compares. #124
- (decision) No leader at the fall: Default: placed in the next step, unless a member back in that step leads his squad; or: in the knock-out's step. part 2b
- (decision) A claim and PICK-WAIT: Default: a claim keeps nothing open, so a last leader's drop places all at once; or: until it lapses or the timer. part 2b
- (decision) No squad and PICK-WAIT: Default: players with no squad never keep the window open (the game places them); or: until the timer. part 2b
- (decision) After SideFull: Default: his next pick in the tick (team order) is judged; or: only his first; moot if RR-2 caps picks at one. part 2b
- (decision) The per-squad pop-up: Default: read by the squad's id, both fits false for a squad not still to place; or: None for it. part 2b
- Wiring: the pop-up is per squad: each leader reads `split_view` for his own squad, never one read for the SquadLeaders class (EA-1). part 2b
