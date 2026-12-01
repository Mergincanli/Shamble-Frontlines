# The hand-over folder: what Builder V6 kept outside git, brought in for Builder V7 (1 December 2026)

Mustafa's block for the seat move (`his-words/mustafa-2026-12-01-zip4-check-and-seat-move.md`, item 3) asks that
every file Builder V7 needs is in git when Builder V6 stops, copied unchanged into the notes folder with one file of
checksums. This folder is that. What to do with it: `../for-builder-v7.md`. It leaves the tree with the card and the
rest of the notes before 4c-2's pull request is ready; the two plans it feeds move to their own branches first.

**`SHA256SUMS`** lists every file of this folder but itself. From this folder: `sha256sum -c SHA256SUMS`. It is
written by `tools/sums.py`; run that again when a file here changes.

| Here | What it is | Where V6 had it |
|---|---|---|
| `his-words/` (16 files) | His messages from 27 November to 1 December that git did not hold yet, each copied whole by script from the chat's transcript (the header of each gives the time, the message's id, its bytes and sha256). Twelve are byte-for-byte copies of the copies V6 made when each came; most of their titles still say "a scratch copy outside git", which they no longer are. Four were saved on 1 December straight into this folder: three short ones (`-11-27-step12-go`, `-11-28-max-usage`, `-11-30-where-is-the-zip`) and `-11-30-eight-answers-first-send`, the first form of a message he sent again two minutes later with one line changed (the plans quote the second). | `.gate/mustafa-*.md` in V6's worktree |
| `agent-handbacks.md` | Every report the agents of V6's chat handed back from 29 November, 13:00 UTC on (the advisor agent's verdicts and rulings, the two reads for 4d, the source collectors, and on 1 December the cold read and the look at the hand-over), copied by `tools/agent-handbacks.mjs` from the transcript. Earlier verdicts are the `advisor-*.md` files one folder up. An agent's report is never Mustafa's word. | only in the chat's transcript |
| `4d/` | `4d-sources.md` (an index of what the repository says about 4d), the two reads before 4d's step 1 with the engine-architect's one scratch script, and `plan-4d-draft.md`, the text `../plan-4d-fill.py` fills with his words to make `../plan-4d.md`. | `.gate/notes/4d/` |
| `shoot/` | `shoot-sources.md` and `plan-shoot-1-draft.md`, the same for `../plan-shoot-1.md`. | `.gate/notes/shoot/` |
| `rr-4d/` | rust-reviewer's prototype for 4d's slopes and casts, as text and never part of the workspace: three test files (`.rs.txt`), three outputs, and `body-and-lib.prototype.patch`. | `.gate/rr-4d/` (a scratch copy of the workspace) |
| `browser-checks/` | The scratch checks of the built page that stand in for the browser tests owed at step 7 (the turn, the typed values, the yellow names, the tooltip), and the follow camera's pose digests before and after the yellow names' step. | `.gate/turn-check/` |
| `tools/` | `strict-line.txt` (the type checks' flags, read by `../local-checks.sh` and `../ts-checks.sh`), the card's tooling, `his-messages.mjs`, `agent-handbacks.mjs`, `sums.py`, `pointers.mjs` (lists the paths a notes file names that the worktree does not hold). | `.gate/strict-line.txt`; V6's scratchpad |

**Every message of his in V6's chat is in git** (checked by message id with `tools/his-messages.mjs`): in a saved
file here or under `.checkpoints/cs4-walk/`; two of 27 November (V6's start block and his GUARD-RETRY message) whole
in the register `docs/archive/DECISIONS-to-2026-11-28.md`, which names the commit of this branch where their saved
files can be read; two he sent a second time, word for word (the second sends are saved); and one that stays out
of every file by his own rule.

**Byte for byte as V6 had them:** every file of `his-words/` but the four saved on 1 December, of `4d/` and `shoot/`
but the two drafts, of `rr-4d/` but the patch, of `browser-checks/`, and `tools/strict-line.txt` and
`tools/his-messages.mjs`.
**Changed or made here, and why:**
- `tools/card.py` and `tools/card-draft.md`: V6's card tool, changed to read his saved messages from this folder, to
  find the worktree from its own place, to take the last pushed commit as `{HEAD}` and to show the wrapping
  (`--wrap`, once a second script); the draft is the one the hand-over's card was written from.
- `4d/plan-4d-draft.md` and `shoot/plan-shoot-1-draft.md`: copied (sha256 `94548f3308cd97fa47fe7badc5be0988c25a17654fcc6a7840a36f10c3fc7aca`
  and `e78e6f5d9b5abffec45f0ab61636559eef8af603b83f15908a7711b9cabdee22`), then only their pointers to V6's scratch
  folders were set to the places in git, so that the plans point at files that exist.
- `rr-4d/body-and-lib.prototype.patch`: made by `diff -u` of this branch's `crates/sim/src/body.rs` and `lib.rs`
  against the prototype's two files (neither file of the branch has changed since 5ef65ea4).
- `rr-4d/*.rs.txt`: the prototype's three new files under a `.txt` name, so that no tool takes them for sources.
- `browser-checks/yellow.cjs`: its waits were lengthened on 1 December for a slow machine before it was copied.
- `agent-handbacks.md`, `tools/agent-handbacks.mjs`, `tools/sums.py`, `tools/pointers.mjs`, this file and
  `SHA256SUMS`: written for the move.

**Left outside git on purpose:** the zips (built again from any commit: `../for-builder-v7.md`, section e); build
folders and logs; and the two tools that are programs (`wasm-bindgen`, the gate's browser: section e says how to
make them).

## Since the move: what Builder V7 added, and how its cards are pushed (from 1 December 2026)
- **`his-words/`:** his messages in Builder V7's chat, each saved whole by `.checkpoints/cs4-walk/chat-words.mjs`
  (its `SESSION` is V7's chat now): `mustafa-2026-12-01-builder-v7-start.md`, `-head-branch-ci-models.md`,
  `-ci-limit-and-model.md`. `tools/card-draft.md` is V7's card's draft. `SHA256SUMS` covers all of it; V6's own list
  of 47 files is the one at commit 82503fb8.
- **Cards and notes are pushed by hand** (the advisor agent's ruling of 2026-12-01: the card script refuses a
  worktree branch whose name is not the remote one's, and the Walk plan's item 6 already had V6 push by hand), on five
  conditions: (1) the commit holds `.checkpoints/` alone, added by full path; (2) `[skip ci]` only when `git diff
  --name-only origin/<the remote branch>` lists `.checkpoints/` paths alone; (3) the dependency hold by hand: a
  manifest or lockfile in that list must equal a line of `../dependency-check.md` by its sha256, else nothing is
  pushed; (4) before each push the card script's secret patterns (`.claude/scripts/checkpoint.mjs`, `SECRETS` and
  `ENV_SECRETS`) over every changed file, by a scratch copy of them outside git, and never an environment value in
  a note; (5) `git push origin <the local branch>:<the remote branch>`, never forced.
- **CI is watched with `curl`** on the public check-runs address (`../for-builder-v7.md`, section c), in a background
  loop: `gh` only ever starts its own command, never behind a loop's `do`. Two of V7's first watches broke that
  (`gh api` inside a `for` loop, 1 December); he was told.
- **Measured outside git on 1 December, for step 6b** (`../reread-sheet.md`, section G): a scratch build with this
  repository's Vite showed that the build's `define` reaches a module Worker's bundle and that a literal `false`
  drops a guarded dynamic import with its chunk; a scratch run of the built page showed which form of the
  frame-thinning init script works.
