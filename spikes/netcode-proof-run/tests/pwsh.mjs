// PowerShell 7 (pwsh) for the frame's tests (tests/frame.test.mjs). His 4a put PowerShell 7.7.0 in this container,
// from Microsoft's repository. What a pwsh run shows is logic: the .ps1 parses, and its functions, loaded from their
// AST definitions (never through a mode), compute what they should. It does not show Windows PowerShell 5.1's
// behaviour: cmdlets, native argument passing and stderr differ there, and PF8, PF9 and his preflight show those.
// A test that needs pwsh fails when pwsh is missing: runPwsh throws, it never skips.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// NPT_PS1 names another copy of the .ps1 (a mutation run, to show a test bites); by default the real file.
export const PS1 = resolve(process.env.NPT_PS1 ?? join(dirname(fileURLToPath(import.meta.url)), "..", "r1-run.ps1"));
export const PWSH = process.env.NPT_PWSH ?? "pwsh";

// Every test script starts here: StrictMode and 'Stop', its input, and Out-Result (its output, as JSON, to a file).
const HEAD = String.raw`param([string]$Ps1, [string]$InPath, [string]$OutPath, [string]$Work)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$In = [System.IO.File]::ReadAllText($InPath) | ConvertFrom-Json
function Out-Result($o) { [System.IO.File]::WriteAllText($OutPath, (ConvertTo-Json -InputObject $o -Depth 40 -Compress)) }
$tokens = $null
$parseErrors = $null
$Ast = [System.Management.Automation.Language.Parser]::ParseFile($Ps1, [ref]$tokens, [ref]$parseErrors)
`;
// The .ps1's functions, defined from their AST definitions (the top-level ones only: a function defined inside
// another, as the replay's stand-ins are, is not), and its data: the generated block's assignments (U5 adds
// $PreflightJson and $ReplayJson, left as text: preflight parses them) and the program table, PATH's fixed value and the three screen
// lists; no other statement of it runs (not the N3 refusal, not N9, not the mode switch).
const LOAD = String.raw`if ($parseErrors.Count -gt 0) { throw ('r1-run.ps1 does not parse: ' + (($parseErrors | ForEach-Object { $_.Message }) -join '; ')) }
foreach ($f in $Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) { . ([scriptblock]::Create($f.Extent.Text)) }
foreach ($s in $Ast.EndBlock.Statements) {
  if ($s -is [System.Management.Automation.Language.AssignmentStatementAst] -and @('$Commands', '$ReadsJson', '$RunJson', '$PreflightJson', '$ReplayJson', '$Programs', '$RunPath', '$Printed', '$ConsoleOnly', '$PreflightPrinted') -contains $s.Left.Extent.Text) { . ([scriptblock]::Create($s.Extent.Text)) }
}
$Reads = ConvertFrom-Json -InputObject $ReadsJson
$Run = ConvertFrom-Json -InputObject $RunJson
`;

/** Runs `body` in pwsh after the head (and, unless load is false, the .ps1's functions and data); returns its result. */
export function runPwsh(body, input = {}, { bin = PWSH, load = true, ps1 = PS1, tz = "UTC" } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "npt-pwsh-"));
  try {
    const script = join(dir, "test.ps1");
    const inPath = join(dir, "in.json");
    const outPath = join(dir, "out.json");
    writeFileSync(inPath, JSON.stringify(input));
    writeFileSync(script, `${HEAD}${load ? LOAD : ""}${body}\n`);
    // TZ=UTC: the script prints D and E in the laptop's local time; the walks read them in UTC (U5's replay test
    // runs once under another zone, `tz`).
    const r = spawnSync(bin, ["-NoProfile", "-NonInteractive", "-File", script, "-Ps1", ps1, "-InPath", inPath, "-OutPath", outPath, "-Work", dir], { encoding: "utf8", timeout: 300000, env: { ...process.env, TZ: tz } });
    if (r.error) throw new Error(`PowerShell 7 ("${bin}") could not be started (${r.error.code ?? r.error.message}): the frame's tests need it, and they never skip`);
    if (r.status !== 0) throw new Error(`pwsh exited ${r.status}\n${r.stdout}\n${r.stderr}`);
    return JSON.parse(readFileSync(outPath, "utf8"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
