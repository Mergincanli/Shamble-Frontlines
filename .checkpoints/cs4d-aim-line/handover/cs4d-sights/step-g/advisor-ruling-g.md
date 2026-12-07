# The advisor agent's ruling on step g's design note (received 2026-12-07, about 00:15 UTC; saved as given)

Asked: `step-g/design-note.md`, points G1 to G9, and G10 (the development replay), sent while it worked. Head
29db0a40, main a4ff577c. The agent's report, whole:

---

**Step g design note (G1 to G10): verdict and conditions**

I worked from main's advisor.md (`git diff --stat origin/main -- .claude/agents/advisor.md` came back empty). Head is 29db0a40, main is a4ff577c. I edited nothing and ran no build or test.

**Verdict: APPROVE g, with conditions 1 to 14.**
- G4 is in part REVISE: the line, the dot and the mark must be drawn over the scene.
- G10 is APPROVE, with the check moved into `AimLine.update`.
- Nothing goes to Mustafa.
- Two notices go to his Advisor: the G1 outcome now, and the art-director reading before the close.

**G1. APPROVE: the floor under the line's end stays a page reading, `floorUnder` in `line.ts`. No change to `shot.rs`, `ShotPath` or the vector.**

This reverses my own earlier sentence, which said this point "is never computed in g" (`step-c/advisor-step-c-gaps.md:54-56`). Your card repeats it (`.checkpoints/cs4d-aim-line.md:42-44`). I am amending it here, for these reasons:
- **Nothing in the simulation reads it.** The only floor-height code in the simulation is `body.rs`'s private `height_at` and `height_near` (body.rs:90, :111), used for a body's footing. There is no rule like "the highest top within 5 cm, else the ground". No shot, command, state or wire value reads it.
- **ADR 0004 is not engaged.** Part 7's exception (0004:286-289) and part 10's "not a second query set" (0004:371-373) cover copies of simulation queries. The list there is shots, sight, blasts, melee, the aim point and the arc preview. This reading is none of them.
- **CAST-COPY allows it.** It lets the page copy the cast only to draw his line and turn his figure, with nothing entering a command, the state or the wire (DECISIONS.md:166). The mark is part of the line, and its answer goes to the picture only.
- **The section 6 rule cuts the other way.** VISION_V2 §6.2's "aiming at height" is already met in the simulation by `shot_path`. A simulation field for a display reading would serve no simulation need, which is the "for later" pattern CLAUDE.md marks REVISE. It would also tie his Brave-tunable 5 cm and 0.15 m to Rust, a new version of the vector (1,071 shot lines) and a first-rated step on every tweak.
- **Row g allows it.** Row g (plan-delta-aim.md:199) rates a part with new arithmetic first; it does not ban it. So `floorUnder` is rated first, as you say.

Conditions:
1. **Header and constants.**
   - `line.ts`'s header says `floorUnder` is display only, no copy of a simulation function, not held by the vector, and makes no bit-equality claim with `height_at`.
   - If a simulation rule ever needs this reading, the simulation's function and a vector case come first and the page copies it then.
   - The 0.05 and 0.15 m are named constants. Their comment says only: his sandbox's start values (UPRIGHT-MARK), his Brave check decides.
   - No file names where the reply was posted or quotes its text. His DECISIONS line (`after-the-84-answer.md:14`) is quoted whole by script; the word "board" in it is no address (`a2/advisor-a2-scope.md:8`).
2. **Tell his Advisor before the mark's code is built.** The reply said "judge it, and if so add it first". Post that the judgment was made and why, with this ruling's path. Since the reply asked for the judgment, you need not wait for an answer. If he overrules, the field goes into `ShotPath` and the vector in a first-rated step.

