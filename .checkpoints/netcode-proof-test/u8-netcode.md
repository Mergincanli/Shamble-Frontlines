# U8: the netcode-architect's review of the run script (spikes/netcode-proof-run/ at 3bbf2a15)

Reviewer: netcode-architect. Read-only; this file is my only write. Effort: xhigh. Started 2026-12-09.
Main folder's spikes/netcode-proof-run/ checked equal to 3bbf2a15 (`git diff --stat 3bbf2a15 -- spikes/netcode-proof-run/`
empty; HEAD 1ee935b8 is checkpoint-only). u8-security.md not read (independence).

## Plan (blocks, in order)
1. Read the plan's U8 brief, rulings R1-R61, fetch and row 0 rulings, his decisions (1a 2a 3b 4a, 5a). DONE.
2. Read README.md (his steps and times).
3. Read r1-run.ps1 outside :52-105 in chunks; data/commands.json, replay.json, d1.json as needed.
4. Own pass: what the run must prove; what makes results wrong; timing vs his windows; restart and failure paths;
   collect and compare. Findings written as found.
5. The brief's list, as questions.
6. tools/check-results.mjs, tools/gen-data.mjs, tests/ (what they prove, what they miss).
7. The added question (row 21 one-file-per-connection cost).
8. Summary, Not verified.

## Notes (as read)
