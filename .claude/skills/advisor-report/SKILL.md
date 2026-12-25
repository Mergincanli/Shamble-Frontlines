---
name: advisor-report
description: 'Write the pull request summary that closes a change-set, for Mustafa and his Advisor (a separate Claude): 10 to 15 lines, evidence-first, paste-ready. Use at the end of every change-set, and whenever Mustafa asks what happened.'
argument-hint: '[change-set slug]'
---
Write the pull request summary and print it in the chat: 10 to 15 lines (Mustafa, 2026-11-29: "No dated report and no
docs pass"), so no file under `docs/reports/`. Plain language, decimals with periods. Facts only: every claim points
to evidence (a command, a count, a path, a full commit id). Say clearly what was NOT verified. Fold the handoff card
in; the last commit before the pull request is ready takes `.checkpoints/<slug>.md` out of the tree
(`.claude/CHECKPOINTS.md` §9).

# <slug>: <the outcome in one line: DONE, PARTIAL or BLOCKED> (<date>, branch, the head's full commit id)
- **What changed and why** (player-facing first), in two or three lines; symbols added / removed against the plan.
- **Plan and approval:** the advisor agent's verdict on the plan and its look at the final head, with its conditions
  and how each was met.
- **Evidence:** the gate per check · tests with their counts · CI green on that commit · what the change type asks
  (render pairs, sim runs, measurements before → after).
- **Review:** who reviewed; each Critical and High with its fix; each Medium, or real-defect Low, left as a line in
  its lane's status file, and the Lows not carried, as SMALL-FIX says (CLAUDE.md step 5); every security
  finding left open, at any severity, by its id (it keeps the pull request needs-mustafa); guard findings in class
  words only.
- **Risks and not verified:** one line each.
## Decisions needed
One entry per decision, self-contained: code · the question in plain words · why it matters · options ·
recommendation. No code that isn't explained here. Or "none".
## For Mustafa
Numbered actions: Brave checks (screen, position, state, steps) and his go for the head where his go stays, or
"nothing".
