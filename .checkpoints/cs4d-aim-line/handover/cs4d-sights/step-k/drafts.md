# Step k: the docs lines, drafted before the base is known

Written 2026-12-07 about 12:35 UTC. Outside git. The wording is the same on either base (73c834d5 alone, or with
main taken in); what differs is marked BASE. Numbers marked CI are filled from CI's run on 73c834d5.

## 1. STATUS, the aim line's row ("In flight")

### 1a. In step g's passage, one clause changes

old: `not yet held by a test, and step j's browser specs' to hold: that the picture draws his figure`
new: `held since step j's browser specs, below: that the picture draws his figure`

### 1b. Step j's passage, put in before `; **ALLOC-FLAKE** (Medium,`

; and j, the browser specs, the last step and rated second: **the sights' cases in the browsers' own engines** (`packages/e2e/tests/rules/sights.spec.ts`; CI runs it in the runner's Chrome and its Firefox): the committed text's 2,198 cases, answered line for line by the simulation (the test-only module's `sights_cases`, release profile) and by the page's copy (`checkCases` over `cast.ts`, `world.ts` and `f32.ts`, the two map worlds through the page's own reader), so the copy's `f32` steps give the simulation's bits in the engines a player runs and not in Node's alone; the copy's five files are served with their types erased by TypeScript's own `transpileModule` under the type check's options, each with no diagnostic and exactly the imports the spec lists (engine-architect's read named Node's `module.stripTypeScriptTypes`: an experimental API, and it needs a Node name that the specs' shared declarations file does not hold), and the reader's one import from outside the five is answered through an import map; **in Chromium only** (these specs draw, and the `firefox` project runs `rules/` and `replay/` alone): the line is drawn only while he aims (`skeleton/sights.spec.ts`: no segment before the press, its own segments in one draw call while the button is held, none after the release); his figure stands at the page's own turn (the test holds the ray the server hears still, `holdRay`: every post still goes, with the ray of the last one before; the cursor goes to his other side, the figure follows it while the server's facing stays, and once the server hears the cursor again its facing comes to the figure's; an agreement counts only once the page has posted a ray through the moved cursor and drawn twice after it); and no line is drawn over a replayed recording (the paced replay's first run: the same press at the same place draws the line in the live match, on a page load before, and none while the recording is replayed); the three read two readers of a development build, the picture's `drawnOwnTurn` and `drawnSegments` (read back from the drawn figure and the drawn lines object, never from what the picture was handed; the development report's rows of the same names), always `null` in a production build; the production scan does not hold their names; each of five changes fails its test, read in a scratch tree: `turnOwn`'s call taken out, the call moved to after the figures are placed, the line told that nothing is replayed, the line drawn while he does not aim, and one `f32` step taken out of the copy's facing (found by `odd-angle`, on the copy's side); the last of them and the import map ran in Chromium only on the build machine, which has no Firefox: CI's Firefox run of the spec is green; CI's seconds, as run, on the step's head (73c834d5) against step h's close (2539ab25), the two runs at one pace (the 76 tests both hold: 541.1 and 541.9 s): Chromium 80 tests in 9.4 minutes where 76 took 9.1, the four new tests 9.3 s (the two cases' 0.4 and 0.3 s, the line's 5.5 s, the page's turn's 3.1 s) and the paced first run 1.6 s more (15.8 s); Firefox 8 tests where there were 6, the two new ones 0.9 s; the Chromium total on a head that also holds main's newer tests is not yet measured; CI's reading of the hand-off code's allocation (`allocation.spec.ts`, which cannot see the casts or the line) is 300 bytes a frame and 713 a block at the step's head (61 frames in the window; the limit there 354.3 a frame) and was 317 and 729 at step h's close (64 frames; 352.9): the two readers show no rise that one run can tell from the runner's spread (304 and 325 on the step's two earlier commits)

### 1c. The count (after `(h also wrote the copy again and holds it by the heap test, its loops and the fence)`)

old: `, and about 6,300 are projected with step j's browser specs (k is docs);`
new, BASE ba4be1f0 (no main-in yet): `; counted at step j: 6,465 lines (6,501 with them) against main ba4be1f0: j is 436 lines, where the plan had 80 (the rule spec serves the copy's five files itself and holds each to its imports, the page's-turn test holds the server's ray still, and the replay case carries its own control); k is docs;`
new, BASE ddf117cf (or the main taken in): the same, with `counted at step j: 6,465 lines against main <the main taken in> (lane 3's 36 lines are main's now; 6,501 with them against main ba4be1f0): j is 436 lines, …`

## 2. STATUS line 3, a new first entry (BASE: names the take-in only if there is one)

`_Last updated: 2026-12-07 (the aim line's steps h and j, by lane 1's Builder V8: its row under "In flight" brought to step j, the heap test and the browser specs, with the count at step j` + [BASE: `; main <id> taken in by a merge in the worktree (#102 to #106): this line keeps both branches' entries whole, the aim line's two newest first, then main's, then the aim line's older ones; "In flight" keeps both sides' rows; REPO_MAP and DECISIONS keep both sides' lines`] + `). Before it: 2026-12-07 (the aim line's step g, …`

## 3. REPO_MAP rows (each: a sentence added at the row's end)

- `packages/client/src/picture.ts`: ` Since the aim line's step j: `drawnOwnTurn` (the turn the page's own soldier's figure stands at, read back from the figure) and `drawnSegments` (how many plain-line segments are drawn, read back from the drawn object), both always `null` in a production build; the development report and the browser tests read them.`
- `packages/client/src/render/`: ` Since the aim line's step j: `Soldiers.drawnTurn(row)` (`soldiers.ts`: a row's stand-in's turn read back from the figure, `null` while it is hidden) and `three-picture.ts`'s `drawnOwnTurn` and `drawnSegments`, which keep the row drawn as the page's own in a development build only.`
- `packages/client/src/overlay/`: ` Since the aim line's step j: `report.ts`'s `ReportData` and the report gain `drawnOwnTurn` and `drawnSegments` (the picture's readers of what it draws).`
- `packages/e2e/tests/skeleton/`: ` Since the aim line's step j: `sights.spec.ts` also holds that the sights' line is drawn only while he aims and that his figure stands at the page's own turn while the server hears a cursor that stands still; `report.ts` gains the report's two fields and `holdRay` (every input post still goes to the Worker, with the ray of the last one that went unheld).`
- `packages/e2e/tests/rules/`: ` Since the aim line's step j also `sights.spec.ts`: the sights' 2,198 cases in the browser's own engine, in both browsers, the simulation's side (the test-only module's `sights_cases`, release profile) and the page's copy (`checkCases`; the copy's five files served with their types erased by TypeScript's `transpileModule`, each held to its imports; the reader's outside import through an import map).`
- `packages/e2e/tests/paced/paced.spec.ts`: ` Since the aim line's step j the first run also holds the sights to a replay: the right button pressed on the picture draws the sights' line in the live match (a page load before) and none while the recording is replayed.`

## 4. The archive, #94's row (the plan's point; the advisor agent's condition 4)

Only once PLAY-TAB is in the DECISIONS of the tree k lands on (grep it; take the citation by script). The two passages:
- `lane 1's default, his veto open (BOARD-LOOP point 3)` → cites his PLAY-TAB (keep) instead.
- `route (b) is lane 1's default, his veto open: on a veto for (a), …` → route (b) stands by his PLAY-TAB (keep, 2026-12-05).
PLAY-TAB's entry is in DECISIONS in both trees (`docs/DECISIONS.md:22` at 73c834d5 and at 08a241bc: "2026-12-05 ·
PLAY-TAB", Play stays as lane 1 built it in L2 (#94)). Cited, never quoted (no quote marks around his words):

old 1: `that takes the bundle the tool hands it: lane 1's default, his veto open (BOARD-LOOP point 3);`
new 1: `that takes the bundle the tool hands it: lane 1's default, kept by his PLAY-TAB (keep, 2026-12-05, in `docs/DECISIONS.md`);`

old 2: `route (b) is lane 1's default, his veto open: on a veto for (a), `startGame` and `contentInHand` stay, the tab goes, and (a) needs a teardown,`
new 2: `route (b), lane 1's default, stands by his PLAY-TAB (keep, 2026-12-05, in `docs/DECISIONS.md`); had he taken (a), `startGame` and `contentInHand` would stay, the tab would go, and (a) would need a teardown,`

Not mine: REPO_MAP's row of the level tool's `src/play/` (line 165 of the merged tree) still says "lane 1's default
with his veto open": the level tool's row, lane 3's to change; named to his Advisor in k's post.
