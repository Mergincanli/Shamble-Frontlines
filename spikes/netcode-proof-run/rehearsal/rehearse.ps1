# The rehearsal's laptop (rehearse.sh starts it, once per case): r1-run.ps1's own functions, read from the file and never
# copied, run through its own run loop (Invoke-RunMode) against the two machines rehearse.sh made. Each program call is
# recorded in <Work>/<Case>/calls.jsonl; the result and the ruling's checks (R94) go beside it, however the run ends.
# -Case assemble starts nothing: it puts the finished cases of <Done> together. Exit 0 when every check passed.
param(
  [Parameter(Mandatory = $true)][string]$Case,
  [Parameter(Mandatory = $true)][string]$Done,
  [Parameter(Mandatory = $true)][string]$Work,
  [Parameter(Mandatory = $true)][string]$Repo,
  [Parameter(Mandatory = $true)][string]$RS,
  [Parameter(Mandatory = $true)][string]$LG,
  [Parameter(Mandatory = $true)][string]$Full,
  [Parameter(Mandatory = $true)][string]$Node
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$Cases = 'on-time', 'lost-before', 'lost-after', 'rerun', 'rerun-before', 'rerun-after', 'rs-away', 'no-key', 'other-host-key', 'lg-down'
$Sends = 'run 12 #2', 'run 14 #2', 'run 16 #2', 'run 18 #1', 'run 19 #1', 'run 19 #2'
$StoodIn = @(
  'rows 0 to 2: row 0 checks the frozen files, reads vms.txt and takes the lock only (no Windows here); row 1''s DNS answer and rows 1a and 2''s typing are given; row 2''s key read, its known_hosts and the journal are the script''s own',
  'ssh, scp, ssh-keygen and node: Linux''s, not Windows''; ping.exe: a small stand-in that sends real ICMP echoes and prints in ping.exe''s English form; PowerShell 7 on Linux, not 5.1',
  'on RS and LG: ip, ping, tc, modprobe, dig, tcpdump, systemctl (it really reloads sshd and really moves the affinities) and systemd-run (it only runs the command): not in this container, so small files at the real paths',
  'the first boot''s two internet parts: the clone is this repository''s commit Y (git archive), the build is the real binaries built here; the page''s dist is a placeholder, its checksums the expected list''s own',
  'S14''s probe (this kernel has no netem): s14.test.mjs''s own fixture formulas; npt-s14 itself and compare.py are the real ones',
  'r1.sh is the real one everywhere, with one added line: it writes each of its own starts into /var/lib/npt/r1-starts.log on RS',
  'check 4''s lost calls: an ssh stand-in takes the one try of each retried call; it gives 255 without calling RS (before), or runs the real ssh, drops its answer and gives 255 (after); the 30 s waits are the script''s own and real'
)
$RowNotes = [ordered]@{
  '3' = 'real cat, grep and date; the role file and the boot time are the harness''s, and Ubuntu''s version is this container''s'
  '4' = 'the frozen first boot''s own log; its clone and its build were swapped, so its times are not the day''s'
  '6' = 'real wrapper and sudoers; the user data file and both clones'' HEAD were put there by the harness'
  '7' = 'real npt-ctl, sshd -T and nft, on the frozen yaml''s files, put there by the harness; systemctl is stood in for (it reloads the real sshd)'
  '8' = 'real, through RS''s sshd'
  '9' = 'real wrappers, sudo and sudoers; the build log, the role file, the version, the user and the user data as at rows 3, 4 and 6'
  '10' = 'real'
  '11' = 'real curl; there is no way to the internet from LG here'
  '12' = 'real r1.sh bringup with the real room; the harness''s: dist.sha256 and both Hetzner firewalls (nft rules made from ops/firewall); stood in for: ip, ping, systemctl, systemd-run'
  '13' = 'real r1.sh lg-boot; LG''s boot time is the harness''s'
  '14' = 'real r1.sh probe (npt-server''s probe mode on RS, npt-load on LG), cut short'
  '14s' = 'real tar and sha256sum'
  '15' = 'real'
  '15b' = 'real tar and sha256sum'
  '16' = 'real chain: headers, probe, calibrate, starts, ds-selftest (npt-load''s 48 bots on LG), cut short; s14''s data by formula'
  '17' = 'real ICMP echoes; ping.exe''s wording is stood in for'
  '18' = 'real chain at its own length: the bites build of npt-server'
  '19a' = 'real'
  '19' = 'real r1.sh collect with the real npt-judge, over short logs and s14''s made data'
  '20' = 'real sha256sum'
  '20m' = 'real tar and sha256sum'
  '21' = 'real scp'
  '22' = 'the frozen redact-check.mjs'
  '23' = 'the frozen redact-check.mjs'
  '24' = 'the script''s own archive, checked with tools/check-results.mjs'
}
# Reply keys whose passing answer comes from a part the harness made, put there or cut short: typed, though the call and
# the programs in it are real. Every other key that a case's real answer passed is `rehearsal`: there the row judges the
# real program's own form alone.
$Ours = @(
  @(' cat /etc/npt/role$', 'the role file was put there by the harness''s cloud-init, from the frozen yaml'),
  @(' grep btime /proc/stat', 'the boot time is the harness''s own (--boot); only the form is the kernel''s'),
  @('/bringup/steps\.log$', 'the frozen first boot''s own log, but the harness swapped its clone and its build: `build done` after seconds'),
  @(' sudo -n /usr/local/sbin/npt-userdata \| base64', 'the wrapper is real; the user data file was put there by the harness'),
  @(' sudo -n /usr/local/sbin/npt-userdata head$', 'the wrapper is real; both clones'' HEAD was written by the harness'),
  @(' \. /etc/os-release; echo \$VERSION_ID$', 'this container''s own Ubuntu 24.04, not Hetzner''s image; only the form is Ubuntu''s'),
  @(' sudo -n /usr/local/sbin/npt-ctl peers ', 'npt-ctl, sshd -T and nft are real; the sshd settings and the ruleset they print were put there by the harness''s cloud-init, from the frozen yaml'),
  @(' id -nG$','the user npt was made by the harness, in its own group only; the first boot had nothing to take away'),
  @('echo read 12r: \$a$', 'bring-up is real, but the page''s checksums it compares were put there by the harness, and both Hetzner firewalls are its own nft rules'),
  @('echo read 14r: \$a$', 'the probe is real but cut short (60000 packets, not 1000000), and row 14 passes on its results'),
  @('echo read 16r: \$a$', 'the chain is real but its blocks are cut short, so not that it ends before the limit'),
  @('echo read 19r: \$a$', 'collect is real, but over short logs and S14''s made data, so not that it ends before the limit'),
  @('^ping$', 'ping.exe''s wording is stood in for; the echoes are real'),
  @('/r1/s14/', 'S14''s data is made by formula: no netem here')
)
function Get-Ours { param([Parameter(Mandatory = $true)][string]$Key) foreach ($x in $script:Ours) { if ($Key -cmatch $x[0]) { return 'typed: ' + $x[1] } }; return '' }
function Read-Lines { param([Parameter(Mandatory = $true)][string]$Path) return ,[string[]]@(if ([System.IO.File]::Exists($Path)) { [System.IO.File]::ReadAllLines($Path) }) }

# ---- the finished cases, put together ----
if ($Case -ceq 'assemble') {
  $o = [System.Collections.Generic.List[string]]::new()
  $checks = [System.Collections.Generic.List[string]]::new()
  $answers = [ordered]@{}
  $body = [System.Collections.Generic.List[string]]::new()
  $ran = [ordered]@{}   # which script each case ran on
  $others = @([System.IO.Directory]::GetDirectories([System.IO.Path]::GetDirectoryName($Done), 'done-*') | Where-Object { $_ -cne $Done })
  foreach ($c in $Cases) {
    # This script's own run of the case, else the newest run of it on another script.
    $dir = @(foreach ($d in @($Done) + $others) { $x = [System.IO.Path]::Combine($d, $c); if ([System.IO.File]::Exists([System.IO.Path]::Combine($x, 'result.txt'))) { $x } })
    if ($dir.Count -eq 0) { $checks.Add('9 NOT RUN: case ' + $c); continue }
    $dir = @($dir | Sort-Object -Property { [System.IO.Path]::GetDirectoryName($_) -ceq $Done }, { [System.IO.File]::GetLastWriteTimeUtc([System.IO.Path]::Combine($_, 'result.txt')) } -Descending)[0]
    $r = Read-Lines -Path ([System.IO.Path]::Combine($dir, 'result.txt'))
    $sha = [System.Text.RegularExpressions.Regex]::Match($r[0], 'SHA-256 ([0-9a-f]{64})').Groups[1].Value
    if (-not $ran.Contains($sha)) { $ran[$sha] = @() }
    $ran[$sha] += $c
    foreach ($l in (Read-Lines -Path ([System.IO.Path]::Combine($dir, 'checks.txt')))) { $checks.Add($l + ' [script ' + $sha.Substring(0, 8) + ']') }
    $body.Add('')
    $body.Add('==== case ' + $c + ' ' + ('=' * (100 - $c.Length)))
    # A case run by an older copy of this file carries the rows' notes on its own lines: they are printed once, above.
    foreach ($l in $r) { $body.Add(($l -creplace '^(row [0-9a-z]+: [^;]+; [^;]+); .*$', '$1' -creplace '^(One line per row: .* took\)); .*$', '$1.')) }
    # The keys are those of this script's own walk; a case on another script answers only a key of the same text.
    $f = [System.IO.Path]::Combine($dir, 'answers.json')
    if (-not [System.IO.File]::Exists($f)) { continue }
    $own = [System.IO.Path]::GetDirectoryName($dir) -ceq $Done
    foreach ($p in (ConvertFrom-Json -InputObject ([System.IO.File]::ReadAllText($f))).PSObject.Properties) {
      if ($own -and -not $answers.Contains($p.Name)) { $answers[$p.Name] = [string]$p.Value }
      elseif ($answers.Contains($p.Name) -and [string]$p.Value -ceq 'rehearsal') { $answers[$p.Name] = 'rehearsal' }
    }
  }
  if ($answers.Count -eq 0) { throw 'The case on-time has not run on this script.' }
  foreach ($k in @($answers.Keys)) { $x = Get-Ours -Key $k; if ($x.Length -gt 0) { $answers[$k] = $x } }
  $o.Add('The rehearsal of r1-run.ps1, rows 3 to 25. Which script each case ran on, by its SHA-256:')
  foreach ($s in $ran.Keys) { $o.Add('  ' + $s + ': ' + ($ran[$s] -join ', ')) }
  $o.Add('')
  $o.Add('The ruling''s six checks (R94), each from the cases below:')
  foreach ($l in ($checks | Sort-Object -Stable -Property { $_.Substring(0, 1) })) { $o.Add('check ' + $l) }
  $nt = @(foreach ($v in $answers.Values) { if ($v -cne 'rehearsal') { $v } }).Count
  $o.Add('')
  $o.Add('answers.json: ' + $answers.Count + ' reply keys of the on-time walk from row 3 on: ' + ($answers.Count - $nt) + ' rehearsal, ' + $nt + ' typed')
  $o.Add('')
  $o.Add('What was real in each row, and what was not (rows 5, 17b and 25 are the script''s own alone):')
  foreach ($k in $RowNotes.Keys) { $o.Add('- row ' + $k + ': ' + $RowNotes[$k]) }
  $o.AddRange($body)
  $o.Add('')
  $o.Add('Stood in for, everywhere:')
  foreach ($l in $StoodIn) { $o.Add('- ' + $l) }
  [System.IO.File]::WriteAllText([System.IO.Path]::Combine($Done, 'answers.json'), (ConvertTo-Json -InputObject $answers -Depth 3) + "`n")
  [System.IO.File]::WriteAllText([System.IO.Path]::Combine($Done, 'result.txt'), ($o -join "`n") + "`n")
  foreach ($l in $o) { Microsoft.PowerShell.Utility\Write-Host $l }
  exit 0
}
if ($Cases -cnotcontains $Case) { throw ('No case ' + $Case) }
$Dir = [System.IO.Path]::Combine($Work, $Case)
$RunFolder = [System.IO.Path]::Combine($Work, 'laptop', 'clone', 'spikes', 'netcode-proof-run')
$ScriptPath = [System.IO.Path]::Combine($RunFolder, 'r1-run.ps1')

# ---- the script's own functions and data, from the file ----
$tokens = $null
$errors = $null
$ast = [System.Management.Automation.Language.Parser]::ParseFile($ScriptPath, [ref]$tokens, [ref]$errors)
if ($errors.Count -gt 0) { throw ('r1-run.ps1 does not parse: ' + $errors[0].Message) }
foreach ($f in $ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) { . ([scriptblock]::Create($f.Extent.Text)) }
$skip = '$ErrorActionPreference', '$ScriptPath', '$env:PATH', '$RunPath'
foreach ($s in $ast.EndBlock.Statements) {
  if ($s -is [System.Management.Automation.Language.AssignmentStatementAst] -and $skip -cnotcontains $s.Left.Extent.Text) { . ([scriptblock]::Create($s.Extent.Text)) }
}

# ---- what stands in on this side (each is printed in the result) ----
$Programs['ssh'] = '/usr/bin/ssh'
$Programs['scp'] = '/usr/bin/scp'
$Programs['ssh-keygen'] = '/usr/bin/ssh-keygen'
$Programs['node'] = $Node
$Programs['ping'] = [System.IO.Path]::Combine($Work, 'laptop', 'ping.exe')
function Invoke-Row0 {
  param([Parameter(Mandatory = $true)][object]$State)
  foreach ($f in @($script:Run.frozen)) {
    $h = Get-FileSha256 -Path (Get-FrozenPath -State $State -Path ([string]$f.path))
    if ([string]$h -cne [string]$f.sha256) { Stop-Row0 -Check ('a frozen file differs from the pinned commit: ' + [string]$f.name) }
  }
  $State.Vms = @(Read-Vms)
  if (-not (Lock-RunStart -Path $State.Paths.Lock)) { Stop-Row0 -Check 'another start of the script is running' }
}
function Invoke-Row1 {
  param([Parameter(Mandatory = $true)][object]$State)
  $State.RS = $script:RS
  $State.LG = $script:LG
}
# His typing: y at row 1a, and at row 2 the last eight characters of RS's own fingerprint, read on RS's console (here
# from the key file the first boot printed there).
function Read-OperatorLine {
  param([Parameter(Mandatory = $true)][string]$Prompt)
  if ($Prompt.StartsWith('Type y ', [System.StringComparison]::Ordinal)) { return 'y' }
  $issue = [System.IO.File]::ReadAllText([System.IO.Path]::Combine($script:Work, 'm', 'rs', 'up', 'etc', 'issue.d', '50-npt-hostkeys.issue'))
  return [System.Text.RegularExpressions.Regex]::Match($issue, 'SHA256:[A-Za-z0-9+/]{35}([A-Za-z0-9+/]{8}) ').Groups[1].Value
}

# ---- the recorder: every program call, in front of the script's own Invoke-Native ----
$RealNative = [scriptblock]::Create(${function:Invoke-Native}.ToString())
$Calls = [System.Collections.Generic.List[object]]::new()
$CallsFile = [System.IO.Path]::Combine($Dir, 'calls.jsonl')
$Lose = [System.Collections.Generic.List[string]]::new()   # the keys whose next try is lost (check 4)
$How = ''
# The key of an embedded command, by its text; two rows may send one text, so the row's own key comes first.
function Get-CommandKey {
  param([Parameter(Mandatory = $true)][string]$Text, [string]$Row = '')
  $first = ''
  foreach ($k in $script:Commands.Keys) {
    $p = [System.Text.RegularExpressions.Regex]::Escape([string]$script:Commands[$k])
    foreach ($v in 'RS', 'LG', 's', 'hostline') { $p = $p.Replace('<' + $v + '>', '.+') }
    if ($Text -cnotmatch ('^' + $p + '$')) { continue }
    if (([string]$k).StartsWith('run ' + $Row + ' #', [System.StringComparison]::Ordinal)) { return [string]$k }
    if ($first.Length -eq 0) { $first = [string]$k }
  }
  return $first
}
function Invoke-Native {
  param(
    [Parameter(Mandatory = $true)][string]$Program,
    [Parameter(Mandatory = $true)][AllowEmptyCollection()][string[]]$Arguments,
    [AllowNull()][object]$InputText = $null
  )
  $row = 'none'
  if ($null -ne $script:RunState) { $row = [string]$script:RunState.Row }
  $reply = $Program
  $key = ''
  if ($Program -ceq 'ssh' -and $Arguments.Count -ge 2) {
    $reply = $Arguments[$Arguments.Count - 2] + ' ' + $Arguments[$Arguments.Count - 1]
    if ($Arguments[$Arguments.Count - 2] -cne 'npt-fetch') { $key = Get-CommandKey -Text $Arguments[$Arguments.Count - 1] -Row $row }
  } elseif ($Program -ceq 'scp') { $reply = 'scp ' + $Arguments[$Arguments.Count - 2] }
  elseif ($Program -ceq 'node') { $key = 'redact-check' }
  $lost = ''
  if ($key.Length -gt 0 -and $script:Lose.Remove($key)) {
    $lost = $script:How
    $script:Programs['ssh'] = [System.IO.Path]::Combine($script:Work, 'laptop', 'ssh-lost-' + $lost)
  }
  $from = [System.DateTime]::UtcNow
  try { $r = & $script:RealNative -Program $Program -Arguments $Arguments -InputText $InputText } finally { $script:Programs['ssh'] = '/usr/bin/ssh' }
  $took = ([System.DateTime]::UtcNow - $from).TotalSeconds
  $c = [pscustomobject]@{ row = $row; key = $key; reply = $reply; start = $from.ToString('HH:mm:ss.fff'); at = [System.Math]::Round(($from - $script:began).TotalSeconds, 3); took = [System.Math]::Round($took, 3); status = $r.Status; lines = [string[]]@($r.Lines); lost = $lost }
  $script:Calls.Add($c)
  [System.IO.File]::AppendAllText($script:CallsFile, (Microsoft.PowerShell.Utility\ConvertTo-Json -InputObject $c -Compress -Depth 4) + "`n")
  return $r
}

# ---- the case: what happens to a machine or a call ----
function Invoke-Inside {
  param([Parameter(Mandatory = $true)][string]$Role, [Parameter(Mandatory = $true)][string[]]$Do)
  $p = [System.IO.File]::ReadAllText([System.IO.Path]::Combine($script:Work, 'm', $Role, 'pid')).Trim()
  $a = @('-t', $p, '-m', '-p', '-n', '-u', '-i', '-T', '-r', '-w', 'env', '-i', 'PATH=/usr/sbin:/usr/bin:/sbin:/bin', 'HOME=/root', 'bash', [System.IO.Path]::Combine($PSScriptRoot, 'rehearse.sh'), 'inside') + $Do
  $o = & /usr/bin/nsenter @a
  if ($LASTEXITCODE -ne 0) { throw ('inside ' + $Role + ': ' + ($Do -join ' ') + ' gave ' + $LASTEXITCODE) }
  return ,[string[]]@($o)
}
$what = @{
  'on-time' = 'a whole run; nothing is done to it'
  'rerun' = 'a second start, after a real collect was cut on RS'
  'rerun-before' = 'another start after a cut collect; 19 #2 is lost once before RS runs it'
  'rerun-after' = 'another start after a cut collect; 19 #2 is lost once after RS ran it'
  'lost-before' = 'a whole run; every retried call but 19 #2 is lost once before RS runs it'
  'lost-after' = 'a whole run; every retried call but 19 #2 is lost once after RS ran it'
  'no-key' = 'the laptop''s key is one RS does not know'
  'other-host-key' = 'RS shows another host key from row 3 on'
  'lg-down' = 'LG''s sshd is stopped for good as row 8 begins'
  'rs-away' = 'RS''s sshd is stopped for 40 s as row 8 begins (check 5); then, not one of the six checks, npt-load is killed on LG 30 s after row 14 begins, so that the run ends there over the short path'
}
$retried = @(@($Run.retry.calls) | Where-Object { $_ -cne 'run 19 #2' })
if ($Case.StartsWith('lost-', [System.StringComparison]::Ordinal)) { $How = $Case.Substring(5); $Lose.AddRange([string[]]$retried) }
$startsBefore = 0
if ('rerun', 'rerun-before', 'rerun-after' -ccontains $Case) {
  $null = Invoke-Inside -Role 'rs' -Do @('cut-collect')
  $startsBefore = @((Invoke-Inside -Role 'rs' -Do @('starts')) -cmatch ' collect$').Count
  if ($Case -cne 'rerun') { $How = $Case.Substring(6); $Lose.Add('run 19 #2') }
}
# What is done inside a machine as a row begins, in front of the script's own row.
$atRow = @{
  'rs-away' = @{ '8' = @('rs', 'sshd-away', '40'); '14' = @('lg', 'cut-load', '30') }
  'other-host-key' = @{ '3' = @('rs', 'host-key', 'other') }
  'lg-down' = @{ '8' = @('lg', 'sshd-stop') }
}
$hooks = @{}
if ($atRow.ContainsKey($Case)) { $hooks = $atRow[$Case] }
$realRows = @{}
foreach ($h in $hooks.Keys) {
  $realRows[$h] = [scriptblock]::Create((Get-Item -Path ('function:Invoke-Row' + $h)).ScriptBlock.ToString())
  Set-Item -Path ('function:Invoke-Row' + $h) -Value ([scriptblock]::Create('param([Parameter(Mandatory = $true)][object]$State)
$null = Invoke-Inside -Role $script:hooks[''' + $h + '''][0] -Do ([string[]]@($script:hooks[''' + $h + '''] | Select-Object -Skip 1))
& $script:realRows[''' + $h + '''] -State $State'))
}
$keyFile = [System.IO.Path]::Combine($Work, 'laptop', 'clone', '.gate', 'npt-run-ssh', 'npt_r1')
if ($Case -ceq 'no-key') {
  foreach ($x in '', '.pub') { [System.IO.File]::Move($keyFile + $x, $keyFile + '-kept' + $x) }
  & /usr/bin/ssh-keygen -q -t ed25519 -N '' -C laptop -f $keyFile
}

# ---- the run ----
$RunState = $null
$began = [System.DateTime]::UtcNow
$exit = Invoke-RunMode
$ended = [System.DateTime]::UtcNow
if ($Case -ceq 'no-key') { foreach ($x in '', '.pub') { [System.IO.File]::Move($keyFile + '-kept' + $x, $keyFile + $x, $true) } }
if ($Case -ceq 'other-host-key') { $null = Invoke-Inside -Role 'rs' -Do @('host-key', 'back') }

# ---- the result ----
$Out = [System.Collections.Generic.List[string]]::new()
$Checks = [System.Collections.Generic.List[string]]::new()
$bad = 0
function Out-Result { param([AllowEmptyString()][string]$Line) $script:Out.Add($Line) }
function Out-Check {
  param([Parameter(Mandatory = $true)][string]$Id, [Parameter(Mandatory = $true)][bool]$Ok, [Parameter(Mandatory = $true)][string]$Text)
  $w = 'PASS'
  if (-not $Ok) { $w = 'FAIL'; $script:bad++ }
  $script:Checks.Add($Id + ' ' + $w + ' (' + $script:Case + '): ' + $Text)
}
function Hide-Run { param([AllowEmptyString()][string]$Text) return $Text.Replace($script:Work, '<work>').Replace($script:Repo, '<worktree>') }
function Get-Calls { param([Parameter(Mandatory = $true)][string]$Key) return ,@(foreach ($c in $script:Calls) { if ($c.key -ceq $Key) { $c } }) }
function Get-Statuses { param([Parameter(Mandatory = $true)][string]$Key) return (@(foreach ($c in (Get-Calls -Key $Key)) { $c.status }) -join ', ') }
$lengths = 'the short pass: r1.sh''s lengths are cut (listed below)'
if ($Full -ceq 'yes') { $lengths = 'the full pass: r1.sh''s own lengths' }
Out-Result ('The rehearsal of r1-run.ps1 (SHA-256 ' + (Get-FileSha256 -Path $ScriptPath) + ')')
Out-Result ($what[$Case] + '; ' + $lengths)
Out-Result ($began.ToString('HH:mm') + ' UTC, ' + ($ended - $began).TotalMinutes.ToString('0.0') + ' min; Invoke-RunMode returned ' + $exit + '; the last row it was in: ' + $RunState.Row)
Out-Result ''
Out-Result 'One line per row: how it ended; its calls (seconds each took).'
$order = '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '14s', '15', '15b', '16', '17', '17b', '18', '19a', '19', '20m', '20', '21', '22', '23', '24', '25'
$missed = [System.Collections.Generic.List[string]]::new()
$notAsked = @('14s', '20m')                                                   # the short path's own rows
# A start after the server chain's call asks LG nothing, and 17 and 17b are an earlier start's (R75).
if ('rerun', 'rerun-before', 'rerun-after' -ccontains $Case) { $notAsked += '8', '9', '10', '11', '13', '17', '17b' }
foreach ($id in $order) {
  $mine = @(foreach ($c in $Calls) { if ($c.row -ceq $id) { $c } })
  $passed = $RunState.Done.Contains($id)
  if (-not $passed -and $notAsked -cnotcontains $id) { $missed.Add($id) }
  if (-not $passed -and $mine.Count -eq 0 -and $RunState.Row -cne $id) { continue }
  $end = 'did not pass'
  if ($passed) { $end = 'passed' } elseif ($RunState.Row -ceq $id) { $end = 'STOPPED' }
  $said = [System.Collections.Generic.List[string]]::new()
  $names = [System.Collections.Generic.List[string]]::new()
  foreach ($c in $mine) { $k = $c.key; if ($k.Length -eq 0) { $k = $c.reply.Split(' ')[0] }; if (-not $names.Contains($k)) { $names.Add($k) } }
  foreach ($k in $names) {
    $t = @(foreach ($c in $mine) { if ($c.key -ceq $k -or ($c.key.Length -eq 0 -and $c.reply.Split(' ')[0] -ceq $k)) { $c } })
    $x = '{0:0.0}' -f ($t | Measure-Object -Maximum -Property took).Maximum
    $n = @(foreach ($c in $t) { if ($c.status -eq 255) { $c } }).Count
    $s = $k + ' ' + $x + ' s'
    if ($t.Count -gt 1) { $s = $k + ' x' + $t.Count + ' at most ' + $x + ' s' }
    if ($n -gt 0) { $s += ' (' + $n + ' gave 255)' }
    $said.Add($s)
  }
  $w = 'no call'
  if ($said.Count -gt 0) { $w = $said -join ', ' }
  Out-Result ('row ' + $id + ': ' + $end + '; ' + $w)
}
Out-Result ('rows of 3 to 25 not passed: ' + $(if ($missed.Count -eq 0) { 'none' } else { $missed -join ', ' }))
Out-Result ''
Out-Result 'The detached starts: each must return at once while its block still runs (the next read says live).'
$slow = [System.Collections.Generic.List[string]]::new()
$fast = [System.Collections.Generic.List[string]]::new()
for ($i = 0; $i -lt $Calls.Count; $i++) {
  $c = $Calls[$i]
  if ($Sends -cnotcontains $c.key) { continue }
  $id = [System.Text.RegularExpressions.Regex]::Match($c.key, '^run \d+').Value + 'r #1'
  $says = @(for ($j = $i + 1; $j -lt $Calls.Count; $j++) { if ($Calls[$j].key -ceq $id -and $Calls[$j].status -eq 0) { @($Calls[$j].lines)[@($Calls[$j].lines).Count - 1] -creplace '^read \d+r: ', '' } })
  $runs = [System.Collections.Generic.List[string]]::new()
  foreach ($s in $says) { if ($runs.Count -eq 0 -or $runs[$runs.Count - 1] -cne $s) { $runs.Add($s) } }
  $tag = ''
  if ($c.lost.Length -gt 0) { $tag = ' (this try was lost ' + $c.lost + ')' }
  Out-Result ($c.key + ': sent ' + $c.start + ', back after ' + $c.took + ' s, exit ' + $c.status + $tag + '; the reads after it: ' + ($runs -join ', then '))
  if ($c.took -lt 10 -and $c.status -eq 0 -and $runs.Count -ge 2 -and $runs[0] -ceq 'live' -and $runs[1] -ceq 'ended') { $fast.Add($c.key + ' ' + $c.took + ' s') } else { $slow.Add($c.key) }
}
Out-Result ''
Out-Result 'What the screen showed:'
foreach ($l in $Printed) { Out-Result ('  ' + (Hide-Run $l)) }
foreach ($l in $ConsoleOnly) { Out-Result ('  (console only) ' + (Hide-Run $l)) }

# The results file, by the container's own checker.
$accepted = $false
$said = 'no results file'
$summary = @()
if ($null -ne $RunState.Archive) {
  $chk = & $Node ([System.IO.Path]::Combine($RunFolder, 'tools', 'check-results.mjs')) results $RunState.Archive 2>&1
  $accepted = $LASTEXITCODE -eq 0
  $said = 'check-results.mjs exit ' + $LASTEXITCODE
  Out-Result ''
  Out-Result ('check-results.mjs on the results file: exit ' + $LASTEXITCODE)
  foreach ($l in @($chk)) { Out-Result ('  ' + (Hide-Run ([string]$l))) }
  $summary = Read-Lines -Path ([System.IO.Path]::Combine($RunState.Results, 'summary.txt'))
  Out-Result ''
  Out-Result 'summary.txt in it (the trial''s lines only in case on-time):'
  foreach ($l in $summary) { if ($Case -ceq 'on-time' -or -not $l.StartsWith('trial: ', [System.StringComparison]::Ordinal)) { Out-Result ('  ' + $l) } }
}

# ---- the ruling's checks (R94) ----
$last = ''
if ($Printed.Count -gt 0) { $last = $Printed[$Printed.Count - 1] }
$whole = $exit -eq 0 -and $missed.Count -eq 0 -and $last -ceq (Get-RowText -Row '25') -and $accepted
$wholeText = 'Invoke-RunMode returned ' + $exit + ', rows not passed: ' + $(if ($missed.Count -eq 0) { 'none' } else { $missed -join ', ' }) + ', last line ''' + $last.Split('.')[0] + '.'', ' + $said
$starts = Invoke-Inside -Role 'rs' -Do @('starts')
if ($Case -ceq 'on-time') {
  Out-Check -Id '1' -Ok $whole -Text $wholeText
  $six = @($summary -clike 'IPv6 fetch from LG: *')
  $real = @(foreach ($c in (Get-Calls -Key 'run 11 #1')) { 'exit ' + $c.status + ', stdout ''' + ($c.lines -join ' / ') + '''' }) -join '; '
  Out-Check -Id '2' -Ok ($six.Count -eq 1 -and ($six[0] -ceq 'IPv6 fetch from LG: 000' -or $six[0] -ceq 'IPv6 fetch from LG: no answer') -and $RunState.Done.Contains('12')) -Text ('LG''s real answer: ' + $real + '; summary.txt: ''' + ($six -join ' / ') + '''; the run went on')
  Out-Check -Id '3' -Ok ($slow.Count -eq 0 -and $fast.Count -eq 5) -Text ('back in: ' + ($fast -join ', ') + '; each read said live, then ended; not so: ' + $(if ($slow.Count -eq 0) { 'none' } else { $slow -join ', ' }))
}
# One retried call: lost once, tried again at least 30 s later, answered.
function Test-Lost {
  param([Parameter(Mandatory = $true)][string]$Key)
  $c = Get-Calls -Key $Key
  if ($c.Count -ne 2) { return $Key + ' was called ' + $c.Count + ' times' }
  if ($c[0].lost.Length -eq 0 -or $c[0].status -ne 255) { return $Key + ' was not lost' }
  if ($c[1].status -eq 255) { return $Key + ' was not answered' }
  if ($c[1].at - $c[0].at - $c[0].took -lt 29.9) { return $Key + ' was tried again too soon' }
  return ''
}
if ($Case.StartsWith('lost-', [System.StringComparison]::Ordinal)) {
  $wrong = @(foreach ($k in $retried) { $x = Test-Lost -Key $k; if ($x.Length -gt 0) { $x } })
  $not0 = @(foreach ($k in $retried) { $c = Get-Calls -Key $k; if ($c.Count -eq 2 -and $c[1].status -ne 0) { $k + ' exit ' + $c[1].status } })
  Out-Check -Id '4' -Ok ($whole -and $wrong.Count -eq 0) -Text ($wholeText + '; ' + ($retried.Count - $wrong.Count) + ' of ' + $retried.Count + ' calls lost once ' + $How + ' RS ran them, then answered at least 30 s later; not so: ' + $(if ($wrong.Count -eq 0) { 'none' } else { $wrong -join ', ' }) + '; second tries that gave another exit than 0: ' + $(if ($not0.Count -eq 0) { 'none' } else { $not0 -join ', ' }))
  # RS's own count: r1.sh's log of its starts, and its attempts files (the trial and the chain's probe are two).
  $n = [ordered]@{}
  foreach ($k in 'bringup', 'probe', 'chain server', 'chain-run server', 'headers', 'chain bites', 'chain-run bites', 'bites', 'collect') { $n[$k] = @($starts -cmatch ('^[0-9:]{8} ' + $k + '$')).Count }
  $once = $true
  foreach ($k in $n.Keys) { if ($n[$k] -ne $(if ($k -ceq 'probe') { 2 } else { 1 })) { $once = $false } }
  $at = Invoke-Inside -Role 'rs' -Do @('attempts')
  foreach ($l in $at) { if ($l -cne 'probe 2' -and $l -cnotmatch '^[a-z0-9-]+ 1$') { $once = $false } }
  Out-Check -Id '4' -Ok $once -Text ('on RS, r1.sh''s own log of its starts: ' + (@(foreach ($k in $n.Keys) { $k + ' ' + $n[$k] }) -join ', ') + '; its attempts files: ' + ($at -join ', ') + ' (probe is the trial and the chain''s own, two blocks)')
}
if ('rerun', 'rerun-before', 'rerun-after' -ccontains $Case) {
  $ran = @($starts -cmatch ' collect$').Count - $startsBefore
  $first = @(foreach ($c in (Get-Calls -Key 'run 19r #1')) { @($c.lines)[@($c.lines).Count - 1] })[0]
  $s = Get-Statuses -Key 'run 19 #2'
  $x = ''
  $lostText = 'none of its tries lost'
  if ($Case -ceq 'rerun') { if ($s -cne '0') { $x = 'more than one try' } } else { $x = Test-Lost -Key 'run 19 #2'; $lostText = 'lost once ' + $How + ' RS ran it' }
  Out-Check -Id '4' -Ok ($whole -and $first -ceq 'read 19r: cut' -and $x.Length -eq 0 -and $ran -eq 1) -Text ('19 #2, ' + $lostText + ': the first read said ''' + $first + '''; its tries gave ' + $s + '; collects started on RS after the cut one: ' + $ran + '; ' + $wholeText + ' (rows 8 to 11 and 13 skipped by R75)')
}
$err = [System.IO.File]::ReadAllText([System.IO.Path]::Combine($Dir, 'stderr.txt'))
$login = [string]$Run.script_texts.'x3-login'.text
if ($Case -ceq 'no-key' -or $Case -ceq 'other-host-key') {
  $words = 'Permission denied (publickey)'
  if ($Case -ceq 'other-host-key') { $words = 'Host key verification failed' }
  $s = Get-Statuses -Key 'run 3 #1'
  Out-Check -Id '6' -Ok ($exit -eq 1 -and $RunState.Row -ceq '3' -and $last -ceq $login -and $s -cmatch '^255(, 255)+$' -and $err.Contains($words)) -Text ('the run ended in row 3 with x3-login''s text: ' + ($last -ceq $login) + '; its first call''s tries gave ' + $s + ' (R89''s test 2 counts 3 tries, in a clock where a call takes no time); ssh said ''' + $words + '''')
}
if ($Case -ceq 'lg-down') {
  $s = Get-Calls -Key 'run 8 #1'
  $span = $s[$s.Count - 1].at - $s[0].at
  Out-Check -Id '6' -Ok ($exit -eq 1 -and $RunState.Row -ceq '8' -and $last -ceq (Get-RowText -Row '8') -and $s.Count -gt 1 -and @($s | Where-Object { $_.status -ne 255 }).Count -eq 0) -Text ('the run ended in row 8 with row 8''s text: ' + ($last -ceq (Get-RowText -Row '8')) + '; its call was tried ' + $s.Count + ' times in ' + [int]$span + ' s, each 255 from the real ssh (R89''s test 2 counts 11 tries, in a clock where a call takes no time)')
}
if ($Case -ceq 'rs-away') {
  $s = Get-Statuses -Key 'run 8 #1'
  Out-Check -Id '5' -Ok ($s -cmatch '^255(, 255)*, 0$' -and $RunState.Done.Contains('8') -and $RunState.Done.Contains('13')) -Text ('RS''s sshd away for 40 s: row 8''s call gave ' + $s + ' (the real ssh), row 8 passed and the run went on to row 14')
  $through = @(foreach ($id in '14s', '20m', '21', '22', '23', '24') { if ($RunState.Done.Contains($id)) { $id } })
  Out-Check -Id 'extra' -Ok ($exit -eq 1 -and $RunState.Row -ceq '14' -and $through.Count -eq 6 -and $accepted) -Text ('the short path after a stop at row 14: rows passed: ' + ($through -join ', ') + '; the last line: ''' + $last + '''; ' + $said)
}
Out-Result ''
foreach ($l in $Checks) { Out-Result ('check ' + $l) }

# The reply keys of the on-time walk from row 3 on, against the calls of a run that ended in Done (or, in rs-away, on
# the short path it is there for).
if ($exit -eq 0 -or $Case -ceq 'rs-away') {
  $js = 'import { readFileSync } from "node:fs"; import { join } from "node:path"; import { pathToFileURL } from "node:url"; const b = process.argv[1]; const { world } = await import(pathToFileURL(join(b, "tests", "walks.mjs")).href); const { base } = world(JSON.parse(readFileSync(join(b, "data", "commands.json"), "utf8"))); console.log(JSON.stringify(Object.entries(base().replies).map(([k, v]) => ({ k, v: v.map((x) => ({ status: x.status, lines: x.lines })) }))));'
  $typed = (& $Node '--input-type=module' '-e' $js $RunFolder | Out-String).Trim()
  [System.IO.File]::WriteAllText([System.IO.Path]::Combine($Dir, 'typed.json'), $typed)
  $walk = @(Microsoft.PowerShell.Utility\ConvertFrom-Json -InputObject $typed)
  $laptop = 'whoami', 'curl', 'npt-fetch exit', 'ssh-keygen'
  $answers = [ordered]@{}
  $typedWhy = @{
    'run 14s #1' = 'row 14s, a stop at rows 14 to 15b only: walk ''14: P1 trip'''
    'run 20m #1' = 'row 20m, the short path only: walk ''12: C5'''
    'run 19 #2' = 'row 19 after a cut collect: walk ''resume: 19 sent before, cut, re-run'''
    'scp npt-rs:/var/lib/npt/results/bringup.tar.gz' = 'row 21, the short path only: walk ''12: C5'''
    'scp npt-rs:/var/lib/npt/results/r1/probe/exit.txt' = 'row 21 after a stop at row 14, the trial not moved: walk ''14: P1 trip'''
  }
  foreach ($e in $walk) {
    $k = [string]$e.k
    if ($laptop -ccontains $k) { continue }
    $id = ''
    $sp = $k.IndexOf(' ')
    if ($k.StartsWith('npt-', [System.StringComparison]::Ordinal) -and $sp -gt 0) { $id = Get-CommandKey -Text $k.Substring($sp + 1) }
    # A call answers a key by its command (hostline's and lg-boot's values are each run's own) or by its scp source.
    $good = @(foreach ($c in $Calls) { if ($c.lost.Length -eq 0 -and ($c.reply -ceq $k -or ($id.Length -gt 0 -and $c.reply.StartsWith($k.Substring(0, $sp + 1), [System.StringComparison]::Ordinal) -and (Get-CommandKey -Text $c.reply.Substring($sp + 1)) -ceq $id))) { $c } })
    $x = Get-Ours -Key $k
    if ($x.Length -gt 0) { $answers[$k] = $x }
    elseif ($good.Count -gt 0) { $answers[$k] = 'rehearsal' }
    elseif ($typedWhy.ContainsKey($id)) { $answers[$k] = 'typed: ' + $typedWhy[$id] }
    elseif ($typedWhy.ContainsKey($k)) { $answers[$k] = 'typed: ' + $typedWhy[$k] }
    else { $answers[$k] = 'typed: not called in this case' }
  }
  [System.IO.File]::WriteAllText([System.IO.Path]::Combine($Dir, 'answers.json'), (Microsoft.PowerShell.Utility\ConvertTo-Json -InputObject $answers -Depth 3) + "`n")
  $extra = @(foreach ($c in $Calls) { if ($c.reply.StartsWith('scp ', [System.StringComparison]::Ordinal) -and -not $answers.Contains($c.reply)) { $c.reply } }) | Select-Object -Unique
  if (@($extra).Count -gt 0) { Out-Result ('copies the walk does not have: ' + (@($extra) -join ', ')) }
}
if ($Case -ceq 'on-time' -and $Full -cne 'yes') {
  Out-Result ''
  Out-Result 'r1.sh''s lengths, each swapped once in RS''s own copy, in every case:'
  foreach ($l in (Read-Lines -Path ([System.IO.Path]::Combine($Work, 'lengths')))) { $p = $l.Split('|'); Out-Result ('- ' + $p[0] + ' -> ' + $p[1]) }
}
[System.IO.File]::WriteAllText([System.IO.Path]::Combine($Dir, 'checks.txt'), ($Checks -join "`n") + "`n")
[System.IO.File]::WriteAllText([System.IO.Path]::Combine($Dir, 'result.txt'), ($Out -join "`n") + "`n")
foreach ($l in $Out) { Microsoft.PowerShell.Utility\Write-Host $l }
exit [int]($bad -gt 0)
