# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-02 23:25 Amsterdam._
## STOPPED BY HIS MODEL-FLAG (2 December, about 23:19 Amsterdam; in the chat, not yet saved by script: it came mid-turn)
His rule: Fable 5.2 only for steps rated first; a step rated second is built on Opus 5.5 at max. Step 2 of the
sights, (f) to (j), is rated SECOND (V6's rating; this session's record). `get_session` read `claude-fable-5-2`, so
I built nothing more, pushed, and wait for his "go" after he changes the model. At EVERY green step boundary: read
`get_session`; if the next step's rating does not fit the model, push and stop with one line
"MODEL: the next step <name> is rated <first or second>". No step, order or pass mark changes for this.
## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right button aims; the aimed walk at 0.55, no sprint; the
sights camera as in Testlines; the actions' table; the gun's height as content. Stop line: his 7,200 counted lines.
## Branch
`claude/hopeful-darwin-bjki28` (his BRANCH-4D). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`.
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced, never an amend.
## Last pushed commits
LAST GREEN: 3efc09b (CI gate, smoke, toolchain all success). UNFINISHED HEAD under this card: 1decffc,
`wip(4d sights, step 2g): not green, not a step's end` (a red CI run on it is EXPECTED; the green (g) goes on top).
## Done (count after 2j1: 2,099 of 7,200, by `count-4c.mjs`; count again after (g))
- Step 1 green at ea189c7 (the aim in the simulation, wire bit 5, movement kind 3 with `gun_height_m`, SOURCE-GO).
  Step 2: (f) a2fa90e; 7d730d4 (words); (h1) d3c4812 `camera/sights.ts`, no caller yet; (j1) 2152167 + 3efc09b.
- SIGHT-ENDS is ANSWERED: his own drag of his four sliders (screenshots, 2 December; his new Export names build
  72e81cf): Flatten 5 to 89 deg, Slide 0 to 40 m, Dead zone 0 to 1, Eases 1 to 30 per s. All hold his Export's values and 16.
## What 1decffc holds of (g), and what is left (the order: A Rust kind, B tool, D freeze are IN; C page, E close are LEFT)
- IN: `camera.rs` at version 3 (FIELDS 27, the word `ads_camera` of "pitch", "pan", "off", `PRESET_FIELDS` the five
  rows a preset sets, a preset's word), `camera_cases.json` (64 cases), `schema.rs`, the generated types, the tool
  (`testlines.mjs`), `content/camera/follow.json` at version 3 (versions 1 and 2 both give it byte for byte; his 5
  stays), the three recordings frozen again with the widened check PASSED. `cargo test --workspace` passes.
- LEFT, Rust: `cargo fmt` (two places in camera.rs); clippy `indexing_slicing` at camera.rs:120 and :252 (use `.get`).
- LEFT, tool: `testlines.test.mjs` to version 3 (its made-up Export needs the group `aim_down_sights`; old tables need `T.foxPanMax`).
- LEFT, page: `content.ts` (`readCamera`, `CAMERA_NUMBERS` 27, `PRESET_NUMBERS`, the word), `follow.ts` wired through
  `sights.ts` (design: `.gate/notes/cs4d-sights/step2-g-wiring.md`), `settings.ts` (`SliderName` must exclude
  `ads_camera`; `defaultPreset`, `applyPreset`), `in-use.ts` (`NEAR_SHARE` is `SHARE_NONE`), `plain.ts`, `panel.ts`
  (minimal; the select is (i)), `picture.ts` (`PictureFrame.aiming`), `three-picture.ts`, `boot.ts`; every test and pin
  that follows the content (follow, in-use, plain, settings, content-ties' `PRESET_FIELDS` regex, content-schema's
  27 ranges to 33, content.test, the e2e pins). No test thinned; the commit lists each one.
- Points to keep (the advisor tool's read): guard the heading when the look point lies under the camera; move the
  look target only when the tip is flatter than rest; the never-aimed run must equal
  `.gate/notes/cs4d-sights/g-poses-before.txt` bit for bit (`g-pose-dump.mjs`; sha256 cd146bd9...); the bit-for-bit
  test after letting go needs an easing that lands (a share of the way over one half a frame), else ask the advisor
  agent, never "close to"; the panel holds no cursor (`panel.ts:237`), so the follow.ts Low takes the ruling's
  "say why not" branch; before the push one throwaway probe that a right press under "classic" changes `postedRay`.
## The advisor agent's rulings (bind; word for word in `.gate/notes/cs4d-sights/advisor-step2-*.md`, outside git)
- (g) carries every reader and the wiring; then (i), then (j). NO plane and NO gun height in the sights camera.
- Before (g)'s push: fast checks, the gate, Chromium's allocation, camera-panel, turn and skeleton specs; the rest
  of the local sequence after. Read each code commit's CI to its end before the next code push. `content/source`
  since a2fa90e: only the table's line 127.
- The close: LAYOUT_HASH unchanged; four targets green; the text names SOURCE-GO, the plane's test, the guard line
  (`advisor-step2-firefox.md`), the 1.25 m / 1.36 m line, the Medium (4 h 19 min unpushed in step 1), PM-WORDING,
  `DECISIONS.md:17`. At 7,200 counted lines tell him and stop at that step's end.
## Kept for later
- His block of 2 December, 14:28 (nothing of it enters 4d): BEFORE Shoot's first step, check the Shoot plan against
  "blocks sight" and "stops shots" being two marks; tell him in one line if its size changes.
- Brave list: "sprint, hold the right button, let go"; default: aiming only makes the cursor push sooner (rest, 30.7
  degrees, is flatter than his floor of 36: he knows); "classic": the view tips flatter; the five presets; the panel.
- Owed: SLOPES-350, the hidden-tab note; DECISIONS entries VISION-4D, AIM-LINE-4, the window must-fix, CAST-COPY,
  AIM-THROUGH. To him: at most 15 lines a message; no GitHub writes here, so the pull request's text goes as a file.
## HAND-OVER: read `CLAUDE.md`, this card, `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`.
One git per shell call, each starting `cd /home/user/Shamble-Frontlines/.gate/cs4c-soldier &&`; no pipe; full paths.
## Open question for Mustafa: EXPORT-NEW. His new Export (step F, build 72e81cf) differs from the saved one in no number the
game reads (new groups: vision, dummy sounds). Keep the saved one for this pull request (my advice), or take the new one in (under `content/source/`, his go)?
