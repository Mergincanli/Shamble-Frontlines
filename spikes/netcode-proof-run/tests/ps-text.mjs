// Text tools for the tests that read r1-run.ps1 (no PowerShell here: these are text checks, not a parser).
// lex() blanks the .ps1's comments and the literal parts of its strings, so the rules read only code: the remote
// commands' `2>&1`, `|` and `>` sit inside single-quoted literals and never trip a rule. A double-quoted string's
// $( ) subexpressions stay code. Every string literal is also returned with its value (a single-quoted one with ''
// read as ', a double-quoted one with its backtick escapes and "" read).
// The contract these tools assume of the .ps1 (the tests' headers repeat it):
//   - a native program is called only with the call operator, `& $var ...` or `& '<path>.exe' ...`, or as a bare
//     word ending in .exe (`whoami.exe /groups`); `& { }` is not a native call;
//   - every cmdlet is written module-qualified (`Microsoft.PowerShell.Utility\Get-FileHash`); aliases are not used.

/** { code, strings: [{ value, raw, start, end, quote }], comments: [{ text, start, end }] } for a PowerShell text. */
export function lex(text) {
  const code = text.split("");
  const strings = [];
  const comments = [];
  const blank = (a, b) => {
    for (let i = a; i < b; i++) if (code[i] !== "\n" && code[i] !== "\r") code[i] = " ";
  };
  let i = 0;
  // A stack of modes: "code", or "dq" (inside a double-quoted string), with the paren depth a $( ) opened at.
  const stack = [{ mode: "code" }];
  let dq = null; // the double-quoted string being read: { start, parts }
  let depth = 0;
  while (i < text.length) {
    const top = stack.at(-1);
    const c = text[i];
    if (top.mode === "dq") {
      if (c === "`" && i + 1 < text.length) {
        const e = text[i + 1];
        dq.value += { n: "\n", r: "\r", t: "\t", 0: "\0", a: "\x07", b: "\b", f: "\f", v: "\v", e: "\x1b" }[e] ?? e;
        blank(i, i + 2);
        i += 2;
        continue;
      }
      if (c === '"' && text[i + 1] === '"') { dq.value += '"'; blank(i, i + 2); i += 2; continue; }
      if (c === '"') {
        strings.push({ value: dq.value, raw: text.slice(dq.start, i + 1), start: dq.start, end: i + 1, quote: '"' });
        stack.pop();
        dq = stack.at(-1).dq ?? null;
        i++;
        continue;
      }
      if (c === "$" && text[i + 1] === "(") {
        dq.value += "$(";
        stack.push({ mode: "code", until: depth, dq });
        depth++;
        i += 2;
        continue;
      }
      dq.value += c;
      blank(i, i + 1);
      i++;
      continue;
    }
    // code
    if (c === "<" && text[i + 1] === "#") {
      const e = text.indexOf("#>", i + 2);
      const end = e < 0 ? text.length : e + 2;
      comments.push({ text: text.slice(i, end), start: i, end });
      blank(i, end);
      i = end;
      continue;
    }
    if (c === "#" && (i === 0 || /[\s;({|]/.test(text[i - 1]))) {
      const e = text.indexOf("\n", i);
      const end = e < 0 ? text.length : e;
      comments.push({ text: text.slice(i, end), start: i, end });
      blank(i, end);
      i = end;
      continue;
    }
    if (c === "@" && (text[i + 1] === "'" || text[i + 1] === '"') && /^\r?\n/.test(text.slice(i + 2))) {
      const q = text[i + 1];
      const re = new RegExp(`\\n${q}@`, "g");
      re.lastIndex = i + 2;
      const m = re.exec(text);
      const end = m ? m.index + 3 : text.length;
      const bodyStart = text.indexOf("\n", i) + 1;
      strings.push({ value: text.slice(bodyStart, m ? m.index : text.length).replace(/\r$/, ""), raw: text.slice(i, end), start: i, end, quote: `@${q}` });
      blank(i + 2, end - 2);
      i = end;
      continue;
    }
    if (c === "'") {
      let j = i + 1;
      let v = "";
      for (;;) {
        if (j >= text.length) break;
        if (text[j] === "'" && text[j + 1] === "'") { v += "'"; j += 2; continue; }
        if (text[j] === "'") break;
        v += text[j++];
      }
      strings.push({ value: v, raw: text.slice(i, j + 1), start: i, end: j + 1, quote: "'" });
      blank(i + 1, j);
      i = j + 1;
      continue;
    }
    if (c === '"') {
      dq = { start: i, value: "" };
      stack.push({ mode: "dq", dq });
      i++;
      continue;
    }
    if (c === "(") depth++;
    if (c === ")") {
      depth--;
      if (top.until !== undefined && depth === top.until) {
        stack.pop();
        dq = top.dq;
        dq.value += ")";
        i++;
        continue;
      }
    }
    i++;
  }
  return { code: code.join(""), strings, comments };
}

/** The 1-based line of an offset. */
export const lineAt = (text, at) => text.slice(0, at).split("\n").length;

/** Statements as line ranges: a line, joined with the lines after it while it ends with a backtick, a pipe or a comma,
 * or while its round brackets stay open (counted in the code view). */
export function statements(code) {
  const ls = code.split("\n");
  const out = [];
  for (let a = 0; a < ls.length; a++) {
    let b = a;
    let depth = 0;
    for (;;) {
      for (const ch of ls[b]) depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
      const t = ls[b].trimEnd();
      if (b + 1 < ls.length && (depth > 0 || /[`|,]$/.test(t))) { b++; continue; }
      break;
    }
    out.push({ first: a + 1, last: b + 1, code: ls.slice(a, b + 1).join("\n") });
    a = b;
  }
  return out;
}

/** The native calls in a code view's text: `& $x`, `& '<...>'` / `& "<...>"`, or a bare word ending in .exe. */
export function nativeCalls(codeText) {
  const out = [];
  for (const m of codeText.matchAll(/&\s*(\$[\w:.]+|'|")/g)) out.push({ at: m.index, form: "call operator" });
  for (const m of codeText.matchAll(/(?<![\w\\.$'"-])[\w.-]+\.exe\b/gi)) out.push({ at: m.index, form: "bare .exe" });
  return out.sort((x, y) => x.at - y.at);
}

/** Every function the script defines. */
export const functionNames = (code) => new Set([...code.matchAll(/\bfunction\s+([\w-]+)/gi)].map((m) => m[1].toLowerCase()));

// The verbs a cmdlet name starts with (PowerShell's approved verbs, and the core cmdlets' ForEach, Where, Sort, Tee).
const VERBS = "Add Approve Assert Backup Block Build Checkpoint Clear Close Compare Complete Compress Confirm Connect Convert ConvertFrom ConvertTo Copy Debug Deny Deploy Disable Disconnect Dismount Edit Enable Enter Exit Expand Export Find ForEach Format Get Grant Group Hide Import Initialize Install Invoke Join Limit Lock Measure Merge Mount Move New Open Optimize Out Ping Pop Protect Publish Push Read Receive Redo Register Remove Rename Repair Request Reset Resize Resolve Restart Restore Resume Revoke Save Search Select Send Set Show Skip Sort Split Start Step Stop Submit Suspend Switch Sync Tee Test Trace Unblock Undo Uninstall Unlock Unprotect Unpublish Unregister Update Use Wait Watch Where Write".split(" ");
export const VERB_NOUN = new RegExp(`(?<![\\w\\\\.$-])((?:${VERBS.join("|")})-[A-Za-z][A-Za-z0-9]*)\\b`, "gi");
// Windows PowerShell 5.1's built-in aliases that can stand at a command's place (curl and wget among them: in 5.1 they
// are Invoke-WebRequest, not curl.exe).
export const ALIASES = "ac asnp cat cd chdir clc clear clhy cli clp cls clv cnsn compare copy cp cpi cpp curl cvpa dbp del diff dir dnsn ebp echo epal epcsv epsn erase etsn exsn fc fhx fl foreach ft fw gal gbp gc gcb gci gcm gcs gdr ghy gi gjb gl gm gmo gp gps gpv group gsn gsnp gsv gu gv gwmi h history icm iex ihy ii ipal ipcsv ipmo ipsn irm ise iwmi iwr kill lp ls man md measure mi mount move mp mv nal ndr ni nmo npssc nsn nv ogv oh popd ps pushd pwd r rbp rcjb rcsn rd rdr ren ri rjb rm rmdir rmo rni rnp rp rsn rsnp rujb rv rvpa rwmi sajb sal saps sasv sbp sc select set shcm si sl sleep sls sort sp spjb spps spsv start sujb sv swmi tee trcm type wget where wjb write".split(" ");

/** The .ps1's tagged remote commands: lines of the form `'<key>' = '<literal>'`, the literal's '' read as '. */
export function taggedCommands(text) {
  const out = [];
  for (const [n, l] of text.split("\n").entries()) {
    const m = l.match(/^\s*'((?:run [0-9a-z]+|PF\d+) #\d+)'\s*=\s*'((?:[^']|'')*)'\s*;?\s*$/);
    if (m) out.push({ key: m[1], command: m[2].replaceAll("''", "'"), line: n + 1 });
  }
  return out;
}

/** A PowerShell single-quoted literal of a text. */
export const psQuote = (s) => `'${s.replaceAll("'", "''")}'`;