**G2. APPROVE as a default for his veto (BOARD-LOOP: list it in the summary). It contradicts nothing he decided.**
- **Ending at the aimed point when the shot reaches it** follows from AIM-THROUGH (a) (DECISIONS.md:167): the mark "shows where the aimed spot lies below it", which needs the line to end over the spot. It also matches Brave step 3 (plan :217-218). The plan left the line's end to the reply (:276-277).
- **The mark under the stop when short:** I looked at his screenshot (`his-words/…aim-height-and-collision.png`). The orange height tick hangs under the white dot at the collision, with red beyond it. Reading "the line end" as the plain line's end matches it, so plan :266-268 raises no difference.
- AIM-CLOSE-WHERE (b) (the keep's level line) and WINDOW-MUST-FIX are held as before.
- **Low:** for an aim between 0.3 m and about 0.9 m, the gun tip (0.92 m ahead, `stand-in.ts:17-20`) lies past the aimed point, so the line runs backward. List it with Brave step 7.

**G3. APPROVE as a default for his veto.** The fade past the range is Shoot's (DECISIONS.md:40). **Low:** give the draw length its own name in `line.ts`, set to `AIM_REACH_M`, with the comment "until Shoot brings the gun's range".

**G4. A plain segment in the plain colour: APPROVE. Thickness and 90 % see-through stay stand-ins (point 9, :144-148). "Drawn over the scene": REVISE.**
- **High (design):** three's default is `depthTest = true` (three 0.187, `node_modules/three/src/materials/Material.js:220`), and `three-picture.ts:74` keeps it. Brave step 8's first case (plan :229-243) would show the plain line vanishing short of the wall, then red beyond it, with no dot and no mark:
  - The stop is on the west face of the 2.5 m thin wall at (30, 1.36, 7).
  - The resting camera is at about (57.19, 24.5, 22.21), east of the wall.
  - The sight line from the stop is 1.53 m high where it meets the east face. So the stop, its dot, the mark and the last about 1.3 m of plain line are hidden. I worked this by hand, not rendered.
  - That is the very case AIM-REFERENCE asks for.
- **What to build:** the reply says the mark is drawn "over the scene like the line", and plan :266-268 says the reply is built where it differs. So:
  3. The plain-lines object is drawn over the scene (no depth test, drawn last). Name it as a second exception to point 9 beside point 3's colours, list it as his sandbox's default for his veto, and have engine-architect check it at the close. Change-set 8's tracers will need their own object.
  4. Step 8's thin-wall case is in the art-director's render set, and step 8's expected result names the dot and the mark.
- If the reply's own text says otherwise (I could not read it), say so to his Advisor and keep depth testing. Step 8's expected result is then corrected.

**G5. APPROVE the two-name exception, not handing the inputs in from `boot.ts`** (that is untested order, against engine-architect's read :174-175).
- The note's rule is looser than it reads. `rows.ts:1` imports values from `@shamble/types`, while the folder allows types only (`fence.test.mjs:31`).
5. The fence must hold all of these:
   - The file list becomes the five, with `line.ts`.
   - Only `line.ts` may import from outside the folder. It may import only `../soldier/rows.ts` and `../soldier/stand-in.ts`, as named imports on single lines: no `* as`, no re-export, no import that only loads a file.
   - No other file of the folder imports `line.ts`. The vector-held copy must never depend on code the vector does not hold.
   - Each run reads both soldier files and pins their exact imports: `rows.ts` takes `{ BLOCK_BYTES, BLOCK_LAYOUT }` from `@shamble/types`, and `stand-in.ts` takes `{ UP }` from `./rows.ts`. Neither may load a module by a call or hold the module-kind word or any development marker.
   - Each new rule is planted and fails alone.
- Equally acceptable: `AimLine` outside `cast/`, as `fence.test.mjs:95-97` already models. The folder then stays the vector-held copy only. Name the move in the commit, and let the fence's second test also hold that file's imports.

**G6. APPROVE**, with:
6. The block carries his aim in metres, as f32(cm) divided by 100 (`crates/client-endpoint/src/block.rs:226-228`). Seeding the page's centimetre aim from it is a rounding in g, which row g rates first (:199). Add a reader in `rows.ts` that gives whole centimetres, with a test that round-trips every centimetre of the range through the block's own encoding:
   - x and z from -32,767 to 32,767;
   - y from 0 to 65,535.
7. `content.test.ts` follows the change to `ReadContent`. Engine-architect reviews `picture.ts` (its own header, `picture.ts:4`).

**G7. APPROVE.** Re-measuring is the right source: the baseline was measured that way (its note in `render-counts.json`).
- Only `skeleton.spec.ts:118` compares the test scene, and it is an exact match.
- `content.spec.ts:12` compares the empty page, which draws no line before or after.
- No unit test pins the development line's behaviour.
8. Pin the prediction before measuring: 1 draw call, 1 line and 1 geometry fewer, nothing else moving. Any other change comes back to me before the commit. The file's note gets the date, the head and "not aiming".

**G8. APPROVE**, with:
9. Add these tests to `line.test.ts`:
   - **On the real test scene** (JSON.parse, then `readMap`, then `buildCastWorld`), confirming each Brave step by a test before it goes on his list (plan :308-309; engine-architect :175):
     - step 2, the hole: no red;
     - step 3, the floor beyond the window: a level end and a mark from the floor;
     - step 4, a box top or roof: no mark;
     - step 8, the thin wall and the steep platform's side (dot, red, red mark, mark under the stop) and the cover wall (no red).
   - **Hand-built worlds:** a point on a wall's side face gives the ground; each of the four ramp directions; overlapping tops give the highest; exactly 5 cm counts in; exactly 0.15 m shows no mark.
   - **No world:** turn NaN and no segments. Otherwise his figure turns toward a stale seeded aim (Medium).
10. The override goes in a pure helper in `rows.ts`, unit-tested: only his row, only while up, NaN leaves the server's turn. Make it testable rather than leaving it to the close.

**G9. APPROVE**, with:
11. State the unit. "330 to 480 counted" reads like designed lines, since f alone counted 1,192 (card :39-40).
   - Re-project with `floorUnder`, the test-scene cases, the centimetre reader, the override helper, G10 and the fence.
   - At g's close, post the count. If the projection passes 8,400, stop and ask his Advisor before h. No test is cut.

**G10. APPROVE: no own turn and no line during a replay.**
- Losing the replay's aim line is acceptable. Plan point 9 removes the development line, and no replay spec reads lines or counts (grep).
- `replayState` is always "none" in production (`worker-link.ts:315-318`).
12. Put the check into `AimLine.update`, for example a `live` flag, so `line.test.ts` holds it. That follows G5's own argument. While not live, the turn is NaN and `plainLines(…, 0)` is still called: segments stay drawn until the next call (`picture.ts:140-141`).

**What the note misses**
13. Two shared files are gated by his item 8 of 6 December:
   - His words say a line in `build-checks.mjs` goes to his Advisor first (`his-words/mustafa-2026-12-06-for-builder-v8.md:22`). So AIM-MARKER gates g's commit.
   - The `console.info` and the `"aim-line"` marker must go together: a development build without a listed marker fails (`build-checks.mjs:290`).
   - Build and test meanwhile, and hold the commit until he answers.
   - REPO_MAP.md:137 ("`DEV_MARKERS` holds … `aim-line`") follows in g's commit.
14. Condition 8 and point 9 restated:
   - the material goes white with vertex colours;
   - `PLAIN_LINE_COLOURS` lives in `three-picture.ts` as `THREE.Color` values, while `picture.ts` names only the indices (plan :451-456);
   - `PLAIN_LINES_MOST`'s comment names the aim line;
   - `AimLine`'s output reaches only the picture: `link.frame` still posts the ray;
   - SLOPES-350 (b) is quoted by script from his item 7 (`for-builder-v8.md:20`), with (b) in the builder's words as it was put to him.
- **Low:**
  - The note cites the picture's change as section 7, point 3; it is section 8, point 3 (:440).
  - Comments that name the development line go stale: `stand-in.ts:4`, `render/soldiers.ts:26`, `render/soldiers.test.ts:58` and the test title at `rows.test.ts:181`.

**Risk tier and reviewers**
- **Risk tier 1, needs-mustafa.**
  - g touches game code, plus `docs/DECISIONS.md`, a decision doc.
  - The pull request carries a row under `content/source/`, ADR edits and a visible change.
  - The branch's diff has no risk-tier-2 file (`git diff --name-only --no-renames origin/main...HEAD`).
- **The one review pass stays as planned:** rust-reviewer, netcode-architect (the recordings), and engine-architect (the copy, `picture.ts`, the fence exception, the override, drawing over the scene).
- **Art-director** looks at the close, on `/render-ab` before and after: the page not aiming; the floor beyond the window; the thin wall when short; a box top.
  - His item 11 of 6 December (`for-builder-v8.md:28`) and BOARD-LOOP point 4 (DECISIONS.md:35) make that look the stand-in for his Brave check. My reading is that it does not count against step 5's three.
  - That is a reading of his words: send it to his Advisor before the close.

**What I did not check**
- The reply's own text; all I had was the relay.
- Any run: the occlusion is hand arithmetic.
- `advisor-plan-aim.md` beyond grep.
- Whether `three-picture.ts` can be built in Node without a renderer.

**Decisions needed:** none.

**For Mustafa:** nothing.
