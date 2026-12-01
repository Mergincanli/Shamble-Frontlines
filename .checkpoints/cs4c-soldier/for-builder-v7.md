# For Builder V7: the hand-over of change-set 4c-2, "The first soldier"

_Written by Builder V6 (lane 1, on Mustafa's second personal account) on 1 December 2026, on his block for the seat
move. You cannot read V6's chat, its transcript or its scratch folders. Everything you need is in git on this branch;
this file says where. A bare file name is a file of this folder, `.checkpoints/cs4c-soldier/`; `his-words/`, `4d/`,
`shoot/`, `rr-4d/`, `browser-checks/`, `tools/`, `agent-handbacks.md`, `README.md` and `SHA256SUMS` are in its
`handover/` folder; any other path is from the repository's root. Nothing here is Mustafa's word: his words are the
files in `handover/his-words/` (and the older ones in `.checkpoints/cs4-walk/`), and you quote him from those by
script (the text under a saved file's `---` line; the two fill scripts show how), never from this file._

**The state in five lines.** 4c-2 is built up to step 6c, and on top of it three things he asked for while testing:
the camera's turn by the middle mouse button, the camera panel's typed values and yellow names, and a tooltip in
plain words on the panel's names. Every pushed code commit is green in CI and approved by the advisor agent of V6's
chat. Left of 4c-2: steps 6b and 7, which wait for CI's browser time limit to be raised, then the close. After it
come 4d in three pull requests and Shoot's first half in three; both plans are approved and stand in this notes
folder. He has checked zips 1 to 4 in Brave; his look at the tooltip's texts is open.

**Your branch.** You never push to V6's branch, `claude/ecstatic-wozniak-5cbdzs` (his block, item 7). Its last commit
is named in full in the card's HAND-OVER section (`.checkpoints/cs4c-soldier.md`) and in V6's last message to him; a
file cannot name the commit that holds it, so the card names the commit under it and the chat names the card's own.
Fetch that branch by name, add a worktree at that commit (`git worktree add .gate/<slug> <the id>`), make your local
branch there and push it to the branch your session is given. Never switch the folder your session started in.
The count of 4c-2 is taken against `946fef73a07550840d55e12f45932451b2dccd5c`, the final head of 4c-1 (#80).

## a. The reading order, and what you may skip
1. `CLAUDE.md` at the root, whole (the loop, who merges, the card, Never), then main's, if main has moved.
2. The card, `.checkpoints/cs4c-soldier.md` (60 lines), then this file.
3. His words, in this order (each is one file, copied by script from the chat):
   - `.checkpoints/cs4-walk/mustafa-2026-11-28-answers.md`: his 19 items. The stop line (item 18), CI's browser time
     (CHROME-TIME), the git rule and the full-path rule, his Testlines repository (read only, numbers and behaviour).
   - `his-words/mustafa-2026-11-29-lean-rules.md`: the loop as it runs now (one review pass, the card, plants and the
     verifier only at the end of Walk).
   - `his-words/mustafa-2026-11-29-walk-results.md` and `-six-answers.md`: aim close, vision, slopes, LOOK-FOLLOW,
     GO-ON (a), his aim line, his item 12 (my messages to him: at most 15 lines).
   - `his-words/mustafa-2026-11-30-eight-answers.md`, `-all-as-recommended.md`, `-three-answers.md`: 4d's and
     Shoot's answers. `-zip3-check.md`: the turn works, and his word on my Brave lists. `-yellow.md`.
   - `his-words/mustafa-2026-12-01-zip4-check-and-seat-move.md`: zip 4 works; his tooltip wish; the seat move.
   - The others in `his-words/` are short or already acted on (take-main, early-look, zip2-check, the four saved
     on 1 December); read them when a line of the card points there.
4. For the step you build next (6b, then 7): `.checkpoints/cs4c-soldier/reread-sheet.md`, section B (the rows 6b and
   7), section G (the two steps' lines, "Step 6b, the paced replay" and "Step 7, the page's browser tests") and
   section I5 (CI's Chromium time); `netcode-architect-read.md`, block 4, part 4.1 (the paced replay; its spec has a
   folder of its own, `tests/paced/`); `docs/STATUS.md`,
   the three lines that start "The camera's turn", "The camera panel's typed values" and "A reading of PM-0004-39".
5. Before 4d: `plan-4d.md` whole (revision 10; its section 8 holds his answers whole), then `4d/engine-architect-read-4d.md`
   and `4d/rust-reviewer-read-4d.md`. Before Shoot: `plan-shoot-1.md` (revision 8).
6. The advisor agent's verdicts since 29 November: `agent-handbacks.md` (37 reports, by time). Read one when a line
   here or in a plan names a ruling; do not read it through.

**You may skip:** everything under `.checkpoints/cs4-walk/` but his messages and `chat-words.mjs` (4a and 4b, merged);
in `.checkpoints/cs4c-soldier/`: 4c-1's files (`review-s-*`, `report-draft-4c1.md`, `pr-text-4c1.md`, `verifier-*`,
`docs-keeper-*`, `section14-*`, `zip-readme-4c1.md`, `make-zip-4c1.py`) and step 1's working files (`rr-*`, `c5-*`,
`eased-*`, `advisor-c5*`, `plants-4c*`, `step1-build-order.md`, the `.py` references), unless a review at the close
asks why the movement is as it is: then `rust-reviewer-read.md`, `advisor-c5*.md` and `game-designer-read.md` hold
the reasons. `4d/4d-sources.md` and `shoot/shoot-sources.md` are indexes the plans already took in.

## b. What is done, and what is left
**Done, by commit** (each green in CI; the short ids are of this branch):
| Part of 4c-2 | Commits |
|---|---|
| Step 1, the movement (five commits C1 to C5, then his answers 13 and 16) | 71e0f857, 14538bd7, d7e260f7 (+ 9e9a1cc8), fb2030ed (+ b84d856c), 56867884, 34d5781e, 5ef65ea4 |
| Step 2, the command path (DIAG-SPEED (b), the cursor's ray, 13 numbers) | 5a3a9594, cfeb0442, db11a1d8, fab82c5d |
| Step 3, the snapshot's soldier, the block, the timing | 5df3d3e8, fbd348f3, f06b7ab1, 0f8ec67f |
| Step 4, the page (the camera's kind, the picture, input, aim line, stamina bar) | 69b70290, febde260, c4b9f75b |
| Main taken in once, on his word of 29 November | 1c0ee410, 74295a81 |
| Step 5, the camera panel; the early look's fixes; LOOK-FOLLOW | 5eb83c76, 1462329b, f17bd819 |
| Step 6, the recordings (`lane-walk`, `walk`, the query counts) | 70e56cf3, e5cbd7f0, 5643bec6, fb834412 |
| Step 6c, 2,000,000 hostile commands; the far corner | 265c532d, afc24007, 379e82c7 |
| The plans of 4d and Shoot's first half (notes) | 23ad312e, f27bbe6e, b78254c1, e1972bed, bae47bd1, fefe46be, 4d2863c6 |
| The camera's turn (his TURN-NOW (a); `plan-turn.md`) | a6b00ef0, 265a1606 |
| The panel's typed values and yellow names (`plan-panel.md`) | fe4af1c3, c52d54d3, 868d4722 |
| The tooltip in plain words (`plan-tooltip.md`) | ae9d5fd8 |

**Left of 4c-2, in this order:**
1. **Find out whether CI's browser limit is raised.** The CI Builder raises the Chromium run's limit on Tuesday
   1 December, 20:00 (his CHROME-TIME). It lives in `.github/workflows/toolchain.yml` (`--global-timeout=300000`,
   twice), so it reaches this work only when main, with that change, is taken into your branch. V6 took main in once
   on his own block (`his-words/mustafa-2026-11-29-take-main.md`); you need his word for the next time. Until the
   limit is raised: no browser test is added, none is cut or thinned, and a run that stops at the limit is re-run once.
2. **Step 6b, the paced replay** (development builds only): a recording at live pace in the real Worker, the camera
   still and then moved, its hashes the recording's own (the mark PM-0004-28). Plan delta first, to your advisor agent.
3. **Step 7, the page's browser tests:** the sheet's list (walk, jump, the two steps, aim on a ramp, the camera
   follows, keys let go on blur, the hidden tab with a soldier, allocation measured again); T2-16 (10,000 frames with
   the mouse moving: `packages/e2e/tests/skeleton/soldier.spec.ts` says what it is); the browsers' compare of the
   recordings' query counts; and the six owed since: three for the turn, one for the typed values, one for the yellow
   names, one for the tooltip (STATUS says what each proves; the tooltip's with a clock the test steers).
4. **The close** (CLAUDE.md, "The loop", 5 and 6): one review pass on the final diff by rust-reviewer,
   netcode-architect and engine-architect; one fix pass. Its list, from the card: SOURCE-GO first
   (`content/source/testlines-table.json` is new in this diff: a change under `content/source/` needs his go at the
   merge); his item 12 a (`pm-wording-4c2.md`, last held whole by 34d5781e); REPO_MAP's six numbers; PM-0002-14
   "half"; the STATUS lines (PM-0004-20, -60, the ridge flag, EASED (a), the spawn, rays refused, the ray's 30 KB a
   second, Firefox's -1.00 ms delivery, T2-16); the one line to him on PM-0004-39's reading. **Before the notes
   leave the tree, `plan-4d.md` and `plan-shoot-1.md` go to their own branches with what they read** (section e's
   last bullet). Then the card and this notes folder leave the tree, the pull request is opened and marked ready.
   A builder chat never merges.

**Then, plans only until 4c-2's last step is pushed (his GO-ON (a)):**
- **4d, three pull requests** (`plan-4d.md`, section 3's second table; his SIGHTS-CUT (a)): "sights" (steps 1 and 2,
  stop line 7,200), "the aim line" (step 3, stop line 8,400; the page's own copy of the cast by his CAST-COPY (a), and
  ADR 0004's two sentences in its docs step: his go at the merge), "slopes and the end of Walk" (steps 4 and 5, stop
  line 3,300; then the plants over every test without one, and the verifier, once).
- **Shoot's first half, three pull requests** (`plan-shoot-1.md`, section 3; his SHOOT-CUT (a)): "the gun fires"
  (9,350), "the dummy and the hit" (6,600), "the walkers and the punch" (2,850). Its lines are summed again after its
  reads; its plan says so.

## c. The traps, and the limits that must not move
**What cost time or went wrong:**
- **Sizes.** Built lines came to 3.3 times the designed ones for the soldier (1.24 for the turn). I missed 4d's size
  three times. Sum from the readers' counts, at the measured ratio, and tell him before a stop line is crossed.
- **"None open" while a question was open** (4d's plan, revision 7): check "Decisions needed" against the plan's own
  open list before a message goes. And I called ADR 0004 "accepted" once: its status is Proposed.
- **The guard and the classifier.** The guard refuses `git -C`, `git -c`, `git checkout`, `git restore`; an old file
  comes by `git show <ref>:<path> > <full path>`. The session's classifier refused a scripted edit of a test file,
  `npx`, and an `rm -rf` of a build folder: use the Edit and Write tools for source and tests, run vitest as
  `node ../../node_modules/vitest/vitest.mjs run <file>` from `packages/client`, and do not try a refused thing
  another way. After a worker restart the shell stands in the start folder again: begin commands with a `cd` to
  your worktree. `rustfmt --edition 2024 <file>` on named files, never a blanket `cargo fmt` write.
- **The local checks** (`local-checks.sh`, about 11 minutes; `ts-checks.sh`, 1 minute): no tracked edit while they
  run. Both name V6's worktree in full (`/home/user/Shamble-Frontlines/.gate/cs4b-2`): replace it with yours first
  (the Edit tool, `replace_all`), section e. A waiting shell: foreground `sleep` is blocked; wait on the process.
- **CI.** A later push cancels the earlier head's toolchain run (one concurrency group); a card-only push with
  `[skip ci]` does not. The Chromium run takes 4.1 to 4.9 of its 5 minutes. Poll with `curl` on the public API
  (`https://api.github.com/repos/Mergincanli/Shamble-Frontlines/commits/<id>/check-runs`) in a background loop.
- **Recordings.** Any change to a content file the recordings freeze (the camera's kind too) moves each recording's
  content digest, its `.rec` header and the first line of its `.hashes`: freeze again
  (`cargo run -q -p devtools --bin make_recordings --locked -- --freeze <name>`, then `--check`). The per-tick hash
  lines and the `.vector.txt` files stay byte for byte unless the simulation changed: if they move, stop and read why.
- **Content kinds.** A kind's version rises with its fields (the advisor agent's VERSION-RULE): the generated type and
  schema are written by `SHAMBLE_WRITE_TYPES=1 cargo test -p content`; `content-schema.test.mjs` counts the ranges;
  the page's reader takes an older camera file only through `OLD_CAMERA`; `write-camera-fields` brings his older
  camera text up to date. 4d's sights bring seven camera numbers: each needs a rule in `in-use.ts` and a text in
  `plain.ts` (the build refuses without them, and two tests name the missing one).
- **Zips.** A README number typed from memory was wrong twice (a drag's direction, a height): compute them from the
  camera file in the zip script, and run the local browser checks on the zip's own unpacked files before it goes.
- **Headless Chromium here is slow** (frames longer than the camera's longest step of 0.1 s): on 1 December the
  yellow check failed with 4-second waits on the same build that passed on 30 November, and passed with 10. Give a
  scratch check slack; give a CI test a clock it steers.
- **The card's tool** (`tools/card.py`): each placeholder exactly once; it refuses a card over 60 lines, and a
  card at 59 grows past 60 with one longer number: run it with `--wrap` first.

**The limits that must not move:**
- **The page's per-frame allocation:** 322 bytes and 8 a buffer; per block 766. CI read 258 and 679 on 868d4722.
  Above the limit: the advisor agent, never a second raise. The allocation spec sums by function name: **add no
  function named `frame` or `follow`** to the page.
- **CI's browser time:** never cut or thin a test to fit it; no browser test before the limit is raised.
- **His typed numbers, which no Export may replace unseen:** `look_follow_rate_per_s` 5 (`CAMERA_HIS_WORD` in
  `packages/client/scripts/testlines.mjs`; `-six-answers.md`); the spread 0 at the sights (`-all-as-recommended.md`,
  SPREAD-SIGHTS (b)); the slope limit of 45 degrees when 4d builds it (`-walk-results.md`).
- **Files never written:** `.github/`, `.claude/`, every `CLAUDE.md`, `tools/gate.mjs` and the gate files;
  `packages/client/scripts/maths-allowed.mjs`; `package.json` and the lockfiles (the dependency hold); the Rules
  Builder's folder under `crates/sim/src/` and its `pub mod` line.
- **His words:** no value or sentence of his typed by hand; times from the clock; a comment on GitHub is his to ask.

## d. Every promise still open toward him, and every mark that stays open in STATUS
**Promises (each from the card or a plan):**
1. One line to him at 4c-2's close: the advisor agent's reading of PM-0004-39's 0.1 % (STATUS, "A reading of PM-0004-39").
2. The six owed browser tests and T2-16 at step 7; the browsers' compare of the query counts at step 7.
3. His look at the tooltip's texts (zip 5, one step): open. The texts are mine; a word of his changes them.
4. A later Export never puts 20.5 back for the look-follow rate without telling him.
5. 4d's Brave list carries AIM-RAISED's two cases and the reading of aim close (STATUS, "A reading for 4d's plan").
6. His must-fix of 30 November: the aim helper sees through openings (a window wall in the scene): "the aim line".
7. His go at the merge for: anything a player sees, hears or feels; `content/source/`; ADR 0004's two sentences.
8. Past the stop line (18,700; 4c-2 stands at 29,522 counted lines) nothing new starts without his word: every
   addition since was his own ask, ruled on by the advisor agent. Say the count in each report.
9. Shoot's stop lines are summed again after its reads; netcode-architect counts "sights" step 1.
10. Both big plans outlive this folder: each goes to its own branch before the notes leave the tree.
11. The Rules Builder records his walk results; at Shoot his return is one call (the card).
**Marks and tests that stay open (STATUS and the card):**
- PM-0004-60: open until the nightly job runs its 10 million (his words in STATUS, "His two open marks").
- PM-0004-21's plant half: open until 4d. No plant has run on steps 1 to 3's tests (the card at 0f8ec67f lists
  them) or on any test since: 4d's last pull request runs them all, once.
- PM-0004-28: step 6b. PM-0002-14: "half" until T2-16.
- A Low, kept for the next change of that file: `follow.ts` stores a few numbers each frame for the panel alone.
- STATUS lines written at the close: the list in section b, item 4.

## e. A zip for his Brave check, his word on the lists, and the tools outside git
- **His word on my Brave lists:** `his-words/mustafa-2026-11-30-zip3-check.md` (the README repeats what he checked and
  asks for times nobody can read off a screen). The rule I took from it, in the zip script's header: only what is new
  and needs his eyes, marked; nothing he has checked; nothing that needs a stopwatch. He plays in Brave on Windows;
  he also opens Chrome and Firefox. He sends back the page's "Copy report" text and his camera values.
- **Making a zip:** from a clean tree at the pushed, green head: (1) build the development page:
  `SHAMBLE_WASM_BINDGEN=<full path of the tool> node packages/client/scripts/build.mjs --out-dir <full path>`;
  (2) `python3 -I .checkpoints/cs4c-soldier/make-zip-4c2.py <the built folder> <a stage folder> <the commit's first 9
  signs> <its 40>` (`--readme` shows the README alone); (3) unpack it in a scratch folder and run the checks of
  `browser-checks/` on those files; (4) send the zip as a file in the chat. A zip is never in the repository.
- **The two tools V6 kept outside git** (make them again; neither may go into git):
  - `wasm-bindgen` 0.2.130: the archive and the program with their sizes and sha256 are pinned in
    `.github/workflows/toolchain.yml` (`WB_VERSION`, `WB_ARCHIVE_SHA256`, `WB_PROGRAM_SHA256`); fetch that archive,
    check both digests, unpack the one member. The build refuses to run without `SHAMBLE_WASM_BINDGEN`.
  - The gate's browser: `tools/gate.mjs` looks for Playwright's `chromium_headless_shell-1194`. V6 made a folder
    with `chromium_headless_shell-1194/chrome-linux/headless_shell` as a link to the container's own
    `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` and an empty
    `DEPENDENCIES_VALIDATED` beside `chrome-linux`, and ran `PLAYWRIGHT_BROWSERS_PATH=<that folder> node
    tools/gate.mjs`. Your container may hold another build number: look in `/opt/pw-browsers/`.
- **Before every push:** the fast checks; the full local checks; the gate; `python3 -I -B
  crates/devtools/vectors/make_libm_vectors.py --check`; `node .claude/scripts/repo-map-check.mjs`; the count
  (`git diff --cached --numstat 946fef73… -- crates packages` into a file, then `node
  .checkpoints/cs4c-soldier/count-4c.mjs <that file>`).
- **`tools/`:** `strict-line.txt` (the type checks' flags; both check scripts read it from there); `card.py` with
  `card-draft.md` (the card's tool: it fills his five quotes from his saved messages, wraps at 120 and refuses a card
  over 60 lines; its head says how to run it, and `--wrap` shows the length before it writes); `his-messages.mjs`
  (lists every message of his in a transcript and whether a saved file names it); `agent-handbacks.mjs` (made
  `agent-handbacks.md`).
- **Paths in the scratch files.** The files of `browser-checks/` and `rr-4d/`'s outputs name V6's worktree, its
  scratch folders or the container's Chromium in full where they read, write or report: set those to yours before a
  run. `card.py`, the two fill scripts and the zip script find the worktree from their own place and need nothing.
- **`browser-checks/`:** `check.cjs` (the turn), `typed.cjs`, `yellow.cjs`, `tip.cjs`: scratch checks of the built
  page in headless Chromium, as V6 ran them (`node <file> <the built folder>`; they start `serve.mjs` on port 4173
  and name the container's Chromium). They are what stands in for the owed browser tests until step 7; step 7's
  tests can be written from them. `poses.mjs` with `poses-before.txt` and `poses-after.txt`: the follow camera's
  poses on four scripted runs, the same to the bit before and after the yellow names' step.
- **`rr-4d/`:** rust-reviewer's prototype of 4d's slope rule and casts, as text: the change to `body.rs` and
  `lib.rs` as a patch against this branch's files, its three test files, its three outputs. Never part of the
  workspace; 4d's step 5 is planned from it (`4d/rust-reviewer-read-4d.md` says what each proves).
- **The plans' sources.** `plan-4d.md` is written by `plan-4d-fill.py` from `4d/plan-4d-draft.md` and his saved
  messages; `plan-shoot-1.md` by `plan-shoot-1-fill.py` from `shoot/plan-shoot-1-draft.md`. Change a plan in its
  draft and run its script (`python3 -I <script> "<YYYY-MM-DD HH:MM>"`), so his words stay copied and never typed.
  When a plan moves to its own branch, its draft, its script and the messages it reads move with it.

## f. The model rating
His block asks for one of two ratings a step (item 4 f of `his-words/mustafa-2026-12-01-zip4-check-and-seat-move.md`
gives both in his words). **"First"** below is the first rating his item names: the stronger model builds.
**"Second"** is the second: the other model builds at its highest effort, with the stronger one as its advisor. The
models' names stand in his item and in V6's chat message, not in this file. Rated by his three questions: does a
fault hide; is the step spelled out; how much of the soldier's code must be held in mind.
| Step | Rating | Why |
|---|---|---|
| 4c-2, step 6b, the paced replay | Second | Development-only and small (130 / 115 designed), spelled out by netcode-architect's block 4. A fault shows as a red or flaky test, not as a wrong game; the planted divergences at the end of Walk catch a test that proves nothing. |
| 4c-2, step 7, the browser tests | Second | Tests only, each named in the sheet or STATUS, four of them already written as scratch checks. A fault shows at once; the risk is CI time, which needs care and no depth. |
| 4c-2, the close's list (docs lines, the pull request, the plans' move) | Second | Paperwork with a written list. |
| 4c-2, the close's fix pass, if a reviewer finds a High in the movement, the wire or the timing | First | A fix in `body.rs`, the command path or the block is made against 29,000 lines the builder did not write; a wrong fix hides behind recordings that are then made anew. |
| 4d "sights", step 1: sights in the simulation, the button on the wire, the gun's height, the recordings anew | First | The movement's speed rule, a new held button in the post and the command, hashed state, a new movement version: the same result on the server and in every browser. |
| 4d "sights", step 2: the button, the sights camera on the page | Second | Page work he sees at once; counted and laid out by engine-architect's read. The camera kind's new version follows the turn's pattern step by step (a6b00ef0). |
| 4d "the aim line", step 3 | First | Two implementations of one cast (the simulation's and the page's copy) that must agree on every rounding, and the rule for openings: a disagreement shows only in rare geometry, which is his own must-fix. An ADR sentence changes. |
| 4d "slopes", step 4: aim close | First | Twenty lines, but it changes the facing the hash holds, at an exact edge (0.3 m turns), and the page's line must keep the same rule. When in doubt, the first. |
| 4d "slopes", step 5: the slope limit | First | Inside the body's step: which top holds him, the slide, the 1 cm lift, the seams of ramps. The whole movement must be held in mind; a prototype exists, the final form does not. |
| 4d, the end of Walk: plants and the verifier, the close | Second for the plants' run and the paperwork; First for any plant that is not caught in the movement or the wire | A plant that holds means a test that proves nothing in the code where faults hide. |
| Shoot, "the gun fires": the SMG as content | Second | The third content kind after the movement's and the camera's: the same files, the same tie tests, his numbers by the tool. |
| Shoot, "the gun fires": the fire button and the weapon's step; the shot's cast and the first random draw | First | Tick timing of the fire interval, a weapon state in the hash, the random stream's place in the state, the authority's shot against the page's line (bodies in the aim cast: the plan's named risk). |
| Shoot, "the dummy and the hit": the dummies in other slots, the hit, health, death, coming back | First | Other soldiers through the room's input path and the block's rows, health and death in hashed state: netcode-facing, and not yet invented in full (the plan leaves the dummies' driver to its reads). |
| Shoot, "the walkers and the punch": walking dummies, health bars, the kick, the sound | Second | The walkers reuse the driver; the rest is on his screen and in his ears at once. |
| Shoot, the page's tracer, flash and hit marker in each pull request | Second | Drawn from events the simulation already made; he sees a fault at once. |
| Shoot, the `shoot` recording and the four runs | Second, read by the builder of that pull request's simulation step | It follows `walk` and `lane-walk`; a fault is a red check in one of four runs. Which hash lines may move is the simulation builder's call. |

In short: the simulation, the wire and the two-implementation cast want the first rating; the page, the tests and
the paperwork do with the second. Where one pull request holds both, the first rating builds its simulation steps.

## What I would do first in your place
1. In a fresh worktree at the last pushed commit: `sha256sum -c SHA256SUMS` in this folder; make the two tools
   (section e); run the fast checks, the full local checks and the gate once, unchanged, to know your container.
2. Ask him, in one line each: is CI's browser limit raised and may main be taken in; has he looked at zip 5.
3. Step 6b's plan delta (netcode-architect's block 4 against today's Worker) to your advisor agent; build it; then
   step 7, the owed tests first, since their scratch checks exist.
