// Windows PowerShell 5.1's rules for r1-run.ps1 (run-script-plan.md: P6, T6, C8 (e), N3, N9, N10, N19), as text
// checks of the .ps1. No PowerShell runs here (no pwsh: C12), so each is a reading of the text, not a parse; the
// comments and the literal parts of strings are blanked first (ps-text.mjs), so a remote command's `2>&1`, `|` or `>`
// inside its single-quoted literal never trips a rule.
// The .ps1's contract these checks assume:
//   - a native program is called only as `& $var ...`, `& '<path>.exe' ...` or a bare word ending in .exe;
//   - its stderr is never redirected (5.1 turns redirected native stderr into error records: P6), and the line after
//     the call's statement reads $LASTEXITCODE;
//   - no pipe joins two native programs (a string piped into one, as row 10's <publine>, is fine);
//   - every Out-File carries -Encoding utf8, and no `>` / `>>` redirection writes a file (5.1 writes UTF-16 there);
//   - every cmdlet is module-qualified (N10), and no alias stands at a command's place;
//   - PATH is set from fixed folders and NODE_OPTIONS and the proxy variables are removed before the first native call
//     (N9), so every child inherits that one explicit environment;
//   - PowerShell 7 is refused (N3) before the first native call, written in these forms: `$PSVersionTable.PSEdition
//     -ne 'Desktop'`, `$PSVersionTable.PSVersion.Major -ne 5` and `$PSVersionTable.PSVersion.Minor -ne 1`, with a
//     throw or an exit after them;
//   - Set-StrictMode and $ErrorActionPreference = 'Stop' come before any function and any native call.
// Each rule is shown to pass on a conforming text and to fail on one breaking mutation; the real file's subtests then
// fail until spikes/netcode-proof-run/r1-run.ps1 exists.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ALIASES, VERB_NOUN, functionNames, lex, lineAt, nativeCalls, statements } from "./ps-text.mjs";

const BASE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PS1 = join(BASE, "r1-run.ps1");

/** The text's statements, each with its native calls, and the first native call's offset. */
function shape(text) {
  const l = lex(text);
  const sts = statements(l.code);
  const lineOff = [0];
  for (const ln of l.code.split("\n")) lineOff.push(lineOff.at(-1) + ln.length + 1);
  for (const s of sts) {
    s.start = lineOff[s.first - 1];
    s.end = lineOff[s.last];
    s.raw = text.slice(s.start, s.end);
    s.natives = nativeCalls(s.code);
  }
  const first = sts.find((s) => s.natives.length);
  return { l, sts, firstNative: first ? first.start + first.natives[0].at : Infinity };
}
const bad = (line, why) => ({ line, why });

