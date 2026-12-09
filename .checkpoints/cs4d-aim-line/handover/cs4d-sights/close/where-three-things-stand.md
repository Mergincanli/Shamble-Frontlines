# Where LOOK-BUILD, the map file's room for roads and ALLOC-BROWSER's plan stand (Builder V9's seat-out)

Written 2026-12-09 by Builder V9, as his seat-out message of that day asks (item 4:
`../his-words/mustafa-2026-12-09-seat-out-for-builder-v9.md`). Each item is told from the repository (main at
4265005ad1db851842d1418dec96d3456d220a03, fetched 2026-12-09) and from what reached this seat in its chat and its
notes. Nothing of the board is in this file. In one line: **this seat planned and built none of the three.**

## LOOK-BUILD (lane 1's build lines for the look test page)
- **Not built by this seat, and no request for it reached this seat** in its chat or in any file of its notes.
  What was searched: his saved messages (`../his-words/`, 24 messages and one picture), the last seat's README (in git at
  e2dbd17a3d47c52541f50985592e2407be25785e, `.checkpoints/cs4d-aim-line/handover/README.md`) and both notes
  folders, for "LOOK-BUILD", "look test page", "build line", "page list" and "picture": the only hits are his
  fence (item 8 of his 6 and 8 December messages: a line in the build's page list, `build.mjs`, `build-checks.mjs`,
  the source scan or `package-lock.json` goes to his Advisor first) and copies of main's docs.
- **On main it is not there:** the development build's page list holds two entries, the level tool (run `tool`)
  and the economy scene (run `scene`): `DEV_PAGES` in `packages/client/scripts/build-checks.mjs:395-410`, with
  `DEV_RUNS` in `packages/client/scripts/build.mjs:138`. Both files say that one more page is one more entry in
  each list (`build.mjs:48-49`, `:134-136`).
- What the aim line itself changed in those shared files (11c1077f to 1ce9b840): `build-checks.mjs`, 5 lines (the
  marker "aim-line" left `DEV_MARKERS`, with its sentence in the comment above); `build-checks.test.mjs`, 6 lines;
  `testlines.mjs` and its test. Nothing in `build.mjs`, the source scan's spec or `package-lock.json`.
- What main's docs say of the page: `docs/DECISIONS.md` (the PICTURE entry of 5 December: the picture track's
  "first jobs are the look test page ... and the model checker") and `docs/STATUS.md`'s row for the picture track
  ("one plan for the look test page and the model-check tool (EARLY-LOOK (a)), built after his go").

## The map file's room for roads (ROADS-ROOM (a), LEVEL-B5-ROADS)
- His decision, 4 December (`../his-words/mustafa-2026-12-04-level-tool-first-code.md:22`; `docs/DECISIONS.md`,
  the ROADS-ROOM entries): "Lane 1 adds the room in the map file's next version, before the tool saves its first
  real level. Blocking volumes, base slots and objectives need that version anyway."
- Where the docs placed it: `docs/STATUS.md` (the level tool's first row, line 19 at 1ce9b840): "The map file's
  next version (room for roads, LEVEL-B5-ROADS): right after the aim line, before slopes and the end of Walk,
  planned to merge before lane 3's E2, the tool's first save: lane 1's default, his veto open (ROADS-ROOM (a))".
- **Nothing of it is planned or built by this seat or the last one:** no plan, no note and no code in either
  notes folder. On main the map kind is still version 1 (`crates/content/src/map.rs:25` names the format
  `shamble-map`; `content/maps/test-scene.json` ends with `"version": 1`), and no file under `crates/content/src`
  or `content/maps` holds the word "road".
- Since that line was written the order has moved on: the level tool on main already writes a level
  (`packages/editor/src/page/files.ts:2`, `saveLevel` in `document/level.ts`; lane 3's files, never lane 1's), and his GUN-FIRST (a)
  of 9 December puts Shoot's first half before slopes (`../his-words/mustafa-2026-12-09-seat-out-for-builder-v9.md`,
  item 1). Where the map file's next version sits in lane 1's queue now is his and his Advisor's to say; this seat
  holds no word of his on it later than 4 December.

## ALLOC-BROWSER's plan (a committed browser check of the line's allocation)
- **No plan exists.** This seat wrote none, and by his seat-out message it plans nothing more. No file says what
  the plan must hold.
- Why it is wanted: the line's allocation is held in Node only (`packages/client/src/cast/line-heap.test.mjs`
  with `line-heap.loops.mjs`; the check of record), and the committed browser check
  (`packages/e2e/tests/skeleton/allocation.spec.ts`) sums bytes under the page's `frame`, `follow` and
  `blockArrived`, so it cannot see the casts or the line (`../step-j/seconds.md:42-47`; the pull request's text,
  "Risks and not verified": "the line's allocation is held in Node only (ALLOC-BROWSER follows)").
- What was meant (STATUS's ALLOC-FLAKE passage; `../../cs4d-slopes/from-the-aim-lines-close.md`, "Not slopes'"):
  one small pull request of its own that holds the browser check and ALLOC-FLAKE's fix, with perf-auditor.
- What this seat knows that such a plan would start from: `for-shoot.md` beside this file, the sections "The heap
  test" (the standing rule, the tally of 71 runs and the one event) and "ALLOC-FLAKE" (the failing run's numbers,
  the reading of them, and the fix's fence: the limit's meaning is kept, never a higher number alone).
