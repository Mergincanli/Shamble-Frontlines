# Step j: the browser specs. Design note and the points for the advisor agent's ruling (outside git)

Drafted 2026-12-07 about 10:15 UTC, while h's 360 runs went. Not built. The delta's row j (revision 8, approved):
"The browser specs: the vector in Chromium and Firefox (rules folder), the line only while aiming (skeleton); CI's
allocation reading before and after". Rated second. Planned size 0 / 80 counted ("one short spec").
Handed to j since: g's two wiring points not yet held by a test (the card): that the picture draws his figure at the
page's turn between ticks (`three-picture.ts:151`, its call of `turnOwn`), and that `boot.ts:329` hands the line the
replay's state (`link.replayState === "none"`), so that no line shows while a recording is replayed.

## What j holds, test by test
1. **`packages/e2e/tests/rules/sights.spec.ts` (new; runs in Chromium and in Firefox by the config's `rules/**`).**
   As engine-architect's read has it (`engine-architect-read-4d.md:107-110`): both sides of the text in the
   browsers' own engines, served as `static-world.spec.ts:16-28` serves its module, from a made-up address.
   - (a) The simulation's side: the test-only module's `sights_cases(text)` in its release profile gives "" on
     `crates/devtools/vectors/sights-cases.txt`, and names the line when one centimetre of a ray's answer or one
     bit of a shot's `t` is changed (the two bites `packages/sim-worker/boundary/sights.test.mjs` has under Node).
   - (b) The page's copy: `cast/check.ts`'s `checkCases(text, read)` gives "" and names the same two changed lines.
     The copy's four files (`check.ts`, `cast.ts`, `world.ts`, `f32.ts`) are served after Node's own
     `module.stripTypeScriptTypes` (their imports of each other carry `.ts`; `@shamble/types` is types only and is
     erased). The two map worlds go through the page's own reader, `app/content.ts`'s `readMap`, served the same
     way; its one value import, `@shamble/sim-worker` (`LOCAL_MAP`, `MAX_BUNDLE_BYTES`, neither read by `readMap`),
     is answered through an import map by a two-line module the spec writes from the package's real values.
   - Counts asserted as under Node: 18 casts, 1,080 rays, 5 floors, 24 facings, 1,071 shots; 2,198 cases.
   - Probed (10:47 UTC, Node 22.23.5, nothing written): `module.stripTypeScriptTypes` takes all five files as they
     are (no syntax it refuses); after it the only import left that is not one of the five is `content.ts`'s
     `@shamble/sim-worker`. Not probed yet: the import map under Firefox's BiDi driver, and the seconds.
2. **The line only while he aims (`packages/e2e/tests/skeleton/sights.spec.ts`, one more test; Chromium).**
   On the page at his spawn, standing: the report's render counts are the committed `test-scene` baseline; with the
   right button held and the echo back, 1 draw call, 1 geometry and 2 programs more and 2 to 7 lines more; after
   the release, 12 draw calls and 162 lines again, the geometry and the two programs kept (the numbers
   `render-counts.json`'s note already states, now held).
3. **His figure at the page's turn between ticks (same spec file, one more test; Chromium).** The spec holds the
   page's input posts back (its own wrapper of `Worker.prototype.postMessage`, as `report.ts`'s `watch` wraps it,
   dropping the page's input posts while a flag is set), moves the cursor to his other side, waits two frames, and
   reads: the server's facing in the report has not moved (it never heard), and the drawn figure has turned to the
   cursor. Then the posts flow again and the server's facing follows. This needs the drawn turn in the report.
4. **No line while a recording is replayed (`packages/e2e/tests/paced/paced.spec.ts`, inside its one test or one
   more; Chromium).** While the replay runs, the right button is held on the picture: no line is drawn.

## Points to rule
- **J1. How a spec reads what is drawn (tests 3 and 4, and a firmer test 2).** The development report already
  carries one drawn value, `cameraYaw: picture.cameraYaw()` (`boot.ts:255`). Proposal: two more, read back from the
  drawn objects and never from what was handed in: `ownTurn` (the own figure's root `rotation.y`, or null when no
  figure is his) and `lineSegments` (the aim line object's drawn segment count, 0 when it draws nothing). About 20
  lines of page code (`soldiers.ts` a reader, `picture.ts` and `three-picture.ts` two methods, `boot.ts` two report
  fields, the report's type). Other ways, each weaker: (b) pixels of the gun bar in a screenshot (the camera moves
  with the cursor: fragile); (c) render counts alone for test 4 (the replay's scene brings new geometry into view,
  so a count can move for another reason). Pick: the two report fields.
  Read since: the report and the scene hook exist only in a development build (`boot.ts:207-275`, under
  `__SHAMBLE_DEVTOOLS__`), and `picture.inventory()` answers null in a production build (`three-picture.ts:138-141`).
  The two readers follow that: read only inside the development block, each answering as `inventory` does in a
  production build. The line reaches the picture through `plainLines(points, count, colours)` (`picture.ts:150`), so
  `lineSegments` is read back from that drawn object (its draw range and whether it is shown), not from `count`.
  Whether a production build then still holds a marker of them (the production scan's list is a shared file, not
  mine) is checked before building: if a marker would be needed there, it goes to his Advisor first.
- **J2. Holding the input posts back in test 3.** It changes what reaches the Worker during one test (nothing of
  the page's code). Without it the server's facing and the page's turn agree within a tick, and no test can tell a
  missing `turnOwn` call from a present one. Pick: hold them back, say so in the test's header.
- **J3. The import map's two-line module in test 1(b).** The reader under test is the page's own file; the stand-in
  module carries the package's real two values, read by the spec from the package. Pick: as written. Otherwise the
  whole of `packages/sim-worker/src/index.ts` and what it imports would be served.
- **J4. "CI's allocation reading before and after" (the delta's row; h's ruling, condition 11: it stays).** A
  report only: `allocation.spec.ts`'s printed bytes a frame in CI's toolchain log on g's head and on j's head. No
  code: the browser check with the line on is a later change-set (his Advisor's placing).
- **J5. Size and seconds.** About 200 to 260 counted lines (the rule spec 90, the three skeleton and paced cases
  120, the page's two readers 20 with their unit tests 30), against the delta's 80: told to his Advisor with the
  plan, with the measured seconds each new test adds in Chromium and in Firefox (his Advisor asks for them: the
  browser tests read 11.3 to 13.0 minutes against 16).

  Estimate of the seconds, from CI's own list on fef8f2d2 (`step-h/ci-toolchain-fef8f2d2.log`; Chromium 76 tests
  in 8.7 minutes on this branch, Firefox 6 in 30 s): the rules specs take 0.2 to 3.7 s each in Chromium and 0.4 to
  4.5 s in Firefox, a sights test about 5 s, a paced test about 14 s. So: the rule spec's two tests about 2 to 6 s
  in each browser; the two skeleton tests about 10 s; the replay case inside an existing paced test about 2 s
  (as a test of its own about 14 s: so it goes inside one). About 15 to 20 s more in Chromium and 2 to 6 s in
  Firefox; measured numbers follow the build.
- **J6. Where test 4 sits.** `boot.ts:326` takes "he aims" from the page's own held button, not from the block, so
  during a replay the right button held on the picture is the case: no line and no turn may follow. It goes inside
  `paced.spec.ts`'s first test (the camera still), after the replay runs and before its verdict: the button is
  pressed, two frames drawn, `lineSegments` read as 0, the button released. The page's posts are ignored by a
  replay (the test already asserts `ignoredPosts` above 0), so the hashes do not move. Pick: inside that test.

## Not in j
- The browser's allocation check with the line on (a later small pull request).
- `sights.spec.ts` in Firefox (it draws; FIREFOX-GL's follow-up).

## The plan as approved (2026-12-07 about 11:05 UTC; `advisor-plan-j.md`, APPROVE with conditions 1 to 10)
Risk tier 1 (tests, and page code that only a development build reaches). Rated second. Reviewers: the close's pass,
unchanged. Changed by the ruling: J2 holds the ray and forwards every post (no post is dropped); J6's press is below
the readout, with a positive control in the same test.

**Files and symbols (condition 1). No other file (condition 9).**
- `packages/client/src/render/soldiers.ts`: `Soldiers.drawnTurn(row: number): number | null`, new. Reads the row's
  figure back: its root's turn about y, or null while the figure is hidden. Uses no new export of `rows.ts`.
- `packages/client/src/render/soldiers.test.ts`: one test that holds `drawnTurn`.
- `packages/client/src/picture.ts`: `Picture.drawnOwnTurn(): number | null` and `Picture.drawnSegments(): number |
  null`, new (named apart from `PictureFrame.ownTurn`). Each null in a production build, as `inventory()` is.
- `packages/client/src/render/three-picture.ts`: the two methods. `drawnOwnTurn` reads `soldiers.drawnTurn` of the
  row the last frame drew as the page's own (`ownSlot`, existing); `drawnSegments` reads the lines object's draw
  range, 0 while it is not visible. Both behind `__SHAMBLE_DEVTOOLS__`.
- `packages/client/src/app/boot.ts`: two fields of the development report's `data()` (`drawnOwnTurn`,
  `drawnSegments`), inside the development block only.
- `packages/client/src/overlay/report.ts`: `ReportData.drawnOwnTurn`, `ReportData.drawnSegments`; `formatReport`
  prints both after `cameraYaw`. The readout's lines are unchanged.
- `packages/client/src/overlay/report.test.ts`: the fixture's two fields and the expected text.
- `packages/e2e/tests/skeleton/report.ts`: `Report.drawnOwnTurn`, `Report.drawnSegments`; in `watch`, the held ray
  (default off) and `holdRay(page, hold)`, new: while on, every input post goes to the Worker with its six ray
  numbers replaced by those of the last post that went unheld; the post's number, keys and buffers are untouched,
  and `postedRay` stays the page's own ray.
- `packages/e2e/tests/skeleton/sights.spec.ts`: two tests, new (the line only while he aims; his figure at the
  page's turn while the server hears a held ray).
- `packages/e2e/tests/paced/paced.spec.ts`: the first test gains the replay case (title and header say so).
- `packages/e2e/tests/rules/sights.spec.ts`: new.

**Back with the advisor agent before the rule spec is written (sent 11:20 UTC):** how the copy's files are stripped
(`packages/e2e/node-names.d.ts` has no `node:module`, and that file is shared with lane 3: Node's stripper would
need a line there through his Advisor; TypeScript's own `transpileModule` needs none, as
`tests/node/sources.spec.ts:27` already imports it); bite (e) in Firefox (no Firefox on this machine); condition
4's "2 to 7" (`line.ts` can give 1, 2, 6 or 7); where the replay case's positive control sits (`verdict()` holds
`presses.echoed` at 0 and the link does not reset the tally at a replay's start).
