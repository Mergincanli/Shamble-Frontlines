# Step e, the vector: design note for the advisor agent's ruling (builder V8, 2026-12-06)

Step e is approved in the delta (revision 8, section 5 row e; the vector's spec: `rust-reviewer-read-4d.md:193-216`,
`engine-architect-read-4d.md:58-146`, delta sections 7 and 8). This note settles what those leave open, before any
code. State: c pushed (a69c3d06, CI green); d and c2 built, checked and sealed as patches, held for lane 3's lines
(WINDOW-PINS (a)); e is written on top of c2 and committed after it.

## What is built (as approved)
- `crates/devtools/src/sights_cases.rs`: `made()` and `check(expected)` in `world_proofs.rs`'s pattern (`:801`, `:869`).
- `crates/devtools/vectors/sights-cases.txt`, written only under `SHAMBLE_WRITE_SIGHTS=1` by
  `crates/devtools/tests/sights_cases.rs` (the pattern of `tests/static_world.rs:103-105`).
- `wasm.rs`: `sights_cases(expected: &str) -> String`. `packages/sim-worker/boundary/sights.test.mjs`: both profiles,
  in `static-world.test.mjs`'s pattern, with one planted change found by its line.
- No line in a shared file: grep finds the static world's proof named only in devtools' own files, the boundary
  test, the rules specs and docs; no build list, CI file or source scan names a devtools export or a vector, and none
  names the page's source folders (so step f's `cast/` folder needs none either; checked again at f).

## Open points, each with my pick

**E1. One self-contained text file.** Line-based, space-separated, every float as its 8 hex digits, every centimetre
as a decimal. Order: a first line `shamble-sights 1`; `constant` lines by bits (`AIM_REACH_M`, `RAY_REACH`,
`FACING_NEAR`, `HOLD`) and whole numbers (`AIM_REACH_CM`, `AIM_HEIGHT_MAX_CM`); the worlds; the cases; a last
`counts` line. A world is `world <name> document <n>` followed by the document's canonical text (n lines), or
`world <name> solids` for a world no loader takes; then for both `box <low x y z> <high x y z>` or `box none`,
`floor <bits>` and one `solid <index> <id> <box|ramp+x|ramp-x|ramp+z|ramp-z> <six words>` per shape in rank order.
So the copy's reader, its narrowing and its rank by id are held by the solid lines, and one fetch serves a browser.
Pick: the test scene goes in as its document too (not named by sha256 as the read said): one path for every world,
in Rust and in the copy. The module gets the scene by `include_str!` of `content/maps/test-scene.json` (devtools is
not among `layering.rs`'s watched crates; `sim`'s own tests include it, `shot.rs:785`), so `sights_cases(expected)`
keeps one argument and a changed scene turns the native test red until the file is written again.

**E2. The rules' two values are the vector's own, on every line that uses them.** `facing` and `shot` lines carry
the dead zone's bits, `shot` lines the gun height's. The writer's constants are his Export's values today (1.36 m,
0.3 m), named as such, and are not read from `content/movement/soldier.json`: a retune of his then moves no vector
line (as the recordings replay frozen content), and the copy takes both from the page's content at run time anyway.
Why per line: with 0.3 fixed, `FACING_NEAR` (0.02) never decides, so its cases need a zone of 0; the 29 / 30 / 31 cm
and (18, 24) cm cases need 0.3; one case each at a zone of 2 and at another gun height shows the copy takes them as
parameters. `Rules` is built from `content::movement::TEST_TEXT` with those two fields set (both are `pub`).

**E3. The seeded rays draw their origins inside the scene's box.** The scene is x -32 to 80, z -24 to 24;
`world_proofs::ray` draws origins within 46 m of the origin, so reused as it is the window wall (x 66) would get no
ray from near it and half would start outside z. Pick: `world_proofs::ray` gains the origin's box as a parameter
(`pub(crate)`, with `Rng`), its own call passing today's numbers, so its draws and `static-world.txt` stay byte for
byte (its native test proves it); the sights' 1,000 rays pass the scene's box, y 0 to 30 m, the six kinds as they
are. The 1,000 shot paths: feet on the centimetre grid inside the box (y 0 for most, else 0.55, 1.5 or a drawn
height), a facing from `HEADINGS` over its length, an aim that is none (about 15%), within 35 cm of his centre (15%,
for the keeps) or `aim_point`'s answer to a drawn camera ray (70%), a reach of 0, 50, 400, 1,000 or 2,097,152 m, the
zone 0.3 (one in ten 0). Only whole-number draws and `f32` arithmetic, as `world_proofs` does.