const RULES = {
  /** No stderr (or all-stream) redirection on a statement that calls a native program. */
  stderr(text) {
    return shape(text).sts.filter((s) => s.natives.length && /(?<![\w$-])[2-6*]>/.test(s.code))
      .map((s) => bad(s.first, "a native call's stderr is redirected"));
  },
  /** The statement after each native call's statement reads $LASTEXITCODE. */
  exitcode(text) {
    const { sts } = shape(text);
    const out = [];
    sts.forEach((s, i) => {
      if (!s.natives.length) return;
      const next = sts.slice(i + 1).find((n) => n.code.trim() !== "");
      if (!next || !/\$LASTEXITCODE\b/i.test(next.code)) out.push(bad(s.first, "the line after the native call does not read $LASTEXITCODE"));
    });
    return out;
  },
  /** No pipe joins two native programs. */
  pipe(text) {
    return shape(text).sts.filter((s) => s.code.split("|").filter((seg) => nativeCalls(seg).length).length > 1)
      .map((s) => bad(s.first, "a pipe between two native programs"));
  },
  /** Every Out-File carries -Encoding utf8; no `>` or `>>` writes a file. */
  outfile(text) {
    const { l } = shape(text);
    const out = [];
    for (const m of l.code.matchAll(/\bOut-File\b/gi)) {
      const rest = l.code.slice(m.index);
      const end = rest.search(/[|;\n]/);
      const seg = text.slice(m.index, m.index + (end < 0 ? rest.length : end));
      if (!/-Encoding\s+['"]?utf8['"]?(?![\w-])/i.test(seg)) out.push(bad(lineAt(text, m.index), "Out-File without -Encoding utf8"));
    }
    for (const m of l.code.matchAll(/(?<![\d*\w$-])>>?/g)) out.push(bad(lineAt(text, m.index), "a > redirection (5.1 writes UTF-16): use Out-File -Encoding utf8"));
    return out;
  },
  /** N10: every cmdlet module-qualified (a function the script defines is not a cmdlet). */
  qualified(text) {
    const { l } = shape(text);
    const own = functionNames(l.code);
    const out = [];
    for (const m of l.code.matchAll(VERB_NOUN)) {
      const before = l.code.slice(Math.max(0, m.index - 12), m.index);
      if (own.has(m[1].toLowerCase()) || /\bfunction\s+$/i.test(before)) continue;
      out.push(bad(lineAt(text, m.index), `${m[1]} is not module-qualified`));
    }
    return out;
  },
  /** No alias at a command's place: after a pipe, or at a statement's start (`foreach (` the keyword aside). */
  alias(text) {
    const { l } = shape(text);
    const out = [];
    const words = ALIASES.join("|");
    for (const m of l.code.matchAll(/\|\s*(%|\?)(?=\s|$)/gm)) out.push(bad(lineAt(text, m.index), `alias ${m[1]} after a pipe`));
    const re = new RegExp(`(^|[|;{(=])[ \\t]*(${words})(?![\\w.\\\\:-])`, "gim");
    for (const m of l.code.matchAll(re)) {
      const after = l.code.slice(m.index + m[0].length);
      if (/^(foreach|where)$/i.test(m[2]) && m[1] !== "|" && /^\s*\(/.test(after)) continue;
      if (m[1] !== "|" && /^[ \t]*=(?!=)/.test(after)) continue; // a bare hashtable key (`@{ type = 1 }`), not a command
      out.push(bad(lineAt(text, m.index + m[0].length - m[2].length), `alias ${m[2]} at a command's place`));
    }
    return out;
  },
  /** N9: PATH from fixed folders and the four variables removed, all before the first native call. */
  env(text) {
    const { l, sts, firstNative } = shape(text);
    const out = [];
    const path = sts.filter((s) => /\$env:PATH\s*=/i.test(s.code));
    if (!path.length) out.push(bad(0, "no $env:PATH assignment"));
    for (const s of path) {
      if (/\$env:PATH\s*=.*\$env:/is.test(s.raw)) out.push(bad(s.first, "PATH is built from the environment's own values"));
      if (s.start > firstNative) out.push(bad(s.first, "PATH is set after the first native call"));
    }
    for (const m of l.code.matchAll(/\$env:PATH\s*\+=/gi)) out.push(bad(lineAt(text, m.index), "PATH is added to"));
    if (!/System32\\OpenSSH/i.test(text) || !/System32/i.test(text)) out.push(bad(0, "PATH's System32 and System32\\OpenSSH are not named"));
    const lines = text.split("\n");
    for (const name of ["NODE_OPTIONS", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"]) {
      const at = lines.findIndex((ln, i) => new RegExp(`\\b${name}\\b`, "i").test(ln)
        && /Remove-Item\b.*Env:|SetEnvironmentVariable|\$env:\w+\s*=\s*\$null/i.test(lines.slice(i, i + 4).join("\n")));
      if (at < 0) out.push(bad(0, `${name} is not removed`));
      else if (text.split("\n").slice(0, at).join("\n").length > firstNative) out.push(bad(at + 1, `${name} is removed after the first native call`));
    }
    return out;
  },
  /** N3: PowerShell 7 refused, before the first native call. */
  ps7(text) {
    const { firstNative } = shape(text);
    const ed = text.search(/\$PSVersionTable\.PSEdition\b/i);
    const ver = text.search(/\$PSVersionTable\.PSVersion\b/i);
    const out = [];
    if (ed < 0 || !/\$PSVersionTable\.PSEdition\s+-ne\s+'Desktop'/i.test(text)) out.push(bad(0, "no refusal unless PSEdition is 'Desktop'"));
    if (ver < 0 || !/PSVersion\.Major\s+-ne\s+5\b/i.test(text) || !/PSVersion\.Minor\s+-ne\s+1\b/i.test(text)) out.push(bad(0, "no refusal unless PSVersion is 5.1"));
    if (ed >= 0 && ed > firstNative) out.push(bad(lineAt(text, ed), "the refusal comes after a native call"));
    if (ed >= 0 && !/\b(throw|exit)\b/i.test(text.slice(ed, ed + 400))) out.push(bad(lineAt(text, ed), "the refusal neither throws nor exits"));
    return out;
  },
  /** Set-StrictMode and $ErrorActionPreference = 'Stop', before any function and any native call; never changed. */
  strict(text) {
    const { l, firstNative } = shape(text);
    const out = [];
    const sm = l.code.search(/Microsoft\.PowerShell\.Core\\Set-StrictMode\s+-Version\s+\S/i);
    const eap = text.search(/^\s*\$ErrorActionPreference\s*=\s*'Stop'\s*$/im);
    const fn = l.code.search(/\bfunction\s+[\w-]+/i);
    if (sm < 0) out.push(bad(0, "no Microsoft.PowerShell.Core\\Set-StrictMode -Version"));
    if (eap < 0) out.push(bad(0, "no $ErrorActionPreference = 'Stop'"));
    for (const [at, what] of [[sm, "Set-StrictMode"], [eap, "$ErrorActionPreference"]]) {
      if (at >= 0 && fn >= 0 && at > fn) out.push(bad(lineAt(text, at), `${what} after the first function`));
      if (at >= 0 && at > firstNative) out.push(bad(lineAt(text, at), `${what} after the first native call`));
    }
    for (const m of text.matchAll(/\$ErrorActionPreference\s*=\s*(\S+)/gi)) if (m[1] !== "'Stop'") out.push(bad(lineAt(text, m.index), `$ErrorActionPreference set to ${m[1]}`));
    return out;
  },
};

// ---- a conforming text, with U1's own forms: PF2's whoami pipe, PF8's ssh -V, row 10's stdin pipe -------------------
const GOOD = String.raw`param([Parameter(Mandatory = $true)][ValidateSet('preflight', 'run')][string]$Mode)
Microsoft.PowerShell.Core\Set-StrictMode -Version 3.0
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -ne 'Desktop' -or $PSVersionTable.PSVersion.Major -ne 5 -or $PSVersionTable.PSVersion.Minor -ne 1) {
  throw 'This PowerShell is not Windows PowerShell 5.1.'
}
# N9: one explicit environment for every child
$env:PATH = 'C:\Windows\System32;C:\Windows\System32\OpenSSH;C:\Program Files\nodejs'
foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Microsoft.PowerShell.Management\Remove-Item -LiteralPath ('Env:\' + $n) -ErrorAction SilentlyContinue }
$ssh = 'C:\Windows\System32\OpenSSH\ssh.exe'
$Commands = [ordered]@{
  'run 14 #2' = 'set -C; setsid nohup bash /opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh probe < /dev/null > /var/lib/npt/results/run-trial.out 2>&1 &'
}
function Invoke-Remote([string]$Key) {
  $out = & $ssh -F $cfg npt-rs $Commands[$Key]
  if ($LASTEXITCODE -ne 0) { throw ('ssh failed: ' + $Key) }
  $out
}
$admin = [bool](whoami.exe /groups | Microsoft.PowerShell.Utility\Select-String S-1-16-12288)
if ($LASTEXITCODE -ne 0) { throw 'whoami failed' }
& 'C:\Windows\System32\OpenSSH\ssh.exe' -V
$code = $LASTEXITCODE
$publine | & $ssh -F $cfg npt-lg 'sudo -n /usr/local/sbin/npt-ctl loadkey 192.0.2.10'
if ($LASTEXITCODE -ne 0) { throw 'loadkey failed' }
$lines | Microsoft.PowerShell.Core\ForEach-Object { $_.Trim() } | Microsoft.PowerShell.Utility\Out-File -LiteralPath $p -Encoding utf8
$Opts = @{
  type = 'detached'
  start = 2
}
`;
const swap = (from, to) => {
  assert.equal(GOOD.split(from).length - 1, 1, `the sample holds once: ${from}`);
  return GOOD.replace(from, to);
};
const MUTANTS = {
  stderr: swap("& 'C:\\Windows\\System32\\OpenSSH\\ssh.exe' -V", "& 'C:\\Windows\\System32\\OpenSSH\\ssh.exe' -V 2>&1"),
  exitcode: swap("if ($LASTEXITCODE -ne 0) { throw 'whoami failed' }\n", ""),
  pipe: swap("$publine | & $ssh", "& $node -e x | & $ssh"),
  outfile: swap(" -Encoding utf8\n", "\n"),
  qualified: swap("Microsoft.PowerShell.Utility\\Select-String", "Select-String"),
  alias: swap("Microsoft.PowerShell.Core\\ForEach-Object {", "% {"),
  env: swap("'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY'", "'NODE_OPTIONS', 'HTTP_PROXY'"),
  ps7: swap("$PSVersionTable.PSEdition -ne 'Desktop' -or ", ""),
  strict: swap("Microsoft.PowerShell.Core\\Set-StrictMode -Version 3.0\n", ""),
};
// More mutations, one per form each rule must catch.
const MORE = {
  stderr: [swap("$out = & $ssh -F $cfg npt-rs $Commands[$Key]", "$out = & $ssh -F $cfg npt-rs $Commands[$Key] 2>$null")],
  outfile: [swap("| Microsoft.PowerShell.Utility\\Out-File -LiteralPath $p -Encoding utf8", "> $p")],
  qualified: [swap("Microsoft.PowerShell.Management\\Remove-Item", "Remove-Item")],
  alias: [swap("$code = $LASTEXITCODE", "$code = $LASTEXITCODE; curl.exe -V; ls"), `${GOOD}$x | ? { $_ }\n`],
  env: [swap("$env:PATH = 'C:\\Windows", "$env:PATH = $env:PATH + ';C:\\Windows"), `${GOOD}$env:PATH += ';C:\\x'\n`],
  strict: [`${GOOD}$ErrorActionPreference = 'Continue'\n`],
  ps7: [swap("$PSVersionTable.PSVersion.Minor -ne 1", "$PSVersionTable.PSVersion.Minor -ne 0")],
};

const TITLES = {
  stderr: "no stderr redirection on a native program",
  exitcode: "$LASTEXITCODE read on the line after each native call",
  pipe: "no pipe between two native programs",
  outfile: "every Out-File carries -Encoding utf8",
  qualified: "N10: every cmdlet module-qualified (C8 (e))",
  alias: "no alias at a command's place (a cmdlet left unqualified by another name)",
  env: "N9: an explicit child environment, set before the first native call",
  ps7: "N3: PowerShell 7 refused for run, before the first native call",
  strict: "Set-StrictMode, and $ErrorActionPreference = 'Stop', first",
};

test("each 5.1 rule passes a conforming text with U1's own forms (PF2's pipe, PF8, row 10's stdin) and fails its mutation", () => {
  for (const [name, rule] of Object.entries(RULES)) {
    assert.deepEqual(rule(GOOD), [], `${name}: the conforming text passes`);
    for (const m of [MUTANTS[name], ...(MORE[name] ?? [])]) assert.ok(rule(m).length > 0, `${name}: a mutation fails\n${m}`);
  }
  // The mutations break only their own rule's line of text; the other rules still read them as before (no rule is a
  // stand-in for another).
  for (const [name, m] of Object.entries(MUTANTS)) {
    for (const [other, rule] of Object.entries(RULES)) {
      if (other === name) continue;
      assert.deepEqual(rule(m), [], `mutation ${name} leaves rule ${other} passing`);
    }
  }
});

function onTheFile(name) {
  assert.ok(existsSync(PS1), "r1-run.ps1 does not exist yet (expected to fail until the .ps1 unit)");
  const v = RULES[name](readFileSync(PS1, "utf8"));
  assert.deepEqual(v, [], v.map((x) => `line ${x.line}: ${x.why}`).join("\n"));
}
// N10's place is a test title in tests/ (R2), so its title is written out, not built.
test("N10: r1-run.ps1 calls every cmdlet module-qualified (C8 (e))", () => onTheFile("qualified"));
for (const [name, title] of Object.entries(TITLES)) if (name !== "qualified") test(`r1-run.ps1: ${title}`, () => onTheFile(name));
