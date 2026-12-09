# Lane 3: the level tool. Its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by the level tool's builder chat, by his LANE3 of 2026-12-05 (`docs/DECISIONS.md`). Its plan: `docs/EDITOR_V2.md` §8.
- Merged: E1 (#98), E2 (#100), E2b (#106), E3 (#110), the snap step (#112) and E3b, spawns by mouse (#113, 2026-12-09).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- (decision) His veto on #92's merge-authority reading (L1-GO): open. old 19
- AD-E2B-1 (Medium): 3D view's first sight: the metre grid covers about half the ground. old 24
- GE-E2B-2 (Medium): Neither the readout nor the views hook names the backend in use. old 24
- PA-E2B-3 (Low): E2's plan view redraw makes most of the page's allocation. old 24
- GE-E2B-5 (Low): A device lost after start leaves the 3D pane frozen, with no line. old 24
- ADV-E2B-F2 (Low): Slot table mutant S22 survives the tests. old 24
- EA-E1-F3 (Low): A new list in the level document takes about nine edits, two silent. old 24
- ADV98-M1 (Medium): E1 bounds test bar moved from 1 ms to 5 ms after the data; his veto. old 24
- M3 (Medium): EDITOR_V2 §3's [LATER] interiors line lacks a pointer to LEVEL-A9. old 24
- Optional: his try of E3's development zip; its idle-tab step. old 24
- AD-E2B-4 (decision): Default on his veto list: 3D outline draws every edge through solids. old 24
- AD-E2B-5 (Low): First 3D view uses the empty scene's camera, not the camera he plays. old 24
- AD-E2B-6 (Low): Home keeps the 3D view's turn; no way back to its first angle. old 24
- AD-E2B-7 (decision): Default on his veto list: 3D view shows the committed level in a drag. old 24
- AD-E2B-8 (Low): A spawn inside a shape is hidden in the 3D view. old 24
- PA-E2B-5 (Low): Three small counts off: empty plan frame, recolour upload, CI's frames. old 24
- PA-E2B-6 (Low): The readout cannot show headroom under the display's period. old 24
- GE-E2B-6 (Low): With neither backend the pane shows three's raw TypeError; untested. old 24
- GE-E2B-7 (Low): The 3D far plane does not follow a pan far off the level. old 24
- GE-E2B-8 (Low): The 3D pixel ratio is read only when the pane resizes. old 24
- GE-E2B-9 (Low): The leak check does not assert its seeded round grows a batch. old 24
- ADV-E2B-F3 (Low): Batch code mutant B9 survives the tests. old 24
- ADV-E2B-F4 (Low): The frame loop restart's call site (e7b7f84d) is not held in CI. old 24
- AD-E2-3 (Medium): Plan view: a shape under an equal or taller one is hidden, unpickable. old 24
- EA-E2-3 (Low): Nothing holds C3: the tool may import judgeBundle only. old 24
- AD-E2-8 (Low): Plan view: a spawn on a light shape reads like the mouse pointer. old 24
- AD-E2-9 (Low): Plan view: the selection outline is weak on the lightest grey. old 24
- AD-E2-10 (Low): Plan view: shapes under about a pixel nearly vanish at first framing. old 24
- B1-MODES (decision): Level tool: do the symmetry tool and fairness panel also serve two-team maps?. old 43
- B1-LEAP (decision): Travel-time ruler: what 'leapers' are; the unit list to answer. old 54
- Editor objectives list leaves out refineries, power plants, the HQ and supply points. old 54
- (decision) Editor fairness panel: what counts as fair (per site, per pair, per cycle) is open. old 54
- Editor heatmaps and sightline checks meet open points (LOOP_V2, register questions). old 54
- Editor quality bars: EDITOR_V2 §4 sets none for speed or for editing during a match. old 54
- test-engineer's 1 (Low): No browser spec runs under a pop-up blocker, Brave's included. old 81
- its 2 (Low): A hidden tool tab's way back is untested (headless pages never hidden). old 81
- EA-L2-3: The play tab is the tool's own document, with its query and #play. old 81
- EA-L2-5: Tool names three or @shamble/types only by changing toolMayName. old 81
