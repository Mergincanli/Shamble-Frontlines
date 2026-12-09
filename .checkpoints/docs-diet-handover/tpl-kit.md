# Kit, guard and CI, with the findings parked for the gate step; at most 25,000 bytes, no line over 160 characters
_Caps. Mustafa's point 7b of 7 December: "{{HIS:52:Each at most 10,000 bytes|with the same line rule}}" and
"{{HIS:52:If a lane cannot fit|why.}}" The plan said why this file cannot fit 10,000 bytes (one line per open item), and
his Advisor's LANE-FIT (a) of 7 December set its cap at 25,000 bytes: that number is his Advisor's, not his words._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`.
His point 7c of 7 December: "{{HIS:53:Guard findings stay|class words only.}}" Every security finding is listed._

## State
- The guard fix: one guard change-set with R4-1's fix and GUARD-KIT, after the review tracks (his SPEED-ORDER (b)); plan first.
- The gate step (foundation step 2.3): its chat stays stopped; the findings parked for it are below. The CI diet merged (#111).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
{{ITEMS}}
