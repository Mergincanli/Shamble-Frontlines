# Card: preview-token-opaque (lane 2, Builder V5): step 2.6's first fix, the GitHub token check (risk tier 2)
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/preview-token-opaque`; his HOOK-PUSH (b): everything
else only to #72's branch; the main folder's branch only main's own commits). Worktree `.gate/step-2-6`. Base: main
684399a (#72's squash of ee9d85f; trees equal), taken in as 521deb4. Last pushed: `git log -1`.

## Goal
The first live `preview` run on main (run 47379973665, #72's close, 2026-12-04 16:48 UTC) stopped in `reconcile` with
"GH_TOKEN is empty or not a token": `githubToken()` capped the run's token at 255 characters, and GitHub's installation
tokens (the run's token is one) are now about 520 (GitHub changelog, 2 October 2026). His order of 4 December: a small
change-set from today's main, "treat the token as opaque, its length varies; keep refusing empty values, spaces and line
breaks"; the advisor agent's plan review; one review pass by security-auditor; CI green; the advisor agent's look at the
final head; a summary of 10 to 15 lines; then his Advisor's merge check and his go.

## Done
- Plan: the advisor agent's APPROVE with seven conditions (2026-12-04), all taken.
- 0db6b63, the tests first: GH in GitHub's 520-character form, GH_LEGACY (40) and GH_LONG (10,000) accepted; refusals
  (unset, empty, space, line breaks, carriage return, tab, no-break space) with no call; leak and bearer checks; a
  command-line refusal. Against main's script: 20 of 186 fail; control with GH at 40 characters: 4 fail (the opaque
  tests on GH_LONG and the fixture check), so the other 17 failed on the length alone.
- 605b2d5, the fix: `/^[\x21-\x7e]{20,255}$/` becomes `/^[\x21-\x7e]+$/` in `githubToken()` only. 186 of 186 pass;
  `node tools/gate.mjs --no-smoke` PASS (smoke cannot start its pinned browser here; CI runs it).
- The Cloudflare check stays (Cloudflare documents 40 to 80 characters; the live run passed it).

## Next
1. Open the draft pull request (the body asks for a squash merge), then STATUS lines 19, 24 and 31 in their own commit
   with its number.
2. One review pass by security-auditor (effort xhigh); a fix pass only for Critical or High.
3. CI green on the head; this card out of the tree; CI green on that final head.
4. The advisor agent's look at the final head (it reruns the tests and the gate itself); the summary (10 to 15 lines,
   with a before/after line for the loosened check and his words); then his Advisor's merge check and his go.
5. After the merge: the `reconcile` run its close starts shows the shape check and Cloudflare's listing (key, account,
   project), not yet GitHub's answer to the long token: that is find-pr on the next pull request (M5). If the GH_TOKEN
   message comes back, length was not the cause: stop and plan again.

## Open questions for Mustafa
- None. (He can ask for a fresh branch instead of #72's.)
