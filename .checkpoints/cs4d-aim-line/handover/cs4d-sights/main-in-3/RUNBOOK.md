# Main's last take-in: the steps, one command each (outside git; written before the board is live)

Written 2026-12-08 22:12 UTC by Builder V9. His word: his message of 8 December, item 6 ("Resolve by script, both
sides whole; if the docs diet is on main by then, C says how STATUS and REPO_MAP go"). The advisor agent's order:
`../close/advisor-status-form-ruling.md` (the take-in last; DECISIONS by date). Every git command starts its own
command; every written file is named by its full path; one written file per command. Work in the worktree
`/home/user/Shamble-Frontlines/.gate/cs4d-aim-line` only.

## Before
1. All of this branch's push CI is green and read; the board is live; the draft pull request is open, or his
   Advisor's word says it opens on that push (after the take-in a push starts no run without one: the CI diet).
2. Read the newest MAIN MOVED on the board. `git fetch origin main`, then `git rev-parse FETCH_HEAD`: that id is
   [MAIN] below. Tell his Advisor on the board which main is taken in.
3. Is the docs diet in [MAIN]? If yes: his paragraph C (take main's STATUS and REPO_MAP; this branch's open lines,
   one each and none over 160 characters, go into lane 1's status file; a REPO_MAP row only where the new map's
   header asks for one). The eight open lines are `../close/docs-fix-status.mjs`'s `OPEN`.
4. The dry run: `git merge-tree --write-tree --name-only HEAD [MAIN]`. At 11c1077f it names three files, all docs:
   `docs/DECISIONS.md`, `docs/REPO_MAP.md`, `docs/STATUS.md` (the archive merges itself). Any other file: stop,
   read it, and ask the advisor agent before merging.
5. What [MAIN] changes outside docs, for the pictures' and the count's sake:
   `git diff --stat ddf117cf23104aa50349c7e18bdbe85d50ab2700 [MAIN] -- packages/client crates content`. At 11c1077f:
   `loop_rules/` and `economy-bridge` (not this lane's), and `packages/client/scripts/docs-only-skip.test.mjs`; no
   file under `packages/client/src`. So the pictures' build stays the head's page code.

## The merge
6. `git merge --no-ff --no-commit [MAIN]` (it stops at the conflicts).
7. DECISIONS: `git show :1:docs/DECISIONS.md > /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/stage1-DECISIONS.md`,
   the same for `:2:` (stage2) and `:3:` (stage3), one command each; then
   `node .gate/notes/cs4d-sights/main-in-3/resolve-decisions.mjs merge` (it writes `docs/DECISIONS.md` and checks
   every line kept, each side's order, no date rising, the length, no marker).
8. STATUS and REPO_MAP, if the docs diet is not in (no script is written before that is known): a script after
   `../main-in-2/resolve.mjs`'s pattern that calls no git from node (the stages saved first, as in 7). His word is
   "both sides whole", and the script asserts it as the DECISIONS one does. STATUS: line 3 keeps both sides'
   entries whole, this branch's first; the eight open lines stay; under "In flight" every row of either side stays
   in, unless the script shows that the row stands byte for byte in the merged archive, or the row is named to the
   advisor agent as the older form of a row the other side rewrote (read whole, not by its first words: my reading
   of 22:10 UTC went by each row's first 230 characters at 11c1077f and is no ground for dropping one). REPO_MAP:
   both sides' rows, none dropped. The advisor agent sees the result's diff against each side in its look.
9. `git add docs/DECISIONS.md docs/REPO_MAP.md docs/STATUS.md`; `git diff --cached --check`; a grep for conflict
   markers in the three files; `git status --short` (nothing unmerged).
10. `git commit -F <the message file's full path>` (no model name; the trailer as in the close's other commits).

## After
11. The gate, the map check, the page's unit tests (one more heap run: read window by window, the tally), the node
    specs, the production build with its scan. `postUsed`'s exception read again at this main (can a slot empty?).
12. The count against [MAIN]: `git diff --numstat [MAIN] -- crates packages > <a notes file's full path>`, then
    `node .gate/notes/cs4d-sights/count-4c.mjs <that file>`. The stop line is 8,400.
13. `git push -u origin v9-cs4d-aim-line:claude/relaxed-meitner-r5qapn`; post the head on the board; CI on it read
    (the heap windows by `grep -n "under its calls"`).
14. Then step 7: the six hashes, the advisor tool, the advisor agent's look (`../close/advisor-final-brief.md`).