**E4. No minus-zero case in the vector.** The read lists "a minus-zero corner" in the made map. A canonical text
cannot hold one (`number_text(-0.0)` is "0", `number.rs:263`; "-0" is refused as not canonical), and the page only
parses what the loader took, so no text the copy reads carries it and the case could never fail. Pick: the made map
has none; step f's `world.test` holds the copy's rule on a document built in code, as `collision.rs:110-119` says of
its own. Said here so that the read's list and the file differ knowingly.

**E5. The four shadows are one model with one fault each.** A shadow written apart from the rule proves nothing: it
may differ because it is wrong elsewhere. Pick: in the native test file only (not in the lib, so not in the Wasm
module), one model of the page's copy: a scan of every shape in index order with no tree (`enter_box`, `enter_ramp`),
then `aim_point` with `whole_cm`, `on_floor`, the facing rule, `shot_stop`, `on_shape` and `shot_path`, written once
over a number type (`f32` or `f64`) with three switches (ties to the higher index; rounding half up; the keep with
`<=`). The test asserts, in this order: (1) the model in `f32` with no switch gives the committed file line for
line, every world and every case (this also proves the copy's no-tree design on every case before step f); (2) each
shadow (`f64` with one narrowing at each output; each switch alone) differs on at least one line, and on each line
named for it: ties on the cursor ray's tie pair, the shot's two-shape tie and the seam; half up on the negative half
centimetres and on no positive one; the keep on the 30 cm and (18, 24) cm facings and the shot at 0.3 m, and on no
29 or 31 cm case; `f64` on the overflow ramp's ray and on one named ray, facing and shot found by the first run and
pinned by name. It prints how many lines each shadow moves. A named line a shadow does not move fails the test with
the case's name ("the missing case").

**E6. Branches.** Each named case carries the class its answer must have (ray: none, hit, ground; facing: kept,
turned; shot: none, or its aim case, its stop and short or not; cast: none, shape), and `made()` writes a line
`broken: <name>` where an answer is of another class, which no committed file holds. The `counts` line counts those
classes over all lines. The finer branches (which refusal, the lift, a clamp to the box, each keep) are tagged by the
model, whose answers (1) proves are the simulation's; the native test refuses a tag counted 0 and prints the tags.
The file's last line and the tags together are the read's "a last line counts each branch".

**E7. The cases** are the read's and the delta's lists whole (about 90 rays, 25 facings, 70 shot paths with section
7's and 8's named ones and condition 1's two, the three PATHS rays with their twins through `cast_ray`, the window's
casts), less E4's one. The made map: the tie pair `a_right` / `b_left` listed against id order, a ramp toward each
side, a floating box, the ids `p-1`, `p0`, `p_1`, `pa`, and a box face between whole centimetres (section 8's case).
The two PATHS worlds and a world with no aim box go in as solids.

## Size, against the stop line
Designed for e (rust-reviewer's count): the writer and checks 250, the export 10, tests about 70: about 330, which
the projection carries as about 1,090 counted (ratio 3.3). My estimate in counted lines: the lib file about 630 (the
tables of about 190 named cases at a line each, the worlds, the two generators, the lines' writer), the model about
300, the native test about 130, the boundary test 45, the export and `world_proofs`' change about 17: about 1,120.
The whole then projects to about 7,730 of 8,400 (count today 1,669 with c2). File size about 350 KB (the read said
about 250), not counted (`crates/devtools/vectors/`). If e passes 1,300 counted while being written, I stop and ask
his Advisor on the board before writing on.

## Asked of the advisor agent
A ruling on E1 to E7 (APPROVE, REVISE or ESCALATE each), on whether any of them changes what the delta approved
beyond a builder's latitude, and on anything this note misses that step f would then have to undo.
