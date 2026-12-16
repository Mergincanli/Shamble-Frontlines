# Card: "the dummy and the hit", Shoot's first half, pull request 3 of 4 (lane 1: Builder V11)
_Overwritten, never appended. Written 2026-12-16 17:05 UTC: the plan written, to the advisor agent; no code yet._
## Goal
A dummy stands in the yard. He shoots it: a hit marker, 8 of its 100 health a hit (less with distance), at zero it
falls, 4 s later it stands again at its own spawn. He aims at its body and the shot goes there. NC-6 closes for
standing bodies. Stop line 7,500 counted lines; merged by 22 December (his Advisor's tripwire). Built on Shoot plan
revision 8 (94055a82) and his answers of 30 November: HIT-SHAPE (a), COME-BACK (a), SANDBOX-RULES (a), VISION-USE (a).
## Branch and last pushed commit
`claude/dummy-hit-179744027613707` from main 22c5609b (the shot, #130, merged at 120665a7). A new branch: restarting
`claude/nice-hypatia-7u6c9z` needs a force push, which CLAUDE.md forbids. Last pushed: this card.
## Done
The shot merged on his go (16 Dec 16:17 UTC); main's tree equals 120665a7's (checked). The plan is written
(`.gate/notes/dummy-hit/plan.md`, outside git).
## The plan in short (each step its own green commit, the gate after each)
1. Content: weapon version 2 (damage, falloff), movement version 5 (health, down time, hit cylinder and grace), with
   migrations and ties; the Testlines table's rows from his Export (`content/source/`: his go at merge, SOURCE-GO (a)).
2. Simulation: health in hundredths, the down timer, dummies in the match's setup, the shot meeting soldiers'
   cylinders, damage with falloff, death, coming back behind one function (`rules::come_back`), the hit in the shot row.
3. The aim meets bodies (the simulation and the page's copy, by bits, with new vector cases) and NC-6 in the room.
4. Protocol 4: the other soldiers and the hit in the snapshot. 5. Block and endpoint. 6. The page: a second colour,
   the hit marker, the readout's dummy line, one fire test. 7. Recordings anew. 8. The close.
## DUMMY-SPAWN (a default for his veto)
(c): a spawn whose id begins `target_` holds a dummy in a local match made with dummies (`MODE_LOCAL_TARGETS`);
test-scene gains `target_yard`; the range's targets need only a rename (lane 3's).
## Size
Forecast about 5,000 counted lines (3,500 to 6,500) against 7,500; the count is posted at 6,375.
## Next
The advisor agent reviews the plan; its conditions fold into the build; step 1.
## Open questions for Mustafa
None. To come: his go at merge for the `content/source/` rows, his Brave check, his typed go for the final head.
## Hand-over
The board add-on is active (nothing of it in git or the notes). Notes outside git: `.gate/notes/dummy-hit/`.
