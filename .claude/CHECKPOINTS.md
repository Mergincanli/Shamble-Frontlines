# The handoff card: never lose work to a usage limit
Mustafa's rule of 2026-11-29, his words: "one file per task, .checkpoints/<task>.md, at most 60 lines, overwritten and
never appended: goal, branch, last pushed commit, what is done, what is next, open questions for me. No notes folders in
git, no saved briefs, no background saver. Work is never unpushed for more than about an hour. The card is pushed at a
finished step, before a compaction, when usage runs low and at a seat move, with [skip ci] when the commit holds only
the card. It leaves the tree before the pull request is ready, as today." It holds for every session. The section
numbers below are the old file's, so the files that cite §3, §4, §5, §8, §9, §10 and §11 still point right.

- **§1 The card.** Every task of more than one step keeps `.checkpoints/<task>.md` on its own branch (the task's name is the branch's slug:
  `cs/kit-v3-0` → `kit-v3-0`). The repository is public: no secrets, tokens, credentials or raw network payloads in a card.
- **§3 Pushing it.** Commit the step's work first, then the card: `node .claude/scripts/checkpoint.mjs save <task> -m "<step>" --trailer
  "<attribution line>"` commits `.checkpoints/` alone, pushes the branch, and alone decides `[skip ci]`.
  **A dependency change is held** (Mustafa's DEP-HOLD, 2026-11-18): the script never pushes while what it would push
  changes a manifest or a lockfile (`Cargo.toml`, `Cargo.lock`, `package.json`, `package-lock.json`,
  `npm-shrinkwrap.json`, in any folder), compared with the remote branch, or with main for a branch not yet pushed. It
  commits the card locally, names the files, and `save` exits 1. The hold is released by
  `.checkpoints/<task>/dependency-check.md`, written after security-auditor's answer on exactly that content and naming
  that answer's notes file: one line per file, `<sha256>  <path>` as `sha256sum` prints it from the repository root (`deleted  <path>` for a removed file);
  then `save` again. It is the one file a notes folder may hold in git. Until then build nothing that holds the change,
  and push nothing by hand: a plain `git push` is not held. A manifest or lockfile is not held when its content in the
  push equals its content on main (`origin/main` as last fetched).
- **§4 Agents.** At most 3 agents at a time (Mustafa, 2026-11-03), per session, workflow agents included. An agent's working notes and
  scratch files (text and small scripts) go under `.gate/notes/<task>/`, which git ignores, by the absolute path its caller's prompt gives; where
  an agent's own file still says `.checkpoints/<task-slug>/`, the caller's path holds. Agents write; they never commit or push. Never a
  secret, token, environment value, request header, cookie or raw payload in a note.
- **§5 No background saver** in a day session. The one exception: the night shift's stints (`.claude/NIGHT_SHIFT.md` step 6), its wake-up clock while it waits on agents.
  A stint whose output says anything but `saved and pushed` or `nothing to save` is dealt with before the next one; `NOT pushed`: push only after the gate and a read of the diff for secrets.
- **§8 Resuming.** Read the card on the task's branch; the approved plan says what may be done. Get onto the branch without moving the main
  folder (`git worktree prune`, then `git worktree add .gate/<slug>-wt <branch>`; CLAUDE.md, Never; the night shift: NIGHT_SHIFT.md step 4). Check that
  `git log --oneline -5` shows the commit the card records, run the gate on code, go on from what is next. A card that is missing or does not match the branch stops the task: "Decisions needed".
- **§9 Finishing.** Fold the card into the pull request summary (`/advisor-report`) and take it out of the tree in the last commit before the pull request is
  ready; that commit runs CI (no `[skip ci]`). A ready pull request has no `.checkpoints/` files in its head (`git ls-tree -r --name-only HEAD -- .checkpoints` prints nothing).
- **§10 Disk hygiene** (Mustafa, 2026-11-08; guidance, no rule change), his words: "clean finished units' build output with cargo clean
  --target-dir <dir>, and remove merged agent copies with git worktree remove (never --force; git refuses if a copy has unsaved work). Consider one
  shared Cargo target folder for all copies. No rule change: rm -rf stays denied." Before removing a copy: nothing to keep in `git status --short
  --ignored`, run from that copy's folder (git deletes ignored files and drops commits on a detached HEAD); its HEAD is on a pushed branch or inside main.
- **§11 Kept raw logs and the old build cache** (Mustafa, 2026-11-15, KEPT-LOGS: a narrow rule), his words: "What the rule may cover, and nothing
  else: 1. The raw-log folder of a run set whose results are committed and whose ruling is closed. 2. The one old build cache, .gate/u3c-review-target."
  Only `node .claude/scripts/kept-logs.mjs` removes either (its header gives the commands and its checks), from the main session of a day session, in the
  main folder, never while a run set or a build runs. If a hash or the folder's list differs, the folder stays: tell Mustafa, and pack nothing more until he answers.
