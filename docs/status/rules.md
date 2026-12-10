# The rules lane: its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by the rules builder's lane (`crates/sim/src/loop_rules/`), in the order his RULES-PACE of 2026-12-05 names.
- Merged: rules 8a (#82); 8b-1a to 8b-1f (#90, #91, #93, #96, #97, #99); the rules docs (#102); 8b-2, respawn (#108, 2026-12-07).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- PICK-WAIT (decision): Pick window runs its full 15 s when nothing is left to pick. old 3
- SPLIT-PICK-GAP (decision): Leaders' picks can leave the sides further apart in players. old 3
- PICK-IDLE (decision): AFK rule inside the pick window: an idle leader can keep the pick. old 3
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
- 2c (Medium): Advisor default 2c (whole squads, sides one squad apart, leaders' picks) built as rules. old 105
- 2l (Medium): Advisor default 2l (the 'squad' visibility class) built as a rule, not a switch. old 105
- EA-1: Wiring: one resolver per visibility class; SquadLeaders has none outside the tests. old 105
- INCOME-TAIL (decision): Income tail when a player moves team: option (b) built as the default, on his veto list. old 105
- LEADER-PICKS (decision): Whether a squad votes on its side instead of its leader picking: a question for him. old 105
- OVERCAP (decision): More harvesters than spots: the rules builder's default until his final call before wiring. old 105
- RELAY (decision): Two harvesters taking turns at one point: default until his final call before wiring. old 105
- RR-2 (security): Wiring: a pick's sender from the connection; picks capped per player per tick. old 105
- TIER-SEEN (decision): Tier visibility (= DK-D1): his TIER-SEEN answer is not built yet (next step touching the tier view). old 105
- (decision) Rules builder's own defaults and readings (loop_rules/mod.rs, match_rules.rs): his veto. old 105
