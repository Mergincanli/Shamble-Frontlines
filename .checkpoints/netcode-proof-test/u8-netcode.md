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
- Script read whole (outside :52-105). Invoke-RunSteps (:2245-2301) runs rows 0-13 on every start, rows 8-11 and 13
  on LG included: candidate 1 confirmed in code.
- Checked: frozen rs.yaml:2 and lg.yaml:2 each hold one non-ASCII character, the section sign (UTF-8 C2 A7), in their
  comment line 2 (`plan.md §10.5`). npt-userdata prints the stored user data byte for byte (npt-userdata at d17acc97:
  `exec /usr/bin/cat /var/lib/cloud/instance/user-data.txt`). The script sets no [Console]::OutputEncoding (grep:
  no OutputEncoding, chcp or 65001 anywhere outside the generated block).
- Scratch demo (pwsh 7.7, scratchpad u8net, nothing in the repo): a native program printing C2 A7, decoded under
  [Console]::OutputEncoding 437 and 850, comes back as UTF-8 E2-94-AC-C2-BA (two characters), under 857 as
  E2-94-AC-C4-9F; under 65001 as C2-A7. The replay transcript carries the user data as a decoded string
  (`§` in data/replay.json), so no walk can see it.

## Findings

### NET-U8-1 (High): rows 6 and 9 stop on a correctly built RS and LG, on a laptop whose console is not UTF-8
- **Where:** r1-run.ps1:1072 (row 6's compare), :1181 (row 9's), with Invoke-Native :204-222 (no decoding set) and
  the top level :15-27 (no [Console]::OutputEncoding); the frozen cause rs.yaml:2 and lg.yaml:2 (`§`, UTF-8 C2 A7).
- **What goes wrong:** Windows PowerShell decodes a native program's stdout with [Console]::OutputEncoding, which on
  a default Windows is the OEM code page (437 in English, 850 Western Europe, 857 Turkish; 65001 only with the
  "Beta: Use Unicode UTF-8" option). npt-userdata prints the stored user data byte for byte, so line 2's `§` reaches
  the script as two OEM characters. Get-NormalizedSha256 then hashes different bytes from frozen rs.yaml's, row 6
  stops with "RS was not built from the pinned cloud config or code", and the day is lost on a VM that was built
  right. Row 9 would do the same for LG. Nothing before the run day can show it: preflight contacts no machine, PF8
  and PF9 pass ASCII only, and the replay's stand-in returns already-decoded strings (data/replay.json holds the line
  with `§`). The decoding rule itself is from memory (Microsoft documents [Console]::OutputEncoding as the
  encoding PowerShell uses to read native output; not fetched here), confirmed by mechanism under pwsh 7.7 in
  scratch: C2 A7 decoded as 437 or 850 becomes E2 94 AC C2 BA. How sure: high that the bytes differ on a default
  Windows; medium-high that 5.1 behaves as 7.7 does here.
- **Fix:** at the top level, right after N9's environment and before the first native call, set
  `[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)` (and put the old value back in a `finally`
  around the mode switch, since `-File` shares his window's console). Every remote output is UTF-8 from RS and LG;
  ssh-keygen, curl and node print ASCII; ping.exe and whoami.exe print OEM text, of which the script reads only ASCII
  (the SID; the ping lines, see NET-U8-4). Add one preflight check that proves it on his 5.1 on the preflight day:
  node.exe printing `§` (laptop arguments, so N30 does not apply) through Invoke-Native must come back as the one
  character U+00A7. A test: a stand-in for Invoke-Native that decodes C2 A7 under 437 must fail row 6 today and pass
  with the line set (the stand-in can call [System.Text.Encoding]::GetEncoding(437) under 7.7, as the demo did).
