# Step g, the line, the upright mark and his figure: design note for the advisor agent's ruling (builder V8, 2026-12-07)

Base: head 29db0a40 (step f pushed). The approved plan: `plan-delta-aim.md` revision 8, section 5's row g; section 4's
points 9 (the development line goes) and 13 (the upright mark: in); section 7's point 2 (red where the shot stops
short) and point 3 (the picture's change for red: `plainLines(points, count, colours)`, `PLAIN_LINES_MOST` 4 to 8, the
palette in `three-picture.ts`); section 6, his Brave list; engine-architect's read, section 3 (his figure turned by the
page). The mark's behaviour and numbers are his sandbox's start values, relayed by his Advisor (his line of 4
December: follow that reply at step g; his Brave check decides). The points below are what the plan left to g, or
what I judge differently from my own card.

## What g builds (as planned)
- `packages/client/src/cast/line.ts`: `AimLine`, made once per match with the match's `CastWorld` (or none), the
  movement table's two numbers and his body's height. `update(older, newer, blend, ray, aiming)` once a frame, between
  `link.pick()` and `picture.draw`: his pose as drawn (`ownPose`); on a new soldier id the page's facing and held aim
  are seeded from the newer block (his row's facing; the owner's aim when held); the page's own aim from this frame's
  cursor ray (`aimPoint`; none keeps the held aim, as the simulation's command with no aim leaves his aim); his facing
  by rule 2i (`facingToward`, with its keeps); `turn`, the turn three draws him at (NaN while he has no row or is
  down); and, only while he aims and stands, the shot's path (`shotPath`) and the segments. Numbers only, typed
  arrays made once, no allocation in `update`.
- `PictureFrame.ownTurn` (radians, or NaN for the server's): `three-picture.ts` writes it over his row's turn after
  `blendRows`, only while he is up. Every other soldier keeps the server's facing.
- `Picture.plainLines(points, count, colours)`: one palette index a segment (0 the plain colour of today, 1 the red
  stand-in); one `LineSegments`, a colour attribute made once, one draw call. `PLAIN_LINES_MOST` 8.
- `boot.ts`: the development line, its `console.info` and its closure go; `AimLine` is wired in every build.
- The `"aim-line"` marker leaves `build-checks.mjs` and `build-checks.test.mjs` (asked of his Advisor first: those
  files are shared with other lanes; my question AIM-MARKER is open).
- `docs/DECISIONS.md`: his UPRIGHT-MARK line (his message of 4 December, item 4, quoted whole by script) and his
  SLOPES-350 (b), relayed, by script, as the card says.

## Points for ruling
**G1. The floor under the line's end is the page's own reading of the map, not a fact of the shot.** The mark runs
from "the floor under the line's end" up to the end. That floor: the highest box top or ramp surface under the end
that lies at most 5 cm above it, else the ground; the mark shows only when the end is more than 0.15 m above it.
My card said: if the mark needs a point `ShotPath` lacks, the field joins `ShotPath` and the vector (version 2)
before g. I judge that this point is not the shot path's: the simulation has no rule that reads it, nothing a shot
does depends on it, and its two numbers (5 cm, 0.15 m) are display start values his Brave check may change. Putting
it in `shot.rs` would add a display rule to the simulation core and freeze its numbers in 1,071 lines of a
committed vector. So: `floorUnder(world, x, y, z)` in `line.ts`, over the `CastWorld`'s arrays (footprint test; a
box's top; a ramp's height at the place by `body.rs`'s `height_at` formula written with the copy's f32 operations),
held by unit tests on hand-built worlds, with the two numbers as named constants. No change to `shot.rs`,
`ShotPath`, the vector, `check.ts` or `FIRST_LINE`. By row g's own rule this function is rated first (new geometry
arithmetic on the page); the rest of g is second: it does no arithmetic on the copy's answers but the turn
(`Math.atan2`, as `rows.ts`'s `turnOf`) and the gun tip (`gunTip`, as today).

**G2. Where the line ends, and where the mark stands.** With an aim that turns him: if the shot reaches the aimed
point (the path's `t` is 1 or more), the line ends at the aimed point (`aim`), though the shot itself would fly
on (a level shot over a floor spot is stopped only by a shape or its reach): this is Brave step 3, "the line runs
level at the gun's height ... and the upright mark joins it to the spot". If something stops the shot before the
aimed point (`t` below 1), the plain line ends at the stop (`stop`); when the path says `short`, a dot marks the
stop, the line runs on in red to the aimed point and a red mark stands there (section 7, point 2; the red and the
dot follow `short` and nothing else). With no aim that turns him (no aim yet, the close aim), the line runs level
along his facing to the stop. The mark stands under the plain line's end: the aimed point when reached, else the
stop (when short, under the dot; his screenshot shows it under the stop, and the relayed rule says "under the line
end": I read the plain line's end, where the end dot is, so the two agree; listed for his veto).

**G3. The page's draw length is `AIM_REACH_M` (400 m) until Shoot brings the gun's range.** `shotPath` takes a
reach in metres; the plan calls it the page's draw length and leaves the fade past the gun's range to Shoot. With
400 m the line reaches every point an aim can lie at unless a shape stops it. A new number would be a look
decision; this one is the copy's own constant. Listed for his veto.

**G4. The mark is one more plain segment in the plain colour** (point 13: "one more `plainLines` segment"). His
sandbox draws a thin bar 0.025 m square, in the end dot's colour, see-through, over the scene. A line segment has
no thickness of its own and `plainLines` keeps its material (point 9: no look is decided here). Listed for his
veto as stand-ins: the bar's thickness, the see-through and the drawing over the scene.

**G5. `line.ts` imports two modules outside the folder: `../soldier/rows.ts` and `../soldier/stand-in.ts`**
(engine-architect's order: the posted ray, `ownPose`, the page's aim, rule 2i, `gunTip` from the page's turn, the
shot path, the line). Both are numbers only. The fence test gains: `line.ts` alone may import those two, by name;
and each of those two imports only the types package or the other (so no three, no DOM and no part of the app can
reach the folder through them). The other way, handing `AimLine` his pose, id, seeds and gun tip from `boot.ts`,
keeps the folder closed but moves the order of the steps into `boot.ts`, where no unit test runs it.

**G6. Small additions outside the folder.** `soldier/rows.ts`: `ownId(block)` (his soldier id, or `NO_SOLDIER`)
and `ownFacing(block, out)` (his row's facing, x and z), for the seed. `app/content.ts`: `ReadContent` gains
`sights: { gunHeightM, closeAimM }` from the movement table (`gun_height_m`, `aim_dead_zone_m`), handed to
`AimLine` as the content's doubles (the copy narrows them, step f's F6). `picture.ts`: `ownTurn`, the `colours`
argument, `PLAIN_LINES_MOST`; engine-architect reviews that file at the close.

**G7. The committed render counts change and are measured again.** `packages/e2e/tests/skeleton/render-counts.json`
counts the development line in its `test-scene` baseline (1 draw call, 1 line, 1 geometry). After g a page that
is not aiming draws no line: the baseline is measured again in the container's Chromium on the built development
page, and its note says so. The aiming page's counts are step j's spec ("the line only while aiming").

**G8. Tests in g.** `line.test.ts` (new): the seed on a new id; the kept aim when the cast gives none; each keep;
the turn equal to the vector's facing cases; `turn` NaN while down or without a row; no segment unless he aims
and stands; the segments' points and colours for an aim reached, a short shot (dot, red part, red mark), a kept
facing, a floor aim with its mark; `floorUnder` on a box top, a ramp, the 5 cm rule both ways, the ground;
the 0.15 m rule both ways; the count of segments never above `PLAIN_LINES_MOST`. `rows.test.ts`: the two new
readers. `fence.test.mjs`: the file list and G5's rule, with plants. The picture's override: a unit test that
only his row's turn is written and only while he is up, if `three-picture.ts` lets a test reach it without a
renderer; otherwise it is engine-architect's at the close and step j's spec. `build-checks.test.mjs`: the marker's
sample text. The gate and the whole check as each step. Before and after renders (`/render-ab`) at the close, for
art-director's look, which stands in for his Brave check by his BOARD-LOOP.

**G9. Size.** The plan's page share for g is about 125 code and 160 tests designed; with the red part and the mark
my read is 330 to 480 counted lines. Counted so far 4,649; the rest (g, h, j, k) projects to 2,565 at 3.3. I post
the count at g's close.
