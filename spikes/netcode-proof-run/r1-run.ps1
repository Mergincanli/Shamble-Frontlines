# r1-run.ps1: R1's run script, for Windows PowerShell 5.1 on his laptop (run-script-plan.md, U1 and the rulings).
# He starts it as `powershell -NoProfile -ExecutionPolicy Bypass -File <path> preflight`, and later with `run`.
# This is U3's frame: the host checks, the one native-call wrapper, the one write helper, the embedded data, the
# journal, the marker-read loop, the decide walk and the mode switch. Run's steps (U4) and preflight and replay (U5)
# are stubs that stop before any machine is touched.
# Rules this file keeps (tests/ps51-rules.test.mjs, tests/ascii.test.mjs, tests/frame.test.mjs): 7-bit ASCII with LF
# line ends; every cmdlet module-qualified, no alias; one native call (Invoke-Native), its stderr never redirected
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
$env:PATH = 'C:\Windows\System32;C:\Windows\System32\OpenSSH;C:\Program Files\nodejs'
foreach ($name in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Microsoft.PowerShell.Management\Remove-Item -LiteralPath ('Env:\' + $name) -ErrorAction SilentlyContinue }

# The run's folders are found from the script's own path by Get-RunPaths, inside a mode: under the clone's .gate,
# never in the script's own folder.
$ScriptPath = $PSCommandPath
$SshExe = 'C:\Windows\System32\OpenSSH\ssh.exe'
$Paths = $null

# ---- begin: written by tools/gen-data.mjs from data/commands.json (the RS and LG commands, and reads.embed); --check compares it; never edit it by hand ----
$Commands = [ordered]@{
  'run 3 #1' = 'cat /etc/npt/role'
  'run 3 #2' = 'uptime -s'
  'run 4 #1' = 'cat /var/lib/npt/bringup/steps.log'
  'run 6 #1' = 'sudo -n /usr/local/sbin/npt-userdata'
  'run 6 #2' = 'sudo -n /usr/local/sbin/npt-userdata head'
  'run 7 #1' = 'sudo -n /usr/local/sbin/npt-ctl peers <LG>'
  'run 8 #1' = 'true'
  'run 9 #1' = 'cat /var/lib/npt/bringup/steps.log'
  'run 9 #2' = 'cat /etc/npt/role'
  'run 9 #3' = 'id -nG'
  'run 9 #4' = 'sudo -n -l'
  'run 9 #5' = 'sudo -n /usr/local/sbin/npt-userdata'
  'run 9 #6' = 'sudo -n /usr/local/sbin/npt-userdata head'
  'run 10 #1' = 'cat .ssh/npt_lg.pub'
  'run 10 #2' = 'sudo -n /usr/local/sbin/npt-ctl loadkey <RS>'
  'run 10 #3' = 'grep -qxF ''<hostline>'' .ssh/known_hosts || echo ''<hostline>'' >> .ssh/known_hosts'
  'run 11 #1' = 'curl -6 -sS -o /dev/null -w ''%{http_code}'' --max-time 10 https://github.com'
  'run 12 #2' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh bringup < /dev/null > /var/lib/npt/results/run-bringup.out 2>&1 &'
  'run 13 #1' = 'grep btime /proc/stat'
  'run 13 #2' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh lg-boot <s>'
  'run 14 #2' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh probe < /dev/null > /var/lib/npt/results/run-trial.out 2>&1 &'
  'run 14s #1' = 'cd /var/lib/npt/results && tar -czf trial.tar.gz --ignore-failed-read r1/probe trial run-trial.out && sha256sum trial.tar.gz; sha256sum r1/probe/presence.txt r1/probe/exit.txt trial/presence.txt trial/exit.txt'
  'run 15 #1' = 'mkdir /var/lib/npt/results/trial && find /var/lib/npt/results/r1/probe -mindepth 1 -maxdepth 1 ! -name attempts -exec mv -t /var/lib/npt/results/trial/ {} + && cp /var/lib/npt/results/run-trial.out /var/lib/npt/results/trial/'
  'run 15b #1' = 'cd /var/lib/npt/results && tar -czf trial.tar.gz trial && sha256sum trial.tar.gz trial/presence.txt trial/exit.txt'
  'run 16 #2' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain server'
  'run 16 #3' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain-status'
  'run 18 #1' = 'bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh chain bites'
  'run 19 #1' = 'setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh collect < /dev/null > /var/lib/npt/results/run-collect.out 2>&1 &'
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
{"decide":[{"read":"10r","step":"row 10","answer":"once","context":"A","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":false,"action":"(10r is read only after row 10 #3, which every start sends: row 10 is re-runnable)"},{"read":"10r","step":"row 10","answer":"none","context":"A","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":false,"action":"(10r is read only after row 10 #3, which every start sends: row 10 is re-runnable)"},{"read":"10r","step":"row 10","answer":"more","context":"A","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":false,"action":"(10r is read only after row 10 #3, which every start sends: row 10 is re-runnable)"},{"read":"10r","step":"row 10","answer":"once","context":"B","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":true,"action":"pass","texts":[],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"none","context":"B","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"more","context":"B","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"once","context":"C","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","copied_from":"B","applies":true,"action":"pass","texts":[],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"none","context":"C","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","copied_from":"B","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"more","context":"C","any_block":"any","table_row":"10r (row 10 #3) | once / none / more","copied_from":"B","applies":true,"action":"stop `x10`","texts":["x10"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"none","context":"A","any_block":"none","table_row":"12r (row 12 #2) | none","applies":true,"action":"send row 12 #2","texts":[],"sends":["run 12 #2"],"never_again":false},{"read":"12r","step":"row 12","answer":"none","context":"A","any_block":"live","table_row":"12r (row 12 #2) | none","applies":true,"action":"wait at most 5 min, then stop `x12-busy`","texts":["x12-busy"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"none","context":"B","any_block":"any","table_row":"12r (row 12 #2) | none","applies":true,"action":"stop `x12-cnr`; never again","texts":["x12-cnr"],"sends":[],"never_again":true},{"read":"12r","step":"row 12","answer":"none","context":"C","any_block":"any","table_row":"12r (row 12 #2) | none","applies":true,"action":"stop `x12-cnr`; never again","texts":["x12-cnr"],"sends":[],"never_again":true},{"read":"12r","step":"row 12","answer":"live","context":"A","any_block":"any","table_row":"12r | live","applies":true,"action":"poll inside 10 min; at the limit stop `x12-limit`","texts":["x12-limit"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"live","context":"B","any_block":"any","table_row":"12r | live","copied_from":"A","applies":true,"action":"poll inside 10 min; at the limit stop `x12-limit`","texts":["x12-limit"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"live","context":"C","any_block":"any","table_row":"12r | live","copied_from":"A","applies":true,"action":"poll inside 10 min; at the limit stop `x12-limit`","texts":["x12-limit"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"ended","context":"A","any_block":"any","table_row":"12r | ended","applies":true,"action":"row 12's pass rule on its data lines: pass \u2192 row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text","texts":[],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"ended","context":"B","any_block":"any","table_row":"12r | ended","copied_from":"A","applies":true,"action":"row 12's pass rule on its data lines: pass \u2192 row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text","texts":[],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"ended","context":"C","any_block":"any","table_row":"12r | ended","copied_from":"A","applies":true,"action":"row 12's pass rule on its data lines: pass \u2192 row 13; else row 12's C5, DIFFERS, `alone` 0 or Other text","texts":[],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"cut","context":"A","any_block":"any","table_row":"12r | cut","applies":true,"action":"stop `x12-cut`","texts":["x12-cut"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"cut","context":"B","any_block":"any","table_row":"12r | cut","applies":true,"action":"stop `x12-other`","texts":["x12-other"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"cut","context":"C","any_block":"any","table_row":"12r | cut","applies":true,"action":"stop `x12-cut`","texts":["x12-cut"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"none","context":"A","any_block":"any","table_row":"13r (row 13 #2) | none","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"none","context":"B","any_block":"any","table_row":"13r (row 13 #2) | none","applies":true,"action":"stop `x13`","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"none","context":"C","any_block":"any","table_row":"13r (row 13 #2) | none","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"ended","context":"A","any_block":"any","table_row":"13r | ended","applies":true,"action":"the `lg-boot.txt:` line equals this start's `<s>`: pass; else send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"ended","context":"B","any_block":"any","table_row":"13r | ended","applies":true,"action":"equals `<s>`: pass; else stop `x13`","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"ended","context":"C","any_block":"any","table_row":"13r | ended","copied_from":"A","applies":true,"action":"the `lg-boot.txt:` line equals this start's `<s>`: pass; else send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"cut","context":"A","any_block":"any","table_row":"13r | cut","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"13r","step":"row 13","answer":"cut","context":"B","any_block":"any","table_row":"13r | cut","applies":true,"action":"stop `x13`","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"cut","context":"C","any_block":"any","table_row":"13r | cut","applies":true,"action":"send row 13 #2","texts":[],"sends":["run 13 #2"],"never_again":false},{"read":"14r","step":"row 14","answer":"none","context":"A","any_block":"none","table_row":"14r (row 14 #2) | none","applies":true,"action":"row 14a, then send row 14 #2","texts":[],"sends":["run 14 #2"],"never_again":false},{"read":"14r","step":"row 14","answer":"none","context":"A","any_block":"live","table_row":"14r (row 14 #2) | none","applies":true,"action":"wait at most 5 min, then stop `x14-busy`","texts":["x14-busy"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"none","context":"B","any_block":"any","table_row":"14r (row 14 #2) | none","applies":true,"action":"stop `x14-cnr`; never again","texts":["x14-cnr"],"sends":[],"never_again":true},{"read":"14r","step":"row 14","answer":"none","context":"C","any_block":"any","table_row":"14r (row 14 #2) | none","applies":true,"action":"stop `x14-cnr`; never again","texts":["x14-cnr"],"sends":[],"never_again":true},{"read":"14r","step":"row 14","answer":"live","context":"A","any_block":"any","table_row":"14r (row 14) | live","applies":true,"action":"poll inside 25 min, then 14s's 5 more; then stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"live","context":"B","any_block":"any","table_row":"14r (row 14) | live","copied_from":"A","applies":true,"action":"poll inside 25 min, then 14s's 5 more; then stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"live","context":"C","any_block":"any","table_row":"14r (row 14) | live","copied_from":"A","applies":true,"action":"poll inside 25 min, then 14s's 5 more; then stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"ended","context":"A","any_block":"any","table_row":"14r (row 14) | ended","applies":true,"action":"C5's three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`","texts":["x14-p1","x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"ended","context":"B","any_block":"any","table_row":"14r (row 14) | ended","copied_from":"A","applies":true,"action":"C5's three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`","texts":["x14-p1","x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"ended","context":"C","any_block":"any","table_row":"14r (row 14) | ended","copied_from":"A","applies":true,"action":"C5's three checks: pass \u2192 row 15; a P1 trip \u2192 stop `x14-p1`; else stop `x14-other`","texts":["x14-p1","x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"cut","context":"A","any_block":"any","table_row":"14r (row 14) | cut","applies":true,"action":"stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"cut","context":"B","any_block":"any","table_row":"14r (row 14) | cut","applies":true,"action":"stop `x14-other`","texts":["x14-other"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"cut","context":"C","any_block":"any","table_row":"14r (row 14) | cut","applies":true,"action":"stop `x14-cut`","texts":["x14-cut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 14) | moved","applies":true,"action":"rows 14 and 15 done: row 15b, then 16a","texts":[],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 14) | moved","applies":false,"action":"(cannot follow row 14's send)"},{"read":"14r","step":"row 14","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 14) | moved","copied_from":"A","applies":true,"action":"rows 14 and 15 done: row 15b, then 16a","texts":[],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"move-cut","context":"A","any_block":"any","table_row":"14r (row 14) | move-cut","applies":true,"action":"stop `x14-movecut`","texts":["x14-movecut"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"move-cut","context":"B","any_block":"any","table_row":"14r (row 14) | move-cut","applies":false,"action":"(cannot follow row 14's send)"},{"read":"14r","step":"row 14","answer":"move-cut","context":"C","any_block":"any","table_row":"14r (row 14) | move-cut","applies":true,"action":"stop `x14-movecut`","texts":["x14-movecut"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 15) | moved","applies":false,"action":"(read as row 14's lines)"},{"read":"14r","step":"row 15","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 15) | moved","applies":true,"action":"R10's pass rule: pass \u2192 row 15b; else stop `x15`","texts":["x15"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 15) | moved","applies":false,"action":"(read as row 14's lines)"},{"read":"14r","step":"row 15","answer":"ended","context":"A","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15","answer":"move-cut","context":"A","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15","answer":"ended","context":"B","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":true,"action":"stop `x15`","texts":["x15"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"move-cut","context":"B","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":true,"action":"stop `x15`","texts":["x15"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"ended","context":"C","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15","answer":"move-cut","context":"C","any_block":"any","table_row":"14r (row 15) | ended or move-cut","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15b","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 15b) | moved","applies":false,"action":"\u2014"},{"read":"14r","step":"row 15b","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 15b) | moved","applies":true,"action":"15b's three lines came back and `trial.tar.gz present`: row 16a; else stop `x15b`","texts":["x15b"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 15b) | moved","applies":true,"action":"row 15b is re-runnable: send it again, once","texts":[],"sends":["run 15b #1"],"never_again":false},{"read":"14r","step":"row 19a","answer":"moved","context":"A","any_block":"any","table_row":"14r (row 19a) | moved","applies":true,"action":"R9's rule: pass \u2192 row 19 #1; else stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"moved","context":"B","any_block":"any","table_row":"14r (row 19a) | moved","applies":false,"action":"(19a sends nothing)"},{"read":"14r","step":"row 19a","answer":"moved","context":"C","any_block":"any","table_row":"14r (row 19a) | moved","copied_from":"A","applies":true,"action":"R9's rule: pass \u2192 row 19 #1; else stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"move-cut","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"live","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"cut","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"ended","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"none","context":"A","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"move-cut","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"live","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"cut","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"ended","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"none","context":"B","any_block":"any","table_row":"14r (row 19a) | any other","applies":false,"action":"\u2014"},{"read":"14r","step":"row 19a","answer":"move-cut","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"live","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"cut","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"ended","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"none","context":"C","any_block":"any","table_row":"14r (row 19a) | any other","applies":true,"action":"stop `x19a`","texts":["x19a"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"none","context":"A","any_block":"none","table_row":"16r (row 16 #2) | none","applies":true,"action":"row 16a, then send row 16 #2","texts":[],"sends":["run 16 #2"],"never_again":false},{"read":"16r","step":"row 16","answer":"none","context":"A","any_block":"live","table_row":"16r (row 16 #2) | none","applies":true,"action":"wait at most 5 min, then stop `x16-busy`","texts":["x16-busy"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"none","context":"B","any_block":"any","table_row":"16r (row 16 #2) | none","applies":true,"action":"the call exited non-zero: stop `x16-call`, short path. Exit 0, then none: stop `x16-cnr`; never again","texts":["x16-call","x16-cnr"],"sends":[],"never_again":true},{"read":"16r","step":"row 16","answer":"none","context":"C","any_block":"any","table_row":"16r (row 16 #2) | none","applies":true,"action":"stop `x16-cnr`; never again","texts":["x16-cnr"],"sends":[],"never_again":true},{"read":"16r","step":"row 16","answer":"live","context":"A","any_block":"any","table_row":"16r | live","applies":true,"action":"poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit`","texts":["x16-limit"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"live","context":"B","any_block":"any","table_row":"16r | live","copied_from":"A","applies":true,"action":"poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit`","texts":["x16-limit"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"live","context":"C","any_block":"any","table_row":"16r | live","copied_from":"A","applies":true,"action":"poll (row 16 #3) until D - 0:20; at the limit stop `x16-limit`","texts":["x16-limit"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"ended","context":"A","any_block":"any","table_row":"16r | ended","applies":true,"action":"row 17, then 18a","texts":[],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"ended","context":"B","any_block":"any","table_row":"16r | ended","copied_from":"A","applies":true,"action":"row 17, then 18a","texts":[],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"ended","context":"C","any_block":"any","table_row":"16r | ended","copied_from":"A","applies":true,"action":"row 17, then 18a","texts":[],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"cut","context":"A","any_block":"any","table_row":"16r | cut","applies":true,"action":"`x16-cut` (R20), no bites, rows 19a-24","texts":["x16-cut"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"cut","context":"B","any_block":"any","table_row":"16r | cut","copied_from":"A","applies":true,"action":"`x16-cut` (R20), no bites, rows 19a-24","texts":["x16-cut"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"cut","context":"C","any_block":"any","table_row":"16r | cut","copied_from":"A","applies":true,"action":"`x16-cut` (R20), no bites, rows 19a-24","texts":["x16-cut"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"none","context":"A","any_block":"none","table_row":"18r (row 18 #1) | none","applies":true,"action":"row 18a, then send row 18 #1","texts":[],"sends":["run 18 #1"],"never_again":false},{"read":"18r","step":"row 18","answer":"none","context":"A","any_block":"live","table_row":"18r (row 18 #1) | none","applies":true,"action":"wait at most 5 min, then stop `x18-busy`","texts":["x18-busy"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"none","context":"B","any_block":"any","table_row":"18r (row 18 #1) | none","applies":true,"action":"the call exited non-zero: `x18-call`, rows 19a-24. Exit 0, then none: `x18-cnr`, rows 19a-24; never again","texts":["x18-call","x18-cnr"],"sends":[],"never_again":true},{"read":"18r","step":"row 18","answer":"none","context":"C","any_block":"any","table_row":"18r (row 18 #1) | none","applies":true,"action":"`x18-cnr`, rows 19a-24; never again","texts":["x18-cnr"],"sends":[],"never_again":true},{"read":"18r","step":"row 18","answer":"live","context":"A","any_block":"any","table_row":"18r | live","applies":true,"action":"poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`","texts":["x18-limit"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"live","context":"B","any_block":"any","table_row":"18r | live","copied_from":"A","applies":true,"action":"poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`","texts":["x18-limit"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"live","context":"C","any_block":"any","table_row":"18r | live","copied_from":"A","applies":true,"action":"poll until 15 min after the call or D - 0:20, whichever comes first; at the limit stop `x18-limit`","texts":["x18-limit"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"ended","context":"A","any_block":"any","table_row":"18r | ended","applies":true,"action":"row 19a","texts":[],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"ended","context":"B","any_block":"any","table_row":"18r | ended","copied_from":"A","applies":true,"action":"row 19a","texts":[],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"ended","context":"C","any_block":"any","table_row":"18r | ended","copied_from":"A","applies":true,"action":"row 19a","texts":[],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"cut","context":"A","any_block":"any","table_row":"18r | cut","applies":true,"action":"`x18-cut`, rows 19a-24","texts":["x18-cut"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"cut","context":"B","any_block":"any","table_row":"18r | cut","copied_from":"A","applies":true,"action":"`x18-cut`, rows 19a-24","texts":["x18-cut"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"cut","context":"C","any_block":"any","table_row":"18r | cut","copied_from":"A","applies":true,"action":"`x18-cut`, rows 19a-24","texts":["x18-cut"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"none","context":"A","any_block":"none","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"send row 19 #1","texts":[],"sends":["run 19 #1"],"never_again":false},{"read":"19r","step":"row 19","answer":"none","context":"A","any_block":"live","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"wait at most 5 min, then stop `x19-busy`","texts":["x19-busy"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"none","context":"B","any_block":"any","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"stop `x19-cnr`; never again","texts":["x19-cnr"],"sends":[],"never_again":true},{"read":"19r","step":"row 19","answer":"none","context":"C","any_block":"any","table_row":"19r (row 19 #1, #2) | none","applies":true,"action":"stop `x19-cnr`; never again","texts":["x19-cnr"],"sends":[],"never_again":true},{"read":"19r","step":"row 19","answer":"live","context":"A","any_block":"any","table_row":"19r | live","applies":true,"action":"poll until D - 0:10; at the limit stop `x19`","texts":["x19"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"live","context":"B","any_block":"any","table_row":"19r | live","copied_from":"A","applies":true,"action":"poll until D - 0:10; at the limit stop `x19`","texts":["x19"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"live","context":"C","any_block":"any","table_row":"19r | live","copied_from":"A","applies":true,"action":"poll until D - 0:10; at the limit stop `x19`","texts":["x19"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"ended","context":"A","any_block":"any","table_row":"19r | ended","applies":true,"action":"row 20","texts":[],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"ended","context":"B","any_block":"any","table_row":"19r | ended","copied_from":"A","applies":true,"action":"row 20","texts":[],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"ended","context":"C","any_block":"any","table_row":"19r | ended","copied_from":"A","applies":true,"action":"row 20","texts":[],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"cut","context":"A","any_block":"any","table_row":"19r | cut","applies":true,"action":"`run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19`","texts":["x19"],"sends":["run 19 #2"],"never_again":false},{"read":"19r","step":"row 19","answer":"cut","context":"B","any_block":"any","table_row":"19r | cut","copied_from":"A","applies":true,"action":"`run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19`","texts":["x19"],"sends":["run 19 #2"],"never_again":false},{"read":"19r","step":"row 19","answer":"cut","context":"C","any_block":"any","table_row":"19r | cut","copied_from":"A","applies":true,"action":"`run-collect-2.out absent`, any-block none and now at most D - 0:20: send row 19 #2 (R14); else stop `x19`","texts":["x19"],"sends":["run 19 #2"],"never_again":false},{"read":"10r","step":"row 10","answer":"could-not-read","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"10r","step":"row 10","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x10`","by":"R23: could-not-read","texts":["x10"],"sends":[],"never_again":false},{"read":"10r","step":"row 10","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x10`","by":"R23: could-not-read","texts":["x10"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x12-cnr`","by":"R23: could-not-read","texts":["x12-cnr"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x12-cnr`","by":"R23: could-not-read","texts":["x12-cnr"],"sends":[],"never_again":false},{"read":"12r","step":"row 12","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x12-cnr`","by":"R23: could-not-read","texts":["x12-cnr"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x13`","by":"R23: could-not-read","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x13`","by":"R23: could-not-read","texts":["x13"],"sends":[],"never_again":false},{"read":"13r","step":"row 13","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x13`","by":"R23: could-not-read","texts":["x13"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 14","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"live","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"cut","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"none","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"could-not-read","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 15","answer":"live","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"cut","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"none","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15","answer":"live","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"cut","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"none","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15","answer":"could-not-read","context":"C","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 15b","answer":"move-cut","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"live","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"cut","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"ended","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"none","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: an answer a cell does not list is could-not-read"},{"read":"14r","step":"row 15b","answer":"could-not-read","context":"A","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 15b","answer":"move-cut","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"live","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"cut","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"ended","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"none","context":"B","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"move-cut","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"live","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"cut","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"ended","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"none","context":"C","any_block":"any","applies":true,"action":"could-not-read (an answer a cell does not list), then stop `x14-cnr`","by":"R23: an answer a cell does not list is could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 15b","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x14-cnr`","by":"R23: could-not-read","texts":["x14-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19a-cnr`","by":"R23: could-not-read; X14-19A","texts":["x19a-cnr"],"sends":[],"never_again":false},{"read":"14r","step":"row 19a","answer":"could-not-read","context":"B","any_block":"any","applies":false,"action":"\u2014","by":"R23: could-not-read"},{"read":"14r","step":"row 19a","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19a-cnr`","by":"R23: could-not-read; X14-19A","texts":["x19a-cnr"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x16-cnr`","by":"R23: could-not-read","texts":["x16-cnr"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x16-cnr`","by":"R23: could-not-read","texts":["x16-cnr"],"sends":[],"never_again":false},{"read":"16r","step":"row 16","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x16-cnr`","by":"R23: could-not-read","texts":["x16-cnr"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x18-cnr`","by":"R23: could-not-read","texts":["x18-cnr"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x18-cnr`","by":"R23: could-not-read","texts":["x18-cnr"],"sends":[],"never_again":false},{"read":"18r","step":"row 18","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x18-cnr`","by":"R23: could-not-read","texts":["x18-cnr"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"could-not-read","context":"A","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19-cnr`","by":"R23: could-not-read","texts":["x19-cnr"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"could-not-read","context":"B","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19-cnr`","by":"R23: could-not-read","texts":["x19-cnr"],"sends":[],"never_again":false},{"read":"19r","step":"row 19","answer":"could-not-read","context":"C","any_block":"any","applies":true,"action":"retried every 30 s inside the cell's limit (5 minutes where the row says \"the script's own\"), then stop `x19-cnr`","by":"R23: could-not-read","texts":["x19-cnr"],"sends":[],"never_again":false}],"texts":{"x10":{"text":"RS's key could not be set on LG. Delete LG, then RS."},"x12-busy":{"text":"Another r1.sh step is still running on RS, so bring-up was not started. Delete LG, then RS."},"x12-cnr":{"text":"RS's bring-up state could not be read. Delete LG, then RS."},"x12-limit":{"text":"Bring-up was still running on RS after 10 minutes, so the run did not go on. Delete LG, then RS.","new":true},"x12-cut":{"text":"Bring-up was started on RS and ended without its end marker, so it is not started again. Delete LG, then RS."},"x12-other":{"text":"Bring-up failed; its output is kept on your laptop. Delete LG, then RS."},"x13":{"text":"LG's boot time could not be recorded. Delete LG, then RS."},"x14-busy":{"text":"Another r1.sh step is still running on RS, so the trial was not started. Delete LG, then RS."},"x14-cnr":{"text":"RS's trial state could not be read; the counted run did not start. Delete LG, then RS."},"x14-cut":{"text":"The trial was started on RS and ended without its end marker; the counted run did not start. Delete LG, then RS."},"x14-movecut":{"text":"The trial's files were only partly moved aside; the counted run did not start. Delete LG, then RS."},"x14-p1":{"text":"The trial tripped the P1 drop rule. Its numbers are in the results for the advisor's reading. The counted run did not start, and nothing in the probe changes before your answer. Delete LG, then RS."},"x14-other":{"text":"The trial probe failed; the counted run did not start. Delete LG, then RS."},"x15":{"text":"The trial's files could not be moved aside; the counted run did not start. Delete LG, then RS."},"x15b":{"text":"The trial's files could not be packed; the counted run did not start. Delete LG, then RS."},"x16-busy":{"text":"Another r1.sh step is still running on RS, so the server chain was not started. Delete LG, then RS, by your README times."},"x16-call":{"text":"The server chain could not be started. Delete LG, then RS, by your README times."},"x16-cnr":{"text":"RS's server chain state could not be read. Delete LG, then RS, by your README times."},"x16-limit":{"text":"The server chain was still running on RS when collect had to start, so nothing was collected. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","new":true},"x16-cut":{"text":"The server chain stopped on RS without its end marker; no bites were run, and the rest is collected.","ruling":"R20"},"x18-busy":{"text":"Another r1.sh step is still running on RS, so the bites chain was not started. Delete LG, then RS, by your README times."},"x18-call":{"text":"The bites could not be started; the rest is collected."},"x18-cnr":{"text":"RS's bites state could not be read; the rest is collected."},"x18-limit":{"text":"The bites chain was still running on RS when collect had to start, so nothing was collected. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","new":true},"x18-cut":{"text":"The bites chain stopped on RS without its end marker; the rest is collected."},"x19-busy":{"text":"Another r1.sh step is still running on RS, so collect was not started. Delete LG, then RS, by your README times."},"x19-cnr":{"text":"RS's collect state could not be read. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."},"x19":{"text":"Collect did not finish on RS. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."},"x19a":{"text":"Trial files are still in the judged folder, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report."},"x19a-cnr":{"text":"RS's trial state could not be read before collect, so collect was not run. Delete LG, then RS, by your README times; RS's results are then lost, and that goes in the report.","new":true,"ruling":"X14-19A"}},"limits":{"live":{"12r":"10 min","14r":"25 + 5 min","16r":"until D - 0:20","18r":"15 min or D - 0:20","19r":"until D - 0:10"},"could_not_read":"5 min where \"the script's own\"","retry":"every 30 s","counted_from":{"A":{"reads":["12r","14r","18r"],"from":"this start's first read of that step","also":"18r's D - 0:20 cap still applies. After the wait, the row's fit gate (14a, 16a or 18a) is checked again before the next send, as R12 says, so a long wait cannot push the counted chain past D."},"B":"this start's send","C":"the journal's send time"},"source":["12r 10 min; 14r 25 + 5 min; 16r until D - 0:20; 18r 15 min or D - 0:20; 19r until D - 0:10; could-not-read 5 min where \"the script's own\".","Limits count from this start's send in B, and from the journal's send time in C.","in context A, the 12r, 14r and 18r `live` limits count from this start's first read of that step. 18r's D - 0:20 cap still applies. After the wait, the row's fit gate (14a, 16a or 18a) is checked again before the next send, as R12 says, so a long wait cannot push the counted chain past D."]}}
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
# <clone>\.gate\npt-results-raw (U1's <run>: its results\ is what he may send once rows 22 to 24 have run, its raw\
# is never sent), the SSH config and its known_hosts in <clone>\.gate\npt-run-ssh, and the journal beside the
# results, outside both. .gate is ignored by git; the script's own folder is a tracked path in his clone of a public
# repository, so nothing is ever written there.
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
    Results = [System.IO.Path]::Combine($run, 'results')
    Raw = [System.IO.Path]::Combine($run, 'raw')
    SshDir = $ssh
    SshConfig = [System.IO.Path]::Combine($ssh, 'config')
    KnownHosts = [System.IO.Path]::Combine($ssh, 'known_hosts')
    Journal = [System.IO.Path]::Combine($gate, 'npt-run-journal.txt')
  }
}

# ---- the one native-call wrapper: Windows OpenSSH by its full path, with the run's -F config ---------------------

# Runs one command on a host of the run's ssh_config. Its stdout comes back as lines and its exit status as Status;
# its stderr is not redirected (5.1 would turn it into error records: P6), so it reaches his console as ssh writes it.
function Invoke-Native {
  param([Parameter(Mandatory = $true)][string]$HostAlias, [Parameter(Mandatory = $true)][string]$Command)
  $out = & $script:SshExe -F $script:Paths.SshConfig $HostAlias $Command
  $status = $LASTEXITCODE
  $lines = @()
  if ($null -ne $out) { $lines = @($out | Microsoft.PowerShell.Core\ForEach-Object { [string]$_ }) }
  return [pscustomobject]@{ Status = $status; Lines = $lines }
}

# ---- the journal: a send is journalled before it goes out (N14's journal; the lock is U4's) ----------------------
# One line per event, five fields joined by a tab: the UTC time, this start's id, the kind (start, sent, done, stop),
# the key (a command key, or the mode for a start) and a detail. A cut or unreadable line stops the reading: it never
# reads as "never sent".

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
    if ($ok -and ($f[2] -ceq 'sent' -or $f[2] -ceq 'done')) { $ok = $f[3] -cmatch '^(run [0-9a-z]+|PF\d+) #\d+$' }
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
    [Parameter(Mandatory = $true)][string]$StartId
  )
  if (-not $script:Commands.Contains($Key)) { throw ('No embedded command has the key ' + $Key + '.') }
  Add-JournalLine -Path $JournalPath -StartId $StartId -Kind 'sent' -Key $Key
  $r = Invoke-Native -HostAlias $HostAlias -Command $Command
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
    $r = Invoke-Native -HostAlias $HostAlias -Command $Command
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

# ---- the modes (U4: run; U5: preflight and replay) -----------------------------------------------------------------

function Invoke-RunMode {
  $script:Paths = Get-RunPaths -ScriptPath $script:ScriptPath
  throw 'run is not built yet (U4): it stopped before contacting any machine.'
}
function Invoke-PreflightMode {
  throw 'preflight is not built yet (U5): it stopped before contacting any machine.'
}
function Invoke-ReplayMode {
  throw 'replay is not built yet (U5): it stopped before contacting any machine.'
}

$Reads = Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject $ReadsJson
switch ($Mode) {
  'run' { Invoke-RunMode }
  'preflight' { Invoke-PreflightMode }
  'replay' { Invoke-ReplayMode }
}
