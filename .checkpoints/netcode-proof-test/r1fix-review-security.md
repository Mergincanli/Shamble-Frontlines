# R1-FIX set 1: security-auditor review (2026-12-11)

Diff: 632868c81afc99da62b2f6425d698229aa172301..4d2442b1d14e22240ef43429f48bb42a18dcf615 -- spikes/netcode-proof-run
and run-script-plan.md. Ruling: run-script-plan.md:5153-5607 (R81-R84). One review pass.

## Plan
1. Read the ruling (done), the r1-run.ps1 diff (Read-HostKeyLine, Get-HostKeyFingerprint, Invoke-Row2,
   Write-SshConfig, Invoke-PreflightPF15, replay stand-in), README diff.
2. Q1 trust-before-check; Q2 file reach (screen, summary.txt, SAMPLE, results archive); Q3 BOM decode;
   Q4 what PF15 sends; Q5 R82 regression; Q6 README words.
3. Evidence: ossh-run-transcript.txt, mutants-run.txt, r1fix-set1-report.md, his hand pastes.

## Notes (as I go)
