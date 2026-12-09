# The hand-over folder: what Builder V9 kept outside git, for Builder V10 (9 December 2026)

Lane 1's seat ends for Builder V9 with the aim line's merge (pull request #114, squashed into main as
4335aa52c5c538e9e8e473d0c32a9ee077f69714 on 9 December 2026, 13:22 UTC, at exactly head
1ce9b840dce9c52634d210104fc2d454af1c9049). His message of 9 December
(`cs4d-sights/his-words/mustafa-2026-12-09-seat-out-for-builder-v9.md`, item 4) asks for this pack: Builder V9's
notes for slopes, what the aim line's close leaves for Shoot, his saved messages, and where LOOK-BUILD, the map
file's room for roads and ALLOC-BROWSER's plan stand, as one commit on Builder V9's own branch
(`claude/relaxed-meitner-r5qapn`). **This commit merges nowhere:** it is the seat move's one exception to his "no
notes folders in git", read from this branch only. Builder V9 planned and built nothing after the aim line.

**Two commits, read the branch's tip.** The pack is commit b9e8ddbbd847ca3a7834f00dfb7d28ab3378e47f. One item was
added on top of it in a second commit, for Shoot's first half: the two Exports compared row by row
(`cs4d-sights/close/export-rows.md`; every row of the smg, the shot geometry and pushing is equal). That commit
adds three files and changes this README, `cs4d-sights/close/state-after-card-out.md` and `SHA256SUMS`.

**Paths.** The notes cite `.gate/notes/<path>` (git ignores `.gate/`). Here the same file is `<path>` under this
folder. Copy `cs4d-sights/` and `cs4d-slopes/` to your `.gate/notes/` and every relative citation holds. The
render pairs cited as `.gate/renders/close/<name>` are `renders/close/<name>` here. The scripts name Builder V9's
absolute paths: the worktree `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/` and, in
`cs4d-sights/save-his-message-v9.mjs` and `cs4d-sights/close/scratch/save-handback.mjs`, Builder V9's chat
transcript: point them at yours.

**Renamed so that no tool takes them for sources:** as in the last pack, every `.rs` file is `.rs.txt`, `Cargo.toml`
and `Cargo.lock` are `Cargo.toml.txt` and `Cargo.lock.txt`, and the four draft tests of `cs4d-sights/step-f/draft/`
end in `.txt`. None of the 114 files that are new in this pack needed a new name (they end in `.md`, `.log`,
`.txt`, `.mjs`, `.py`, `.sh` or `.png`). Every file is byte for byte as in Builder V9's notes at the seat-out.

**Board content:** none. No file holds the board's address, a command, an id or a post; every file was searched
for them before the push. His message of 8 December is saved up to where its board lines begin. The board add-on
is active for lane 1; nothing of it is in git.

**Model names** appear only inside his own saved words and in the older plans and rulings that quote them; nothing
written for this move names a model. His word on the model and effort of this seat's agent calls is item 7 of his
8 December message (`cs4d-sights/his-words/mustafa-2026-12-08-for-builder-v9.md`, line 32): read it there, whole.

**The secret scan** (`cs4d-sights/secret-scan.mjs`) ran on every file: 0 hits. His email address is in no file.

**`SHA256SUMS`** lists every file of this folder but itself, as `sha256sum` prints it from the repository root.
Check it from the repository root: `sha256sum -c .checkpoints/cs4d-aim-line/handover/SHA256SUMS`.

## Where to start
1. His words, in this order: `cs4d-sights/his-words/mustafa-2026-12-09-seat-out-for-builder-v9.md` (this seat's
   end; GUN-FIRST (a)); `mustafa-2026-12-08-for-builder-v9.md` (items 7, 8, 11, 13 and 14 hold beyond this seat as
   far as his later words say so); `mustafa-2026-12-07-four-decisions-after-audit.md`, lines 40 to 48 (his
   paragraphs A to E). Take quotes from them by script, never retyped.
2. `cs4d-sights/close/for-shoot.md`: what the aim line's close leaves for Shoot: NC-6, `postUsed` and the keep's
   rule once a slot can empty, the missing driving test, the heap test's standing rule and its tally (71 runs, one
   event), ALLOC-FLAKE, the later docs step, Look's open points, and how this seat ran its checks.
3. `cs4d-sights/close/where-three-things-stand.md`: LOOK-BUILD, the map file's room for roads, ALLOC-BROWSER's
   plan. In one line: this seat planned and built none of the three.
