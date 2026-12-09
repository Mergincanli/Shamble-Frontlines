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
- Block 1-2 done (plan U8 brief, rulings, history 1a 2a 3b 4a / 5a, README read). Block 3 in progress: script read
  :1-1980 so far.
- Candidate (to verify against Invoke-RunMode): a restart re-runs rows 8-11 and 13 on LG, so (a) a restart after he
  deleted LG on "LG is free" stops at row 8 (x8) and collect never runs; (b) a restart during a counted LG block puts
  SSH sessions, sudo reads and a GitHub fetch on LG inside its measured window.
- Candidate: Request-StayAwake asks ES_CONTINUOUS|ES_SYSTEM_REQUIRED (0x80000001) only; on a Modern Standby laptop the
  display's idle-off may still suspend the process (from memory, not verified). A sleeping laptop misses 14a/16a and
  loses the counted run (no machine kept late).
- Candidate: row 17 keeps only lines starting `Packets:` / `Approximate round trip times`: a non-English Windows
  keeps none, silently (laptop-ping.txt with only its header line).
- Checked r1.sh at d17acc97: bites open RS rooms only (no LG); chain-status prints `%-12s %s` lines then `ls *.ended`;
  `chain` returns at once (setsid nohup ... &); deadline_ok uses `date -d "$(uptime -s)"` on RS (zone-consistent).
