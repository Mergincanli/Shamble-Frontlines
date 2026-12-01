# Card: step-2-6-previews (lane 2, Builder V5) — a preview link for every pull request (PR #72, draft, risk tier 2)
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/step-2-6-previews`; push only here; the main folder's
branch only under his HOOK-PUSH (b): main's own commits). Worktree `.gate/step-2-6`. Old notes (build notes B1-B16,
reviews, scripts, his saved messages): readable at commit baea8e4, out of git since 2026-12-01 (lean rules of 11-29).
Last pushed: see `git log -1`; this card rides the commit that took the notes folder out (after merge b8ed536, 05d6b63).

## Goal
Every pull request from this repository gets a public, unlisted preview of its tested build on Cloudflare Pages
(previews-only account `Shamble previews`, project `shamble-previews`), one comment with the link, no click per preview.
His go 2026-11-25 on plan revision 2 (c40f3f9); his texts by sha256 (check before and after every step):
- `.github/workflows/preview.yml` 31119c06e7d095baa3c99ed54bbc1a2c72d05b8b3cab88ffd4512dc12acd3abc (his NEW-TEXT (a))
- `.github/workflows/preview-close.yml` c2f1fa90511db0f558d4e9287d64e189877f8cbc03eb27e6efbe08787fe20e66
- `.github/workflows/wall-test.yml` 3af067068060971beba8444346fdb836b7779a41403ac09d25e43027e8b18507 (throwaway)
- `hosting/package.json` b47551b125f78a667a031dd0718a025981c1395c036be3c330b5239aef7b9726, `hosting/package-lock.json`
  df24ffc392062d041d4be8f9ac5b51be7a6696e0c5a8cbfc3bac0dc07a4924fc (the security-auditor's dependency check)

## Done
- Built and reviewed (two rounds under the old rules; infra, security, test): `hosting/` (175 tests), the three
  workflows, `docs/runbooks/previews.md`. Code head 84a3ea44, unchanged since. M1's first half passed (the environment
  `preview` admits only `main`; the planted jobs refused before any step). The CI Builder's hand-over (#74) is on main
  and ran here (`preview-site` uploaded). MAIN-WALL on; both check merges done (his TOKEN-RELEASE (c)).
- Main taken in six times; the last, b8ed536 (main 9ac4950: #78, #79, #81, #80), fitted to the new layout as #80's
  scene-fit did: lane 2's DECISIONS entries in `docs/archive/DECISIONS-to-2026-11-28.md`, the old ROADMAP text merged
  three ways into `docs/archive/ROADMAP-to-2026-11-28.md`, lane 2's STATUS and REPO_MAP lines, the old report moved to
  `docs/archive/reports/2026-11-26-step-2-6-previews.md`. Checked by `.gate/notes/step-2-6-previews/verify81.py` (PASS;
  three plants caught). 05d6b63: his 2026-11-27 messages into the archive, SITTING-ORDER into `docs/DECISIONS.md`.
- The red `wall-test` checks are by design; Builder V2's comment 7177047663 on #72 explains them until the file leaves.

## Next
1. DONE: the advisor agent (main's advisor.md) APPROVE badc5ca, both defaults upheld (the report's move; SITTING-ORDER);
   its M-S1 fixed in the sent message; Lows L-3 to L-5 ride the end-date commit (notes: advisor-head-badc5ca.md).
2. The token sitting (his SITTING-ORDER): the message (`.gate/notes/step-2-6-previews/token-sitting-message.md`, the
   reviewed text of 1412d1f) with the day's dates: start = his click day, end = +90 days (2026-12-01 → 2027-03-01;
   STATUS reminder 14 days before: 2027-02-15). Its order, the security-auditor's conditions:
   (a) he reloads Environments `preview` and sends a screenshot (bypass box unticked, "Selected branches and tags",
   "1 branch and 0 tags allowed", `main`, no other rule); (b) `CLOUDFLARE_ACCOUNT_ID` first by "Add environment secret",
   then the account token (Pages Edit and Read, the previews account only, no IP filter, start and end date each in its
   own field, never the single-date chip) pasted at once as `CLOUDFLARE_API_TOKEN`; then reload and re-check the page;
   (c) screenshots: Actions (Secrets and Variables tabs), Dependabot, Codespaces show no repository secret or variable
   named CLOUDFLARE_*; he says "secrets in". (d) This chat, at once, nothing in between: #72 must not conflict; push
   the commit writing the token's end date into STATUS (a fresh run of the three planted jobs) and re-run the last
   earlier run of each; all six refused (annotation "not allowed to deploy to preview due to environment protection
   rules", zero steps, a failure deployment record). If any job runs a step: he deletes both secrets, revokes the token.
   (e) He deletes WALL_TEST; this chat removes `wall-test.yml` (a .github/ change: the guard asks him).
3. The close (lean rules): CI green on the exact commit, the advisor agent's look at the final head, a summary of 10 to
   15 lines, the card out of the tree (`.checkpoints/` empty) in the last commit before ready; his go for that head.
4. After the merge: the first live link on the next pull request; M5 to M11 (link, comment, headers, reconcile, count).

## Rules for this chat (his words; the full texts in DECISIONS)
- git and gh always start their own command, with no other program in front of them; never `git -C`.
- In a shell command every file written, moved, copied or deleted is named by its full path (no variable,
  substitution or wildcard), or the Write and Edit tools are used; kit and gate writes still ask him first.
- The token goes from Cloudflare's page into GitHub's secret box and nowhere else; no account ID, e-mail, user name,
  Access ID or kid value in any repository file; the main-wall gap's detail stays out of pushed files.
- Messages to him: at most 15 lines, only what he must do (when, how long) and decide (question, options, pick).
- Agents: at most 3 at a time; notes under `.gate/notes/step-2-6-previews/` by full path; effort xhigh; opus.

## Open for him
- Lane 2's test repository: its hourly checker off before 2 December (tomorrow), then its archive (TR-END, his).
