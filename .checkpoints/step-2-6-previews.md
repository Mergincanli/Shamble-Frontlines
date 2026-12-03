# Card: step-2-6-previews (lane 2, Builder V5) — a preview link for every pull request (PR #72, draft, risk tier 2)
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/step-2-6-previews`; push only here; the main folder's
branch only main's own commits, his HOOK-PUSH (b)). Worktree `.gate/step-2-6`. Old notes (build notes, reviews, his
saved messages): at commit baea8e4. Last pushed: `git log -1` (692bf0b took main f3ffcc7 in; CI green on it).

## Goal
Every pull request from this repository gets a public, unlisted preview of its tested build on Cloudflare Pages
(previews-only account `Shamble previews`, project `shamble-previews`), one comment with the link, no click per preview.
His go 2026-11-25 on plan revision 2 (c40f3f9); his texts by sha256 (check before and after every step):
- `.github/workflows/preview.yml` 31119c06e7d095baa3c99ed54bbc1a2c72d05b8b3cab88ffd4512dc12acd3abc (his NEW-TEXT (a))
- `.github/workflows/preview-close.yml` c2f1fa90511db0f558d4e9287d64e189877f8cbc03eb27e6efbe08787fe20e66
- `hosting/package.json` b47551b125f78a667a031dd0718a025981c1395c036be3c330b5239aef7b9726, `hosting/package-lock.json`
  df24ffc392062d041d4be8f9ac5b51be7a6696e0c5a8cbfc3bac0dc07a4924fc (the security-auditor's dependency check)

## Done
- Built and reviewed (two rounds under the old rules; infra, security, test): `hosting/` (175 tests), the three
  workflows, `docs/runbooks/previews.md`. Code head 84a3ea44, unchanged since. The CI Builder's hand-over (#74) is on
  main and ran here (`preview-site` uploaded). MAIN-WALL on; both check merges done (his TOKEN-RELEASE (c)).
- Main taken in eight times. The sixth, b8ed536 (main 9ac4950), fitted to the new docs layout (archive files, the old
  report moved to `docs/archive/reports/2026-11-26-step-2-6-previews.md`; verify81.py PASS, three plants caught); 05d6b63
  his 2026-11-27 messages into the archive, SITTING-ORDER into `docs/DECISIONS.md`. The seventh, c902b6b (main f3c0226,
  #83) and the eighth, 692bf0b (main f3ffcc7, #84): main's text plus lane 2's lines (fit83.py, fit84.py; both diffs PASS).
- The wall check (SITTING-ORDER (d)), 2026-12-01: b30923d's fresh run and the re-runs of runs 46727923765 and
  46727935387: all six planted jobs failure, 0 steps, no runner (142988116200, 142988160804, 142988160083; 142988297382,
  142988313392, 142988313792), each annotated 'Branch "…" is not allowed to deploy to preview due to environment
  protection rules.'; deployment records 8208420103, 8208421596, 8208426307, 8208426929 all failure. `wall-test.yml`
  removed (c9a8db7); WALL_TEST deleted by him 2026-12-02 (his screenshot: bypass unticked, `main` only, reviewers and
  timer off; Actions shows no repository secret; his word: no CLOUDFLARE_ in Variables, Agents, Codespaces, Dependabot).

## Next
1. The key, NOT stored yet. 2026-12-02 his screenshot showed `preview` with no secrets: his "secrets in" of 12-01 meant
   the hosting check's two secrets in the test repository `shamble-preview-check` (his old account, two weeks old).
   His TOKEN-AGAIN (b) of 2026-12-02: "We can just set it up, guide me step by step and just progress. It will be
   proven once we make use of it." (no second wall check). Steps sent 12-02: the Account ID of `Shamble previews`, then
   the token `shamble-previews-deploy` (Pages Edit and Read, that account only, no IP filter, 2026-12-02 to 2027-03-02,
   own date fields; another day moves the dates), both by `preview`'s "Add environment secret"; then his screenshot.
2. Then one commit: STATUS's #72 row and lane 2's Waiting line (the key stored on that day, ends 2027-03-02, renew from
   2027-02-16), a TOKEN-AGAIN entry in `docs/DECISIONS.md` (his words above), lane 2's Next line in STATUS gains the
   picture-track start block (item 4), and this card. The checks: four sha256, 175 tests, repo map, gate.
3. The close: the card out of the tree (`.checkpoints/` empty) in the last commit before ready (main taken in once
   more first if it moved); CI green on it; the advisor agent's look (general agent, main's advisor.md, opus, xhigh,
   badc5ca..head); a 10-15 line summary; ready and PR text by him or his Advisor (gh api writes denied); his go.
4. After the merge: the first live link on the next pull request; M5 to M11 (link, comment, headers, reconcile, count).
   Then the picture-track chat's start block, owed by his paste of 2026-12-03: "Builder V5: after #72, the
   picture-track chat's start block is owed; it needs his mesh budget cheat sheet." The sheet: his upload of 2026-12-03,
   `MESH_BUDGETS_2026-12-02.md` (sha256 8074dd39…5f43; his PDF in the Art project is the original), copy in the notes;
   his rules of thumb, not ADR limits (OQ-0005-AS5/AS6 open). Picture track (Part 15): 6 Look, 10 Body, 11 Feel, M.

## Rules for this chat (his words; the full texts in DECISIONS)
- git and gh always start their own command, with no other program in front of them (and the guard refuses `git -C`).
- In a shell command every file written, moved, copied or deleted is named by its full path (no variable,
  substitution or wildcard), or the Write and Edit tools are used; kit and gate writes still ask him first.
- The token goes from Cloudflare's page into GitHub's secret box and nowhere else; no account ID, e-mail, user name,
  Access ID or kid value in any repository file; the main-wall gap's detail stays out of pushed files.
- Messages to him: at most 15 lines, only what he must do (when, how long) and decide (question, options, pick).
  Agents: at most 3 at a time; notes under `.gate/notes/step-2-6-previews/` by full path; effort xhigh; opus.

## Open for him
- TR-END: the test repository's hourly checker off (due before 2 December), its archive; then its two CLOUDFLARE_
  secrets and the old account's token deleted, the test project and its Access app deleted.
