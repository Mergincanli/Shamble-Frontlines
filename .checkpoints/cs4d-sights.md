# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 22:35 Amsterdam._
## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right mouse button aims; the aimed walk at 0.55 of his
speed, no sprint; the sights camera as in Testlines; the named actions' table; the gun's height as content; the
recordings anew. Stop line: his 7,200 counted lines (added under `crates` and `packages` against f3ffcc73).
## Branch
`claude/hopeful-darwin-bjki28` (his BRANCH-4D). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`.
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced.
## Last pushed commit
3efc09b (STATUS sentence) on 2152167 (2j1), under this card's own commit; d3c4812 (2h1), 7d730d4 (words), a2fa90e (2f).
## Done (count after 2j1: 2,099 of 7,200, by `count-4c.mjs`; after 2h1 1,902; after 2f 1,552; after step 1 1,206)
- Docs first (ab2eecd, fa6cca4); the plan's delta reviewed by the advisor agent, 2026-12-02: APPROVE on conditions.
- Step 1, green on four targets at ea189c7: (a) the flag tie; (b) `RulesError::NotFinite`; (c) `AIMING` bit 5;
  (d)+(e) ONE commit naming SOURCE-GO: movement kind version 3 (`gun_height_m` 1.36), three recordings frozen again.
- Step 2 (f) a2fa90e, CI green: `input/actions.ts`; the right button pressed on the picture aims.
- 7d730d4, words only (SOURCE-GO: the same row's "what"): the gun's height is where his shots leave from, not the
  sights camera's plane; six places in five files and the generated schema. ea189c7's message stays; the text corrects it.
- Step 2 (h1) d3c4812, CI green (gate, smoke, toolchain): `camera/sights.ts` (`easedShare`, `deadZoneShare`,
  `rayPitch`, `flattened`, `onScreen`, `partKept`, `HALVINGS` 12, `SHARE_NONE` 1e-4), 9 unit tests, NO caller yet.
- Step 2 (j1) 2152167 + 3efc09b, CI green on 3efc09b: `e2e/tests/skeleton/sights.spec.ts`, three Chromium tests (the
  aim's box, press count and 3.465 m/s; a blur lets go; a move naming no button lets go, one naming it keeps it). The
  whole local sequence passed on its tree: 49 browser tests in 489 s; allocation 292 bytes a frame, 706 a block.
## The advisor agent's rulings (bind; word for word in `.gate/notes/cs4d-sights/advisor-step2-*.md`, outside git)
3. `gun_height_m`: read by `GunAboveHead` in `Rules::take`, and by the aim line's start in the next pull request.
   NO plane and NO gun height in the sights camera (P1: the plane's height cancels; the text names the test).
4. The guard "a menu event with Shift lets go" is NOT built (Chromium on Linux sends it on the press; Shift is the sprint).
   The text's guard line: word for word in `advisor-step2-firefox.md` (no test runs the aim in Firefox; none is owed).
5. Camera kind version 3, no converter, six fields (his Export's four numbers, the word `ads_camera` of "pitch",
   "pan", "off", the sandbox's view margin 0.92, closed [0, 1], its row citing `src/camera.ts:10`); the 12 halvings
   a code constant citing `src/camera.ts:132`; the tool takes versions 1 and 2 byte for byte, fills each preset's
   `ads_camera` from `CAM_STYLES.<n>.adsCam` and its reach from `foxPanMax` (16), read, never typed; the follow.ts
   Low (STATUS:69) fixed in (g) or the text says why not. The three first-key anchors (`camera.rs:427`,
   `bundle.rs:578`, `camera_cases.json:89`) re-anchored, each still UnknownKey.
6. (g)'s freeze covers ALL THREE recordings: in each `.hashes` lines 2 to N the same, the vector files, the three
   `.rec` sizes and counts lines the same, in each bundle only `camera/follow.json` differs; else stop and report.
7. A test whose input starts to aim keeps its input; the every-field test gains an aimed stretch in each mode.
8. Order left: (g) carries every reader and the wiring; then (i), then (j). (g) starts ONLY with his eight slider
   ends; each range holds his Export's value and the reach holds 16, else stop and ask, never widen or clamp.
   `SHARE_NONE` is the panel's `NEAR_SHARE`; a test: after letting go the pose equals the never-aimed pose, bit for bit.
   Before (g)'s push: fast checks, the gate, Chromium's allocation, camera-panel, turn and skeleton specs.
9. At 7,200 counted lines tell him and stop at that step's end. `content/source` since a2fa90e: only that row's line 127.
10. The hour: unfinished after about an hour, push `wip(4d sights, step 2g): not green, not a step's end` with no
    `[skip ci]`, never amended; the green commit goes on top. Read each code commit's CI to its end before the next.
11. The close: LAYOUT_HASH unchanged; four targets green; in the text SOURCE-GO (two commits, one row), the 1.25 m
    (`stand-in.ts`) / 1.36 m line, the Medium (process: 4 h 19 min unpushed in step 1); PM-WORDING; `DECISIONS.md:17`.
## Next
(g), when SIGHT-ENDS is answered: design in `.gate/notes/cs4d-sights/step2-g-wiring.md`. Its finding: at the table's own
numbers the resting view (about 30.7 degrees) is flatter than his floor of 36, so "pitch" tips nothing there ("classic" does).
## Kept for later
- His block of 2 December, 14:28 (nothing of it enters 4d; I record nothing of it): BEFORE Shoot's first step, check
  the Shoot plan against "blocks sight" and "stops shots" being two marks; tell him in one line if its size changes.
- Brave list: "sprint, hold the right button, let go"; the sights camera in the five presets by name; the panel's
  six names and tooltips; "confirm you have this version" first, "say merge" last. SLOPES-350, the hidden-tab note.
- DECISIONS entries owed: VISION-4D, AIM-LINE-4, the window must-fix, CAST-COPY, AIM-THROUGH. To him: at most 15
  lines a message; no GitHub writes from this session, so the pull request's text goes to him as a file.
## HAND-OVER: read `CLAUDE.md`, this card, `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`.
One git per shell call, each starting `cd /home/user/Shamble-Frontlines/.gate/cs4c-soldier &&`; no pipe; full paths.
## Open question for Mustafa: SIGHT-ENDS. He answered (b) on 2 December, 22:33 (ends 5 to 89, 0 to 40, 0 to 1, 1 to 30, read
from the page built from 72e81cf) with a check: his Export's `build_commit` is 4c34e750, ANOTHER build, so by his word I stopped; he drags the sliders himself.
