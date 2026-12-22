# r1-run.ps1: R1's run script, for Windows PowerShell 5.1 on his laptop (run-script-plan.md, U1 and the rulings).
# He starts it as `powershell -NoProfile -ExecutionPolicy Bypass -File <path> preflight`, and later with `run`.
# U3's frame (the host checks, the one native-call wrapper, the one write helper, the embedded data, the journal, the
# marker-read loop, the decide walk and the mode switch), U4a's run rows 0 to 13 with their top-level catch, U4b's rows
# 14 to 25, the short path and C4's miss paths M1-M3; U5's preflight (PF1 to PF15: R83's PF15 runs just before PF14),
# its replay walk and the SAMPLE.
# Rules this file keeps (tests/ps51-rules.test.mjs, tests/ascii.test.mjs, tests/frame.test.mjs): 7-bit ASCII with LF
# line ends; every cmdlet module-qualified, no alias; one native-call wrapper (Invoke-Native), its stderr never redirected
# and its exit status read on the next line; no pipe between native programs; every file written by Write-RunFile
# (UTF-8 with no byte-order mark, LF line ends), never by Out-File or a redirection.
param(
  [Parameter(Mandatory = $true, Position = 0)]
  [ValidateSet('run', 'preflight', 'replay')]
  [string]$Mode
)
Microsoft.PowerShell.Core\Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# N3: Windows PowerShell 5.1 only; any 7.x is refused, in every mode, before any native program runs.
if ($PSVersionTable.PSEdition -ne 'Desktop' -or $PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) {
  throw 'This PowerShell is not Windows PowerShell 5.1. Start it from the plain ''Windows PowerShell'' window.'
}

# N9: one explicit environment for every child program, set before the first native call: PATH from fixed folders
# only (System32, System32\OpenSSH, Node's folder), and the four variables removed.
$RunPath = 'C:\Windows\System32;C:\Windows\System32\OpenSSH;C:\Program Files\nodejs'
$env:PATH = $RunPath
foreach ($name in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Microsoft.PowerShell.Management\Remove-Item -LiteralPath ('Env:\' + $name) -ErrorAction SilentlyContinue }

# The run's folders are found from the script's own path by Get-RunPaths, inside a mode: under the clone's .gate,
# never in the script's own folder.
$ScriptPath = $PSCommandPath
$Paths = $null

# The programs the script runs, each by one fixed full path; the one native-call wrapper runs only these.
$Programs = [ordered]@{
  'ssh' = 'C:\Windows\System32\OpenSSH\ssh.exe'
  'scp' = 'C:\Windows\System32\OpenSSH\scp.exe'
  'ssh-keygen' = 'C:\Windows\System32\OpenSSH\ssh-keygen.exe'
  'curl' = 'C:\Windows\System32\curl.exe'
  'node' = 'C:\Program Files\nodejs\node.exe'
  'whoami' = 'C:\Windows\System32\whoami.exe'
  'ping' = 'C:\Windows\System32\PING.EXE'
}

# What the screen showed, line by line (kept in memory only, for the walks), and the lines shown on his console only.
$Printed = [System.Collections.Generic.List[string]]::new()
$ConsoleOnly = [System.Collections.Generic.List[string]]::new()
# Preflight's own lines (U5), kept apart from run's: the replay walk replaces Write-RunLine, never these.
$PreflightPrinted = [System.Collections.Generic.List[string]]::new()

# ---- begin: written by tools/gen-data.mjs from data/commands.json (the RS and LG commands, and reads.embed); --check compares it; never edit it by hand ----
$Commands = [ordered]@{
  'run 3 #1' = 'cat /etc/npt/role'
  'run 3 #2' = 'grep btime /proc/stat; date +%s'
  'run 3 #3' = '. /etc/os-release; echo $VERSION_ID'
  'run 4 #1' = 'cat /var/lib/npt/bringup/steps.log'
  'run 6 #1' = 'set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0'
  'run 6 #2' = 'sudo -n /usr/local/sbin/npt-userdata head'
  'run 7 #1' = 'sudo -n /usr/local/sbin/npt-ctl peers <LG>'
  'run 8 #1' = 'true'
  'run 9 #1' = 'cat /var/lib/npt/bringup/steps.log'
  'run 9 #2' = 'cat /etc/npt/role'
  'run 9 #3' = 'id -nG'
  'run 9 #4' = 'sudo -n -l'
  'run 9 #5' = 'set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0'
  'run 9 #6' = 'sudo -n /usr/local/sbin/npt-userdata head'
  'run 9 #7' = '. /etc/os-release; echo $VERSION_ID'
  'run 10 #1' = 'cat .ssh/npt_lg.pub'
  'run 10 #2' = 'sudo -n /usr/local/sbin/npt-ctl loadkey <RS>'
  'run 10 #3' = 'grep -qxF ''<hostline>'' .ssh/known_hosts || echo ''<hostline>'' >> .ssh/known_hosts'
  'run 11 #1' = 'curl -6 -sS -o /dev/null -w ''%{http_code}'' --max-time 10 https://raw.githubusercontent.com'
  'run 12 #2' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh bringup < /dev/null > /var/lib/npt/results/run-bringup.out 2>&1 &'
  'run 13 #1' = 'grep btime /proc/stat'
  'run 13 #2' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh lg-boot <s>'
  'run 14 #2' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh probe < /dev/null > /var/lib/npt/results/run-trial.out 2>&1 &'
  'run 14s #1' = 'cd /var/lib/npt/results && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out && sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt'
  'run 15 #1' = 'mkdir /var/lib/npt/results/trial && find /var/lib/npt/results/r1/probe -mindepth 1 -maxdepth 1 ! -name attempts -exec mv -t /var/lib/npt/results/trial/ {} + && cp /var/lib/npt/results/run-trial.out /var/lib/npt/results/trial/'
  'run 15b #1' = 'cd /var/lib/npt/results && tar -czf trial.tar.gz trial && sha256sum trial.tar.gz trial/presence.txt trial/exit.txt'
  'run 16 #2' = '[ ! -e /var/lib/npt/results/r1/chain/server.chain.log ] && bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain server'
  'run 16 #3' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain-status'
  'run 18 #1' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain bites'
  'run 19 #1' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh collect < /dev/null > /var/lib/npt/results/run-collect.out 2>&1 &'
  'run 19 #2' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh collect < /dev/null > /var/lib/npt/results/run-collect-2.out 2>&1 &'
  'run 20 #1' = 'cd /var/lib/npt/results/r1 && sha256sum collect/* probe/presence.txt ds-selftest/ws_split.txt bringup/facts.txt; find s14 -type f -exec sha256sum {} +'
  'run 20m #1' = 'cd /var/lib/npt/results && tar -czf bringup.tar.gz --ignore-failed-read r1/bringup run-bringup.out && sha256sum bringup.tar.gz; sha256sum r1/bringup/facts.txt'
  'run 10r #1' = 'set -euo pipefail; n=0; if [ -e .ssh/known_hosts ]; then n=$(grep -cxF ''<hostline>'' .ssh/known_hosts) || [ $? -eq 1 ]; fi; echo known_hosts lines: $n; if [ $n -eq 0 ]; then a=none; elif [ $n -eq 1 ]; then a=once; else a=more; fi; echo read 10r: $a'
  'run 12r #1' = 'set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f ''r1[.]sh bringup'' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f ''r1[.]sh'' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-bringup.out r1/bringup/attempts r1/bringup/done r1/bringup/STOP r1/bringup/c5.txt r1/bringup/dist.txt r1/bringup/DIST-DIFFERS r1/bringup/alone.txt r1/bringup/TIMING-INVALID; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/bringup/attempts ]; then n=$(wc -l < r1/bringup/attempts); fi; echo attempts $n; if [ -e r1/bringup/dist.txt ]; then awk -v p=''dist.txt: '' ''NR == 1 {print p $0}'' r1/bringup/dist.txt; fi; if [ -e r1/bringup/alone.txt ]; then awk -v p=''alone.txt: '' ''NR == 1 {print p $0}'' r1/bringup/alone.txt; fi; if [ $p = live ]; then a=live; elif [ -e r1/bringup/done ] || [ -e r1/bringup/STOP ]; then a=ended; elif [ -e run-bringup.out ] || [ -e r1/bringup/attempts ]; then a=cut; else a=none; fi; echo read 12r: $a'
  'run 13r #1' = 'set -euo pipefail; cd /var/lib/npt/results; f=r1/bringup/lg-boot.txt; if [ -e $f ]; then echo $f present; awk -v p=''lg-boot.txt: '' ''{print p $0}'' $f; else echo $f absent; fi; if [ -e $f ] && [ $(wc -l < $f) -eq 1 ] && grep -qxE ''[0-9]{10}'' $f; then a=ended; elif [ -e $f ]; then a=cut; else a=none; fi; echo read 13r: $a'
  'run 14r #1' = 'set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f ''r1[.]sh probe'' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f ''r1[.]sh'' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-trial.out r1/probe/attempts r1/probe/exit.txt r1/probe/presence.txt r1/probe/INVALID-presence.txt /var/lib/npt/run/room-02.holder trial trial/exit.txt trial/presence.txt trial/run-trial.out trial.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/probe/attempts ]; then n=$(wc -l < r1/probe/attempts); fi; echo attempts $n; if [ -d r1/probe ]; then ls -Ap r1/probe | awk -v p=''probe: '' ''{print p $0}''; fi; if [ -e r1/probe/exit.txt ]; then awk -v p=''exit.txt: '' ''{print p $0}'' r1/probe/exit.txt; fi; if [ -e r1/probe/presence.txt ]; then awk -v p=''presence.txt: '' ''{print p $0}'' r1/probe/presence.txt; fi; if [ -e trial/exit.txt ]; then awk -v p=''trial exit.txt: '' ''{print p $0}'' trial/exit.txt; fi; if [ -e trial/presence.txt ]; then awk -v p=''trial presence.txt: '' ''{print p $0}'' trial/presence.txt; fi; if [ -d trial ]; then a=move-cut; if [ -e trial/run-trial.out ]; then a=moved; fi; elif [ $p = live ]; then a=live; elif [ -e /var/lib/npt/run/room-02.holder ]; then a=cut; elif [ -e r1/probe/presence.txt ]; then a=ended; elif [ -e run-trial.out ] || [ -e r1/probe/attempts ]; then a=cut; else a=none; fi; echo read 14r: $a'
  'run 16r #1' = 'set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f ''r1[.]sh chain(-run)? server'' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f ''r1[.]sh'' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/server.chain.log r1/chain/server.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/server.ended ]; then a=ended; elif [ -e r1/chain/server.chain.log ]; then a=cut; else a=none; fi; echo read 16r: $a'
  'run 18r #1' = 'set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f ''r1[.]sh chain(-run)? bites'' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f ''r1[.]sh'' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/bites.chain.log r1/chain/bites.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/bites.ended ]; then a=ended; elif [ -e r1/chain/bites.chain.log ]; then a=cut; else a=none; fi; echo read 18r: $a'
  'run 19r #1' = 'set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f ''r1[.]sh collect'' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f ''r1[.]sh'' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-collect.out run-collect-2.out r1/collect r1/collect/judge.txt r1/collect/tarball.sha256 r1.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ -e r1/collect/tarball.sha256 ]; then awk -v p=''tarball.sha256: '' ''{print p $0}'' r1/collect/tarball.sha256; fi; if [ $p = live ]; then a=live; elif [ -e r1/collect/tarball.sha256 ] && [ $(wc -l < r1/collect/tarball.sha256) -eq 1 ] && grep -qxE ''[0-9a-f]{64}  /var/lib/npt/results/r1[.]tar[.]gz'' r1/collect/tarball.sha256; then a=ended; elif [ -e run-collect.out ] || [ -e r1/collect ]; then a=cut; else a=none; fi; echo read 19r: $a'
}
$ReadsJson = @'
{"decide":[{"read":"10r","step":"row 10","answer":"once","context":"A","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":false,"action":"(10r is read only after row 10 #3, which every start sends: row 10 is re-runnable)"},{"read":"10r","step":"row 10","answer":"none","context":"A","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":false,"action":"(10r is read only after row 10 #3, which every start sends: row 10 is re-runnable)"},{"read":"10r","step":"row 10","answer":"more","context":"A","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":false,"action":"(10r is read only after row 10 #3, which every start sends: row 10 is re-runnable)"},{"read":"10r","step":"row 10","answer":"once","context":"B","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":true,"action":"pass","texts":[],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"none","context":"B","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"more","context":"B","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"once","context":"C","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","copied_from":"B","applies":true,"action":"pass","texts":[],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"none","context":"C","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","copied_from":"B","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"more","context":"C","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","copied_from":"B","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"none","context":"A","any_block":"none","table_row":"12r (row 12 #2) | none","applies":true,"action":"send row 12 #2","texts":[],"sends":["run 12 #2"],"never_again":false},{"read":"12r","step":"row 12","answer":"none","context":"A","any_block":"live","table_row":"12r (row 12 #2) | none","applies":true,"action":"wait at most 5 min, then stop `x12-busy`","texts":["x12-busy"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"none","context":"B","any_block":"any","table_row":"12r (row 12 #2) | none","applies":true,"action":"stop `x12-cnr`; never again","texts":["x12-cnr"],"sends":[],"never_again":true},{"read":"12r","step":"row 12","answer":"none","context":"C","any_block":"any","table_row":"12r (row 12 #2) | none","applies":true,"action":"stop `x12-cnr`; never again","texts":["x12-cnr"],"sends":[],"never_again":true},{"read":"12r","step":"row 12","answer":"live","context":"A","any_block":"any","table_row":"12r | live","applies":true,"action":"poll inside 10 min; at the limit stop `x12-limit`","texts":["x12-limit"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"live","context":"B","any_block":"any","table_row":"12r | live","copied_from":"A","applies":true,"action":"poll inside 10 min; at the limit stop `x12-limit`","texts":["x12-limit"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"live","context":"C","any_block":"any","table_row":"12r | live","copied_from":"A","applies":true,"action":"poll inside 10 min; at the limit stop `x12-limit`","texts":["x12-limit"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"ended","context":"A","any_block":"any","table_row":"12r | ended","applies":true,"action":"row 12's pass rule on its data lines: pass \u2192 row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text","texts":[],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"ended","context":"B","any_block":"any","table_row":"12r | ended","copied_from":"A","applies":true,"action":"row 12's pass rule on its data lines: pass \u2192 row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text","texts":[],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"ended","context":"C","any_block":"any","table_row":"12r | ended","copied_from":"A","applies":true,"action":"row 12's pass rule on its data lines: pass \u2192 row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text","texts":[],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"cut","context":"A","any_block":"any","table_row":"12r | cut","applies":true,"action":"stop `x12-cut`","texts":["x12-cut"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"cut","context":"B","any_block":"any","table_row":"12r | cut","applies":true,"action":"stop `x12-other`","texts":["x12-other"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"cut","context":"C","any_block":"any","table_row":"12r | cut","applies":true,"action":"stop `x12-cut`","texts":["x12-cut"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"none","context":"A","any_block":"any","table_row":"13r (row 13 #2) | none","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"none","context":"B","any_block":"any","table_row":"13r (row 13 #2) | none","applies":true,"action":"stop `x13`","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"none","context":"C","any_block":"any","table_row":"13r (row 13 #2) | none","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"ended","context":"A","any_block":"any","table_row":"13r | ended","applies":true,"action":"the `lg-boot.txt:` line equals this start's `<s>`: pass; else send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"ended","context":"B","any_block":"any","table_row":"13r | ended","applies":true,"action":"equals `<s>`: pass; else stop `x13`","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"ended","context":"C","any_block":"any","table_row":"13r | ended","copied_from":"A","applies":true,"action":"the `lg-boot.txt:` line equals this start's `<s>`: pass; else send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"cut","context":"A","any_block":"any","table_row":"13r | cut","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"cut","context":"B","any_block":"any","table_row":"13r | cut","applies":true,"action":"stop `x13`","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"cut","context":"C","any_block":"any","table_row":"13r | cut","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"14r","step":"row 14","answer":"none","context":"A","any_block":"none","table_row":"14r (row 14 #2) | none","applies":true,"action":"row 14a, then send row 14 #2","texts":[],"sends":["run 14 #2"],"never_again":false},{"read":"14r","step":"row 14","answer":"none","context":"A","any_block":"live","table_row":"14r (row 14 #2) | none","applies":true,"action":"wait at most 5 min, then stop `x14-busy`","texts":["x14-busy"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"none","context":"B","any_block":"any","table_row":"14r (row 14 #2) | none","applies":true,"action":"stop `x14-cnr`; never again","texts":["x14-cnr"],"sends":[],"never_again":true},{"read":"14r","step":"row 14","answer":"none","context":"C","any_block":"any","table_row":"14r (row 14 #2) | none","applies":true,"action":"stop `x14-cnr`; never again","texts":["x14-cnr"],"sends":[],"never_again":true},{"read":"14r","step":"row 14","answer":"live","context":"A","any_block":"any","table_row":"14r (row 14) | live","applies":true,"action":"poll inside 25 min, then 14s's 5 more; then stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"live","context":"B","any_block":"any","table_row":"14r (row 14) | live","copied_from":"A","applies":true,"action":"poll inside 25 min, then 14s's 5 more; then stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"live","context":"C","any_block":"any","table_row":"14r (row 14) | live","copied_from":"A","applies":true,"action":"poll inside 25 min, then 14s's 5 more; then stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"ended","context":"A","any_block":"any","table_row":"14r (row 14) | ended","applies":true,"action":"C5's three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`","texts":["x14-p1","x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"ended","context":"B","any_block":"any","table_row":"14r (row 14) | ended","copied_from":"A","applies":true,"action":"C5's three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`","texts":["x14-p1","x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"ended","context":"C","any_block":"any","table_row":"14r (row 14) | ended","copied_from":"A","applies":true,"action":"C5's three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`","texts":["x14-p1","x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"cut","context":"A","any_block":"any","table_row":"14r (row 14) | cut","applies":true,"action":"stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"cut","context":"B","any_block":"any","table_row":"14r (row 14) | cut","applies":true,"action":"stop `x14-other`","texts":["x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"cut","context":"C","any_block":"any","table_row":"14r (row 14) | cut","applies":true,"action":"stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 14) | moved","applies":true,"action":"rows 14 and 15 done: row 15b, then 16a","texts":[],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 14) | moved","applies":false,"action":"(cannot follow row 14's send)"},{"read":"14r","step":"row 14","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 14) | moved","copied_from":"A","applies":true,"action":"rows 14 and 15 done: row 15b, then 16a","texts":[],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"move-cut","context":"A","any_block":"any","table_row":"14r (row 14) | move-cut","applies":true,"action":"stop `x14-movecut`","texts":["x14-movecut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"move-cut","context":"B","any_block":"any","table_row":"14r (row 14) | move-cut","applies":false,"action":"(cannot follow row 14's send)"},{"read":"14r","step":"row 14","answer":"move-cut","context":"C","any_block":"any","table_row":"14r (row 14) | move-cut","applies":true,"action":"stop `x14-movecut`","texts":["x14-movecut"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 15) | moved","applies":false,"action":"(read as row 14's lines)"},{"read":"14r","step":"row 15","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 15) | moved","applies":true,"action":"R10's pass rule: pass \u2192 row 15b; else stop `x15`","texts":["x15"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 15) | moved","applies":false,"action":"(read as row 14's lines)"},{"read":"14r","step":"row 15","answer":"ended","context":"A","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15","answer":"move-cut","context":"A","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15","answer":"ended","context":"B","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":true,"action":"stop `x15`","texts":["x15"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"move-cut","context":"B","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":true,"action":"stop `x15`","texts":["x15"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"ended","context":"C","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15","answer":"move-cut","context":"C","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15b","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 15b) | moved","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15b","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 15b) | moved","applies":true,"action":"15b's three lines came back and `trial.tar.gz present`: row 16a; else stop `x15b`","texts":["x15b"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 15b) | moved","applies":true,"action":"row 15b is re-runnable: send it again, once","texts":[],"sends":["run 15b #1"],"never_again":false},{"read":"14r","step":"row 19a","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 19a) | moved","applies":true,"action":"R9's rule: pass \u2192 row 19 #1; else stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 19a) | moved","applies":false,"action":"(19a sends nothing)"},{"read":"14r","step":"row 19a","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 19a) | moved","copied_from":"A","applies":true,"action":"R9's rule: pass \u2192 row 19 #1; else stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"move-cut","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"live","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"cut","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"ended","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"none","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"move-cut","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"live","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"cut","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"ended","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"none","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"move-cut","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"live","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"cut","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"ended","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"none","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"none","context":"A","any_block":"none","table_row":"16r (row 16 #2) | none","applies":true,"action":"row 16a, then send row 16 #2","texts":[],"sends":["run 16 #2"],"never_again":false},{"read":"16r","step":"row 16","answer":"none","context":"A","any_block":"live","table_row":"16r (row 16 #2) | none","applies":true,"action":"wait at most 5 min, then stop `x16-busy`","texts":["x16-busy"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"none","context":"B","any_block":"any","table_row":"16r (row 16 #2) | none","applies":true,"action":"the call exited non-zero: stop `x16-call`, short path. Exit 0, then none: stop `x16-cnr`; never again","texts":["x16-call","x16-cnr"],"sends":[],"never_again":true},{"read":"16r","step":"row 16","answer":"none","context":"C","any_block":"any","table_row":"16r (row 16 #2) | none","applies":true,"action":"stop `x16-cnr`; never again","texts":["x16-cnr"],"sends":[],"never_again":true},{"read":"16r","step":"row 16","answer":"live","context":"A","any_block":"any","table_row":"16r | live","applies":true,"action":"poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit`","texts":["x16-limit"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"live","context":"B","any_block":"any","table_row":"16r | live","copied_from":"A","applies":true,"action":"poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit`","texts":["x16-limit"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"live","context":"C","any_block":"any","table_row":"16r | live","copied_from":"A","applies":true,"action":"poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit`","texts":["x16-limit"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"ended","context":"A","any_block":"any","table_row":"16r | ended","applies":true,"action":"row 17, then 18a","texts":[],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"ended","context":"B","any_block":"any","table_row":"16r | ended","copied_from":"A","applies":true,"action":"row 17, then 18a","texts":[],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"ended","context":"C","any_block":"any","table_row":"16r | ended","copied_from":"A","applies":true,"action":"row 17, then 18a","texts":[],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"cut","context":"A","any_block":"any","table_row":"16r | cut","applies":true,"action":"`x16-cut` (R20), no bites, rows 19a-24","texts":["x16-cut"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"cut","context":"B","any_block":"any","table_row":"16r | cut","copied_from":"A","applies":true,"action":"`x16-cut` (R20), no bites, rows 19a-24","texts":["x16-cut"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"cut","context":"C","any_block":"any","table_row":"16r | cut","copied_from":"A","applies":true,"action":"`x16-cut` (R20), no bites, rows 19a-24","texts":["x16-cut"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"none","context":"A","any_block":"none","table_row":"18r (row 18 #1) | none","applies":true,"action":"row 18a, then send row 18 #1","texts":[],"sends":["run 18 #1"],"never_again":false},{"read":"18r","step":"row 18","answer":"none","context":"A","any_block":"live","table_row":"18r (row 18 #1) | none","applies":true,"action":"wait at most 5 min, then stop `x18-busy`","texts":["x18-busy"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"none","context":"B","any_block":"any","table_row":"18r (row 18 #1) | none","applies":true,"action":"the call exited non-zero: `x18-call`, rows 19a-24. Exit 0, then none: `x18-cnr`, rows 19a-24; never again","texts":["x18-call","x18-cnr"],"sends":[],"never_again":true},{"read":"18r","step":"row 18","answer":"none","context":"C","any_block":"any","table_row":"18r (row 18 #1) | none","applies":true,"action":"`x18-cnr`, rows 19a-24; never again","texts":["x18-cnr"],"sends":[],"never_again":true},{"read":"18r","step":"row 18","answer":"live","context":"A","any_block":"any","table_row":"18r | live","applies":true,"action":"poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`","texts":["x18-limit"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"live","context":"B","any_block":"any","table_row":"18r | live","copied_from":"A","applies":true,"action":"poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`","texts":["x18-limit"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"live","context":"C","any_block":"any","table_row":"18r | live","copied_from":"A","applies":true,"action":"poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`","texts":["x18-limit"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"ended","context":"A","any_block":"any","table_row":"18r | ended","applies":true,"action":"row 19a","texts":[],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"ended","context":"B","any_block":"any","table_row":"18r | ended","copied_from":"A","applies":true,"action":"row 19a","texts":[],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"ended","context":"C","any_block":"any","table_row":"18r | ended","copied_from":"A","applies":true,"action":"row 19a","texts":[],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"cut","context":"A","any_block":"any","table_row":"18r | cut","applies":true,"action":"`x18-cut`, rows 19a-24","texts":["x18-cut"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"cut","context":"B","any_block":"any","table_row":"18r | cut","copied_from":"A","applies":true,"action":"`x18-cut`, rows 19a-24","texts":["x18-cut"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"cut","context":"C","any_block":"any","table_row":"18r | cut","copied_from":"A","applies":true,"action":"`x18-cut`, rows 19a-24","texts":["x18-cut"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"none","context":"A","any_block":"none","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"send row 19 #1","texts":[],"sends":["run 19 #1"],"never_again":false},{"read":"19r","step":"row 19","answer":"none","context":"A","any_block":"live","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"wait at most 5 min, then stop `x19-busy`","texts":["x19-busy"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"none","context":"B","any_block":"any","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"stop `x19-cnr`; never again","texts":["x19-cnr"],"sends":[],"never_again":true},{"read":"19r","step":"row 19","answer":"none","context":"C","any_block":"any","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"stop `x19-cnr`; never again","texts":["x19-cnr"],"sends":[],"never_again":true},{"read":"19r","step":"row 19","answer":"live","context":"A","any_block":"any","table_row":"19r | live","applies":true,"action":"poll until D - 0:03; at the limit stop `x19`","texts":["x19"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"live","context":"B","any_block":"any","table_row":"19r | live","copied_from":"A","applies":true,"action":"poll until D - 0:03; at the limit stop `x19`","texts":["x19"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"live","context":"C","any_block":"any","table_row":"19r | live","copied_from":"A","applies":true,"action":"poll until D - 0:03; at the limit stop `x19`","texts":["x19"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"ended","context":"A","any_block":"any","table_row":"19r | ended","applies":true,"action":"row 20","texts":[],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"ended","context":"B","any_block":"any","table_row":"19r | ended","copied_from":"A","applies":true,"action":"row 20","texts":[],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"ended","context":"C","any_block":"any","table_row":"19r | ended","copied_from":"A","applies":true,"action":"row 20","texts":[],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"cut","context":"A","any_block":"any","table_row":"19r | cut","applies":true,"action":"`run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19`","texts":["x19"],"sends":["run 19 #2"],"never_again":false},{"read":"19r","step":"row 19","answer":"cut","context":"B","any_block":"any","table_row":"19r | cut","copied_from":"A","applies":true,"action":"`run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19`","texts":["x19"],"sends":["run 19 #2"],"never_again":false},{"read":"19r","step":"row 19","answer":"cut","context":"C","any_block":"any","table_row":"19r | cut","copied_from":"A","applies":true,"action":"`run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19`","texts":["x19"],"sends":["run 19 #2"],"never_again":false},{"read":"10r","step":"row 10","answer":"could-not-read","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"10r","step":"row 10","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x10`","by":"R23: could-not-read","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x10`","by":"R23: could-not-read","texts":["x10"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x12-cnr`","by":"R23: could-not-read","texts":["x12-cnr"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x12-cnr`","by":"R23: could-not-read","texts":["x12-cnr"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x12-cnr`","by":"R23: could-not-read","texts":["x12-cnr"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x13`","by":"R23: could-not-read","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x13`","by":"R23: could-not-read","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x13`","by":"R23: could-not-read","texts":["x13"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"live","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"cut","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"none","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"could-not-read","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 15","answer":"live","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"cut","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"none","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"live","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"cut","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"none","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"could-not-read","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 15b","answer":"move-cut","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"live","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"cut","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"ended","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"none","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"could-not-read","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 15b","answer":"move-cut","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"live","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"cut","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"ended","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"none","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"move-cut","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"live","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"cut","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"ended","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"none","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19a-cnr`","by":"R23: could-not-read; X14-19A","texts":["x19a-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"could-not-read","context":"B","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 19a","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19a-cnr`","by":"R23: could-not-read; X14-19A","texts":["x19a-cnr"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x16-cnr`","by":"R23: could-not-read","texts":["x16-cnr"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x16-cnr`","by":"R23: could-not-read","texts":["x16-cnr"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x16-cnr`","by":"R23: could-not-read","texts":["x16-cnr"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then `x18-cnr`, rows 19a-24; no stop (R36)","by":"R23: could-not-read; R36","texts":["x18-cnr"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then `x18-cnr`, rows 19a-24; no stop (R36)","by":"R23: could-not-read; R36","texts":["x18-cnr"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then `x18-cnr`, rows 19a-24; no stop (R36)","by":"R23: could-not-read; R36","texts":["x18-cnr"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19-cnr`","by":"R23: could-not-read","texts":["x19-cnr"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19-cnr`","by":"R23: could-not-read","texts":["x19-cnr"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19-cnr`","by":"R23: could-not-read","texts":["x19-cnr"],"sends":[],"never_again":false}],"texts":{"x10":{"text":"RS's key could not be set on LG. Delete LG, then RS."},"x12-busy":{"text":"Another r1.sh step is still running on RS, so bring-up was not started. Delete LG, then RS."},"x12-cnr":{"text":"RS's bring-up state could not be read. Delete LG, then RS."},"x12-limit":{"text":"Bring-up was still running on RS after 10 minutes, so the run did not go on. Delete LG, then RS.","new":true},"x12-cut":{"text":"Bring-up was started on RS and ended without its end marker, so it is not started again. Delete LG, then RS."},"x12-other":{"text":"Bring-up failed; its output is kept on your laptop. Delete LG, then RS."},"x13":{"text":"LG's boot time could not be recorded. Delete LG, then RS."},"x14-busy":{"text":"Another r1.sh step is still running on RS, so the trial was not started. Delete LG, then RS."},"x14-cnr":{"text":"RS's trial state could not be read; the counted run did not start. Delete LG, then RS."},"x14-cut":{"text":"The trial was started on RS and ended without its end marker; the counted run did not start. Delete LG, then RS."},"x14-movecut":{"text":"The trial's files were only partly moved aside; the counted run did not start. Delete LG, then RS."},"x14-p1":{"text":"The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted run did not start, and nothing in the probe changes before your answer. Delete LG, then RS."},"x14-other":{"text":"The trial probe failed; the counted run did not start. Delete LG, then RS."},"x15":{"text":"The trial's files could not be moved aside; the counted run did not start. Delete LG, then RS."},"x15b":{"text":"The trial's files could not be packed; the counted run did not start. Delete LG, then RS."},"x16-busy":{"text":"Another r1.sh step is still running on RS, so the server chain was not started. Delete LG, then RS, by your README times."},"x16-call":{"text":"The server chain could not be started. Delete LG, then RS, by your README times."},"x16-cnr":{"text":"RS's server chain state could not be read. Delete LG, then RS, by your README times."},"x16-limit":{"text":"The server chain was still running on RS when collect had to start, so nothing was collected. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","new":true},"x16-cut":{"text":"The server chain stopped on RS without its end marker; no bites were run, and the rest is collected.","ruling":"R20"},"x18-busy":{"text":"Another r1.sh step is still running on RS, so the bites chain was not started. Delete LG, then RS, by your README times."},"x18-call":{"text":"The bites could not be started; the rest is collected."},"x18-cnr":{"text":"RS's bites state could not be read; the rest is collected."},"x18-limit":{"text":"The bites chain was still running on RS when collect had to start, so nothing was collected. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","new":true},"x18-cut":{"text":"The bites chain stopped on RS without its end marker; the rest is collected."},"x19-busy":{"text":"Another r1.sh step is still running on RS, so collect was not started. Delete LG, then RS, by your README times."},"x19-cnr":{"text":"RS's collect state could not be read. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."},"x19":{"text":"Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."},"x19a":{"text":"Trial files are still in the judged folder, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."},"x19a-cnr":{"text":"RS's trial state could not be read before collect, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","new":true,"ruling":"X14-19A"}},"limits":{"live":{"12r":"10 min","14r":"25 + 5 min","16r":"until D - 0:20","18r":"15 min or D - 0:20","19r":"until D - 0:03"},"could_not_read":"5 min where \"the script's own\"","retry":"every 30 s","counted_from":{"A":{"reads":["12r","14r","18r"],"from":"this start's first read of that step","also":"18r's D - 0:20 cap still applies. After the wait, the row's fit gate (14a, 16a or 18a) is checked again before the next send, as R12 says, so a long wait cannot push the counted chain past D."},"B":"this start's send","C":"the journal's send time"},"source":["12r 10 min; 14r 25 + 5 min; 16r until D - 0:20; 18r 15 min or D - 0:20; 19r until D - 0:03; could-not-read 5 min where \"the script's own\".","Limits count from this start's send in B, and from the journal's send time in C.","in context A, the 12r, 14r and 18r `live` limits count from this start's first read of that step. 18r's D - 0:20 cap still applies. After the wait, the row's fit gate (14a, 16a or 18a) is checked again before the next send, as R12 says, so a long wait cannot push the counted chain past D."]}}
'@
$RunJson = @'
{"rows":{"0":[{"label":"","text":"The laptop is not as your preflight left it: <the check>. No machine was touched by the script.","placeholders":["<the check>"]}],"1":[{"label":"","text":"rs.nt does not point at npt-rs's kept address. Delete LG, then RS.","placeholders":[]}],"2":[{"label":"","text":"RS's host key did not match its console, or showed no key in 15 minutes. Nothing was trusted. Delete LG, then RS.","placeholders":[]}],"3":[{"label":"","text":"The machine at npt-rs's address is not RS. Delete LG, then RS.","placeholders":[]}],"4":[{"label":"","text":"RS's build failed, or was not done 45 minutes after RS started. Its last lines are in the results file. Delete LG, then RS, then send the results file.","placeholders":[]}],"5":[{"label":"","text":"RS's host key was confirmed more than 15 minutes after RS started. Delete LG, then RS.","placeholders":[]}],"6":[{"label":"","text":"RS was not built from the pinned cloud config or code. Its full output is in the results file. Delete LG, then RS, then send the results file.","placeholders":[]}],"7":[{"label":"","text":"RS's SSH or firewall settings are not as built. The full output is in the results file. Delete LG, then RS, then send the results file.","placeholders":[]}],"8":[{"label":"","text":"LG cannot be reached through RS. Delete LG, then RS.","placeholders":[]}],"9":[{"label":"","text":"LG's build failed, or was not done 45 minutes after RS started. Delete LG, then RS, then send the results file.","placeholders":[]},{"label":"","text":"LG is not the machine the plan built; its full output is in the results file. Delete LG, then RS, then send the results file.","placeholders":[]}],"10":[{"label":"","text":"RS's key could not be set on LG. Delete LG, then RS.","placeholders":[]}],"12":[{"label":"C5","text":"A firewall is not in force. No room was opened. Delete LG, then RS.","placeholders":[]},{"label":"DIFFERS","text":"RS built a page that differs from the reviewed one. Delete LG, then RS.","placeholders":[]},{"label":"`alone` 0","text":"The game tick's CPU on RS is not free (alone 0). Delete LG, then RS.","placeholders":[]},{"label":"Other","text":"Bring-up failed; its output is kept on your laptop. Delete LG, then RS.","placeholders":[]}],"13":[{"label":"","text":"LG's boot time could not be recorded. Delete LG, then RS.","placeholders":[]}],"14":[{"label":"P1 trip","text":"The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted run did not start, and nothing in the probe changes before your answer. Delete LG, then RS.","placeholders":[]},{"label":"Every other failure, an unread rise or a missing `report P1` line included","text":"The trial probe failed; the counted run did not start. Delete LG, then RS.","placeholders":[]}],"15":[{"label":"","text":"The trial's files could not be moved aside; the counted run did not start. Delete LG, then RS.","placeholders":[]}],"16":[{"label":": r1.sh:914-922)","text":"The server chain could not be started. Delete LG, then RS, by your README times.","placeholders":[]}],"18":[{"label":"Not a stop `[rev 3]`: a `stopped` bites block is a summary line. The one stop is the `chain` call refusing (r1.sh:914-922)","text":"The bites could not be started; the rest is collected.","placeholders":[]}],"19":[{"label":"","text":"Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","placeholders":[]}],"20":[{"label":"","text":"RS's checksums could not be read for 5 minutes, so the results could not be checked or copied. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","placeholders":[],"id":"x20-cnr"}],"21":[{"label":"","text":"A copied file does not match RS's checksum. No results file was made. Delete LG, then RS, by your README times.","placeholders":[]}],"22":[{"label":"","text":"A server address or a secret was found in S14's files. No results file was made. Delete LG, then RS, by your README times.","placeholders":[]}],"23":[{"label":"","text":"A finding in the results (an address, a token or a key). No results file was made. Delete LG, then RS, by your README times.","placeholders":[]}],"24":[{"label":"","text":"The results file could not be made. Delete LG, then RS, by your README times.","placeholders":[]}],"25":[{"label":"","text":"Done. Delete LG, then RS, by your README times; the key in Hetzner and its two files; your address out of the two rules (fw-rs TCP 22, fw-lg ICMP); then send the results file.","placeholders":[]}],"1a":[{"label":"","text":"LG's kept address is not the one in vms.txt. Delete LG, then RS.","placeholders":[]}],"15b":[{"label":"","text":"The trial's files could not be packed; the counted run did not start. Delete LG, then RS.","placeholders":[]}],"19a":[{"label":"","text":"Trial files are still in the judged folder, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","placeholders":[]}]},"script_texts":{"x-unexpected":{"text":"The run script stopped on an error it does not handle; nothing more is sent. Delete LG, then RS, by your README times. Send no file from the run folder; type the last step this screen names into the chat.","new":true,"ruling":"x-unexpected"},"x3-reboot":{"text":"RS has restarted since your first start, so its delete-by can no longer be read from it. Delete LG, then RS, by your README times.","new":true,"ruling":"R25"},"x3-image":{"text":"RS does not run Ubuntu 24.04 (README step 9). Delete LG, then RS.","new":true,"ruling":"R85"},"x3-login":{"text":"This laptop could not log in to RS. If the line just above says 'Permission denied (publickey)', RS was not created with the key npt-r1: delete LG, then RS. If it says anything else, check the laptop's internet and start the run again with README step 10's command.","new":true,"ruling":"R91"},"x3-clock-fast":{"text":"This laptop's clock is <m> minutes fast against the test server's. Nothing was changed on the machines, and they stay. Set the clock (Settings, Time and language, Date and time, Sync now). If you wrote your two Create times from this clock, take <m> minutes off them. Then start run again.","new":true,"ruling":"R33","placeholders":["<m>"],"when":"F above 0"},"x3-clock-slow":{"text":"This laptop's clock is <m> minutes slow against the test server's. Nothing was changed on the machines, and they stay. Set the clock (Settings, Time and language, Date and time, Sync now). If you wrote your two Create times from this clock, add <m> minutes to them. Then start run again.","new":true,"ruling":"R33","placeholders":["<m>"],"when":"F below 0"}},"ruleset":["table inet npt {","set metrics_src {","type ipv4_addr","elements = { <LG> }","}","set quic_off {","type inet_service","flags interval,timeout","}","set acme_v4 {","type ipv4_addr","flags timeout","}","chain input {","type filter hook input priority filter; policy drop;","ct state invalid drop","ct state established,related accept","iifname \"lo\" accept","icmpv6 type { nd-neighbor-advert, nd-neighbor-solicit, nd-router-advert, packet-too-big } accept","udp sport 67 udp dport 68 accept","tcp dport 22 accept","udp dport @quic_off ip saddr != @metrics_src drop","meta nfproto ipv6 udp dport @quic_off drop","udp dport 30001-30032 accept","tcp dport 31000-31032 accept","tcp dport 9100 ip saddr @metrics_src accept","}","chain forward {","type filter hook forward priority filter; policy drop;","}","chain output {","type filter hook output priority filter; policy accept;","meta skuid { 2001, 2002 } ip daddr 169.254.169.254 drop","meta skuid { 2001, 2002 } ip6 daddr fe80::a9fe:a9fe drop","meta skuid 2001 ip daddr 127.0.0.53 drop","meta skuid 2001 th dport 53 drop","ct state established,related accept","oifname \"lo\" accept","meta skuid 2002 tcp dport 443 ip daddr @acme_v4 accept","meta skuid { 2001, 2002 } ct state new drop","}","}"],"lines":{"2":"That does not match. Look at RS's console again, not at this window: take the line that ends in (ED25519) and type the last 8 characters of its long code, capital and small letters as shown. Three tries in all.","3":"RS answers. You can go now; be back by the times of README step 12.","16":"A server block stopped; see the summary","17b":"LG is free","1a":"Type y for yes or n for no."},"chain":{"server":["headers","probe","calibrate","starts","ds-selftest","s14"],"lg":["headers","probe","calibrate","ds-selftest"]},"results":{"from_rs":["collect/","probe/presence.txt","ds-selftest/ws_split.txt","bringup/facts.txt","s14/"],"laptop_made":["s14-redact.txt","summary.txt","the laptop ping lines","SHA256SUMS","RAW-SHA256SUMS","RS-LINES"],"trial_sent":["TRIAL-presence.txt","TRIAL-exit.txt"],"raw_never_sent":["r1.tar.gz","trial.tar.gz"],"rs_lines":{"file":"RS-LINES","names":["trial.tar.gz","bringup.tar.gz"],"form":"^[0-9a-f]{64}  (?:trial\\.tar\\.gz|bringup\\.tar\\.gz)$","not_compared":"not compared: no RS line","ruling":"R55"}},"short_path":{"added":["x16-limit","x18-limit","x19","x19a"],"not_added":["x18-cnr","x19-cnr","x19a-cnr"],"followed_as_built":["x16-cnr"],"ruling":"R41 and \"Ruling: hand-back 3 set 1's two readings\""},"copies":{"retry_s":30,"budget_min":5,"from":"the first failed copy since the last copy that succeeded","ends_by":"D","ruling":"R49, R74"},"names":{"fixed":["probe/presence.txt","ds-selftest/ws_split.txt","bringup/facts.txt"],"pattern":"^(collect|s14)/[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*$","parts":[".",".."],"devices":["CON","PRN","AUX","NUL","COM1","COM2","COM3","COM4","COM5","COM6","COM7","COM8","COM9","LPT1","LPT2","LPT3","LPT4","LPT5","LPT6","LPT7","LPT8","LPT9"],"ipv4":"[0-9]{1,3}([.][0-9]{1,3}){3}","summary":"row 21: RS's line <n> named a file outside the expected form; not copied","ruling":"R72, R80"},"lg_skip":{"kind":"sent","key":"run 16 #2","rows":["8","9","10","11","13"],"line":"Rows 8 to 11 and 13 skipped: an earlier start already started the server chain, so the laptop does not need LG again.","ruling":"R75"},"journal_done":{"17":"run 17 #1","17b":"run 17b","ruling":"R75"},"ping":{"stat":" = [0-9]+","min":2,"ipv4":"[0-9]{1,3}([.][0-9]{1,3}){3}","ascii":"?","none":"laptop ping: no statistics lines","ruling":"R77"},"userdata":{"commands":["run 6 #1","run 9 #5"],"heading":"--- not valid base64 or UTF-8","ruling":"R62, R63, R64"},"early":{"rows":["4","6","7","9"],"results_line":"Your results file: <path> (SHA-256 <hex>).","always":["summary.txt","RAW-SHA256SUMS","RS-LINES","SHA256SUMS"],"saved":{"4":"rs-steps.log","6":"rs-userdata.txt","7":"rs-peers.txt","9":"lg-checks.txt"},"saved_when":{"9":"row 9's second case"},"ruling":"R66 and Q2 (a)"},"values":{"<RS>":{"pattern":"^(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$","refuses":[{"join":"any","terms":[{"octet":"a","cmp":"==","n":0},{"octet":"a","cmp":"==","n":10},{"octet":"a","cmp":"==","n":127},{"octet":"a","cmp":">=","n":224}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":100},{"octet":"b","cmp":">=","n":64},{"octet":"b","cmp":"<=","n":127}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":169},{"octet":"b","cmp":"==","n":254}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":172},{"octet":"b","cmp":">=","n":16},{"octet":"b","cmp":"<=","n":31}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":192},{"octet":"b","cmp":"==","n":168}]}]},"<LG>":{"pattern":"^(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])\\.(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])$","refuses":[{"join":"any","terms":[{"octet":"a","cmp":"==","n":0},{"octet":"a","cmp":"==","n":10},{"octet":"a","cmp":"==","n":127},{"octet":"a","cmp":">=","n":224}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":100},{"octet":"b","cmp":">=","n":64},{"octet":"b","cmp":"<=","n":127}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":169},{"octet":"b","cmp":"==","n":254}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":172},{"octet":"b","cmp":">=","n":16},{"octet":"b","cmp":"<=","n":31}]},{"join":"all","terms":[{"octet":"a","cmp":"==","n":192},{"octet":"b","cmp":"==","n":168}]}]},"<s>":{"pattern":"^[0-9]{10}$"},"<publine>":{"pattern":"^ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43} npt-rs-to-lg$"},"<hostline>":{"pattern":"^<LG> ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$"}},"frozen":[{"name":"redact-check.mjs","path":"spikes\\netcode-proof\\ops\\operator\\redact-check.mjs","sha256":"2609bc87c9248558f8334731a07b0ce82479ced427f18d70af1ee7e130519d31"},{"name":"rs.yaml","path":"spikes\\netcode-proof\\ops\\cloud-init\\rs.yaml","sha256":"da68ea47aa628685fadc67d901b90c574a3b83cfea841e2f168aa9bc8c8b5337"},{"name":"lg.yaml","path":"spikes\\netcode-proof\\ops\\cloud-init\\lg.yaml","sha256":"572c9583f3a537a7c5d34ae4cba2dcef7631d2054bbaa2bb2c07bdc8b0015172"},{"name":"sudoers.d/npt-lg","path":"spikes\\netcode-proof\\ops\\sbin\\sudoers.d\\npt-lg","sha256":"1c0ae980974754986f3a5f863932404747e867a48b59cb732c07ab1abd5e8c48"}],"signed":["node.exe","ssh.exe","scp.exe","ssh-keygen.exe","curl.exe","whoami.exe","PING.EXE"],"laptop":{"run 1 #1":{"program":"curl","args":["--fail","--silent","--show-error","--max-time","30","-H","accept: application/dns-json","https://cloudflare-dns.com/dns-query?name=rs.nt.shamblefrontlines.com&type=A"]},"run 2 #1":{"program":"ssh","args":["-F","<fetch-config>","npt-fetch","exit"]},"run 2 #2":{"program":"ssh-keygen","args":["-lf"]},"run 17 #1":{"program":"ping","args":["-n","100","<LG>"]}},"fetch":{"config":["Host npt-fetch","  HostName <host>","  Port 22","  User npt","  KexAlgorithms curve25519-sha256","  HostKeyAlgorithms ssh-ed25519","  StrictHostKeyChecking accept-new","  UserKnownHostsFile <known_hosts>","  GlobalKnownHostsFile <known_hosts>","  HashKnownHosts no","  UpdateHostKeys no","  CheckHostIP no","  BatchMode yes","  PubkeyAuthentication no","  PasswordAuthentication no","  KbdInteractiveAuthentication no","  ConnectTimeout 10","  ServerAliveInterval 15","  ServerAliveCountMax 4","  ConnectionAttempts 1"],"ruling":"R87"},"image":{"version":"24.04","rs":"run 3 #3","lg":"run 9 #7","ruling":"R85"},"row11":{"summary":"IPv6 fetch from LG: ","code":"^[0-9]{3}$","none":"no answer","ruling":"R88"},"retry":{"status":255,"every_s":30,"budget_s":300,"first":{"key":"run 3 #1","budget_s":60},"calls":["run 3 #1","run 3 #3","run 3 #2","run 6 #1","run 6 #2","run 7 #1","run 8 #1","run 9 #2","run 9 #3","run 9 #4","run 9 #5","run 9 #6","run 9 #7","run 10 #1","run 10 #2","run 10 #3","run 12 #2","run 13 #1","run 13 #2","run 14 #2","run 15 #1","run 15b #1","run 16 #2","run 19 #1","run 19 #2"],"ruling":"R89"},"paths":{"M1":{"text":"Not enough time is left before the delete-bys for the trial and the counted run. Nothing more starts. Delete LG, then RS, by your README times."},"M2":{"text":"Not enough time is left before the delete-bys for the counted server chain. Nothing more starts. Delete LG, then RS, by your README times."},"M3":{"text":"Too little time is left for the bites before RS's delete-by. They were not run; the rest is collected."}}}
'@
$PreflightJson = @'
{"steps":{"PF1":{"name":"the host","text":"This PowerShell is not Windows PowerShell 5.1. Start it from the plain 'Windows PowerShell' window.","placeholders":[]},"PF2":{"name":"not elevated","text":"This window runs as administrator. Close it and open a normal one.","placeholders":[]},"PF3":{"name":"the frozen files","text":"A frozen file differs from the pinned commit: <file>. Tell me.","placeholders":["<file>"]},"PF4":{"name":"the trusted programs","text":"<program> is not signed as expected. Tell me.","placeholders":["<program>"]},"PF5":{"name":"vms.txt","text":"vms.txt does not hold the two kept addresses.","placeholders":[]},"PF6":{"name":"the laptop's firewall","text":"Your laptop's firewall lets something in that the run must not have: <rule>. Tell me.","placeholders":["<rule>"]},"PF7":{"name":"the explicit environment","text":"The run's environment could not be set.","placeholders":[]},"PF8":{"name":"5.1's stderr behaviour","text":"PowerShell treats ssh's messages as errors here. Tell me.","placeholders":[]},"PF9":{"name":"the argument passing","text":"A command would reach ssh changed: <command>. Tell me.","placeholders":["<command>"]},"PF10":{"name":"the SSH settings","text":"The SSH settings did not resolve as planned: <key>. Tell me.","placeholders":["<key>"]},"PF11":{"name":"staying awake","text":"Windows refused to keep the laptop awake; keep it plugged in and active.","placeholders":[]},"PF12":{"name":"the replay walk","text":"The script's own walk found a fault: <branch>. Tell me; no machine is needed to fix it.","placeholders":["<branch>"]},"PF13":{"name":"the DoH read live","text":"rs.nt does not point at npt-rs's kept address. Tell me before the run day.","placeholders":[]},"PF14":{"name":"the SAMPLE archive","text":"The sample results file could not be made. Tell me.","placeholders":[]},"PF15":{"name":"the live SSH read","text":"Your laptop's SSH failed a live check on a real server (github.com): <what>. Create no machine; tell me.","placeholders":["<what>"]}},"order":["PF1","PF2","PF3","PF4","PF5","PF6","PF7","PF8","PF9","PF10","PF11","PF12","PF13","PF15","PF14"],"stop_at_once":["PF1","PF2","PF3","PF4","PF7"],"not_run":"Not run: <PF id>, because <PF id> failed.","sample_needs":["PF1","PF2","PF3","PF4","PF5","PF7"],"closing":{"passed":"Preflight passed. Drop this file into the chat: <path> (SHA-256 <hex>).","failed":"Preflight found <n> failure(s), each named above. No machine was touched. Type them into the chat, and drop this file if one was made: <path>."},"unexpected":{"id":"x-preflight-unexpected","text":"Preflight stopped on an error it does not handle. No machine was touched. Type the last step this screen names into the chat.","last":"Last step: PF<n>","last_replay":"PF12, row <id>"},"folder":"npt-replay","pf8":{"file":"ssh_config_empty","args":["-o","NoSuchOption=1","-G","npt-check"],"status":255},"pf9":{"args":["-e","console.log(JSON.stringify(process.argv.slice(1)))"],"values":{"<RS>":"192.0.2.10","<LG>":"198.51.100.20","<s>":"1797328800","<hostline>":"198.51.100.20 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl"},"stdin_args":["-e","process.stdin.on('data',c=>process.stdout.write(c.toString('hex')))"],"stdin_name":"the input line of run 10 #2"},"pf10":{"both":[{"key":"identitiesonly","values":["yes"]},{"key":"forwardagent","values":["no"]},{"key":"stricthostkeychecking","values":["yes","true"]},{"key":"batchmode","values":["yes"]},{"key":"connecttimeout","values":["10"]},{"key":"serveraliveinterval","values":["15"]},{"key":"serveralivecountmax","values":["4"]},{"key":"kexalgorithms","values":["curve25519-sha256"]},{"key":"hostkeyalgorithms","values":["ssh-ed25519"]}],"files":["userknownhostsfile","globalknownhostsfile"],"lg":[{"key":"proxyjump","values":["npt-rs"]}]},"lock_held":{"text":"Another start of the script is running. Close the other window, or wait for it to end, then start preflight again. No machine was touched.","ruling":"R57"},"pf15":{"host":"github.com","line":"github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl","fingerprint":"+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU","pinned":"npt-rs ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl","b_args":["-F","<config>","-E","<log>","-o","PubkeyAuthentication=no","npt-rs","exit"],"denied":"npt@github.com: Permission denied (publickey).","files":{"fetch_config":"pf15-fetch-config","fetch_known_hosts":"pf15-fetch-known_hosts","scan":"pf15-scan.pub","ssh_config":"pf15-ssh_config","known_hosts":"pf15-known_hosts","key":"pf15-no-key","log":"pf15-ssh.log","jump_config":"pf15-jump-config","copy":"pf15-no-copy"},"jump_lines":["Host npt-fetch-lg","  HostName <LG>","  ProxyJump npt-fetch","  User npt","  StrictHostKeyChecking yes","  UserKnownHostsFile <known_hosts>","  GlobalKnownHostsFile <known_hosts>","  BatchMode yes","  PubkeyAuthentication no","  PasswordAuthentication no","  KbdInteractiveAuthentication no","  ConnectTimeout 10"],"c_args":["-F","<jump-config>","npt-fetch-lg","exit"],"d_args":["-F","<jump-config>","npt-fetch:x","<copy>"],"what":{"a_line":"the key read left no single key line","a_key":"the key it read is not GitHub's published key","a_fingerprint":"the key's fingerprint is not GitHub's published one","b":"the run's own SSH settings did not reach GitHub's login step","c":"the jump through a first server did not reach GitHub (a space in the clone folder's path also causes this)","d":"the file copy program did not reach GitHub"},"ruling":"R83, R93"},"pf3_length":{"text":"The clone's folder path is <n> characters long; the run needs it at most <m>. Tell me; no machine was touched.","placeholders":["<n>","<m>"],"limit":259,"sep":1,"rs_names":40,"below":142,"max_clone":76,"longest":".gate\\npt-replay\\s20261209T100000Z-4444444444\\walks\\w99\\clone\\.gate\\npt-results-raw\\0123456789abcdef\\results\\collect\\verdicts-ds-selftest.json","pid_digits":10,"below_gate":136,"ruling":"R56, and R56's bound under R73's real layout (set 2's addendum)"}}
'@
$ReplayJson = @'
{"keys":["whoami","curl","npt-fetch exit","ssh-keygen","npt-rs cat /etc/npt/role","npt-rs grep btime /proc/stat; date +%s","npt-rs cat /var/lib/npt/bringup/steps.log","npt-rs set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0","npt-rs sudo -n /usr/local/sbin/npt-userdata head","npt-rs sudo -n /usr/local/sbin/npt-ctl peers 198.51.100.20","npt-lg true","npt-lg cat /var/lib/npt/bringup/steps.log","npt-lg cat /etc/npt/role","npt-lg id -nG","npt-lg sudo -n -l","npt-lg set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0","npt-lg sudo -n /usr/local/sbin/npt-userdata head","npt-rs cat .ssh/npt_lg.pub","npt-lg sudo -n /usr/local/sbin/npt-ctl loadkey 192.0.2.10","npt-rs grep -qxF '198.51.100.20 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl' .ssh/known_hosts || echo '198.51.100.20 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl' >> .ssh/known_hosts","npt-rs set -euo pipefail; n=0; if [ -e .ssh/known_hosts ]; then n=$(grep -cxF '198.51.100.20 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl' .ssh/known_hosts) || [ $? -eq 1 ]; fi; echo known_hosts lines: $n; if [ $n -eq 0 ]; then a=none; elif [ $n -eq 1 ]; then a=once; else a=more; fi; echo read 10r: $a","npt-lg curl -6 -sS -o /dev/null -w '%{http_code}' --max-time 10 https://raw.githubusercontent.com","npt-rs set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f 'r1[.]sh bringup' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-bringup.out r1/bringup/attempts r1/bringup/done r1/bringup/STOP r1/bringup/c5.txt r1/bringup/dist.txt r1/bringup/DIST-DIFFERS r1/bringup/alone.txt r1/bringup/TIMING-INVALID; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/bringup/attempts ]; then n=$(wc -l < r1/bringup/attempts); fi; echo attempts $n; if [ -e r1/bringup/dist.txt ]; then awk -v p='dist.txt: ' 'NR == 1 {print p $0}' r1/bringup/dist.txt; fi; if [ -e r1/bringup/alone.txt ]; then awk -v p='alone.txt: ' 'NR == 1 {print p $0}' r1/bringup/alone.txt; fi; if [ $p = live ]; then a=live; elif [ -e r1/bringup/done ] || [ -e r1/bringup/STOP ]; then a=ended; elif [ -e run-bringup.out ] || [ -e r1/bringup/attempts ]; then a=cut; else a=none; fi; echo read 12r: $a","npt-rs set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh bringup < /dev/null > /var/lib/npt/results/run-bringup.out 2>&1 &","npt-lg grep btime /proc/stat","npt-rs set -euo pipefail; cd /var/lib/npt/results; f=r1/bringup/lg-boot.txt; if [ -e $f ]; then echo $f present; awk -v p='lg-boot.txt: ' '{print p $0}' $f; else echo $f absent; fi; if [ -e $f ] && [ $(wc -l < $f) -eq 1 ] && grep -qxE '[0-9]{10}' $f; then a=ended; elif [ -e $f ]; then a=cut; else a=none; fi; echo read 13r: $a","npt-rs bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh lg-boot 1796721720","npt-rs set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f 'r1[.]sh probe' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-trial.out r1/probe/attempts r1/probe/exit.txt r1/probe/presence.txt r1/probe/INVALID-presence.txt /var/lib/npt/run/room-02.holder trial trial/exit.txt trial/presence.txt trial/run-trial.out trial.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; n=0; if [ -e r1/probe/attempts ]; then n=$(wc -l < r1/probe/attempts); fi; echo attempts $n; if [ -d r1/probe ]; then ls -Ap r1/probe | awk -v p='probe: ' '{print p $0}'; fi; if [ -e r1/probe/exit.txt ]; then awk -v p='exit.txt: ' '{print p $0}' r1/probe/exit.txt; fi; if [ -e r1/probe/presence.txt ]; then awk -v p='presence.txt: ' '{print p $0}' r1/probe/presence.txt; fi; if [ -e trial/exit.txt ]; then awk -v p='trial exit.txt: ' '{print p $0}' trial/exit.txt; fi; if [ -e trial/presence.txt ]; then awk -v p='trial presence.txt: ' '{print p $0}' trial/presence.txt; fi; if [ -d trial ]; then a=move-cut; if [ -e trial/run-trial.out ]; then a=moved; fi; elif [ $p = live ]; then a=live; elif [ -e /var/lib/npt/run/room-02.holder ]; then a=cut; elif [ -e r1/probe/presence.txt ]; then a=ended; elif [ -e run-trial.out ] || [ -e r1/probe/attempts ]; then a=cut; else a=none; fi; echo read 14r: $a","npt-rs set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh probe < /dev/null > /var/lib/npt/results/run-trial.out 2>&1 &","npt-rs mkdir /var/lib/npt/results/trial && find /var/lib/npt/results/r1/probe -mindepth 1 -maxdepth 1 ! -name attempts -exec mv -t /var/lib/npt/results/trial/ {} + && cp /var/lib/npt/results/run-trial.out /var/lib/npt/results/trial/","npt-rs cd /var/lib/npt/results && tar -czf trial.tar.gz trial && sha256sum trial.tar.gz trial/presence.txt trial/exit.txt","npt-rs cd /var/lib/npt/results && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out && sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt","npt-rs set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f 'r1[.]sh chain(-run)? server' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/server.chain.log r1/chain/server.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/server.ended ]; then a=ended; elif [ -e r1/chain/server.chain.log ]; then a=cut; else a=none; fi; echo read 16r: $a","npt-rs [ ! -e /var/lib/npt/results/r1/chain/server.chain.log ] && bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain server","npt-rs bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain-status","ping","npt-rs set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f 'r1[.]sh chain(-run)? bites' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in r1/chain/bites.chain.log r1/chain/bites.ended; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ $p = live ]; then a=live; elif [ -e r1/chain/bites.ended ]; then a=ended; elif [ -e r1/chain/bites.chain.log ]; then a=cut; else a=none; fi; echo read 18r: $a","npt-rs bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain bites","npt-rs set -euo pipefail; cd /var/lib/npt/results; if pgrep -u npt -f 'r1[.]sh collect' > /dev/null; then p=live; else s=$?; [ $s -eq 1 ]; p=none; fi; echo process: $p; if pgrep -u npt -f 'r1[.]sh' > /dev/null; then q=live; else s=$?; [ $s -eq 1 ]; q=none; fi; echo any-block: $q; for f in run-collect.out run-collect-2.out r1/collect r1/collect/judge.txt r1/collect/tarball.sha256 r1.tar.gz; do if [ -e $f ]; then echo $f present; else echo $f absent; fi; done; if [ -e r1/collect/tarball.sha256 ]; then awk -v p='tarball.sha256: ' '{print p $0}' r1/collect/tarball.sha256; fi; if [ $p = live ]; then a=live; elif [ -e r1/collect/tarball.sha256 ] && [ $(wc -l < r1/collect/tarball.sha256) -eq 1 ] && grep -qxE '[0-9a-f]{64}  /var/lib/npt/results/r1[.]tar[.]gz' r1/collect/tarball.sha256; then a=ended; elif [ -e run-collect.out ] || [ -e r1/collect ]; then a=cut; else a=none; fi; echo read 19r: $a","npt-rs cd /var/lib/npt/results/r1 && sha256sum collect/* probe/presence.txt ds-selftest/ws_split.txt bringup/facts.txt; find s14 -type f -exec sha256sum {} +","npt-rs cd /var/lib/npt/results && tar -czf bringup.tar.gz --ignore-failed-read r1/bringup run-bringup.out && sha256sum bringup.tar.gz; sha256sum r1/bringup/facts.txt","scp npt-rs:/var/lib/npt/results/r1.tar.gz","scp npt-rs:/var/lib/npt/results/trial.tar.gz","scp npt-rs:/var/lib/npt/results/bringup.tar.gz","scp npt-rs:/var/lib/npt/results/r1/collect/judge.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts.json","scp npt-rs:/var/lib/npt/results/r1/collect/lg-cpu.txt","scp npt-rs:/var/lib/npt/results/r1/collect/tarball.sha256","scp npt-rs:/var/lib/npt/results/r1/probe/presence.txt","scp npt-rs:/var/lib/npt/results/r1/ds-selftest/ws_split.txt","scp npt-rs:/var/lib/npt/results/r1/bringup/facts.txt","scp npt-rs:/var/lib/npt/results/r1/s14/kernel.txt","scp npt-rs:/var/lib/npt/results/r1/s14/server-run1.json","scp npt-rs:/var/lib/npt/results/r1/s14/bursts-run1.json","scp npt-rs:/var/lib/npt/results/r1/s14/client-run1.json","scp npt-rs:/var/lib/npt/results/r1/s14/server-run2.json","scp npt-rs:/var/lib/npt/results/r1/s14/bursts-run2.json","scp npt-rs:/var/lib/npt/results/r1/s14/client-run2.json","scp npt-rs:/var/lib/npt/results/r1/s14/server-run3.json","scp npt-rs:/var/lib/npt/results/r1/s14/bursts-run3.json","scp npt-rs:/var/lib/npt/results/r1/s14/client-run3.json","scp npt-rs:/var/lib/npt/results/r1/s14/summary.txt","scp npt-rs:/var/lib/npt/results/trial/presence.txt","scp npt-rs:/var/lib/npt/results/trial/exit.txt","scp npt-rs:/var/lib/npt/results/r1/probe/exit.txt","npt-rs set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh collect < /dev/null > /var/lib/npt/results/run-collect.out 2>&1 &","npt-rs set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh collect < /dev/null > /var/lib/npt/results/run-collect-2.out 2>&1 &","npt-rs . /etc/os-release; echo $VERSION_ID","npt-lg . /etc/os-release; echo $VERSION_ID","scp npt-rs:/var/lib/npt/results/r1/collect/split.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-bites.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-bites.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-bringup.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-bringup.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-calibrate.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-calibrate.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-chain.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-chain.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-ds-selftest.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-ds-selftest.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-headers.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-headers.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-probe.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-probe.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-s14.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-s14.txt","scp npt-rs:/var/lib/npt/results/r1/collect/verdicts-starts.json","scp npt-rs:/var/lib/npt/results/r1/collect/judge-starts.txt","scp npt-rs:/var/lib/npt/results/r1/s14/INVALID-s14.txt","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/kernel.txt","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/server-run1.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/bursts-run1.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/client-run1.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/server-run2.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/bursts-run2.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/client-run2.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/server-run3.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/bursts-run3.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/client-run3.json","scp npt-rs:/var/lib/npt/results/r1/s14/rerun/summary.txt"],"pool":[{"status":0,"lines":["GROUP INFORMATION","Mandatory Label\\Medium Mandatory Level Label S-1-16-8192"]},{"status":0,"lines":["{\"Status\":0,\"Answer\":[{\"name\":\"rs.nt.shamblefrontlines.com.\",\"type\":1,\"TTL\":300,\"data\":\"192.0.2.10\"}]}"]},{"status":255,"lines":[],"fetch":"192.0.2.10 ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIQrStQrStQrStQrStQrStQrStQrStQrStQrStQrStQr1"},{"status":0,"lines":["256 SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE 192.0.2.10 (ED25519)"]},{"status":0,"lines":["rs"]},{"status":0,"lines":["btime 1796721600"],"rsClock":true},{"status":0,"lines":["2026-12-08T09:21:00Z first step","2026-12-08T09:30:00Z build done"]},{"status":0,"lines":["I2Nsb3VkLWNvbmZpZwojIFJTJ3MgY2xvdWQtaW5pdCBmb3IgdGhlIG5ldGNvZGUgcHJvb2YgdGVzdCAodTgtYnJpZWYubWQgcmV2IDEuMSwgc2VjdGlvbiAxIEJsb2NrIDE7IHBsYW4ubWQgwqcxMC41IGFzIE5QVC1UUklNIHRyaW1zCiMgaXQpLiBJdCBob2xkcyBubyBzZWNyZXQgYW5kIG5vIGFkZHJlc3Mgb2YgdGhlIGRheSAocGxhbi5tZDoxMTc5KTsgaXQgc3RheXMgdW5kZXIgMzIgS2lCIChvcHMvdGVzdHMvY2xvdWRpbml0LnRlc3QubWpzKS4KIyBDb21taXQgcGFpciAodGhlIGJyaWVmJ3MgY2hvaWNlIDIpOiAvZXRjL25wdC9jb21taXQgYmVsb3cgbmFtZXMgdGhlIHJ1bidzIGNvZGUgY29tbWl0IFk7IHRoaXMgZmlsZSBsaXZlcyBhdCBYID0gWSBwbHVzCiMgdGhhdCBsaW5lLCBhbmQgdGhlIHJhdyBVUkwgcGFzdGVkIGF0IGNyZWF0aW9uIG5hbWVzIFguIFRoZSB3cmFwcGVycyBjb21lIGZyb20gYSByb290LW93bmVkIGNsb25lIG9mIFksIG5ldmVyIGlubGluZS4Kc3NoX3B3YXV0aDogZmFsc2UKZGlzYWJsZV9yb290OiB0cnVlCnNzaF9nZW5rZXl0eXBlczogW2VkMjU1MTldCnBhY2thZ2VfdXBkYXRlOiB0cnVlCnBhY2thZ2VfdXBncmFkZTogZmFsc2UKcGFja2FnZV9yZWJvb3RfaWZfcmVxdWlyZWQ6IGZhbHNlCnBhY2thZ2VzOiBbYmluZDktZG5zdXRpbHMsIHRjcGR1bXBdCnN5c3RlbV9pbmZvOgogIGRlZmF1bHRfdXNlcjoKICAgIG5hbWU6IG5wdAogICAgdWlkOiAyMDAwCiAgICBnZWNvczogbnB0IHJ1biBsb2dpbgogICAgbG9ja19wYXNzd2Q6IHRydWUKICAgIHNoZWxsOiAvYmluL2Jhc2gKICAgIHN1ZG86IG51bGwKdXNlcnM6CiAgLSBkZWZhdWx0CiAgLSB7bmFtZTogbnB0LXJvb20sIHVpZDogMjAwMSwgZ2Vjb3M6IG5wdCByb29tcywgc2hlbGw6IC91c3Ivc2Jpbi9ub2xvZ2luLCBsb2NrX3Bhc3N3ZDogdHJ1ZSwgbm9fY3JlYXRlX2hvbWU6IHRydWV9CiAgLSB7bmFtZTogbnB0LWhvc3QsIHVpZDogMjAwMiwgZ2Vjb3M6IG5wdCBwYWdlIGhvc3QgYW5kIEFDTUUsIHNoZWxsOiAvdXNyL3NiaW4vbm9sb2dpbiwgbG9ja19wYXNzd2Q6IHRydWUsIG5vX2NyZWF0ZV9ob21lOiB0cnVlfQogIC0ge25hbWU6IG5wdC1idWlsZCwgdWlkOiAyMDAzLCBnZWNvczogbnB0IGJ1aWxkLCBzaGVsbDogL3Vzci9zYmluL25vbG9naW4sIGxvY2tfcGFzc3dkOiB0cnVlfQojIFRoZSBWTSdzIG93biB3YWxsLCBsb2FkZWQgYmVmb3JlIGFueSBzZXJ2aWNlIChwbGFuLm1kOjkyNi05NDEgYXMgdGhlIHJlLXBsYW4gdHJpbXMgaXQpLiBUQ1AgMjIgYW5kIHRoZSBnYW1lIHJhbmdlcwojIGFyZSBhY2NlcHRlZCBmcm9tIGFueSBzb3VyY2UgYmVjYXVzZSB0aGUgSGV0em5lciBmaXJld2FsbCBob2xkcyB0aGUgLzMycyAoUS1VOC0yOyByMS5zaCBicmluZ3VwIHByb3ZlcyBpdCwgQzUpLgojIFRoZSByb29tIGFuZCBob3N0IHVzZXJzIGFyZSBuYW1lZCBieSB1aWQgKDIwMDEgbnB0LXJvb20sIDIwMDIgbnB0LWhvc3QpOiBib290Y21kIHJ1bnMgYmVmb3JlIHRoZSB1c2VycyBleGlzdC4KYm9vdGNtZDoKICAtIHwKICAgIG5mdCAtZiAtIDw8J05GVCcKICAgIGZsdXNoIHJ1bGVzZXQKICAgIHRhYmxlIGluZXQgbnB0IHsKICAgICAgc2V0IG1ldHJpY3Nfc3JjIHsgdHlwZSBpcHY0X2FkZHI7IH0KICAgICAgc2V0IHF1aWNfb2ZmIHsgdHlwZSBpbmV0X3NlcnZpY2U7IGZsYWdzIGludGVydmFsLCB0aW1lb3V0OyB9CiAgICAgIHNldCBhY21lX3Y0IHsgdHlwZSBpcHY0X2FkZHI7IGZsYWdzIHRpbWVvdXQ7IH0KICAgICAgY2hhaW4gaW5wdXQgewogICAgICAgIHR5cGUgZmlsdGVyIGhvb2sgaW5wdXQgcHJpb3JpdHkgZmlsdGVyOyBwb2xpY3kgZHJvcDsKICAgICAgICBjdCBzdGF0ZSBpbnZhbGlkIGRyb3AKICAgICAgICBjdCBzdGF0ZSBlc3RhYmxpc2hlZCxyZWxhdGVkIGFjY2VwdAogICAgICAgIGlpZm5hbWUgImxvIiBhY2NlcHQKICAgICAgICBpY21wdjYgdHlwZSB7IG5kLXJvdXRlci1hZHZlcnQsIG5kLW5laWdoYm9yLXNvbGljaXQsIG5kLW5laWdoYm9yLWFkdmVydCwgcGFja2V0LXRvby1iaWcgfSBhY2NlcHQKICAgICAgICB1ZHAgc3BvcnQgNjcgdWRwIGRwb3J0IDY4IGFjY2VwdAogICAgICAgIHRjcCBkcG9ydCAyMiBhY2NlcHQKICAgICAgICB1ZHAgZHBvcnQgQHF1aWNfb2ZmIGlwIHNhZGRyICE9IEBtZXRyaWNzX3NyYyBkcm9wCiAgICAgICAgbWV0YSBuZnByb3RvIGlwdjYgdWRwIGRwb3J0IEBxdWljX29mZiBkcm9wCiAgICAgICAgdWRwIGRwb3J0IDMwMDAxLTMwMDMyIGFjY2VwdAogICAgICAgIHRjcCBkcG9ydCAzMTAwMC0zMTAzMiBhY2NlcHQKICAgICAgICB0Y3AgZHBvcnQgOTEwMCBpcCBzYWRkciBAbWV0cmljc19zcmMgYWNjZXB0CiAgICAgIH0KICAgICAgY2hhaW4gZm9yd2FyZCB7IHR5cGUgZmlsdGVyIGhvb2sgZm9yd2FyZCBwcmlvcml0eSBmaWx0ZXI7IHBvbGljeSBkcm9wOyB9CiAgICAgIGNoYWluIG91dHB1dCB7CiAgICAgICAgdHlwZSBmaWx0ZXIgaG9vayBvdXRwdXQgcHJpb3JpdHkgZmlsdGVyOyBwb2xpY3kgYWNjZXB0OwogICAgICAgIG1ldGEgc2t1aWQgeyAyMDAxLCAyMDAyIH0gaXAgZGFkZHIgMTY5LjI1NC4xNjkuMjU0IGRyb3AKICAgICAgICBtZXRhIHNrdWlkIHsgMjAwMSwgMjAwMiB9IGlwNiBkYWRkciBmZTgwOjphOWZlOmE5ZmUgZHJvcAogICAgICAgIG1ldGEgc2t1aWQgMjAwMSBpcCBkYWRkciAxMjcuMC4wLjUzIGRyb3AKICAgICAgICBtZXRhIHNrdWlkIDIwMDEgdGggZHBvcnQgNTMgZHJvcAogICAgICAgIGN0IHN0YXRlIGVzdGFibGlzaGVkLHJlbGF0ZWQgYWNjZXB0CiAgICAgICAgb2lmbmFtZSAibG8iIGFjY2VwdAogICAgICAgIG1ldGEgc2t1aWQgMjAwMiB0Y3AgZHBvcnQgNDQzIGlwIGRhZGRyIEBhY21lX3Y0IGFjY2VwdAogICAgICAgIG1ldGEgc2t1aWQgeyAyMDAxLCAyMDAyIH0gY3Qgc3RhdGUgbmV3IGRyb3AKICAgICAgfQogICAgfQogICAgTkZUCndyaXRlX2ZpbGVzOgogIC0gcGF0aDogL2V0Yy9ucHQvY29tbWl0CiAgICBwZXJtaXNzaW9uczogJzA2NDQnCiAgICBjb250ZW50OiB8CiAgICAgIDk3MDYzZjY0MTUxOTZkYWYzYjkyNzA4N2FjNjY3NDY4ZjBlNTFjYjcKICAtIHBhdGg6IC9ldGMvbnB0L3JvbGUKICAgIHBlcm1pc3Npb25zOiAnMDY0NCcKICAgIGNvbnRlbnQ6IHwKICAgICAgcnMKICAjIHNzaGQga2VlcHMgdGhlIGZpcnN0IHZhbHVlIGl0IHJlYWRzLCBhbmQgdGhlc2Ugc29ydCBiZWZvcmUgNTAtY2xvdWQtaW5pdC5jb25mIGFuZCA2MC1jbG91ZGltZy1zZXR0aW5ncy5jb25mCiAgIyAocGxhbi5tZDoxMTUwLTExNTUpLiAwMC1ucHQtb3Blbi5jb25mIHNvcnRzIGJlZm9yZSAwMC1ucHQuY29uZjsgYG5wdC1jdGwgcGVlcnNgIHJld3JpdGVzIGl0IHdpdGggTEcncyBwb3J0IDIyLgogIC0gcGF0aDogL2V0Yy9zc2gvc3NoZF9jb25maWcuZC8wMC1ucHQuY29uZgogICAgcGVybWlzc2lvbnM6ICcwNjQ0JwogICAgY29udGVudDogfAogICAgICBQYXNzd29yZEF1dGhlbnRpY2F0aW9uIG5vCiAgICAgIEtiZEludGVyYWN0aXZlQXV0aGVudGljYXRpb24gbm8KICAgICAgUGVybWl0Um9vdExvZ2luIG5vCiAgICAgIEF1dGhlbnRpY2F0aW9uTWV0aG9kcyBwdWJsaWNrZXkKICAgICAgWDExRm9yd2FyZGluZyBubwogICAgICBBbGxvd0FnZW50Rm9yd2FyZGluZyBubwogICAgICBNYXhBdXRoVHJpZXMgMwogICAgICBMb2dpbkdyYWNlVGltZSAyMAogICAgICBBbGxvd1VzZXJzIG5wdAogICAgICBBbGxvd1RjcEZvcndhcmRpbmcgbG9jYWwKICAgICAgUGVybWl0TGlzdGVuIG5vbmUKICAgICAgQWxsb3dTdHJlYW1Mb2NhbEZvcndhcmRpbmcgbm8KICAgICAgUGVybWl0VHVubmVsIG5vCiAgICAgIEdhdGV3YXlQb3J0cyBubwogIC0gcGF0aDogL2V0Yy9zc2gvc3NoZF9jb25maWcuZC8wMC1ucHQtb3Blbi5jb25mCiAgICBwZXJtaXNzaW9uczogJzA2NDQnCiAgICBjb250ZW50OiB8CiAgICAgIFBlcm1pdE9wZW4gbm9uZQogIC0gcGF0aDogL2V0Yy9hcHQvYXB0LmNvbmYuZC85OS1ucHQKICAgIHBlcm1pc3Npb25zOiAnMDY0NCcKICAgIGNvbnRlbnQ6IHwKICAgICAgQVBUOjpQZXJpb2RpYzo6VXBkYXRlLVBhY2thZ2UtTGlzdHMgIjAiOwogICAgICBBUFQ6OlBlcmlvZGljOjpVbmF0dGVuZGVkLVVwZ3JhZGUgIjAiOwogICAgICBVbmF0dGVuZGVkLVVwZ3JhZGU6OkF1dG9tYXRpYy1SZWJvb3QgImZhbHNlIjsKICAtIHBhdGg6IC91c3IvbG9jYWwvc2Jpbi9ucHQtZmlyc3Rib290CiAgICBwZXJtaXNzaW9uczogJzA3MDAnCiAgICBjb250ZW50OiB8CiAgICAgICMhL2Jpbi9iYXNoCiAgICAgICMgUlMncyBmaXJzdCBib290LCBvbmNlLCBmcm9tIHJ1bmNtZCwgYXMgcm9vdC4gRWFjaCBzdGVwIGlzIGxvZ2dlZDsgYW55IGZhaWx1cmUgd3JpdGVzIGJ1aWxkLmZhaWxlZCwgd2hpY2gKICAgICAgIyBgcjEuc2ggYnJpbmd1cGAgcmVmdXNlcy4gQnVpbGRzIHJ1biBhcyBucHQtYnVpbGQ7IHJvb3QgaW5zdGFsbHMgb25seSByZWd1bGFyIGZpbGVzIGl0IGNoZWNrZWQuCiAgICAgIHNldCAtZXVvIHBpcGVmYWlsCiAgICAgIHVtYXNrIDAyMgogICAgICBleHBvcnQgUEFUSD0vdXNyL3NiaW46L3Vzci9iaW46L3NiaW46L2JpbiBERUJJQU5fRlJPTlRFTkQ9bm9uaW50ZXJhY3RpdmUgTkVFRFJFU1RBUlRfTU9ERT1sCiAgICAgIEI9L3Zhci9saWIvbnB0L2JyaW5ndXAKICAgICAgaW5zdGFsbCAtZCAtbyByb290IC1nIHJvb3QgLW0gMDc1NSAvdmFyL2xpYi9ucHQgIiRCIgogICAgICBzdGVwKCkgeyBwcmludGYgJyVzICVzXG4nICIkKGRhdGUgLXUgKyVZLSVtLSVkVCVIOiVNOiVTWikiICIkKiIgPj4gIiRCL3N0ZXBzLmxvZyI7IH0KICAgICAgdHJhcCAnc3RlcCAiRkFJTEVEIGF0IGxpbmUgJExJTkVOTyI7IHRvdWNoICIkQi9idWlsZC5mYWlsZWQiJyBFUlIKICAgICAgc3RlcCAiaG9zdC1rZXkgZmluZ2VycHJpbnRzIHRvIHRoZSBjb25zb2xlIGJlZm9yZSBhbnkgZmV0Y2ggKEYxMidzIHRlcm0pOiAvZXRjL2lzc3VlLmQsIHRoZW4gYWdldHR5IC0tcmVsb2FkIgogICAgICBpbnN0YWxsIC1kIC1vIHJvb3QgLWcgcm9vdCAtbSAwNzU1IC9ldGMvaXNzdWUuZCAgICMgVWJ1bnR1IDI0LjA0IHNoaXBzIG5vIC9ldGMvaXNzdWUuZCAoU0VDLVIyLTEpCiAgICAgIHsgZWNobyAibnB0IFJTIGhvc3Qga2V5cyAoU0hBMjU2KToiOyBmb3IgayBpbiAvZXRjL3NzaC9zc2hfaG9zdF8qX2tleS5wdWI7IGRvIHNzaC1rZXlnZW4gLWwgLUUgc2hhMjU2IC1mICIkayI7IGRvbmU7IH0gXAogICAgICAgID4gL2V0Yy9pc3N1ZS5kLzUwLW5wdC1ob3N0a2V5cy5pc3N1ZQogICAgICBhZ2V0dHkgLS1yZWxvYWQgfHwgc3RlcCAiYWdldHR5IC0tcmVsb2FkIGZhaWxlZCAocmVjb3JkZWQpOyB0aGUga2V5cyBzaG93IGF0IHRoZSBjb25zb2xlJ3MgbmV4dCBwcm9tcHQiCiAgICAgIENPTU1JVD0iJCh0ciAtZCAnXG4nIDwgL2V0Yy9ucHQvY29tbWl0KSIKICAgICAgW1sgIiRDT01NSVQiID1+IF5bMC05YS1mXXs0MH0kIF1dICYmIFsgIiRDT01NSVQiICE9IDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAgXSBcCiAgICAgICAgfHwgeyBzdGVwICJ0aGUgY29kZSBjb21taXQgaXMgbm90IGZpbGxlZCI7IHRvdWNoICIkQi9idWlsZC5mYWlsZWQiOyBleGl0IDI7IH0KICAgICAgUkVQTz1odHRwczovL2dpdGh1Yi5jb20vTWVyZ2luY2FubGkvU2hhbWJsZS1Gcm9udGxpbmVzLmdpdAogICAgICBTUElLRT1zcGlrZXMvbmV0Y29kZS1wcm9vZgogICAgICBOQj0vaG9tZS9ucHQtYnVpbGQKCiAgICAgIHN0ZXAgImxvZ2luIHVzZXIgbnB0OiBpdHMgb3duIGdyb3VwIG9ubHk7IG5vIGNsb3VkLWluaXQgc3VkbyBydWxlIgogICAgICBybSAtZiAvZXRjL3N1ZG9lcnMuZC85MC1jbG91ZC1pbml0LXVzZXJzCiAgICAgIGZvciBnIGluICQoaWQgLW5HIG5wdCk7IGRvIFsgIiRnIiA9IG5wdCBdIHx8IGdwYXNzd2QgLWQgbnB0ICIkZyIgPi9kZXYvbnVsbDsgZG9uZQoKICAgICAgc3RlcCAidXBncmFkZXM6IHNlY3VyaXR5IG9uY2Ugbm93LCB0aGVuIGF1dG9tYXRpYyB1cGdyYWRlcyBhbmQgcmVib290cyBvZmYiCiAgICAgIHN5c3RlbWN0bCBkaXNhYmxlIC0tbm93IGFwdC1kYWlseS50aW1lciBhcHQtZGFpbHktdXBncmFkZS50aW1lciB1bmF0dGVuZGVkLXVwZ3JhZGVzLnNlcnZpY2UgfHwgdHJ1ZQogICAgICB1bmF0dGVuZGVkLXVwZ3JhZGUgfHwgc3RlcCAidW5hdHRlbmRlZC11cGdyYWRlIHJldHVybmVkIG5vbi16ZXJvIChyZWNvcmRlZCkiCiAgICAgIGNvbW1hbmQgLXYgZGlnIHRjcGR1bXAgPiAvZGV2L251bGwgfHwgeyBzdGVwICJkaWcgb3IgdGNwZHVtcCBtaXNzaW5nOiB0aGUgcGFja2FnZXMgbW9kdWxlIGZhaWxlZCAoSU5GLVNCLTgpIjsgZmFsc2U7IH0KCiAgICAgIHN0ZXAgIm5ldGVtIChTMTQpIgogICAgICBpZiBtb2Rwcm9iZSBzY2hfbmV0ZW07IHRoZW4gZWNobyAiaW4gdGhlIGltYWdlIiA+ICIkQi9uZXRlbS50eHQiCiAgICAgIGVsaWYgYXB0LWdldCBpbnN0YWxsIC15ICJsaW51eC1tb2R1bGVzLWV4dHJhLSQodW5hbWUgLXIpIiAmJiBtb2Rwcm9iZSBzY2hfbmV0ZW07IHRoZW4KICAgICAgICBlY2hvICJsaW51eC1tb2R1bGVzLWV4dHJhLSQodW5hbWUgLXIpIiA+ICIkQi9uZXRlbS50eHQiCiAgICAgIGVsc2UgZWNobyAibWlzc2luZyIgPiAiJEIvbmV0ZW0udHh0IjsgZmkKCiAgICAgIHN0ZXAgInJvb3Qtb3duZWQgY2xvbmUgYXQgdGhlIGNvZGUgY29tbWl0IgogICAgICBpbnN0YWxsIC1kIC1vIHJvb3QgLWcgcm9vdCAtbSAwNzU1IC9vcHQvbnB0IC9vcHQvbnB0L2JpbgogICAgICBnaXQgaW5pdCAtcSAvb3B0L25wdC9jbG9uZQogICAgICBnaXQgLWMgaHR0cC5sb3dTcGVlZExpbWl0PTEwMDAgLWMgaHR0cC5sb3dTcGVlZFRpbWU9NjAgLUMgL29wdC9ucHQvY2xvbmUgZmV0Y2ggLXEgLS1kZXB0aCAxICIkUkVQTyIgIiRDT01NSVQiCiAgICAgIGdpdCAtQyAvb3B0L25wdC9jbG9uZSBjaGVja291dCAtcSAtLWRldGFjaCBGRVRDSF9IRUFECiAgICAgIFsgIiQoZ2l0IC1DIC9vcHQvbnB0L2Nsb25lIHJldi1wYXJzZSBIRUFEKSIgPSAiJENPTU1JVCIgXQogICAgICBPPS9vcHQvbnB0L2Nsb25lLyRTUElLRS9vcHMKCiAgICAgIHN0ZXAgIndyYXBwZXJzIGFuZCBzdWRvZXJzIGZyb20gdGhlIGNsb25lIgogICAgICBpbnN0YWxsIC1kIC1tIDA3NTUgL3Vzci9sb2NhbC9saWIvbnB0CiAgICAgIGluc3RhbGwgLW0gMDY0NCAiJE8vc2Jpbi9ucHQtbGliLnNoIiAvdXNyL2xvY2FsL2xpYi9ucHQvbnB0LWxpYi5zaAogICAgICBpbnN0YWxsIC1tIDA2NDQgIiRPL3NiaW4vbnB0LW5zLnR4dCIgL3Vzci9sb2NhbC9saWIvbnB0L25wdC1ucy50eHQKICAgICAgZm9yIHcgaW4gbnB0LWN0bCBucHQtY2VydCBucHQtY2FwdHVyZSBucHQtdXNlcmRhdGEgbnB0LXMxNDsgZG8gaW5zdGFsbCAtbSAwNzU1ICIkTy9zYmluLyR3IiAiL3Vzci9sb2NhbC9zYmluLyR3IjsgZG9uZQogICAgICB2aXN1ZG8gLWMgLXEgLWYgIiRPL3NiaW4vc3Vkb2Vycy5kL25wdCIKICAgICAgaW5zdGFsbCAtbSAwNDQwICIkTy9zYmluL3N1ZG9lcnMuZC9ucHQiIC9ldGMvc3Vkb2Vycy5kL25wdAogICAgICB2aXN1ZG8gLWMgLXEKCiAgICAgIHN0ZXAgImRpcmVjdG9yaWVzIChRLVU4LTEgdGVybXMgNCBhbmQgNTogcm9vdC1vd25lZCBwYXJlbnRzKSIKICAgICAgaW5zdGFsbCAtZCAtbyByb290IC1nIHJvb3QgLW0gMDc1NSAvdmFyL2xpYi9ucHQvc3RhdGUgL3Zhci9saWIvbnB0L3MxNCAvdmFyL2xpYi9ucHQvZGlzdAogICAgICBpbnN0YWxsIC1kIC1vIG5wdCAtZyBucHQtcm9vbSAtbSAyNzUwIC92YXIvbGliL25wdC9ydW4KICAgICAgaW5zdGFsbCAtZCAtbyBucHQtcm9vbSAtZyBucHQtcm9vbSAtbSAwNzU1IC92YXIvbGliL25wdC9yb29tcyAvdmFyL2xpYi9ucHQvaGFzaAogICAgICAjIFRoZSBXZWJTb2NrZXQga2V5OiB3cml0dGVuIGJ5IHRoZSBpc3N1ZSBtb2RlIGFzIG5wdC1ob3N0LCAwNjQwLCBncm91cCBucHQtcm9vbSB0aHJvdWdoIHRoZSBzZXRnaWQgZGlyZWN0b3J5LAogICAgICAjIHNvIHRoZSByb29tIHJlYWRzIGl0IHdpdGggaXRzIG93biBncm91cCBhZnRlciBzZXRwcml2IGNsZWFycyBldmVyeSBzdXBwbGVtZW50YXJ5IGdyb3VwIChRLVU4LTEgdGVybSAzKS4KICAgICAgaW5zdGFsbCAtZCAtbyBucHQtaG9zdCAtZyBucHQtcm9vbSAtbSAyNzUwIC92YXIvbGliL25wdC90bHMKICAgICAgaW5zdGFsbCAtZCAtbyBucHQgLWcgbnB0IC1tIDA3NTUgL3Zhci9saWIvbnB0L3Jlc3VsdHMKICAgICAgaW5zdGFsbCAtZCAtbyB0Y3BkdW1wIC1nIG5wdCAtbSAwNzUwIC92YXIvbGliL25wdC9jYXB0dXJlCgogICAgICBzdGVwICJ0aGUgUlMtdG8tTEcga2V5OiBucHQncyBlZDI1NTE5LCAwNjAwLCBuZXZlciBsZWF2ZXMgUlMgKEM0OyBwbGFuLm1kOjExNTctMTE2MikiCiAgICAgIHJ1bnVzZXIgLXUgbnB0IC0tIGluc3RhbGwgLWQgLW0gMDcwMCAvaG9tZS9ucHQvLnNzaAogICAgICBydW51c2VyIC11IG5wdCAtLSBzc2gta2V5Z2VuIC1xIC10IGVkMjU1MTkgLU4gJycgLUMgbnB0LXJzLXRvLWxnIC1mIC9ob21lL25wdC8uc3NoL25wdF9sZwoKICAgICAgc3RlcCAidG9vbGNoYWlucywgdGhlIGNsb25lLCB0aGUgYnVpbGQgYW5kIHRoZSBkaXN0LCBhcyBucHQtYnVpbGQiCiAgICAgIHJ1bnVzZXIgLXUgbnB0LWJ1aWxkIC0tIGVudiAtaSBIT01FPSIkTkIiIFBBVEg9L3Vzci9iaW46L2JpbiBDT01NSVQ9IiRDT01NSVQiIFJFUE89IiRSRVBPIiBcCiAgICAgICAgYmFzaCAtZXVvIHBpcGVmYWlsIC1zIDw8J0JVSUxEJyA+PiAiJEIvYnVpbGQubG9nIiAyPiYxCiAgICAgIGNkICIkSE9NRSIKICAgICAgY3VybCAtLXByb3RvICc9aHR0cHMnIC0tdGxzdjEuMiAtZnNTTCAtLW1heC10aW1lIDkwMCAtLXJldHJ5IDIgLS1zcGVlZC1saW1pdCAxMDAwIC0tc3BlZWQtdGltZSA2MCAtbyBydXN0dXAtaW5pdCBcCiAgICAgICAgaHR0cHM6Ly9zdGF0aWMucnVzdC1sYW5nLm9yZy9ydXN0dXAvYXJjaGl2ZS8xLjI5LjMveDg2XzY0LXVua25vd24tbGludXgtZ251L3J1c3R1cC1pbml0CiAgICAgIGVjaG8gImIxYzhjYjE0ZTMwODg5ZTdlMjk5OWU2YjY5ZTYyZDllOWI5ZmZjMGY0ZGY4MTgwNTY0ZDMwNmQ5NjgwZTZjNTUgIHJ1c3R1cC1pbml0IiB8IHNoYTI1NnN1bSAtYyAtCiAgICAgIGNobW9kIDA3NTUgcnVzdHVwLWluaXQKICAgICAgLi9ydXN0dXAtaW5pdCAteSAtcSAtLW5vLW1vZGlmeS1wYXRoIC0tcHJvZmlsZSBtaW5pbWFsIC0tZGVmYXVsdC10b29sY2hhaW4gbm9uZQogICAgICBjdXJsIC0tcHJvdG8gJz1odHRwcycgLS10bHN2MS4yIC1mc1NMIC0tbWF4LXRpbWUgOTAwIC0tcmV0cnkgMiAtLXNwZWVkLWxpbWl0IDEwMDAgLS1zcGVlZC10aW1lIDYwIC1vIG5vZGUudGFyLnh6IFwKICAgICAgICBodHRwczovL25vZGVqcy5vcmcvZGlzdC92MjIuMjMuNC9ub2RlLXYyMi4yMy40LWxpbnV4LXg2NC50YXIueHoKICAgICAgZWNobyAiMTgwNWJjZDM1ZTY4MTU1NTliZDJlYjk3ZGI0MzhkM2ZkYjBlYjNhNWU2YTk3N2I3YzFiYWRjYTc2MzM3ZTljZSAgbm9kZS50YXIueHoiIHwgc2hhMjU2c3VtIC1jIC0KICAgICAgbWtkaXIgLXAgbm9kZSAmJiB0YXIgLXhKZiBub2RlLnRhci54eiAtQyBub2RlIC0tc3RyaXAtY29tcG9uZW50cz0xCiAgICAgIGV4cG9ydCBQQVRIPSIkSE9NRS8uY2FyZ28vYmluOiRIT01FL25vZGUvYmluOiRIT01FL3diZy9iaW46JFBBVEgiCiAgICAgIGdpdCBpbml0IC1xIGNsb25lCiAgICAgIGdpdCAtYyBodHRwLmxvd1NwZWVkTGltaXQ9MTAwMCAtYyBodHRwLmxvd1NwZWVkVGltZT02MCAtQyBjbG9uZSBmZXRjaCAtcSAtLWRlcHRoIDEgIiRSRVBPIiAiJENPTU1JVCIKICAgICAgZ2l0IC1DIGNsb25lIGNoZWNrb3V0IC1xIC0tZGV0YWNoIEZFVENIX0hFQUQKICAgICAgdGVzdCAiJChnaXQgLUMgY2xvbmUgcmV2LXBhcnNlIEhFQUQpIiA9ICIkQ09NTUlUIgogICAgICBjZCBjbG9uZS9zcGlrZXMvbmV0Y29kZS1wcm9vZgogICAgICBydXN0dXAgdG9vbGNoYWluIGluc3RhbGwKICAgICAgQ0FSR09fVEFSR0VUX0RJUj0iJEhPTUUvLmdhdGUvd2JnLXRhcmdldCIgY2FyZ28gaW5zdGFsbCB3YXNtLWJpbmRnZW4tY2xpIC0tdmVyc2lvbiAwLjIuMTMwIC0tbG9ja2VkIC0tcm9vdCAiJEhPTUUvd2JnIgogICAgICBjYXJnbyBmZXRjaCAtLWxvY2tlZAogICAgICBjYXJnbyBidWlsZCAtLWxvY2tlZCAtLW9mZmxpbmUgLS1yZWxlYXNlIC0td29ya3NwYWNlIC0tYmlucwogICAgICBjYXJnbyBidWlsZCAtLWxvY2tlZCAtLW9mZmxpbmUgLS1yZWxlYXNlIC1wIG5wdC1zZXJ2ZXIgLS1mZWF0dXJlcyBiaXRlcyAtLXRhcmdldC1kaXIgdGFyZ2V0LWJpdGVzCiAgICAgIGNkIHdlYgogICAgICBucG1fY29uZmlnX2lnbm9yZV9zY3JpcHRzPXRydWUgbnBtIGNpIC0taWdub3JlLXNjcmlwdHMKICAgICAgbnBtX2NvbmZpZ19pZ25vcmVfc2NyaXB0cz10cnVlIENBUkdPX05FVF9PRkZMSU5FPXRydWUgbm9kZSBidWlsZC5tanMKICAgICAgQlVJTEQKICAgICAgcGtpbGwgLXUgbnB0LWJ1aWxkIHx8IHRydWUKCiAgICAgIHN0ZXAgImJpbmFyaWVzIGFuZCB0aGUgZGlzdCwgcmVhZCBhcyB0aGVpciBvd25lciBucHQtYnVpbGQgYW5kIGluc3RhbGxlZCBieSByb290IChTRUMtU0ItNikiCiAgICAgIFQ9IiROQi9jbG9uZS8kU1BJS0UvdGFyZ2V0L3JlbGVhc2UiCiAgICAgIHRha2UoKSB7IHJ1bnVzZXIgLXUgbnB0LWJ1aWxkIC0tIGNhdCAiJDEiID4gIi9vcHQvbnB0L2Jpbi8uJDIudG1wIjsgaW5zdGFsbCAtbSAwNzU1ICIvb3B0L25wdC9iaW4vLiQyLnRtcCIgIi9vcHQvbnB0L2Jpbi8kMiI7IHJtIC1mICIvb3B0L25wdC9iaW4vLiQyLnRtcCI7IH0KICAgICAgZm9yIGIgaW4gbnB0LXNlcnZlciBucHQtc3VwZXIgbnB0LWhvc3QgbnB0LWp1ZGdlOyBkbwogICAgICAgIFsgLWYgIiRULyRiIiBdICYmIFsgISAtTCAiJFQvJGIiIF0gfHwgeyBzdGVwICJtaXNzaW5nIGJpbmFyeSAkYiI7IGZhbHNlOyB9CiAgICAgICAgdGFrZSAiJFQvJGIiICIkYiIKICAgICAgZG9uZQogICAgICBUQj0iJE5CL2Nsb25lLyRTUElLRS90YXJnZXQtYml0ZXMvcmVsZWFzZS9ucHQtc2VydmVyIgogICAgICBbIC1mICIkVEIiIF0gJiYgWyAhIC1MICIkVEIiIF0gfHwgeyBzdGVwICJtaXNzaW5nIHRoZSBiaXRlcyBidWlsZCBvZiBucHQtc2VydmVyIjsgZmFsc2U7IH0KICAgICAgdGFrZSAiJFRCIiBucHQtc2VydmVyLWJpdGVzCiAgICAgIHNoYTI1NnN1bSAvb3B0L25wdC9iaW4vKiA+ICIkQi9iaW4uc2hhMjU2IgogICAgICBEPSIkTkIvY2xvbmUvJFNQSUtFL3dlYi9kaXN0IgogICAgICBbIC1kICIkRCIgXSAmJiBbICEgLUwgIiREIiBdCiAgICAgIHJ1bnVzZXIgLXUgbnB0LWJ1aWxkIC0tIHRhciAtQyAiJEQiIC1jZiAtIC4gfCB0YXIgLUMgL3Zhci9saWIvbnB0L2Rpc3QgLS1uby1zYW1lLW93bmVyIC0tbm8tc2FtZS1wZXJtaXNzaW9ucyAteGYgLQogICAgICBmaW5kIC92YXIvbGliL25wdC9kaXN0IC10eXBlIGwgLWRlbGV0ZQogICAgICBjaG93biAtUiByb290OnJvb3QgL3Zhci9saWIvbnB0L2Rpc3QKICAgICAgY2htb2QgLVIgYStyWCxnby13IC92YXIvbGliL25wdC9kaXN0CiAgICAgIChjZCAvdmFyL2xpYi9ucHQvZGlzdCAmJiBmaW5kIC4gLXR5cGUgZiAtcHJpbnQwIHwgTENfQUxMPUMgc29ydCAteiB8IHhhcmdzIC0wIHNoYTI1NnN1bSkgPiAiJEIvZGlzdC5zaGEyNTYiCgogICAgICBzdGVwICJ0aGUgaG9zdCBrZXkgbGluZSBmb3IgdGhlIHBhZ2UgaG9zdCAocGxhbi5tZDoyODgtMjkwKSwgcm9vdC1vd25lZCwgMDQ0NCIKICAgICAgcHJpbnRmICdycy5udC5zaGFtYmxlZnJvbnRsaW5lcy5jb20gJXNcbicgIiQoY3V0IC1kJyAnIC1mMS0yIC9ldGMvc3NoL3NzaF9ob3N0X2VkMjU1MTlfa2V5LnB1YikiIFwKICAgICAgICA+IC92YXIvbGliL25wdC9kaXN0L3NzaC1ob3N0LWtleXMudHh0CiAgICAgIGNobW9kIDA0NDQgL3Zhci9saWIvbnB0L2Rpc3Qvc3NoLWhvc3Qta2V5cy50eHQKCiAgICAgIHN0ZXAgInRoZSBwYWdlIGhvc3QncyBzdGFydCAoUS1VNkMtNyk6IG5wdC1ob3N0LnBhdGggc3RhcnRzIG5wdC1ob3N0LnNlcnZpY2Ugb25jZSB0aGUgcHJvZHVjdGlvbiBjaGFpbiBleGlzdHMiCiAgICAgIGluc3RhbGwgLW8gcm9vdCAtZyByb290IC1tIDA2NDQgIiRPL3N5c3RlbWQvaG9zdC5qc29uIiAvZXRjL25wdC9ob3N0Lmpzb24KICAgICAgaW5zdGFsbCAtbyByb290IC1nIHJvb3QgLW0gMDY0NCAiJE8vc3lzdGVtZC9ucHQtaG9zdC5wYXRoIiAiJE8vc3lzdGVtZC9ucHQtaG9zdC5zZXJ2aWNlIiAvZXRjL3N5c3RlbWQvc3lzdGVtLwogICAgICBzeXN0ZW1jdGwgZGFlbW9uLXJlbG9hZAogICAgICBzeXN0ZW1jdGwgZW5hYmxlIC0tbm93IG5wdC1ob3N0LnBhdGgKCiAgICAgIGdpdCAtQyAvb3B0L25wdC9jbG9uZSByZXYtcGFyc2UgSEVBRCA+ICIkQi9oZWFkLnR4dCIKICAgICAgc3RlcCAiYnVpbGQgZG9uZSIKICAgICAgdG91Y2ggIiRCL2J1aWxkLmRvbmUiCnJ1bmNtZDoKICAtIFsvdXNyL2xvY2FsL3NiaW4vbnB0LWZpcnN0Ym9vdF0K"]},{"status":0,"lines":["clone 97063f6415196daf3b927087ac667468f0e51cb7","build 97063f6415196daf3b927087ac667468f0e51cb7"]},{"status":0,"lines":["peers: metrics_src {198.51.100.20}; PermitOpen 198.51.100.20:22; sshd -t ok; reloaded","--- sshd -T (the plan's keys)","logingracetime 20","maxauthtries 3","permitrootlogin no","passwordauthentication no","kbdinteractiveauthentication no","x11forwarding no","gatewayports no","allowtcpforwarding local","allowagentforwarding no","allowstreamlocalforwarding no","allowusers npt","authenticationmethods publickey","permittunnel no","permitopen 198.51.100.20:22","permitlisten none","--- nft list ruleset","table inet npt {","\tset metrics_src {","\t\ttype ipv4_addr","\t\telements = { 198.51.100.20 }","\t}","","\tset quic_off {","\t\ttype inet_service","\t\tflags interval,timeout","\t}","","\tset acme_v4 {","\t\ttype ipv4_addr","\t\tflags timeout","\t}","","\tchain input {","\t\ttype filter hook input priority filter; policy drop;","\t\tct state invalid drop","\t\tct state established,related accept","\t\tiifname \"lo\" accept","\t\ticmpv6 type { packet-too-big, nd-router-advert, nd-neighbor-solicit, nd-neighbor-advert } accept","\t\tudp sport 67 udp dport 68 accept","\t\ttcp dport 22 accept","\t\tudp dport @quic_off ip saddr != @metrics_src drop","\t\tmeta nfproto ipv6 udp dport @quic_off drop","\t\tudp dport 30001-30032 accept","\t\ttcp dport 31000-31032 accept","\t\ttcp dport 9100 ip saddr @metrics_src accept","\t}","","\tchain forward {","\t\ttype filter hook forward priority filter; policy drop;","\t}","","\tchain output {","\t\ttype filter hook output priority filter; policy accept;","\t\tmeta skuid { 2001, 2002 } ip daddr 169.254.169.254 drop","\t\tmeta skuid { 2001, 2002 } ip6 daddr fe80::a9fe:a9fe drop","\t\tmeta skuid 2001 ip daddr 127.0.0.53 drop","\t\tmeta skuid 2001 th dport 53 drop","\t\tct state established,related accept","\t\toifname \"lo\" accept","\t\tmeta skuid 2002 tcp dport 443 ip daddr @acme_v4 accept","\t\tmeta skuid { 2001, 2002 } ct state new drop","\t}","}"]},{"status":0,"lines":[],"append":"npt-lg ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl"},{"status":0,"lines":["2026-12-08T09:22:00Z first step","2026-12-08T09:31:00Z build done"]},{"status":0,"lines":["lg"]},{"status":0,"lines":["npt"]},{"status":0,"lines":["Matching Defaults entries for npt on npt-lg:","    env_reset, !setenv","","User npt may run the following commands on npt-lg:","    (root) NOPASSWD: /usr/local/sbin/npt-ctl ^loadkey (25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])([.](25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9]?[0-9])){3}$, /usr/local/sbin/npt-userdata \"\", /usr/local/sbin/npt-userdata ^head$"]},{"status":0,"lines":["I2Nsb3VkLWNvbmZpZwojIExHJ3MgY2xvdWQtaW5pdCBmb3IgdGhlIG5ldGNvZGUgcHJvb2YgdGVzdCAodTgtYnJpZWYubWQgcmV2IDEuMSwgc2VjdGlvbiAxIEJsb2NrIDE7IHBsYW4ubWQgwqcxMC41KS4gTm8gc2VjcmV0LCBubwojIGFkZHJlc3Mgb2YgdGhlIGRheTsgdW5kZXIgMzIgS2lCLiAvZXRjL25wdC9jb21taXQgbmFtZXMgdGhlIHJ1bidzIGNvZGUgY29tbWl0IFkgKHRoZSBjb21taXQgcGFpciwgY2hvaWNlIDIpLgojIG5wdC1sb2FkJ3Mga2V5IGlzIGluc3RhbGxlZCBhZnRlciBib290IGJ5IGBucHQtY3RsIGxvYWRrZXlgIGludG8gYSByb290LW93bmVkIGZpbGUgKEM0KSwgbmV2ZXIgYnkgY2xvdWQtaW5pdC4Kc3NoX3B3YXV0aDogZmFsc2UKZGlzYWJsZV9yb290OiB0cnVlCnNzaF9nZW5rZXl0eXBlczogW2VkMjU1MTldCnBhY2thZ2VfdXBkYXRlOiB0cnVlCnBhY2thZ2VfdXBncmFkZTogZmFsc2UKcGFja2FnZV9yZWJvb3RfaWZfcmVxdWlyZWQ6IGZhbHNlCnN5c3RlbV9pbmZvOgogIGRlZmF1bHRfdXNlcjoKICAgIG5hbWU6IG5wdAogICAgdWlkOiAyMDAwCiAgICBnZWNvczogbnB0IHJ1biBsb2dpbgogICAgbG9ja19wYXNzd2Q6IHRydWUKICAgIHNoZWxsOiAvYmluL2Jhc2gKICAgIHN1ZG86IG51bGwKdXNlcnM6CiAgLSBkZWZhdWx0CiAgLSB7bmFtZTogbnB0LWJ1aWxkLCB1aWQ6IDIwMDMsIGdlY29zOiBucHQgYnVpbGQsIHNoZWxsOiAvdXNyL3NiaW4vbm9sb2dpbiwgbG9ja19wYXNzd2Q6IHRydWV9CiAgLSB7bmFtZTogbnB0LWxvYWQsIHVpZDogMjAwNCwgZ2Vjb3M6IG5wdCBsb2FkIHJlc3RyaWN0ZWQgbG9naW4sIHNoZWxsOiAvYmluL3NoLCBsb2NrX3Bhc3N3ZDogdHJ1ZSwgaG9tZWRpcjogL3Zhci9saWIvbnB0LWxvYWR9CiMgTEcncyBvd24gd2FsbDogVENQIDIyIGZyb20gYW55IHNvdXJjZSAoZnctbGcgYWRtaXRzIG9ubHkgUlMncyBJUHY0KSBhbmQgSUNNUCBlY2hvIGZvciBQTS0wMDA2LTEyIChmdy1sZyBhZG1pdHMgaXQKIyBvbmx5IGZyb20gaGlzIGhvbWUgYWRkcmVzcykuIE91dGJvdW5kIHN0YXlzIG9wZW46IG5wdC1sb2FkIHJlYWNoZXMgUlMncyBnYW1lIHBvcnRzIGFuZCA5MTAwLgpib290Y21kOgogIC0gfAogICAgbmZ0IC1mIC0gPDwnTkZUJwogICAgZmx1c2ggcnVsZXNldAogICAgdGFibGUgaW5ldCBucHQgewogICAgICBjaGFpbiBpbnB1dCB7CiAgICAgICAgdHlwZSBmaWx0ZXIgaG9vayBpbnB1dCBwcmlvcml0eSBmaWx0ZXI7IHBvbGljeSBkcm9wOwogICAgICAgIGN0IHN0YXRlIGludmFsaWQgZHJvcAogICAgICAgIGN0IHN0YXRlIGVzdGFibGlzaGVkLHJlbGF0ZWQgYWNjZXB0CiAgICAgICAgaWlmbmFtZSAibG8iIGFjY2VwdAogICAgICAgIGljbXB2NiB0eXBlIHsgbmQtcm91dGVyLWFkdmVydCwgbmQtbmVpZ2hib3Itc29saWNpdCwgbmQtbmVpZ2hib3ItYWR2ZXJ0LCBwYWNrZXQtdG9vLWJpZyB9IGFjY2VwdAogICAgICAgIHVkcCBzcG9ydCA2NyB1ZHAgZHBvcnQgNjggYWNjZXB0CiAgICAgICAgdGNwIGRwb3J0IDIyIGFjY2VwdAogICAgICAgIGljbXAgdHlwZSBlY2hvLXJlcXVlc3QgYWNjZXB0CiAgICAgIH0KICAgICAgY2hhaW4gZm9yd2FyZCB7IHR5cGUgZmlsdGVyIGhvb2sgZm9yd2FyZCBwcmlvcml0eSBmaWx0ZXI7IHBvbGljeSBkcm9wOyB9CiAgICAgIGNoYWluIG91dHB1dCB7CiAgICAgICAgdHlwZSBmaWx0ZXIgaG9vayBvdXRwdXQgcHJpb3JpdHkgZmlsdGVyOyBwb2xpY3kgYWNjZXB0OwogICAgICAgIG1ldGEgc2t1aWQgMjAwNCBpcCBkYWRkciAxNjkuMjU0LjE2OS4yNTQgZHJvcAogICAgICAgIG1ldGEgc2t1aWQgMjAwNCBpcDYgZGFkZHIgZmU4MDo6YTlmZTphOWZlIGRyb3AKICAgICAgfQogICAgfQogICAgTkZUCndyaXRlX2ZpbGVzOgogIC0gcGF0aDogL2V0Yy9ucHQvY29tbWl0CiAgICBwZXJtaXNzaW9uczogJzA2NDQnCiAgICBjb250ZW50OiB8CiAgICAgIDk3MDYzZjY0MTUxOTZkYWYzYjkyNzA4N2FjNjY3NDY4ZjBlNTFjYjcKICAtIHBhdGg6IC9ldGMvbnB0L3JvbGUKICAgIHBlcm1pc3Npb25zOiAnMDY0NCcKICAgIGNvbnRlbnQ6IHwKICAgICAgbGcKICAjIG5wdC1sb2FkJ3Mga2V5IGxpdmVzIGluIGEgcm9vdC1vd25lZCBmaWxlICgvZXRjL3NzaC9hdXRob3JpemVkX2tleXMvbnB0LWxvYWQpLCBzbyByb290IG5ldmVyIHdyaXRlcyBhIHBhdGgKICAjIG5wdC1sb2FkIGNhbiB3cml0ZSAoUS1VOC0xIHRlcm0gNCkuCiAgLSBwYXRoOiAvZXRjL3NzaC9zc2hkX2NvbmZpZy5kLzAwLW5wdC5jb25mCiAgICBwZXJtaXNzaW9uczogJzA2NDQnCiAgICBjb250ZW50OiB8CiAgICAgIFBhc3N3b3JkQXV0aGVudGljYXRpb24gbm8KICAgICAgS2JkSW50ZXJhY3RpdmVBdXRoZW50aWNhdGlvbiBubwogICAgICBQZXJtaXRSb290TG9naW4gbm8KICAgICAgQXV0aGVudGljYXRpb25NZXRob2RzIHB1YmxpY2tleQogICAgICBYMTFGb3J3YXJkaW5nIG5vCiAgICAgIEFsbG93QWdlbnRGb3J3YXJkaW5nIG5vCiAgICAgIE1heEF1dGhUcmllcyAzCiAgICAgIExvZ2luR3JhY2VUaW1lIDIwCiAgICAgIEFsbG93VXNlcnMgbnB0IG5wdC1sb2FkCiAgICAgIERpc2FibGVGb3J3YXJkaW5nIHllcwogICAgICBBdXRob3JpemVkS2V5c0ZpbGUgLnNzaC9hdXRob3JpemVkX2tleXMgL2V0Yy9zc2gvYXV0aG9yaXplZF9rZXlzLyV1CiAgLSBwYXRoOiAvZXRjL2FwdC9hcHQuY29uZi5kLzk5LW5wdAogICAgcGVybWlzc2lvbnM6ICcwNjQ0JwogICAgY29udGVudDogfAogICAgICBBUFQ6OlBlcmlvZGljOjpVcGRhdGUtUGFja2FnZS1MaXN0cyAiMCI7CiAgICAgIEFQVDo6UGVyaW9kaWM6OlVuYXR0ZW5kZWQtVXBncmFkZSAiMCI7CiAgICAgIFVuYXR0ZW5kZWQtVXBncmFkZTo6QXV0b21hdGljLVJlYm9vdCAiZmFsc2UiOwogIC0gcGF0aDogL3Vzci9sb2NhbC9zYmluL25wdC1maXJzdGJvb3QKICAgIHBlcm1pc3Npb25zOiAnMDcwMCcKICAgIGNvbnRlbnQ6IHwKICAgICAgIyEvYmluL2Jhc2gKICAgICAgIyBMRydzIGZpcnN0IGJvb3QsIG9uY2UsIGZyb20gcnVuY21kLCBhcyByb290ICh0aGUgc2FtZSBzaGFwZSBhcyBSUydzKS4KICAgICAgc2V0IC1ldW8gcGlwZWZhaWwKICAgICAgdW1hc2sgMDIyCiAgICAgIGV4cG9ydCBQQVRIPS91c3Ivc2JpbjovdXNyL2Jpbjovc2JpbjovYmluIERFQklBTl9GUk9OVEVORD1ub25pbnRlcmFjdGl2ZSBORUVEUkVTVEFSVF9NT0RFPWwKICAgICAgQj0vdmFyL2xpYi9ucHQvYnJpbmd1cAogICAgICBpbnN0YWxsIC1kIC1vIHJvb3QgLWcgcm9vdCAtbSAwNzU1IC92YXIvbGliL25wdCAiJEIiCiAgICAgIHN0ZXAoKSB7IHByaW50ZiAnJXMgJXNcbicgIiQoZGF0ZSAtdSArJVktJW0tJWRUJUg6JU06JVNaKSIgIiQqIiA+PiAiJEIvc3RlcHMubG9nIjsgfQogICAgICB0cmFwICdzdGVwICJGQUlMRUQgYXQgbGluZSAkTElORU5PIjsgdG91Y2ggIiRCL2J1aWxkLmZhaWxlZCInIEVSUgogICAgICBzdGVwICJob3N0LWtleSBmaW5nZXJwcmludHMgdG8gdGhlIGNvbnNvbGUgYmVmb3JlIGFueSBmZXRjaCAoRjEyJ3MgdGVybSk6IC9ldGMvaXNzdWUuZCwgdGhlbiBhZ2V0dHkgLS1yZWxvYWQiCiAgICAgIGluc3RhbGwgLWQgLW8gcm9vdCAtZyByb290IC1tIDA3NTUgL2V0Yy9pc3N1ZS5kICAgIyBVYnVudHUgMjQuMDQgc2hpcHMgbm8gL2V0Yy9pc3N1ZS5kIChTRUMtUjItMSkKICAgICAgeyBlY2hvICJucHQgTEcgaG9zdCBrZXlzIChTSEEyNTYpOiI7IGZvciBrIGluIC9ldGMvc3NoL3NzaF9ob3N0Xypfa2V5LnB1YjsgZG8gc3NoLWtleWdlbiAtbCAtRSBzaGEyNTYgLWYgIiRrIjsgZG9uZTsgfSBcCiAgICAgICAgPiAvZXRjL2lzc3VlLmQvNTAtbnB0LWhvc3RrZXlzLmlzc3VlCiAgICAgIGFnZXR0eSAtLXJlbG9hZCB8fCBzdGVwICJhZ2V0dHkgLS1yZWxvYWQgZmFpbGVkIChyZWNvcmRlZCk7IHRoZSBrZXlzIHNob3cgYXQgdGhlIGNvbnNvbGUncyBuZXh0IHByb21wdCIKICAgICAgQ09NTUlUPSIkKHRyIC1kICdcbicgPCAvZXRjL25wdC9jb21taXQpIgogICAgICBbWyAiJENPTU1JVCIgPX4gXlswLTlhLWZdezQwfSQgXV0gJiYgWyAiJENPTU1JVCIgIT0gMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMCBdIFwKICAgICAgICB8fCB7IHN0ZXAgInRoZSBjb2RlIGNvbW1pdCBpcyBub3QgZmlsbGVkIjsgdG91Y2ggIiRCL2J1aWxkLmZhaWxlZCI7IGV4aXQgMjsgfQogICAgICBSRVBPPWh0dHBzOi8vZ2l0aHViLmNvbS9NZXJnaW5jYW5saS9TaGFtYmxlLUZyb250bGluZXMuZ2l0CiAgICAgIFNQSUtFPXNwaWtlcy9uZXRjb2RlLXByb29mCiAgICAgIE5CPS9ob21lL25wdC1idWlsZAoKICAgICAgc3RlcCAibG9naW4gdXNlciBucHQ6IGl0cyBvd24gZ3JvdXAgb25seTsgbm8gY2xvdWQtaW5pdCBzdWRvIHJ1bGUiCiAgICAgIHJtIC1mIC9ldGMvc3Vkb2Vycy5kLzkwLWNsb3VkLWluaXQtdXNlcnMKICAgICAgZm9yIGcgaW4gJChpZCAtbkcgbnB0KTsgZG8gWyAiJGciID0gbnB0IF0gfHwgZ3Bhc3N3ZCAtZCBucHQgIiRnIiA+L2Rldi9udWxsOyBkb25lCgogICAgICBzdGVwICJ1cGdyYWRlczogc2VjdXJpdHkgb25jZSBub3csIHRoZW4gYXV0b21hdGljIHVwZ3JhZGVzIGFuZCByZWJvb3RzIG9mZiIKICAgICAgc3lzdGVtY3RsIGRpc2FibGUgLS1ub3cgYXB0LWRhaWx5LnRpbWVyIGFwdC1kYWlseS11cGdyYWRlLnRpbWVyIHVuYXR0ZW5kZWQtdXBncmFkZXMuc2VydmljZSB8fCB0cnVlCiAgICAgIHVuYXR0ZW5kZWQtdXBncmFkZSB8fCBzdGVwICJ1bmF0dGVuZGVkLXVwZ3JhZGUgcmV0dXJuZWQgbm9uLXplcm8gKHJlY29yZGVkKSIKCiAgICAgIHN0ZXAgInJvb3Qtb3duZWQgY2xvbmUgYXQgdGhlIGNvZGUgY29tbWl0IgogICAgICBpbnN0YWxsIC1kIC1vIHJvb3QgLWcgcm9vdCAtbSAwNzU1IC9vcHQvbnB0IC9vcHQvbnB0L2JpbgogICAgICBnaXQgaW5pdCAtcSAvb3B0L25wdC9jbG9uZQogICAgICBnaXQgLWMgaHR0cC5sb3dTcGVlZExpbWl0PTEwMDAgLWMgaHR0cC5sb3dTcGVlZFRpbWU9NjAgLUMgL29wdC9ucHQvY2xvbmUgZmV0Y2ggLXEgLS1kZXB0aCAxICIkUkVQTyIgIiRDT01NSVQiCiAgICAgIGdpdCAtQyAvb3B0L25wdC9jbG9uZSBjaGVja291dCAtcSAtLWRldGFjaCBGRVRDSF9IRUFECiAgICAgIFsgIiQoZ2l0IC1DIC9vcHQvbnB0L2Nsb25lIHJldi1wYXJzZSBIRUFEKSIgPSAiJENPTU1JVCIgXQogICAgICBPPS9vcHQvbnB0L2Nsb25lLyRTUElLRS9vcHMKCiAgICAgIHN0ZXAgIndyYXBwZXJzLCBucHQtbG9hZC1jdGwgYW5kIHN1ZG9lcnMgZnJvbSB0aGUgY2xvbmUiCiAgICAgIGluc3RhbGwgLWQgLW0gMDc1NSAvdXNyL2xvY2FsL2xpYi9ucHQgL2V0Yy9zc2gvYXV0aG9yaXplZF9rZXlzCiAgICAgIGluc3RhbGwgLW0gMDY0NCAiJE8vc2Jpbi9ucHQtbGliLnNoIiAvdXNyL2xvY2FsL2xpYi9ucHQvbnB0LWxpYi5zaAogICAgICBmb3IgdyBpbiBucHQtY3RsIG5wdC11c2VyZGF0YTsgZG8gaW5zdGFsbCAtbSAwNzU1ICIkTy9zYmluLyR3IiAiL3Vzci9sb2NhbC9zYmluLyR3IjsgZG9uZQogICAgICBpbnN0YWxsIC1tIDA3NTUgIiRPL3NiaW4vbnB0LWxvYWQtY3RsIiAvdXNyL2xvY2FsL2Jpbi9ucHQtbG9hZC1jdGwKICAgICAgdmlzdWRvIC1jIC1xIC1mICIkTy9zYmluL3N1ZG9lcnMuZC9ucHQtbGciCiAgICAgIGluc3RhbGwgLW0gMDQ0MCAiJE8vc2Jpbi9zdWRvZXJzLmQvbnB0LWxnIiAvZXRjL3N1ZG9lcnMuZC9ucHQKICAgICAgdmlzdWRvIC1jIC1xCgogICAgICBzdGVwICJucHQtbG9hZCdzIGRpcmVjdG9yaWVzIChpdHMgb3duOyByb290LW93bmVkIHBhcmVudCkiCiAgICAgIGluc3RhbGwgLWQgLW8gcm9vdCAtZyByb290IC1tIDA3NTUgL3Zhci9saWIvbnB0LWxvYWQKICAgICAgaW5zdGFsbCAtZCAtbyBucHQtbG9hZCAtZyBucHQtbG9hZCAtbSAwNzAwIC92YXIvbGliL25wdC1sb2FkL3J1biAvdmFyL2xpYi9ucHQtbG9hZC90b2tlbnMgL3Zhci9saWIvbnB0LWxvYWQvbG9ncwoKICAgICAgc3RlcCAidG9vbGNoYWluLCB0aGUgY2xvbmUgYW5kIHRoZSBidWlsZCwgYXMgbnB0LWJ1aWxkIgogICAgICBydW51c2VyIC11IG5wdC1idWlsZCAtLSBlbnYgLWkgSE9NRT0iJE5CIiBQQVRIPS91c3IvYmluOi9iaW4gQ09NTUlUPSIkQ09NTUlUIiBSRVBPPSIkUkVQTyIgXAogICAgICAgIGJhc2ggLWV1byBwaXBlZmFpbCAtcyA8PCdCVUlMRCcgPj4gIiRCL2J1aWxkLmxvZyIgMj4mMQogICAgICBjZCAiJEhPTUUiCiAgICAgIGN1cmwgLS1wcm90byAnPWh0dHBzJyAtLXRsc3YxLjIgLWZzU0wgLS1tYXgtdGltZSA5MDAgLS1yZXRyeSAyIC0tc3BlZWQtbGltaXQgMTAwMCAtLXNwZWVkLXRpbWUgNjAgLW8gcnVzdHVwLWluaXQgXAogICAgICAgIGh0dHBzOi8vc3RhdGljLnJ1c3QtbGFuZy5vcmcvcnVzdHVwL2FyY2hpdmUvMS4yOS4zL3g4Nl82NC11bmtub3duLWxpbnV4LWdudS9ydXN0dXAtaW5pdAogICAgICBlY2hvICJiMWM4Y2IxNGUzMDg4OWU3ZTI5OTllNmI2OWU2MmQ5ZTliOWZmYzBmNGRmODE4MDU2NGQzMDZkOTY4MGU2YzU1ICBydXN0dXAtaW5pdCIgfCBzaGEyNTZzdW0gLWMgLQogICAgICBjaG1vZCAwNzU1IHJ1c3R1cC1pbml0CiAgICAgIC4vcnVzdHVwLWluaXQgLXkgLXEgLS1uby1tb2RpZnktcGF0aCAtLXByb2ZpbGUgbWluaW1hbCAtLWRlZmF1bHQtdG9vbGNoYWluIG5vbmUKICAgICAgZXhwb3J0IFBBVEg9IiRIT01FLy5jYXJnby9iaW46JFBBVEgiCiAgICAgIGdpdCBpbml0IC1xIGNsb25lCiAgICAgIGdpdCAtYyBodHRwLmxvd1NwZWVkTGltaXQ9MTAwMCAtYyBodHRwLmxvd1NwZWVkVGltZT02MCAtQyBjbG9uZSBmZXRjaCAtcSAtLWRlcHRoIDEgIiRSRVBPIiAiJENPTU1JVCIKICAgICAgZ2l0IC1DIGNsb25lIGNoZWNrb3V0IC1xIC0tZGV0YWNoIEZFVENIX0hFQUQKICAgICAgdGVzdCAiJChnaXQgLUMgY2xvbmUgcmV2LXBhcnNlIEhFQUQpIiA9ICIkQ09NTUlUIgogICAgICBjZCBjbG9uZS9zcGlrZXMvbmV0Y29kZS1wcm9vZgogICAgICBydXN0dXAgdG9vbGNoYWluIGluc3RhbGwKICAgICAgY2FyZ28gZmV0Y2ggLS1sb2NrZWQKICAgICAgY2FyZ28gYnVpbGQgLS1sb2NrZWQgLS1vZmZsaW5lIC0tcmVsZWFzZSAtLXdvcmtzcGFjZSAtLWJpbnMKICAgICAgQlVJTEQKICAgICAgcGtpbGwgLXUgbnB0LWJ1aWxkIHx8IHRydWUKCiAgICAgIHN0ZXAgImJpbmFyaWVzLCByZWFkIGFzIHRoZWlyIG93bmVyIG5wdC1idWlsZCBhbmQgaW5zdGFsbGVkIGJ5IHJvb3QgKFNFQy1TQi02KSIKICAgICAgVD0iJE5CL2Nsb25lLyRTUElLRS90YXJnZXQvcmVsZWFzZSIKICAgICAgdGFrZSgpIHsgcnVudXNlciAtdSBucHQtYnVpbGQgLS0gY2F0ICIkMSIgPiAiL29wdC9ucHQvYmluLy4kMi50bXAiOyBpbnN0YWxsIC1tIDA3NTUgIi9vcHQvbnB0L2Jpbi8uJDIudG1wIiAiL29wdC9ucHQvYmluLyQyIjsgcm0gLWYgIi9vcHQvbnB0L2Jpbi8uJDIudG1wIjsgfQogICAgICBmb3IgYiBpbiBucHQtbG9hZCBucHQtYm90czsgZG8KICAgICAgICBbIC1mICIkVC8kYiIgXSAmJiBbICEgLUwgIiRULyRiIiBdIHx8IHsgc3RlcCAibWlzc2luZyBiaW5hcnkgJGIiOyBmYWxzZTsgfQogICAgICAgIHRha2UgIiRULyRiIiAiJGIiCiAgICAgIGRvbmUKICAgICAgc2hhMjU2c3VtIC9vcHQvbnB0L2Jpbi8qID4gIiRCL2Jpbi5zaGEyNTYiCiAgICAgIGdpdCAtQyAvb3B0L25wdC9jbG9uZSByZXYtcGFyc2UgSEVBRCA+ICIkQi9oZWFkLnR4dCIKICAgICAgc3RlcCAiYnVpbGQgZG9uZSIKICAgICAgdG91Y2ggIiRCL2J1aWxkLmRvbmUiCnJ1bmNtZDoKICAtIFsvdXNyL2xvY2FsL3NiaW4vbnB0LWZpcnN0Ym9vdF0K"]},{"status":0,"lines":["ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl npt-rs-to-lg"]},{"status":0,"lines":["256 SHA256:EmYv9mZv9mZv9mZv9mZv9mZv9mZv9mZv9mZv9mZv9mZ npt-rs-to-lg (ED25519)"]},{"status":0,"lines":[]},{"status":0,"lines":["known_hosts lines: 1","read 10r: once"]},{"status":0,"lines":["301"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out absent","r1/bringup/attempts absent","r1/bringup/done absent","r1/bringup/STOP absent","r1/bringup/c5.txt absent","r1/bringup/dist.txt absent","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt absent","r1/bringup/TIMING-INVALID absent","attempts 0","read 12r: none"]},{"status":0,"lines":["process: live","any-block: live","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done absent","r1/bringup/STOP absent","r1/bringup/c5.txt absent","r1/bringup/dist.txt absent","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt absent","r1/bringup/TIMING-INVALID absent","attempts 1","read 12r: live"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done present","r1/bringup/STOP absent","r1/bringup/c5.txt present","r1/bringup/dist.txt present","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt present","r1/bringup/TIMING-INVALID absent","attempts 1","dist.txt: dist: equal to the expected list (3 files)","alone.txt: alone 1: hand-made","read 12r: ended"]},{"status":0,"lines":["btime 1796721720"]},{"status":0,"lines":["r1/bringup/lg-boot.txt absent","read 13r: none"]},{"status":0,"lines":["r1/bringup/lg-boot.txt present","lg-boot.txt: 1796721720","read 13r: ended"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out absent","r1/probe/attempts absent","r1/probe/exit.txt absent","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 0","read 14r: none"]},{"status":0,"lines":["process: live","any-block: live","run-trial.out absent","r1/probe/attempts absent","r1/probe/exit.txt absent","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 0","read 14r: live"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt present","r1/probe/presence.txt present","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 1","probe: attempts","probe: exit.txt","probe: load-02.jsonl","probe: load-02.log","probe: presence.txt","probe: room-02-B1.jsonl","probe: room-02-P0.jsonl","probe: room-02-P1.jsonl","probe: room-02-P2.jsonl","probe: room-02-P3.jsonl","probe: room-02-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02.jsonl","exit.txt: probe exit: nonzero 0","presence.txt: P0: present at both edges","presence.txt: P1: present at both edges","presence.txt: P2: present at both edges","presence.txt: P3: present at both edges","presence.txt: P4: present at both edges","presence.txt: B1: present at both edges","presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: P1 probe_up_window_count 1000000","presence.txt: P1 probe_down_window_count 1000000","presence.txt: P1 probe_window_ns 100000000000","presence.txt: P1 probe_up_window_ns 100000000000","presence.txt: P1 probe_down_window_ns 100000000000","presence.txt: P1 probe_start_timer_slack_ns 1","presence.txt: P1 l2_timer_slack_ns 1","presence.txt: P1 probe_start_sched_policy 1 50","presence.txt: P1 l2_sched_policy 1 50","presence.txt: P1 non_integer_fields 0","read 14r: ended"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt absent","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial present","trial/exit.txt present","trial/presence.txt present","trial/run-trial.out present","trial.tar.gz absent","attempts 1","probe: attempts","trial exit.txt: probe exit: nonzero 0","trial presence.txt: P0: present at both edges","trial presence.txt: P1: present at both edges","trial presence.txt: P2: present at both edges","trial presence.txt: P3: present at both edges","trial presence.txt: P4: present at both edges","trial presence.txt: B1: present at both edges","trial presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: P1 probe_up_window_count 1000000","trial presence.txt: P1 probe_down_window_count 1000000","trial presence.txt: P1 probe_window_ns 100000000000","trial presence.txt: P1 probe_up_window_ns 100000000000","trial presence.txt: P1 probe_down_window_ns 100000000000","trial presence.txt: P1 probe_start_timer_slack_ns 1","trial presence.txt: P1 l2_timer_slack_ns 1","trial presence.txt: P1 probe_start_sched_policy 1 50","trial presence.txt: P1 l2_sched_policy 1 50","trial presence.txt: P1 non_integer_fields 0","read 14r: moved"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt absent","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial present","trial/exit.txt present","trial/presence.txt present","trial/run-trial.out present","trial.tar.gz present","attempts 1","probe: attempts","trial exit.txt: probe exit: nonzero 0","trial presence.txt: P0: present at both edges","trial presence.txt: P1: present at both edges","trial presence.txt: P2: present at both edges","trial presence.txt: P3: present at both edges","trial presence.txt: P4: present at both edges","trial presence.txt: B1: present at both edges","trial presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: P1 probe_up_window_count 1000000","trial presence.txt: P1 probe_down_window_count 1000000","trial presence.txt: P1 probe_window_ns 100000000000","trial presence.txt: P1 probe_up_window_ns 100000000000","trial presence.txt: P1 probe_down_window_ns 100000000000","trial presence.txt: P1 probe_start_timer_slack_ns 1","trial presence.txt: P1 l2_timer_slack_ns 1","trial presence.txt: P1 probe_start_sched_policy 1 50","trial presence.txt: P1 l2_sched_policy 1 50","trial presence.txt: P1 non_integer_fields 0","read 14r: moved"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt present","r1/probe/presence.txt present","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial present","trial/exit.txt present","trial/presence.txt present","trial/run-trial.out present","trial.tar.gz present","attempts 2","probe: attempts","probe: exit.txt","probe: load-02-a2.jsonl","probe: load-02-a2.log","probe: presence.txt","probe: room-02-a2-B1.jsonl","probe: room-02-a2-P0.jsonl","probe: room-02-a2-P1.jsonl","probe: room-02-a2-P2.jsonl","probe: room-02-a2-P3.jsonl","probe: room-02-a2-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02-a2.jsonl","exit.txt: probe exit: nonzero 0","presence.txt: P0: present at both edges","presence.txt: P1: present at both edges","presence.txt: P2: present at both edges","presence.txt: P3: present at both edges","presence.txt: P4: present at both edges","presence.txt: B1: present at both edges","presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: P1 probe_up_window_count 1000000","presence.txt: P1 probe_down_window_count 1000000","presence.txt: P1 probe_window_ns 100000000000","presence.txt: P1 probe_up_window_ns 100000000000","presence.txt: P1 probe_down_window_ns 100000000000","presence.txt: P1 probe_start_timer_slack_ns 1","presence.txt: P1 l2_timer_slack_ns 1","presence.txt: P1 probe_start_sched_policy 1 50","presence.txt: P1 l2_sched_policy 1 50","presence.txt: P1 non_integer_fields 0","trial exit.txt: probe exit: nonzero 0","trial presence.txt: P0: present at both edges","trial presence.txt: P1: present at both edges","trial presence.txt: P2: present at both edges","trial presence.txt: P3: present at both edges","trial presence.txt: P4: present at both edges","trial presence.txt: B1: present at both edges","trial presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: P1 probe_up_window_count 1000000","trial presence.txt: P1 probe_down_window_count 1000000","trial presence.txt: P1 probe_window_ns 100000000000","trial presence.txt: P1 probe_up_window_ns 100000000000","trial presence.txt: P1 probe_down_window_ns 100000000000","trial presence.txt: P1 probe_start_timer_slack_ns 1","trial presence.txt: P1 l2_timer_slack_ns 1","trial presence.txt: P1 probe_start_sched_policy 1 50","trial presence.txt: P1 l2_sched_policy 1 50","trial presence.txt: P1 non_integer_fields 0","read 14r: moved"]},{"status":0,"lines":["ccf24d3628d078b5bfd12058bb4fc707354a553b54eb8ba8951b7181f3e2c094  trial.tar.gz","a53315f5a3fbcbb63e3a48aa786c9bd410355052f00b15fe1ce188fe3a0c67f2  trial/presence.txt","f8194b5f9a03d9bc52b14fcc6bd41517cda6f71d3766c088e96aa00d5eccb28e  trial/exit.txt"]},{"status":1,"lines":["ccf24d3628d078b5bfd12058bb4fc707354a553b54eb8ba8951b7181f3e2c094  trial.tar.gz","cb4905469a08b0e8396dce85f5f9e12569f6cb85446bfc1227aea2bbeb465f43  r1/probe/presence.txt","f8194b5f9a03d9bc52b14fcc6bd41517cda6f71d3766c088e96aa00d5eccb28e  r1/probe/exit.txt"]},{"status":0,"lines":["process: none","any-block: none","r1/chain/server.chain.log absent","r1/chain/server.ended absent","read 16r: none"]},{"status":0,"lines":["process: live","any-block: live","r1/chain/server.chain.log present","r1/chain/server.ended absent","read 16r: live"]},{"status":0,"lines":["process: none","any-block: none","r1/chain/server.chain.log present","r1/chain/server.ended present","read 16r: ended"]},{"status":0,"lines":["chain server started on RS (pid 4242); it holds its rooms itself; read it with `r1.sh chain-status`"]},{"status":0,"lines":["headers      done","probe        done","calibrate    running","starts       pending","ds-selftest  pending","s14          pending","bites        pending"]},{"status":0,"lines":["headers      done","probe        done","calibrate    done","starts       done","ds-selftest  done","s14          running","bites        pending"]},{"status":0,"lines":["headers      done","probe        done","calibrate    done","starts       done","ds-selftest  done","s14          done","bites        pending","/var/lib/npt/results/r1/chain/server.ended"]},{"status":0,"lines":["","Pinging 198.51.100.20 with 32 bytes of data:","Reply from 198.51.100.20: bytes=32 time=21ms TTL=52","","Ping statistics for 198.51.100.20:","    Packets: Sent = 100, Received = 100, Lost = 0 (0% loss),","Approximate round trip times in milli-seconds:","    Minimum = 20ms, Maximum = 25ms, Average = 21ms"]},{"status":0,"lines":["process: none","any-block: none","r1/chain/bites.chain.log absent","r1/chain/bites.ended absent","read 18r: none"]},{"status":0,"lines":["process: live","any-block: live","r1/chain/bites.chain.log present","r1/chain/bites.ended absent","read 18r: live"]},{"status":0,"lines":["process: none","any-block: none","r1/chain/bites.chain.log present","r1/chain/bites.ended present","read 18r: ended"]},{"status":0,"lines":["chain bites started on RS (pid 4242); it holds its rooms itself; read it with `r1.sh chain-status`"]},{"status":0,"lines":["process: none","any-block: none","run-collect.out absent","run-collect-2.out absent","r1/collect absent","r1/collect/judge.txt absent","r1/collect/tarball.sha256 absent","r1.tar.gz absent","read 19r: none"]},{"status":0,"lines":["process: live","any-block: live","run-collect.out absent","run-collect-2.out absent","r1/collect absent","r1/collect/judge.txt absent","r1/collect/tarball.sha256 absent","r1.tar.gz absent","read 19r: live"]},{"status":0,"lines":["process: none","any-block: none","run-collect.out present","run-collect-2.out absent","r1/collect present","r1/collect/judge.txt present","r1/collect/tarball.sha256 present","r1.tar.gz present","tarball.sha256: d6a9cd7a74e3c60f0e44dd4fb5ba1cda4cd19b03003a2a0e2923ad261331a6c5  /var/lib/npt/results/r1.tar.gz","read 19r: ended"]},{"status":0,"lines":["020af70bbbd830f4b6e63a557cc87cc447eb197f0f45811fb5bbc82c14fa692b  collect/judge.txt","8475476013cb1c77cfb77c933b2c74cc4f8f0a805ae833b838c14b7c4738f90f  collect/verdicts.json","496a19e86d1bad47fbde71b992c46ec3b479cd4de727b85b70a629c9be05eefc  collect/lg-cpu.txt","7ed1553e35730a2f2f3837948cab7d3b9f883bf342db808f22fd350a95d9ed76  collect/tarball.sha256","cb4905469a08b0e8396dce85f5f9e12569f6cb85446bfc1227aea2bbeb465f43  probe/presence.txt","b65a1c7a85b6fcce39b5c76473c28ae456ab22affac76c43f8aaa8eabe69bed5  ds-selftest/ws_split.txt","f43847648772b56854a462b5d074e5a49a32bb9d737a3976fbdd0a605e447520  bringup/facts.txt","c8c3ef12d154079de39ce2f3d694d1a21b8711200e075aca180d7167ec449260  s14/kernel.txt","4b2930007a6a939d02f5d24419c8e17a19fbf18658815b9a7e18fcbb6d33107f  s14/server-run1.json","58d86b20e83bf95b7f897678f1ad9871dc6a82285ec646dfcac47eaab456236b  s14/bursts-run1.json","51eb84b13f6f2877d4d379f61505fa5fc5fef42dadd1c9ca6acabab9a8908b69  s14/client-run1.json","7d0728fb0cfeb0f09afcd9736a4e5b5a114c287b71f143196e5e3c5b385bbd4a  s14/server-run2.json","3d4fdf6c3fb6bfcda6d233f78ecbc1c643edbe9d38be3af96677f13d991b3cfd  s14/bursts-run2.json","b1f226ed20ceef8d1f807b57d3bef336a4d5a9cf67fe14739d5784d18b7b38a0  s14/client-run2.json","4bb116c5ff03a419daad0b544393a24419b0d95b57b5d7e57bedd36c57826f69  s14/server-run3.json","0ac05d406ae3ef294865c38bb947170ca8d740225c33d83da39c860334415ae5  s14/bursts-run3.json","f0d2ebb58efce84b927d0bd13d4e5626134ac3495dce973a34ff227e8d26ec53  s14/client-run3.json","395f4b22cfe8734a970c275dd257a00173bf295a21e8a0126401c6473d3ffae5  s14/summary.txt"]},{"status":1,"lines":["5417b42757d1f49fc5b43162f0fb3af4983259777b59cc873f2e8c6ceed3d2f1  bringup.tar.gz","f43847648772b56854a462b5d074e5a49a32bb9d737a3976fbdd0a605e447520  r1/bringup/facts.txt"]},{"status":0,"lines":[],"file":"the counted run's tarball (a stand-in)\n"},{"status":0,"lines":[],"file":"the trial's tarball (a stand-in)\n"},{"status":0,"lines":[],"file":"bring-up's tarball (a stand-in)\n"},{"status":0,"lines":[],"file":"judge: R1, 41 marks read, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"marks\":41,\"fail\":0}\n"},{"status":0,"lines":[],"file":"LG CPU, permille of the machine (a stand-in)\nheaders/load-01.jsonl: all 48 giving: 600 s (sec 1 to 600), peak 412, mean 380; every second: 640 s (600 measured), peak 412, mean 371\n"},{"status":0,"lines":[],"file":"d6a9cd7a74e3c60f0e44dd4fb5ba1cda4cd19b03003a2a0e2923ad261331a6c5  /var/lib/npt/results/r1.tar.gz\n"},{"status":0,"lines":[],"file":"P0: present at both edges\nP1: present at both edges\nP2: present at both edges\nP3: present at both edges\nP4: present at both edges\nB1: present at both edges\nreport P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0\n"},{"status":0,"lines":[],"file":"ws_split: 48 rooms, 0 split\n"},{"status":0,"lines":[],"file":"facts: kernel 6.8, 4 vCPUs, alone 1\n"},{"status":0,"lines":[],"file":"uname_r 6.8.0-49-generic\nmessages 28500\nruns 3\ntcp_congestion_control cubic\nqdisc netem 8001: root refcnt 2 limit 1000 delay 50ms loss 2%\nqdisc netem 8002: root refcnt 2 limit 1000 delay 50ms\n"},{"status":0,"lines":[],"file":"{\"run\":1,\"side\":\"server\",\"delivered\":28500,\"messages\":28500}\n"},{"status":0,"lines":[],"file":"{\"run\":1,\"bursts\":34,\"len_ms\":1000}\n"},{"status":0,"lines":[],"file":"{\"run\":1,\"side\":\"client\",\"cc_client\":\"cubic\",\"rtt_us\":100500}\n"},{"status":0,"lines":[],"file":"{\"run\":2,\"side\":\"server\",\"delivered\":28500,\"messages\":28500}\n"},{"status":0,"lines":[],"file":"{\"run\":2,\"bursts\":34,\"len_ms\":1000}\n"},{"status":0,"lines":[],"file":"{\"run\":2,\"side\":\"client\",\"cc_client\":\"cubic\",\"rtt_us\":100500}\n"},{"status":0,"lines":[],"file":"{\"run\":3,\"side\":\"server\",\"delivered\":28500,\"messages\":28500}\n"},{"status":0,"lines":[],"file":"{\"run\":3,\"bursts\":34,\"len_ms\":1000}\n"},{"status":0,"lines":[],"file":"{\"run\":3,\"side\":\"client\",\"cc_client\":\"cubic\",\"rtt_us\":100500}\n"},{"status":0,"lines":[],"file":"run1: delivered 28500 of 28500; 0 steady episodes: judged\nrun2: delivered 28500 of 28500; 0 steady episodes: judged\nrun3: delivered 28500 of 28500; 0 steady episodes: judged\n"},{"status":0,"lines":[],"file":"P0: present at both edges\nP1: present at both edges\nP2: present at both edges\nP3: present at both edges\nP4: present at both edges\nB1: present at both edges\nreport P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0\nP1 non_integer_fields 0\n"},{"status":0,"lines":[],"file":"probe exit: nonzero 0\n"},{"status":0,"lines":["24.04"]},{"status":0,"lines":["{\"Status\":0,\"Answer\":[{\"type\":1,\"data\":\"203.0.113.9\"}]}"]},{"status":255,"lines":[]},{"status":0,"lines":["btime 1796721661"],"rsClock":true},{"status":0,"lines":["26.04"]},{"status":0,"lines":["2026-12-08T09:21:00Z FAILED at line 40"]},{"status":0,"lines":["I2Nsb3VkLWNvbmZpZwojIFJTJ3MgY2xvdWQtaW5pdCBmb3IgdGhlIG5ldGNvZGUgcHJvb2YgdGVzdCAodTgtYnJpZWYubWQgcmV2IDEuMSwgc2VjdGlvbiAxIEJsb2NrIDE7IHBsYW4ubWQgwqcxMC41IGFzIE5QVC1UUklNIHRyaW1zCiMgaXQpLiBJdCBob2xkcyBubyBzZWNyZXQgYW5kIG5vIGFkZHJlc3Mgb2YgdGhlIGRheSAocGxhbi5tZDoxMTc5KTsgaXQgc3RheXMgdW5kZXIgMzIgS2lCIChvcHMvdGVzdHMvY2xvdWRpbml0LnRlc3QubWpzKS4KIyBDb21taXQgcGFpciAodGhlIGJyaWVmJ3MgY2hvaWNlIDIpOiAvZXRjL25wdC9jb21taXQgYmVsb3cgbmFtZXMgdGhlIHJ1bidzIGNvZGUgY29tbWl0IFk7IHRoaXMgZmlsZSBsaXZlcyBhdCBYID0gWSBwbHVzCiMgdGhhdCBsaW5lLCBhbmQgdGhlIHJhdyBVUkwgcGFzdGVkIGF0IGNyZWF0aW9uIG5hbWVzIFguIFRoZSB3cmFwcGVycyBjb21lIGZyb20gYSByb290LW93bmVkIGNsb25lIG9mIFksIG5ldmVyIGlubGluZS4Kc3NoX3B3YXV0aDogZmFsc2UKZGlzYWJsZV9yb290OiB0cnVlCnNzaF9nZW5rZXl0eXBlczogW2VkMjU1MTldCnBhY2thZ2VfdXBkYXRlOiB0cnVlCnBhY2thZ2VfdXBncmFkZTogZmFsc2UKcGFja2FnZV9yZWJvb3RfaWZfcmVxdWlyZWQ6IGZhbHNlCnBhY2thZ2VzOiBbYmluZDktZG5zdXRpbHMsIHRjcGR1bXBdCnN5c3RlbV9pbmZvOgogIGRlZmF1bHRfdXNlcjoKICAgIG5hbWU6IG5wdAogICAgdWlkOiAyMDAwCiAgICBnZWNvczogbnB0IHJ1biBsb2dpbgogICAgbG9ja19wYXNzd2Q6IHRydWUKICAgIHNoZWxsOiAvYmluL2Jhc2gKICAgIHN1ZG86IG51bGwKdXNlcnM6CiAgLSBkZWZhdWx0CiAgLSB7bmFtZTogbnB0LXJvb20sIHVpZDogMjAwMSwgZ2Vjb3M6IG5wdCByb29tcywgc2hlbGw6IC91c3Ivc2Jpbi9ub2xvZ2luLCBsb2NrX3Bhc3N3ZDogdHJ1ZSwgbm9fY3JlYXRlX2hvbWU6IHRydWV9CiAgLSB7bmFtZTogbnB0LWhvc3QsIHVpZDogMjAwMiwgZ2Vjb3M6IG5wdCBwYWdlIGhvc3QgYW5kIEFDTUUsIHNoZWxsOiAvdXNyL3NiaW4vbm9sb2dpbiwgbG9ja19wYXNzd2Q6IHRydWUsIG5vX2NyZWF0ZV9ob21lOiB0cnVlfQogIC0ge25hbWU6IG5wdC1idWlsZCwgdWlkOiAyMDAzLCBnZWNvczogbnB0IGJ1aWxkLCBzaGVsbDogL3Vzci9zYmluL25vbG9naW4sIGxvY2tfcGFzc3dkOiB0cnVlfQojIFRoZSBWTSdzIG93biB3YWxsLCBsb2FkZWQgYmVmb3JlIGFueSBzZXJ2aWNlIChwbGFuLm1kOjkyNi05NDEgYXMgdGhlIHJlLXBsYW4gdHJpbXMgaXQpLiBUQ1AgMjIgYW5kIHRoZSBnYW1lIHJhbmdlcwojIGFyZSBhY2NlcHRlZCBmcm9tIGFueSBzb3VyY2UgYmVjYXVzZSB0aGUgSGV0em5lciBmaXJld2FsbCBob2xkcyB0aGUgLzMycyAoUS1VOC0yOyByMS5zaCBicmluZ3VwIHByb3ZlcyBpdCwgQzUpLgojIFRoZSByb29tIGFuZCBob3N0IHVzZXJzIGFyZSBuYW1lZCBieSB1aWQgKDIwMDEgbnB0LXJvb20sIDIwMDIgbnB0LWhvc3QpOiBib290Y21kIHJ1bnMgYmVmb3JlIHRoZSB1c2VycyBleGlzdC4KYm9vdGNtZDoKICAtIHwKICAgIG5mdCAtZiAtIDw8J05GVCcKICAgIGZsdXNoIHJ1bGVzZXQKICAgIHRhYmxlIGluZXQgbnB0IHsKICAgICAgc2V0IG1ldHJpY3Nfc3JjIHsgdHlwZSBpcHY0X2FkZHI7IH0KICAgICAgc2V0IHF1aWNfb2ZmIHsgdHlwZSBpbmV0X3NlcnZpY2U7IGZsYWdzIGludGVydmFsLCB0aW1lb3V0OyB9CiAgICAgIHNldCBhY21lX3Y0IHsgdHlwZSBpcHY0X2FkZHI7IGZsYWdzIHRpbWVvdXQ7IH0KICAgICAgY2hhaW4gaW5wdXQgewogICAgICAgIHR5cGUgZmlsdGVyIGhvb2sgaW5wdXQgcHJpb3JpdHkgZmlsdGVyOyBwb2xpY3kgZHJvcDsKICAgICAgICBjdCBzdGF0ZSBpbnZhbGlkIGRyb3AKICAgICAgICBjdCBzdGF0ZSBlc3RhYmxpc2hlZCxyZWxhdGVkIGFjY2VwdAogICAgICAgIGlpZm5hbWUgImxvIiBhY2NlcHQKICAgICAgICBpY21wdjYgdHlwZSB7IG5kLXJvdXRlci1hZHZlcnQsIG5kLW5laWdoYm9yLXNvbGljaXQsIG5kLW5laWdoYm9yLWFkdmVydCwgcGFja2V0LXRvby1iaWcgfSBhY2NlcHQKICAgICAgICB1ZHAgc3BvcnQgNjcgdWRwIGRwb3J0IDY4IGFjY2VwdAogICAgICAgIHRjcCBkcG9ydCAyMiBhY2NlcHQKICAgICAgICB1ZHAgZHBvcnQgQHF1aWNfb2ZmIGlwIHNhZGRyICE9IEBtZXRyaWNzX3NyYyBkcm9wCiAgICAgICAgbWV0YSBuZnByb3RvIGlwdjYgdWRwIGRwb3J0IEBxdWljX29mZiBkcm9wCiAgICAgICAgdWRwIGRwb3J0IDMwMDAxLTMwMDMyIGFjY2VwdAogICAgICAgIHRjcCBkcG9ydCAzMTAwMC0zMTAzMiBhY2NlcHQKICAgICAgICB0Y3AgZHBvcnQgOTEwMCBpcCBzYWRkciBAbWV0cmljc19zcmMgYWNjZXB0CiAgICAgIH0KICAgICAgY2hhaW4gZm9yd2FyZCB7IHR5cGUgZmlsdGVyIGhvb2sgZm9yd2FyZCBwcmlvcml0eSBmaWx0ZXI7IHBvbGljeSBkcm9wOyB9CiAgICAgIGNoYWluIG91dHB1dCB7CiAgICAgICAgdHlwZSBmaWx0ZXIgaG9vayBvdXRwdXQgcHJpb3JpdHkgZmlsdGVyOyBwb2xpY3kgYWNjZXB0OwogICAgICAgIG1ldGEgc2t1aWQgeyAyMDAxLCAyMDAyIH0gaXAgZGFkZHIgMTY5LjI1NC4xNjkuMjU0IGRyb3AKICAgICAgICBtZXRhIHNrdWlkIHsgMjAwMSwgMjAwMiB9IGlwNiBkYWRkciBmZTgwOjphOWZlOmE5ZmUgZHJvcAogICAgICAgIG1ldGEgc2t1aWQgMjAwMSBpcCBkYWRkciAxMjcuMC4wLjUzIGRyb3AKICAgICAgICBtZXRhIHNrdWlkIDIwMDEgdGggZHBvcnQgNTMgZHJvcAogICAgICAgIGN0IHN0YXRlIGVzdGFibGlzaGVkLHJlbGF0ZWQgYWNjZXB0CiAgICAgICAgb2lmbmFtZSAibG8iIGFjY2VwdAogICAgICAgIG1ldGEgc2t1aWQgMjAwMiB0Y3AgZHBvcnQgNDQzIGlwIGRhZGRyIEBhY21lX3Y0IGFjY2VwdAogICAgICAgIG1ldGEgc2t1aWQgeyAyMDAxLCAyMDAyIH0gY3Qgc3RhdGUgbmV3IGRyb3AKICAgICAgfQogICAgfQogICAgTkZUCndyaXRlX2ZpbGVzOgogIC0gcGF0aDogL2V0Yy9ucHQvY29tbWl0CiAgICBwZXJtaXNzaW9uczogJzA2NDQnCiAgICBjb250ZW50OiB8CiAgICAgIDk3MDYzZjY0MTUxOTZkYWYzYjkyNzA4N2FjNjY3NDY4ZjBlNTFjYjcKICAtIHBhdGg6IC9ldGMvbnB0L3JvbGUKICAgIHBlcm1pc3Npb25zOiAnMDY0NCcKICAgIGNvbnRlbnQ6IHwKICAgICAgcnMKICAjIHNzaGQga2VlcHMgdGhlIGZpcnN0IHZhbHVlIGl0IHJlYWRzLCBhbmQgdGhlc2Ugc29ydCBiZWZvcmUgNTAtY2xvdWQtaW5pdC5jb25mIGFuZCA2MC1jbG91ZGltZy1zZXR0aW5ncy5jb25mCiAgIyAocGxhbi5tZDoxMTUwLTExNTUpLiAwMC1ucHQtb3Blbi5jb25mIHNvcnRzIGJlZm9yZSAwMC1ucHQuY29uZjsgYG5wdC1jdGwgcGVlcnNgIHJld3JpdGVzIGl0IHdpdGggTEcncyBwb3J0IDIyLgogIC0gcGF0aDogL2V0Yy9zc2gvc3NoZF9jb25maWcuZC8wMC1ucHQuY29uZgogICAgcGVybWlzc2lvbnM6ICcwNjQ0JwogICAgY29udGVudDogfAogICAgICBQYXNzd29yZEF1dGhlbnRpY2F0aW9uIG5vCiAgICAgIEtiZEludGVyYWN0aXZlQXV0aGVudGljYXRpb24gbm8KICAgICAgUGVybWl0Um9vdExvZ2luIG5vCiAgICAgIEF1dGhlbnRpY2F0aW9uTWV0aG9kcyBwdWJsaWNrZXkKICAgICAgWDExRm9yd2FyZGluZyBubwogICAgICBBbGxvd0FnZW50Rm9yd2FyZGluZyBubwogICAgICBNYXhBdXRoVHJpZXMgMwogICAgICBMb2dpbkdyYWNlVGltZSAyMAogICAgICBBbGxvd1VzZXJzIG5wdAogICAgICBBbGxvd1RjcEZvcndhcmRpbmcgbG9jYWwKICAgICAgUGVybWl0TGlzdGVuIG5vbmUKICAgICAgQWxsb3dTdHJlYW1Mb2NhbEZvcndhcmRpbmcgbm8KICAgICAgUGVybWl0VHVubmVsIG5vCiAgICAgIEdhdGV3YXlQb3J0cyBubwogIC0gcGF0aDogL2V0Yy9zc2gvc3NoZF9jb25maWcuZC8wMC1ucHQtb3Blbi5jb25mCiAgICBwZXJtaXNzaW9uczogJzA2NDQnCiAgICBjb250ZW50OiB8CiAgICAgIFBlcm1pdE9wZW4gbm9uZQogIC0gcGF0aDogL2V0Yy9hcHQvYXB0LmNvbmYuZC85OS1ucHQKICAgIHBlcm1pc3Npb25zOiAnMDY0NCcKICAgIGNvbnRlbnQ6IHwKICAgICAgQVBUOjpQZXJpb2RpYzo6VXBkYXRlLVBhY2thZ2UtTGlzdHMgIjAiOwogICAgICBBUFQ6OlBlcmlvZGljOjpVbmF0dGVuZGVkLVVwZ3JhZGUgIjAiOwogICAgICBVbmF0dGVuZGVkLVVwZ3JhZGU6OkF1dG9tYXRpYy1SZWJvb3QgImZhbHNlIjsKICAtIHBhdGg6IC91c3IvbG9jYWwvc2Jpbi9ucHQtZmlyc3Rib290CiAgICBwZXJtaXNzaW9uczogJzA3MDAnCiAgICBjb250ZW50OiB8CiAgICAgICMhL2Jpbi9iYXNoCiAgICAgICMgUlMncyBmaXJzdCBib290LCBvbmNlLCBmcm9tIHJ1bmNtZCwgYXMgcm9vdC4gRWFjaCBzdGVwIGlzIGxvZ2dlZDsgYW55IGZhaWx1cmUgd3JpdGVzIGJ1aWxkLmZhaWxlZCwgd2hpY2gKICAgICAgIyBgcjEuc2ggYnJpbmd1cGAgcmVmdXNlcy4gQnVpbGRzIHJ1biBhcyBucHQtYnVpbGQ7IHJvb3QgaW5zdGFsbHMgb25seSByZWd1bGFyIGZpbGVzIGl0IGNoZWNrZWQuCiAgICAgIHNldCAtZXVvIHBpcGVmYWlsCiAgICAgIHVtYXNrIDAyMgogICAgICBleHBvcnQgUEFUSD0vdXNyL3NiaW46L3Vzci9iaW46L3NiaW46L2JpbiBERUJJQU5fRlJPTlRFTkQ9bm9uaW50ZXJhY3RpdmUgTkVFRFJFU1RBUlRfTU9ERT1sCiAgICAgIEI9L3Zhci9saWIvbnB0L2JyaW5ndXAKICAgICAgaW5zdGFsbCAtZCAtbyByb290IC1nIHJvb3QgLW0gMDc1NSAvdmFyL2xpYi9ucHQgIiRCIgogICAgICBzdGVwKCkgeyBwcmludGYgJyVzICVzXG4nICIkKGRhdGUgLXUgKyVZLSVtLSVkVCVIOiVNOiVTWikiICIkKiIgPj4gIiRCL3N0ZXBzLmxvZyI7IH0KICAgICAgdHJhcCAnc3RlcCAiRkFJTEVEIGF0IGxpbmUgJExJTkVOTyI7IHRvdWNoICIkQi9idWlsZC5mYWlsZWQiJyBFUlIKICAgICAgc3RlcCAiaG9zdC1rZXkgZmluZ2VycHJpbnRzIHRvIHRoZSBjb25zb2xlIGJlZm9yZSBhbnkgZmV0Y2ggKEYxMidzIHRlcm0pOiAvZXRjL2lzc3VlLmQsIHRoZW4gYWdldHR5IC0tcmVsb2FkIgogICAgICBpbnN0YWxsIC1kIC1vIHJvb3QgLWcgcm9vdCAtbSAwNzU1IC9ldGMvaXNzdWUuZCAgICMgVWJ1bnR1IDI0LjA0IHNoaXBzIG5vIC9ldGMvaXNzdWUuZCAoU0VDLVIyLTEpCiAgICAgIHsgZWNobyAibnB0IFJTIGhvc3Qga2V5cyAoU0hBMjU2KToiOyBmb3IgayBpbiAvZXRjL3NzaC9zc2hfaG9zdF8qX2tleS5wdWI7IGRvIHNzaC1rZXlnZW4gLWwgLUUgc2hhMjU2IC1mICIkayI7IGRvbmU7IH0gXAogICAgICAgID4gL2V0Yy9pc3N1ZS5kLzUwLW5wdC1ob3N0a2V5cy5pc3N1ZQogICAgICBhZ2V0dHkgLS1yZWxvYWQgfHwgc3RlcCAiYWdldHR5IC0tcmVsb2FkIGZhaWxlZCAocmVjb3JkZWQpOyB0aGUga2V5cyBzaG93IGF0IHRoZSBjb25zb2xlJ3MgbmV4dCBwcm9tcHQiCiAgICAgIENPTU1JVD0iJCh0ciAtZCAnXG4nIDwgL2V0Yy9ucHQvY29tbWl0KSIKICAgICAgW1sgIiRDT01NSVQiID1+IF5bMC05YS1mXXs0MH0kIF1dICYmIFsgIiRDT01NSVQiICE9IDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAgXSBcCiAgICAgICAgfHwgeyBzdGVwICJ0aGUgY29kZSBjb21taXQgaXMgbm90IGZpbGxlZCI7IHRvdWNoICIkQi9idWlsZC5mYWlsZWQiOyBleGl0IDI7IH0KICAgICAgUkVQTz1odHRwczovL2dpdGh1Yi5jb20vTWVyZ2luY2FubGkvU2hhbWJsZS1Gcm9udGxpbmVzLmdpdAogICAgICBTUElLRT1zcGlrZXMvbmV0Y29kZS1wcm9vZgogICAgICBOQj0vaG9tZS9ucHQtYnVpbGQKCiAgICAgIHN0ZXAgImxvZ2luIHVzZXIgbnB0OiBpdHMgb3duIGdyb3VwIG9ubHk7IG5vIGNsb3VkLWluaXQgc3VkbyBydWxlIgogICAgICBybSAtZiAvZXRjL3N1ZG9lcnMuZC85MC1jbG91ZC1pbml0LXVzZXJzCiAgICAgIGZvciBnIGluICQoaWQgLW5HIG5wdCk7IGRvIFsgIiRnIiA9IG5wdCBdIHx8IGdwYXNzd2QgLWQgbnB0ICIkZyIgPi9kZXYvbnVsbDsgZG9uZQoKICAgICAgc3RlcCAidXBncmFkZXM6IHNlY3VyaXR5IG9uY2Ugbm93LCB0aGVuIGF1dG9tYXRpYyB1cGdyYWRlcyBhbmQgcmVib290cyBvZmYiCiAgICAgIHN5c3RlbWN0bCBkaXNhYmxlIC0tbm93IGFwdC1kYWlseS50aW1lciBhcHQtZGFpbHktdXBncmFkZS50aW1lciB1bmF0dGVuZGVkLXVwZ3JhZGVzLnNlcnZpY2UgfHwgdHJ1ZQogICAgICB1bmF0dGVuZGVkLXVwZ3JhZGUgfHwgc3RlcCAidW5hdHRlbmRlZC11cGdyYWRlIHJldHVybmVkIG5vbi16ZXJvIChyZWNvcmRlZCkiCiAgICAgIGNvbW1hbmQgLXYgZGlnIHRjcGR1bXAgPiAvZGV2L251bGwgfHwgeyBzdGVwICJkaWcgb3IgdGNwZHVtcCBtaXNzaW5nOiB0aGUgcGFja2FnZXMgbW9kdWxlIGZhaWxlZCAoSU5GLVNCLTgpIjsgZmFsc2U7IH0KCiAgICAgIHN0ZXAgIm5ldGVtIChTMTQpIgogICAgICBpZiBtb2Rwcm9iZSBzY2hfbmV0ZW07IHRoZW4gZWNobyAiaW4gdGhlIGltYWdlIiA+ICIkQi9uZXRlbS50eHQiCiAgICAgIGVsaWYgYXB0LWdldCBpbnN0YWxsIC15ICJsaW51eC1tb2R1bGVzLWV4dHJhLSQodW5hbWUgLXIpIiAmJiBtb2Rwcm9iZSBzY2hfbmV0ZW07IHRoZW4KICAgICAgICBlY2hvICJsaW51eC1tb2R1bGVzLWV4dHJhLSQodW5hbWUgLXIpIiA+ICIkQi9uZXRlbS50eHQiCiAgICAgIGVsc2UgZWNobyAibWlzc2luZyIgPiAiJEIvbmV0ZW0udHh0IjsgZmkKCiAgICAgIHN0ZXAgInJvb3Qtb3duZWQgY2xvbmUgYXQgdGhlIGNvZGUgY29tbWl0IgogICAgICBpbnN0YWxsIC1kIC1vIHJvb3QgLWcgcm9vdCAtbSAwNzU1IC9vcHQvbnB0IC9vcHQvbnB0L2JpbgogICAgICBnaXQgaW5pdCAtcSAvb3B0L25wdC9jbG9uZQogICAgICBnaXQgLWMgaHR0cC5sb3dTcGVlZExpbWl0PTEwMDAgLWMgaHR0cC5sb3dTcGVlZFRpbWU9NjAgLUMgL29wdC9ucHQvY2xvbmUgZmV0Y2ggLXEgLS1kZXB0aCAxICIkUkVQTyIgIiRDT01NSVQiCiAgICAgIGdpdCAtQyAvb3B0L25wdC9jbG9uZSBjaGVja291dCAtcSAtLWRldGFjaCBGRVRDSF9IRUFECiAgICAgIFsgIiQoZ2l0IC1DIC9vcHQvbnB0L2Nsb25lIHJldi1wYXJzZSBIRUFEKSIgPSAiJENPTU1JVCIgXQogICAgICBPPS9vcHQvbnB0L2Nsb25lLyRTUElLRS9vcHMKCiAgICAgIHN0ZXAgIndyYXBwZXJzIGFuZCBzdWRvZXJzIGZyb20gdGhlIGNsb25lIgogICAgICBpbnN0YWxsIC1kIC1tIDA3NTUgL3Vzci9sb2NhbC9saWIvbnB0CiAgICAgIGluc3RhbGwgLW0gMDY0NCAiJE8vc2Jpbi9ucHQtbGliLnNoIiAvdXNyL2xvY2FsL2xpYi9ucHQvbnB0LWxpYi5zaAogICAgICBpbnN0YWxsIC1tIDA2NDQgIiRPL3NiaW4vbnB0LW5zLnR4dCIgL3Vzci9sb2NhbC9saWIvbnB0L25wdC1ucy50eHQKICAgICAgZm9yIHcgaW4gbnB0LWN0bCBucHQtY2VydCBucHQtY2FwdHVyZSBucHQtdXNlcmRhdGEgbnB0LXMxNDsgZG8gaW5zdGFsbCAtbSAwNzU1ICIkTy9zYmluLyR3IiAiL3Vzci9sb2NhbC9zYmluLyR3IjsgZG9uZQogICAgICB2aXN1ZG8gLWMgLXEgLWYgIiRPL3NiaW4vc3Vkb2Vycy5kL25wdCIKICAgICAgaW5zdGFsbCAtbSAwNDQwICIkTy9zYmluL3N1ZG9lcnMuZC9ucHQiIC9ldGMvc3Vkb2Vycy5kL25wdAogICAgICB2aXN1ZG8gLWMgLXEKCiAgICAgIHN0ZXAgImRpcmVjdG9yaWVzIChRLVU4LTEgdGVybXMgNCBhbmQgNTogcm9vdC1vd25lZCBwYXJlbnRzKSIKICAgICAgaW5zdGFsbCAtZCAtbyByb290IC1nIHJvb3QgLW0gMDc1NSAvdmFyL2xpYi9ucHQvc3RhdGUgL3Zhci9saWIvbnB0L3MxNCAvdmFyL2xpYi9ucHQvZGlzdAogICAgICBpbnN0YWxsIC1kIC1vIG5wdCAtZyBucHQtcm9vbSAtbSAyNzUwIC92YXIvbGliL25wdC9ydW4KICAgICAgaW5zdGFsbCAtZCAtbyBucHQtcm9vbSAtZyBucHQtcm9vbSAtbSAwNzU1IC92YXIvbGliL25wdC9yb29tcyAvdmFyL2xpYi9ucHQvaGFzaAogICAgICAjIFRoZSBXZWJTb2NrZXQga2V5OiB3cml0dGVuIGJ5IHRoZSBpc3N1ZSBtb2RlIGFzIG5wdC1ob3N0LCAwNjQwLCBncm91cCBucHQtcm9vbSB0aHJvdWdoIHRoZSBzZXRnaWQgZGlyZWN0b3J5LAogICAgICAjIHNvIHRoZSByb29tIHJlYWRzIGl0IHdpdGggaXRzIG93biBncm91cCBhZnRlciBzZXRwcml2IGNsZWFycyBldmVyeSBzdXBwbGVtZW50YXJ5IGdyb3VwIChRLVU4LTEgdGVybSAzKS4KICAgICAgaW5zdGFsbCAtZCAtbyBucHQtaG9zdCAtZyBucHQtcm9vbSAtbSAyNzUwIC92YXIvbGliL25wdC90bHMKICAgICAgaW5zdGFsbCAtZCAtbyBucHQgLWcgbnB0IC1tIDA3NTUgL3Zhci9saWIvbnB0L3Jlc3VsdHMKICAgICAgaW5zdGFsbCAtZCAtbyB0Y3BkdW1wIC1nIG5wdCAtbSAwNzUwIC92YXIvbGliL25wdC9jYXB0dXJlCgogICAgICBzdGVwICJ0aGUgUlMtdG8tTEcga2V5OiBucHQncyBlZDI1NTE5LCAwNjAwLCBuZXZlciBsZWF2ZXMgUlMgKEM0OyBwbGFuLm1kOjExNTctMTE2MikiCiAgICAgIHJ1bnVzZXIgLXUgbnB0IC0tIGluc3RhbGwgLWQgLW0gMDcwMCAvaG9tZS9ucHQvLnNzaAogICAgICBydW51c2VyIC11IG5wdCAtLSBzc2gta2V5Z2VuIC1xIC10IGVkMjU1MTkgLU4gJycgLUMgbnB0LXJzLXRvLWxnIC1mIC9ob21lL25wdC8uc3NoL25wdF9sZwoKICAgICAgc3RlcCAidG9vbGNoYWlucywgdGhlIGNsb25lLCB0aGUgYnVpbGQgYW5kIHRoZSBkaXN0LCBhcyBucHQtYnVpbGQiCiAgICAgIHJ1bnVzZXIgLXUgbnB0LWJ1aWxkIC0tIGVudiAtaSBIT01FPSIkTkIiIFBBVEg9L3Vzci9iaW46L2JpbiBDT01NSVQ9IiRDT01NSVQiIFJFUE89IiRSRVBPIiBcCiAgICAgICAgYmFzaCAtZXVvIHBpcGVmYWlsIC1zIDw8J0JVSUxEJyA+PiAiJEIvYnVpbGQubG9nIiAyPiYxCiAgICAgIGNkICIkSE9NRSIKICAgICAgY3VybCAtLXByb3RvICc9aHR0cHMnIC0tdGxzdjEuMiAtZnNTTCAtLW1heC10aW1lIDkwMCAtLXJldHJ5IDIgLS1zcGVlZC1saW1pdCAxMDAwIC0tc3BlZWQtdGltZSA2MCAtbyBydXN0dXAtaW5pdCBcCiAgICAgICAgaHR0cHM6Ly9zdGF0aWMucnVzdC1sYW5nLm9yZy9ydXN0dXAvYXJjaGl2ZS8xLjI5LjMveDg2XzY0LXVua25vd24tbGludXgtZ251L3J1c3R1cC1pbml0CiAgICAgIGVjaG8gImIxYzhjYjE0ZTMwODg5ZTdlMjk5OWU2YjY5ZTYyZDllOWI5ZmZjMGY0ZGY4MTgwNTY0ZDMwNmQ5NjgwZTZjNTUgIHJ1c3R1cC1pbml0IiB8IHNoYTI1NnN1bSAtYyAtCiAgICAgIGNobW9kIDA3NTUgcnVzdHVwLWluaXQKICAgICAgLi9ydXN0dXAtaW5pdCAteSAtcSAtLW5vLW1vZGlmeS1wYXRoIC0tcHJvZmlsZSBtaW5pbWFsIC0tZGVmYXVsdC10b29sY2hhaW4gbm9uZQogICAgICBjdXJsIC0tcHJvdG8gJz1odHRwcycgLS10bHN2MS4yIC1mc1NMIC0tbWF4LXRpbWUgOTAwIC0tcmV0cnkgMiAtLXNwZWVkLWxpbWl0IDEwMDAgLS1zcGVlZC10aW1lIDYwIC1vIG5vZGUudGFyLnh6IFwKICAgICAgICBodHRwczovL25vZGVqcy5vcmcvZGlzdC92MjIuMjMuNC9ub2RlLXYyMi4yMy40LWxpbnV4LXg2NC50YXIueHoKICAgICAgZWNobyAiMTgwNWJjZDM1ZTY4MTU1NTliZDJlYjk3ZGI0MzhkM2ZkYjBlYjNhNWU2YTk3N2I3YzFiYWRjYTc2MzM3ZTljZSAgbm9kZS50YXIueHoiIHwgc2hhMjU2c3VtIC1jIC0KICAgICAgbWtkaXIgLXAgbm9kZSAmJiB0YXIgLXhKZiBub2RlLnRhci54eiAtQyBub2RlIC0tc3RyaXAtY29tcG9uZW50cz0xCiAgICAgIGV4cG9ydCBQQVRIPSIkSE9NRS8uY2FyZ28vYmluOiRIT01FL25vZGUvYmluOiRIT01FL3diZy9iaW46JFBBVEgiCiAgICAgIGdpdCBpbml0IC1xIGNsb25lCiAgICAgIGdpdCAtYyBodHRwLmxvd1NwZWVkTGltaXQ9MTAwMCAtYyBodHRwLmxvd1NwZWVkVGltZT02MCAtQyBjbG9uZSBmZXRjaCAtcSAtLWRlcHRoIDEgIiRSRVBPIiAiJENPTU1JVCIKICAgICAgZ2l0IC1DIGNsb25lIGNoZWNrb3V0IC1xIC0tZGV0YWNoIEZFVENIX0hFQUQKICAgICAgdGVzdCAiJChnaXQgLUMgY2xvbmUgcmV2LXBhcnNlIEhFQUQpIiA9ICIkQ09NTUlUIgogICAgICBjZCBjbG9uZS9zcGlrZXMvbmV0Y29kZS1wcm9vZgogICAgICBydXN0dXAgdG9vbGNoYWluIGluc3RhbGwKICAgICAgQ0FSR09fVEFSR0VUX0RJUj0iJEhPTUUvLmdhdGUvd2JnLXRhcmdldCIgY2FyZ28gaW5zdGFsbCB3YXNtLWJpbmRnZW4tY2xpIC0tdmVyc2lvbiAwLjIuMTMwIC0tbG9ja2VkIC0tcm9vdCAiJEhPTUUvd2JnIgogICAgICBjYXJnbyBmZXRjaCAtLWxvY2tlZAogICAgICBjYXJnbyBidWlsZCAtLWxvY2tlZCAtLW9mZmxpbmUgLS1yZWxlYXNlIC0td29ya3NwYWNlIC0tYmlucwogICAgICBjYXJnbyBidWlsZCAtLWxvY2tlZCAtLW9mZmxpbmUgLS1yZWxlYXNlIC1wIG5wdC1zZXJ2ZXIgLS1mZWF0dXJlcyBiaXRlcyAtLXRhcmdldC1kaXIgdGFyZ2V0LWJpdGVzCiAgICAgIGNkIHdlYgogICAgICBucG1fY29uZmlnX2lnbm9yZV9zY3JpcHRzPXRydWUgbnBtIGNpIC0taWdub3JlLXNjcmlwdHMKICAgICAgbnBtX2NvbmZpZ19pZ25vcmVfc2NyaXB0cz10cnVlIENBUkdPX05FVF9PRkZMSU5FPXRydWUgbm9kZSBidWlsZC5tanMKICAgICAgQlVJTEQKICAgICAgcGtpbGwgLXUgbnB0LWJ1aWxkIHx8IHRydWUKCiAgICAgIHN0ZXAgImJpbmFyaWVzIGFuZCB0aGUgZGlzdCwgcmVhZCBhcyB0aGVpciBvd25lciBucHQtYnVpbGQgYW5kIGluc3RhbGxlZCBieSByb290IChTRUMtU0ItNikiCiAgICAgIFQ9IiROQi9jbG9uZS8kU1BJS0UvdGFyZ2V0L3JlbGVhc2UiCiAgICAgIHRha2UoKSB7IHJ1bnVzZXIgLXUgbnB0LWJ1aWxkIC0tIGNhdCAiJDEiID4gIi9vcHQvbnB0L2Jpbi8uJDIudG1wIjsgaW5zdGFsbCAtbSAwNzU1ICIvb3B0L25wdC9iaW4vLiQyLnRtcCIgIi9vcHQvbnB0L2Jpbi8kMiI7IHJtIC1mICIvb3B0L25wdC9iaW4vLiQyLnRtcCI7IH0KICAgICAgZm9yIGIgaW4gbnB0LXNlcnZlciBucHQtc3VwZXIgbnB0LWhvc3QgbnB0LWp1ZGdlOyBkbwogICAgICAgIFsgLWYgIiRULyRiIiBdICYmIFsgISAtTCAiJFQvJGIiIF0gfHwgeyBzdGVwICJtaXNzaW5nIGJpbmFyeSAkYiI7IGZhbHNlOyB9CiAgICAgICAgdGFrZSAiJFQvJGIiICIkYiIKICAgICAgZG9uZQogICAgICBUQj0iJE5CL2Nsb25lLyRTUElLRS90YXJnZXQtYml0ZXMvcmVsZWFzZS9ucHQtc2VydmVyIgogICAgICBbIC1mICIkVEIiIF0gJiYgWyAhIC1MICIkVEIiIF0gfHwgeyBzdGVwICJtaXNzaW5nIHRoZSBiaXRlcyBidWlsZCBvZiBucHQtc2VydmVyIjsgZmFsc2U7IH0KICAgICAgdGFrZSAiJFRCIiBucHQtc2VydmVyLWJpdGVzCiAgICAgIHNoYTI1NnN1bSAvb3B0L25wdC9iaW4vKiA+ICIkQi9iaW4uc2hhMjU2IgogICAgICBEPSIkTkIvY2xvbmUvJFNQSUtFL3dlYi9kaXN0IgogICAgICBbIC1kICIkRCIgXSAmJiBbICEgLUwgIiREIiBdCiAgICAgIHJ1bnVzZXIgLXUgbnB0LWJ1aWxkIC0tIHRhciAtQyAiJEQiIC1jZiAtIC4gfCB0YXIgLUMgL3Zhci9saWIvbnB0L2Rpc3QgLS1uby1zYW1lLW93bmVyIC0tbm8tc2FtZS1wZXJtaXNzaW9ucyAteGYgLQogICAgICBmaW5kIC92YXIvbGliL25wdC9kaXN0IC10eXBlIGwgLWRlbGV0ZQogICAgICBjaG93biAtUiByb290OnJvb3QgL3Zhci9saWIvbnB0L2Rpc3QKICAgICAgY2htb2QgLVIgYStyWCxnby13IC92YXIvbGliL25wdC9kaXN0CiAgICAgIChjZCAvdmFyL2xpYi9ucHQvZGlzdCAmJiBmaW5kIC4gLXR5cGUgZiAtcHJpbnQwIHwgTENfQUxMPUMgc29ydCAteiB8IHhhcmdzIC0wIHNoYTI1NnN1bSkgPiAiJEIvZGlzdC5zaGEyNTYiCgogICAgICBzdGVwICJ0aGUgaG9zdCBrZXkgbGluZSBmb3IgdGhlIHBhZ2UgaG9zdCAocGxhbi5tZDoyODgtMjkwKSwgcm9vdC1vd25lZCwgMDQ0NCIKICAgICAgcHJpbnRmICdycy5udC5zaGFtYmxlZnJvbnRsaW5lcy5jb20gJXNcbicgIiQoY3V0IC1kJyAnIC1mMS0yIC9ldGMvc3NoL3NzaF9ob3N0X2VkMjU1MTlfa2V5LnB1YikiIFwKICAgICAgICA+IC92YXIvbGliL25wdC9kaXN0L3NzaC1ob3N0LWtleXMudHh0CiAgICAgIGNobW9kIDA0NDQgL3Zhci9saWIvbnB0L2Rpc3Qvc3NoLWhvc3Qta2V5cy50eHQKCiAgICAgIHN0ZXAgInRoZSBwYWdlIGhvc3QncyBzdGFydCAoUS1VNkMtNyk6IG5wdC1ob3N0LnBhdGggc3RhcnRzIG5wdC1ob3N0LnNlcnZpY2Ugb25jZSB0aGUgcHJvZHVjdGlvbiBjaGFpbiBleGlzdHMiCiAgICAgIGluc3RhbGwgLW8gcm9vdCAtZyByb290IC1tIDA2NDQgIiRPL3N5c3RlbWQvaG9zdC5qc29uIiAvZXRjL25wdC9ob3N0Lmpzb24KICAgICAgaW5zdGFsbCAtbyByb290IC1nIHJvb3QgLW0gMDY0NCAiJE8vc3lzdGVtZC9ucHQtaG9zdC5wYXRoIiAiJE8vc3lzdGVtZC9ucHQtaG9zdC5zZXJ2aWNlIiAvZXRjL3N5c3RlbWQvc3lzdGVtLwogICAgICBzeXN0ZW1jdGwgZGFlbW9uLXJlbG9hZAogICAgICBzeXN0ZW1jdGwgZW5hYmxlIC0tbm93IG5wdC1ob3N0LnBhdGgKCiAgICAgIGdpdCAtQyAvb3B0L25wdC9jbG9uZSByZXYtcGFyc2UgSEVBRCA+ICIkQi9oZWFkLnR4dCIKICAgICAgc3RlcCAiYnVpbGQgZG9uZSIKICAgICAgdG91Y2ggIiRCL2J1aWxkLmRvbmUiCnJ1bmNtZDoKICAtIFsvdXNyL2xvY2FsL3NiaW4vbnB0LWZpcnN0Ym9vdF0KZXh0cmE6IGxpbmUK"]},{"status":0,"lines":["not base64!"]},{"status":0,"lines":["bGfDKAo="]},{"status":0,"lines":["clone 0000000000000000000000000000000000000000","build 97063f6415196daf3b927087ac667468f0e51cb7"]},{"status":0,"lines":["peers: metrics_src {198.51.100.20}; PermitOpen 198.51.100.20:22; sshd -t ok; reloaded","--- sshd -T (the plan's keys)","logingracetime 20","maxauthtries 3","permitrootlogin no","passwordauthentication no","kbdinteractiveauthentication no","x11forwarding no","gatewayports no","allowtcpforwarding local","allowagentforwarding no","allowstreamlocalforwarding no","allowusers npt","authenticationmethods publickey","permittunnel no","permitopen 198.51.100.20:22","permitlisten none","--- nft list ruleset","table inet npt {","\tset metrics_src {","\t\ttype ipv4_addr","\t\telements = { 93.184.216.34 }","\t}","","\tset quic_off {","\t\ttype inet_service","\t\tflags interval,timeout","\t}","","\tset acme_v4 {","\t\ttype ipv4_addr","\t\tflags timeout","\t}","","\tchain input {","\t\ttype filter hook input priority filter; policy drop;","\t\tct state invalid drop","\t\tct state established,related accept","\t\tiifname \"lo\" accept","\t\ticmpv6 type { packet-too-big, nd-router-advert, nd-neighbor-solicit, nd-neighbor-advert } accept","\t\tudp sport 67 udp dport 68 accept","\t\ttcp dport 22 accept","\t\tudp dport @quic_off ip saddr != @metrics_src drop","\t\tmeta nfproto ipv6 udp dport @quic_off drop","\t\tudp dport 30001-30032 accept","\t\ttcp dport 31000-31032 accept","\t\ttcp dport 9100 ip saddr @metrics_src accept","\t}","","\tchain forward {","\t\ttype filter hook forward priority filter; policy drop;","\t}","","\tchain output {","\t\ttype filter hook output priority filter; policy accept;","\t\tmeta skuid { 2001, 2002 } ip daddr 169.254.169.254 drop","\t\tmeta skuid { 2001, 2002 } ip6 daddr fe80::a9fe:a9fe drop","\t\tmeta skuid 2001 ip daddr 127.0.0.53 drop","\t\tmeta skuid 2001 th dport 53 drop","\t\tct state established,related accept","\t\toifname \"lo\" accept","\t\tmeta skuid 2002 tcp dport 443 ip daddr @acme_v4 accept","\t\tmeta skuid { 2001, 2002 } ct state new drop","\t}","}"]},{"status":0,"lines":["peers: metrics_src {198.51.100.20}; PermitOpen 198.51.100.20:22; sshd -t ok; reloaded","--- sshd -T (the plan's keys)","logingracetime 20","maxauthtries 3","permitrootlogin yes","passwordauthentication no","kbdinteractiveauthentication no","x11forwarding no","gatewayports no","allowtcpforwarding local","allowagentforwarding no","allowstreamlocalforwarding no","allowusers npt","authenticationmethods publickey","permittunnel no","permitopen 198.51.100.20:22","permitlisten none","--- nft list ruleset","table inet npt {","\tset metrics_src {","\t\ttype ipv4_addr","\t\telements = { 198.51.100.20 }","\t}","","\tset quic_off {","\t\ttype inet_service","\t\tflags interval,timeout","\t}","","\tset acme_v4 {","\t\ttype ipv4_addr","\t\tflags timeout","\t}","","\tchain input {","\t\ttype filter hook input priority filter; policy drop;","\t\tct state invalid drop","\t\tct state established,related accept","\t\tiifname \"lo\" accept","\t\ticmpv6 type { packet-too-big, nd-router-advert, nd-neighbor-solicit, nd-neighbor-advert } accept","\t\tudp sport 67 udp dport 68 accept","\t\ttcp dport 22 accept","\t\tudp dport @quic_off ip saddr != @metrics_src drop","\t\tmeta nfproto ipv6 udp dport @quic_off drop","\t\tudp dport 30001-30032 accept","\t\ttcp dport 31000-31032 accept","\t\ttcp dport 9100 ip saddr @metrics_src accept","\t}","","\tchain forward {","\t\ttype filter hook forward priority filter; policy drop;","\t}","","\tchain output {","\t\ttype filter hook output priority filter; policy accept;","\t\tmeta skuid { 2001, 2002 } ip daddr 169.254.169.254 drop","\t\tmeta skuid { 2001, 2002 } ip6 daddr fe80::a9fe:a9fe drop","\t\tmeta skuid 2001 ip daddr 127.0.0.53 drop","\t\tmeta skuid 2001 th dport 53 drop","\t\tct state established,related accept","\t\toifname \"lo\" accept","\t\tmeta skuid 2002 tcp dport 443 ip daddr @acme_v4 accept","\t\tmeta skuid { 2001, 2002 } ct state new drop","\t}","}"]},{"status":0,"lines":["FAILED at line 12"]},{"status":0,"lines":["known_hosts lines: 0","read 10r: none"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done present","r1/bringup/STOP present","r1/bringup/c5.txt absent","r1/bringup/dist.txt present","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt present","r1/bringup/TIMING-INVALID absent","attempts 1","dist.txt: dist: equal to the expected list (3 files)","alone.txt: alone 1: hand-made","read 12r: ended"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done present","r1/bringup/STOP absent","r1/bringup/c5.txt present","r1/bringup/dist.txt present","r1/bringup/DIST-DIFFERS present","r1/bringup/alone.txt present","r1/bringup/TIMING-INVALID absent","attempts 1","dist.txt: dist: equal to the expected list (3 files)","alone.txt: alone 1: hand-made","read 12r: ended"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done present","r1/bringup/STOP absent","r1/bringup/c5.txt present","r1/bringup/dist.txt present","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt present","r1/bringup/TIMING-INVALID present","attempts 1","dist.txt: dist: equal to the expected list (3 files)","alone.txt: alone 0: hand-made","read 12r: ended"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done present","r1/bringup/STOP absent","r1/bringup/c5.txt absent","r1/bringup/dist.txt present","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt present","r1/bringup/TIMING-INVALID absent","attempts 1","dist.txt: dist: equal to the expected list (3 files)","alone.txt: alone 1: hand-made","read 12r: ended"]},{"status":0,"lines":["process: none","any-block: live","run-bringup.out absent","r1/bringup/attempts absent","r1/bringup/done absent","r1/bringup/STOP absent","r1/bringup/c5.txt absent","r1/bringup/dist.txt absent","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt absent","r1/bringup/TIMING-INVALID absent","attempts 0","read 12r: none"]},{"status":0,"lines":["process: none","any-block: none","run-bringup.out present","r1/bringup/attempts present","r1/bringup/done absent","r1/bringup/STOP absent","r1/bringup/c5.txt absent","r1/bringup/dist.txt absent","r1/bringup/DIST-DIFFERS absent","r1/bringup/alone.txt absent","r1/bringup/TIMING-INVALID absent","attempts 1","read 12r: cut"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt present","r1/probe/presence.txt present","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 1","probe: attempts","probe: exit.txt","probe: load-02.jsonl","probe: load-02.log","probe: presence.txt","probe: room-02-B1.jsonl","probe: room-02-P0.jsonl","probe: room-02-P1.jsonl","probe: room-02-P2.jsonl","probe: room-02-P3.jsonl","probe: room-02-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02.jsonl","exit.txt: probe exit: nonzero 0","presence.txt: P0: present at both edges","presence.txt: P1: present at both edges","presence.txt: P2: present at both edges","presence.txt: P3: present at both edges","presence.txt: P4: present at both edges","presence.txt: B1: present at both edges","presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P1 (never judged): rise 3, up span excess 0 intervals, rise - excess 0","presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: P1 probe_up_window_count 1000000","presence.txt: P1 probe_down_window_count 1000000","presence.txt: P1 probe_window_ns 100000000000","presence.txt: P1 probe_up_window_ns 100000000000","presence.txt: P1 probe_down_window_ns 100000000000","presence.txt: P1 probe_start_timer_slack_ns 1","presence.txt: P1 l2_timer_slack_ns 1","presence.txt: P1 probe_start_sched_policy 1 50","presence.txt: P1 l2_sched_policy 1 50","presence.txt: P1 non_integer_fields 0","read 14r: ended"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt present","r1/probe/presence.txt present","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 1","probe: attempts","probe: exit.txt","probe: load-02.jsonl","probe: load-02.log","probe: presence.txt","probe: room-02-B1.jsonl","probe: room-02-P0.jsonl","probe: room-02-P1.jsonl","probe: room-02-P2.jsonl","probe: room-02-P3.jsonl","probe: room-02-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02.jsonl","exit.txt: probe exit: nonzero 1","presence.txt: P0: present at both edges","presence.txt: P1: present at both edges","presence.txt: P2: present at both edges","presence.txt: P3: present at both edges","presence.txt: P4: present at both edges","presence.txt: B1: present at both edges","presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: P1 probe_up_window_count 1000000","presence.txt: P1 probe_down_window_count 1000000","presence.txt: P1 probe_window_ns 100000000000","presence.txt: P1 probe_up_window_ns 100000000000","presence.txt: P1 probe_down_window_ns 100000000000","presence.txt: P1 probe_start_timer_slack_ns 1","presence.txt: P1 l2_timer_slack_ns 1","presence.txt: P1 probe_start_sched_policy 1 50","presence.txt: P1 l2_sched_policy 1 50","presence.txt: P1 non_integer_fields 0","read 14r: ended"]},{"status":0,"lines":["process: none","any-block: live","run-trial.out absent","r1/probe/attempts absent","r1/probe/exit.txt absent","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 0","read 14r: none"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt present","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial present","trial/exit.txt absent","trial/presence.txt present","trial/run-trial.out absent","trial.tar.gz absent","attempts 1","probe: attempts","probe: exit.txt","probe: load-02.jsonl","probe: load-02.log","probe: room-02-B1.jsonl","probe: room-02-P0.jsonl","probe: room-02-P1.jsonl","probe: room-02-P2.jsonl","probe: room-02-P3.jsonl","probe: room-02-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02.jsonl","exit.txt: probe exit: nonzero 0","trial presence.txt: P0: present at both edges","trial presence.txt: P1: present at both edges","trial presence.txt: P2: present at both edges","trial presence.txt: P3: present at both edges","trial presence.txt: P4: present at both edges","trial presence.txt: B1: present at both edges","trial presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: P1 probe_up_window_count 1000000","trial presence.txt: P1 probe_down_window_count 1000000","trial presence.txt: P1 probe_window_ns 100000000000","trial presence.txt: P1 probe_up_window_ns 100000000000","trial presence.txt: P1 probe_down_window_ns 100000000000","trial presence.txt: P1 probe_start_timer_slack_ns 1","trial presence.txt: P1 l2_timer_slack_ns 1","trial presence.txt: P1 probe_start_sched_policy 1 50","trial presence.txt: P1 l2_sched_policy 1 50","trial presence.txt: P1 non_integer_fields 0","read 14r: move-cut"]},{"status":2,"lines":[]},{"status":1,"lines":[]},{"status":0,"lines":["process: none","any-block: live","r1/chain/server.chain.log absent","r1/chain/server.ended absent","read 16r: none"]},{"status":0,"lines":["process: none","any-block: none","r1/chain/server.chain.log present","r1/chain/server.ended absent","read 16r: cut"]},{"status":0,"lines":["headers      done","probe        done","calibrate    stopped","starts       pending","ds-selftest  pending","s14          pending","bites        pending"]},{"status":0,"lines":["headers      done","probe        done","calibrate    stopped","starts       done","ds-selftest  done","s14          running","bites        pending"]},{"status":0,"lines":["headers      done","probe        done","calibrate    stopped","starts       done","ds-selftest  done","s14          done","bites        pending","/var/lib/npt/results/r1/chain/server.ended"]},{"status":0,"lines":["process: none","any-block: live","r1/chain/bites.chain.log absent","r1/chain/bites.ended absent","read 18r: none"]},{"status":0,"lines":["process: none","any-block: none","r1/chain/bites.chain.log present","r1/chain/bites.ended absent","read 18r: cut"]},{"status":0,"lines":["process: none","any-block: live","run-collect.out absent","run-collect-2.out absent","r1/collect absent","r1/collect/judge.txt absent","r1/collect/tarball.sha256 absent","r1.tar.gz absent","read 19r: none"]},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt present","r1/probe/presence.txt present","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial present","trial/exit.txt present","trial/presence.txt present","trial/run-trial.out present","trial.tar.gz absent","attempts 2","probe: attempts","probe: exit.txt","probe: load-02-a2.jsonl","probe: load-02-a2.log","probe: load-02.log","probe: presence.txt","probe: room-02-a2-B1.jsonl","probe: room-02-a2-P0.jsonl","probe: room-02-a2-P1.jsonl","probe: room-02-a2-P2.jsonl","probe: room-02-a2-P3.jsonl","probe: room-02-a2-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02-a2.jsonl","exit.txt: probe exit: nonzero 0","presence.txt: P0: present at both edges","presence.txt: P1: present at both edges","presence.txt: P2: present at both edges","presence.txt: P3: present at both edges","presence.txt: P4: present at both edges","presence.txt: B1: present at both edges","presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","presence.txt: P1 probe_up_window_count 1000000","presence.txt: P1 probe_down_window_count 1000000","presence.txt: P1 probe_window_ns 100000000000","presence.txt: P1 probe_up_window_ns 100000000000","presence.txt: P1 probe_down_window_ns 100000000000","presence.txt: P1 probe_start_timer_slack_ns 1","presence.txt: P1 l2_timer_slack_ns 1","presence.txt: P1 probe_start_sched_policy 1 50","presence.txt: P1 l2_sched_policy 1 50","presence.txt: P1 non_integer_fields 0","trial exit.txt: probe exit: nonzero 0","trial presence.txt: P0: present at both edges","trial presence.txt: P1: present at both edges","trial presence.txt: P2: present at both edges","trial presence.txt: P3: present at both edges","trial presence.txt: P4: present at both edges","trial presence.txt: B1: present at both edges","trial presence.txt: report P0 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P2 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P3 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report P4 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: report B1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0","trial presence.txt: P1 probe_up_window_count 1000000","trial presence.txt: P1 probe_down_window_count 1000000","trial presence.txt: P1 probe_window_ns 100000000000","trial presence.txt: P1 probe_up_window_ns 100000000000","trial presence.txt: P1 probe_down_window_ns 100000000000","trial presence.txt: P1 probe_start_timer_slack_ns 1","trial presence.txt: P1 l2_timer_slack_ns 1","trial presence.txt: P1 probe_start_sched_policy 1 50","trial presence.txt: P1 l2_sched_policy 1 50","trial presence.txt: P1 non_integer_fields 0","read 14r: moved"]},{"status":0,"lines":[],"file":"judge: changed on the way\n"},{"status":0,"lines":["020af70bbbd830f4b6e63a557cc87cc447eb197f0f45811fb5bbc82c14fa692b  collect/judge.txt","8475476013cb1c77cfb77c933b2c74cc4f8f0a805ae833b838c14b7c4738f90f  collect/verdicts.json","496a19e86d1bad47fbde71b992c46ec3b479cd4de727b85b70a629c9be05eefc  collect/lg-cpu.txt","7ed1553e35730a2f2f3837948cab7d3b9f883bf342db808f22fd350a95d9ed76  collect/tarball.sha256","cb4905469a08b0e8396dce85f5f9e12569f6cb85446bfc1227aea2bbeb465f43  probe/presence.txt","b65a1c7a85b6fcce39b5c76473c28ae456ab22affac76c43f8aaa8eabe69bed5  ds-selftest/ws_split.txt","f43847648772b56854a462b5d074e5a49a32bb9d737a3976fbdd0a605e447520  bringup/facts.txt","c8c3ef12d154079de39ce2f3d694d1a21b8711200e075aca180d7167ec449260  s14/kernel.txt","4b2930007a6a939d02f5d24419c8e17a19fbf18658815b9a7e18fcbb6d33107f  s14/server-run1.json","58d86b20e83bf95b7f897678f1ad9871dc6a82285ec646dfcac47eaab456236b  s14/bursts-run1.json","51eb84b13f6f2877d4d379f61505fa5fc5fef42dadd1c9ca6acabab9a8908b69  s14/client-run1.json","7d0728fb0cfeb0f09afcd9736a4e5b5a114c287b71f143196e5e3c5b385bbd4a  s14/server-run2.json","3d4fdf6c3fb6bfcda6d233f78ecbc1c643edbe9d38be3af96677f13d991b3cfd  s14/bursts-run2.json","e6865e4488bea112afd168a4c33b3e723880770e11ab57203eb6015eb9e29058  s14/client-run2.json","4bb116c5ff03a419daad0b544393a24419b0d95b57b5d7e57bedd36c57826f69  s14/server-run3.json","0ac05d406ae3ef294865c38bb947170ca8d740225c33d83da39c860334415ae5  s14/bursts-run3.json","f0d2ebb58efce84b927d0bd13d4e5626134ac3495dce973a34ff227e8d26ec53  s14/client-run3.json","395f4b22cfe8734a970c275dd257a00173bf295a21e8a0126401c6473d3ffae5  s14/summary.txt"]},{"status":0,"lines":[],"file":"{\"run\":2,\"peer\":\"93.184.216.34\"}\n"},{"status":0,"lines":["5897f8428e9be7422f55ff8c8a748d690ca5ed1f6cadacf2bc15355d5cb1f18e  collect/judge.txt","8475476013cb1c77cfb77c933b2c74cc4f8f0a805ae833b838c14b7c4738f90f  collect/verdicts.json","496a19e86d1bad47fbde71b992c46ec3b479cd4de727b85b70a629c9be05eefc  collect/lg-cpu.txt","7ed1553e35730a2f2f3837948cab7d3b9f883bf342db808f22fd350a95d9ed76  collect/tarball.sha256","cb4905469a08b0e8396dce85f5f9e12569f6cb85446bfc1227aea2bbeb465f43  probe/presence.txt","b65a1c7a85b6fcce39b5c76473c28ae456ab22affac76c43f8aaa8eabe69bed5  ds-selftest/ws_split.txt","f43847648772b56854a462b5d074e5a49a32bb9d737a3976fbdd0a605e447520  bringup/facts.txt","c8c3ef12d154079de39ce2f3d694d1a21b8711200e075aca180d7167ec449260  s14/kernel.txt","4b2930007a6a939d02f5d24419c8e17a19fbf18658815b9a7e18fcbb6d33107f  s14/server-run1.json","58d86b20e83bf95b7f897678f1ad9871dc6a82285ec646dfcac47eaab456236b  s14/bursts-run1.json","51eb84b13f6f2877d4d379f61505fa5fc5fef42dadd1c9ca6acabab9a8908b69  s14/client-run1.json","7d0728fb0cfeb0f09afcd9736a4e5b5a114c287b71f143196e5e3c5b385bbd4a  s14/server-run2.json","3d4fdf6c3fb6bfcda6d233f78ecbc1c643edbe9d38be3af96677f13d991b3cfd  s14/bursts-run2.json","b1f226ed20ceef8d1f807b57d3bef336a4d5a9cf67fe14739d5784d18b7b38a0  s14/client-run2.json","4bb116c5ff03a419daad0b544393a24419b0d95b57b5d7e57bedd36c57826f69  s14/server-run3.json","0ac05d406ae3ef294865c38bb947170ca8d740225c33d83da39c860334415ae5  s14/bursts-run3.json","f0d2ebb58efce84b927d0bd13d4e5626134ac3495dce973a34ff227e8d26ec53  s14/client-run3.json","395f4b22cfe8734a970c275dd257a00173bf295a21e8a0126401c6473d3ffae5  s14/summary.txt"]},{"status":0,"lines":[],"file":"judge: R1, read from 93.184.216.34\n"},{"status":0,"lines":["btime 1796717400"]},{"status":0,"lines":["r1/bringup/lg-boot.txt present","lg-boot.txt: 1796717400","read 13r: ended"]},{"status":0,"lines":["020af70bbbd830f4b6e63a557cc87cc447eb197f0f45811fb5bbc82c14fa692b  collect/judge.txt","8475476013cb1c77cfb77c933b2c74cc4f8f0a805ae833b838c14b7c4738f90f  collect/verdicts.json","496a19e86d1bad47fbde71b992c46ec3b479cd4de727b85b70a629c9be05eefc  collect/lg-cpu.txt","7ed1553e35730a2f2f3837948cab7d3b9f883bf342db808f22fd350a95d9ed76  collect/tarball.sha256","cb4905469a08b0e8396dce85f5f9e12569f6cb85446bfc1227aea2bbeb465f43  probe/presence.txt","b65a1c7a85b6fcce39b5c76473c28ae456ab22affac76c43f8aaa8eabe69bed5  ds-selftest/ws_split.txt","f43847648772b56854a462b5d074e5a49a32bb9d737a3976fbdd0a605e447520  bringup/facts.txt","c8c3ef12d154079de39ce2f3d694d1a21b8711200e075aca180d7167ec449260  s14/kernel.txt","4b2930007a6a939d02f5d24419c8e17a19fbf18658815b9a7e18fcbb6d33107f  s14/server-run1.json","58d86b20e83bf95b7f897678f1ad9871dc6a82285ec646dfcac47eaab456236b  s14/bursts-run1.json","51eb84b13f6f2877d4d379f61505fa5fc5fef42dadd1c9ca6acabab9a8908b69  s14/client-run1.json","7d0728fb0cfeb0f09afcd9736a4e5b5a114c287b71f143196e5e3c5b385bbd4a  s14/server-run2.json","3d4fdf6c3fb6bfcda6d233f78ecbc1c643edbe9d38be3af96677f13d991b3cfd  s14/bursts-run2.json","b1f226ed20ceef8d1f807b57d3bef336a4d5a9cf67fe14739d5784d18b7b38a0  s14/client-run2.json","4bb116c5ff03a419daad0b544393a24419b0d95b57b5d7e57bedd36c57826f69  s14/server-run3.json","0ac05d406ae3ef294865c38bb947170ca8d740225c33d83da39c860334415ae5  s14/bursts-run3.json","f0d2ebb58efce84b927d0bd13d4e5626134ac3495dce973a34ff227e8d26ec53  s14/client-run3.json","3e2306cfcdd2d653353939c6d54997f7e1d2f56ef17512b00c28146ca62081b4  s14/summary.txt","e4dd9092f310dabbe5b71f2cd8026b41cc8c1fffcffd4bfde304720798e6b3c2  collect/split.txt","42d99cd7cfd4489a602c20b199c1b504ac350465c4b61f647c51e726a5a39faf  collect/verdicts-bites.json","c837b36f5c7daeda6db6068d2b5c38251d7bcfcb584d9949f40d0ffca1e02b9b  collect/judge-bites.txt","ef0194b7be7de468e65bb286d8fd0e1e8be39a4f0c0668af30c670d00ae2943c  collect/verdicts-bringup.json","3717884791ad3d21061a1ab6a30cb56d70a2c00e67aca74ddf92f5ee73f7437b  collect/judge-bringup.txt","2f357b54296cfab0463b86c53d267b8988ef545400a904336a2c54833ae7b50b  collect/verdicts-calibrate.json","e0df85ef357bcb0ddbde9775ac85bbf7e651cd6538f0cbabcb2e21f27004fc6f  collect/judge-calibrate.txt","26e3e1b41b46f7008879a768fd4fc8676137fa702657570cd1c6026eb1736b98  collect/verdicts-chain.json","2e7651a6e590e13939c7d53034b0e194dce26e6f814dd99d76ba4e90cfe3e699  collect/judge-chain.txt","80c8ba8c368278f1253363debb9f186241d94aef79098750f0f043f0bf4f7c12  collect/verdicts-ds-selftest.json","96a3280c500e3e7bf25979e0d35a8a21edb351404b5c6ba254c357740f410671  collect/judge-ds-selftest.txt","5ed8d355d44ffc3ac96645fa251690976544c48a1f9da5a687568f1ee90a1b9c  collect/verdicts-headers.json","27506468f807dc36e4f3c0e37ef0a42e294c81eab2211b10f6eb0c68118c95b9  collect/judge-headers.txt","ab949222209d17cc7aaf5caf344c8dd9eefe5be43ad3c86e1e0881aa529ba701  collect/verdicts-probe.json","d4b95a6d9f8a966cc8c1d0bfe8ca2ad110e7bd7af8eff0e951876d5ae9710886  collect/judge-probe.txt","c751b90e9714c121289c0ef1aa76c5d0e55b4db9b2364ec7f78b78062dc8f47d  collect/verdicts-s14.json","4f22bdeda41f185c5a37535396e7cd1897ed5340b05a02ab1160e5dd7d71d87c  collect/judge-s14.txt","c139f0feabeddcd018b39a5a29a1ccb854eda6ea8088cb51d71d256ec6dcbf49  collect/verdicts-starts.json","56a80eb52dab1b085287dad1b646aa2b133a28e9d7e687a8b53e0f240a491dc7  collect/judge-starts.txt","3e2306cfcdd2d653353939c6d54997f7e1d2f56ef17512b00c28146ca62081b4  s14/INVALID-s14.txt","c8c3ef12d154079de39ce2f3d694d1a21b8711200e075aca180d7167ec449260  s14/rerun/kernel.txt","4b2930007a6a939d02f5d24419c8e17a19fbf18658815b9a7e18fcbb6d33107f  s14/rerun/server-run1.json","58d86b20e83bf95b7f897678f1ad9871dc6a82285ec646dfcac47eaab456236b  s14/rerun/bursts-run1.json","51eb84b13f6f2877d4d379f61505fa5fc5fef42dadd1c9ca6acabab9a8908b69  s14/rerun/client-run1.json","7d0728fb0cfeb0f09afcd9736a4e5b5a114c287b71f143196e5e3c5b385bbd4a  s14/rerun/server-run2.json","3d4fdf6c3fb6bfcda6d233f78ecbc1c643edbe9d38be3af96677f13d991b3cfd  s14/rerun/bursts-run2.json","b1f226ed20ceef8d1f807b57d3bef336a4d5a9cf67fe14739d5784d18b7b38a0  s14/rerun/client-run2.json","4bb116c5ff03a419daad0b544393a24419b0d95b57b5d7e57bedd36c57826f69  s14/rerun/server-run3.json","0ac05d406ae3ef294865c38bb947170ca8d740225c33d83da39c860334415ae5  s14/rerun/bursts-run3.json","f0d2ebb58efce84b927d0bd13d4e5626134ac3495dce973a34ff227e8d26ec53  s14/rerun/client-run3.json","ff74605304d361f353989cd5a13d92d6b2dd2b4406fbee377e8ce6d09d26658b  s14/rerun/summary.txt"]},{"status":0,"lines":[],"file":"run1: delivered 28500 of 28500; 2 steady episodes; INVALID: a stand-in\n"},{"status":0,"lines":[],"file":"the whole-tree read failed; each block judged apart. npt-judge: a stand-in\n"},{"status":0,"lines":[],"file":"{\"block\":\"bites\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: bites, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"bringup\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: bringup, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"calibrate\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: calibrate, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"chain\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: chain, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"ds-selftest\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: ds-selftest, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"headers\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: headers, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"probe\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: probe, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"s14\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: s14, 0 FAIL\n"},{"status":0,"lines":[],"file":"{\"block\":\"starts\",\"fail\":0}\n"},{"status":0,"lines":[],"file":"judge: starts, 0 FAIL\n"},{"status":0,"lines":[],"file":"run1: delivered 28500 of 28500; 0 steady episodes: judged\n"},{"status":0,"lines":["60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/../../planted-dotdot.txt","020af70bbbd830f4b6e63a557cc87cc447eb197f0f45811fb5bbc82c14fa692b  collect/judge.txt","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/twin.txt","8475476013cb1c77cfb77c933b2c74cc4f8f0a805ae833b838c14b7c4738f90f  collect/verdicts.json","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/CON.json","496a19e86d1bad47fbde71b992c46ec3b479cd4de727b85b70a629c9be05eefc  collect/lg-cpu.txt","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/..\\..\\planted-backslash.txt","7ed1553e35730a2f2f3837948cab7d3b9f883bf342db808f22fd350a95d9ed76  collect/tarball.sha256","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/d/a.txt","cb4905469a08b0e8396dce85f5f9e12569f6cb85446bfc1227aea2bbeb465f43  probe/presence.txt","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  s14/nul","b65a1c7a85b6fcce39b5c76473c28ae456ab22affac76c43f8aaa8eabe69bed5  ds-selftest/ws_split.txt","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  s14/planted:colon.json","f43847648772b56854a462b5d074e5a49a32bb9d737a3976fbdd0a605e447520  bringup/facts.txt","c8c3ef12d154079de39ce2f3d694d1a21b8711200e075aca180d7167ec449260  s14/kernel.txt","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/Aux/x.txt","4b2930007a6a939d02f5d24419c8e17a19fbf18658815b9a7e18fcbb6d33107f  s14/server-run1.json","58d86b20e83bf95b7f897678f1ad9871dc6a82285ec646dfcac47eaab456236b  s14/bursts-run1.json","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  /npt-r72-planted/absolute.txt","51eb84b13f6f2877d4d379f61505fa5fc5fef42dadd1c9ca6acabab9a8908b69  s14/client-run1.json","7d0728fb0cfeb0f09afcd9736a4e5b5a114c287b71f143196e5e3c5b385bbd4a  s14/server-run2.json","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/x.","3d4fdf6c3fb6bfcda6d233f78ecbc1c643edbe9d38be3af96677f13d991b3cfd  s14/bursts-run2.json","b1f226ed20ceef8d1f807b57d3bef336a4d5a9cf67fe14739d5784d18b7b38a0  s14/client-run2.json","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/TWIN.txt","4bb116c5ff03a419daad0b544393a24419b0d95b57b5d7e57bedd36c57826f69  s14/server-run3.json","0ac05d406ae3ef294865c38bb947170ca8d740225c33d83da39c860334415ae5  s14/bursts-run3.json","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  s14/93.184.216.34.json","f0d2ebb58efce84b927d0bd13d4e5626134ac3495dce973a34ff227e8d26ec53  s14/client-run3.json","395f4b22cfe8734a970c275dd257a00173bf295a21e8a0126401c6473d3ffae5  s14/summary.txt","60f97c7b5bf55c5f186c5d1c79c8e3b6929c83bf2766434df9f1e1b9069db73a  collect/D/b.txt"]},{"status":1,"lines":["PING: transmit failed. General failure. ","PING: transmit failed. General failure. "]},{"status":0,"lines":["","198.51.100.20 adresine 32 bayt veri ile Ping g\u00f6nderiliyor:","198.51.100.20 yan\u0131t\u0131: bayt=32 s\u00fcre=21ms TTL=52","","198.51.100.20 i\u00e7in Ping istatistikleri:","    Paketler: G\u00f6nderilen = 100, Al\u0131nan = 100, Kaybedilen = 0 (%0 kay\u0131p),","Milisaniye olarak al\u0131\u015f-veri\u015f s\u00fcreleri:","    En Az = 20ms, En \u00c7ok = 25ms, Ortalama = 21ms"]},{"status":1,"lines":["Pinging 198.51.100.20 with 32 bytes of data:","Request timed out.","","General failure."]},{"status":0,"lines":["btime 1796721601"],"rsClock":true},{"status":0,"lines":["process: none","any-block: none","run-trial.out present","r1/probe/attempts present","r1/probe/exit.txt absent","r1/probe/presence.txt absent","r1/probe/INVALID-presence.txt absent","/var/lib/npt/run/room-02.holder absent","trial absent","trial/exit.txt absent","trial/presence.txt absent","trial/run-trial.out absent","trial.tar.gz absent","attempts 1","probe: attempts","probe: load-02.jsonl","probe: load-02.log","probe: room-02-B1.jsonl","probe: room-02-P0.jsonl","probe: room-02-P1.jsonl","probe: room-02-P2.jsonl","probe: room-02-P3.jsonl","probe: room-02-P4.jsonl","probe: stat-after.txt","probe: stat-before.txt","probe: super-02.jsonl","read 14r: cut"]},{"status":0,"lines":["process: none","any-block: none","run-collect.out present","run-collect-2.out absent","r1/collect present","r1/collect/judge.txt present","r1/collect/tarball.sha256 absent","r1.tar.gz present","read 19r: cut"]},{"status":0,"lines":["process: none","any-block: none","run-collect.out present","run-collect-2.out present","r1/collect present","r1/collect/judge.txt present","r1/collect/tarball.sha256 present","r1.tar.gz present","tarball.sha256: d6a9cd7a74e3c60f0e44dd4fb5ba1cda4cd19b03003a2a0e2923ad261331a6c5  /var/lib/npt/results/r1.tar.gz","read 19r: ended"]}],"base":{"start":1796721900,"typed":["y","vZm9vYmE"],"replies":[[0,[0]],[1,[1]],[2,[2]],[3,[3]],[4,[4]],[5,[5]],[6,[6]],[7,[7]],[8,[8]],[9,[9]],[10,[10]],[11,[11]],[12,[12]],[13,[13]],[14,[14]],[15,[15]],[16,[8]],[17,[16]],[18,[17]],[19,[18]],[20,[19]],[21,[20]],[22,[21,22,23]],[23,[18]],[24,[24]],[25,[25,26]],[26,[18]],[27,[27,28,28,29,30,31,32]],[28,[18]],[29,[18]],[30,[33]],[31,[34]],[32,[35,36,36,36,36,37]],[33,[38]],[34,[39,39,40,40,41]],[35,[42]],[36,[43,44,44,45]],[37,[46]],[38,[47,48,48,49]],[39,[50]],[40,[51]],[41,[52]],[42,[53]],[43,[54]],[44,[55]],[45,[56]],[46,[57]],[47,[58]],[48,[59]],[49,[60]],[50,[61]],[51,[62]],[52,[63]],[53,[64]],[54,[65]],[55,[66]],[56,[67]],[57,[68]],[58,[69]],[59,[70]],[60,[71]],[61,[72]],[62,[73]],[63,[74]],[64,[74]],[65,[18]],[66,[18]],[67,[75]],[68,[75]]],"signatures":{},"firewall":[],"awake":1,"vms":"# the two kept addresses\n198.51.100.20\n192.0.2.10\n","journals":{},"env":{},"jumps":[]},"walks":[{"name":"on time","item":"done","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"line":"3"},{"line":"17b"}]},"w":{}},{"name":"0: the lock held","item":"lock","expect":{"code":1,"row":"0","last":{"row":"0","fill":{"<the check>":"another start of the script is running"}},"prints":[]},"w":{"lockHeld":true}},{"name":"1: rs.nt points elsewhere","item":"texts","expect":{"code":1,"row":"1","last":{"row":"1"},"prints":[]},"w":{"replies":[[1,[76]]]}},{"name":"1a: he types n","item":"texts","expect":{"code":1,"row":"1a","last":{"row":"1a"},"prints":[]},"w":{"typed":["n"]}},{"name":"2: the last two groups differ","item":"texts","expect":{"code":1,"row":"2","last":{"row":"2"},"prints":[{"line":"1a"},{"line":"2"}]},"w":{"typed":["","y","AAAAAAAA","AAAAAAAA","AAAAAAAA"]}},{"name":"3: not RS","item":"texts","expect":{"code":1,"row":"3","last":{"row":"3"},"prints":[]},"w":{"replies":[[4,[12]]]}},{"name":"3: no login","item":"texts","expect":{"code":1,"row":"3","last":{"script":"x3-login"},"prints":[]},"w":{"replies":[[4,[77]]]}},{"name":"3: RS restarted (T0 61 s later)","item":"texts","expect":{"code":1,"row":"3","last":{"script":"x3-reboot"},"prints":[]},"w":{"start":1796722800,"replies":[[5,[78]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T09:22:00Z\ts20261208T092000Z-7\tstop\trun 4\tx-unexpected"]}}},{"name":"3: the laptop 61 s fast","item":"texts","expect":{"code":1,"row":"3","last":{"script":"x3-clock-fast","fill":{"<m>":"2"}},"prints":[]},"w":{"fast":61}},{"name":"3: the laptop 61 s slow","item":"texts","expect":{"code":1,"row":"3","last":{"script":"x3-clock-slow","fill":{"<m>":"2"}},"prints":[]},"w":{"fast":-61}},{"name":"3: RS runs another Ubuntu","item":"texts","expect":{"code":1,"row":"3","last":{"script":"x3-image"},"prints":[]},"w":{"replies":[[67,[79]]]}},{"name":"4: FAILED","item":"texts","expect":{"code":1,"row":"4","last":{"results":true},"prints":[{"row":"4"}]},"w":{"replies":[[6,[80]]]}},{"name":"5: confirmed after T0 + 15","item":"texts","expect":{"code":1,"row":"5","last":{"row":"5"},"prints":[]},"w":{"start":1796722560}},{"name":"6: user data differs","item":"texts","expect":{"code":1,"row":"6","last":{"results":true},"prints":[{"row":"6"}]},"w":{"replies":[[7,[81]]]}},{"name":"6: user data not base64","item":"texts","expect":{"code":1,"row":"6","last":{"results":true},"prints":[{"row":"6"}]},"w":{"replies":[[7,[82]]]}},{"name":"9: user data not UTF-8","item":"texts","expect":{"code":1,"row":"9","last":{"results":true},"prints":[{"row":"9","index":1}]},"w":{"replies":[[15,[83]]]}},{"name":"6: head differs","item":"texts","expect":{"code":1,"row":"6","last":{"results":true},"prints":[{"row":"6"}]},"w":{"replies":[[8,[84]]]}},{"name":"7: an address in the saved rs-peers.txt (the early path's row 23)","item":"texts","expect":{"code":1,"row":"23","last":{"row":"23"},"prints":[{"row":"7"}]},"w":{"replies":[[9,[85]]]}},{"name":"7: a key differs","item":"texts","expect":{"code":1,"row":"7","last":{"results":true},"prints":[{"row":"7"}]},"w":{"replies":[[9,[86]]]}},{"name":"8: LG not reached","item":"texts","expect":{"code":1,"row":"8","last":{"row":"8"},"prints":[]},"w":{"replies":[[10,[77]]]}},{"name":"9: FAILED","item":"texts","expect":{"code":1,"row":"9","last":{"results":true},"prints":[{"row":"9","index":0}]},"w":{"replies":[[11,[87]]]}},{"name":"9: not lg","item":"texts","expect":{"code":1,"row":"9","last":{"results":true},"prints":[{"row":"9","index":1}]},"w":{"replies":[[12,[4]]]}},{"name":"10: 10r none","item":"texts","expect":{"code":1,"row":"10","last":{"row":"10"},"prints":[]},"w":{"replies":[[20,[88]]]}},{"name":"12: C5","item":"short","expect":{"code":1,"row":"12","last":{"row":"12","label":"C5"},"prints":[],"raw":["bringup.tar.gz"]},"w":{"replies":[[22,[21,89]]]}},{"name":"12: DIFFERS","item":"texts","expect":{"code":1,"row":"12","last":{"row":"12","label":"DIFFERS"},"prints":[]},"w":{"replies":[[22,[21,90]]]}},{"name":"12: alone 0","item":"texts","expect":{"code":1,"row":"12","last":{"row":"12","label":"`alone` 0"},"prints":[]},"w":{"replies":[[22,[21,91]]]}},{"name":"12: other (no c5.txt, no STOP)","item":"texts","expect":{"code":1,"row":"12","last":{"row":"12","label":"Other"},"prints":[]},"w":{"replies":[[22,[21,92]]]}},{"name":"12: another block runs","item":"texts","expect":{"code":1,"row":"12","last":{"read":"x12-busy"},"prints":[]},"w":{"replies":[[22,[93]]]}},{"name":"12: live past 10 min","item":"texts","expect":{"code":1,"row":"12","last":{"read":"x12-limit"},"prints":[]},"w":{"replies":[[22,[21,22]]]}},{"name":"12: cut before any send","item":"texts","expect":{"code":1,"row":"12","last":{"read":"x12-cut"},"prints":[]},"w":{"replies":[[22,[94]]]}},{"name":"12: none after this start's send","item":"t4","expect":{"code":1,"row":"12","last":{"read":"x12-cnr"},"prints":[]},"w":{"replies":[[22,[21,21]]]}},{"name":"13: none after the send","item":"texts","expect":{"code":1,"row":"13","last":{"row":"13"},"prints":[]},"w":{"replies":[[25,[25,25]]]}},{"name":"14: P1 trip","item":"texts","expect":{"code":1,"row":"14","last":{"row":"14","label":"P1 trip"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"replies":[[27,[27,95]]]}},{"name":"14: the probe exited non-zero","item":"texts","expect":{"code":1,"row":"14","last":{"row":"14","index":1},"prints":[]},"w":{"replies":[[27,[27,96]]]}},{"name":"14: another block runs","item":"texts","expect":{"code":1,"row":"14","last":{"read":"x14-busy"},"prints":[]},"w":{"replies":[[27,[97]]]}},{"name":"14: none after the send","item":"t4","expect":{"code":1,"row":"14","last":{"read":"x14-cnr"},"prints":[]},"w":{"replies":[[27,[27,27]]]}},{"name":"14: live past 25 min","item":"texts","expect":{"code":1,"row":"14","last":{"read":"x14-cut"},"prints":[]},"w":{"replies":[[27,[27,28]]]}},{"name":"14: move-cut before any send (A)","item":"texts","expect":{"code":1,"row":"14","last":{"read":"x14-movecut"},"prints":[]},"w":{"replies":[[27,[98]]]}},{"name":"15: the read finds the trial not moved","item":"texts","expect":{"code":1,"row":"15","last":{"row":"15"},"prints":[]},"w":{"replies":[[27,[27,29,29]]]}},{"name":"15b: the tar fails","item":"texts","expect":{"code":1,"row":"15b","last":{"row":"15b"},"prints":[]},"w":{"replies":[[27,[27,29,30,30]],[30,[99]]]}},{"name":"16: the call refused","item":"texts","expect":{"code":1,"row":"16","last":{"row":"16"},"prints":[]},"w":{"replies":[[32,[35,35]],[33,[100]]]}},{"name":"16: another block runs","item":"short","expect":{"code":1,"row":"16","last":{"read":"x16-busy"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"replies":[[32,[101]]]}},{"name":"16: none after an exit-0 call","item":"t4","expect":{"code":1,"row":"16","last":{"read":"x16-cnr"},"prints":[]},"w":{"replies":[[32,[35,35]]]}},{"name":"16: live past D - 0:20","item":"short","expect":{"code":1,"row":"16","last":{"read":"x16-limit"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"replies":[[32,[35,36]]]}},{"name":"16: cut before any send (A)","item":"texts","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x16-cut"}]},"w":{"replies":[[32,[102]]]}},{"name":"16: a server block stopped","item":"texts","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"line":"16"}]},"w":{"replies":[[34,[103,104,105]]]}},{"name":"18: another block runs","item":"texts","expect":{"code":1,"row":"18","last":{"read":"x18-busy"},"prints":[]},"w":{"replies":[[36,[106]]]}},{"name":"18: live past 15 min","item":"short","expect":{"code":1,"row":"18","last":{"read":"x18-limit"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"replies":[[36,[43,44]]]}},{"name":"18: the call refused","item":"texts","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x18-call"}]},"w":{"replies":[[36,[43,43]],[37,[100]]]}},{"name":"18: none after an exit-0 call","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x18-cnr"}]},"w":{"replies":[[36,[43,43]]]}},{"name":"18: cut after the call","item":"texts","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x18-cut"}]},"w":{"replies":[[36,[43,107]]]}},{"name":"19: another block runs","item":"texts","expect":{"code":1,"row":"19","last":{"read":"x19-busy"},"prints":[]},"w":{"replies":[[38,[108]]]}},{"name":"19: none after the send","item":"t4","expect":{"code":1,"row":"19","last":{"read":"x19-cnr"},"prints":[]},"w":{"replies":[[38,[47,47]]]}},{"name":"boundary: collect 7 minutes over its figure","item":"short","expect":{"code":1,"row":"19","last":{"read":"x19"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"replies":[[32,[35,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,37]],[34,[39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,41]],[36,[43,44,44,44,44,44,44,44,44,44,44,44,44,45]],[38,[47,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,49]]]}},{"name":"19a: a trial file left","item":"short","expect":{"code":1,"row":"19a","last":{"read":"x19a"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"replies":[[27,[27,28,29,30,31,109]]]}},{"name":"19a: unread","item":"texts","expect":{"code":1,"row":"19a","last":{"read":"x19a-cnr"},"prints":[]},"w":{"replies":[[27,[27,28,29,30,31,77]]]}},{"name":"20: RS unread","item":"texts","expect":{"code":1,"row":"20","last":{"row":"20"},"prints":[]},"w":{"replies":[[39,[77]]]}},{"name":"21: a copied file differs from RS's line","item":"texts","expect":{"code":1,"row":"21","last":{"row":"21"},"prints":[]},"w":{"replies":[[44,[110]]]}},{"name":"22: an address planted in s14/","item":"texts","expect":{"code":1,"row":"22","last":{"row":"22"},"prints":[]},"w":{"replies":[[39,[111]],[57,[112]]]}},{"name":"23: an address planted in collect/","item":"texts","expect":{"code":1,"row":"23","last":{"row":"23"},"prints":[]},"w":{"replies":[[39,[113]],[44,[114]]]}},{"name":"24: the results file cannot be written","item":"texts","expect":{"code":1,"row":"24","last":{"row":"24"},"prints":[]},"w":{"zipDir":true}},{"name":"x: the peers call breaks","item":"texts","expect":{"code":2,"row":"7","last":{"literal":"Last step: 7"},"prints":[{"script":"x-unexpected"}]},"w":{"throwAt":"npt-rs sudo -n /usr/local/sbin/npt-ctl peers 198.51.100.20"}},{"name":"14a: past D - 2:30","item":"short","expect":{"code":1,"row":"14a","last":{"path":"M1"},"prints":[],"raw":["bringup.tar.gz"]},"w":{"start":1796726730,"replies":[[22,[23]],[25,[26]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"16a: past E - 1:00 after a wait (R12)","item":"short","expect":{"code":1,"row":"16a","last":{"path":"M2"},"prints":[],"raw":["bringup.tar.gz","trial.tar.gz"]},"w":{"start":1796726400,"replies":[[22,[23]],[24,[115]],[25,[116]],[27,[27,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,29,30,31,32]],[32,[101,101,101,101,35,37]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"18a: the server chain ends after D - 0:30","item":"m3","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"path":"M3"}]},"w":{"start":1796733600,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[36,36,36,36,36,36,36,36,36,36,36,36,37]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"R49: an scp that fails twice, then copies","item":"r49","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"replies":[[44,[77,77,55]]]}},{"name":"R74: a later copy fails for 5 minutes after a success","item":"r49","expect":{"code":1,"row":"21","last":{"row":"21"},"prints":[]},"w":{"replies":[[44,[77,77,77,77,77,77,55]],[51,[77]]]}},{"name":"R74: failures spread between successes, more than 5 minutes in all, finish","item":"r74","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"replies":[[44,[77,77,77,77,77,55]],[51,[77,77,77,77,77,62]],[61,[77,77,77,77,77,72]]]}},{"name":"R74: D reached part-way through row 21's copies","item":"r74","expect":{"code":1,"row":"21","last":{"row":"21"},"prints":[],"raw":["r1.tar.gz"]},"w":{"replies":[[32,[35,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,37]],[34,[39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,41]],[36,[43,44,44,44,44,44,44,44,44,44,44,44,44,45]],[38,[47,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,49]],[44,[77,77,77,77,77,77,77,77,55]],[45,[77,77,77,77,77,77,77,77,56]],[51,[77]]]}},{"name":"21: a split judge read and an S14 re-run (53 copies)","item":"r73","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"replies":[[39,[117]],[61,[118]],[69,[119]],[70,[120]],[71,[121]],[72,[122]],[73,[123]],[74,[124]],[75,[125]],[76,[126]],[77,[127]],[78,[128]],[79,[129]],[80,[130]],[81,[131]],[82,[132]],[83,[133]],[84,[134]],[85,[135]],[86,[136]],[87,[137]],[88,[118]],[89,[62]],[90,[63]],[91,[64]],[92,[65]],[93,[66]],[94,[67]],[95,[68]],[96,[69]],[97,[70]],[98,[71]],[99,[138]]]}},{"name":"R72: five planted names in row 20's lines","item":"r72","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"replies":[[39,[139]]]}},{"name":"R75: a restart after the server chain's call, LG deleted (every LG call fails)","item":"r75","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"literal":"Rows 8 to 11 and 13 skipped: an earlier start already started the server chain, so the laptop does not need LG again."},{"line":"17b"}]},"w":{"start":1796725800,"replies":[[10,[77]],[11,[77]],[12,[77]],[13,[77]],[14,[77]],[15,[77]],[16,[77]],[18,[77]],[21,[77]],[22,[23]],[24,[77]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[34,[41]],[35,[140]],[68,[77]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"R75: the same, the earlier start's ping and 'LG is free' journalled","item":"r75","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"literal":"Rows 8 to 11 and 13 skipped: an earlier start already started the server chain, so the laptop does not need LG again."}]},"w":{"start":1796725800,"replies":[[10,[77]],[11,[77]],[12,[77]],[13,[77]],[14,[77]],[15,[77]],[16,[77]],[18,[77]],[21,[77]],[22,[23]],[24,[77]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[34,[41]],[35,[140]],[68,[77]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tdone\trun 17 #1\texit 0","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tdone\trun 17b\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"R77: ping.exe in Turkish","item":"r77","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"replies":[[35,[141]]]}},{"name":"R77: no statistics lines","item":"r77","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"replies":[[35,[142]]]}},{"name":"2: the two groups typed with spaces","item":"r69","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"typed":["y"," vZm9\tvY mE "]}},{"name":"2: only the last group typed","item":"r69","expect":{"code":1,"row":"2","last":{"row":"2"},"prints":[]},"w":{"typed":["y","vYmE","vYmE","vYmE"]}},{"name":"3: T0 1 s later","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796722800,"replies":[[5,[143]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T09:22:00Z\ts20261208T092000Z-7\tstop\trun 4\tx-unexpected"]}}},{"name":"resume: 12 sent before, ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 12 sent before, live then ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[22,23]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 12 sent before, none","item":"t4","expect":{"code":1,"row":"12","last":{"read":"x12-cnr"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[21]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 12 sent before, cut","item":"t4","expect":{"code":1,"row":"12","last":{"read":"x12-cut"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[94]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 14 sent before, ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[29,30,31,32]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 14 sent before, live then ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[28,28,29,30,31,32]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 14 sent before, none","item":"t4","expect":{"code":1,"row":"14","last":{"read":"x14-cnr"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[27]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 14 sent before, cut","item":"t4","expect":{"code":1,"row":"14","last":{"read":"x14-cut"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[144]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 16 sent before, ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 16 sent before, live then ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[36,37]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 16 sent before, none","item":"t4","expect":{"code":1,"row":"16","last":{"read":"x16-cnr"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[35]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 16 sent before, cut","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x16-cut"}]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[102]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 18 sent before, ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[45]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 18 sent before, live then ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[44,45]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 18 sent before, none","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x18-cnr"}]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[43]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 18 sent before, cut","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[{"read":"x18-cut"}]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[107]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 19 sent before, live then ended","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[45]],[38,[48,49]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 19 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 19 sent before, cut, re-run","item":"t4","expect":{"code":0,"row":"25","last":{"row":"25"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[45]],[38,[145,146]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 19 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}},{"name":"resume: 19 sent before, none","item":"t4","expect":{"code":1,"row":"19","last":{"read":"x19-cnr"},"prints":[]},"w":{"start":1796725800,"replies":[[22,[23]],[25,[26]],[27,[30,30,31,32]],[32,[37]],[36,[45]],[38,[47]]],"journals":{"npt-run-journal-a7cb728ac21aa2cb.txt":["2026-12-08T09:21:00Z\ts20261208T092000Z-7\tstart\trun\t","2026-12-08T09:21:00Z\ts20261208T092000Z-7\tdone\trun 2 #1\thost key confirmed SHA256:Zm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vZm9vYmE","2026-12-08T09:21:05Z\ts20261208T092000Z-7\tdone\trun 3 #2\tT0=1796721600 F=0","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 12 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 13 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 14 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 15b #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 16 #2\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 18 #1\t","2026-12-08T10:25:00Z\ts20261208T092000Z-7\tsent\trun 19 #1\t","2026-12-08T10:26:00Z\ts20261208T092000Z-7\tstop\trun 12\tx-unexpected"]}}}]}
'@
# ---- end: written by tools/gen-data.mjs ----

# ---- small helpers ----------------------------------------------------------------------------------------------

# A property of a parsed JSON object, or nothing when it is absent or null (StrictMode refuses a missing property).
# Callers wrap an array property in @() so that an absent and an empty one both read as @().
function Get-JsonProperty {
  param([AllowNull()][object]$Object, [Parameter(Mandatory = $true)][string]$Name)
  if ($null -eq $Object) { return }
  $p = $Object.PSObject.Properties[$Name]
  if ($null -eq $p -or $null -eq $p.Value) { return }
  return $p.Value
}

# The clock and the wait, as two functions, so the read loop's tests replace them by name (never through a mode).
function Get-RunClock {
  return [System.DateTime]::UtcNow
}
function Wait-RunSeconds {
  param([Parameter(Mandatory = $true)][int]$Seconds)
  Microsoft.PowerShell.Utility\Start-Sleep -Seconds $Seconds
}

# ---- the one write helper: UTF-8 with no byte-order mark, LF line ends (R4's plain sha256sum -c reads them) -----

# The bytes of a file of lines: each line, then one LF; UTF-8 with no byte-order mark. A line holding a CR or an LF is
# refused, so no file gets a CRLF from a value.
function ConvertTo-RunFileBytes {
  param([Parameter(Mandatory = $true)][AllowEmptyCollection()][AllowEmptyString()][string[]]$Lines)
  $sb = [System.Text.StringBuilder]::new()
  foreach ($line in $Lines) {
    if ($line.Contains("`r") -or $line.Contains("`n")) { throw 'A line to write holds a line break.' }
    [void]$sb.Append($line)
    [void]$sb.Append("`n")
  }
  $utf8 = [System.Text.UTF8Encoding]::new($false, $true)
  return , $utf8.GetBytes($sb.ToString())
}

# Writes (or, with -Append, adds) lines to a file by an absolute path, and flushes them to the disk before it returns.
function Write-RunFile {
  param(
    [Parameter(Mandatory = $true)][string]$Path,
    [Parameter(Mandatory = $true)][AllowEmptyCollection()][AllowEmptyString()][string[]]$Lines,
    [switch]$Append
  )
  if (-not [System.IO.Path]::IsPathRooted($Path)) { throw 'Write-RunFile takes an absolute path.' }
  $bytes = ConvertTo-RunFileBytes -Lines $Lines
  $fileMode = [System.IO.FileMode]::Create
  if ($Append) { $fileMode = [System.IO.FileMode]::Append }
  $fs = [System.IO.FileStream]::new($Path, $fileMode, [System.IO.FileAccess]::Write, [System.IO.FileShare]::Read)
  try {
    $fs.Write($bytes, 0, $bytes.Length)
    $fs.Flush($true)
  } finally {
    $fs.Dispose()
  }
}

# ---- the run's folders (the plan's P7) ---------------------------------------------------------------------------

# The run's folders, from the script's own path. The clone is the folder two levels above the script's folder
# (<clone>\spikes\netcode-proof-run\r1-run.ps1), and it must hold the frozen tree .gate\npt-run. The results go in
# <clone>\.gate\npt-results-raw\<k> (R47: one run folder per machine pair, <k> the pair's key from R30, resolved with
# the journal at row 2: Get-PairRunFolder; its results\ is what he may send once rows 22 to 24 have run, its raw\ is
# never sent), the SSH config and its known_hosts in <clone>\.gate\npt-run-ssh (with R81's two fetch files, row 2's
# key read's own config and known_hosts, which nothing else reads), and the journal beside the results,
# outside them (one per machine pair, named by RS's key: Get-PairJournalPath). .gate is ignored by git; the script's
# own folder is a tracked path in his clone of a public repository, so nothing is ever written there.
function Get-RunPaths {
  param([Parameter(Mandatory = $true)][string]$ScriptPath)
  $scriptDir = [System.IO.Path]::GetDirectoryName([System.IO.Path]::GetFullPath($ScriptPath))
  $clone = $null
  if (-not [string]::IsNullOrEmpty($scriptDir)) { $clone = [System.IO.Path]::GetDirectoryName([System.IO.Path]::GetDirectoryName($scriptDir)) }
  if ([string]::IsNullOrEmpty($clone)) { throw 'The script is not two folders inside a clone.' }
  $gate = [System.IO.Path]::Combine($clone, '.gate')
  $frozen = [System.IO.Path]::Combine($gate, 'npt-run')
  if (-not [System.IO.Directory]::Exists($frozen)) { throw 'The frozen tree .gate\npt-run is not in the clone two folders above the script.' }
  $run = [System.IO.Path]::Combine($gate, 'npt-results-raw')
  $ssh = [System.IO.Path]::Combine($gate, 'npt-run-ssh')
  return [pscustomobject]@{
    ScriptDir = $scriptDir
    Clone = $clone
    Gate = $gate
    Frozen = $frozen
    RunDir = $run
    SshDir = $ssh
    SshConfig = [System.IO.Path]::Combine($ssh, 'config')
    KnownHosts = [System.IO.Path]::Combine($ssh, 'known_hosts')
    FetchConfig = [System.IO.Path]::Combine($ssh, 'fetch-config')
    FetchKnownHosts = [System.IO.Path]::Combine($ssh, 'fetch-known_hosts')
    Key = [System.IO.Path]::Combine($ssh, 'npt_r1')
    Lock = [System.IO.Path]::Combine($gate, 'npt-run.lock')
  }
}

# row G7: by construction (the script as built; C9's tests read it)
# ---- the one native-call wrapper: each program by its fixed full path ------------------------------------------

# Runs one program of the table with its arguments (and, for row 10's loadkey, one line on its stdin). Its stdout
# comes back as lines and its exit status as Status; its stderr is not redirected (5.1 would turn it into error
# records: P6), so it reaches his console as the program writes it.
function Invoke-Native {
  param(
    [Parameter(Mandatory = $true)][string]$Program,
    [Parameter(Mandatory = $true)][AllowEmptyCollection()][string[]]$Arguments,
    [AllowNull()][object]$InputText = $null
  )
  if (-not $script:Programs.Contains($Program)) { throw ('The script runs no program called ' + $Program + '.') }
  $exe = $script:Programs[$Program]
  if ($null -ne $InputText) {
    $out = [string]$InputText | & $exe @Arguments
    $status = $LASTEXITCODE
  } else {
    $out = & $exe @Arguments
    $status = $LASTEXITCODE
  }
  $lines = @()
  if ($null -ne $out) { $lines = @($out | Microsoft.PowerShell.Core\ForEach-Object { [string]$_ }) }
  return [pscustomobject]@{ Status = $status; Lines = $lines }
}

# One command on a host of the run's SSH config (npt-rs, or npt-lg through it), as one argument: Windows OpenSSH by
# its full path, with -F and the run's config, and any options before the host.
function Invoke-Remote {
  param(
    [Parameter(Mandatory = $true)][ValidateSet('npt-rs', 'npt-lg')][string]$HostAlias,
    [Parameter(Mandatory = $true)][string]$Command,
    [AllowEmptyCollection()][string[]]$Options = @(),
    [AllowNull()][object]$InputText = $null
  )
  $a = [System.Collections.Generic.List[string]]::new()
  $a.Add('-F')
  $a.Add($script:Paths.SshConfig)
  foreach ($o in $Options) { $a.Add($o) }
  $a.Add($HostAlias)
  $a.Add($Command)
  return Invoke-Native -Program 'ssh' -Arguments $a.ToArray() -InputText $InputText
}

# ---- the journal: a send is journalled before it goes out (N14's journal; the lock is U4's) ----------------------
# One line per event, five fields joined by a tab: the UTC time, this start's id, the kind (start, sent, done, stop),
# the key (a command key, the mode for a start, a row for a stop, `run 25` for Done's own `done` line with no
# detail: R42, or `run 17b` for 'LG is free''s own `done` line with no detail: R75) and a detail. A cut or unreadable
# line stops the reading: it never reads as "never sent".

function New-StartId {
  param([Parameter(Mandatory = $true)][datetime]$Now, [Parameter(Mandatory = $true)][int]$ProcessId)
  return 's' + $Now.ToUniversalTime().ToString("yyyyMMdd'T'HHmmss'Z'", [System.Globalization.CultureInfo]::InvariantCulture) + '-' + $ProcessId
}

function ConvertTo-JournalLine {
  param(
    [Parameter(Mandatory = $true)][datetime]$Time,
    [Parameter(Mandatory = $true)][string]$StartId,
    [Parameter(Mandatory = $true)][ValidateSet('start', 'sent', 'done', 'stop')][string]$Kind,
    [Parameter(Mandatory = $true)][string]$Key,
    [AllowEmptyString()][string]$Detail = ''
  )
  foreach ($field in @($StartId, $Key, $Detail)) {
    if ($field.Contains("`t") -or $field.Contains("`r") -or $field.Contains("`n")) { throw 'A journal field holds a tab or a line break.' }
  }
  $stamp = $Time.ToUniversalTime().ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", [System.Globalization.CultureInfo]::InvariantCulture)
  return ($stamp, $StartId, $Kind, $Key, $Detail) -join "`t"
}

# The journal's entries, in file order, from its whole text; an unreadable text throws.
function ConvertFrom-JournalText {
  param([Parameter(Mandatory = $true)][AllowEmptyString()][string]$Text)
  if ($Text.Length -eq 0) { return }
  if (-not $Text.EndsWith("`n", [System.StringComparison]::Ordinal)) { throw 'The journal cannot be read: its last line is cut.' }
  $n = 0
  foreach ($line in $Text.Substring(0, $Text.Length - 1).Split("`n")) {
    $n++
    $f = $line.Split("`t")
    $ok = $f.Count -eq 5 -and $f[0] -cmatch '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$' -and $f[1] -cmatch '^s\d{8}T\d{6}Z-\d+$' -and $f[2] -cmatch '^(start|sent|done|stop)$' -and -not $f[4].Contains("`r")
    if ($ok -and ($f[2] -ceq 'sent' -or $f[2] -ceq 'done')) { $ok = $f[3] -cmatch '^(run [0-9a-z]+|PF\d+) #\d+$' -or ($f[2] -ceq 'done' -and ($f[3] -ceq 'run 25' -or $f[3] -ceq 'run 17b') -and $f[4].Length -eq 0) }
    if ($ok -and $f[2] -ceq 'start') { $ok = $f[3] -cmatch '^(run|preflight|replay)$' }
    if (-not $ok) { throw ('The journal cannot be read: line ' + $n + ' is not a journal line.') }
    $styles = [System.Globalization.DateTimeStyles]::AdjustToUniversal -bor [System.Globalization.DateTimeStyles]::AssumeUniversal
    $time = [System.DateTime]::ParseExact($f[0], "yyyy-MM-dd'T'HH:mm:ss'Z'", [System.Globalization.CultureInfo]::InvariantCulture, $styles)
    [pscustomobject]@{ Time = $time; StartId = $f[1]; Kind = $f[2]; Key = $f[3]; Detail = $f[4] }
  }
}

# The journal file's entries (none when it does not exist yet). Its bytes must be UTF-8.
function Read-RunJournal {
  param([Parameter(Mandatory = $true)][string]$Path)
  if (-not [System.IO.File]::Exists($Path)) { return }
  $utf8 = [System.Text.UTF8Encoding]::new($false, $true)
  ConvertFrom-JournalText -Text $utf8.GetString([System.IO.File]::ReadAllBytes($Path))
}

function Add-JournalLine {
  param(
    [Parameter(Mandatory = $true)][string]$Path,
    [Parameter(Mandatory = $true)][string]$StartId,
    [Parameter(Mandatory = $true)][string]$Kind,
    [Parameter(Mandatory = $true)][string]$Key,
    [AllowEmptyString()][string]$Detail = ''
  )
  $line = ConvertTo-JournalLine -Time (Get-RunClock) -StartId $StartId -Kind $Kind -Key $Key -Detail $Detail
  Write-RunFile -Path $Path -Lines @($line) -Append
}

# A step's context from the journal (R23): B when this start sent one of the step's keys, C when only an earlier start
# did, A when no start did. Keys match exactly. SentAt is the latest such send (B's or C's limit counts from it).
function Get-SendContext {
  param(
    [Parameter(Mandatory = $true)][AllowEmptyCollection()][object[]]$Entries,
    [Parameter(Mandatory = $true)][string]$StartId,
    [Parameter(Mandatory = $true)][AllowEmptyCollection()][string[]]$SendKeys
  )
  $mine = $null
  $before = $null
  foreach ($e in $Entries) {
    if ($e.Kind -cne 'sent') { continue }
    $hit = $false
    foreach ($k in $SendKeys) { if ($e.Key -ceq $k) { $hit = $true } }
    if (-not $hit) { continue }
    if ($e.StartId -ceq $StartId) { $mine = $e } else { $before = $e }
  }
  if ($null -ne $mine) { return [pscustomobject]@{ Context = 'B'; SentAt = $mine.Time; Key = $mine.Key } }
  if ($null -ne $before) { return [pscustomobject]@{ Context = 'C'; SentAt = $before.Time; Key = $before.Key } }
  return [pscustomobject]@{ Context = 'A'; SentAt = $null; Key = $null }
}

# Sends one embedded command: the journal line first, flushed, then the call; a failed journal write sends nothing.
# The command text is the embedded one with its values put in by the caller (N28 is U4's).
function Send-Remote {
  param(
    [Parameter(Mandatory = $true)][string]$Key,
    [Parameter(Mandatory = $true)][string]$HostAlias,
    [Parameter(Mandatory = $true)][string]$Command,
    [Parameter(Mandatory = $true)][string]$JournalPath,
    [Parameter(Mandatory = $true)][string]$StartId,
    [AllowNull()][object]$InputText = $null
  )
  if (-not $script:Commands.Contains($Key)) { throw ('No embedded command has the key ' + $Key + '.') }
  Add-JournalLine -Path $JournalPath -StartId $StartId -Kind 'sent' -Key $Key
  $r = Invoke-Remote -HostAlias $HostAlias -Command $Command -InputText $InputText
  Add-JournalLine -Path $JournalPath -StartId $StartId -Kind 'done' -Key $Key -Detail ('exit ' + $r.Status)
  return $r
}

# ---- the marker reads and the decision table (reads.decide, reads.texts) ---------------------------------------

# A read's answers, as the table names them (every answer but could-not-read).
function Get-ReadAnswers {
  param([Parameter(Mandatory = $true)][object]$Reads, [Parameter(Mandatory = $true)][string]$ReadId)
  $seen = [System.Collections.Generic.List[string]]::new()
  foreach ($e in @($Reads.decide)) {
    if ($e.read -ceq $ReadId -and $e.answer -cne 'could-not-read' -and -not $seen.Contains($e.answer)) { $seen.Add($e.answer) }
  }
  return $seen.ToArray()
}

# A read that could not be read, and why.
function New-ReadFailure {
  param([Parameter(Mandatory = $true)][string]$Why)
  return [pscustomobject]@{ Ok = $false; Answer = $null; Data = @(); Why = $Why }
}

# A read's output against the reads' rule: exit 0, output not empty, exactly one closing line `read <id>: <answer>`,
# last, for this read, with one of its answers. Anything else is could-not-read (Ok false, with why).
function ConvertFrom-ReadOutput {
  param(
    [Parameter(Mandatory = $true)][string]$ReadId,
    [Parameter(Mandatory = $true)][string[]]$Answers,
    [AllowNull()][object]$Status,
    [AllowNull()][AllowEmptyCollection()][string[]]$Lines
  )
  if ($null -eq $Status -or $Status -ne 0) { return New-ReadFailure -Why ('exit ' + $Status) }
  $ls = @()
  if ($null -ne $Lines) { $ls = @($Lines | Microsoft.PowerShell.Core\ForEach-Object { $_.TrimEnd("`r") }) }
  if ((($ls -join "`n").Trim()).Length -eq 0) { return New-ReadFailure -Why 'empty output' }
  $closing = @()
  for ($i = 0; $i -lt $ls.Count; $i++) { if ($ls[$i] -cmatch '^read [0-9]+r: ') { $closing += $i } }
  if ($closing.Count -ne 1) { return New-ReadFailure -Why ([string]$closing.Count + ' closing lines') }
  if ($closing[0] -ne $ls.Count - 1) { return New-ReadFailure -Why 'the closing line is not last' }
  $m = [System.Text.RegularExpressions.Regex]::Match($ls[$ls.Count - 1], '^read ([0-9]+r): ([a-z-]+)$')
  if (-not $m.Success -or $m.Groups[1].Value -cne $ReadId) { return New-ReadFailure -Why 'another read''s or a malformed closing line' }
  if ($Answers -cnotcontains $m.Groups[2].Value) { return New-ReadFailure -Why ('not one of its answers: ' + $m.Groups[2].Value) }
  $data = @()
  if ($ls.Count -gt 1) { $data = @($ls[0..($ls.Count - 2)]) }
  return [pscustomobject]@{ Ok = $true; Answer = $m.Groups[2].Value; Data = $data; Why = $null }
}

# The table's one entry for a read at a step, for its parsed result and a context; with two (a `none` with its
# any-block split), the data's `any-block:` line picks one.
function Get-DecideEntry {
  param(
    [Parameter(Mandatory = $true)][object]$Reads,
    [Parameter(Mandatory = $true)][string]$ReadId,
    [Parameter(Mandatory = $true)][string]$Step,
    [Parameter(Mandatory = $true)][object]$Parsed,
    [Parameter(Mandatory = $true)][ValidateSet('A', 'B', 'C')][string]$Context
  )
  $answer = 'could-not-read'
  if ($Parsed.Ok) { $answer = $Parsed.Answer }
  $es = @(foreach ($e in @($Reads.decide)) { if ($e.read -ceq $ReadId -and $e.step -ceq $Step -and $e.answer -ceq $answer -and $e.context -ceq $Context) { $e } })
  $what = $ReadId + ' at ' + $Step + ', ' + $answer + ', context ' + $Context
  if ($es.Count -eq 1 -and $es[0].any_block -ceq 'any') { return $es[0] }
  $none = @(foreach ($e in $es) { if ($e.any_block -ceq 'none') { $e } })
  $live = @(foreach ($e in $es) { if ($e.any_block -ceq 'live') { $e } })
  if ($es.Count -ne 2 -or $none.Count -ne 1 -or $live.Count -ne 1) { throw ('The decision table has ' + $es.Count + ' entries for ' + $what + '.') }
  foreach ($l in @($Parsed.Data)) { if ($l -ceq 'any-block: live') { return $live[0] } }
  return $none[0]
}

# An entry's texts, word for word, in the order the entry names them.
function Get-DecideTexts {
  param([Parameter(Mandatory = $true)][object]$Reads, [Parameter(Mandatory = $true)][object]$Entry)
  foreach ($id in @(Get-JsonProperty -Object $Entry -Name 'texts')) {
    $t = Get-JsonProperty -Object $Reads.texts -Name $id
    $text = Get-JsonProperty -Object $t -Name 'text'
    if ($null -eq $text) { throw ('The decision table names a text it does not hold: ' + $id + '.') }
    [string]$text
  }
}

# One marker read: the read, its closing token parsed, could-not-read retried every 30 s while the next try still
# starts by the deadline (the cell's limit, from the caller: U4 counts it from the journal and the anchor), then the
# table's entry and its texts. It sends nothing.
function Invoke-MarkerRead {
  param(
    [Parameter(Mandatory = $true)][object]$Reads,
    [Parameter(Mandatory = $true)][string]$ReadId,
    [Parameter(Mandatory = $true)][string]$Step,
    [Parameter(Mandatory = $true)][ValidateSet('A', 'B', 'C')][string]$Context,
    [Parameter(Mandatory = $true)][string]$Command,
    [Parameter(Mandatory = $true)][datetime]$Deadline,
    [string]$HostAlias = 'npt-rs'
  )
  $answers = Get-ReadAnswers -Reads $Reads -ReadId $ReadId
  $tries = 0
  while ($true) {
    $tries++
    $r = Invoke-Remote -HostAlias $HostAlias -Command $Command
    $p = ConvertFrom-ReadOutput -ReadId $ReadId -Answers $answers -Status $r.Status -Lines $r.Lines
    if ($p.Ok) { break }
    if ((Get-RunClock).AddSeconds(30) -gt $Deadline) { break }
    Wait-RunSeconds -Seconds 30
  }
  $e = Get-DecideEntry -Reads $Reads -ReadId $ReadId -Step $Step -Parsed $p -Context $Context
  return [pscustomobject]@{ Parsed = $p; Entry = $e; Texts = @(Get-DecideTexts -Reads $Reads -Entry $e); Tries = $tries }
}

# The decide walk (U5's preflight runs it on 5.1): every read at every step, for each of its answers and
# could-not-read, in A, B and C (and both any-block lines), resolves to one entry; every entry that applies has an
# action, every text it names is held word for word, every backticked text in its action is named, an action that
# stops names a text, and every send is an embedded command. It returns the faults it finds (none on a sound table)
# and what it counted.
function Test-DecideWalk {
  param([Parameter(Mandatory = $true)][object]$Reads, [Parameter(Mandatory = $true)][System.Collections.Specialized.IOrderedDictionary]$Commands)
  $faults = [System.Collections.Generic.List[string]]::new()
  $resolved = 0
  $steps = [System.Collections.Generic.List[string]]::new()
  foreach ($e in @($Reads.decide)) { $k = $e.read + '|' + $e.step; if (-not $steps.Contains($k)) { $steps.Add($k) } }
  foreach ($k in $steps) {
    $readId, $step = $k.Split('|')
    foreach ($answer in @(@(Get-ReadAnswers -Reads $Reads -ReadId $readId) + 'could-not-read')) {
      foreach ($ctx in 'A', 'B', 'C') {
        foreach ($block in 'none', 'live') {
          $parsed = [pscustomobject]@{ Ok = ($answer -cne 'could-not-read'); Answer = $answer; Data = @('any-block: ' + $block); Why = $null }
          try {
            $null = Get-DecideEntry -Reads $Reads -ReadId $readId -Step $step -Parsed $parsed -Context $ctx
            $resolved++
          } catch {
            $faults.Add($readId + ' ' + $step + ' ' + $answer + ' ' + $ctx + ' any-block ' + $block + ': ' + $_.Exception.Message)
          }
        }
      }
    }
  }
  $entries = 0
  $withText = 0
  foreach ($e in @($Reads.decide)) {
    $entries++
    $where = $e.read + ' ' + $e.step + ' ' + $e.answer + ' ' + $e.context + ' ' + $e.any_block
    $action = Get-JsonProperty -Object $e -Name 'action'
    $applies = Get-JsonProperty -Object $e -Name 'applies'
    if ($action -isnot [string] -or $action.Length -eq 0) { $faults.Add($where + ': no action'); continue }
    if ($applies -ne $true) {
      if ($applies -ne $false) { $faults.Add($where + ': applies is neither true nor false') }
      continue
    }
    $ids = @(Get-JsonProperty -Object $e -Name 'texts')
    if ($ids.Count -gt 0) { $withText++ }
    if ($ids.Count -eq 0 -and $action -cmatch '\bstops?\b') { $faults.Add($where + ': it stops with no text') }
    foreach ($id in $ids) {
      $text = Get-JsonProperty -Object (Get-JsonProperty -Object $Reads.texts -Name $id) -Name 'text'
      if ($text -isnot [string] -or $text.Length -eq 0) { $faults.Add($where + ': the text ' + $id + ' is not held') }
    }
    foreach ($m in [System.Text.RegularExpressions.Regex]::Matches($action, '`(x[0-9a-z-]+)`')) {
      if ($ids -cnotcontains $m.Groups[1].Value) { $faults.Add($where + ': the action names ' + $m.Groups[1].Value + ', the entry does not') }
    }
    foreach ($s in @(Get-JsonProperty -Object $e -Name 'sends')) {
      if (-not $Commands.Contains($s)) { $faults.Add($where + ': it sends ' + $s + ', which is not embedded') }
    }
  }
  return [pscustomobject]@{ Faults = $faults.ToArray(); Resolved = $resolved; Entries = $entries; WithText = $withText }
}

# ---- run's rows 0 to 13 (U4a): what they print, check and send ---------------------------------------------------
# Every external effect goes through a function the walks replace by name (tests/run-rows.test.mjs): Invoke-Native
# for every program, Get-RunClock and Wait-RunSeconds for time, Read-OperatorLine for his typing, and the four
# Windows checks (Test-RunElevated reads whoami through the wrapper; Get-ProgramSignature, Get-FirewallFindings and
# Request-StayAwake call Windows itself). Texts come from the generated block ($Run.rows, $Run.script_texts and
# $Reads.texts), never typed here.

# A line on the screen (and in memory, for the walks); never into a file.
function Write-RunLine {
  param([AllowEmptyString()][string]$Line)
  $script:Printed.Add($Line)
  Microsoft.PowerShell.Utility\Write-Host $Line
}

# A line for his console only (the error's first line under x-unexpected): never into a file.
function Write-ConsoleOnly {
  param([AllowEmptyString()][string]$Line)
  $script:ConsoleOnly.Add($Line)
  Microsoft.PowerShell.Utility\Write-Host $Line
}

# What he types at the screen's question.
function Read-OperatorLine {
  param([Parameter(Mandatory = $true)][string]$Prompt)
  return [string](Microsoft.PowerShell.Utility\Read-Host -Prompt $Prompt)
}

# A row's stop: its own text, which the top-level catch prints (and never wraps as x-unexpected). -ShortPath marks a
# stop the short path follows (rows 20m-24: every stop from row 12's send to row 16's call, and the four stops after
# it that R41 adds: Test-ShortPathStop).
function Stop-RunStep {
  param([Parameter(Mandatory = $true)][string]$Row, [Parameter(Mandatory = $true)][string]$Text, [switch]$ShortPath)
  $e = [System.InvalidOperationException]::new($Text)
  $e.Data['npt-stop'] = $Row
  if ($ShortPath) { $e.Data['npt-short-path'] = $true }
  throw $e
}

# R41: whether a decide entry's stop is one the short path follows after row 16's call, by its text's id in
# run.short_path (x16-limit, x18-limit, x19, x19a); their could-not-read twins and the busy waits are not.
function Test-ShortPathStop {
  param([Parameter(Mandatory = $true)][object]$Entry)
  $ids = @(Get-JsonProperty -Object $Entry -Name 'texts')
  if ($ids.Count -eq 0) { return $false }
  return (@($script:Run.short_path.added) -ccontains [string]$ids[0])
}

# A row's printed stop text from the generated block, by its label (or its place, for row 9's two unlabelled ones),
# with its placeholders filled.
function Get-RowText {
  param(
    [Parameter(Mandatory = $true)][string]$Row,
    [AllowEmptyString()][string]$Label = '',
    [int]$Index = -1,
    [hashtable]$Fill = @{}
  )
  $ts = @(Get-JsonProperty -Object $script:Run.rows -Name $Row)
  $pick = @(foreach ($t in $ts) { if ([string]$t.label -ceq $Label) { $t } })
  if ($Index -ge 0) { $pick = @($ts[$Index]) }
  if ($pick.Count -ne 1) { throw ('Row ' + $Row + ' has no one text for ''' + $Label + '''.') }
  $text = [string]$pick[0].text
  foreach ($k in $Fill.Keys) { $text = $text.Replace([string]$k, [string]$Fill[$k]) }
  if ($text -cmatch '<[^<>]+>') { throw ('Row ' + $Row + '''s text is left with a placeholder.') }
  return $text
}

# row G11: values only by their fixed patterns
# A value against its pattern from the generated block (N28), and npt_valid_ipv4's refusals for the two addresses;
# -With puts a value into the pattern first (<hostline>'s <LG>).
function Test-RunValue {
  param([Parameter(Mandatory = $true)][string]$Name, [AllowNull()][object]$Value, [hashtable]$With = @{})
  if ($null -eq $Value) { return $false }
  $v = Get-JsonProperty -Object $script:Run.values -Name $Name
  if ($null -eq $v) { throw ('No pattern for ' + $Name + '.') }
  $pattern = [string]$v.pattern
  foreach ($k in $With.Keys) { $pattern = $pattern.Replace([string]$k, [System.Text.RegularExpressions.Regex]::Escape([string]$With[$k])) }
  $s = [string]$Value
  if ($s -cnotmatch $pattern) { return $false }
  foreach ($r in @(Get-JsonProperty -Object $v -Name 'refuses')) {
    $o = $s.Split('.')
    $hits = 0
    $terms = @($r.terms)
    foreach ($t in $terms) {
      $x = [int]$o[0]
      if ([string]$t.octet -ceq 'b') { $x = [int]$o[1] }
      $n = [int]$t.n
      if (([string]$t.cmp -ceq '==' -and $x -eq $n) -or ([string]$t.cmp -ceq '>=' -and $x -ge $n) -or ([string]$t.cmp -ceq '<=' -and $x -le $n)) { $hits++ }
    }
    if (([string]$r.join -ceq 'any' -and $hits -gt 0) -or ([string]$r.join -ceq 'all' -and $hits -eq $terms.Count)) { return $false }
  }
  return $true
}

# An embedded command with its values put in, each only after its pattern holds (N28).
function Format-RemoteCommand {
  param([Parameter(Mandatory = $true)][string]$Key, [hashtable]$Values = @{})
  if (-not $script:Commands.Contains($Key)) { throw ('No embedded command has the key ' + $Key + '.') }
  $c = [string]$script:Commands[$Key]
  foreach ($m in [System.Text.RegularExpressions.Regex]::Matches($c, '<(RS|LG|s|hostline)>')) {
    if (-not $Values.ContainsKey($m.Value)) { throw ('No value for ' + $m.Value + ' in ' + $Key + '.') }
  }
  foreach ($k in @($Values.Keys)) {
    $with = @{}
    if ([string]$k -ceq '<hostline>') { $with['<LG>'] = $Values['<LG>'] }
    if (-not (Test-RunValue -Name ([string]$k) -Value $Values[$k] -With $with)) { throw ('The value for ' + $k + ' does not hold its pattern.') }
    $c = $c.Replace([string]$k, [string]$Values[$k])
  }
  return $c
}

# The run's state for one start: its id and start time, the row it is in, what it has read, and what it ran.
function New-RunState {
  param([Parameter(Mandatory = $true)][object]$Paths)
  $now = Get-RunClock
  return [pscustomobject]@{
    Paths = $Paths
    StartId = (New-StartId -Now $now -ProcessId $PID)
    Start = $now
    Row = 'none'
    Done = [System.Collections.Generic.List[string]]::new()
    Reached = [System.Collections.Generic.List[string]]::new()
    Vms = @()
    RS = $null
    LG = $null
    LgKey = $null
    Journal = $null
    PairDir = $null
    Results = $null
    Raw = $null
    KnownHostsWritten = $false
    CopyBudget = $null
    T0 = $null
    F = $null
    D = $null
    LGB = $null
    E = $null
    Trial = $null
    TrialKept = $null
    TrialSums = @()
    ServerStopped = $false
    Miss = $null
    TrialLines = @()
    RsBuild = $null
    LgBuild = $null
    Bringup = @()
    Collect = @()
    RsSums = @()
    BringupSums = @()
    Named = [System.Collections.Generic.List[string]]::new()
    Short = $false
    Early = $false
    LgFreeRead = $false
    Archive = $null
    ArchiveSum = $null
    RetryEnd = $null
  }
}

# R89 ("Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal"): one lost connection no longer ends a run. Every
# call of run.retry's list, and no other, goes through here: with -Send each try goes through Send-Remote (its own
# `sent` and `done` lines), else through Invoke-Remote. Any status but 255 (ssh's own: the command's exit never came
# back) returns at once and clears the budget. On 255 it waits 30 s and tries again, the same command, options and
# stdin, while the next try starts within the budget (300 s; 60 s for row 3's first call), counted from the first 255
# since the last answered call: State.RetryEnd holds its end, so the calls after a spent budget share it. Then the 255
# comes back and the row's own rule applies. A send that comes back 255 clears it, since the run may go on after it.
# It prints nothing: ssh's own line shows each failure.
function Invoke-RemoteRetry {
  param(
    [Parameter(Mandatory = $true)][object]$State,
    [Parameter(Mandatory = $true)][string]$Key,
    [Parameter(Mandatory = $true)][ValidateSet('npt-rs', 'npt-lg')][string]$HostAlias,
    [hashtable]$Values = @{},
    [AllowEmptyCollection()][string[]]$Options = @(),
    [AllowNull()][object]$InputText = $null,
    [switch]$Send
  )
  $rule = $script:Run.retry
  if (@($rule.calls) -cnotcontains $Key) { throw ('No retried call has the key ' + $Key + '.') }
  if ($Send -and $Options.Count -gt 0) { throw ('A send takes no ssh option: ' + $Key + '.') }
  $budget = [int]$rule.budget_s
  if ($Key -ceq [string]$rule.first.key) { $budget = [int]$rule.first.budget_s }
  $command = Format-RemoteCommand -Key $Key -Values $Values
  while ($true) {
    if ($Send) { $r = Send-Remote -Key $Key -HostAlias $HostAlias -Command $command -JournalPath $State.Journal -StartId $State.StartId -InputText $InputText }
    else { $r = Invoke-Remote -HostAlias $HostAlias -Command $command -Options $Options -InputText $InputText }
    if ($r.Status -ne [int]$rule.status) {
      $State.RetryEnd = $null
      return $r
    }
    $now = Get-RunClock
    if ($null -eq $State.RetryEnd) { $State.RetryEnd = $now.AddSeconds($budget) }
    if ($now.AddSeconds([int]$rule.every_s) -gt $State.RetryEnd) {
      if ($Send) { $State.RetryEnd = $null }
      return $r
    }
    Wait-RunSeconds -Seconds ([int]$rule.every_s)
  }
}

# The text of a file by its absolute path, UTF-8; nothing when it is missing.
function Read-RunText {
  param([Parameter(Mandatory = $true)][string]$Path)
  if (-not [System.IO.File]::Exists($Path)) { return }
  return [System.IO.File]::ReadAllText($Path, [System.Text.UTF8Encoding]::new($false, $true))
}

# A frozen file's full path in .gate\npt-run, from its path in the generated block (written with backslashes).
function Get-FrozenPath {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$Path)
  return [System.IO.Path]::Combine($State.Paths.Frozen, $Path.Replace('\', [string][System.IO.Path]::DirectorySeparatorChar))
}

# A frozen file's text from .gate\npt-run (row 0 has checked its SHA-256 first).
function Read-FrozenText {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$Name)
  $f = @(foreach ($x in @($script:Run.frozen)) { if ([string]$x.name -ceq $Name) { $x } })
  if ($f.Count -ne 1) { throw ('No frozen file ' + $Name + '.') }
  $t = Read-RunText -Path (Get-FrozenPath -State $State -Path ([string]$f[0].path))
  if ($null -eq $t) { throw ('The frozen file ' + $Name + ' is missing.') }
  return $t
}

# A text's lines with CRLF read as LF and the final newlines dropped, then its SHA-256 (rows 6 and 9's normal form).
function Get-NormalizedSha256 {
  param([Parameter(Mandatory = $true)][AllowEmptyString()][string]$Text)
  $t = $Text.Replace("`r`n", "`n").TrimEnd("`n")
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try { $h = $sha.ComputeHash([System.Text.UTF8Encoding]::new($false).GetBytes($t)) } finally { $sha.Dispose() }
  return ([System.BitConverter]::ToString($h).Replace('-', '')).ToLowerInvariant()
}

# R62, R63 (rows 6 and 9): the user data comes as one base64 line, so no code page decodes its bytes on the way; the
# line is decoded by FromBase64String, then by a strict UTF-8 decoder that throws on any invalid byte, and only then
# normalized and hashed. No line is an empty one (an empty user data). A line that does not decode, or more than one
# line, does not decode: Ok is false, and the row's compare is a mismatch.
function ConvertFrom-UserDataLine {
  param([AllowEmptyCollection()][string[]]$Lines)
  $ls = @($Lines)
  if ($ls.Count -gt 1) { return [pscustomobject]@{ Ok = $false; Text = $null } }
  $line = ''
  if ($ls.Count -eq 1) { $line = [string]$ls[0] }
  try {
    $bytes = [System.Convert]::FromBase64String($line)
    $text = [System.Text.UTF8Encoding]::new($false, $true).GetString($bytes)
  } catch {
    return [pscustomobject]@{ Ok = $false; Text = $null }
  }
  return [pscustomobject]@{ Ok = $true; Text = $text }
}

# R64: N27's lines for the user data on a stop: the decoded text when it decodes, as lines (split as a native
# program's output is: CRLF, CR or LF, the last line break ending the last line); else run.userdata's heading, then
# the lines as received.
function Get-UserDataLines {
  param([Parameter(Mandatory = $true)][object]$Decoded, [AllowEmptyCollection()][string[]]$Received)
  if (-not $Decoded.Ok) { return [string[]](@([string]$script:Run.userdata.heading) + @($Received)) }
  $t = [string]$Decoded.Text
  if ($t.Length -eq 0) { return [string[]]@() }
  $ls = [System.Collections.Generic.List[string]]::new()
  foreach ($l in [System.Text.RegularExpressions.Regex]::Split($t, '\r\n|\r|\n')) { $ls.Add($l) }
  if ($t.EndsWith("`n") -or $t.EndsWith("`r")) { $ls.RemoveAt($ls.Count - 1) }
  return [string[]]$ls.ToArray()
}

# The content line of one write_files entry of a cloud-init file (/etc/npt/commit: the pinned commit, Y).
function Get-CloudInitLine {
  param([Parameter(Mandatory = $true)][string]$Yaml, [Parameter(Mandatory = $true)][string]$FilePath)
  $ls = $Yaml.Replace("`r`n", "`n").Split("`n")
  for ($i = 0; $i -lt $ls.Count; $i++) {
    if ($ls[$i].Trim() -ceq ('- path: ' + $FilePath)) {
      for ($j = $i + 1; $j -lt [System.Math]::Min($ls.Count, $i + 4); $j++) {
        if ($ls[$j].Trim() -ceq 'content: |' -and $j + 1 -lt $ls.Count) { return $ls[$j + 1].Trim() }
      }
    }
  }
  throw ('No content for ' + $FilePath + ' in a frozen cloud-init file.')
}

# The block lines of one write_files entry (rs.yaml's sshd_config.d/00-npt.conf: row 7's keys).
function Get-CloudInitBlock {
  param([Parameter(Mandatory = $true)][string]$Yaml, [Parameter(Mandatory = $true)][string]$FilePath)
  $ls = $Yaml.Replace("`r`n", "`n").Split("`n")
  for ($i = 0; $i -lt $ls.Count; $i++) {
    if ($ls[$i].Trim() -ceq ('- path: ' + $FilePath)) {
      $j = $i + 1
      while ($j -lt $ls.Count -and $ls[$j].Trim() -cne 'content: |') { $j++ }
      $indent = $null
      $out = [System.Collections.Generic.List[string]]::new()
      for ($k = $j + 1; $k -lt $ls.Count; $k++) {
        $l = $ls[$k]
        $lead = $l.Length - $l.TrimStart().Length
        if ($null -eq $indent) { $indent = $lead }
        if ($l.Trim().Length -eq 0 -or $lead -lt $indent) { break }
        $out.Add($l.Trim())
      }
      return $out.ToArray()
    }
  }
  throw ('No block for ' + $FilePath + ' in a frozen cloud-init file.')
}

# Saves a command's whole output into the pair's results before a stop (N27), by a name of the script's own.
function Save-RunOutput {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$Name, [AllowEmptyCollection()][string[]]$Lines)
  if ($null -eq $State.Results) { throw 'The pair''s run folder is written before row 2 resolved it.' }
  $null = [System.IO.Directory]::CreateDirectory($State.Results)
  Write-RunFile -Path ([System.IO.Path]::Combine($State.Results, $Name)) -Lines $Lines
}

# One waiting step towards a deadline: at most Seconds, never past the deadline; the clock is read again after it.
function Wait-RunUntil {
  param([Parameter(Mandatory = $true)][datetime]$Deadline, [Parameter(Mandatory = $true)][int]$Seconds)
  $left = [int][System.Math]::Ceiling(($Deadline - (Get-RunClock)).TotalSeconds)
  if ($left -lt 1) { return }
  Wait-RunSeconds -Seconds ([System.Math]::Min($Seconds, $left))
}

# ---- row 0's checks: preflight's cheap checks, again, before any machine is touched -----------------------------

# The explicit environment (N9) still in force.
function Test-RunEnvironment {
  if ($env:PATH -cne $script:RunPath) { return $false }
  foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { if ($null -ne [System.Environment]::GetEnvironmentVariable($n)) { return $false } }
  return $true
}

# Whether the window runs as administrator (whoami's groups hold the high mandatory level); nothing when unread.
function Test-RunElevated {
  $r = Invoke-Native -Program 'whoami' -Arguments @('/groups')
  if ($r.Status -ne 0) { return }
  foreach ($l in $r.Lines) { if ($l.Contains('S-1-16-12288')) { return $true } }
  return $false
}

# A program's Authenticode status and its signer's subject.
function Get-ProgramSignature {
  param([Parameter(Mandatory = $true)][string]$Path)
  $s = Microsoft.PowerShell.Security\Get-AuthenticodeSignature -LiteralPath $Path
  $subject = ''
  if ($null -ne $s.SignerCertificate) { $subject = [string]$s.SignerCertificate.Subject }
  return [pscustomobject]@{ Status = [string]$s.Status; Subject = $subject }
}

# A file's SHA-256, lower-case; nothing when it is missing.
function Get-FileSha256 {
  param([Parameter(Mandatory = $true)][string]$Path)
  if (-not [System.IO.File]::Exists($Path)) { return }
  return ([string](Microsoft.PowerShell.Utility\Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash).ToLowerInvariant()
}

# What the laptop's firewall lets in that the run must not have: the active profile off or not blocking inbound,
# or an inbound allow rule for node.exe.
function Get-FirewallFindings {
  $out = [System.Collections.Generic.List[string]]::new()
  foreach ($c in @(NetConnection\Get-NetConnectionProfile)) {
    $name = [string]$c.NetworkCategory
    if ($name -ceq 'DomainAuthenticated') { $name = 'Domain' }
    $p = NetSecurity\Get-NetFirewallProfile -PolicyStore ActiveStore -Name $name
    if ([string]$p.Enabled -cne 'True') { $out.Add('the ' + $name + ' profile is off') }
    if ([string]$p.DefaultInboundAction -cne 'Block') { $out.Add('the ' + $name + ' profile does not block inbound') }
  }
  foreach ($f in @(NetSecurity\Get-NetFirewallRule -Direction Inbound -Enabled True -Action Allow | NetSecurity\Get-NetFirewallApplicationFilter)) {
    if ([string]$f.Program -match '(^|\\)node\.exe$') { $out.Add('an inbound allow rule for ' + [string]$f.Program) }
  }
  return $out.ToArray()
}

# Windows' "system required" request, held for the whole run (SetThreadExecutionState: continuous, system required).
function Request-StayAwake {
  $sig = '[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
  Microsoft.PowerShell.Utility\Add-Type -Namespace 'NptRun' -Name 'Power' -MemberDefinition $sig
  return [NptRun.Power]::SetThreadExecutionState([uint32]2147483649)
}

# The single-instance lock: a file held open with no sharing, which Windows lets go when the process ends.
function Lock-RunStart {
  param([Parameter(Mandatory = $true)][string]$Path)
  try {
    $script:RunLock = [System.IO.FileStream]::new($Path, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
    return $true
  } catch {
    return $false
  }
}

# vms.txt's path (Stop B's copy in his profile).
function Get-VmsPath {
  return [System.IO.Path]::Combine([System.Environment]::GetFolderPath('UserProfile'), 'npt-operator', 'vms.txt')
}

# vms.txt's two kept addresses (one per line, # lines and blank lines aside), each a plain IPv4 (N28); nothing else.
function Read-Vms {
  $t = Read-RunText -Path (Get-VmsPath)
  if ($null -eq $t) { return }
  $ls = @(foreach ($l in $t.Replace("`r`n", "`n").Split("`n")) { $x = $l.Trim(); if ($x.Length -gt 0 -and -not $x.StartsWith('#')) { $x } })
  if ($ls.Count -ne 2 -or $ls[0] -ceq $ls[1]) { return }
  foreach ($a in $ls) { if (-not (Test-RunValue -Name '<RS>' -Value $a)) { return } }
  return $ls
}

# Whether a program's signature is as row 0 expects: Valid, and Microsoft's for Windows' programs, the OpenJS
# Foundation's for node.exe (the subjects as the builder reads U1.3's PF4; to confirm on his laptop).
function Test-ProgramSigner {
  param([Parameter(Mandatory = $true)][string]$Name, [Parameter(Mandatory = $true)][object]$Signature)
  if ([string]$Signature.Status -cne 'Valid') { return $false }
  if ($Name -ceq 'node.exe') { return ([string]$Signature.Subject -match '(^|, )O="?OpenJS Foundation"?(,|$)') }
  return ([string]$Signature.Subject -match '(^|, )O=Microsoft Corporation(,|$)')
}

# A stop at row 0, naming the check.
function Stop-Row0 {
  param([Parameter(Mandatory = $true)][string]$Check)
  Stop-RunStep -Row '0' -Text (Get-RowText -Row '0' -Fill @{ '<the check>' = $Check })
}

# run row 0: N1, N3, N9, N14, N17; row A10, row A4, row A7, row A5, row B6
# row G4: the run worktree as the frozen tree (row A4's hashes)
# N3 is the script's first check, in every mode (above); here: not elevated, the signatures, the frozen files, the
# firewall, vms.txt; then the explicit environment, the lock, and the "system required" request. The journal is
# opened at row 2, once RS's key is confirmed (R30): no journal line is written before it.
function Invoke-Row0 {
  param([Parameter(Mandatory = $true)][object]$State)
  $el = Test-RunElevated
  if ($null -eq $el) { Stop-Row0 -Check 'whoami could not read this window''s groups' }
  if ($el) { Stop-Row0 -Check 'this window runs as administrator' }
  foreach ($name in @($script:Run.signed)) {
    $key = ([string]$name).ToLowerInvariant().Replace('.exe', '')
    if (-not $script:Programs.Contains($key)) { throw ('No full path for ' + $name + '.') }
    if (-not (Test-ProgramSigner -Name ([string]$name) -Signature (Get-ProgramSignature -Path $script:Programs[$key]))) { Stop-Row0 -Check ([string]$name + ' is not signed as expected') }
  }
  foreach ($f in @($script:Run.frozen)) {
    $h = Get-FileSha256 -Path (Get-FrozenPath -State $State -Path ([string]$f.path))
    if ([string]$h -cne [string]$f.sha256) { Stop-Row0 -Check ('a frozen file differs from the pinned commit: ' + [string]$f.name) }
  }
  $fw = @(Get-FirewallFindings)
  if ($fw.Count -gt 0) { Stop-Row0 -Check ('the firewall lets something in that the run must not have: ' + $fw[0]) }
  $vms = @(Read-Vms)
  if ($vms.Count -ne 2) { Stop-Row0 -Check 'vms.txt does not hold the two kept addresses' }
  $State.Vms = $vms
  if (-not (Test-RunEnvironment)) { Stop-Row0 -Check 'the run''s environment could not be set' }
  if (-not (Lock-RunStart -Path $State.Paths.Lock)) { Stop-Row0 -Check 'another start of the script is running' }
  if ((Request-StayAwake) -eq 0) { Stop-Row0 -Check 'Windows refused to keep the laptop awake' }
}

# Row 1: rs.nt's A record holds exactly one address, one of vms.txt's two: that one is RS, and the other is LG (the
# builder's reading: vms.txt names neither).
# row B6
function Invoke-Row1 {
  param([Parameter(Mandatory = $true)][object]$State)
  $text = Get-RowText -Row '1'
  $l = $script:Run.laptop.'run 1 #1'
  $r = Invoke-Native -Program ([string]$l.program) -Arguments @($l.args)
  if ($r.Status -ne 0) { Stop-RunStep -Row '1' -Text $text }
  $j = $null
  try { $j = Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject ($r.Lines -join "`n") } catch { $j = $null }
  $as = @(foreach ($a in @(Get-JsonProperty -Object $j -Name 'Answer')) { if ((Get-JsonProperty -Object $a -Name 'type') -eq 1) { [string](Get-JsonProperty -Object $a -Name 'data') } })
  if ($as.Count -ne 1 -or $State.Vms -cnotcontains $as[0]) { Stop-RunStep -Row '1' -Text $text }
  $State.RS = $as[0]
  $State.LG = @(foreach ($v in $State.Vms) { if ($v -cne $as[0]) { $v } })[0]
}

# run row 1a: N2
# R90: his answer, trimmed: y or Y goes on, n or N stops; anything else prints run.lines 1a and asks again, no limit.
function Invoke-Row1a {
  param([Parameter(Mandatory = $true)][object]$State)
  Write-RunLine ('LG''s kept address in vms.txt: ' + $State.LG)
  while ($true) {
    $a = (Read-OperatorLine -Prompt 'Type y if Hetzner''s Primary IPs page shows this address for npt-lg').Trim()
    if ($a -ceq 'y' -or $a -ceq 'Y') { return }
    if ($a -ceq 'n' -or $a -ceq 'N') { Stop-RunStep -Row '1a' -Text (Get-RowText -Row '1a') }
    Write-RunLine ([string]$script:Run.lines.'1a')
  }
}

# row G8: the key's path goes to ssh only, in this config
# The run's SSH config, written from nothing (Q3, P7): npt-rs at the kept address, npt-lg through it, the run's key,
# and the run's own known_hosts as both known-hosts files (N11). R48: after ConnectTimeout 10, SSH keepalives on both
# hosts (ServerAliveInterval 15, ServerAliveCountMax 4), so a call whose peer stops answering ends with exit 255
# within about a minute, and its row's could-not-read or failure rule takes over. R82: after StrictHostKeyChecking yes,
# KexAlgorithms curve25519-sha256 and HostKeyAlgorithms ssh-ed25519 on both hosts, so rows 3 to 24, scp and the jump to
# LG use the key exchange and the host-key type that PF15 proves live on his ssh.exe.
function Write-SshConfig {
  param([Parameter(Mandatory = $true)][object]$State)
  $kh = ConvertTo-SshConfigPath -Path $State.Paths.KnownHosts
  $key = ConvertTo-SshConfigPath -Path $State.Paths.Key
  $common = @('  User npt', ('  IdentityFile ' + $key), '  IdentitiesOnly yes', '  ForwardAgent no', ('  UserKnownHostsFile ' + $kh), ('  GlobalKnownHostsFile ' + $kh), '  StrictHostKeyChecking yes', '  KexAlgorithms curve25519-sha256', '  HostKeyAlgorithms ssh-ed25519', '  BatchMode yes', '  ConnectTimeout 10', '  ServerAliveInterval 15', '  ServerAliveCountMax 4')
  $lines = @('Host npt-rs', ('  HostName ' + $State.RS), '  HostKeyAlias npt-rs') + $common + @('Host npt-lg', ('  HostName ' + $State.LG), '  HostKeyAlias npt-lg', '  ProxyJump npt-rs') + $common
  Write-RunFile -Path $State.Paths.SshConfig -Lines $lines
}

# A known_hosts file's lines (none when it does not exist yet).
function Read-KnownHosts {
  param([Parameter(Mandatory = $true)][object]$State)
  $t = Read-RunText -Path $State.Paths.KnownHosts
  if ($null -eq $t) { return }
  foreach ($l in $t.Replace("`r`n", "`n").Split("`n")) { if ($l.Length -gt 0) { $l } }
}

# A path as the run's SSH config files name it (Write-SshConfig's quoting, shared with R81's fetch config): a double
# quote, the path with each backslash turned into a slash, a double quote.
function ConvertTo-SshConfigPath {
  param([Parameter(Mandatory = $true)][string]$Path)
  return '"' + $Path.Replace('\', '/') + '"'
}

# R81: one read of a server's ed25519 host key with Windows' own ssh.exe, never the key scanner (row 2, and PF15's
# (a)). The fetch config is written from nothing (run.fetch's lines: <host> the server, <known_hosts> the fetch
# known_hosts in Write-SshConfig's quoting), the fetch known_hosts deleted, then `ssh.exe -F <fetch-config> npt-fetch
# exit` (run.laptop's 'run 2 #1') runs, its exit status ignored: 255 is its normal end, since it offers no key and
# logs in to nothing. The fetch known_hosts's bytes are then decoded as UTF-8 (no byte-order mark looked for; a bad
# byte becomes a replacement character, never an error), a CR LF read as an LF, empty lines dropped: its one line comes
# back, or nothing when it holds none or more.
function Read-HostKeyLine {
  param([Parameter(Mandatory = $true)][string]$HostName, [Parameter(Mandatory = $true)][string]$Config, [Parameter(Mandatory = $true)][string]$KnownHosts)
  $kh = ConvertTo-SshConfigPath -Path $KnownHosts
  Write-RunFile -Path $Config -Lines ([string[]]@(foreach ($l in @($script:Run.fetch.config)) { ([string]$l).Replace('<host>', $HostName).Replace('<known_hosts>', $kh) }))
  if ([System.IO.File]::Exists($KnownHosts)) { [System.IO.File]::Delete($KnownHosts) }
  $call = $script:Run.laptop.'run 2 #1'
  $null = Invoke-Native -Program ([string]$call.program) -Arguments ([string[]]@(foreach ($x in @($call.args)) { ([string]$x).Replace('<fetch-config>', $Config) }))
  return Read-OneKeyLine -Path $KnownHosts
}

# The one line of a fetch known_hosts, as the comment above says it is read (R81; shared since R93 by row 2, PF15's (a),
# (c) and (d)): nothing when the file is not there or holds no line or more than one.
function Read-OneKeyLine {
  param([Parameter(Mandatory = $true)][string]$Path)
  if (-not [System.IO.File]::Exists($Path)) { return }
  $t = [System.Text.UTF8Encoding]::new($false).GetString([System.IO.File]::ReadAllBytes($Path))
  $ls = @(foreach ($l in $t.Replace("`r`n", "`n").Split("`n")) { if ($l.Length -gt 0) { $l } })
  if ($ls.Count -ne 1) { return }
  return [string]$ls[0]
}

# R81: a key line's SHA-256 fingerprint (row 2, and PF15's (a)): the line written to the file, then 'run 2 #2'
# (ssh-keygen.exe -lf) on it; the 43 characters after `256 SHA256:` (row 2's own match), or nothing when the exit
# status is not 0 or no line matches.
function Get-HostKeyFingerprint {
  param([Parameter(Mandatory = $true)][string]$Line, [Parameter(Mandatory = $true)][string]$File)
  Write-RunFile -Path $File -Lines @($Line)
  $kg = $script:Run.laptop.'run 2 #2'
  $f = Invoke-Native -Program ([string]$kg.program) -Arguments (@($kg.args) + @($File))
  if ($f.Status -ne 0) { return }
  $fp = $null
  foreach ($x in $f.Lines) { $m = [System.Text.RegularExpressions.Regex]::Match($x, '^256 SHA256:([A-Za-z0-9+/]{43}) '); if ($m.Success) { $fp = $m.Groups[1].Value } }
  if ($null -eq $fp) { return }
  return $fp
}

# run row 2: N11
# RS's host key: read by R81's Read-HostKeyLine with RS's address (retried every 30 s inside 15 minutes from the
# script's start, until the fetch known_hosts holds exactly one line of <hostline>'s pattern with RS's address), its
# fingerprint printed in groups of four counted from the end, and his typed last two groups compared (R68, R69: his
# text with all white space removed, case-sensitive; the last character carries 4 bits, so the two groups are 46
# bits). R90: he has three tries; after each answer the 15 minutes are checked first (past them, row 2's stop at once),
# the first and the second miss print run.lines 2, the third stops. Equal, it is pinned under npt-rs, in a known_hosts
# written from nothing. Then the pair's journal is opened (R30) and the pair's run folder resolved with it (R47: nothing
# is written there before), this start's start line written, and the confirmation journalled with its fingerprint (R26;
# row 5 reads its time).
function Invoke-Row2 {
  param([Parameter(Mandatory = $true)][object]$State)
  $text = Get-RowText -Row '2'
  $deadline = $State.Start.AddMinutes(15)
  $null = [System.IO.Directory]::CreateDirectory($State.Paths.SshDir)
  $line = $null
  while ($null -eq $line) {
    $x = Read-HostKeyLine -HostName $State.RS -Config $State.Paths.FetchConfig -KnownHosts $State.Paths.FetchKnownHosts
    if (Test-RunValue -Name '<hostline>' -Value $x -With @{ '<LG>' = $State.RS }) { $line = [string]$x }
    if ($null -eq $line) {
      if ((Get-RunClock) -ge $deadline) { Stop-RunStep -Row '2' -Text $text }
      Wait-RunUntil -Deadline $deadline -Seconds 30
    }
  }
  $scanFile = [System.IO.Path]::Combine($State.Paths.SshDir, 'rs-scan.pub')
  $fp = Get-HostKeyFingerprint -Line $line -File $scanFile
  if ($null -eq $fp) { Stop-RunStep -Row '2' -Text $text }
  $groups = [System.Collections.Generic.List[string]]::new()
  for ($end = $fp.Length; $end -gt 0; $end -= 4) { $groups.Insert(0, $fp.Substring([System.Math]::Max(0, $end - 4), $end - [System.Math]::Max(0, $end - 4))) }
  Write-RunLine ('RS''s host key, SHA256: ' + ($groups -join ' '))
  $tries = 0
  while ($true) {
    $typed = Read-OperatorLine -Prompt 'Type the last two groups of four of the fingerprint on RS''s Hetzner console (8 characters)'
    if ((Get-RunClock) -gt $deadline) { Stop-RunStep -Row '2' -Text $text }
    if (($typed -replace '\s', '') -ceq ($groups[$groups.Count - 2] + $groups[$groups.Count - 1])) { break }
    $tries++
    if ($tries -ge 3) { Stop-RunStep -Row '2' -Text $text }
    Write-RunLine ([string]$script:Run.lines.'2')
  }
  $State.KnownHostsWritten = $true
  Write-RunFile -Path $State.Paths.KnownHosts -Lines @('npt-rs ' + $line.Substring($State.RS.Length + 1))
  Write-SshConfig -State $State
  $State.Journal = Get-PairJournalPath -State $State -KeyField $line.Split(' ')[2]
  Set-PairRunFolder -State $State -KeyField $line.Split(' ')[2]
  $null = @(Read-RunJournal -Path $State.Journal)
  Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'start' -Key 'run'
  Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'done' -Key 'run 2 #1' -Detail ('host key confirmed SHA256:' + $fp)
}

# run row 3: N12
# RS answers as RS, and T0: RS's boot, from its kernel's epoch (btime: zone-free, R24), and in the same call RS's own
# clock (date +%s): F is the laptop's UTC epoch, read right after the call, less RS's (R32). Every start journals
# `T0=<s> F=<F>` first; |F| above 60 s stops with x3-clock, its fast or slow form with |F| in minutes, rounded up
# (R33). The pair's journal keeps the first T0 it read; a later start whose T0 differs from it by more than 60 s stops
# with x3-reboot, else D and every bound count from the first T0 (R25). R85: between the role check and btime, RS's
# Ubuntu version is read once ('run 3 #3'); another version stops with x3-image, no answer with row 3's own text.
# R91: any of the three calls that still ends in 255 after R89's retries stops with x3-login (this laptop could not log
# in), and run.lines 3 is printed once when the row has passed: he can go.
function Invoke-Row3 {
  param([Parameter(Mandatory = $true)][object]$State)
  $text = Get-RowText -Row '3'
  $login = [string]$script:Run.script_texts.'x3-login'.text
  $lost = [int]$script:Run.retry.status
  $r = Invoke-RemoteRetry -State $State -Key 'run 3 #1' -HostAlias 'npt-rs'
  if ($r.Status -eq $lost) { Stop-RunStep -Row '3' -Text $login }
  if ($r.Status -ne 0 -or @($r.Lines).Count -ne 1 -or $r.Lines[0] -cne 'rs') { Stop-RunStep -Row '3' -Text $text }
  # R85: RS's Ubuntu version, read once, right after the role check passes ('run 3 #3'): exit 0 with the one line of
  # run.image's version passes; exit 0 with any other one line stops with x3-image; any other result but 255 (R91) stops
  # with row 3's own text.
  $v = Invoke-RemoteRetry -State $State -Key 'run 3 #3' -HostAlias 'npt-rs'
  if ($v.Status -eq $lost) { Stop-RunStep -Row '3' -Text $login }
  if ($v.Status -ne 0 -or @($v.Lines).Count -ne 1) { Stop-RunStep -Row '3' -Text $text }
  if ([string]@($v.Lines)[0] -cne [string]$script:Run.image.version) { Stop-RunStep -Row '3' -Text ([string]$script:Run.script_texts.'x3-image'.text) }
  $u = Invoke-RemoteRetry -State $State -Key 'run 3 #2' -HostAlias 'npt-rs'
  $laptop = Get-RunClock
  if ($u.Status -eq $lost) { Stop-RunStep -Row '3' -Text $login }
  $s = $null
  $n = $null
  if ($u.Status -eq 0 -and @($u.Lines).Count -eq 2) {
    $m = [System.Text.RegularExpressions.Regex]::Match($u.Lines[0], '^btime (\S+)$')
    if ($m.Success) { $s = $m.Groups[1].Value }
    $n = [string]$u.Lines[1]
  }
  if (-not (Test-RunValue -Name '<s>' -Value $s) -or -not (Test-RunValue -Name '<s>' -Value $n)) { Stop-RunStep -Row '3' -Text $text }
  $epoch = [System.DateTime]::new(1970, 1, 1, 0, 0, 0, [System.DateTimeKind]::Utc)
  $f = [int64][System.Math]::Floor(($laptop - $epoch).TotalSeconds) - [int64]$n
  $first = $null
  foreach ($e in @(Get-PairJournal -State $State)) {
    if ($null -eq $first -and $e.Kind -ceq 'done' -and $e.Key -ceq 'run 3 #2' -and $e.Detail -cmatch '^T0=(\d{10}) F=-?\d+$') { $first = ConvertFrom-Epoch -Seconds $Matches[1] }
  }
  Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'done' -Key 'run 3 #2' -Detail ('T0=' + $s + ' F=' + $f)
  $State.F = $f
  if ([System.Math]::Abs($f) -gt 60) {
    $id = 'x3-clock-fast'
    if ($f -lt 0) { $id = 'x3-clock-slow' }
    $minutes = [int64][System.Math]::Ceiling([System.Math]::Abs($f) / 60.0)
    Stop-RunStep -Row '3' -Text (([string](Get-JsonProperty -Object $script:Run.script_texts -Name $id).text).Replace('<m>', [string]$minutes))
  }
  $t0 = ConvertFrom-Epoch -Seconds $s
  if ($null -eq $first) { $first = $t0 }
  if ([System.Math]::Abs(($t0 - $first).TotalSeconds) -gt 60) { Stop-RunStep -Row '3' -Text ([string]$script:Run.script_texts.'x3-reboot'.text) }
  $State.T0 = $first
  Write-RunLine ([string]$script:Run.lines.'3')
}

# A time from epoch seconds (a kernel's btime), in UTC.
function ConvertFrom-Epoch {
  param([Parameter(Mandatory = $true)][string]$Seconds)
  return [System.DateTime]::new(1970, 1, 1, 0, 0, 0, [System.DateTimeKind]::Utc).AddSeconds([double]$Seconds)
}

# A machine's build log, polled until its last line ends `build done`, a FAILED line, or the deadline (rows 4, 9).
function Wait-BuildDone {
  param([Parameter(Mandatory = $true)][string]$HostAlias, [Parameter(Mandatory = $true)][string]$Key, [Parameter(Mandatory = $true)][datetime]$Deadline, [Parameter(Mandatory = $true)][int]$Every)
  while ($true) {
    $r = Invoke-Remote -HostAlias $HostAlias -Command (Format-RemoteCommand -Key $Key)
    if ($r.Status -eq 0) {
      foreach ($l in $r.Lines) { if ($l.Contains('FAILED')) { return [pscustomobject]@{ Done = $false; Lines = $r.Lines } } }
      if (@($r.Lines).Count -gt 0 -and $r.Lines[$r.Lines.Count - 1].EndsWith('build done')) { return [pscustomobject]@{ Done = $true; Lines = $r.Lines } }
    }
    if ((Get-RunClock) -ge $Deadline) { return [pscustomobject]@{ Done = $false; Lines = $r.Lines } }
    Wait-RunUntil -Deadline $Deadline -Seconds $Every
  }
}

# row B8
# Row 4: RS's build done by T0 + 0:45, polled every 5 minutes; its last lines saved on a stop.
# row D4: rows 4 and 9 stop on a build that failed or did not finish; re-creating a machine is his
function Invoke-Row4 {
  param([Parameter(Mandatory = $true)][object]$State)
  $b = Wait-BuildDone -HostAlias 'npt-rs' -Key 'run 4 #1' -Deadline $State.T0.AddMinutes(45) -Every 300
  if (-not $b.Done) {
    Save-RunOutput -State $State -Name 'rs-steps.log' -Lines @($b.Lines)
    Stop-RunStep -Row '4' -Text (Get-RowText -Row '4')
  }
  $ls = @($b.Lines)
  $State.RsBuild = $ls[$ls.Count - 1]
}

# run row 5: N12; row B14
# D = T0 + 3:55, and row 2's 15 minutes re-checked against T0: the first confirmation the pair's journal holds (a
# later start confirms again; R26 names its key), judged at its true time, less the F of the start that made it (or
# this start's F where that start journalled none: R34); D printed beside the README's rule.
function Invoke-Row5 {
  param([Parameter(Mandatory = $true)][object]$State)
  $State.D = $State.T0.AddMinutes(-5).AddHours(4)
  $entries = @(Get-PairJournal -State $State)
  $first = $null
  foreach ($e in $entries) { if ($e.Kind -ceq 'done' -and $e.Key -ceq 'run 2 #1' -and $null -eq $first) { $first = $e } }
  if ($null -eq $first) { Stop-RunStep -Row '5' -Text (Get-RowText -Row '5') }
  $f = $null
  foreach ($e in $entries) {
    if ($null -eq $f -and $e.Kind -ceq 'done' -and $e.Key -ceq 'run 3 #2' -and $e.StartId -ceq $first.StartId -and $e.Detail -cmatch '^T0=\d{10} F=(-?\d+)$') { $f = [int64]$Matches[1] }
  }
  if ($null -eq $f) { $f = $State.F }
  if ($first.Time.AddSeconds(-$f) -gt $State.T0.AddMinutes(15)) { Stop-RunStep -Row '5' -Text (Get-RowText -Row '5') }
  Write-RunLine ('RS''s delete-by estimate, from its boot: ' + $State.D.ToLocalTime().ToString('HH:mm', [System.Globalization.CultureInfo]::InvariantCulture) + '. Your README''s time for RS stands: by S + 3 h 55 min at the latest.')
}

# run row 6: N27; row B10
# RS's user data, decoded from its one base64 line (R62, R63), equals frozen rs.yaml (both in rows 6 and 9's normal
# form), and `head` prints Y twice; on any mismatch the whole output is saved first (R64: the decoded text, or the
# line as received under its heading).
function Invoke-Row6 {
  param([Parameter(Mandatory = $true)][object]$State)
  $yaml = Read-FrozenText -State $State -Name 'rs.yaml'
  $y = Get-CloudInitLine -Yaml $yaml -FilePath '/etc/npt/commit'
  $a = Invoke-RemoteRetry -State $State -Key 'run 6 #1' -HostAlias 'npt-rs'
  $b = Invoke-RemoteRetry -State $State -Key 'run 6 #2' -HostAlias 'npt-rs'
  $d = ConvertFrom-UserDataLine -Lines @($a.Lines)
  $ok = $a.Status -eq 0 -and $d.Ok -and (Get-NormalizedSha256 -Text ([string]$d.Text)) -ceq (Get-NormalizedSha256 -Text $yaml)
  $ok = $ok -and $b.Status -eq 0 -and @($b.Lines).Count -eq 2 -and $b.Lines[0] -ceq ('clone ' + $y) -and $b.Lines[1] -ceq ('build ' + $y)
  if (-not $ok) {
    Save-RunOutput -State $State -Name 'rs-userdata.txt' -Lines (@('--- user data, exit ' + $a.Status) + @(Get-UserDataLines -Decoded $d -Received @($a.Lines)) + @('--- head, exit ' + $b.Status) + @($b.Lines))
    Stop-RunStep -Row '6' -Text (Get-RowText -Row '6')
  }
}

# run row 7: N27, N28; row B9
# The peers call (journalled: it changes RS), its line, then R27: exactly 15 sshd -T lines, each lower-cased with
# its runs of white space made one space, as a sorted list equal to rs.yaml's 00-npt.conf block plus PermitOpen
# <LG>:22 in the same form; and R28: every ruleset line normalized (Format-RulesetLine), in order equal to R29's
# lines (run.embed's ruleset) with <LG> put in. Any difference stops, the whole output saved first (N27).
function Invoke-Row7 {
  param([Parameter(Mandatory = $true)][object]$State)
  $lg = $State.LG
  $r = Invoke-RemoteRetry -State $State -Key 'run 7 #1' -HostAlias 'npt-rs' -Values @{ '<LG>' = $lg } -Send
  $want = [string[]]@(foreach ($l in (@(Get-CloudInitBlock -Yaml (Read-FrozenText -State $State -Name 'rs.yaml') -FilePath '/etc/ssh/sshd_config.d/00-npt.conf') + @('PermitOpen ' + $lg + ':22'))) { ($l -replace '\s+', ' ').ToLowerInvariant() })
  $ls = @($r.Lines)
  $ok = $r.Status -eq 0 -and $ls.Count -ge 2 -and $ls[0] -ceq ('peers: metrics_src {' + $lg + '}; PermitOpen ' + $lg + ':22; sshd -t ok; reloaded') -and $ls[1] -ceq '--- sshd -T (the plan''s keys)'
  $i = 2
  if ($ok) {
    $got = [System.Collections.Generic.List[string]]::new()
    while ($i -lt $ls.Count -and $ls[$i] -cne '--- nft list ruleset') { $got.Add(($ls[$i] -replace '\s+', ' ').ToLowerInvariant()); $i++ }
    $g = $got.ToArray()
    [System.Array]::Sort($g, [System.StringComparer]::Ordinal)
    [System.Array]::Sort($want, [System.StringComparer]::Ordinal)
    $ok = $i -lt $ls.Count -and $g.Count -eq 15 -and (($g -join "`n") -ceq ($want -join "`n"))
  }
  if ($ok) {
    $rules = @()
    if ($i + 1 -lt $ls.Count) { $rules = @(foreach ($l in $ls[($i + 1)..($ls.Count - 1)]) { $x = Format-RulesetLine -Line $l; if ($x.Length -gt 0) { $x } }) }
    $expect = @(foreach ($l in @($script:Run.ruleset)) { $x = Format-RulesetLine -Line ([string]$l).Replace('<LG>', $lg); if ($x.Length -gt 0) { $x } })
    $ok = ($rules -join "`n") -ceq ($expect -join "`n")
  }
  if (-not $ok) {
    Save-RunOutput -State $State -Name 'rs-peers.txt' -Lines (@('--- the peers call, exit ' + $r.Status) + $ls)
    Stop-RunStep -Row '7' -Text (Get-RowText -Row '7')
  }
}

# One ruleset line in R28's normal form: trimmed, its runs of white space made one space, and inside every { ... }
# that opens and closes on the line, the comma-separated members sorted (ordinal) and joined with ", ".
function Format-RulesetLine {
  param([Parameter(Mandatory = $true)][AllowEmptyString()][string]$Line)
  $t = ($Line.Trim() -replace '\s+', ' ')
  $sets = [System.Text.RegularExpressions.Regex]::Matches($t, '\{([^{}]*)\}')
  for ($n = $sets.Count - 1; $n -ge 0; $n--) {
    $m = $sets[$n]
    $parts = [string[]]@(foreach ($x in $m.Groups[1].Value.Split(',')) { $y = $x.Trim(); if ($y.Length -gt 0) { $y } })
    [System.Array]::Sort($parts, [System.StringComparer]::Ordinal)
    $t = $t.Substring(0, $m.Index) + '{ ' + ($parts -join ', ') + ' }' + $t.Substring($m.Index + $m.Length)
  }
  return $t
}

# run row 8: N11; row B11
# LG's host key, on first use through the verified RS: accepted new, and a new npt-lg line in the run's known_hosts.
# R89: the lines before are read once, before the call and its retries, so a try that saved LG's key and then dropped
# still counts as one new line.
function Invoke-Row8 {
  param([Parameter(Mandatory = $true)][object]$State)
  $before = @(Read-KnownHosts -State $State)
  $r = Invoke-RemoteRetry -State $State -Key 'run 8 #1' -HostAlias 'npt-lg' -Options @('-o', 'StrictHostKeyChecking=accept-new')
  $new = @(foreach ($l in @(Read-KnownHosts -State $State)) { if ($before -cnotcontains $l -and $l.StartsWith('npt-lg ssh-ed25519 ')) { $l } })
  if ($r.Status -ne 0 -or $new.Count -ne 1) { Stop-RunStep -Row '8' -Text (Get-RowText -Row '8') }
  $State.LgKey = $new[0].Substring('npt-lg '.Length)
}

# npt's sudo list on a machine against a sudoers file's `npt ALL=(root) NOPASSWD:` lines (r1.sh's sudo_exact rule):
# exactly those command lines, as root with no password, nothing more and nothing less.
function Test-SudoExact {
  param([AllowEmptyCollection()][string[]]$Lines, [Parameter(Mandatory = $true)][string]$Sudoers)
  $tag = '(root) NOPASSWD: '
  $got = [System.Collections.Generic.List[string]]::new()
  $on = $false
  foreach ($line in $Lines) {
    if ($line.Contains(' may run the following commands')) { $on = $true; continue }
    if (-not $on -or $line.Trim().Length -eq 0 -or -not ($line.StartsWith(' ') -or $line.StartsWith("`t"))) { continue }
    $s = $line.Trim()
    if ($s.StartsWith($tag)) {
      $parts = $s.Substring($tag.Length).Split(@(', /'), [System.StringSplitOptions]::None)
      $got.Add($tag + $parts[0])
      for ($i = 1; $i -lt $parts.Count; $i++) { $got.Add($tag + '/' + $parts[$i]) }
    } else { $got.Add($s) }
  }
  $want = @(foreach ($l in $Sudoers.Replace("`r`n", "`n").Split("`n")) { if ($l.StartsWith('npt ALL=(root) NOPASSWD: ')) { $tag + $l.Substring($l.IndexOf('NOPASSWD: ') + 10).Trim() } })
  if ($got.Count -ne $want.Count) { return $false }
  foreach ($c in $got) { if ($want -cnotcontains $c) { return $false } }
  foreach ($c in $want) { if (-not $got.Contains($c)) { return $false } }
  return $true
}

# run row 9: N27; row B10, row B11
# LG built (its log polled every minute until T0 + 0:45), then as configured: lg, exactly npt, exactly sudoers.d's
# command lines, lg.yaml's user data (decoded from its one base64 line: R62, R63), Y twice, and (R85) Ubuntu's version
# ('run 9 #7', last); on any mismatch the whole output is saved first (R64), run 9 #7's block with the others.
function Invoke-Row9 {
  param([Parameter(Mandatory = $true)][object]$State)
  $b = Wait-BuildDone -HostAlias 'npt-lg' -Key 'run 9 #1' -Deadline $State.T0.AddMinutes(45) -Every 60
  if (-not $b.Done) { Stop-RunStep -Row '9' -Text (Get-RowText -Row '9' -Index 0) }
  $bl = @($b.Lines)
  $State.LgBuild = $bl[$bl.Count - 1]
  $yaml = Read-FrozenText -State $State -Name 'lg.yaml'
  $y = Get-CloudInitLine -Yaml $yaml -FilePath '/etc/npt/commit'
  $out = [ordered]@{}
  # R85: 'run 9 #7' (LG's Ubuntu version) last in the loop; its one line of run.image's version joins the pass rule.
  foreach ($k in 'run 9 #2', 'run 9 #3', 'run 9 #4', 'run 9 #5', 'run 9 #6', 'run 9 #7') { $out[$k] = Invoke-RemoteRetry -State $State -Key $k -HostAlias 'npt-lg' }
  $role = $out['run 9 #2']; $ids = $out['run 9 #3']; $sudo = $out['run 9 #4']; $ud = $out['run 9 #5']; $head = $out['run 9 #6']; $ver = $out['run 9 #7']
  $ok = $role.Status -eq 0 -and @($role.Lines).Count -eq 1 -and $role.Lines[0] -ceq 'lg'
  $ok = $ok -and $ids.Status -eq 0 -and @($ids.Lines).Count -eq 1 -and $ids.Lines[0] -ceq 'npt'
  $ok = $ok -and $sudo.Status -eq 0 -and (Test-SudoExact -Lines @($sudo.Lines) -Sudoers (Read-FrozenText -State $State -Name 'sudoers.d/npt-lg'))
  $d = ConvertFrom-UserDataLine -Lines @($ud.Lines)
  $ok = $ok -and $ud.Status -eq 0 -and $d.Ok -and (Get-NormalizedSha256 -Text ([string]$d.Text)) -ceq (Get-NormalizedSha256 -Text $yaml)
  $ok = $ok -and $head.Status -eq 0 -and @($head.Lines).Count -eq 2 -and $head.Lines[0] -ceq ('clone ' + $y) -and $head.Lines[1] -ceq ('build ' + $y)
  $ok = $ok -and $ver.Status -eq 0 -and @($ver.Lines).Count -eq 1 -and [string]@($ver.Lines)[0] -ceq [string]$script:Run.image.version
  if (-not $ok) {
    # R64: run 9 #5's lines are the decoded text, or its line as received under the heading; the others as received.
    $all = [System.Collections.Generic.List[string]]::new()
    foreach ($k in $out.Keys) {
      $all.Add('--- ' + $k + ', exit ' + $out[$k].Status)
      $ls = @($out[$k].Lines)
      if ($k -ceq 'run 9 #5') { $ls = @(Get-UserDataLines -Decoded $d -Received @($ud.Lines)) }
      foreach ($l in $ls) { $all.Add($l) }
    }
    Save-RunOutput -State $State -Name 'lg-checks.txt' -Lines $all.ToArray()
    Stop-RunStep -Row '9' -Text (Get-RowText -Row '9' -Index 1)
  }
}

# The kind of a decision-table action (reads.decide), for the rows that act on one; an action it does not know is
# an error no row handles.
function Get-ActionKind {
  param([Parameter(Mandatory = $true)][string]$Action)
  if ($Action -ceq 'pass') { return 'pass' }
  if ($Action -cmatch '^stop `x[0-9a-z-]+`(; never again)?$') { return 'stop' }
  if ($Action -cmatch '^retried every 30 s inside the cell''s limit .*, then stop `x[0-9a-z-]+`$') { return 'stop' }
  if ($Action -cmatch '^send row \d+[a-z]? #\d+$') { return 'send' }
  if ($Action -cmatch '^wait at most 5 min, then stop `x[0-9a-z-]+`$') { return 'wait' }
  if ($Action -cmatch '^poll inside 10 min; at the limit stop `x[0-9a-z-]+`$') { return 'poll' }
  if ($Action -cmatch '^row 12''s pass rule on its data lines: ') { return 'rule' }
  if ($Action -cmatch '^the `lg-boot\.txt:` line equals this start''s `<s>`: pass; else send row 13 #2$') { return 'equal-or-send' }
  if ($Action -cmatch '^equals `<s>`: pass; else stop `x13`$') { return 'equal-or-stop' }
  if ($Action -cmatch '^poll inside 25 min, then 14s''s 5 more; then stop `x14-cut`$') { return 'poll' }
  if ($Action -cmatch '^poll \(row 16 #3\) until D - 0:20; at the limit stop `x16-limit`$') { return 'poll' }
  if ($Action -cmatch '^poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`$') { return 'poll' }
  if ($Action -cmatch '^poll until D - 0:03; at the limit stop `x19`$') { return 'poll' }
  if ($Action -cmatch '^retried every 30 s inside the cell''s limit .*, then `x18-cnr`, rows 19a-24; no stop \(R36\)$') { return 'collect' }
  if ($Action -cmatch '^row (14a|16a|18a), then send row \d+ #\d+$') { return 'gate-send' }
  if ($Action -cmatch '^C5''s three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`$') { return 'c5' }
  if ($Action -ceq 'rows 14 and 15 done: row 15b, then 16a') { return 'moved' }
  if ($Action -cmatch '^R10''s pass rule: pass \u2192 row 15b; else stop `x15`$') { return 'r10' }
  if ($Action -cmatch '^15b''s three lines came back and `trial\.tar\.gz present`: row 16a; else stop `x15b`$') { return 'r15b' }
  if ($Action -ceq 'row 15b is re-runnable: send it again, once') { return 'resend' }
  if ($Action -cmatch '^R9''s rule: pass \u2192 row 19 #1; else stop `x19a`$') { return 'r9' }
  if ($Action -cmatch '^could-not-read \(an answer a cell does not list\), then stop `x[0-9a-z-]+`$') { return 'cnr-retry' }
  if ($Action -cmatch '^the call exited non-zero: stop `x16-call`, short path\. Exit 0, then none: stop `x16-cnr`; never again$') { return 'call' }
  if ($Action -cmatch '^the call exited non-zero: `x18-call`, rows 19a-24\. Exit 0, then none: `x18-cnr`, rows 19a-24; never again$') { return 'call' }
  if ($Action -cmatch '^`x1[68]-c[a-z]+`( \(R20\), no bites)?, rows 19a-24(; never again)?$') { return 'collect' }
  if ($Action -ceq 'row 17, then 18a' -or $Action -ceq 'row 19a' -or $Action -ceq 'row 20') { return 'next' }
  if ($Action -cmatch '^`run-collect-2\.out absent`, any-block none and now at most D - 0:20: send row 19 #2 \(R14\); else stop `x19`$') { return 'r14' }
  throw ('An action the script does not know: ' + $Action)
}

# Records a table entry a row acted on (the walks read them).
function Add-Reached {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][object]$Entry)
  $State.Reached.Add([string]$Entry.read + '|' + [string]$Entry.step + '|' + [string]$Entry.answer + '|' + [string]$Entry.context + '|' + [string]$Entry.any_block)
}

# A step's context now, from the journal (R23).
function Get-StepContext {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string[]]$Keys)
  return Get-SendContext -Entries @(Get-PairJournal -State $State) -StartId $State.StartId -SendKeys $Keys
}

# The journal of this machine pair: .gate\npt-run-journal-<k>.txt, <k> the first 16 lower-case hex digits of the
# SHA-256 of RS's confirmed key field (its 68 base64 characters). A new RS has a new host key, so another pair's
# journal is never read; a restarted RS keeps its key, so its journal stays the same (R30).
function Get-PairJournalPath {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$KeyField)
  return [System.IO.Path]::Combine($State.Paths.Gate, 'npt-run-journal-' + (Get-PairKey -KeyField $KeyField) + '.txt')
}

# The pair's key (R30): the first 16 lower-case hex digits of the SHA-256 of RS's confirmed key field.
function Get-PairKey {
  param([Parameter(Mandatory = $true)][string]$KeyField)
  if ($KeyField -cnotmatch '^AAAAC3NzaC1lZDI1NTE5AAAAI[A-Za-z0-9+/]{43}$') { throw 'RS''s confirmed key field is not one ed25519 key.' }
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try { $h = $sha.ComputeHash([System.Text.Encoding]::ASCII.GetBytes($KeyField)) } finally { $sha.Dispose() }
  return ([System.BitConverter]::ToString($h).Replace('-', '')).ToLowerInvariant().Substring(0, 16)
}

# R47: the pair's run folder, .gate\npt-results-raw\<k>\ (<k> the journal's), holding results\, raw\ and the results
# file; resolved with the journal at row 2, nothing written to it before. A later start of the same pair keeps what is
# there; another pair's folder is never read or listed (rows 21 to 24 name this pair's folder only).
function Set-PairRunFolder {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$KeyField)
  $State.PairDir = [System.IO.Path]::Combine($State.Paths.RunDir, (Get-PairKey -KeyField $KeyField))
  $State.Results = [System.IO.Path]::Combine($State.PairDir, 'results')
  $State.Raw = [System.IO.Path]::Combine($State.PairDir, 'raw')
}

# Every line of the pair's journal is the pair's (R30: the time cutoff is struck).
function Get-PairJournal {
  param([Parameter(Mandatory = $true)][object]$State)
  if ($null -eq $State.Journal) { throw 'The pair''s journal is read before row 2 opened it.' }
  Read-RunJournal -Path $State.Journal
}

# run row 10: N28; row B12
# RS's key line, loaded on LG (its stdin), then LG's known_hosts line on RS once (journalled, then read back by 10r).
function Invoke-Row10 {
  param([Parameter(Mandatory = $true)][object]$State)
  $text = Get-RowText -Row '10'
  $pub = Invoke-RemoteRetry -State $State -Key 'run 10 #1' -HostAlias 'npt-rs'
  if ($pub.Status -ne 0 -or @($pub.Lines).Count -ne 1 -or -not (Test-RunValue -Name '<publine>' -Value $pub.Lines[0])) { Stop-RunStep -Row '10' -Text $text }
  $lk = Invoke-RemoteRetry -State $State -Key 'run 10 #2' -HostAlias 'npt-lg' -Values @{ '<RS>' = $State.RS } -InputText $pub.Lines[0] -Send
  $fp = @(foreach ($l in @($lk.Lines)) { if ($l -cmatch '^256 SHA256:[A-Za-z0-9+/]{43} ') { $l } })
  if ($lk.Status -ne 0 -or $fp.Count -ne 1) { Stop-RunStep -Row '10' -Text $text }
  $hostline = $State.LG + ' ' + $State.LgKey
  if (-not (Test-RunValue -Name '<hostline>' -Value $hostline -With @{ '<LG>' = $State.LG })) { Stop-RunStep -Row '10' -Text $text }
  $values = @{ '<hostline>' = $hostline; '<LG>' = $State.LG }
  $null = Invoke-RemoteRetry -State $State -Key 'run 10 #3' -HostAlias 'npt-rs' -Values $values -Send
  $c = Get-StepContext -State $State -Keys @('run 10 #3')
  $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '10r' -Step 'row 10' -Context $c.Context -Command (Format-RemoteCommand -Key 'run 10r #1' -Values $values) -Deadline (Get-RunClock).AddMinutes(5)
  Add-Reached -State $State -Entry $m.Entry
  $kind = Get-ActionKind -Action ([string]$m.Entry.action)
  if ($kind -ceq 'stop') { Stop-RunStep -Row '10' -Text $m.Texts[0] }
  if ($kind -cne 'pass') { throw ('Row 10 met an action it does not take: ' + $m.Entry.action) }
}

# row B13
# Row 11 (R88): one IPv6 fetch from LG, asked once; it records and never stops, whatever comes back (exit 255 too). One
# line goes into summary.txt (State.Named): the code when the answer is one line of exactly three digits, else run.row11's
# words for no answer; no other text from LG is ever written.
function Invoke-Row11 {
  param([Parameter(Mandatory = $true)][object]$State)
  $w = $script:Run.row11
  $r = Invoke-Remote -HostAlias 'npt-lg' -Command (Format-RemoteCommand -Key 'run 11 #1')
  $code = [string]$w.none
  if (@($r.Lines).Count -eq 1 -and [string]@($r.Lines)[0] -cmatch [string]$w.code) { $code = [string]@($r.Lines)[0] }
  $State.Named.Add([string]$w.summary + $code)
}

# Row 12's pass rule on 12r's data lines: nothing when it passes, else the label of row 12's text that names the
# failure. The builder's reading: each of r1.sh's own failure markers gives its text (STOP: C5; DIST-DIFFERS:
# DIFFERS; TIMING-INVALID: alone 0), and any other miss of the rule gives Other.
function Test-Row12Pass {
  param([AllowEmptyCollection()][string[]]$Data)
  if ($Data -ccontains 'r1/bringup/STOP present') { return 'C5' }
  if ($Data -ccontains 'r1/bringup/DIST-DIFFERS present') { return 'DIFFERS' }
  if ($Data -ccontains 'r1/bringup/TIMING-INVALID present') { return '`alone` 0' }
  $dist = @(foreach ($l in $Data) { if ($l -cmatch '^dist\.txt: dist: equal to the expected list \(\d+ files\)$') { $l } })
  $alone = @(foreach ($l in $Data) { if ($l -cmatch '^alone\.txt: alone 1: ') { $l } })
  $all = ($Data -ccontains 'r1/bringup/done present') -and ($Data -ccontains 'r1/bringup/c5.txt present') -and $dist.Count -eq 1 -and $alone.Count -eq 1
  if (-not $all) { return 'Other' }
  return
}

# run row 12: N16
# run row 12r: N15; row B15, row B16, row B17
# Bring-up, as reads.decide gives it: 12r read (its any-block line, N15), the detached start sent once (its set -C,
# N16), then polled; limits from reads.limits (10 min, from this start's first read in A, its send in B, the
# journal's send time in C; any-block live waits at most 5 min).
function Invoke-Row12 {
  param([Parameter(Mandatory = $true)][object]$State)
  $first = $null
  $busySince = $null
  $sentAt = $null
  $read = Format-RemoteCommand -Key 'run 12r #1'
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 12 #2')
    $now = Get-RunClock
    if ($null -eq $first) { $first = $now }
    $anchor = $first
    if ($c.Context -cne 'A') { $anchor = $c.SentAt }
    $deadline = $anchor.AddMinutes(10)
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '12r' -Step 'row 12' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { Stop-RunStep -Row '12' -Text $m.Texts[0] -ShortPath:($c.Context -cne 'A') }
    if ($kind -ceq 'send') {
      if ($null -ne $sentAt) { throw 'Row 12 would send bring-up twice in one start.' }
      $sentAt = Get-RunClock
      $null = Invoke-RemoteRetry -State $State -Key 'run 12 #2' -HostAlias 'npt-rs' -Send
    } elseif ($kind -ceq 'wait') {
      if ($null -eq $busySince) { $busySince = $now }
      if ((Get-RunClock) -ge $busySince.AddMinutes(5)) { Stop-RunStep -Row '12' -Text $m.Texts[0] }
      Wait-RunUntil -Deadline $busySince.AddMinutes(5) -Seconds 30
    } elseif ($kind -ceq 'poll') {
      if ((Get-RunClock) -ge $deadline) { Stop-RunStep -Row '12' -Text $m.Texts[0] -ShortPath:($c.Context -cne 'A') }
      Wait-RunUntil -Deadline $deadline -Seconds 30
    } elseif ($kind -ceq 'rule') {
      $State.Bringup = @($m.Parsed.Data)
      $miss = Test-Row12Pass -Data @($m.Parsed.Data)
      if ($null -ne $miss) { Stop-RunStep -Row '12' -Text (Get-RowText -Row '12' -Label $miss) -ShortPath }
      return
    } elseif ($kind -ceq 'pass') {
      return
    } else {
      throw ('Row 12 met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# run row 13: N12, N28; row B14
# LG's boot (btime, ten digits: <s>), recorded on RS by lg-boot as reads.decide gives it (13r; each start sends it at
# most once, R89's tries after a 255 aside), then E = LGB - 0:05 + 4:00 and the return time E - 0:30 printed.
function Invoke-Row13 {
  param([Parameter(Mandatory = $true)][object]$State)
  $text = Get-RowText -Row '13'
  $b = Invoke-RemoteRetry -State $State -Key 'run 13 #1' -HostAlias 'npt-lg'
  $s = $null
  if ($b.Status -eq 0 -and @($b.Lines).Count -eq 1) { $mm = [System.Text.RegularExpressions.Regex]::Match($b.Lines[0], '^btime (\d+)$'); if ($mm.Success) { $s = $mm.Groups[1].Value } }
  if (-not (Test-RunValue -Name '<s>' -Value $s)) { Stop-RunStep -Row '13' -Text $text -ShortPath }
  $read = Format-RemoteCommand -Key 'run 13r #1'
  $deadline = (Get-RunClock).AddMinutes(5)
  $done = $false
  $sent = $false
  while (-not $done) {
    $c = Get-StepContext -State $State -Keys @('run 13 #2')
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '13r' -Step 'row 13' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    $equal = @($m.Parsed.Data) -ccontains ('lg-boot.txt: ' + $s)
    if ($kind -ceq 'stop') { Stop-RunStep -Row '13' -Text $m.Texts[0] -ShortPath }
    if ($kind -ceq 'equal-or-stop') {
      if (-not $equal) { Stop-RunStep -Row '13' -Text $m.Texts[0] -ShortPath }
      $done = $true
    } elseif ($kind -ceq 'equal-or-send' -and $equal) {
      $done = $true
    } elseif ($kind -ceq 'send' -or $kind -ceq 'equal-or-send') {
      if ($sent) { throw 'Row 13 would send lg-boot twice in one start.' }
      $sent = $true
      $null = Invoke-RemoteRetry -State $State -Key 'run 13 #2' -HostAlias 'npt-rs' -Values @{ '<s>' = $s } -Send
    } else {
      throw ('Row 13 met an action it does not take: ' + $m.Entry.action)
    }
  }
  $State.LGB = [System.DateTime]::new(1970, 1, 1, 0, 0, 0, [System.DateTimeKind]::Utc).AddSeconds([double]$s)
  $State.E = $State.LGB.AddMinutes(-5).AddHours(4)
  $ic = [System.Globalization.CultureInfo]::InvariantCulture
  Write-RunLine ('LG''s delete-by estimate, from its boot: ' + $State.E.ToLocalTime().ToString('HH:mm', $ic) + '. Be back by ' + $State.E.AddMinutes(-30).ToLocalTime().ToString('HH:mm', $ic) + '; your own L + 3 h 30 min wins if they differ.')
}

# ---- run's rows 14 to 19a (U4b1): the trial, the counted chains, the ping and collect ------------------------------
# Each read row acts as reads.decide gives it (Get-ActionKind names every action a row takes); the limits are
# reads.limits' (counted from this start's first read of the step in A, its send in B, the journal's send time in C);
# each send of row 14 #2, 16 #2 and 18 #1 checks its fit gate right before it goes out (R12). A stop at row 14, 15 or
# 15b runs row 14s first (R16); those stops, and row 16's, take the short path (rows 20m-24), and so do x16-limit,
# x18-limit, x19 and x19a (R41). The texts that say "the rest is collected" are printed, and the run goes on at 19a.

# A reads.texts text by its id.
function Get-ReadText {
  param([Parameter(Mandatory = $true)][string]$Id)
  $t = Get-JsonProperty -Object $script:Reads.texts -Name $Id
  $text = Get-JsonProperty -Object $t -Name 'text'
  if ($null -eq $text) { throw ('reads.texts holds no text ' + $Id + '.') }
  return [string]$text
}

# row D2: C4's gates here, and r1.sh's own guards on RS
# run row 14a: N4, N7
# run row 16a: N5, N8
# run row 18a: N6
# The fit gates (C4), on the one clock: 14a, now at most D - 2:30 and at most E - 1:25; 16a, now at most D - 2:00 and
# at most E - 1:00; 18a, now at most D - 0:30. A gate that holds is done; a miss takes its miss path (M1, M2, M3:
# Invoke-MissPath). It returns whether the gate held (M1 and M2 never return: they stop the run).
function Test-FitGate {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][ValidateSet('14a', '16a', '18a')][string]$Gate)
  $was = $State.Row
  $State.Row = $Gate
  $now = Get-RunClock
  $ok = $false
  $path = 'M3'
  if ($Gate -ceq '14a') {
    $ok = $now -le $State.D.AddMinutes(-150) -and $now -le $State.E.AddMinutes(-85)
    $path = 'M1'
  } elseif ($Gate -ceq '16a') {
    $ok = $now -le $State.D.AddMinutes(-120) -and $now -le $State.E.AddMinutes(-60)
    $path = 'M2'
  } else {
    $ok = $now -le $State.D.AddMinutes(-30)
  }
  if ($ok) {
    if (-not $State.Done.Contains($Gate)) { $State.Done.Add($Gate) }
  } else {
    Invoke-MissPath -State $State -Path $path
  }
  $State.Row = $was
  return $ok
}

# path M1: N23, N25
# path M2: N23, N25
# path M3: N25
# C4's miss paths (U1.1's table; M1 and M2 in R22's words). M1 (14a, before any trial) and M2 (16a, after a passed
# trial): nothing more starts and collect is not run (N23); the run stops with the path's text, and the short path
# follows: row 20m packs bring-up on RS, rows 21-24 run on the copies (N25), with row 15b's trial tarball on M2. M3
# (18a): its text is printed, the bites are not started, and the run goes on at 19a as after a normal end (rows 19-24,
# then 25); the bites read NOT-RUN in r1.sh's report. Each text is run.embed's (run.paths), by the path's id.
function Invoke-MissPath {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][ValidateSet('M1', 'M2', 'M3')][string]$Path)
  $State.Miss = $Path
  $text = [string](Get-JsonProperty -Object (Get-JsonProperty -Object $script:Run.paths -Name $Path) -Name 'text')
  if ($text.Length -eq 0) { throw ('run.paths holds no text for ' + $Path + '.') }
  if ($Path -ceq 'M3') {
    Write-RunLine $text
    return
  }
  Stop-RunStep -Row $State.Row -Text $text -ShortPath
}

# C5's three checks on 14r's `ended` lines, the P1 trip first: a `report P1 (never judged): rise <n>` line with an
# integer n above 0 trips, whatever any other line names. Then (1) the one `exit.txt:` line reads `probe exit:
# nonzero 0`; (2) presence.txt holds P0 to B1's six `present at both edges` lines, no line holding INVALID, and no
# INVALID-presence.txt beside it; (3) its `report P1 (never judged): rise 0, ...` line is there; and `attempts 1`
# (14r's pass cell). Nothing when they pass, else 'P1 trip' or 'other' (an unread rise or a missing line included).
function Test-TrialPass {
  param([AllowEmptyCollection()][string[]]$Data)
  $ord = [System.StringComparison]::Ordinal
  foreach ($l in $Data) {
    $m = [System.Text.RegularExpressions.Regex]::Match($l, '^presence\.txt: report P1 \(never judged\): rise ([0-9]+)')
    if ($m.Success -and $m.Groups[1].Value.TrimStart('0').Length -gt 0) { return 'P1 trip' }
  }
  $exit = @(foreach ($l in $Data) { if ($l.StartsWith('exit.txt: ', $ord)) { $l } })
  $ok = $exit.Count -eq 1 -and $exit[0] -ceq 'exit.txt: probe exit: nonzero 0'
  foreach ($b in 'P0', 'P1', 'P2', 'P3', 'P4', 'B1') { $ok = $ok -and ($Data -ccontains ('presence.txt: ' + $b + ': present at both edges')) }
  foreach ($l in $Data) { if ($l.StartsWith('presence.txt: ', $ord) -and $l.Contains('INVALID')) { $ok = $false } }
  $ok = $ok -and ($Data -ccontains 'r1/probe/INVALID-presence.txt absent') -and ($Data -ccontains 'attempts 1')
  $p1 = @(foreach ($l in $Data) { if ($l.StartsWith('presence.txt: report P1 (never judged): rise 0, ', $ord)) { $l } })
  if ($ok -and $p1.Count -ge 1) { return }
  return 'other'
}

# The trial's report and P1 lines, as presence.txt printed them (C5: summary.txt carries every one), from 14r's lines.
function Get-TrialLines {
  param([AllowEmptyCollection()][string[]]$Data, [Parameter(Mandatory = $true)][string]$Prefix)
  foreach ($l in $Data) {
    if (-not $l.StartsWith($Prefix, [System.StringComparison]::Ordinal)) { continue }
    $t = $l.Substring($Prefix.Length)
    if ($t.StartsWith('report ', [System.StringComparison]::Ordinal) -or $t.StartsWith('P1 ', [System.StringComparison]::Ordinal) -or $t.StartsWith('P1:', [System.StringComparison]::Ordinal)) { $t }
  }
}

# A stop at row 14, 15 or 15b: row 14s keeps the trial first (R16), then the row's own text; the short path follows.
function Stop-TrialStep {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$Row, [Parameter(Mandatory = $true)][string]$Text)
  $State.Row = '14s'
  Invoke-Row14s -State $State
  $State.Row = $Row
  Stop-RunStep -Row $Row -Text $Text -ShortPath
}

# run row 14: N16; row B18
# run row 14r: N15
# The trial (never judged), as reads.decide gives it: 14r read first (its any-block line carries N15), then the gate
# 14a and the detached start, sent once (set -C: N16); polled inside 25 min, then C5's three checks. A trial a resume
# finds moved has rows 14 and 15 done. Returns 'ended' (row 15 next) or 'moved' (row 15b next).
function Invoke-Row14 {
  param([Parameter(Mandatory = $true)][object]$State)
  $first = $null
  $busySince = $null
  $sent = $false
  $read = Format-RemoteCommand -Key 'run 14r #1'
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 14 #2')
    $now = Get-RunClock
    if ($null -eq $first) { $first = $now }
    $anchor = $first
    if ($c.Context -cne 'A') { $anchor = $c.SentAt }
    $deadline = $anchor.AddMinutes(25)
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '14r' -Step 'row 14' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $State.Trial = $m.Parsed
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { Stop-TrialStep -State $State -Row '14' -Text $m.Texts[0] }
    if ($kind -ceq 'gate-send') {
      if ($sent) { throw 'Row 14 would send the trial twice in one start.' }
      $null = Test-FitGate -State $State -Gate '14a'
      $sent = $true
      $null = Invoke-RemoteRetry -State $State -Key 'run 14 #2' -HostAlias 'npt-rs' -Send
    } elseif ($kind -ceq 'wait') {
      if ($null -eq $busySince) { $busySince = $now }
      if ((Get-RunClock) -ge $busySince.AddMinutes(5)) { Stop-TrialStep -State $State -Row '14' -Text $m.Texts[0] }
      Wait-RunUntil -Deadline $busySince.AddMinutes(5) -Seconds 30
    } elseif ($kind -ceq 'poll') {
      if ((Get-RunClock) -ge $deadline) { Stop-TrialStep -State $State -Row '14' -Text $m.Texts[0] }
      Wait-RunUntil -Deadline $deadline -Seconds 30
    } elseif ($kind -ceq 'c5') {
      $State.TrialLines = @(Get-TrialLines -Data @($m.Parsed.Data) -Prefix 'presence.txt: ')
      $miss = Test-TrialPass -Data @($m.Parsed.Data)
      if ($miss -ceq 'P1 trip') { Stop-TrialStep -State $State -Row '14' -Text $m.Texts[0] }
      if ($null -ne $miss) { Stop-TrialStep -State $State -Row '14' -Text $m.Texts[1] }
      return 'ended'
    } elseif ($kind -ceq 'moved') {
      $State.TrialLines = @(Get-TrialLines -Data @($m.Parsed.Data) -Prefix 'trial presence.txt: ')
      return 'moved'
    } else {
      throw ('Row 14 met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# run row 14s: N13, N23
# The trial kept on every stop at rows 14, 15 and 15b (R16, C3): once its process has ended (14r's `process: none`;
# one still running is waited on for 5 more minutes, then packed as it is and named cut), packed with RS-side SHA-256
# lines (R17, R21). Exit 0 or 1 is done and the lines decide; any other exit, or empty output, is retried every 30 s
# for at most 5 minutes. No tarball line, or a missing file's line, is named for the summary (U4b2's), not a stop.
function Invoke-Row14s {
  param([Parameter(Mandatory = $true)][object]$State)
  $read = Format-RemoteCommand -Key 'run 14r #1'
  $answers = Get-ReadAnswers -Reads $script:Reads -ReadId '14r'
  $p = $State.Trial
  $ended = $null -ne $p -and $p.Ok -and (@($p.Data) -ccontains 'process: none')
  $until = (Get-RunClock).AddMinutes(5)
  while (-not $ended -and (Get-RunClock) -lt $until) {
    Wait-RunUntil -Deadline $until -Seconds 30
    $r = Invoke-Remote -HostAlias 'npt-rs' -Command $read
    $p = ConvertFrom-ReadOutput -ReadId '14r' -Answers $answers -Status $r.Status -Lines $r.Lines
    $ended = $p.Ok -and (@($p.Data) -ccontains 'process: none')
  }
  $cmd = Format-RemoteCommand -Key 'run 14s #1'
  $until = (Get-RunClock).AddMinutes(5)
  $lines = @()
  $done = $false
  while ($true) {
    $t = Send-Remote -Key 'run 14s #1' -HostAlias 'npt-rs' -Command $cmd -JournalPath $State.Journal -StartId $State.StartId
    $lines = @(foreach ($l in @($t.Lines)) { if ($l.Trim().Length -gt 0) { $l } })
    if (($t.Status -eq 0 -or $t.Status -eq 1) -and $lines.Count -gt 0) { $done = $true; break }
    if ((Get-RunClock).AddSeconds(30) -gt $until) { $lines = @(); break }
    Wait-RunSeconds -Seconds 30
  }
  $packed = @(foreach ($l in $lines) { if ($l -cmatch '^[0-9a-f]{64}  trial\.tar\.gz$') { $l } }).Count -eq 1
  $State.TrialKept = [pscustomobject]@{ Read = $done; Packed = $packed; Cut = -not $ended; Lines = $lines }
  $State.Done.Add('14s')
}

# Row 15: the trial moved out of the judged tree (P2, T3), sent by one start only (the journal holds the send, and R89's
# tries after a 255 are part of it: a move that was done and then dropped fails on the next try, and 14r reads it; a
# resume that meets an earlier start's send here stops, the builder's reading), then 14r read in B: R10's pass rule.
function Invoke-Row15 {
  param([Parameter(Mandatory = $true)][object]$State)
  $c = Get-StepContext -State $State -Keys @('run 15 #1')
  if ($c.Context -cne 'A') { Stop-TrialStep -State $State -Row '15' -Text (Get-ReadText -Id 'x15') }
  $null = Invoke-RemoteRetry -State $State -Key 'run 15 #1' -HostAlias 'npt-rs' -Send
  $read = Format-RemoteCommand -Key 'run 14r #1'
  $deadline = (Get-RunClock).AddMinutes(5)
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 15 #1')
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '14r' -Step 'row 15' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $State.Trial = $m.Parsed
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { Stop-TrialStep -State $State -Row '15' -Text $m.Texts[0] }
    if ($kind -ceq 'cnr-retry') {
      if ((Get-RunClock).AddSeconds(30) -gt $deadline) { Stop-TrialStep -State $State -Row '15' -Text $m.Texts[0] }
      Wait-RunSeconds -Seconds 30
    } elseif ($kind -ceq 'r10') {
      $d = @($m.Parsed.Data)
      $probe = @(foreach ($l in $d) { if ($l.StartsWith('probe: ', [System.StringComparison]::Ordinal)) { $l } })
      $ok = ($d -ccontains 'attempts 1') -and $probe.Count -eq 1 -and $probe[0] -ceq 'probe: attempts' -and ($d -ccontains 'trial/presence.txt present')
      if (-not $ok) { Stop-TrialStep -State $State -Row '15' -Text $m.Texts[0] }
      return
    } else {
      throw ('Row 15 met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# run row 15b: N13
# The trial's tarball, outside results/r1 (C3): sent (re-runnable: a resume that finds it sent before reads first,
# then sends it again, once), then 14r read in B: 15b's three lines and `trial.tar.gz present`. RS's three SHA-256
# lines are kept for row 21.
function Invoke-Row15b {
  param([Parameter(Mandatory = $true)][object]$State)
  $read = Format-RemoteCommand -Key 'run 14r #1'
  $deadline = (Get-RunClock).AddMinutes(5)
  $sent = $null
  $c = Get-StepContext -State $State -Keys @('run 15b #1')
  if ($c.Context -ceq 'A') { $sent = Invoke-RemoteRetry -State $State -Key 'run 15b #1' -HostAlias 'npt-rs' -Send }
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 15b #1')
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '14r' -Step 'row 15b' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $State.Trial = $m.Parsed
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { Stop-TrialStep -State $State -Row '15b' -Text $m.Texts[0] }
    if ($kind -ceq 'cnr-retry') {
      if ((Get-RunClock).AddSeconds(30) -gt $deadline) { Stop-TrialStep -State $State -Row '15b' -Text $m.Texts[0] }
      Wait-RunSeconds -Seconds 30
    } elseif ($kind -ceq 'resend') {
      if ($null -ne $sent) { throw 'Row 15b would send the tarball twice in one start.' }
      $sent = Invoke-RemoteRetry -State $State -Key 'run 15b #1' -HostAlias 'npt-rs' -Send
    } elseif ($kind -ceq 'r15b') {
      $sums = @()
      if ($null -ne $sent) { $sums = @($sent.Lines) }
      $ok = $null -ne $sent -and $sent.Status -eq 0 -and $sums.Count -eq 3
      $ok = $ok -and $sums[0] -cmatch '^[0-9a-f]{64}  trial\.tar\.gz$' -and $sums[1] -cmatch '^[0-9a-f]{64}  trial/presence\.txt$' -and $sums[2] -cmatch '^[0-9a-f]{64}  trial/exit\.txt$'
      $ok = $ok -and (@($m.Parsed.Data) -ccontains 'trial.tar.gz present')
      if (-not $ok) { Stop-TrialStep -State $State -Row '15b' -Text $m.Texts[0] }
      $State.TrialSums = $sums
      return
    } else {
      throw ('Row 15b met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# run row 16: row H1
# row H4: r1.sh's own chain rules decide the blocks; the script does not judge them
# run row 16r: N15
# The counted server chain, as reads.decide gives it: 16r read first (its any-block line carries N15), then the gate
# 16a and `chain server` (r1.sh detaches the chain itself), sent once; polled until D - 0:20 with chain-status (row
# 16 #3), which brings rows 17 and 17b as soon as the LG blocks read done or stopped. Returns 'ended' (row 17 if not
# yet, then 18a) or 'cut' (R20: no bites, rows 19a-24).
function Invoke-Row16 {
  param([Parameter(Mandatory = $true)][object]$State)
  $busySince = $null
  $call = $null
  $read = Format-RemoteCommand -Key 'run 16r #1'
  $deadline = $State.D.AddMinutes(-20)
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 16 #2')
    $now = Get-RunClock
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '16r' -Step 'row 16' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { Stop-RunStep -Row '16' -Text $m.Texts[0] -ShortPath }
    if ($kind -ceq 'gate-send') {
      if ($null -ne $call) { throw 'Row 16 would send the server chain twice in one start.' }
      $null = Test-FitGate -State $State -Gate '16a'
      $call = Invoke-RemoteRetry -State $State -Key 'run 16 #2' -HostAlias 'npt-rs' -Send
    } elseif ($kind -ceq 'wait') {
      if ($null -eq $busySince) { $busySince = $now }
      if ((Get-RunClock) -ge $busySince.AddMinutes(5)) { Stop-RunStep -Row '16' -Text $m.Texts[0] -ShortPath }
      Wait-RunUntil -Deadline $busySince.AddMinutes(5) -Seconds 30
    } elseif ($kind -ceq 'call') {
      if ($null -ne $call -and $call.Status -ne 0) { Stop-RunStep -Row '16' -Text $m.Texts[0] -ShortPath }
      Stop-RunStep -Row '16' -Text $m.Texts[1] -ShortPath
    } elseif ($kind -ceq 'poll') {
      Read-ChainStatus -State $State
      if ((Get-RunClock) -ge $deadline) { Stop-RunStep -Row '16' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
      Wait-RunUntil -Deadline $deadline -Seconds 30
    } elseif ($kind -ceq 'next') {
      Read-ChainStatus -State $State
      return 'ended'
    } elseif ($kind -ceq 'collect') {
      Write-RunLine $m.Texts[0]
      return 'cut'
    } else {
      throw ('Row 16 met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# run row 17b: N24
# Row 16 #3, chain-status: one `<block> <state>` line per block. A server block that reads stopped is a summary line
# (rev 3), printed once. Once every LG block (run.embed's chain.lg) reads done or stopped, row 17's ping, then "LG is
# free" (17b, C1), once. R75: row 17 journals `done run 17 #1` after the ping and 17b `done run 17b` after its line,
# and each runs only when the pair's journal does not hold its line (an earlier start's ping or 'LG is free' is not
# repeated). A chain-status that cannot be read is tried again at the next poll.
function Read-ChainStatus {
  param([Parameter(Mandatory = $true)][object]$State)
  $r = Invoke-Remote -HostAlias 'npt-rs' -Command (Format-RemoteCommand -Key 'run 16 #3')
  if ($r.Status -ne 0) { return }
  $st = @{}
  foreach ($l in @($r.Lines)) {
    $m = [System.Text.RegularExpressions.Regex]::Match($l, '^([a-z0-9-]+) +(pending|running|done|stopped)$')
    if ($m.Success) { $st[$m.Groups[1].Value] = $m.Groups[2].Value }
  }
  if (-not $State.ServerStopped) {
    foreach ($b in @($script:Run.chain.server)) { if ([string]$st[[string]$b] -ceq 'stopped') { $State.ServerStopped = $true } }
    if ($State.ServerStopped) { Write-RunLine ([string]$script:Run.lines.'16') }
  }
  if ($State.LgFreeRead) { return }
  foreach ($b in @($script:Run.chain.lg)) { $s = [string]$st[[string]$b]; if ($s -cne 'done' -and $s -cne 'stopped') { return } }
  $was = $State.Row
  $jd = $script:Run.journal_done
  $did = @(foreach ($e in @(Get-PairJournal -State $State)) { if ($e.Kind -ceq 'done') { [string]$e.Key } })
  if ($did -cnotcontains [string]$jd.'17') {
    $State.Row = '17'
    Invoke-Row17 -State $State
    $State.Done.Add('17')
  }
  if ($did -cnotcontains [string]$jd.'17b') {
    $State.Row = '17b'
    Write-RunLine ([string]$script:Run.lines.'17b')
    Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'done' -Key ([string]$jd.'17b')
    $State.Done.Add('17b')
  }
  $State.LgFreeRead = $true
  $State.Row = $was
}

# run row 17: row W9
# The laptop's ping to LG (W9's laptop half), while no LG-loaded block runs: `ping.exe -n 100 <LG>`. R77: each line of
# its output, trimmed, that holds two or more matches of run.ping's form (` = <digits>`: the statistics lines in any
# language) is kept in the results, unless it holds an address other than LG's (R72's form, the builder's reading),
# each character outside 7-bit ASCII written as `?`; with none kept, summary.txt names it. Then R75's journal line,
# `done run 17 #1` with the ping's exit status. No stop.
function Invoke-Row17 {
  param([Parameter(Mandatory = $true)][object]$State)
  $l = $script:Run.laptop.'run 17 #1'
  $p = $script:Run.ping
  $a = [string[]]@(foreach ($x in @($l.args)) { ([string]$x).Replace('<LG>', $State.LG) })
  $r = Invoke-Native -Program ([string]$l.program) -Arguments $a
  $keep = [System.Collections.Generic.List[string]]::new()
  foreach ($x in @($r.Lines)) {
    $t = ([string]$x).Trim()
    if ([System.Text.RegularExpressions.Regex]::Matches($t, [string]$p.stat).Count -lt [int]$p.min) { continue }
    $other = $false
    foreach ($m in [System.Text.RegularExpressions.Regex]::Matches($t, [string]$p.ipv4)) { if ($m.Value -cne $State.LG) { $other = $true } }
    if ($other) { continue }
    $keep.Add([System.Text.RegularExpressions.Regex]::Replace($t, '[^\x00-\x7F]', [string]$p.ascii))
  }
  Save-RunOutput -State $State -Name 'laptop-ping.txt' -Lines (@('--- ping.exe -n 100 to LG, exit ' + $r.Status) + $keep.ToArray())
  if ($keep.Count -eq 0) { $State.Named.Add([string]$p.none) }
  Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'done' -Key ([string]$script:Run.journal_done.'17') -Detail ('exit ' + $r.Status)
}

# run row 18: row H3
# run row 18r: N15
# The bites chain, after server.ended, as reads.decide gives it: 18r read first (its any-block line carries N15),
# then the gate 18a and `chain bites`, sent once; polled until 15 min after the call or D - 0:20, whichever comes
# first (in A from this start's first read). r1.sh's own chain rule decides on a stopped server block (rev 3).
# Returns 'ended', or 'collect' after a text that says the rest is collected (x18-call, x18-cnr, x18-cut, and path
# M3's at the gate 18a), could-not-read at its limit included (R36: it prints x18-cnr and goes on to rows 19a-24; it is
# no stop). 18r has no stop of its own kind, so one here is an error no row handles.
function Invoke-Row18 {
  param([Parameter(Mandatory = $true)][object]$State)
  $first = $null
  $busySince = $null
  $call = $null
  $read = Format-RemoteCommand -Key 'run 18r #1'
  $cap = $State.D.AddMinutes(-20)
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 18 #1')
    $now = Get-RunClock
    if ($null -eq $first) { $first = $now }
    $anchor = $first
    if ($c.Context -cne 'A') { $anchor = $c.SentAt }
    $deadline = $anchor.AddMinutes(15)
    if ($deadline -gt $cap) { $deadline = $cap }
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '18r' -Step 'row 18' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { throw ('Row 18 met a stop it does not take: ' + $m.Entry.action) }
    if ($kind -ceq 'collect') {
      Write-RunLine $m.Texts[0]
      return 'collect'
    }
    if ($kind -ceq 'gate-send') {
      if ($null -ne $call) { throw 'Row 18 would send the bites twice in one start.' }
      if (-not (Test-FitGate -State $State -Gate '18a')) { return 'collect' }
      $call = Send-Remote -Key 'run 18 #1' -HostAlias 'npt-rs' -Command (Format-RemoteCommand -Key 'run 18 #1') -JournalPath $State.Journal -StartId $State.StartId
    } elseif ($kind -ceq 'wait') {
      if ($null -eq $busySince) { $busySince = $now }
      if ((Get-RunClock) -ge $busySince.AddMinutes(5)) { Stop-RunStep -Row '18' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
      Wait-RunUntil -Deadline $busySince.AddMinutes(5) -Seconds 30
    } elseif ($kind -ceq 'call') {
      if ($null -ne $call -and $call.Status -ne 0) { Write-RunLine $m.Texts[0] } else { Write-RunLine $m.Texts[1] }
      return 'collect'
    } elseif ($kind -ceq 'poll') {
      if ((Get-RunClock) -ge $deadline) { Stop-RunStep -Row '18' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
      Wait-RunUntil -Deadline $deadline -Seconds 30
    } elseif ($kind -ceq 'next') {
      return 'ended'
    } else {
      throw ('Row 18 met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# R9's allow-list on 14r's `probe:` lines: `attempts 1` or `attempts 2`, and every name one of the counted probe's
# own fixed files, or a name that starts with super-02-a2, room-02-a2 or load-02-a2 and does not end in `/`.
function Test-JudgedTree {
  param([AllowEmptyCollection()][string[]]$Data)
  if (-not (($Data -ccontains 'attempts 1') -or ($Data -ccontains 'attempts 2'))) { return $false }
  $ord = [System.StringComparison]::Ordinal
  $fixed = @('attempts', 'exit.txt', 'presence.txt', 'INVALID-presence.txt', 'stat-before.txt', 'stat-after.txt', 'cut.txt')
  foreach ($l in $Data) {
    if (-not $l.StartsWith('probe: ', $ord)) { continue }
    $n = $l.Substring(7)
    $a2 = $n.StartsWith('super-02-a2', $ord) -or $n.StartsWith('room-02-a2', $ord) -or $n.StartsWith('load-02-a2', $ord)
    if (-not (($fixed -ccontains $n) -or ($a2 -and -not $n.EndsWith('/')))) { return $false }
  }
  return $true
}

# run row 19a: N23
# No trial files in results/r1 before collect (C3): 14r read again (R9), after server.ended and the bites (or path
# M3), before row 19's send. Its context is collect's (row 19 #1): 19a always comes before this start's send.
function Invoke-Row19a {
  param([Parameter(Mandatory = $true)][object]$State)
  $c = Get-StepContext -State $State -Keys @('run 19 #1')
  $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '14r' -Step 'row 19a' -Context $c.Context -Command (Format-RemoteCommand -Key 'run 14r #1') -Deadline (Get-RunClock).AddMinutes(5)
  Add-Reached -State $State -Entry $m.Entry
  $kind = Get-ActionKind -Action ([string]$m.Entry.action)
  if ($kind -ceq 'stop') { Stop-RunStep -Row '19a' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
  if ($kind -cne 'r9') { throw ('Row 19a met an action it does not take: ' + $m.Entry.action) }
  if (-not (Test-JudgedTree -Data @($m.Parsed.Data))) { Stop-RunStep -Row '19a' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
}

# run row 19: row T1, row H2
# run row 19r: N15
# Collect, after both chains (or path M3) and 19a: 19r read first (its any-block line carries N15), `collect`
# detached, sent once; polled until D - 0:03 (R31; 19r's `ended`: R13). After a `cut`, R14's one re-run (row 19 #2): once,
# and only with `run-collect-2.out absent`, `any-block: none` and now at most D - 0:20.
function Invoke-Row19 {
  param([Parameter(Mandatory = $true)][object]$State)
  $busySince = $null
  $sent = $false
  $rerun = $false
  $read = Format-RemoteCommand -Key 'run 19r #1'
  $deadline = $State.D.AddMinutes(-3)
  while ($true) {
    $c = Get-StepContext -State $State -Keys @('run 19 #1', 'run 19 #2')
    $now = Get-RunClock
    $m = Invoke-MarkerRead -Reads $script:Reads -ReadId '19r' -Step 'row 19' -Context $c.Context -Command $read -Deadline $deadline
    Add-Reached -State $State -Entry $m.Entry
    $kind = Get-ActionKind -Action ([string]$m.Entry.action)
    if ($kind -ceq 'stop') { Stop-RunStep -Row '19' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
    if ($kind -ceq 'send') {
      if ($sent) { throw 'Row 19 would send collect twice in one start.' }
      $sent = $true
      $null = Invoke-RemoteRetry -State $State -Key 'run 19 #1' -HostAlias 'npt-rs' -Send
    } elseif ($kind -ceq 'wait') {
      if ($null -eq $busySince) { $busySince = $now }
      if ((Get-RunClock) -ge $busySince.AddMinutes(5)) { Stop-RunStep -Row '19' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
      Wait-RunUntil -Deadline $busySince.AddMinutes(5) -Seconds 30
    } elseif ($kind -ceq 'poll') {
      if ((Get-RunClock) -ge $deadline) { Stop-RunStep -Row '19' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
      Wait-RunUntil -Deadline $deadline -Seconds 30
    } elseif ($kind -ceq 'r14') {
      $d = @($m.Parsed.Data)
      $may = ($d -ccontains 'run-collect-2.out absent') -and ($d -ccontains 'any-block: none') -and (Get-RunClock) -le $State.D.AddMinutes(-20)
      if (-not $may) { Stop-RunStep -Row '19' -Text $m.Texts[0] -ShortPath:(Test-ShortPathStop -Entry $m.Entry) }
      if ($rerun) { throw 'Row 19 would re-run collect twice in one start.' }
      $rerun = $true
      $null = Invoke-RemoteRetry -State $State -Key 'run 19 #2' -HostAlias 'npt-rs' -Send
    } elseif ($kind -ceq 'next') {
      $State.Collect = @($m.Parsed.Data)
      return
    } else {
      throw ('Row 19 met an action it does not take: ' + $m.Entry.action)
    }
  }
}

# ---- run's rows 20 to 25 (U4b2): RS's checksums, the copies, both redactions, the results file, the end ------------
# Rows 20-24 run after collect (row 19), and also as the short path (M1, M2, every stop from row 12's send to row 16's
# call, and the stops x16-limit, x18-limit, x19 and x19a: rows 20m-24 on what RS holds, R15, R16, R22, R41). The
# results folder holds text only (redact-check refuses a binary file); the tarballs go to the raw folder, never sent
# (T13); both are the pair's (R47). Every name the summary must carry is kept in $State.Named, in the order met.

# A fixed hash call on RS (rows 20 and 20m): exit 0 or 1, and its `<hex>  <path>` lines; any other exit, or no such
# line, is could-not-read, retried every 30 s while the next try starts within 5 minutes (the script's own). Nothing
# when it was never read. Row 20m changes RS (it writes the tarball), so it is journalled.
function Read-RsSums {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$Key, [switch]$Send)
  $cmd = Format-RemoteCommand -Key $Key
  $until = (Get-RunClock).AddMinutes(5)
  while ($true) {
    if ($Send) { $r = Send-Remote -Key $Key -HostAlias 'npt-rs' -Command $cmd -JournalPath $State.Journal -StartId $State.StartId }
    else { $r = Invoke-Remote -HostAlias 'npt-rs' -Command $cmd }
    $lines = @(foreach ($l in @($r.Lines)) { if ([string]$l -cmatch '^[0-9a-f]{64}  \S') { [string]$l } })
    if (($r.Status -eq 0 -or $r.Status -eq 1) -and $lines.Count -gt 0) { return ,[string[]]$lines }
    if ((Get-RunClock).AddSeconds(30) -gt $until) { return }
    Wait-RunSeconds -Seconds 30
  }
}

# A sha256sum line's hash for a path, from a set of lines (nothing when no line names it).
function Get-SumFor {
  param([AllowEmptyCollection()][string[]]$Lines, [Parameter(Mandatory = $true)][string]$Path)
  foreach ($l in $Lines) { if ($l.Substring(66) -ceq $Path) { return $l.Substring(0, 64) } }
}

# run row 20: RS-side checksums (Q5 (b)): one line per file; a file missing on RS is named, never a stop. RS that
# cannot be read for 5 minutes leaves nothing to check the copies against: row 20's own stop, x20-cnr (R44); the
# short path does not follow it, since RS does not answer.
function Invoke-Row20 {
  param([Parameter(Mandatory = $true)][object]$State)
  $sums = Read-RsSums -State $State -Key 'run 20 #1'
  if ($null -eq $sums) { Stop-RunStep -Row '20' -Text (Get-RowText -Row '20') }
  $State.RsSums = $sums
}

# run row 20m: on the short path, bring-up packed on RS with its RS-side lines (R15, R21): exit 0 or 1, and the lines
# decide; no tarball line names it 'could not be packed' in the summary, which is no stop of its own.
function Invoke-Row20m {
  param([Parameter(Mandatory = $true)][object]$State)
  $sums = Read-RsSums -State $State -Key 'run 20m #1' -Send
  if ($null -eq $sums) { $sums = @(); $State.Named.Add('bring-up: RS could not be read, so it could not be packed') }
  elseif ($null -eq (Get-SumFor -Lines $sums -Path 'bringup.tar.gz')) { $State.Named.Add('bring-up: could not be packed') }
  $State.BringupSums = [string[]]$sums
}

# One scp from RS (its source written whole, npt-rs:/var/lib/npt/results/...) into a local file's path, by the fixed full
# path, -F and the run's config, never -r (R73): whether scp exited 0. A non-zero exit is a copy that is not RS's file
# (RS deleted mid-copy included): Copy-Checked copies it again.
function Copy-FromRs {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string]$Remote, [Parameter(Mandatory = $true)][string]$Local)
  $a = [System.Collections.Generic.List[string]]::new()
  $a.Add('-F')
  $a.Add($State.Paths.SshConfig)
  $a.Add($Remote)
  $a.Add($Local)
  $r = Invoke-Native -Program 'scp' -Arguments $a.ToArray()
  return ($r.Status -eq 0)
}

# Whether a copied file's SHA-256 equals RS's line.
function Test-CopySum {
  param([Parameter(Mandatory = $true)][string]$Path, [Parameter(Mandatory = $true)][string]$Want)
  $got = Get-FileSha256 -Path $Path
  return ($null -ne $got -and $got -ceq $Want)
}

# A file to check after a copy: its local path and RS's SHA-256 for it.
function New-CopyCheck {
  param([Parameter(Mandatory = $true)][string]$Path, [AllowNull()][object]$Want)
  return [pscustomobject]@{ Path = $Path; Want = $Want }
}

# run row 21's copies (R49, "Ruling: R49's five minutes" and R74): one scp, then the file it brings against RS's
# line. A copy whose scp exits non-zero, or whose SHA-256 differs from RS's line, is copied again every 30 s (a copy
# overwrites its file) while row 21's 5-minute budget lasts, counted from the first failed copy since the last copy
# that succeeded (R74: a copy that succeeds ends the budget, and the next failure starts a new one), and never past D:
# a failed copy whose next try would start after the budget's end, or after D, stops with row 21's text (the builder's
# reading of "at D": the same form as the budget's). A copy with no RS line to check it by cannot be put right by
# copying again: it stops at once (the builder's reading).
function Copy-Checked {
  param(
    [Parameter(Mandatory = $true)][object]$State,
    [Parameter(Mandatory = $true)][string]$Remote,
    [Parameter(Mandatory = $true)][string]$Local,
    [Parameter(Mandatory = $true)][object[]]$Checks
  )
  foreach ($c in $Checks) { if ([string]::IsNullOrEmpty([string]$c.Want)) { Stop-RunStep -Row '21' -Text (Get-RowText -Row '21') } }
  $every = [int]$script:Run.copies.retry_s
  while ($true) {
    $ok = Copy-FromRs -State $State -Remote $Remote -Local $Local
    if ($ok) { foreach ($c in $Checks) { if (-not (Test-CopySum -Path ([string]$c.Path) -Want ([string]$c.Want))) { $ok = $false } } }
    if ($ok) {
      $State.CopyBudget = $null
      return
    }
    $now = Get-RunClock
    if ($null -eq $State.CopyBudget) { $State.CopyBudget = $now.AddMinutes([double]$script:Run.copies.budget_min) }
    $end = $State.CopyBudget
    if ($null -ne $State.D -and $State.D -lt $end) { $end = $State.D }
    if ($now.AddSeconds($every) -gt $end) { Stop-RunStep -Row '21' -Text (Get-RowText -Row '21') }
    Wait-RunSeconds -Seconds $every
  }
}

# R72 ("Ruling: U8's two reviews", Q5): whether a row 20 line's name may name a local file. It is one of run.names'
# three files, or holds its pattern (under U1.5's two folders, each part of [A-Za-z0-9._-]); no part of it is `.` or
# `..`; and it holds nothing of the address form, anywhere. R80 ("Ruling: F1, Windows names in R72"), each part, the
# text between its slashes: its text before its first dot (the whole part when it holds no dot), upper-cased by
# ToUpperInvariant (R72's pattern admits only ASCII), is none of run.names' device names, compared exactly; and it does
# not end in a dot. R80's twin rule, over all of row 20's lines at once, is Test-RsNameSet's.
function Test-RsName {
  param([Parameter(Mandatory = $true)][AllowEmptyString()][string]$Name)
  $n = $script:Run.names
  $ok = (@($n.fixed) -ccontains $Name) -or ($Name -cmatch [string]$n.pattern)
  if ($ok) {
    foreach ($p in $Name.Split('/')) {
      if (@($n.parts) -ccontains $p) { $ok = $false }
      if (@($n.devices) -ccontains $p.Split('.')[0].ToUpperInvariant()) { $ok = $false }
      if ($p.EndsWith('.', [System.StringComparison]::Ordinal)) { $ok = $false }
    }
  }
  if ($ok -and $Name -cmatch [string]$n.ipv4) { $ok = $false }
  return $ok
}

# R80's twin rule, with each name's own check (Test-RsName: R72 and R80's part rules), over all of row 20's names at
# once, before any line is named or copied: two lines are both refused when, for some k, their first k parts (joined
# by their slashes) are equal ignoring case but not as written, a twin at a folder included (Windows folders are
# case-blind too), or when the two whole names are the same as written. It runs over every line, whatever R72 says of
# it, the three fixed names included. Upper-cased by ToUpperInvariant and compared exactly (Ordinal keys), never
# through a PowerShell hashtable or cmdlet, which are case-blind. One bool per name, in order: true when it may be
# copied.
function Test-RsNameSet {
  param([Parameter(Mandatory = $true)][AllowEmptyCollection()][string[]]$Names)
  $ok = [bool[]]::new($Names.Count)
  $byKey = [System.Collections.Generic.Dictionary[string, System.Collections.Generic.List[int]]]::new([System.StringComparer]::Ordinal)
  $form = [System.Collections.Generic.Dictionary[string, string]]::new([System.StringComparer]::Ordinal)
  $twin = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::Ordinal)
  $seen = [System.Collections.Generic.Dictionary[string, int]]::new([System.StringComparer]::Ordinal)
  for ($i = 0; $i -lt $Names.Count; $i++) {
    $ok[$i] = Test-RsName -Name $Names[$i]
    $parts = $Names[$i].Split('/')
    for ($k = 1; $k -le $parts.Count; $k++) {
      $p = [string]::Join('/', $parts, 0, $k)
      $u = $p.ToUpperInvariant()
      if (-not $byKey.ContainsKey($u)) { $byKey[$u] = [System.Collections.Generic.List[int]]::new(); $form[$u] = $p }
      elseif (-not ($form[$u] -ceq $p)) { $null = $twin.Add($u) }
      $byKey[$u].Add($i)
    }
    if ($seen.ContainsKey($Names[$i])) { $seen[$Names[$i]] = $seen[$Names[$i]] + 1 } else { $seen[$Names[$i]] = 1 }
  }
  foreach ($u in $twin) { foreach ($i in $byKey[$u]) { $ok[$i] = $false } }
  for ($i = 0; $i -lt $Names.Count; $i++) { if ($seen[$Names[$i]] -gt 1) { $ok[$i] = $false } }
  return ,$ok
}

# The trial's checksum lines: row 15b's after a moved trial; when those are absent, row 14s's after a stop at rows 14
# to 15b, whether or not they hold a tarball line (R40's last clause, "Ruling: hand-back 3 set 1's two readings").
function Get-TrialSums {
  param([Parameter(Mandatory = $true)][object]$State)
  if (@($State.TrialSums).Count -gt 0) { return ,[string[]]@($State.TrialSums) }
  if ($null -ne $State.TrialKept) { return ,[string[]]@($State.TrialKept.Lines) }
  return ,[string[]]@()
}

# run row 21: N13, N26; row T1, row T2
# The copies (rows T1, T2): the tarballs into the raw folder, each checked against RS's line (r1.tar.gz against
# collect/tarball.sha256 as 19r read it; trial.tar.gz against row 15b's line, or 14s's: N13); RS's selected files
# (U1.5's results_selected) into the results folder, each that row 20 has a line for, each checked against it, after
# R72 and R80 have checked every row 20 line's name and R73 gives one scp per line (no -r), to the results folder's
# file of the same relative name, its folders made first; the
# trial's two files as TRIAL-presence.txt and TRIAL-exit.txt, from the place the trial's own checksum lines name,
# OUT/r1/probe/ or OUT/trial/ (row 15b's lines, else row 14s's); a file those lines do not name is named in the
# summary, never taken from elsewhere (R40); with no row 15b lines, row 14s's lines name them even when they hold no
# tarball line, and that missing line is named 'trial: could not be packed', no stop (R40's last clause, R21). On the
# short path: bringup.tar.gz into the raw folder and
# bringup/facts.txt into the results, each against 20m's line (R15). Every copy goes through Copy-Checked (R49).
function Invoke-Row21 {
  param([Parameter(Mandatory = $true)][object]$State)
  $res = $State.Results
  $raw = $State.Raw
  $null = [System.IO.Directory]::CreateDirectory($res)
  $null = [System.IO.Directory]::CreateDirectory($raw)
  if ($State.Short) {
    $tgz = Get-SumFor -Lines $State.BringupSums -Path 'bringup.tar.gz'
    if ($null -ne $tgz) {
      $to = [System.IO.Path]::Combine($raw, 'bringup.tar.gz')
      Copy-Checked -State $State -Remote 'npt-rs:/var/lib/npt/results/bringup.tar.gz' -Local $to -Checks @(New-CopyCheck -Path $to -Want $tgz)
    }
    $facts = Get-SumFor -Lines $State.BringupSums -Path 'r1/bringup/facts.txt'
    if ($null -ne $facts) {
      $null = [System.IO.Directory]::CreateDirectory([System.IO.Path]::Combine($res, 'bringup'))
      $to = [System.IO.Path]::Combine($res, 'bringup', 'facts.txt')
      Copy-Checked -State $State -Remote 'npt-rs:/var/lib/npt/results/r1/bringup/facts.txt' -Local $to -Checks @(New-CopyCheck -Path $to -Want $facts)
    } else { $State.Named.Add('missing on RS: bringup/facts.txt') }
  } else {
    # R72 and R80: every row 20 line's name is checked before any local path is built, all lines at once first (R80's
    # twin rule refuses both lines of a pair). A refused line is not copied, is taken out of the RS lines row 24
    # checks, and is named once in the summary by its number (its place among row 20's lines, from 1), never by its
    # text; the run goes on.
    $sums = [string[]]@($State.RsSums)
    $all = [string[]]@(foreach ($l in $sums) { $l.Substring(66) })
    $okAll = Test-RsNameSet -Names $all
    $kept = [System.Collections.Generic.List[string]]::new()
    for ($i = 0; $i -lt $sums.Count; $i++) {
      if ($okAll[$i]) { $kept.Add($sums[$i]) }
      else { $State.Named.Add(([string]$script:Run.names.summary).Replace('<n>', [string]($i + 1))) }
    }
    $State.RsSums = [string[]]$kept.ToArray()
    $tb = $null
    foreach ($l in @($State.Collect)) { $m = [System.Text.RegularExpressions.Regex]::Match([string]$l, '^tarball\.sha256: ([0-9a-f]{64})  '); if ($m.Success) { $tb = $m.Groups[1].Value } }
    $to = [System.IO.Path]::Combine($raw, 'r1.tar.gz')
    Copy-Checked -State $State -Remote 'npt-rs:/var/lib/npt/results/r1.tar.gz' -Local $to -Checks @(New-CopyCheck -Path $to -Want $tb)
    foreach ($sel in @($script:Run.results.from_rs)) {
      $name = ([string]$sel).TrimEnd('/')
      $has = @(foreach ($l in $State.RsSums) { $p = $l.Substring(66); if ($p -ceq $name -or $p.StartsWith($name + '/', [System.StringComparison]::Ordinal)) { $l } })
      if ($has.Count -eq 0) { $State.Named.Add('missing on RS: ' + [string]$sel); continue }
      # R73: one scp per accepted line, from npt-rs:/var/lib/npt/results/r1/<name> to the results folder's file of the
      # same relative name, its folders made first, each copy checked against its line.
      foreach ($l in $has) {
        $rel = $l.Substring(66)
        $to = [System.IO.Path]::Combine($res, $rel.Replace('/', [string][System.IO.Path]::DirectorySeparatorChar))
        $null = [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($to))
        Copy-Checked -State $State -Remote ('npt-rs:/var/lib/npt/results/r1/' + $rel) -Local $to -Checks @(New-CopyCheck -Path $to -Want $l.Substring(0, 64))
      }
    }
  }
  $trial = Get-TrialSums -State $State
  $ttgz = Get-SumFor -Lines $trial -Path 'trial.tar.gz'
  if ($null -ne $ttgz) {
    $to = [System.IO.Path]::Combine($raw, 'trial.tar.gz')
    Copy-Checked -State $State -Remote 'npt-rs:/var/lib/npt/results/trial.tar.gz' -Local $to -Checks @(New-CopyCheck -Path $to -Want $ttgz)
  } elseif ($null -ne $State.TrialKept) { $State.Named.Add('trial: could not be packed') }
  foreach ($f in 'presence.txt', 'exit.txt') {
    $src = 'npt-rs:/var/lib/npt/results/r1/probe/' + $f
    $want = Get-SumFor -Lines $trial -Path ('r1/probe/' + $f)
    if ($null -eq $want) { $src = 'npt-rs:/var/lib/npt/results/trial/' + $f; $want = Get-SumFor -Lines $trial -Path ('trial/' + $f) }
    if ($null -eq $want) { if ($trial.Count -gt 0) { $State.Named.Add('missing on RS: the trial''s ' + $f) }; continue }
    $to = [System.IO.Path]::Combine($res, 'TRIAL-' + $f)
    Copy-Checked -State $State -Remote $src -Local $to -Checks @(New-CopyCheck -Path $to -Want $want)
  }
}

# The redaction (rows 22, 23): the frozen redact-check.mjs by node.exe's fixed full path. Exit 0 is clean and 1 a
# finding; anything else is an error no row handles.
function Invoke-RedactCheck {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][string[]]$Arguments)
  $f = @(foreach ($x in @($script:Run.frozen)) { if ([string]$x.name -ceq 'redact-check.mjs') { $x } })
  $a = [string[]](@(Get-FrozenPath -State $State -Path ([string]$f[0].path)) + $Arguments)
  $r = Invoke-Native -Program 'node' -Arguments $a
  if ($r.Status -ne 0 -and $r.Status -ne 1) { throw ('redact-check exited ' + $r.Status + '.') }
  return $r
}

# run row 22: row T3
# The redaction of s14/ (row T3), with no VM list (a VM's own address is a finding); skipped when no s14/ was copied
# (the short paths), and the summary names it. Its whole output kept as s14-redact.txt (the write helper: UTF-8, no
# byte-order mark, LF), its last line `... checked, 0 finding(s)`.
function Invoke-Row22 {
  param([Parameter(Mandatory = $true)][object]$State)
  $s14 = [System.IO.Path]::Combine($State.Results, 's14')
  if (-not [System.IO.Directory]::Exists($s14)) { $State.Named.Add('s14 redaction: skipped, no s14/ was copied'); return }
  $r = Invoke-RedactCheck -State $State -Arguments @($s14)
  $ls = @($r.Lines)
  Write-RunFile -Path ([System.IO.Path]::Combine($State.Results, 's14-redact.txt')) -Lines ([string[]]$ls)
  $last = ''
  if ($ls.Count -gt 0) { $last = [string]$ls[$ls.Count - 1] }
  if ($r.Status -ne 0 -or $last -cnotmatch '^redact-check: \d+ item\(s\) checked, 0 finding\(s\)$') { Stop-RunStep -Row '22' -Text (Get-RowText -Row '22') }
  $State.Named.Add('s14 redaction: ' + $last)
}

# summary.txt (row 24's), written before row 23 so its redaction reads it too (the builder's reading): its three
# lines (each machine's build, bring-up's three passes, the trial's P1), every trial `report` and `P1` line as
# printed (C5), then what the rows named.
function Write-Summary {
  param([Parameter(Mandatory = $true)][object]$State)
  $lines = [System.Collections.Generic.List[string]]::new()
  $lines.Add('builds: ' + (Format-BuildLine -Name 'RS' -Line $State.RsBuild -T0 $State.T0) + '; ' + (Format-BuildLine -Name 'LG' -Line $State.LgBuild -T0 $State.T0))
  $b = @(foreach ($l in @($State.Bringup)) { if ([string]$l -cmatch '^(alone\.txt|dist\.txt): ' -or [string]$l -ceq 'r1/bringup/c5.txt present') { [string]$l } })
  if ($b.Count -eq 0) { $b = @('not read') }
  $lines.Add('bring-up: ' + ($b -join '; '))
  $p1 = [System.Collections.Generic.List[string]]::new()
  foreach ($l in @($State.TrialLines)) { $p1.Add([string]$l) }
  $rp1 = 'not read'
  foreach ($l in $p1) { if ($l.StartsWith('report P1 ', [System.StringComparison]::Ordinal) -and $rp1 -ceq 'not read') { $rp1 = $l } }
  $lines.Add('trial P1: ' + $rp1)
  foreach ($l in $p1) { $lines.Add('trial: ' + $l) }
  foreach ($n in $State.Named) { $lines.Add($n) }
  Write-RunFile -Path ([System.IO.Path]::Combine($State.Results, 'summary.txt')) -Lines $lines.ToArray()
}

# One machine's build for the summary: minutes from RS's boot to its build log's `build done` line (rows 4, 9).
function Format-BuildLine {
  param([Parameter(Mandatory = $true)][string]$Name, [AllowNull()][object]$Line, [Parameter(Mandatory = $true)][datetime]$T0)
  $m = [System.Text.RegularExpressions.Regex]::Match([string]$Line, '^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ) .*build done$')
  if (-not $m.Success) { return $Name + ' build: no build done line read' }
  $styles = [System.Globalization.DateTimeStyles]::AdjustToUniversal -bor [System.Globalization.DateTimeStyles]::AssumeUniversal
  $t = [System.DateTime]::ParseExact($m.Groups[1].Value, "yyyy-MM-dd'T'HH:mm:ss'Z'", [System.Globalization.CultureInfo]::InvariantCulture, $styles)
  return $Name + ' build done ' + [string][int][System.Math]::Round(($t - $T0).TotalMinutes) + ' min after RS''s boot'
}

# run row 23: row T4
# row G10: rows 22 and 23 keep any address out of what he sends; no address is asked of him
# The redaction of the whole results folder (row T4), with vms.txt as the run's VM list: exit 0 passes.
function Invoke-Row23 {
  param([Parameter(Mandatory = $true)][object]$State)
  Write-Summary -State $State
  $r = Invoke-RedactCheck -State $State -Arguments @('--vms', (Get-VmsPath), $State.Results)
  if ($r.Status -ne 0) { Stop-RunStep -Row '23' -Text (Get-RowText -Row '23') }
}

# Every file under a folder, as forward-slash paths relative to it, ordinal order.
function Get-RelativeFiles {
  param([Parameter(Mandatory = $true)][string]$Root)
  $all = [string[]]@(foreach ($f in [System.IO.Directory]::GetFiles($Root, '*', [System.IO.SearchOption]::AllDirectories)) { $f.Substring($Root.Length + 1).Replace([string][System.IO.Path]::DirectorySeparatorChar, '/') })
  [System.Array]::Sort($all, [System.StringComparer]::Ordinal)
  return $all
}

# run row 24: N26; row T9, row T13
# SHA256SUMS, the archive and the summary (Q5 (b), row T9; R4): RAW-SHA256SUMS holds the raw tarballs' lines with
# raw/ paths; SHA256SUMS lists exactly the files he drops (every file of the results folder, RAW-SHA256SUMS
# included), in sha256sum's own form, each RS file's line equal to RS's; then the archive, its entry names written
# here with forward slashes and no absolute path (Windows PowerShell 5.1's inbox Compress-Archive writes backslashes:
# Microsoft.PowerShell.Archive's PR #62, fixed only in its 1.2.3.0), and its SHA-256 printed. The archive's name is
# run's unless preflight's PF14 names its SAMPLE (U5). R55: RS-LINES first, after row 23's redaction: RS's printed
# lines for trial.tar.gz (row 15b's, or row 14s's) and bringup.tar.gz (row 20m's), as printed, one per line, each of
# the exact form run.results.rs_lines names, checked before it is written (a line of another form is row 24's stop);
# SHA256SUMS lists it, and the container compares the raw tarballs' lines with it.
function Invoke-Row24 {
  param([Parameter(Mandatory = $true)][object]$State, [string]$ArchiveName = 'npt-r1-results.zip')
  $text = Get-RowText -Row '24'
  $res = $State.Results
  try {
    $rl = $script:Run.results.rs_lines
    $rsLines = [System.Collections.Generic.List[string]]::new()
    $trialSums = Get-TrialSums -State $State
    # R66: on the early path RS-LINES and RAW-SHA256SUMS are written empty, whatever an earlier start left in raw\.
    if (-not $State.Early) {
      foreach ($src in @(@{ Name = [string]@($rl.names)[0]; Lines = $trialSums }, @{ Name = [string]@($rl.names)[1]; Lines = $State.BringupSums })) {
        $hit = @(foreach ($l in @($src.Lines)) { if (([string]$l).Length -gt 66 -and ([string]$l).Substring(66) -ceq $src.Name) { [string]$l } })
        if ($hit.Count -gt 0) { $rsLines.Add($hit[0]) }
      }
    }
    foreach ($l in $rsLines) { if ($l -cnotmatch [string]$rl.form) { throw 'An RS line for RS-LINES is not of its form.' } }
    Write-RunFile -Path ([System.IO.Path]::Combine($res, [string]$rl.file)) -Lines $rsLines.ToArray()
    $raw = @()
    if (-not $State.Early) { $raw = @(foreach ($n in @(Get-RelativeFiles -Root $State.Raw)) { (Get-FileSha256 -Path ([System.IO.Path]::Combine($State.Raw, $n))) + '  raw/' + $n }) }
    Write-RunFile -Path ([System.IO.Path]::Combine($res, 'RAW-SHA256SUMS')) -Lines ([string[]]$raw)
    $sums = [System.Collections.Generic.List[string]]::new()
    foreach ($n in @(Get-RelativeFiles -Root $res)) {
      if ($n -ceq 'SHA256SUMS') { continue }
      $sums.Add((Get-FileSha256 -Path ([System.IO.Path]::Combine($res, $n.Replace('/', [string][System.IO.Path]::DirectorySeparatorChar)))) + '  ' + $n)
    }
    foreach ($l in @($State.RsSums)) { if ($sums -cnotcontains $l) { throw ('SHA256SUMS would not hold RS''s line for ' + $l.Substring(66) + '.') } }
    Write-RunFile -Path ([System.IO.Path]::Combine($res, 'SHA256SUMS')) -Lines $sums.ToArray()
    $zip = [System.IO.Path]::Combine($State.PairDir, $ArchiveName)
    Write-ResultsArchive -Root $res -Path $zip
    $State.Archive = $zip
    $State.ArchiveSum = Get-FileSha256 -Path $zip
  } catch {
    if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-stop')) { throw }
    Stop-RunStep -Row '24' -Text $text
  }
  Write-RunLine ('Your results file: ' + $State.Archive + ' (SHA-256 ' + $State.ArchiveSum + ').')
}

# The results archive: one entry per file of the results folder, each named by its path relative to the folder with
# forward slashes (the zip format's separator), written through System.IO.Compression's ZipArchive.
function Write-ResultsArchive {
  param([Parameter(Mandatory = $true)][string]$Root, [Parameter(Mandatory = $true)][string]$Path)
  Microsoft.PowerShell.Utility\Add-Type -AssemblyName System.IO.Compression
  $fs = [System.IO.FileStream]::new($Path, [System.IO.FileMode]::Create, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
  try {
    $zip = [System.IO.Compression.ZipArchive]::new($fs, [System.IO.Compression.ZipArchiveMode]::Create, $false)
    try {
      foreach ($n in @(Get-RelativeFiles -Root $Root)) {
        $bytes = [System.IO.File]::ReadAllBytes([System.IO.Path]::Combine($Root, $n.Replace('/', [string][System.IO.Path]::DirectorySeparatorChar)))
        $e = $zip.CreateEntry($n, [System.IO.Compression.CompressionLevel]::Optimal)
        $w = $e.Open()
        try { $w.Write($bytes, 0, $bytes.Length) } finally { $w.Dispose() }
      }
    } finally { $zip.Dispose() }
  } finally { $fs.Dispose() }
}

# run row 25
# The end: `done run 25` in the pair's journal first, so the record shows the run finished (R42); the run's known-hosts
# file deleted (T10, R43); the key's two files left for him (T11, his); Done printed. Its "before the return time"
# limit gets no check (R42).
function Invoke-Row25 {
  param([Parameter(Mandatory = $true)][object]$State)
  Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'done' -Key 'run 25'
  Remove-RunKnownHosts -State $State
  Write-RunLine (Get-RowText -Row '25')
}

# R43: the run's known_hosts file, deleted at every end of a start that has written it (row 25, and Complete-RunStop
# after the journal line); every start writes it again from nothing at row 2, so a restart loses nothing.
function Remove-RunKnownHosts {
  param([Parameter(Mandatory = $true)][object]$State)
  if ($State.KnownHostsWritten -and [System.IO.File]::Exists($State.Paths.KnownHosts)) { [System.IO.File]::Delete($State.Paths.KnownHosts) }
}

# The short path (M1, M2, every stop from row 12's send to row 16's call, and x16-limit, x18-limit, x19 and x19a):
# rows 20m, 21, 22 (skipped: no s14/), 23 and 24 on what RS holds, each row's id the last step while it runs (R15,
# R16, R22, R41).
function Invoke-ShortPath {
  param([Parameter(Mandatory = $true)][object]$State)
  $State.Short = $true
  foreach ($id in '20m', '21', '22', '23', '24') {
    $State.Row = $id
    if ($id -ceq '20m') { Invoke-Row20m -State $State }
    elseif ($id -ceq '21') { Invoke-Row21 -State $State }
    elseif ($id -ceq '22') { Invoke-Row22 -State $State }
    elseif ($id -ceq '23') { Invoke-Row23 -State $State }
    else { Invoke-Row24 -State $State }
    $State.Done.Add($id)
  }
}


# Rows 0 to 19 in order; each row's id is the run's last step while it runs. Row 14's `moved` (a resume) has rows 14
# and 15 done; row 16's `cut` and row 18's texts that say "the rest is collected" go on at 19a.
function Invoke-RunSteps {
  param([Parameter(Mandatory = $true)][object]$State)
  $skipLg = $false
  foreach ($id in '0', '1', '1a', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13') {
    $State.Row = $id
    # R75: when the pair's journal holds `sent run 16 #2` (an earlier start of this pair started the server chain),
    # rows 8, 9, 10, 11 and 13 are skipped, with one line printed at row 8's place; E and the return time are then
    # not printed again. Nothing after row 16's send needs LG, or E (row 16a's gate sends in context A only).
    if (@($script:Run.lg_skip.rows) -ccontains $id) {
      if ($id -ceq '8') {
        $ls = $script:Run.lg_skip
        $skipLg = @(foreach ($e in @(Get-PairJournal -State $State)) { if ($e.Kind -ceq [string]$ls.kind -and $e.Key -ceq [string]$ls.key) { $e } }).Count -gt 0
        if ($skipLg) { Write-RunLine ([string]$ls.line) }
      }
      if ($skipLg) { continue }
    }
    if ($id -ceq '0') { Invoke-Row0 -State $State }
    elseif ($id -ceq '1') { Invoke-Row1 -State $State }
    elseif ($id -ceq '1a') { Invoke-Row1a -State $State }
    elseif ($id -ceq '2') { Invoke-Row2 -State $State }
    elseif ($id -ceq '3') { Invoke-Row3 -State $State }
    elseif ($id -ceq '4') { Invoke-Row4 -State $State }
    elseif ($id -ceq '5') { Invoke-Row5 -State $State }
    elseif ($id -ceq '6') { Invoke-Row6 -State $State }
    elseif ($id -ceq '7') { Invoke-Row7 -State $State }
    elseif ($id -ceq '8') { Invoke-Row8 -State $State }
    elseif ($id -ceq '9') { Invoke-Row9 -State $State }
    elseif ($id -ceq '10') { Invoke-Row10 -State $State }
    elseif ($id -ceq '11') { Invoke-Row11 -State $State }
    elseif ($id -ceq '12') { Invoke-Row12 -State $State }
    else { Invoke-Row13 -State $State }
    $State.Done.Add($id)
  }
  $State.Row = '14'
  $trial = Invoke-Row14 -State $State
  $State.Done.Add('14')
  if ($trial -ceq 'ended') {
    $State.Row = '15'
    Invoke-Row15 -State $State
  }
  $State.Done.Add('15')
  $State.Row = '15b'
  Invoke-Row15b -State $State
  $State.Done.Add('15b')
  $State.Row = '16'
  $server = Invoke-Row16 -State $State
  if ($server -ceq 'ended') {
    $State.Done.Add('16')
    $State.Row = '18'
    $bites = Invoke-Row18 -State $State
    if ($bites -ceq 'ended') { $State.Done.Add('18') }
  }
  $State.Row = '19a'
  Invoke-Row19a -State $State
  $State.Done.Add('19a')
  $State.Row = '19'
  Invoke-Row19 -State $State
  $State.Done.Add('19')
  foreach ($id in '20', '21', '22', '23', '24', '25') {
    $State.Row = $id
    if ($id -ceq '20') { Invoke-Row20 -State $State }
    elseif ($id -ceq '21') { Invoke-Row21 -State $State }
    elseif ($id -ceq '22') { Invoke-Row22 -State $State }
    elseif ($id -ceq '23') { Invoke-Row23 -State $State }
    elseif ($id -ceq '24') { Invoke-Row24 -State $State }
    else { Invoke-Row25 -State $State }
    $State.Done.Add($id)
  }
}

# R66 ("Ruling: U8's two reviews", Q2): the early path. A stop at row 4, 6, 7 or 9 (run.early's rows) ends as every
# row's stop begins: the pair's journal's stop line first, then the run's known_hosts deleted (R43), then its own text.
# Then rows 23 and 24 run on the pair's results folder as it stands, with no RS call (rows 20m to 22 do not run):
# summary.txt, the redaction with vms.txt, RS-LINES and RAW-SHA256SUMS written empty, SHA256SUMS and the archive, and
# row 24's 'Your results file:' line. If row 23 or 24 stops, or an error no row handles comes, its own end follows
# instead (Complete-RunStop). The run's last step stays the stopping row.
function Complete-EarlyStop {
  param([Parameter(Mandatory = $true)][object]$State, [Parameter(Mandatory = $true)][object]$Record)
  $row = [string]$Record.Exception.Data['npt-stop']
  $State.Row = $row
  if ($null -ne $State.Journal) { try { Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'stop' -Key ('run ' + $row) -Detail 'row stop' } catch { $null = $_ } }
  try { Remove-RunKnownHosts -State $State } catch { $null = $_ }
  Write-RunLine ([string]$Record.Exception.Message)
  $State.Early = $true
  try {
    $null = [System.IO.Directory]::CreateDirectory($State.Results)
    foreach ($id in '23', '24') {
      $State.Row = $id
      if ($id -ceq '23') { Invoke-Row23 -State $State } else { Invoke-Row24 -State $State }
      $State.Done.Add($id)
    }
  } catch {
    return (Complete-RunStop -State $State -Record $_)
  }
  $State.Row = $row
  return 1
}

# row G15: any step that cannot run stops, by its row's text or as x-unexpected
# The end of a start that did not pass: the journal's last line first, then the run's known_hosts deleted (R43), then
# the screen; no machine is contacted from here on. A row's own stop prints its text; anything else is x-unexpected
# ("Ruling: x-unexpected"): its text, the last step, and the error's first line on his console only. A journal that
# cannot be written still lets it print.
function Complete-RunStop {
  param([AllowNull()][object]$State, [Parameter(Mandatory = $true)][object]$Record)
  $row = 'none'
  if ($null -ne $State) { $row = [string]$State.Row }
  $ex = $Record.Exception
  $isStop = $null -ne $ex -and $ex.Data.Contains('npt-stop')
  $detail = 'x-unexpected'
  if ($isStop) { $detail = 'row stop' }
  if ($null -ne $State) {
    if ($null -ne $State.Journal) { try { Add-JournalLine -Path $State.Journal -StartId $State.StartId -Kind 'stop' -Key ('run ' + $row) -Detail $detail } catch { $null = $_ } }
    # R43: the run's known_hosts goes at every end of a start that has written it, after the journal line; a delete
    # that fails never keeps the stop's text off the screen.
    try { Remove-RunKnownHosts -State $State } catch { $null = $_ }
  }
  if ($isStop) {
    Write-RunLine ([string]$ex.Message)
    return 1
  }
  Write-RunLine ([string]$script:Run.script_texts.'x-unexpected'.text)
  Write-RunLine ('Last step: ' + $row)
  $msg = ''
  if ($null -ne $ex) { $msg = [string]$ex.Message }
  Write-ConsoleOnly (($msg -split "`r?`n")[0])
  return 2
}

# ---- preflight (U5): PF1 to PF15, on a day before the run, with no machine -----------------------------------------
# PF1 to PF13, PF15, PF14 in order (U1.3's table, every ruling applied, R83's PF15 just before PF14; PF0 is his README
# step). No machine of the run is contacted: PF13's one DoH read and PF15's two connections to github.com port 22 (the
# key read and the strict host-key check, R83) are the only calls that leave the laptop. PF2 to PF7 and PF11 call the
# same functions as row 0, PF13 calls row 1's, and PF15 row 2's key read and Write-SshConfig.
# R54: PF1, PF2, PF3, PF4 and PF7 stop preflight at once with their text; every other step runs and
# each failure prints its text; a step whose input an earlier failure took away prints 'Not run' and counts as a
# failure; the last line is one of R54's two. R51: preflight writes only under .gate\npt-replay\<start id>\ and N14's
# lock. R52: an error no step handles prints x-preflight-unexpected and the last step, the error's first line on his
# console only; x-unexpected never prints here. Texts are preflight.embed's ($PreflightJson, parsed here only).

# A line of preflight's own on his screen (and in memory, for the tests); never into a file.
function Write-PreflightLine {
  param([AllowEmptyString()][string]$Line)
  $script:PreflightPrinted.Add($Line)
  Microsoft.PowerShell.Utility\Write-Host $Line
}

# A step's printed text from preflight.embed, its placeholders filled.
function Get-PreflightText {
  param([Parameter(Mandatory = $true)][string]$Step, [hashtable]$Fill = @{})
  $s = Get-JsonProperty -Object $script:Pre.steps -Name $Step
  if ($null -eq $s) { throw ('preflight.embed holds no text for ' + $Step + '.') }
  $text = [string]$s.text
  foreach ($k in $Fill.Keys) { $text = $text.Replace([string]$k, [string]$Fill[$k]) }
  if ($text -cmatch '<[^<>]+>') { throw ($Step + '''s text is left with a placeholder.') }
  return $text
}

# PF1's host, read by one function (the walks' tests stand in for it under 7.7).
function Get-PreflightHost {
  return [pscustomobject]@{ Edition = [string]$PSVersionTable.PSEdition; Major = [int]$PSVersionTable.PSVersion.Major; Minor = [int]$PSVersionTable.PSVersion.Minor }
}

# R51's folder for this start, .gate\npt-replay\<start id>, from the script's own path (the clone two folders above
# its folder, as Get-RunPaths finds it), before any step has read the clone.
function Get-PreflightFolder {
  param([Parameter(Mandatory = $true)][string]$ScriptPath, [Parameter(Mandatory = $true)][string]$StartId)
  $scriptDir = [System.IO.Path]::GetDirectoryName([System.IO.Path]::GetFullPath($ScriptPath))
  $clone = $null
  if (-not [string]::IsNullOrEmpty($scriptDir)) { $clone = [System.IO.Path]::GetDirectoryName([System.IO.Path]::GetDirectoryName($scriptDir)) }
  if ([string]::IsNullOrEmpty($clone)) { throw 'The script is not two folders inside a clone.' }
  return [System.IO.Path]::Combine($clone, '.gate', [string]$script:Pre.folder, $StartId)
}

# Preflight's state for one start: its id, its folder, the step it is in, each step's verdict and the failures.
function New-PreflightState {
  $now = Get-RunClock
  $id = New-StartId -Now $now -ProcessId $PID
  $folder = Get-PreflightFolder -ScriptPath $script:ScriptPath -StartId $id
  return [pscustomobject]@{
    StartId = $id
    Step = 'none'
    Paths = $null
    Folder = $folder
    Opened = $false
    Vms = @()
    Verdicts = [ordered]@{}
    Failures = 0
    Sample = [System.IO.Path]::Combine($folder, 'npt-r1-SAMPLE.zip')
    SampleMade = $false
    SampleSum = $null
    ReplayRow = $null
    WalkEnded = $false
    Replay = @()
    Watch = [System.Diagnostics.Stopwatch]::StartNew()
  }
}

# R51: N14's lock (the same file run takes, Lock-RunStart), then this start's own new folder; nothing else is written
# outside it. The lock's handle is kept apart from $script:RunLock, which every replayed row 0 sets. R57: a lock
# another start holds stops preflight with R57's text (preflight.embed's lock_held), its last line: Invoke-PreflightMode
# prints it, never R54's closing line, which would tell him to type the failures in. A folder already there stays an
# error no step handles (no ruling gives it a text).
function Open-PreflightFolder {
  param([Parameter(Mandatory = $true)][object]$Pf)
  if ($Pf.Opened) { return }
  if ($null -eq $Pf.Paths) { $Pf.Paths = Get-RunPaths -ScriptPath $script:ScriptPath }
  if (-not (Lock-RunStart -Path $Pf.Paths.Lock)) {
    $e = [System.InvalidOperationException]::new([string]$script:Pre.lock_held.text)
    $e.Data['npt-lock-held'] = $true
    throw $e
  }
  $script:PreflightLock = $script:RunLock
  $script:RunLock = $null
  if ([System.IO.Directory]::Exists($Pf.Folder)) { throw 'This start''s preflight folder is there already.' }
  $null = [System.IO.Directory]::CreateDirectory($Pf.Folder)
  $Pf.Opened = $true
}

# PF1: N3
# PF1, the host: Windows PowerShell 5.1, Desktop (the script's first check refuses any other host in every mode; this
# is its verdict line).
function Invoke-PreflightPF1 {
  $h = Get-PreflightHost
  if ($h.Edition -cne 'Desktop' -or $h.Major -ne 5 -or $h.Minor -ne 1) { return (Get-PreflightText -Step 'PF1') }
}

# PF2, not elevated: row 0's whoami check (Test-RunElevated). A whoami that cannot be read is an error PF2 does not
# handle (its text says the window is elevated, which is not known then).
function Invoke-PreflightPF2 {
  $el = Test-RunElevated
  if ($null -eq $el) { throw 'whoami could not read this window''s groups.' }
  if ($el) { return (Get-PreflightText -Step 'PF2') }
}

# PF3, the frozen files: row 0's SHA-256 of each frozen file in .gate\npt-run against the script's value (A4, A7).
# R56 first: the clone's full path, plus 1, plus L, plus 40, at most 259 characters (Windows' 260 with its end, on
# .NET Framework without long paths). L is the longest path below the clone the script writes or reads, computed
# from the data at build time (preflight.embed's pf3_length, which holds the clone's most, m); a longer clone path
# fails at once with R56's text, which names the two lengths only. The run day's folder is below the same clone.
function Invoke-PreflightPF3 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $Pf.Paths = Get-RunPaths -ScriptPath $script:ScriptPath
  $b = $script:Pre.pf3_length
  $n = ([string]$Pf.Paths.Clone).Length
  if ($n + [int]$b.sep + [int]$b.below + [int]$b.rs_names -gt [int]$b.limit) {
    return ([string]$b.text).Replace('<n>', [string]$n).Replace('<m>', [string]$b.max_clone)
  }
  foreach ($f in @($script:Run.frozen)) {
    $h = Get-FileSha256 -Path (Get-FrozenPath -State $Pf -Path ([string]$f.path))
    if ([string]$h -cne [string]$f.sha256) { Get-PreflightText -Step 'PF3' -Fill @{ '<file>' = [string]$f.name } }
  }
}

# PF4: N1
# PF4, the trusted programs: row 0's signature check (Get-ProgramSignature, Test-ProgramSigner) on every program of
# N1's list (R38's two included), each by its fixed full path; each one that fails is named.
function Invoke-PreflightPF4 {
  foreach ($name in @($script:Run.signed)) {
    $key = ([string]$name).ToLowerInvariant().Replace('.exe', '')
    if (-not $script:Programs.Contains($key)) { throw ('No full path for ' + $name + '.') }
    if (-not (Test-ProgramSigner -Name ([string]$name) -Signature (Get-ProgramSignature -Path $script:Programs[$key]))) { Get-PreflightText -Step 'PF4' -Fill @{ '<program>' = [string]$name } }
  }
}

# PF5, vms.txt: row 0's read (Read-Vms): exactly two plain IPv4s (N28's pattern and refusals).
function Invoke-PreflightPF5 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $vms = @(Read-Vms)
  if ($vms.Count -ne 2) { return (Get-PreflightText -Step 'PF5') }
  $Pf.Vms = $vms
}

# PF6, the laptop's firewall: row 0's findings (Get-FirewallFindings), each named.
function Invoke-PreflightPF6 {
  foreach ($x in @(Get-FirewallFindings)) { Get-PreflightText -Step 'PF6' -Fill @{ '<rule>' = [string]$x } }
}

# PF7: N9
# PF7, the explicit environment: the child environment the script built before its first native call (N9), its PATH
# printed, checked as row 0 checks it (Test-RunEnvironment).
function Invoke-PreflightPF7 {
  Write-PreflightLine ('PATH=' + $env:PATH)
  if (-not (Test-RunEnvironment)) { return (Get-PreflightText -Step 'PF7') }
}

# PF8: N19
# PF8, 5.1's stderr behaviour, under $ErrorActionPreference = 'Stop' (the script's own, set first): ssh -V through the
# one wrapper (no terminating error, exit 0, its version on his console), then R53's failing call through the same
# wrapper: ssh -F with this start's empty file and an option ssh refuses, which must come back as status 255 with no
# terminating error and ssh's message not among the returned lines. Any other end prints PF8's text.
function Invoke-PreflightPF8 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $text = Get-PreflightText -Step 'PF8'
  $empty = [System.IO.Path]::Combine($Pf.Folder, [string]$script:Pre.pf8.file)
  Write-RunFile -Path $empty -Lines @()
  try {
    $v = Invoke-Native -Program 'ssh' -Arguments @('-V')
    $g = Invoke-Native -Program 'ssh' -Arguments ([string[]](@('-F', $empty) + @($script:Pre.pf8.args)))
  } catch {
    return $text
  }
  if ($v.Status -ne 0 -or $g.Status -ne [int]$script:Pre.pf8.status) { return $text }
  foreach ($l in @($g.Lines)) { if ([string]$l -match 'nosuchoption') { return $text } }
}

# PF9: N20, N30
# PF9, the argument passing: every fixed remote command (the embedded RS and LG commands, each value put in by its
# pattern from preflight.embed's samples) handed to node's argv echo the way Invoke-Remote hands it to ssh.exe, as one
# argument after the others; node must receive the text unchanged, as one argument. A command holding a double quote
# or a backslash fails too (N30). Then R93's (e), row 10 #2's stdin: one sample key line goes to node's stdin the way
# row 10 sends RS's to loadkey; node writes back the bytes it got in hex: exactly the line's own and one CR LF or LF (a
# byte-order mark in front, which a console in code page 65001 may add, fails here and not on LG).
function Invoke-PreflightPF9 {
  $values = @{}
  foreach ($p in $script:Pre.pf9.values.PSObject.Properties) { $values[$p.Name] = [string]$p.Value }
  foreach ($k in @($script:Commands.Keys)) {
    $cmd = Format-RemoteCommand -Key ([string]$k) -Values $values
    $bad = $cmd.Contains('"') -or $cmd.Contains('\')
    if (-not $bad) {
      $r = Invoke-Native -Program 'node' -Arguments ([string[]](@($script:Pre.pf9.args) + @($cmd)))
      $got = $null
      if ($r.Status -eq 0) { try { $got = @(Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject (@($r.Lines) -join "`n")) } catch { $got = $null } }
      $bad = $null -eq $got -or $got.Count -ne 1 -or [string]$got[0] -cne $cmd
    }
    if ($bad) { Get-PreflightText -Step 'PF9' -Fill @{ '<command>' = [string]$k } }
  }
  $key = 'ssh-ed25519 ' + ([string]$script:Pre.pf15.line).Split(' ')[-1]
  $hex = [System.BitConverter]::ToString([System.Text.Encoding]::ASCII.GetBytes($key)).Replace('-', '').ToLowerInvariant()
  $r = Invoke-Native -Program 'node' -Arguments ([string[]]@($script:Pre.pf9.stdin_args)) -InputText $key
  $got = @($r.Lines) -join ''
  if ($r.Status -ne 0 -or ($got -cne ($hex + '0a') -and $got -cne ($hex + '0d0a'))) { Get-PreflightText -Step 'PF9' -Fill @{ '<command>' = [string]$script:Pre.pf9.stdin_name } }
}

# PF10: N11, N18
# PF10, the SSH settings: row 2's own config writer (Write-SshConfig) writes a config into this start's folder (R51:
# its -F names that folder's config), with the samples' addresses and a sample key path, and `ssh -G` resolves npt-rs
# and npt-lg from it. Each key PF10's cell names must come back once with its value, the two known-hosts keys naming
# this config's own known_hosts (quotes and slashes aside, in any case), and npt-lg's proxyjump npt-rs. -G prints the
# resolved options only: which ssh binary the jump starts, and whether -F reaches it, stay unverified until row 8.
function Invoke-PreflightPF10 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $paths = [pscustomobject]@{ SshConfig = [System.IO.Path]::Combine($Pf.Folder, 'ssh_config'); KnownHosts = [System.IO.Path]::Combine($Pf.Folder, 'known_hosts'); Key = [System.IO.Path]::Combine($Pf.Folder, 'sample_key') }
  $st = [pscustomobject]@{ Paths = $paths; RS = [string]$script:Pre.pf9.values.'<RS>'; LG = [string]$script:Pre.pf9.values.'<LG>' }
  Write-SshConfig -State $st
  $norm = { param($p) ([string]$p).Trim().Trim('"').Replace('\', '/').ToLowerInvariant() }
  $kh = $norm.InvokeReturnAsIs($paths.KnownHosts)
  foreach ($h in 'npt-rs', 'npt-lg') {
    $r = Invoke-Native -Program 'ssh' -Arguments @('-F', $paths.SshConfig, '-G', $h)
    if ($r.Status -ne 0) { Get-PreflightText -Step 'PF10' -Fill @{ '<key>' = ($h + ', ssh -G exited ' + $r.Status) }; continue }
    $got = @{}
    foreach ($l in @($r.Lines)) {
      $m = [System.Text.RegularExpressions.Regex]::Match([string]$l, '^(\S+) (.*)$')
      if (-not $m.Success) { continue }
      $k = $m.Groups[1].Value.ToLowerInvariant()
      if (-not $got.ContainsKey($k)) { $got[$k] = [System.Collections.Generic.List[string]]::new() }
      $got[$k].Add($m.Groups[2].Value.Trim())
    }
    $want = @(@($script:Pre.pf10.both) | Microsoft.PowerShell.Core\ForEach-Object { $_ })
    if ($h -ceq 'npt-lg') { $want += @(@($script:Pre.pf10.lg) | Microsoft.PowerShell.Core\ForEach-Object { $_ }) }
    foreach ($w in $want) {
      $k = [string]$w.key
      $vs = @()
      if ($got.ContainsKey($k)) { $vs = @($got[$k]) }
      $ok = $vs.Count -eq 1 -and (@($w.values | Microsoft.PowerShell.Core\ForEach-Object { ([string]$_).ToLowerInvariant() }) -ccontains ([string]$vs[0]).ToLowerInvariant())
      if (-not $ok) { Get-PreflightText -Step 'PF10' -Fill @{ '<key>' = ($h + ' ' + $k) } }
    }
    foreach ($k in @($script:Pre.pf10.files)) {
      $vs = @()
      if ($got.ContainsKey([string]$k)) { $vs = @($got[[string]$k]) }
      if ($vs.Count -ne 1 -or $norm.InvokeReturnAsIs($vs[0]) -cne $kh) { Get-PreflightText -Step 'PF10' -Fill @{ '<key>' = ($h + ' ' + [string]$k) } }
    }
  }
}

# PF11: N17
# PF11, staying awake: row 0's "system required" request (Request-StayAwake); a zero return is Windows' refusal.
function Invoke-PreflightPF11 {
  if ((Request-StayAwake) -eq 0) { return (Get-PreflightText -Step 'PF11') }
}

# ---- the replay walk (U5, PF12): run's whole table against the transcript the script carries ----------------------
# PF12: N14, N22
# The transcript is $ReplayJson (replay.embed, written by the generator from run-rows.test.mjs's own walks, never a
# live call), parsed in PF12 only. Each walk runs the real Invoke-RunMode, every row as built, in a clone of its own
# under this start's folder (R51: .gate\npt-replay\<start id>\walks\w<nn>\, its journal, run folder, SSH config and
# known_hosts inside it; the lock run takes is that clone's, so N14's lock is walked too). What it replaces, inside
# Invoke-ReplayWalks only (a function defined in a function is seen by what that function calls, and is gone when it
# returns): the one native wrapper (the transcript's replies; node stays real, on the frozen redact-check), the clock
# and the wait (the walk's own, no real wait), his typing, Windows' three checks, his vms.txt, the screen (each line
# stamped REPLAY into replay-screen.txt in this start's folder, never on his console: x-unexpected never prints in
# preflight, R52) and the journal's start line (stamped replay). run never calls any of it (N22). Each walk's end is
# checked against its declared one: its exit code, the row it ended in, its last screen line, the lines it must print
# and, where R50 names them, its raw folder's files; screens are never compared whole (rows 5 and 13 print local time).

# A declared text of the transcript, from the data the script holds (a row's by label, index or its one text, a
# read's, a script text, a miss path's, a line, or a literal line), its placeholders filled.
function Get-ReplayText {
  param([Parameter(Mandatory = $true)][object]$Ref)
  $fill = @{}
  $f = Get-JsonProperty -Object $Ref -Name 'fill'
  if ($null -ne $f) { foreach ($p in $f.PSObject.Properties) { $fill[$p.Name] = [string]$p.Value } }
  $text = $null
  $lit = Get-JsonProperty -Object $Ref -Name 'literal'
  $read = Get-JsonProperty -Object $Ref -Name 'read'
  $scr = Get-JsonProperty -Object $Ref -Name 'script'
  $path = Get-JsonProperty -Object $Ref -Name 'path'
  $line = Get-JsonProperty -Object $Ref -Name 'line'
  $row = Get-JsonProperty -Object $Ref -Name 'row'
  if ($null -ne $lit) { $text = [string]$lit }
  elseif ($null -ne $read) { $text = Get-ReadText -Id ([string]$read) }
  elseif ($null -ne $scr) { $text = [string](Get-JsonProperty -Object (Get-JsonProperty -Object $script:Run.script_texts -Name ([string]$scr)) -Name 'text') }
  elseif ($null -ne $path) { $text = [string](Get-JsonProperty -Object (Get-JsonProperty -Object $script:Run.paths -Name ([string]$path)) -Name 'text') }
  elseif ($null -ne $line) { $text = [string](Get-JsonProperty -Object $script:Run.lines -Name ([string]$line)) }
  elseif ($null -ne $row) {
    $ts = @(Get-JsonProperty -Object $script:Run.rows -Name ([string]$row))
    $index = Get-JsonProperty -Object $Ref -Name 'index'
    $label = Get-JsonProperty -Object $Ref -Name 'label'
    $pick = @()
    if ($null -ne $index) { $pick = @($ts[[int]$index]) }
    elseif ($null -ne $label) { $pick = @(foreach ($t in $ts) { if ([string]$t.label -ceq [string]$label) { $t } }) }
    else { $pick = $ts }
    if ($pick.Count -eq 1) { $text = [string]$pick[0].text }
  }
  if ([string]::IsNullOrEmpty($text)) { throw 'The transcript names a text the script does not hold.' }
  foreach ($k in $fill.Keys) { $text = $text.Replace([string]$k, [string]$fill[$k]) }
  return $text
}

# A screen line against a declared text: row 24's results line (R66: the early path's last line), declared as
# `results`, by run.early's form, its path and SHA-256 the walk's own; every other text exactly.
function Test-ReplayLine {
  param([AllowEmptyString()][string]$Line, [Parameter(Mandatory = $true)][object]$Ref)
  if ($null -ne (Get-JsonProperty -Object $Ref -Name 'results')) {
    $form = '^' + [System.Text.RegularExpressions.Regex]::Escape([string]$script:Run.early.results_line).Replace('<path>', '.+').Replace('<hex>', '[0-9a-f]{64}') + '$'
    return ($Line -cmatch $form)
  }
  return ($Line -ceq (Get-ReplayText -Ref $Ref))
}

# R60: a declared text's id, the words a fault's reason names it by (never its text): its row (with its label or
# place), read, script text, miss path or line, the results line, or 'a literal line'.
function Get-ReplayTextId {
  param([Parameter(Mandatory = $true)][object]$Ref)
  if ($null -ne (Get-JsonProperty -Object $Ref -Name 'results')) { return 'the results line' }
  foreach ($k in 'read', 'script', 'path', 'line') { $v = Get-JsonProperty -Object $Ref -Name $k; if ($null -ne $v) { return ($k + ' ' + [string]$v) } }
  $row = Get-JsonProperty -Object $Ref -Name 'row'
  if ($null -eq $row) { return 'a literal line' }
  $id = 'row ' + [string]$row
  $label = Get-JsonProperty -Object $Ref -Name 'label'
  $index = Get-JsonProperty -Object $Ref -Name 'index'
  if ($null -ne $label) { $id = $id + ' (' + [string]$label + ')' } elseif ($null -ne $index) { $id = $id + ' (text ' + ([int]$index + 1) + ')' }
  return $id
}

# A replayed file's text, written by the one write helper (its lines, each with an LF): the text must end in an LF
# (or be empty) and hold no CR, so the bytes are the text's own.
function Write-ReplayText {
  param([Parameter(Mandatory = $true)][string]$Path, [Parameter(Mandatory = $true)][AllowEmptyString()][string]$Text, [switch]$Append)
  if ($Text.Contains("`r") -or ($Text.Length -gt 0 -and -not $Text.EndsWith("`n", [System.StringComparison]::Ordinal))) { throw 'A replayed file''s text is not whole lines.' }
  $lines = @()
  if ($Text.Length -gt 0) { $lines = $Text.Substring(0, $Text.Length - 1).Split("`n") }
  $null = [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($Path))
  Write-RunFile -Path $Path -Lines ([string[]]$lines) -Append:$Append
}

# A walk of the transcript: the base world with the walk's differences, its replies as one table by key.
function Get-ReplayWorld {
  param([Parameter(Mandatory = $true)][object]$Transcript, [Parameter(Mandatory = $true)][object]$Walk)
  $w = [ordered]@{}
  foreach ($p in $Transcript.base.PSObject.Properties) { $w[$p.Name] = $p.Value }
  foreach ($p in $Walk.w.PSObject.Properties) { if ($p.Name -cne 'replies') { $w[$p.Name] = $p.Value } }
  $replies = [System.Collections.Generic.Dictionary[string, object]]::new([System.StringComparer]::Ordinal)
  foreach ($pair in @($Transcript.base.replies)) { $replies[[string]$Transcript.keys[[int]$pair[0]]] = @($pair[1]) }
  foreach ($pair in @(Get-JsonProperty -Object $Walk.w -Name 'replies')) { $replies[[string]$Transcript.keys[[int]$pair[0]]] = @($pair[1]) }
  $w['replies'] = $replies
  return [pscustomobject]$w
}

# A walk's clone under this start's folder: the frozen tree copied from .gate\npt-run (the walk may change one file),
# its vms.txt beside the clone, and the files the walk says were there before it starts (journals, a run folder's
# files, a folder where a file goes). Returns the clone's paths and the pair's key (from RS's scanned key line).
function New-ReplayClone {
  param([Parameter(Mandatory = $true)][object]$Pf, [Parameter(Mandatory = $true)][int]$Index, [Parameter(Mandatory = $true)][object]$World, [Parameter(Mandatory = $true)][object]$Pool)
  $root = [System.IO.Path]::Combine($Pf.Folder, 'walks', ('w' + $Index.ToString('00', [System.Globalization.CultureInfo]::InvariantCulture)))
  $clone = [System.IO.Path]::Combine($root, 'clone')
  $gate = [System.IO.Path]::Combine($clone, '.gate')
  $null = [System.IO.Directory]::CreateDirectory($gate)
  $edit = Get-JsonProperty -Object $World -Name 'frozenEdit'
  foreach ($f in @($script:Run.frozen)) {
    $t = Read-RunText -Path (Get-FrozenPath -State $Pf -Path ([string]$f.path))
    if ($null -eq $t) { throw ('The frozen file ' + [string]$f.name + ' is missing.') }
    if ($null -ne $edit -and [string]$edit -ceq [string]$f.name) { $t = $t + "# changed`n" }
    Write-ReplayText -Path ([System.IO.Path]::Combine($gate, 'npt-run', ([string]$f.path).Replace('\', [string][System.IO.Path]::DirectorySeparatorChar))) -Text $t
  }
  $vms = [System.IO.Path]::Combine($root, 'vms.txt')
  $v = Get-JsonProperty -Object $World -Name 'vms'
  if ($null -ne $v) { Write-ReplayText -Path $vms -Text ([string]$v) }
  # R81: the pair's key from RS's key line, the `fetch` line of the first reply to row 2's fetch call (keyed by its last
  # two arguments, as the stand-in keys every ssh call) that carries one; a walk with none is refused.
  $fa = @($script:Run.laptop.'run 2 #1'.args)
  $fetchKey = [string]$fa[$fa.Count - 2] + ' ' + [string]$fa[$fa.Count - 1]
  $keyLine = $null
  if ($World.replies.ContainsKey($fetchKey)) { foreach ($j in @($World.replies[$fetchKey])) { $fl = Get-JsonProperty -Object $Pool[[int]$j] -Name 'fetch'; if ($null -eq $keyLine -and $null -ne $fl) { $keyLine = [string]$fl } } }
  if ($null -eq $keyLine) { throw 'A replay walk carries no key line for RS: no reply to row 2''s key read has one.' }
  $pair = Get-PairKey -KeyField $keyLine.Split(' ')[2]
  $raw = [System.IO.Path]::Combine($gate, 'npt-results-raw')
  $j = Get-JsonProperty -Object $World -Name 'journals'
  if ($null -ne $j) { foreach ($p in $j.PSObject.Properties) { Write-RunFile -Path ([System.IO.Path]::Combine($gate, $p.Name)) -Lines ([string[]]@($p.Value)) } }
  $r = Get-JsonProperty -Object $World -Name 'results'
  if ($null -ne $r) { foreach ($p in $r.PSObject.Properties) { Write-ReplayText -Path ([System.IO.Path]::Combine($raw, $pair, 'results', $p.Name)) -Text ([string]$p.Value) } }
  $rf = Get-JsonProperty -Object $World -Name 'runFiles'
  if ($null -ne $rf) { foreach ($p in $rf.PSObject.Properties) { Write-ReplayText -Path ([System.IO.Path]::Combine($raw, $p.Name.Replace('/', [string][System.IO.Path]::DirectorySeparatorChar))) -Text ([string]$p.Value) } }
  if ($null -ne (Get-JsonProperty -Object $World -Name 'zipDir')) { $null = [System.IO.Directory]::CreateDirectory([System.IO.Path]::Combine($raw, $pair, 'npt-r1-results.zip')) }
  if ($null -ne (Get-JsonProperty -Object $World -Name 'journalDir')) { $null = [System.IO.Directory]::CreateDirectory([System.IO.Path]::Combine($gate, 'npt-run-journal-' + $pair + '.txt')) }
  return [pscustomobject]@{ Root = $root; Clone = $clone; Gate = $gate; Vms = $vms; Pair = $pair }
}

# The probe that shows the stand-ins have taken over (a function of the script, calling them by name): the clock, and
# the one native wrapper with the program name only its stand-in answers (the real Invoke-Native refuses a name not in
# the program table before it runs anything). Whether both are the stand-ins'.
function Get-ReplayProbe {
  param([Parameter(Mandatory = $true)][datetime]$Now)
  $native = $null
  try { $native = Invoke-Native -Program 'replay-probe' -Arguments @() } catch { $native = $null }
  $clock = Get-RunClock
  return ($clock -eq $Now -and $null -ne $native -and $native.Status -eq 0 -and @($native.Lines).Count -eq 1 -and [string]@($native.Lines)[0] -ceq 'replay')
}

# Runs every walk of the transcript, each in its clone, with the stand-ins in force; returns each walk's end and the
# faults against its declared end. One stamped line per walk goes to his screen; the walk's own lines go only to
# replay-screen.txt in this start's folder, stamped REPLAY.
function Invoke-ReplayWalks {
  param([Parameter(Mandatory = $true)][object]$Pf, [Parameter(Mandatory = $true)][object]$Transcript)
  $script:ReplayRealNative = (Microsoft.PowerShell.Management\Get-Item -LiteralPath 'function:Invoke-Native').ScriptBlock
  $script:ReplayRealJournal = (Microsoft.PowerShell.Management\Get-Item -LiteralPath 'function:Add-JournalLine').ScriptBlock
  $script:ReplayPool = @($Transcript.pool)
  $script:ReplayLog = [System.Collections.Generic.List[string]]::new()
  $script:ReplayWalk = $null
  $script:ReplayReplies = $null
  $script:ReplayQueues = $null
  $script:ReplayTyped = $null
  $script:ReplayWaits = 0
  $script:ReplayVms = $null
  $epoch = [System.DateTime]::new(1970, 1, 1, 0, 0, 0, [System.DateTimeKind]::Utc)
  $script:ReplayNow = $epoch.AddSeconds(946684800)

  # ---- the stand-ins (seen only by what this function calls) ----
  function Invoke-Native {
    param([Parameter(Mandatory = $true)][string]$Program, [Parameter(Mandatory = $true)][AllowEmptyCollection()][string[]]$Arguments, [AllowNull()][object]$InputText = $null)
    # The probe's call (Get-ReplayProbe), answered before any walk is read; the real wrapper refuses that name.
    if ($Program -ceq 'replay-probe') { return [pscustomobject]@{ Status = 0; Lines = [string[]]@('replay') } }
    $a = @($Arguments)
    $w = $script:ReplayWalk
    if ($Program -ceq 'node') {
      $ne = Get-JsonProperty -Object $w -Name 'nodeExit'
      if ($null -ne $ne) { return [pscustomobject]@{ Status = [int]$ne; Lines = [string[]]@('redact-check: bad usage') } }
      return $script:ReplayRealNative.InvokeReturnAsIs($Program, $Arguments, $InputText)
    }
    $key = $Program
    if ($Program -ceq 'ssh') { $key = [string]$a[$a.Count - 2] + ' ' + [string]$a[$a.Count - 1] }
    if ($Program -ceq 'scp') { $key = 'scp ' + @(foreach ($x in $a) { if (([string]$x).StartsWith('npt-rs:', [System.StringComparison]::Ordinal)) { [string]$x } })[0] }
    $t = Get-JsonProperty -Object $w -Name 'throwAt'
    if ($null -ne $t -and $key -ceq [string]$t) { throw 'the fake connection broke: an error no row handles' }
    if (-not $script:ReplayReplies.ContainsKey($key)) { throw ('the walk has no reply for: ' + $key) }
    $list = @($script:ReplayReplies[$key])
    $i = 0
    if ($script:ReplayQueues.ContainsKey($key)) { $i = $script:ReplayQueues[$key] }
    $script:ReplayQueues[$key] = $i + 1
    $r = $script:ReplayPool[[int]$list[[System.Math]::Min($i, $list.Count - 1)]]
    $lines = [System.Collections.Generic.List[string]]::new()
    foreach ($l in @(Get-JsonProperty -Object $r -Name 'lines')) { $lines.Add([string]$l) }
    if ($null -ne (Get-JsonProperty -Object $r -Name 'rsClock')) {
      $fast = [int64]0
      $fv = Get-JsonProperty -Object $w -Name 'fast'
      if ($null -ne $fv) { $fast = [int64]$fv }
      $lines.Add([string]([int64][System.Math]::Floor(($script:ReplayNow - [System.DateTime]::new(1970, 1, 1, 0, 0, 0, [System.DateTimeKind]::Utc)).TotalSeconds) - $fast))
    }
    $ap = Get-JsonProperty -Object $r -Name 'append'
    if ($null -ne $ap) { Write-RunFile -Path $script:Paths.KnownHosts -Lines @([string]$ap) -Append }
    # R81: a reply's `fetch` line goes into the fetch known_hosts from nothing (never appended), after Read-HostKeyLine
    # has deleted that file.
    $fe = Get-JsonProperty -Object $r -Name 'fetch'
    if ($null -ne $fe) { Write-RunFile -Path $script:Paths.FetchKnownHosts -Lines @([string]$fe) }
    $file = Get-JsonProperty -Object $r -Name 'file'
    if ($Program -ceq 'scp' -and $null -ne $file) { Write-ReplayText -Path ([string]$a[$a.Count - 1]) -Text ([string]$file) }
    return [pscustomobject]@{ Status = [int](Get-JsonProperty -Object $r -Name 'status'); Lines = $lines.ToArray() }
  }
  function Get-RunClock { return $script:ReplayNow }
  function Wait-RunSeconds {
    param([Parameter(Mandatory = $true)][int]$Seconds)
    $script:ReplayWaits++
    $script:ReplayNow = $script:ReplayNow.AddSeconds($Seconds)
    foreach ($j in @(Get-JsonProperty -Object $script:ReplayWalk -Name 'jumps')) { if ([int]$j.at -eq $script:ReplayWaits) { $script:ReplayNow = $script:ReplayNow.AddMinutes([double]$j.minutes) } }
  }
  function Read-OperatorLine {
    param([Parameter(Mandatory = $true)][string]$Prompt)
    if ($script:ReplayTyped.Count -eq 0) { throw 'the walk types nothing more' }
    return $script:ReplayTyped.Dequeue()
  }
  function Get-ProgramSignature {
    param([Parameter(Mandatory = $true)][string]$Path)
    # The program by its place in the table (row 0 asks for N1's names by it), its file name otherwise.
    $name = [System.IO.Path]::GetFileName($Path.Replace('\', '/'))
    foreach ($s in @($script:Run.signed)) { $k = ([string]$s).ToLowerInvariant().Replace('.exe', ''); if ($script:Programs.Contains($k) -and [string]$script:Programs[$k] -ceq $Path) { $name = [string]$s } }
    $o = $null
    $sigs = Get-JsonProperty -Object $script:ReplayWalk -Name 'signatures'
    if ($null -ne $sigs) { $o = $sigs.PSObject.Properties[$name] }
    if ($null -ne $o) { return [pscustomobject]@{ Status = [string]$o.Value.Status; Subject = [string]$o.Value.Subject } }
    $subject = 'CN=Microsoft Windows, O=Microsoft Corporation, L=Redmond, S=Washington, C=US'
    if ($name -ceq 'node.exe') { $subject = 'CN=OpenJS Foundation, O=OpenJS Foundation, L=San Francisco, S=California, C=US' }
    return [pscustomobject]@{ Status = 'Valid'; Subject = $subject }
  }
  function Get-FirewallFindings { return @(Get-JsonProperty -Object $script:ReplayWalk -Name 'firewall') }
  function Request-StayAwake { return [uint32](Get-JsonProperty -Object $script:ReplayWalk -Name 'awake') }
  function Get-VmsPath { return $script:ReplayVms }
  function Write-RunLine {
    param([AllowEmptyString()][string]$Line)
    $script:Printed.Add($Line)
    $script:ReplayLog.Add('REPLAY ' + $Line)
  }
  function Write-ConsoleOnly {
    param([AllowEmptyString()][string]$Line)
    $script:ConsoleOnly.Add($Line)
  }
  function Add-JournalLine {
    param([Parameter(Mandatory = $true)][string]$Path, [Parameter(Mandatory = $true)][string]$StartId, [Parameter(Mandatory = $true)][string]$Kind, [Parameter(Mandatory = $true)][string]$Key, [AllowEmptyString()][string]$Detail = '')
    if ($Kind -ceq 'start') { $Key = 'replay' }
    $script:ReplayRealJournal.InvokeReturnAsIs($Path, $StartId, $Kind, $Key, $Detail)
  }

  # The stand-ins must have taken over before any walk runs: a function of the script reads the fake clock and calls
  # the stand-in wrapper.
  if (-not (Get-ReplayProbe -Now $script:ReplayNow)) { throw 'The replay''s stand-ins did not take over; no walk was run.' }
  $savedScript = $script:ScriptPath
  $out = [System.Collections.Generic.List[object]]::new()
  $walks = @($Transcript.walks)
  try {
    for ($i = 0; $i -lt $walks.Count; $i++) {
      $wk = $walks[$i]
      $world = Get-ReplayWorld -Transcript $Transcript -Walk $wk
      $Pf.ReplayRow = 'none'
      $c = New-ReplayClone -Pf $Pf -Index ($i + 1) -World $world -Pool $script:ReplayPool
      $script:ReplayWalk = $world
      $script:ReplayReplies = $world.replies
      $script:ReplayQueues = [System.Collections.Generic.Dictionary[string, int]]::new([System.StringComparer]::Ordinal)
      $script:ReplayTyped = [System.Collections.Generic.Queue[string]]::new()
      foreach ($t in @($world.typed)) { $script:ReplayTyped.Enqueue([string]$t) }
      $script:ReplayWaits = 0
      $script:ReplayNow = $epoch.AddSeconds([double]$world.start)
      $script:ReplayVms = $c.Vms
      $script:ScriptPath = [System.IO.Path]::Combine($c.Clone, 'spikes', 'netcode-proof-run', 'r1-run.ps1')
      $script:Printed = [System.Collections.Generic.List[string]]::new()
      $script:ConsoleOnly = [System.Collections.Generic.List[string]]::new()
      $script:RunState = $null
      $script:ReplayLog.Add('REPLAY walk ' + ($i + 1) + ': ' + [string]$wk.name)
      foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Microsoft.PowerShell.Management\Remove-Item -LiteralPath ('Env:\' + $n) -ErrorAction SilentlyContinue }
      $envs = @()
      $we = Get-JsonProperty -Object $world -Name 'env'
      if ($null -ne $we) { foreach ($p in $we.PSObject.Properties) { $envs += $p.Name; [System.Environment]::SetEnvironmentVariable($p.Name, [string]$p.Value) } }
      $held = $null
      if ($null -ne (Get-JsonProperty -Object $world -Name 'lockHeld')) {
        if (-not (Lock-RunStart -Path ([System.IO.Path]::Combine($c.Gate, 'npt-run.lock')))) { throw 'The replay could not hold a walk''s lock.' }
        $held = $script:RunLock
        $script:RunLock = $null
      }
      try {
        $code = Invoke-RunMode
      } catch {
        if ($null -ne $script:RunState) { $Pf.ReplayRow = [string]$script:RunState.Row }
        throw
      } finally {
        if ($null -ne $script:RunLock) { $script:RunLock.Dispose(); $script:RunLock = $null }
        if ($null -ne $held) { $held.Dispose() }
        foreach ($n in $envs) { [System.Environment]::SetEnvironmentVariable($n, $null) }
      }
      $st = $script:RunState
      $row = 'none'
      $raw = @()
      if ($null -ne $st) {
        $row = [string]$st.Row
        if ($null -ne $st.Raw -and [System.IO.Directory]::Exists($st.Raw)) { $raw = [string[]]@(foreach ($f in [System.IO.Directory]::GetFiles($st.Raw)) { [System.IO.Path]::GetFileName($f) }); [System.Array]::Sort($raw, [System.StringComparer]::Ordinal) }
      }
      $printed = @($script:Printed)
      $e = $wk.expect
      $why = [System.Collections.Generic.List[string]]::new()
      # R60: each reason names what differs (the exit status, the row id or the text id, each with its expected one,
      # a screen line by its number, the raw folder's file names), never a screen line's or a file's text.
      if ($code -ne [int]$e.code) { $why.Add('exit ' + $code + ', expected ' + [int]$e.code) }
      if ($row -cne [string]$e.row) { $why.Add('ended at row ' + $row + ', expected row ' + [string]$e.row) }
      $last = ''
      if ($printed.Count -gt 0) { $last = [string]$printed[$printed.Count - 1] }
      if (-not (Test-ReplayLine -Line $last -Ref $e.last)) { $why.Add('last line (line ' + $printed.Count + ') is not ' + (Get-ReplayTextId -Ref $e.last)) }
      foreach ($p in @($e.prints)) { if ($printed -cnotcontains (Get-ReplayText -Ref $p)) { $why.Add((Get-ReplayTextId -Ref $p) + ' not printed') } }
      $wantRaw = Get-JsonProperty -Object $e -Name 'raw'
      if ($null -ne $wantRaw -and (@($wantRaw) -join ',') -cne ($raw -join ',')) {
        $got = 'no file'
        if ($raw.Count -gt 0) { $got = $raw -join ', ' }
        $why.Add('raw holds ' + $got + ', expected ' + (@($wantRaw) -join ', '))
      }
      $Pf.ReplayRow = $row
      $out.Add([pscustomobject]@{ Index = $i + 1; Name = [string]$wk.name; Item = [string]$wk.item; Code = $code; Row = $row; Printed = $printed; Console = @($script:ConsoleOnly); Raw = $raw; Done = @(if ($null -ne $st) { $st.Done }); Reached = @(if ($null -ne $st) { $st.Reached }); Why = $why.ToArray(); State = $st; Clone = $c })
      if ($why.Count -eq 0) { Write-PreflightLine ('REPLAY ' + ($i + 1) + '/' + $walks.Count + ' as expected: ' + [string]$wk.name) }
      else { Write-PreflightLine ('REPLAY ' + ($i + 1) + '/' + $walks.Count + ' FAULT: ' + [string]$wk.name + ' (' + ($why -join '; ') + ')') }
    }
  } finally {
    $script:ScriptPath = $savedScript
    $script:Paths = $Pf.Paths
    $script:RunState = $null
    $script:Printed = [System.Collections.Generic.List[string]]::new()
    $script:ConsoleOnly = [System.Collections.Generic.List[string]]::new()
  }
  Write-RunFile -Path ([System.IO.Path]::Combine($Pf.Folder, 'replay-screen.txt')) -Lines $script:ReplayLog.ToArray()
  return $out.ToArray()
}

# PF12, the replay walk: Test-DecideWalk first (R53), then every walk of the transcript (Invoke-ReplayWalks). A
# decide-walk fault or a walk that does not end as declared prints PF12's text, naming it; a faulty walk's error line,
# if it has one, goes to his console only. The walks' ends are kept for PF14 (the SAMPLE).
function Invoke-PreflightPF12 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $dw = Test-DecideWalk -Reads $script:Reads -Commands $script:Commands
  foreach ($f in @($dw.Faults)) { Get-PreflightText -Step 'PF12' -Fill @{ '<branch>' = ('the decide walk: ' + [string]$f) } }
  $t = Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject $script:ReplayJson
  $ends = @(Invoke-ReplayWalks -Pf $Pf -Transcript $t)
  $Pf.WalkEnded = $true
  $Pf.Replay = $ends
  foreach ($x in $ends) {
    if ($x.Why.Count -eq 0) { continue }
    foreach ($l in @($x.Console)) { Write-ConsoleOnly ('REPLAY ' + $x.Name + ': ' + [string]$l) }
    Get-PreflightText -Step 'PF12' -Fill @{ '<branch>' = ($x.Name + ' (' + ($x.Why -join '; ') + ')') }
  }
}

# PF13: N22 (the replay's stand-ins are gone once PF12 returns: PF13's read goes through the real wrapper, live)
# PF13, the DoH read live: row 1's own function (Invoke-Row1: the curl call, its one A record one of vms.txt's two);
# any stop of row 1 prints PF13's text instead. It needs PF5's two addresses.
function Invoke-PreflightPF13 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $st = [pscustomobject]@{ Vms = @($Pf.Vms); RS = $null; LG = $null }
  try {
    Invoke-Row1 -State $st
  } catch {
    if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-stop')) { return (Get-PreflightText -Step 'PF13') }
    throw
  }
}

# PF15 (R83, R93), the live SSH read: four calls to github.com port 22 (preflight.embed's pf15), every file in this
# start's folder (R51), run after PF13 and before PF14 so that its verdict reaches the SAMPLE's summary.txt; it needs
# PF8. (a) R81's own key read, Read-HostKeyLine with HostName github.com: the fresh file must hold exactly GitHub's
# published line, and Get-HostKeyFingerprint on it must give GitHub's published fingerprint (both compared with -ceq).
# (b) One call through Write-SshConfig's own output (R82's two lines included) with HostName github.com, GitHub's key
# pinned under npt-rs in its own known_hosts, StrictHostKeyChecking yes and a key file that is never made: -E sends
# ssh's messages to a log file instead of his screen, and -o PubkeyAuthentication=no offers no key. The log's bytes are
# decoded as UTF-8 without the strict flag (no byte-order mark looked for; a bad byte becomes a replacement character),
# each line's trailing CR dropped, and must
# hold R83's denied line, which ssh prints only after the key exchange and the strict host-key check have passed; it is
# never printed or copied. R93: (c) ssh through a ProxyJump, and (d) scp, with one more config file: R81's fetch config
# for github.com, then pf15's jump_lines, whose second host has a documentation address, so a call that did not jump can
# never write GitHub's line. Before each the fetch known_hosts is deleted; its exit status is not read (255 or 1 is
# normal); it passes when that file then holds exactly GitHub's published line. Each failing part prints PF15's text
# once, (a)'s first; all four run whatever the others gave. PF12's stand-ins are gone once it returns, so every part
# goes through the real wrapper, live, as PF13's read does.
function Invoke-PreflightPF15 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $d = $script:Pre.pf15
  $fetchConfig = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.fetch_config)
  $fetchKnownHosts = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.fetch_known_hosts)
  $what = $null
  $line = Read-HostKeyLine -HostName ([string]$d.host) -Config $fetchConfig -KnownHosts $fetchKnownHosts
  if ($null -eq $line) { $what = [string]$d.what.a_line }
  elseif ([string]$line -cne [string]$d.line) { $what = [string]$d.what.a_key }
  else {
    $fp = Get-HostKeyFingerprint -Line ([string]$line) -File ([System.IO.Path]::Combine($Pf.Folder, [string]$d.files.scan))
    if ($null -eq $fp -or [string]$fp -cne [string]$d.fingerprint) { $what = [string]$d.what.a_fingerprint }
  }
  if ($null -ne $what) { Get-PreflightText -Step 'PF15' -Fill @{ '<what>' = $what } }
  $paths = [pscustomobject]@{ SshConfig = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.ssh_config); KnownHosts = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.known_hosts); Key = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.key) }
  Write-SshConfig -State ([pscustomobject]@{ Paths = $paths; RS = [string]$d.host; LG = [string]$script:Pre.pf9.values.'<LG>' })
  Write-RunFile -Path $paths.KnownHosts -Lines @([string]$d.pinned)
  $log = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.log)
  if ([System.IO.File]::Exists($log)) { [System.IO.File]::Delete($log) }
  $null = Invoke-Native -Program 'ssh' -Arguments ([string[]]@(foreach ($x in @($d.b_args)) { ([string]$x).Replace('<config>', $paths.SshConfig).Replace('<log>', $log) }))
  $denied = $false
  if ([System.IO.File]::Exists($log)) {
    foreach ($l in [System.Text.UTF8Encoding]::new($false).GetString([System.IO.File]::ReadAllBytes($log)).Split("`n")) { if ($l.TrimEnd([char]13) -ceq [string]$d.denied) { $denied = $true } }
  }
  if (-not $denied) { Get-PreflightText -Step 'PF15' -Fill @{ '<what>' = [string]$d.what.b } }
  $jumpConfig = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.jump_config)
  $copy = [System.IO.Path]::Combine($Pf.Folder, [string]$d.files.copy)
  $kh = ConvertTo-SshConfigPath -Path $fetchKnownHosts
  $lines = @(foreach ($l in @($script:Run.fetch.config) + @($d.jump_lines)) { ([string]$l).Replace('<host>', [string]$d.host).Replace('<LG>', [string]$script:Pre.pf9.values.'<LG>').Replace('<known_hosts>', $kh) })
  Write-RunFile -Path $jumpConfig -Lines ([string[]]$lines)
  foreach ($part in @(@('ssh', @($d.c_args), [string]$d.what.c), @('scp', @($d.d_args), [string]$d.what.d))) {
    if ([System.IO.File]::Exists($fetchKnownHosts)) { [System.IO.File]::Delete($fetchKnownHosts) }
    $null = Invoke-Native -Program ([string]$part[0]) -Arguments ([string[]]@(foreach ($x in $part[1]) { ([string]$x).Replace('<jump-config>', $jumpConfig).Replace('<copy>', $copy) }))
    if ([string](Read-OneKeyLine -Path $fetchKnownHosts) -cne [string]$d.line) { Get-PreflightText -Step 'PF15' -Fill @{ '<what>' = [string]$part[2] } }
  }
}

# PF14: N21, N22
# PF14, the SAMPLE: run's own rows 22 to 24 (Invoke-Row22 to Invoke-Row24, as built) on a copy of the replay's
# on-time walk's results and raw folders, in this start's folder: both redactions (row 23 with his vms.txt, PF5's),
# RAW-SHA256SUMS of its own (R22), SHA256SUMS, the archive npt-r1-SAMPLE.zip and its SHA-256. Each branch's result
# goes in as SAMPLE-branches.txt, every step's verdict into summary.txt (R54), and SAMPLE.txt marks the archive, under
# SHA256SUMS: the container's check refuses it as a results file, and a results file as a SAMPLE. Run's lines in it
# go to his screen stamped SAMPLE. A row's stop prints PF14's text.
function Invoke-PreflightPF14 {
  param([Parameter(Mandatory = $true)][object]$Pf)
  $text = Get-PreflightText -Step 'PF14'
  $src = @(foreach ($x in @($Pf.Replay)) { if ($x.Item -ceq 'done') { $x } })
  if ($src.Count -ne 1 -or $src[0].Why.Count -gt 0 -or $null -eq $src[0].State -or $null -eq $src[0].State.Results) { return $text }
  $from = $src[0].State
  $root = [System.IO.Path]::Combine($Pf.Folder, 'sample')
  $st = $from.PSObject.Copy()
  $st.PairDir = $Pf.Folder
  $st.Results = [System.IO.Path]::Combine($root, 'results')
  $st.Raw = [System.IO.Path]::Combine($root, 'raw')
  $st.Archive = $null
  $st.ArchiveSum = $null
  foreach ($pair in @(@($from.Results, $st.Results), @($from.Raw, $st.Raw))) {
    $null = [System.IO.Directory]::CreateDirectory($pair[1])
    foreach ($n in @(Get-RelativeFiles -Root $pair[0])) {
      if ($pair[0] -ceq $from.Results -and @('SHA256SUMS', 'RAW-SHA256SUMS', 'summary.txt', 's14-redact.txt', [string]$script:Run.results.rs_lines.file) -ccontains $n) { continue }
      $sep = [string][System.IO.Path]::DirectorySeparatorChar
      Write-ReplayText -Path ([System.IO.Path]::Combine($pair[1], $n.Replace('/', $sep))) -Text (Read-RunText -Path ([System.IO.Path]::Combine($pair[0], $n.Replace('/', $sep))))
    }
  }
  $ends = @($Pf.Replay)
  $ok = @(foreach ($x in $ends) { if ($x.Why.Count -eq 0) { $x } }).Count
  $branches = @(foreach ($x in $ends) { if ($x.Why.Count -eq 0) { 'SAMPLE ' + $x.Index + '/' + $ends.Count + ' as expected: ' + $x.Name } else { 'SAMPLE ' + $x.Index + '/' + $ends.Count + ' FAULT: ' + $x.Name + ' (' + ($x.Why -join '; ') + ')' } })
  Write-RunFile -Path ([System.IO.Path]::Combine($st.Results, 'SAMPLE-branches.txt')) -Lines ([string[]]$branches)
  $mark = @("SAMPLE: preflight's sample results file (PF14), made from the replay's on-time walk on data the script carries; no machine made it, and it is no run's results.", ('SAMPLE start: ' + $Pf.StartId), ('SAMPLE replay walks: ' + $ends.Count + ', as expected: ' + $ok), ('SAMPLE seconds from preflight''s start to PF14: ' + [int][System.Math]::Round($Pf.Watch.Elapsed.TotalSeconds)))
  Write-RunFile -Path ([System.IO.Path]::Combine($st.Results, 'SAMPLE.txt')) -Lines ([string[]]$mark)
  $named = [System.Collections.Generic.List[string]]::new()
  foreach ($l in @($from.Named)) { $named.Add([string]$l) }
  $named.Add("SAMPLE: this preflight's step verdicts (R54)")
  foreach ($k in $Pf.Verdicts.Keys) { $named.Add([string]$k + ': ' + [string]$Pf.Verdicts[$k]) }
  $named.Add('PF14: this file')
  $st.Named = $named
  try {
    Invoke-SampleRows -State $st
  } catch {
    if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-stop')) { return $text }
    throw
  }
  $Pf.SampleMade = $true
  $Pf.SampleSum = $st.ArchiveSum
}

# Rows 22 to 24 for the SAMPLE, run's screen lines stamped SAMPLE on his screen (a stand-in seen only by what this
# function calls; run's own Write-RunLine is never changed).
function Invoke-SampleRows {
  param([Parameter(Mandatory = $true)][object]$State)
  function Write-RunLine {
    param([AllowEmptyString()][string]$Line)
    Write-PreflightLine ('SAMPLE ' + $Line)
  }
  Invoke-Row22 -State $State
  Invoke-Row23 -State $State
  Invoke-Row24 -State $State -ArchiveName 'npt-r1-SAMPLE.zip'
}

# The steps an earlier failure takes the input from (R54): PF13 reads vms.txt's addresses (PF5); PF15 needs PF8 (R83:
# 5.1's stderr under 'Stop' through the one wrapper); the SAMPLE needs PF1 to PF5 and PF7 (preflight.embed's list) and
# a replay walk that ran to its end.
function Get-PreflightNeeds {
  param([Parameter(Mandatory = $true)][string]$Step)
  if ($Step -ceq 'PF13') { return @('PF5') }
  if ($Step -ceq 'PF15') { return @('PF8') }
  if ($Step -ceq 'PF14') { return @(@($script:Pre.sample_needs) + @('PF12')) }
  return @()
}

# Runs the steps in order (preflight's own order, or a test's list): each prints its verdict line, or each of its
# failure texts after its id; a step whose input a failed step took away prints 'Not run'; PF1, PF2, PF3, PF4 and PF7
# stop the steps at once on a failure (R54). Pf.Step is the step running (R52's last step).
function Invoke-PreflightSteps {
  param([Parameter(Mandatory = $true)][object]$Pf, [Parameter(Mandatory = $true)][string[]]$Steps)
  foreach ($id in $Steps) {
    $Pf.Step = $id
    $name = [string](Get-JsonProperty -Object (Get-JsonProperty -Object $script:Pre.steps -Name $id) -Name 'name')
    $gone = $null
    foreach ($n in @(Get-PreflightNeeds -Step $id)) {
      # PF12's input to the SAMPLE is a walk that ran to its end, whatever it found (R54).
      $fine = [string]$Pf.Verdicts[$n] -ceq 'passed'
      if ($n -ceq 'PF12' -and $id -ceq 'PF14') { $fine = $Pf.WalkEnded }
      if ($null -eq $gone -and -not $fine) { $gone = $n }
    }
    if ($null -ne $gone) {
      Write-PreflightLine (([string]$script:Pre.not_run).Replace('<PF id>, because <PF id>', ($id + ', because ' + $gone)))
      $Pf.Verdicts[$id] = 'not run'
      $Pf.Failures++
      continue
    }
    if ($id -ceq 'PF8' -or $id -ceq 'PF10' -or $id -ceq 'PF12' -or $id -ceq 'PF15' -or $id -ceq 'PF14') { Open-PreflightFolder -Pf $Pf }
    if ($id -ceq 'PF1') { $texts = @(Invoke-PreflightPF1) }
    elseif ($id -ceq 'PF2') { $texts = @(Invoke-PreflightPF2) }
    elseif ($id -ceq 'PF3') { $texts = @(Invoke-PreflightPF3 -Pf $Pf) }
    elseif ($id -ceq 'PF4') { $texts = @(Invoke-PreflightPF4) }
    elseif ($id -ceq 'PF5') { $texts = @(Invoke-PreflightPF5 -Pf $Pf) }
    elseif ($id -ceq 'PF6') { $texts = @(Invoke-PreflightPF6) }
    elseif ($id -ceq 'PF7') { $texts = @(Invoke-PreflightPF7) }
    elseif ($id -ceq 'PF8') { $texts = @(Invoke-PreflightPF8 -Pf $Pf) }
    elseif ($id -ceq 'PF9') { $texts = @(Invoke-PreflightPF9) }
    elseif ($id -ceq 'PF10') { $texts = @(Invoke-PreflightPF10 -Pf $Pf) }
    elseif ($id -ceq 'PF11') { $texts = @(Invoke-PreflightPF11) }
    elseif ($id -ceq 'PF12') { $texts = @(Invoke-PreflightPF12 -Pf $Pf) }
    elseif ($id -ceq 'PF13') { $texts = @(Invoke-PreflightPF13 -Pf $Pf) }
    elseif ($id -ceq 'PF15') { $texts = @(Invoke-PreflightPF15 -Pf $Pf) }
    elseif ($id -ceq 'PF14') { $texts = @(Invoke-PreflightPF14 -Pf $Pf) }
    else { throw ($id + ' is not built yet (U5''s later sets).') }
    if ($texts.Count -eq 0) {
      Write-PreflightLine ($id + ' passed: ' + $name + '.')
      $Pf.Verdicts[$id] = 'passed'
      continue
    }
    Write-PreflightLine ($id + ' failed: ' + $name + '.')
    foreach ($t in $texts) { Write-PreflightLine ([string]$t) }
    $Pf.Verdicts[$id] = 'failed'
    $Pf.Failures++
    if (@($script:Pre.stop_at_once) -ccontains $id) { return }
  }
}

# R54's last line: passed, with the SAMPLE's path and SHA-256, only with no failure and the SAMPLE made; else the
# failures' count and the SAMPLE's path (made or not: the line says "if one was made"). Exit 0 or 1.
function Complete-Preflight {
  param([Parameter(Mandatory = $true)][object]$Pf)
  if ($Pf.Failures -eq 0 -and $Pf.SampleMade) {
    Write-PreflightLine (([string]$script:Pre.closing.passed).Replace('<path>', $Pf.Sample).Replace('<hex>', [string]$Pf.SampleSum))
    return 0
  }
  Write-PreflightLine (([string]$script:Pre.closing.failed).Replace('<n>', [string]$Pf.Failures).Replace('<path>', $Pf.Sample))
  return 1
}

# R52: an error no step handles: x-preflight-unexpected's text, then the last step (PF<n>, or the replay's row as
# 'PF12, row <id>'), then the error's first line on his console only. No machine is contacted; x-unexpected never
# prints. Exit 2.
function Complete-PreflightStop {
  param([AllowNull()][object]$Pf, [Parameter(Mandatory = $true)][object]$Record)
  $u = $script:Pre.unexpected
  $step = 'none'
  if ($null -ne $Pf) { $step = [string]$Pf.Step }
  $last = ([string]$u.last).Replace('PF<n>', $step)
  if ($null -ne $Pf -and $step -ceq 'PF12' -and $null -ne $Pf.ReplayRow) { $last = ([string]$u.last).Replace('PF<n>', ([string]$u.last_replay).Replace('<id>', [string]$Pf.ReplayRow)) }
  Write-PreflightLine ([string]$u.text)
  Write-PreflightLine $last
  $msg = ''
  if ($null -ne $Record.Exception) { $msg = [string]$Record.Exception.Message }
  Write-ConsoleOnly (($msg -split "`r?`n")[0])
  return 2
}

# ---- the modes (U4: run; U5: preflight and replay) -----------------------------------------------------------------

# Run: the run's folders, this start's state, rows 0 to 25 (Done: exit 0). A stop that the short path follows (from
# row 12's send to row 16's call, and x16-limit, x18-limit, x19 and x19a: R41) runs rows 20m-24 first, then ends with
# its own text. On the short path, any stop or error prints the first stop's text first, then its own text, or
# x-unexpected's lines (R45).
function Invoke-RunMode {
  $state = $null
  try {
    $script:Paths = Get-RunPaths -ScriptPath $script:ScriptPath
    $state = New-RunState -Paths $script:Paths
    $script:RunState = $state
    try {
      Invoke-RunSteps -State $state
    } catch {
      $first = $_
      $ex = $first.Exception
      # R66: a stop at row 4, 6, 7 or 9 (run.early's rows) takes the early path.
      if ($null -ne $ex -and $ex.Data.Contains('npt-stop') -and @($script:Run.early.rows) -ccontains [string]$ex.Data['npt-stop']) { return (Complete-EarlyStop -State $state -Record $first) }
      if ($null -eq $ex -or -not $ex.Data.Contains('npt-short-path')) { throw }
      try {
        Invoke-ShortPath -State $state
      } catch {
        Write-RunLine ([string]$ex.Message)
        throw
      }
      $state.Row = [string]$ex.Data['npt-stop']
      throw $first
    }
    return 0
  } catch {
    return (Complete-RunStop -State $state -Record $_)
  }
}
# Preflight: preflight.embed parsed (here only, never at the top level), this start's state, PF1 to PF15 (preflight.embed's
# order: PF15 just before PF14, R83), then R54's
# last line (0: passed; 1: a failure); N14's lock held by another start ends with R57's text alone (1); an error no
# step handles ends with R52's lines (2).
function Invoke-PreflightMode {
  $script:Pre = $null
  $pf = $null
  try {
    $script:Pre = Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject $script:PreflightJson
    $pf = New-PreflightState
    $script:PreflightState = $pf
    Invoke-PreflightSteps -Pf $pf -Steps ([string[]]@($script:Pre.order))
    return (Complete-Preflight -Pf $pf)
  } catch {
    if ($null -eq $script:Pre) { throw }
    if ($null -ne $_.Exception -and $_.Exception.Data.Contains('npt-lock-held')) {
      Write-PreflightLine ([string]$script:Pre.lock_held.text)
      return 1
    }
    return (Complete-PreflightStop -Pf $pf -Record $_)
  }
}
# Replay on its own: the walk runs only inside preflight (PF12; Q8: only preflight sets the switch), so this mode
# refuses before anything is touched.
function Invoke-ReplayMode {
  throw 'replay runs only inside preflight (PF12): it stopped before contacting any machine.'
}

$Reads = Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject $ReadsJson
$Run = Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject $RunJson
switch ($Mode) {
  'run' { exit (Invoke-RunMode) }
  'preflight' { exit (Invoke-PreflightMode) }
  'replay' { Invoke-ReplayMode }
}
