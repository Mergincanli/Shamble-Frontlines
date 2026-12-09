# U8 security review: the R1 run script (spikes/netcode-proof-run/ at 3bbf2a15)

Reviewer: security-auditor. Started 2026-12-09. Read-only; this file is my only write.
Tree checked: `git diff --stat 3bbf2a15 -- spikes/netcode-proof-run/` is empty against the main folder's working tree
(HEAD 58bb5210, a checkpoint commit on top). No local agent memory folder exists in this container (`memory: local`,
nothing found under .claude/), so no earlier threat-model notes were loaded from memory; the threat model below is
rebuilt from the files.

## Plan
1. Threat-model pass: assets, trust boundaries, attacker positions, what reaches a public branch.
2. Read r1-run.ps1 (skipping 52-105), data/commands.json, data/replay.json, data/d1.json, README.md,
   tools/check-results.mjs, tools/gen-data.mjs, tests/.
3. Answer the brief's nine questions (plan, "U8: the review pass") one block each, as questions.
4. Own findings beyond the list.
5. Summary and "Not verified".

## Progress
- [ ] 1 threat model
- [ ] 2 reads
- [ ] 3 brief's list
- [ ] 4 own findings
- [ ] 5 summary
