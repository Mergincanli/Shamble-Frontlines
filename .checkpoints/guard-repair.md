# Card: guard-repair (the one job left; his message of 2026-12-01, saved by script)

Goal: close the guard's known open gaps (a repair, not a feature). Lean rules: his message items 5-9 (one review pass by
security-auditor plus at most one more; one fix pass; CI green on the exact commit, the guard's tests with counts, the
advisor agent's look at the final head, a 10-15 line summary; no dated report, no docs pass, no verifier; card at most
60 lines; never more than about an hour of unpushed work). Plan first with its size; over 150 added guard lines (tests
not counted): stop and ask him. Show him each exact guard line before writing it. Draft PR; no merge before the
netcode test's first server run (Thursday 2026-12-03) is done and he says so.

Saved: .checkpoints/guard-repair/mustafa-2026-12-01-drop-and-repair.md (message dbf8dd0e, 3490 bytes, sha256
f3658a0f75ca5282b1668aad44e8d542deae4612cde85cd923e9cd5eb017c8e8).

State (2026-12-01 ~19:25 UTC):
- The review tracks are DROPPED by him: no PR, nothing more built on them. The branch claude/confident-gates-tbnq38
  (worktree .gate/rt-sync) still holds that work; nothing deleted, no history rewritten.
- The main folder /home/user/Shamble-Frontlines is parked on the local branch claude/rt-park (old main b8f02b01).

Next steps:
1. Answer his items 3, 5 (gap list, class words only) and 10 in chat.
2. The advisor agent agrees the clean-base method; then in the worktree: one revert commit of the review-tracks work
   (the branch tree back to b8f02b01's), then origin/main merged once; push.
3. Read the new CLAUDE.md and .claude/CHECKPOINTS.md (#81) whole; work by them.
4. Plan (size, each exact guard line), the advisor agent and security-auditor read it; his go; build; review; close.

Decisions: review tracks dropped; PASS-FORGE needs no answer (his message items 2) · Mustafa · 2026-12-01
