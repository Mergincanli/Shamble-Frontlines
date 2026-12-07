# The advisor agent's rulings on step e's condition 7 as built and on step f's design note (2026-12-06, about 23:20 UTC; saved by builder V8 as given)

**Advisor agent, 2026-12-06.** I worked from main's advisor.md: it is the same in this worktree as on origin/main. I edited nothing and ran no build or test.

**Ruling 1, step e's condition 7 as built: APPROVE. Nothing has to change before the commit.**
- I'm reading my own condition 7 by what it is for: every reason for a refusal or a keep needs a named case where it decides alone, so a copy that drops that check gives a different line. The build does that.
  - A reason's tag counts only when that reason holds alone (`Model::refused`, tests/sights_cases.rs:151-159).
  - Each tag is asserted above 0 on the named cases only (:611, :616-617).
  - The cases with several reasons are pinned by count (:620-622), and a tag no list declares fails (:623-628).
- The words "exactly one" can't be met without cutting tests. The six cases hold several reasons whatever their numbers:
  - a NaN in the direction makes the length NaN, so "too short" holds too (aim.rs:95-96);
  - a NaN origin y, or a zero direction, has no way down (aim.rs:109);
  - a NaN facing fails both of the shot's checks (shot.rs:125-133).
- Judging "no way down" from the ray alone (:393) is the right test. The cast refuses those rays itself (collision.rs:437-443), so a copy without the aim's range check would reach the floor exactly where `down` holds.
- The model's reasons match the simulation's: the cast's three are `cast_ray`'s (collision.rs:441), the shot's two are `shot_stop`'s (shot.rs:125-133).
- "No aim yet" and "a distance that is no number" are tagged by an early return (:307-320). They still stand alone:
  - NONE's x is the type's least (aim.rs:19-21), hundreds of metres from every named centre.
  - In the simulation a NaN distance keeps through both comparisons (aim.rs:171).
- **Low, rides to the close's review:** the ray-alone test also tags as "alone" seven cases where a copy without the aim's range check would still answer none, because the floor crossing is no number: nan-origin-x and -z, inf-origin-x, -y and -z, inf-direction-x and -z.
  - Three cases do hold that reason alone (my reading, not a run): beyond-origin (would give `ground 3000 100 0`), beyond-direction and inf-direction-y (`ground -100 100 0`). So the condition's purpose holds.
  - Optional and free before the commit: one sentence in commit-msg-e2.txt naming those three.
- **Low, rides:** `SEVERAL` pins counts, not names (:76-81), so two cases could swap and keep the count.

**Ruling 2, step f's design note: APPROVE as a whole, with conditions 1-6.**
Risk tier 1. The note touches no decision of Mustafa's, not the look, no hard constraint, no kit or gate file, and none of the other lane's files. His CAST-COPY (a) (DECISIONS.md:166) allows the copy for the line and the figure's turn, and ADR 0004 carries the exception (:287, :372).
- **F1 APPROVE.** Precedent: content-ties.test.mjs:3-4.
- **F2 APPROVE.** The simulation's `narrow` turns -0 into 0 (collision.rs:111-119), and the floor comes from the narrowed bounds (`floor_y`, :336). See condition 5.
- **F3 APPROVE.** The shadows show the text tells those four faults apart, and any copy that matches every line is held by it.
- **F4 APPROVE.** No difference from the reads.
- **F5 APPROVE**, with condition 3.
- **F6 APPROVE**, with conditions 1-2. The copy's door is the right place.
  - `Rules` narrows with `as f32` (rules.rs:294-295), which rounds the way `Math.fround` does, and fround of an f32 gives it back unchanged. So narrowing again does no harm, and g rounds nothing.
  - The pin bites for the gun height. A Python run of f32 arithmetic gives `fround(y+1.36) != fround(y+fround(1.36))` for y = 0.55 and 1.5 (78 of 1,503 seeded heights, sights_cases.rs:820-821).
  - The vector can't see the zone's narrowing: fround(0.3) > 0.3 with no f32 between them, and 0 and 2 are exact. Nor the reach's or the limit's, which are already f32 in the text.
- **F7 APPROVE**, with conditions 3-4. A module only tests use is fine in the folder.
  - The source scan reads every non-test script there (sources.spec.ts:34, :177) and objects only to names.
  - The markup scan reads every file, tests, comments and strings included (build-checks.mjs:150-158, :188-201).
  - The build ships only what the page's entry imports.
- **F8 APPROVE.** Row h measures it.
- **F9 APPROVE**, with condition 5. Failing closed is safe: the page shows no line, never a wrong one.
  - The loader refuses bounds off the grid or past the reach (map.rs:328-333) and every non-ASCII id (json.rs:77-92). So only maps built in code reach `aim_box` (collision.rs:147) and `face_cm` (:127).
  - Too many shapes, a corner that is not finite and no thickness are refused the way `build` refuses them (:270-302).
  - Leaving out the tree-depth check (:313) is fine: such a map never starts a match.

**Conditions for f**
1. `checkCases` maps a line's rule bits to the content's doubles through a five-entry table. Bits outside the table fail the check, never fall back to the f32. One assertion shows the pin bites: at least one shot line has a feet height y with gun height 1.36 where `fround(y+1.36) !== fround(y+fround(1.36))`.
2. Hand-built cases for what the vector can't see: the zone (a value whose f32 lies below it, for example 0.35, at exactly that distance), the reach and the limit.
   - Each is handed as a double and as its f32 and gives the same answer.
   - Check once that each case bites by taking the narrowing out, and record that in the commit.
   - The vectors the simulation takes as f32 (ray, feet, facing, centre) are `Float32Array` in the signatures.
3. `fence.test` also holds that no non-test file under packages/client/src outside cast/ imports `check.ts` or names `castWorldOf`. No new file says "WebAssembly", even in a comment.
4. Code and tests stay inside what the scans and row j allow:
   - the modules use only type syntax that can be stripped (no enum, namespace or parameter property), so row j can serve them through `stripTypeScriptTypes`;
   - no new file holds a `MARKUP_SINKS` text or a `WAYS_IN` name (sources.spec.ts:53; for example a variable called `location`);
   - no package.json or lock change.
5. Each `document` world goes JSON.parse → `readMap` → `buildCastWorld` (never `castWorldOf`). Each is held to the text's `box`, `floor` and every `solid` line (index, id, form, corner bits), the TypeScript twin of tests/sights_cases.rs:702-763; a null fails. `world.test` covers a -0 lower bound (floor bits 0) and each refusal that fails closed.
6. f's commit names `check.ts`, `checkCases` and `castWorldOf` as additions to the delta's list for f (plan-delta-aim.md:97-104, :197), and records F6 and F9. REPO_MAP's row says `check.ts` is for tests only.

The count stands at 8,398 projected (8,434 with lane 3's lines), at AIM-FIT (b)'s 8,400, so the delta's projection before g binds. Your tripwire at 1,500 stands.

**Not checked:**
- I ran no build, test or vector. The six cases' reasons, which cases bite and the list of seven come from reading the code. The gun-height result comes from a Python run of f32 arithmetic.
- I did not trace the level tool's play path (`contentInHand`, start.ts:7). Whether that path runs the loader decides only whether a refused map could reach the copy, and failing closed covers it.
- I did not read the staged boundary test or the STATUS and REPO_MAP lines.

**Decisions needed:** none.
**For Mustafa:** nothing.

_Builder's note: step e's second part was committed (5f89a34b) before this ruling arrived; its message discloses the six mixed-reason cases as drafted. The two Lows ride to the close's review._
