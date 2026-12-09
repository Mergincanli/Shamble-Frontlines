# The aim line's point 5 re-check, staged early (outside git; builder V7, 2026-12-05 about 05:45 UTC)
_Not the re-check itself: that comes after L2 merges (his L1-ORDER; the delta's line 7: "Until then, no code."), against
main then. This note holds what can be read now, so that only L2's own diff is left for that day._

## Since the delta's reading base 015b899a, up to L1's head d3c49d8b (main 47105b81 plus L1)
- `git diff --stat 015b899a d3c49d8b -- crates packages content docs/adr hosting tools`: 33 files. The delta's cited
  files among them, read again:
  - `packages/client/scripts/build-checks.mjs`: `"aim-line"` moved from `:218` to `:221` (L1's three lines above it).
  - `packages/client/scripts/build-checks.test.mjs`: the marker list's test moved from `:247` to `:253`; its text is the
    same.
- Changed, not cited by the delta: `crates/sim/src/lib.rs` (+2: `pub mod loop_rules;`, lane 2's match and economy rules
  under `crates/sim/src/loop_rules/`, nothing in aim, shot, map or collision); `scene.ts` (L1 exported `solidFaces` and
  `solidGeometry`; the cast copy reads no drawing code); `vite.config.mjs`, `build.mjs`, `package.json` (L1's second
  run and exports map); `hosting/` (lane 2's previews); `packages/editor/` (new).
- Unchanged since 015b899a (so every cited line there holds): `crates/sim/src/rules.rs`, `movement.rs`, `aim.rs`,
  `map.rs`, `collision.rs`; `crates/content/src/movement.rs`; `crates/devtools/src/replay.rs`;
  `packages/client/src/app/boot.ts`, `picture.ts`, `three-picture.ts`, `camera/sights.ts`, the stand-in, `content.ts`.

## Left for the re-check after L2 (L2's plan revision 3 changes these)
- `boot.ts`: L2's split in place makes its body `startGame(source)`; the delta's `boot.ts:285-302`, `:290`, `:321` are read
  again at that base.
- `content.ts`: `contentInHand` and `ContentSource` added; the delta's reads of `ReadContent` are checked again.
- `build.mjs`, `build-checks.mjs` and its test: L2's scoping by run; `"aim-line"` and its test line read again.
- Then, as the delta says: the size summed again (section 7; past 8,400 at 3.3 goes to him before code), the advisor
  agent's one look at the fixes of H1 to H3, his aim reference noted for that plan (his 4 December item 2), and the
  rating of each step against the model then running.

## At L2's head 60f1743f (read 2026-12-05 about 10:50 UTC; main after #94 if its squash equals this head: at the
## re-check, `git diff 60f1743f origin/main -- <the files below>` must be empty, else read again what differs)
- `boot.ts`: L2 renamed `boot` to `startGame(source)` (its doc comment keeps its line count) and added a three-line
  `boot` after the end. The delta's `:285-302` (the development line), `:290` (its `console.info`) and `:321` (`aimBit`,
  the named actions' aim) stand at the same lines.
- `build-checks.mjs`: `"aim-line"` at `:221`, as at L1's head. `build-checks.test.mjs`: the marker list's line with
  `"aim-line"` moved from `:253` to `:256` (its test starts at `:250`); its text is the same.
- `content.ts`: `ReadContent` at `:171` (`picture`, `files`); L2 added `ContentSource` (`:33`) and `contentInHand`
  (`:193`); the movement table's `gun_height_m` at `:160` and `:456`.
- Empty `git diff --stat 015b899a 60f1743f` for (each path checked to exist; a first pass named three wrong paths,
  `crates/sim/src/map.rs` and two under `app/`, and was redone): `crates/sim/src/{rules,movement,aim,collision}.rs`,
  `crates/content/src/{movement,map}.rs`, `crates/devtools/src/replay.rs`, `packages/client/src/picture.ts`,
  `packages/client/src/render/three-picture.ts`, `camera/sights.ts`, `soldier/stand-in.ts`, `soldier/rows.ts`,
  `content/maps/test-scene.json`,
  `content/movement/soldier.json`, ADR 0001, ADR 0004 (`0004-simulation-core.md`), the build plan. Under `crates`,
  `content` and `docs/adr` only lane 2's `crates/sim/src/loop_rules/` (12 files) and `lib.rs`'s two lines changed.
- Still for the re-check itself: the size summed again (section 7; past 8,400 at 3.3 goes to him before code), the
  advisor agent's one look at the fixes of H1 to H3, his aim reference noted for that plan, the rating of each step
  against the model then running; and, by loop rule 1, l2-scan-gaps (SEC-L2-1's remainder) goes before it.
