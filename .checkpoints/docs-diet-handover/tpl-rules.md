# The rules lane: its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "{{HIS:52:Each at most 10,000 bytes|with the same line rule}}"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by the rules builder's lane (`crates/sim/src/loop_rules/`), in the order his RULES-PACE of 2026-12-05 names.
- Merged: rules 8a (#82); 8b-1a to 8b-1f (#90, #91, #93, #96, #97, #99); the rules docs (#102); 8b-2, respawn (#108, 2026-12-07).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
{{ITEMS}}
