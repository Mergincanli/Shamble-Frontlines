# Card: change-set 4d, first pull request, "the sights" (builder V7, lane 1)
_Overwritten, never appended. Written 2026-12-03 19:47 UTC (20:47 Amsterdam)._
## Model: Opus 5.5 at max (read 19:44 UTC); his MODEL-FLAG still binds
At EVERY green step boundary read `get_session`: the next step's rating must fit the model (first = Fable 5.2,
second = Opus 5.5 at max); else push and stop with one line "MODEL: the next step <name> is rated <first or second>".
Step 2, (f) to (j), is rated SECOND (read 19:44 UTC: claude-opus-5-5, max: fits (i) and (j)). Check the close's
rating at its boundary. No step, order or pass mark changes for this.
## Goal
4d's first of three pull requests (his SIGHTS-CUT (a)): the right button aims; the aimed walk at 0.55, no sprint; the
sights camera as in Testlines; the actions' table; the gun's height as content. Stop line: his 7,200 counted lines.
## Branch
`claude/hopeful-darwin-bjki28` (his BRANCH-4D). Worktree `.gate/cs4c-soldier`, local branch `v7-cs4c-soldier`.
Push: `git push origin v7-cs4c-soldier:claude/hopeful-darwin-bjki28`, never forced, never an amend.
## Last pushed commits
CODE HEAD 03a55b8, step 2 (i), pushed 19:45 UTC: its CI (gate, smoke, toolchain) NOT YET READ to its end.
Last fully green: 625102f (step 2 (g) and the types package's own test of the table; toolchain green 19:43 UTC).
## Done (count after (i): 3,718 of 7,200, by `count-4c.mjs`; 3,532 after (g))
- Step 1 green at ea189c7. Step 2: (f) a2fa90e; 7d730d4 (words: the table's line 127, step 2's one change under
  `content/source/`); (h1) d3c4812; (j1) 2152167 and 3efc09b; (g) 1decffc, fd47e2c and 625102f (fd47e2c's toolchain
  stopped at the types package's type check of its own test: the camera table there was still version 2's); (i) 03a55b8.
- (g)'s evidence is in fd47e2c's message (fmt, clippy, cargo test, GATE PASS, the dev build, Chromium specs, the
  never-aimed poses cd146bd9 bit for bit, the classic probe 42.4692 to 36.8978 degrees and back bit for bit). Its
  local sequence (`.gate/local-checks-4d-g-rest.log`): 48 browser tests passed; the allocation spec stopped at its
  precondition (this container draws too fast for it, the build before the sights too; CI's machine passes it), so
  the recordings check did not run here; CI ran every step green at 625102f.
- (i)'s evidence is in 03a55b8's message: camera unit tests 61 of 61, the client's checks, GATE PASS, the dev build,
  Chromium camera-panel, turn, skeleton and sights 16 of 16. STATUS and REPO_MAP lines for (i) are in 03a55b8.
## Next, in order
1. Read 03a55b8's CI to its end. Red: fix in the next commit before (j), and read that CI to its end too.
2. The full local sequence on (i): `.gate/local-checks-4d-i.log` (started 19:46 UTC, about 35 minutes; no build or
   spec run of mine while it runs). If the allocation precondition stops it again, run the recordings check alone.
3. (j): the rest of `sights.spec.ts` (the sights camera in the browser: "pitch" under classic, "pan" under foxhole,
   "off"; read from the posted ray) and the allocation spec's aimed window. Gate after. Then the MODEL-FLAG check.
4. The close: one review pass (rust-reviewer, netcode-architect, engine-architect), CI green on the exact head, the
   advisor agent's look, the card out of the tree, a zip and the Brave list, the pull request's text as a file.
## The advisor agent's rulings (bind; word for word in `.gate/notes/cs4d-sights/advisor-step2-*.md`, outside git)
- NO plane and NO gun height in the sights camera. Read each code commit's CI to its end before the next code push.
- The close: LAYOUT_HASH unchanged; four targets green; the text names SOURCE-GO, the plane's test, the guard line
  (`advisor-step2-firefox.md`), the 1.25 m / 1.36 m line, the Medium (4 h 19 min unpushed in step 1), PM-WORDING,
  `DECISIONS.md:17`, the follow.ts Low's why-not. At 7,200 counted lines tell him and stop at that step's end.
- Lows owed at the close's docs lines: `DECISIONS.md:17`'s Firefox words since (f).
## His words of 3 December (in the chat; not yet saved by script)
- L1-ORDER: after the sights pull request is merged and before the aim line, lane 1 builds the level tool's two
  small pull requests (his third way), once the tool's plan has his go.
- The restart block (his Advisor's section 8B) has NOT reached this chat; he was asked to paste it if it holds more.
- SIGHT-ENDS is answered (his own slider drag; his Export names build 72e81cf). Open note for him: his floor of 36
  degrees does nothing in the default camera, whose resting view looks down 30.73 degrees.
## Kept for later
- His block of 2 December, 14:28 (nothing of it enters 4d): BEFORE Shoot's first step, check the Shoot plan against
  "blocks sight" and "stops shots" being two marks; tell him in one line if its size changes.
- Brave list: "sprint, hold the right button, let go"; default: aiming only makes the cursor push sooner; "classic":
  the view tips flatter; the five presets (foxhole pans); the panel's five new sliders and the word's control.
- Owed: SLOPES-350 at the slopes step, the hidden-tab note at 4d's close; ADR 0004's rows wait for his word; DECISIONS
  entries VISION-4D, AIM-LINE-4, the window must-fix, CAST-COPY, AIM-THROUGH. To him: at most 15 lines a message,
  story first, ending "Decisions needed" and "For Mustafa"; no GitHub writes here, the pull request's text as a file.
## HAND-OVER: read `CLAUDE.md`, this card, `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-4d.md`.
One git per shell call, each starting `cd /home/user/Shamble-Frontlines/.gate/cs4c-soldier &&`; no pipe; full paths.
## Open question for Mustafa: EXPORT-NEW. His new Export (build 72e81cf) differs from the saved one in no number the
game reads (new groups: vision, dummy sounds). Keep the saved one for this pull request (my advice), or take it in?