4. `cs4d-slopes/from-the-aim-lines-close.md`: what the close hands to slopes' plan (the sweep as acceptance, the
   driving test, the renders' two missing directions), with the order's change of 9 December at its end. The rest
   of `cs4d-slopes/` is the slopes prototype and its plan, unchanged since the last pack.
5. The close as it went: `cs4d-sights/close/state-after-card-out.md` (the card's stand-in after the card left the
   tree) and `cs4d-sights/main-in-3/result.md` (main's last take-in, by script). The pull request's text is on
   GitHub (#114); its last form as this seat wrote it is the card at 693241ebe7943687f418066259b4b2843c835b2a.
6. The advisor agent's rulings and looks of this seat, word for word: `cs4d-sights/close/advisor-step1-ruling.md`
   (the two readings; the heap test's standing rule), `advisor-status-form-ruling.md` (STATUS's form; when main
   comes in), `advisor-late-low-ruling.md` (the netcode look's Low; his paragraph A), `advisor-art-ruling.md` (the
   art-director's Medium), `cs4d-sights/main-in-3/advisor-take-in-ruling.md` (the take-in; the text's form) and
   `cs4d-sights/close/advisor-final-look.md` (APPROVE of 1ce9b840).
7. `cs4d-sights/close/export-rows.md`: the saved Export (build 4c34e750) against the newer one he pasted on
   2 December (build 72e81cf), row by row for `values.smg`, `constants.shot_geometry` and `values.pushing`: all
   equal. It also lists what differs elsewhere (one row, `values.soldier.gun`, and the new groups).

## What is in this folder: 550 files besides `SHA256SUMS`
- **409 files are byte for byte the last pack's** (Builder V8's, in git at
  e2dbd17a3d47c52541f50985592e2407be25785e under this same path). Its README gives each one line:
  `git show e2dbd17a3d47c52541f50985592e2407be25785e:.checkpoints/cs4d-aim-line/handover/README.md`.
- **1 file changed since:** `cs4d-sights/close/art-brief.md` (the art-director's brief as it was sent).
- **114 files are new** (Builder V9's notes), by group:
  - `cs4d-sights/close/for-shoot.md`, `where-three-things-stand.md`, `state-after-card-out.md`: see above.
  - `cs4d-sights/close/export-rows.md`, `export-rows.mjs`, `export-rows.log` (the second commit): the two
    Exports' rows compared, the script that compares them and its whole output.
  - `cs4d-sights/close/advisor-*-brief.md`, `advisor-*-ruling.md`, `advisor-final-look.md` (9 files): this seat's
    briefs to the advisor agent and its answers, word for word.
  - `cs4d-sights/close/engine-architect-fix-look.md`, `netcode-architect-fix-look.md`, `art-director-close.md`,
    with their briefs `look-brief-engine.md`, `look-brief-netcode.md` (the art brief is `art-brief.md`): the two
    finders' one looks at their fixes (both HOLD) and the art-director's look at the 12 render pairs (PASS, one
    Medium, AD-M1).
  - `cs4d-sights/close/reading-a-sweep.md`, `reading-b-heap.md`: the two readings the last seat move stopped at
    (the sweep's 53 against 38; the heap test's run 36), with `sweep2-v9.mjs` and its two logs, `heap-windows.mjs`,
    `heap-diag-200.log` and `scratch/heap-diag-make.mjs`, `heap-diag-run.mjs`, `heap-diag.loops.mjs`.
  - `cs4d-sights/close/post-handover-test-draft.md`, `handover-trial.log`, `scratch/handover-trial.mjs`,
    `scratch/handover-same.mjs`: the text test of the post's hand-over in `boot.ts` (commit 823d16bc). "Hand-over"
    in these names is the page's, not this folder.
  - `cs4d-sights/close/docs-fix-status.mjs`, `docs-fix-repo-map.mjs`, `docs-fix-word-diff.txt`: the fix pass's docs
    lines, written by script, and their word diff. `fix-diff-eah1.txt`, `fix-diff-nc1.txt`: the two Highs' fixes
    as the finders read them.
  - `cs4d-sights/close/pr-text-v9.md`, `pr-text-v9-card.md`: drafts of the pull request's text (superseded).
  - `cs4d-sights/close/commit-*.txt` (16 files): this seat's commit messages.
  - `cs4d-sights/close/*.log` not named above (16 files) and `numstat-v9-*.txt` (3): the local checks' outputs
    (gate, the page's unit tests, the browser-free specs, the builds, `npm ci`, the renders' runs and the finding
    of their aims) and the count's inputs.
  - `cs4d-sights/close/scratch/`: `ad-m1-line.mjs`, `status-anchors.mjs` (STATUS lines by script);
    `art-crop.py`, `art-diff.py`, `art-residual.py`, `art-rows.py`, `art-roof-1x.png`, `art-steep-1x.png` (the
    art-director's scratch); `nc1-look-model.mjs`, `nc1-look-mutants.mjs` (the netcode seat's model of the keep);
    `ea-fix-look/ea-sweep.mjs`, `ea-facing-count.mjs` and their two logs (the engine seat's count);
    `save-handback.mjs` (saves an agent's hand-back word for word).
  - `cs4d-sights/main-in-3/` (18 files): main's last take-in: `RUNBOOK.md`, `result.md`, the advisor agent's brief
    and ruling, `resolve-decisions.mjs` and `resolve-status-map.mjs` (the three docs conflicts by script, both
    sides whole), six `inspect*.mjs`, the merge's commit message, the count and four logs of the local checks.
  - `cs4d-sights/his-words/mustafa-2026-12-08-for-builder-v9.md`, `mustafa-2026-12-09-seat-out-for-builder-v9.md`:
    his two messages to this seat that may stand in a file.
  - `cs4d-sights/local-checks-v9.sh`, `cs4d-sights/save-his-message-v9.mjs`: this seat's copies of the local
    checks and of the script that saves a message of his.
  - `cs4d-slopes/from-the-aim-lines-close.md`: see above.
- **25 files under `renders/close/`:** the 12 before-and-after render pairs of the aim line's close and
  `pixels.json`, as the art-director judged them (`cs4d-sights/close/art-director-close.md`); the pull request's
  text names two of them. `cs4d-sights/close/renders.cjs` makes them again from the two page builds.
- `README.md`: this file.

## Left out on purpose
- Seven logs of CI's toolchain job (about 400 KB each; GitHub's own records, fetched again by head commit:
  `gh api "repos/Mergincanli/Shamble-Frontlines/actions/runs?head_sha=<sha>"`, then the job's `logs`): on c83d2b87,
  f3d66f43, c3185bc1, 823d16bc, 4f5fca67, d5a1e3f7 (job 148148641927) and 1ce9b840 (job 148169388650). The notes
  cite lines of them; the numbers drawn from them stand in the notes and in #114's text.
- `cs4d-sights/close/sights-cases-4be2b41a.txt`: the committed sights text at step k, the blob git holds
  (`git show 4be2b41ae530473d976a614f4cb28bd730c30751:crates/devtools/vectors/sights-cases.txt`).
- `cs4d-sights/close/scratch/STATUS-base-c83d2b87.md` and `REPO_MAP-base-c83d2b87.md`: `docs/STATUS.md` and
  `docs/REPO_MAP.md` as at c83d2b872f73d02d9f1045806912a565e955eb3d (`git show <that id>:docs/STATUS.md`).
- 24 copies of docs in `cs4d-sights/main-in-3/` (`base-`, `stage1-`, `stage2-`, `stage3-`, `main-`, `trial-`,
  `dry-` and `resolved-` forms of DECISIONS, REPO_MAP, STATUS and the archive): the three sides of the merge are
  `docs/` at ddf117cf23104aa50349c7e18bdbe85d50ab2700 (the base), a57d2de4973feb07e6c81c5bfd5d70cae34a5f34 (this
  branch) and 11c1077fa7ebf55f836ecd2f9c8190883c9eddb7 (main); the results are `docs/` at
  d5a1e3f72db1b1d72d1e874b9958f9fc9c27712f. The scripts that made them are here.
- `cs4d-sights/close/scratch/ea-fix-look/m-base/` and `m-0/` to `m-77/` (395 files): the engine seat's scratch
  copies of the page's cast, one narrowing taken out in each; `ea-sweep.mjs` beside them makes them again.
- `cs4d-sights/close/final-look-brief-points.md`: one of its lines names the model of his item 7; its points
  went into `cs4d-sights/main-in-3/advisor-take-in-brief.md`, which is here.
- Builds and scratch trees the scripts make again: `.gate/dist-development`, `.gate/dist-production` and its
  copies, `.gate/wb-tool/`, `.gate/target-*`, `.gate/dev-content`, `.gate/rules-module`.
- His message of the night of 8 to 9 December (the board add-on with five lines of his): in no file, by his rule.
