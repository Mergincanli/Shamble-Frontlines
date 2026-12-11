# Advisor: R1-fix ruling draft (2026-12-11)
Task: rule on "## Ruling ask: R1's first attempt, row 2's key read and a live SSH check (2026-12-11)"
(run-script-plan.md:5003-5148). His words: history.md:9573-9600.

## Notes as I go
- Read: main's advisor.md; the ask; his words; r1-run.ps1 $Programs (:35-44), RunJson (:97), PreflightJson (:100),
  Write-SshConfig (:938-946), Invoke-Row2 (:964-1000), Invoke-Row8 (:1170-1177, accept-new precedent), PF8 (:2671),
  PF10 (:2713-2746), replay stand-in Invoke-Native (:2915-2950: ssh key = last two args), New-ReplayClone (:2871-2872
  reads replies['ssh-keyscan']), PF12-PF14 (:3082-3159), Get-PreflightNeeds/Invoke-PreflightSteps (:3176-3231).
- check-results.mjs:185-190: steps = order less PF14; every one must be "passed" in the SAMPLE's summary.txt; the
  PASS line prints `${steps[0]}-${steps.at(-1)} passed`.
- KEY FINDING (High): R83 (b)'s pass rule reads "Permission denied (publickey)", which ssh writes to stderr.
  Invoke-Native never redirects stderr (file rule, r1-run.ps1:7-8, :201-203; PF8 exists because 5.1 turns stderr into
  error records). So (b) as drafted cannot be read by the script. Fix: ssh's own -E <log file> (ssh writes its log
  lines, fatal included, to the file instead of stderr), read by the script; or drop (b).
- Row 2 and PF15 (a) keep stderr on his console (no -E): that is how he diagnosed today.
- NEW EVIDENCE (coordinator, 14:5x UTC): he ran the ask's exact config on his laptop (HostName github.com, Port 22,
  alias gh-test; written CRLF by Set-Content -Encoding ASCII), Windows ssh.exe 9.5p2, then ssh-keygen -lf on the fresh
  file. Three lines: "Warning: Permanently added 'github.com' (ED25519) to the list of known hosts." /
  "npt@github.com: Permission denied (publickey)." / "256 SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU github.com
  (ED25519)". So: every option accepted, curve25519-sha256 runs, the plain line is written, User npt is sent. Counts as
  the Windows proof of R81's method (open points 5, 6). Quote no path from his machine.
- gen-data: rulings are read by section(head) (startsWith, unique) and bullet(sec, "- **head") with indented
  continuation lines joined by spaces; exact words matched by regex. So: no `##` heading inside my ruling; fenced
  blocks un-indented, between bullets.
