// Routine guard rules (kit-v3-1, plan R1-R6; CLAUDE.md "Routines"). guard.mjs loads this module and prints its
// decision; routine-guard.test.mjs calls decide() directly with a fake io.
// Who is bound by what:
//   every session (day sessions have no SHAMBLE_ROLE): git and gh option forms (a long option must be spelled in full,
//     no dangerous option or bundled short flag, no option before the git subcommand) and the merge check
//     (expectedHeadSha, same repository, the whole check list read, gate and smoke green on that SHA); for the PR
//     Advisor it also reads the PR's whole file list, both names of a renamed or copied file, and merges only plain
//     paths in its few places, never a rules, gate or decision-doc name in any letter case (mergeAllowed, kit-v3-5);
//   routines (SHAMBLE_ROLE = night-shift or pr-advisor, set only by the routine-only cloud environments): the role rules
//     below as well;
//   day sessions only (no SHAMBLE_ROLE; kit-v3-3): file-tool and shell writes to kit and gate files ask first, and so
//     do the git and gh commands that would move the main folder off main's reviewed rules; a subagent (agent_id set)
//     is refused both, and refused a shell write to a target the guard cannot resolve.
// decide(input, io) returns null (no decision: the normal permission flow goes on), { deny, interrupt } or, in a day
// session only, { ask }. It never allows anything: this guard only takes away. guard.mjs turns an exception into a
// refusal for routines and into "no decision" for day sessions (R3c), so a guard bug never locks a day session out of
// fixing it.
// io: { env, projectDir, home, git(args, cwd) -> { code, out }, gh(args) -> { code, out }, exists(p), realpath(p),
//       readFile(p), gitLongOptions(sub) -> string[], platform?, isDir?(p) }. realIo() builds the real one (a fake
//       without isDir answers it with exists). Node 22, no dependencies.
import { spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { homedir } from 'node:os';

export const REPO = 'Mergincanli/Shamble-Frontlines';
export const ROLES = new Set(['night-shift', 'pr-advisor']);
const GATE_FILES = new Set(['tools/gate.mjs', 'tools/smoke.mjs', 'tools/battery.js', 'tools/gate-globals.json',
  'tools/package.json', 'tools/package-lock.json', 'tools/npm-shrinkwrap.json']);
const NIGHT_NPM = 'npm ci --prefix tools --ignore-scripts --no-audit --no-fund';

// ---------- paths ----------
// A path routines may not write: the rules, CI, the gate's own files, CLAUDE.md, CLAUDE.local.md and AGENTS.md at any
// depth, git internals. Agent memory stays writable for the memory agents; a merge allows far less (mergeAllowed).
export function protectedRel(rel) {
  const p = rel.split('/').filter((s) => s && s !== '.');
  const base = p[p.length - 1] || '';
  if (base === 'CLAUDE.md' || base === '.npmrc' || base === '.mcp.json') return true;
  if (base === 'CLAUDE.local.md') return true;
  if (base === 'AGENTS.md') return true;
  if (p[0] === '.github' || p[0] === '.git') return true;
  if (p[0] === '.claude') {
    if (p[1] === 'agent-memory-local') return false;
    if (p[1] === 'worktrees') return p.length > 3 ? protectedRel(p.slice(3).join('/')) : false;
    return true;
  }
  return GATE_FILES.has(p.join('/'));
}
// The real location of a path that may not exist yet: the nearest existing ancestor through realpath, plus the rest.
function realOf(abs, io) {
  let head = abs, tail = [];
  while (!io.exists(head) && dirname(head) !== head) { tail.unshift(basename(head)); head = dirname(head); }
  let real = head;
  try { real = io.realpath(head); } catch { /* keep head */ }
  return join(real, ...tail);
}
// The path relative to the project, or null when it is outside (after following symlinks).
function projectRel(p, cwd, io) {
  const abs = realOf(isAbsolute(p) ? p : resolve(cwd, p), io);
  const root = realOf(io.projectDir, io);
  const rel = relative(root, abs);
  return rel === '' ? '.' : (rel.startsWith('..') || isAbsolute(rel)) ? null : rel.split('\\').join('/');
}
function insideDir(p, dir, cwd, io) {
  if (!dir) return false;
  const rel = relative(realOf(dir, io), realOf(isAbsolute(p) ? p : resolve(cwd, p), io));
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}
// ---- day sessions (kit-v3-3): kit paths in any worktree of this repository ----
// win32 and darwin file systems ignore a path's case by default (S-3); on a case-sensitive macOS volume the fold only
// asks more often.
const foldsCase = (io) => ['win32', 'darwin'].includes(io.platform ?? process.platform);
const fold = (s, io) => (foldsCase(io) ? s.toLowerCase() : s);
// Where case does not matter, a segment that matches a protected name in another case is read as it.
const CANON = new Map(['CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', '.npmrc', '.mcp.json', '.github', '.git', '.claude',
  'agent-memory-local', 'worktrees', 'tools', ...[...GATE_FILES].map((f) => f.slice(6))].map((s) => [s.toLowerCase(), s]));
const protectedFold = (rel, io) =>
  protectedRel(foldsCase(io) ? rel.split('/').map((s) => CANON.get(s.toLowerCase()) ?? s).join('/') : rel);
// The PR Advisor's merge test (kit-v3-5, Mustafa's allow-list of 2026-11-10): it merges only plain paths in a few
// places; everything else merges from a day session on his go. Names compare in lower case on every platform, because
// a merged tree is checked out on Windows and macOS too; the places are exact. A gate file's name is refused anywhere
// under tools/ (npm reads npm-shrinkwrap.json before package-lock.json). Known limits, not handled: Windows short
// names, NTFS streams, and trailing dots or spaces.
const MERGE_PLACES = ['docs/', 'tools/', 'README.md', 'FIRST_PROMPTS.md'];
const RULES_NAMES = new Set(['claude.md', 'claude.local.md', 'agents.md']);
const GATE_NAMES = new Set([...GATE_FILES].map((f) => f.slice(6).toLowerCase()));
const DECISION_DOCS = new Set(['VISION_V2.md', 'LOOP_V2.md', 'LOOK_V2.md', 'EDITOR_V2.md', 'V2_PHASE0_BRIEF.md',
  'DESIGN_NOTES.md', 'ART_DIRECTION.md', 'GAME_DESIGN.md', 'UNITS.md', 'DECISIONS.md'].map((f) => `docs/${f}`.toLowerCase()));
export function mergeAllowed(rel) {
  if (!/^[A-Za-z0-9_./-]+$/.test(rel)) return false;
  const segs = rel.split('/');
  if (segs.some((s) => s === '' || s.startsWith('.'))) return false;
  if (segs.some((s) => s.toLowerCase() === 'node_modules')) return false;
  if (!MERGE_PLACES.some((p) => (p.endsWith('/') ? rel.startsWith(p) : rel === p))) return false;
  const low = rel.toLowerCase();
  if (RULES_NAMES.has(segs[segs.length - 1].toLowerCase())) return false;
  if (low.startsWith('tools/') && GATE_NAMES.has(segs[segs.length - 1].toLowerCase())) return false;
  if (low.startsWith('docs/adr/') || DECISION_DOCS.has(low)) return false;
  if (low.startsWith('docs/archive/')) return false;
  return true;
}
const relIn = (top, abs) => {
  const rel = relative(top, abs);
  return rel === '' ? '.' : (rel.startsWith('..') || isAbsolute(rel)) ? null : rel.split('\\').join('/');
};
// The worktree top and git common dir of the nearest existing folder at or above abs (a file's own path fails as a
// cwd, so its parent answers), or null outside any repository.
function gitPlace(abs, io) {
  for (let d = abs; ; d = dirname(d)) {
    if (io.exists(d)) {
      const t = io.git(['rev-parse', '--show-toplevel'], d);
      if (t.code === 0 && t.out.trim()) {
        const c = io.git(['rev-parse', '--git-common-dir'], d);
        const common = c.code === 0 && c.out.trim() ? fold(realOf(resolve(d, c.out.trim()), io), io) : '';
        return { top: realOf(t.out.trim(), io), common };
      }
    }
    if (dirname(d) === d) return null;
  }
}
const projectCommon = new WeakMap();
// The protected path relative to its worktree, or null. The path's own git top comes first (a worktree under the
// project's .gate/ or a scratchpad: critic C-1), when its common dir is this repository's; then, for a path in the
// project folder itself, the project-relative path as the routines read it.
// MAIN-REF (guard-repair): git's own global and system config files decide what a fetch brings and where it lands; a
// write to one (kitPath) or to a folder above one, where a copy can create it (kitDir), is read as a kit write
const gitConfigs = (io) => [join(io.home ?? '', '.gitconfig'), join(io.env?.XDG_CONFIG_HOME || join(io.home ?? '', '.config'), 'git', 'config'), '/etc/gitconfig']
  .map((f) => fold(realOf(f, io), io));
export function kitPath(p, cwd, io) {
  const abs = realOf(isAbsolute(p) ? p : resolve(cwd, p), io);
  if (gitConfigs(io).includes(fold(abs, io))) return `${p} (git's own config file)`;
  const g = gitPlace(abs, io);
  if (!projectCommon.has(io)) projectCommon.set(io, gitPlace(realOf(io.projectDir, io), io)?.common ?? '');
  const pc = projectCommon.get(io);
  if (g && pc && g.common === pc) {
    const rel = relIn(fold(g.top, io), fold(abs, io));
    if (rel !== null && protectedFold(rel, io)) return rel;
  }
  const prel = relIn(fold(realOf(io.projectDir, io), io), fold(abs, io));
  return prel !== null && protectedFold(prel, io) ? prel : null;
}
// A write target that is a folder holding kit files: the worktree's top, .claude, .github or tools, or a folder with a
// CLAUDE.md in it; and (fix round SA-6, by construction) an existing folder that is the project folder's top or an
// ancestor of it, or whose tracked files (git ls-files -z, run from its worktree's top) name a kit path. If git cannot
// list them, the folder asks. Fix pass 2 (SD-6): so does a folder that holds a worktree of this repository (a path
// git worktree list --porcelain -z prints, run from the project folder, at or under it), in a repository or not; if
// git cannot list the worktrees, the folder asks.
function kitDir(p, cwd, io) {
  const abs = realOf(isAbsolute(p) ? p : resolve(cwd, p), io);
  const g = gitPlace(abs, io);
  const rel = g ? relIn(fold(g.top, io), fold(abs, io)) : null;
  if (rel === '.' || rel === '.claude' || rel === '.github' || rel === 'tools') return rel;
  if (io.exists(join(abs, 'CLAUDE.md'))) return `${p}/CLAUDE.md`;
  const pd = fold(realOf(io.projectDir, io), io); // a folder above the project folder is the older rule's, below; read before the
  // existing-folder test, so a folder a copy would create is covered too
  if (relIn(fold(abs, io), pd) === null && gitConfigs(io).some((f) => relIn(fold(abs, io), f) !== null)) return `${p} (a folder above git's own config file)`;
  if (!(io.isDir ? io.isDir(abs) : io.exists(abs))) return null;
  if (relIn(fold(abs, io), fold(realOf(io.projectDir, io), io)) !== null) return `${p} (it holds the project folder)`;
  const wts = io.git(['worktree', 'list', '--porcelain', '-z'], io.projectDir);
  if (wts.code !== 0) return `${p} (the guard could not list this repository's worktrees)`;
  const wt = wts.out.split('\0').filter((l) => l.startsWith('worktree ')).map((l) => l.slice(9))
    .find((w) => relIn(fold(abs, io), fold(realOf(w, io), io)) !== null);
  if (wt !== undefined) return `${p} (it holds the worktree ${wt})`;
  if (!g) return null;
  const ls = io.git(['ls-files', '-z', '--', relIn(g.top, abs) ?? rel], g.top);
  if (ls.code !== 0) return `${p} (the guard could not list its files)`;
  const hit = ls.out.split('\0').find((f) => f && protectedFold(f, io));
  return hit ? `${p} (it holds ${hit})` : null;
}

// ---------- shell ----------
// Split a Bash command line into simple commands: { argv, redirects }. Quotes and backslashes are honoured; &&, ||,
// ;, |, |&, & and newlines separate commands; $(...), `...`, <(...) and >(...) are parsed as commands of their own
// (subs: true marks a line that had them). A here-document's body is skipped. forks: true marks a line with a
// subshell ( ), a pipe or a background &, whose commands run in a child shell (a cd there does not carry over).
// background: true marks a line with a background & (fix pass 3, P3-4), apart from forks.
// unreadable (fix pass 3, D-ASK, Mustafa's scope stop: the reader learns no new syntax) names the first of five forms
// it does not read, found where its reading still agrees with bash's: a comment, a line continuation, $'...', a
// here-document delimiter that is not a plain word, >& or <& before a file name; null when there is none.
export function parseShell(src) {
  const cmds = [];
  let subs = false, unterminated = false, forks = false, background = false, unreadable = null;
  const odd = (form) => { unreadable ??= form; };
  const FD_END = /[\s;&|<>()]/;
  const fdOnly = (s, k) => { // after >& or <&: digits or -, then the word ends
    let e = k;
    while (/\d|-/.test(s[e] ?? '')) e++;
    return e > k && (e === s.length || FD_END.test(s[e]));
  };
  const walk = (s) => {
    let argv = [], redirects = [], reads = [], word = null, i = 0, pendingRedirect = false, wordExpand = false, cmdExpand = false;
    const heredocs = [];
    const endWord = () => {
      if (word === null) { wordExpand = false; return; }
      if (wordExpand) cmdExpand = true; // an unquoted * or ? in this word: the shell would expand it (e.g. `git add *`)
      wordExpand = false;
      if (pendingRedirect === 'read') { reads.push(word); pendingRedirect = false; } // a < reads this file (F5: still credential-checked)
      else if (pendingRedirect) { redirects.push(word); pendingRedirect = false; } else argv.push(word);
      word = null;
    };
    // sep: the operator before the command ('||' marks one that runs only when the one before it failed; day cd tracking)
    let sep = null;
    const endCmd = (next = ';') => {
      endWord();
      if (argv.length || redirects.length || reads.length) { cmds.push({ argv, redirects, reads, expand: cmdExpand, sep }); sep = next; }
      else if (next === '||' || sep === null) sep = next;
      argv = []; redirects = []; reads = []; cmdExpand = false;
    };
    const sub = (open, close) => { // returns index after the matching close
      let depth = 1, j = i + open.length, q = null;
      for (; j < s.length; j++) {
        const c = s[j];
        if (q) { if (c === '\\' && q === '"') j++; else if (c === q) q = null; continue; }
        if (c === "'" || c === '"') { q = c; continue; }
        if (close === ')' && c === '(') { depth++; continue; }
        if (c === close) { if (--depth === 0) break; }
      }
      subs = true;
      walk(s.slice(i + open.length, j));
      return j + 1;
    };
    while (i < s.length) {
      const c = s[i];
      if (c === '\n') {
        endCmd();
        i++;
        while (heredocs.length) { // skip each here-document body up to its delimiter line
          const { delim, strip, raw } = heredocs.shift();
          const lines = s.slice(i).split('\n');
          let k = 0;
          for (; k < lines.length; k++) if ((strip ? lines[k].replace(/^\t+/, '') : lines[k]) === delim) break; // only <<- strips tabs (F2)
          if (k === lines.length) unterminated = true; // the delimiter never came (F2): the body swallows the rest
          if (raw && /[\\$`]/.test(lines.slice(0, k).join('\n'))) odd('a here-document body the shell expands ($, a backtick or a backslash under an unquoted delimiter)');
          i += lines.slice(0, Math.min(k + 1, lines.length)).reduce((n, l) => n + l.length + 1, 0);
        }
        continue;
      }
      if (c === ' ' || c === '\t') { endWord(); i++; continue; }
      if (c === '\\' && s[i + 1] === '\n') odd('a line continuation');
      if (c === '\\') { word = (word ?? '') + (s[i + 1] ?? ''); i += 2; continue; }
      if (c === '#' && word === null) odd('a comment');
      if (c === '$' && s[i + 1] === "'") odd("ANSI-C quoting ($'...')");
      if (c === "'") { const j = s.indexOf("'", i + 1); word = (word ?? '') + s.slice(i + 1, j < 0 ? s.length : j); i = j < 0 ? s.length : j + 1; continue; }
      if (c === '"') {
        let j = i + 1, w = '';
        for (; j < s.length && s[j] !== '"'; j++) {
          if (s[j] === '\\' && s[j + 1] === '\n') odd('a line continuation');
          if (s[j] === '\\' && j + 1 < s.length) { w += s[++j]; continue; }
          if (s.startsWith('$(', j)) { const save = i; i = j; j = sub('$(', ')') - 1; i = save; w += '$()'; continue; }
          if (s[j] === '`') { const save = i; i = j; j = sub('`', '`') - 1; i = save; w += '``'; continue; }
          w += s[j];
        }
        word = (word ?? '') + w; i = j + 1; continue;
      }
      if (s.startsWith('$(', i) && !s.startsWith('$((', i)) { i = sub('$(', ')'); word = (word ?? '') + '$()'; continue; }
      if (c === '`') { i = sub('`', '`'); word = (word ?? '') + '``'; continue; }
      if ((c === '<' || c === '>') && s[i + 1] === '(') { i = sub(c + '(', ')'); word = (word ?? '') + '<()'; continue; }
      if (s.startsWith('<<', i) && !s.startsWith('<<<', i)) {
        endWord();
        const dash = s[i + 2] === '-';
        i += dash ? 3 : 2;
        while (s[i] === ' ') i++;
        let d = '';
        const from = i;
        while (i < s.length && !/[\s;&|<>]/.test(s[i])) { if (s[i] !== "'" && s[i] !== '"' && s[i] !== '\\') d += s[i]; i++; }
        if (!PLAIN_DELIM.test(s.slice(from, i))) odd('a here-document delimiter that is not a plain word');
        heredocs.push({ delim: d, strip: dash, raw: d === s.slice(from, i) });
        continue;
      }
      if (c === '&' && s[i + 1] === '&') { endCmd('&&'); i += 2; continue; }
      if (c === '|' && s[i + 1] === '|') { endCmd('||'); i += 2; continue; }
      if (c === '|' || c === '(' || c === ')' || (c === '&' && s[i + 1] !== '>')) forks = true;
      if (c === '|') { endCmd(); i += s[i + 1] === '&' ? 2 : 1; continue; }
      if (c === ';' || c === '(' || c === ')') { endCmd(); i++; continue; }
      if (c === '&' && s[i + 1] === '>') { endWord(); pendingRedirect = true; i += s[i + 2] === '>' ? 3 : 2; continue; }
      if (c === '&') { background = true; endCmd(); i++; continue; }
      if (c === '>' || (c === '<' && s[i + 1] !== '<')) {
        // a digit right before (2>, 1>>) belongs to the operator, not to a word
        if (word !== null && /^\d+$/.test(word)) word = null; else endWord();
        if (c === '>') {
          i += s[i + 1] === '>' || s[i + 1] === '|' ? 2 : 1;
          if (s[i] === '&' && !fdOnly(s, i + 1)) odd('>& or <& before a file name');
          if (s[i] === '&') { i++; while (/\d|-/.test(s[i] ?? '')) i++; continue; } // >&2 duplicates a descriptor
          pendingRedirect = true;
        } else {
          if (s[i + 1] === '&' && !fdOnly(s, i + 2)) odd('>& or <& before a file name');
          i++; pendingRedirect = 'read';
        }
        continue;
      }
      if (c === '*' || c === '?') wordExpand = true; // unquoted; the shell would expand it
      word = (word ?? '') + c; i++;
    }
    endCmd();
  };
  walk(src);
  return { cmds, subs, unterminated, forks, background, unreadable };
}
// a here-document delimiter the reader reads as bash does: a plain word, quoted whole or led by one backslash (D-ASK)
const PLAIN_DELIM = /^(?:[A-Za-z0-9_.-]+|'[A-Za-z0-9_.-]+'|"[A-Za-z0-9_.-]+"|\\[A-Za-z0-9_.-]+)$/;
// Leading VAR=value words, wrappers that run the rest (timeout, nice, env, xvfb-run, ...): stripped before matching.
// Shell keywords in front of a command ({ ... }, if/then/do ..., !) are stripped too.
const WRAPPERS = new Set(['time', 'nohup', 'command', 'builtin', 'noglob', 'exec', '!', '{', '}', 'if', 'then', 'else',
  'elif', 'fi', 'do', 'done', 'while', 'until']);
// SEC-U7B-1 (guard-env-fix): env, nice and stdbuf are read with their options' values (GNU coreutils 9.4's --help).
// flag: takes no value; value: takes the rest of its word (-uX, --unset=X) or the next word; unread: read as a value,
// but git would run in a folder (env -C) or on words (env -S) the guard does not follow. Any other option word (an
// abbreviation, a cluster such as -iu, a signal option) is unknown and makes the command unreadable, as does a program
// word that still starts with - after them (env X=1 -i git ...: env runs -i). split: env -S's words are put back and
// read on (SA-R1-2: env -S git ... still meets git's checks). A Map, so `constructor` finds nothing.
// SAME-GAP (guard-wrappers): every name unwrap() strips reads its options here (each program's own --help, bash's
// help; xargs's from findutils' manual: --max-lines, --eof and --replace take a value only after =, so they ask). pos:
// positional words before the command (timeout's duration); input: the program adds words from its input (xargs), so
// anything after it but a read-only program, or a replace string in its command words, is unreadable (R3-WAY). The
// WRAPPERS keywords and option-less names get NONE: no options.
const NONE = {};
const WRAP_OPTS = new Map([
  ['env', { flag: /^(-[i0v]|--ignore-environment|--null|--debug)$/, value: /^(-u|--unset)$/, unread: /^(-[CS]|--chdir|--split-string)$/,
    split: /^(-S|--split-string)$/ }],
  ['nice', { flag: /^-\d+$/, value: /^(-n|--adjustment)$/ }],
  ['stdbuf', { value: /^(-[ioe]|--input|--output|--error)$/ }],
  ['timeout', { flag: /^(-v|--verbose|--preserve-status|--foreground)$/, value: /^(-[sk]|--signal|--kill-after)$/, pos: 1 }],
  ['xvfb-run', { flag: /^(-[al]|--auto-servernum|--listen-tcp)$/,
    value: /^(-[efnpsw]|--error-file|--auth-file|--server-num|--xauth-protocol|--server-args|--wait)$/ }],
  ['xargs', { flag: /^(-[0rtpxo]|--null|--no-run-if-empty|--verbose|--interactive|--exit|--open-tty)$/, input: true,
    value: /^(-[adEILnPs]|--arg-file|--delimiter|--max-args|--max-procs|--max-chars|--process-slot-var)$/ }],
  ['command', { flag: /^-[pvV]+$/ }], ['time', { flag: /^-p$/ }], ['exec', { flag: /^-[cl]+$/, value: /^-a$/ }],
]);
// a word naming git or gh by its last path part, git's own helper names (git-<name>) included (SA-d)
const GIT_HELPER = /^git-[a-z][a-z0-9-]*$/;
const gitWord = (w) => { const x = w.split('/').pop(); return x === 'git' || x === 'gh' || GIT_HELPER.test(x); };
// R4-1: a name whose options carry or add command words (env's split-string, xargs's input)
const carriesWords = (name) => { const o = WRAP_OPTS.get(name); return Boolean(o?.split || o?.input); };
// a word shown in a reason: at most 32 characters, control characters as ? (SA-R1-4)
const shownWord = (w) => (w.length > 32 ? `${w.slice(0, 32)}...` : w).replace(/[\x00-\x1f\x7f-\x9f]/g, '?');
// Returns { argv: the real command, unreadable: null, or the wrapper form the guard does not follow (SEC-U7B-1) }.
export function unwrap(argv) {
  let a = argv.slice(), unreadable = null, fed = false, reps = [], span = null, turns = 0;
  for (; turns < 20 && a.length; turns++) {
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(a[0])) { a = a.slice(1); continue; }
    const prog = basename(a[0]);
    const o = WRAP_OPTS.get(prog) ?? (WRAPPERS.has(a[0]) || WRAPPERS.has(prog) ? NONE : undefined);
    if (o) { // an unknown word is dropped alone and the reading goes on: that can only add a deny, never lift the ask
      a = a.slice(1);
      while (a.length && a[0].startsWith('-') && a[0] !== '-') {
        const w = a[0], name = w.startsWith('--') ? w.split('=')[0] : w.slice(0, 2);
        if (w === '--') { a = a.slice(1); break; }
        if (o.unread?.test(name)) unreadable ??= `${prog} ${name}`;
        if (o.value?.test(name) || o.unread?.test(name)) {
          const v = name === w ? a[1] ?? '' : w.slice(name.length + (name.startsWith('--') ? 1 : 0));
          if (o.input && name === '-I') reps.push(v); // every replace string xargs fills from its input (R2-1, R3-1)
          a = a.slice(name === w ? 2 : 1);
          if (o.split?.test(name)) a = [...v.split(/\s+/).filter(Boolean), ...a]; // the ask stays; this can only add a deny
          continue;
        }
        if (!o.flag?.test(w)) unreadable ??= `${prog} ${shownWord(w)}`;
        a = a.slice(1);
      }
      if (o.pos) a = a.slice(o.pos);
      if (o.input) { fed = true; span ??= a; }
      if (prog === 'env' && a[0] === '-') a = a.slice(1); // after its options, env reads a lone - as -i
      if (prog === 'env') while (a.length && a[0].includes('=')) a = a.slice(1); // env's own rule: a word with = sets
      if (a[0]?.startsWith('-')) unreadable ??= `${prog} before ${shownWord(a[0])}`;
      continue;
    }
    break;
  }
  if (turns === 20 && a.length) unreadable ??= 'more than 20 wrappers'; // SA-R1-3: a line at the limit asks
  // R3-1, R3-2: xargs hands words from its input to the program after it, so anything but a read-only program asks;
  // so does a replace string in any word from after the first xargs's options through the program word
  const used = span ? span.slice(0, span.length - a.length + 1) : [];
  if (fed && (!(a.length && NON_RUNNERS.has(a[0])) || used.some((w) => reps.some((r) => w.includes(r))))) unreadable ??= 'xargs (its input adds words)';
  return { argv: a, unreadable };
}

// ---------- git ----------
const GIT_LONG_DANGER = {
  push: ['--delete', '--force', '--force-with-lease', '--force-if-includes', '--mirror', '--prune', '--receive-pack',
    '--exec', '--all'],
  branch: ['--delete', '--force', '--move', '--copy'],
  commit: ['--amend'],
  reset: ['--hard', '--soft', '--mixed', '--keep', '--merge'],
  switch: ['--force', '--discard-changes', '--force-create'],
  fetch: ['--upload-pack'],
  pull: ['--upload-pack'],
  clone: ['--upload-pack', '--config', '--template'],
  'ls-remote': ['--upload-pack', '--exec'],
  grep: ['--open-files-in-pager'],
  archive: ['--remote', '--exec'],
  // --output=<file> writes a file (abbreviations such as --outp are refused by the abbreviation rule)
  'rev-list': ['--output'],
  diff: ['--output'],
  log: ['--output'],
  show: ['--output'],
};
const GIT_SHORT_DANGER = { push: 'fd', branch: 'dDfmMcC', switch: 'fC', 'ls-remote': 'u', grep: 'O', clone: 'cu' };
// Short options whose value is the next word (so a value starting with '-' is not read as flags).
const GIT_SHORT_VALUE = { commit: 'mFCct', grep: 'efABCm', log: 'n', branch: '', 'ls-remote': '', push: 'o' };
// Every session: refused outright, with what to do instead.
const GIT_NEVER = {
  checkout: 'use git switch, or git show <ref>:<path>',
  restore: 'use git show <ref>:<path>, or git reset -q HEAD -- <path> to unstage',
  clean: 'remove only the files you made, by name',
  rebase: 'history is never rewritten here',
  'filter-branch': 'history is never rewritten here',
  'filter-repo': 'history is never rewritten here',
  replace: 'history is never rewritten here',
  'update-ref': 'refs move only through commit, switch and push',
};
// The routines' git: anything else is refused for them.
const GIT_ROUTINE = new Set(['status', 'diff', 'log', 'show', 'fetch', 'branch', 'switch', 'add', 'commit', 'push',
  'worktree', 'merge-base', 'rev-parse', 'ls-tree', 'cat-file', 'for-each-ref', 'remote', 'ls-remote', 'rm', 'mv',
  'reset', 'config', 'ls-files', 'blame', 'shortlog', 'describe', 'grep', 'version', 'help', 'symbolic-ref',
  'rev-list']);
const GIT_CONFIG_READ = new Set(['user.name', 'user.email']);
const GIT_READ = new Set(['status', 'diff', 'log', 'show', 'fetch', 'branch', 'switch', 'merge-base', 'rev-parse',
  'ls-tree', 'cat-file', 'for-each-ref', 'remote', 'ls-remote', 'ls-files', 'blame', 'shortlog', 'describe', 'grep',
  'version', 'help', 'symbolic-ref', 'rev-list']);

function gitArgsCheck(sub, args, io) {
  const danger = GIT_LONG_DANGER[sub] || [];
  // git's completion list leaves some options out (git grep --open-files-in-pager), so the dangerous ones count too
  const known = [...new Set([...io.gitLongOptions(sub).map((o) => o.replace(/=$/, '')), ...danger])];
  const shortDanger = GIT_SHORT_DANGER[sub] || '';
  const shortValue = GIT_SHORT_VALUE[sub] || '';
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--') { rest.push(...args.slice(i)); break; }
    if (t.startsWith('--') && t.length > 2) {
      const name = t.split('=')[0];
      const exact = known.includes(name) || (name.startsWith('--no-') && known.includes('--' + name.slice(5)));
      if (!exact && known.some((k) => k.startsWith(name))) return `git ${sub} ${name}: spell long options in full (git accepts abbreviations, the rules don't)`;
      if (danger.includes(name)) return `git ${sub} ${name} is not allowed here`;
      continue;
    }
    if (t.startsWith('-') && t.length > 1) {
      for (let k = 1; k < t.length; k++) {
        if (shortDanger.includes(t[k])) return `git ${sub} -${t[k]} is not allowed here (in ${t})`;
        if (shortValue.includes(t[k])) { if (k === t.length - 1) i++; break; }
      }
      continue;
    }
    rest.push(t);
  }
  return rest; // the words that aren't options (and everything after --)
}

// ---------- the decision ----------
const deny = (reason, interrupt = false) => ({ deny: reason, interrupt });
// day sessions only (kit-v3-3); guard.mjs prints an ask anywhere else as a deny (C5). NO-WAIT (FU-P4b, guard-repair):
// noWait, given where the line can't be read or resolved, is the refusal with how to write it, which guard.mjs prints
const ask = (reason, noWait) => (noWait === undefined ? { ask: reason } : { ask: reason, noWait });
const NW = 'refused at once, not asked (NO-WAIT): ';

export async function decide(input, io) {
  const event = input.hook_event_name;
  const rawRole = io.env.SHAMBLE_ROLE || '';
  const role = ROLES.has(rawRole) ? rawRole : rawRole ? 'unknown' : '';
  if (event === 'ConfigChange') {
    return role && ['project_settings', 'local_settings', 'skills', 'user_settings'].includes(input.source)
      ? deny(`routine (${rawRole}): settings and skills don't change mid-run`) : null;
  }
  if (event === 'PermissionRequest') {
    return role ? deny(`routine (${rawRole}): this would have waited for a human. Refused; record it under ` +
      '"Decisions needed" and stop.', true) : null;
  }
  if (event !== 'PreToolUse') return null;
  if (role === 'unknown') return deny(`SHAMBLE_ROLE="${rawRole}" is not night-shift or pr-advisor: refused`, true);
  const tool = input.tool_name || '';
  const ti = input.tool_input || {};
  const cwd = input.cwd || io.projectDir;
  if (tool === 'Bash') return bash(String(ti.command ?? ''), cwd, role, io, input);
  // MERGE-AGENT (guard-repair): a subagent never merges, on any connector: it returns its verdict, and its session merges
  if (input.agent_id && /__(merge_pull_request|enable_pr_auto_merge)$/.test(tool)) return deny('a subagent never merges: it returns its verdict, and the session it works for merges after its own re-check');
  if (tool.startsWith('mcp__')) return mcp(tool, ti, role, io);
  // TOOL-SHELL (guard-repair): any other tool that carries a shell line has that line read as Bash's, as
  // a background call: its refusal or ask stands, and the tool's own rules below go on otherwise. A tool's socket form
  // reads the network, which routines never do
  const shell = ti.command !== undefined ? await bash(String(ti.command ?? ''), cwd, role, io, input) : null;
  if (shell) return shell;
  if (role && ti.ws !== undefined) return deny(`routine (${role}): a tool's socket form reads the network; routines don't read the web`);
  if (!role) return dayEdit(tool, ti, cwd, io, input);
  // ---- routines only from here ----
  if (['AskUserQuestion', 'EnterPlanMode', 'ExitPlanMode'].includes(tool)) {
    return deny(`routine (${role}): nobody is watching. Write the question under "Decisions needed" instead.`);
  }
  if (['Edit', 'Write', 'NotebookEdit', 'MultiEdit'].includes(tool)) {
    return writePath(ti.file_path ?? ti.notebook_path ?? '', cwd, role, io, input);
  }
  // reading and searching files is how routines look at the tree (the shell has no file tools); refuse only credentials
  if (tool === 'Read') return credentialDeny(String(ti.file_path ?? ''), cwd, role, io);
  if (tool === 'Grep' || tool === 'Glob') return credentialDeny(String(ti.path ?? ''), cwd, role, io);
  if (tool === 'WebFetch' || tool === 'WebSearch') return deny(`routine (${role}): routines don't read the web — research is a daytime task`);
  return null;
}

function writePath(p, cwd, role, io, input) {
  if (!p) return deny(`routine (${role}): a write needs a path`);
  const rel = projectRel(p, cwd, io); // follows symlinks, so a link into the project resolves here (F4)
  if (rel !== null) {
    if (protectedRel(rel)) return deny(`routine (${role}): ${rel} is a rules, CI or gate file; those change only in a daytime kit change-set`);
  }
  // fix pass 4 (P4-S4, the worktree path rule): a path is also read by its place in its own worktree (kitPath: a
  // worktree of this repository under .gate/ or the scratchpad), before the PR Advisor's and scratchpad's allowances
  const k = kitPath(p, cwd, io);
  if (k !== null) {
    return deny(`routine (${role}): ${p} is ${k} in a worktree of this repository (a rules, CI or gate file); those ` +
      'change only in a daytime kit change-set');
  }
  if (rel !== null) {
    if (role === 'pr-advisor' && !/^(\.checkpoints|\.gate|\.claude\/agent-memory-local)(\/|$)/.test(rel)) {
      return deny('routine (pr-advisor): the PR Advisor writes only its notes (.checkpoints/, .gate/)');
    }
    return null;
  }
  if (insideDir(p, input.scratchpad_dir, cwd, io)) return null;
  return deny(`routine (${role}): ${p} is outside the project`);
}


// ---------- Bash ----------
// In a routine the shell runs ONLY git, gh, `npm ci` (one exact form), node/python on tracked scripts from main, and
// date (the clock). Reading and searching files goes through the built-in Read, Grep and Glob tools, so there are no
// shell file tools (cat, ls, find, grep, sort, cp, mv, rm, sed, awk, ...) to allow — a finite, fixed set with no
// option-surface corners (Advisor's WRITE-GUARD scope reset, 2026-10-27). Everything else is refused. Day sessions
// (no role) are unchanged: only git and gh are checked.
const NET = new Set(['curl', 'wget', 'nc', 'ncat', 'netcat', 'socat', 'ssh', 'scp', 'sftp', 'rsync', 'telnet', 'ftp']);
const INSTALLERS = new Set(['npx', 'yarn', 'pnpm', 'pip', 'pip3', 'pipx', 'apt', 'apt-get', 'brew', 'gem', 'cargo',
  'go', 'bun', 'deno']);
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'fish', 'pwsh']);
const DENIED_SCRIPTS = new Set(['tools/preview.js', 'tools/pageshot.js']);
const CODE_RUNNERS = new Set(['eval', 'source', '.', 'trap', 'alias', 'command', 'builtin', 'exec', 'env', 'printenv',
  'export', 'set', 'declare', 'hash', 'enable', 'shopt', 'xargs', 'time']);
// Only these may be set on a routine's command line (prefix, or via env); others can change what an allowed program
// runs (PATH, NODE_OPTIONS, BASH_ENV, LD_*, GIT_*, PYTHON*, npm_config_*).
const ROLE_ENV_OK = new Set(['TZ', 'LC_ALL', 'LANG', 'LANGUAGE', 'NO_COLOR']);

// For a routine, strip the leading wrappers of a command (like unwrap) but validate the environment it sets: only
// ROLE_ENV_OK variables may be set (prefix or env), and command/exec/time/env-with-options are refused (verdict-3
// conditions 4, and 1 for the re-exec wrappers). Returns { deny } or { argv: the real command }.
function unwrapRole(argv, role) {
  let a = argv.slice();
  const okList = [...ROLE_ENV_OK].join(', ');
  for (let g = 0; g < 30 && a.length; g++) {
    const t = a[0], b = basename(t);
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t)) {
      const name = t.slice(0, t.indexOf('='));
      if (!ROLE_ENV_OK.has(name)) return { deny: `routine (${role}): only ${okList} may be set on a command; ${name}= can change what an allowed program runs` };
      a = a.slice(1); continue;
    }
    // fix pass 4 (R-PROG in plainForm): the wrapper and keyword branches below are dead code for routines
    if (b === 'env') {
      a = a.slice(1);
      while (a.length) {
        if (a[0].startsWith('-')) return { deny: `routine (${role}): env options can change what runs; set ${okList} as a plain prefix instead` };
        if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(a[0])) {
          const name = a[0].slice(0, a[0].indexOf('='));
          if (!ROLE_ENV_OK.has(name)) return { deny: `routine (${role}): env ${name}=... can change what runs; only ${okList} are allowed` };
          a = a.slice(1); continue;
        }
        break;
      }
      if (!a.length) return { deny: `routine (${role}): bare env prints the environment; it is not allowed` };
      continue;
    }
    if (b === 'command' || b === 'builtin' || b === 'exec' || b === 'time' || b === 'nohup') return { deny: `routine (${role}): ${b} can hide or re-exec a command; run the program directly` };
    if (WRAPPERS.has(t) || WRAPPERS.has(b)) { a = a.slice(1); continue; }
    if (b === 'timeout') { a = a.slice(1); while (a.length && a[0].startsWith('-')) a = a.slice(/^(-s|-k|--signal|--kill-after)$/.test(a[0]) ? 2 : 1); a = a.slice(1); continue; }
    if (b === 'nice') { a = a.slice(1); if (a[0] === '-n') a = a.slice(2); else if (/^-n?\d+$|^--adjustment/.test(a[0] ?? '')) a = a.slice(1); continue; }
    if (b === 'stdbuf') { a = a.slice(1); while (a.length && a[0].startsWith('-')) a = a.slice(1); continue; }
    if (b === 'xvfb-run') { a = a.slice(1); while (a.length && a[0].startsWith('-')) a = a.slice(/^-(n|s|e|f|p|w)$|^--(server-num|server-args|error-file|auth-file|xauth-protocol|wait)$/.test(a[0]) ? 2 : 1); continue; }
    break;
  }
  return { argv: a };
}
// A credential file a routine may not read, through the Read/Grep/Glob tools or a `<` redirect. The path is
// normalised (resolved against the folder and realpath'd) before matching, so `..` and symlinks can't dodge it.
function credentialDeny(p, vcwd, role, io) {
  if (!p || p === '-') return null;
  const exRaw = p.replace(/^~(?=\/|$)/, io.home);
  const abs = realOf(isAbsolute(exRaw) ? exRaw : resolve(vcwd, exRaw), io);
  const cred = /^\/proc(\/|$)/.test(abs) || /(^|\/)\.git(\/|$)/.test(abs) || /(^|\/)\.(gitconfig|git-credentials|netrc|npmrc)$/.test(abs)
    || abs.includes('/.config/gh/') || /(^|\/)\.ssh(\/|$)/.test(abs) || /(^|\/)\.env(\.|$)/.test(abs) || /\.(pem|key)$/.test(abs) || /(^|\/)secrets(\/|$)/.test(abs);
  return cred ? deny(`routine (${role}): ${p} may hold credentials; read project files with the Read/Grep/Glob tools`) : null;
}
// A path a routine writes (a shell redirect): the scratchpad, or inside the project and not protected. A `$`/backtick is
// refused; an unquoted glob is already refused at the command level.
function writeTarget(what, p, vcwd, role, io, input) {
  // a shell redirect target: refuse anything the shell would expand ($, `, glob, brace, a leading ~), so the literal
  // path the guard checks is the path that gets written (projectRel resolves it but doesn't expand ~).
  if (/[$`*?[{]/.test(p) || /^~/.test(p)) return deny(`routine (${role}): no variable, glob, brace or ~ in a write path (${p})`);
  if (p === '/dev/null' || /^\/dev\/(stdout|stderr|fd\/\d+)$/.test(p)) return null;
  const rel = projectRel(p, vcwd, io);
  if (rel !== null) {
    if (protectedRel(rel)) return deny(`routine (${role}): ${what} on ${rel} (a rules, CI or gate file) is not allowed`);
  }
  const kit = kitPath(p, vcwd, io); // fix pass 4 (P4-S4): the path's place in its own worktree, as writePath reads it
  if (kit !== null) {
    return deny(`routine (${role}): ${what} on ${p} (${kit} in a worktree of this repository: a rules, CI or gate ` +
      'file) is not allowed');
  }
  if (rel !== null) {
    if (role === 'pr-advisor' && !/^(\.checkpoints|\.gate)(\/|$)/.test(rel)) return deny(`routine (pr-advisor): ${what} on ${rel}; the PR Advisor writes only its notes (.checkpoints/, .gate/)`);
    return null;
  }
  if (insideDir(p, input.scratchpad_dir, vcwd, io)) return null;
  return deny(`routine (${role}): ${what} must write inside the project or the scratchpad (${p})`);
}
// date reads the clock only: no -s (set), no file (-f / -r), no operand. `date`, `date -u`, `date +FORMAT` pass; FORMAT
// (the word after quote removal) holds only letters, digits and % : _ space . , / - (fix pass 3, P3-3: a date word
// cannot carry a separator, even inside quotes).
function dateCheck(args, role) {
  for (const a of args) {
    if (a === '-u' || a === '--utc' || a === '--universal' || a === '-R' || a === '--rfc-email') continue;
    if (/^\+[A-Za-z0-9%:_ .,\/-]*$/.test(a)) continue;
    return deny(`routine (${role}): date reads the clock only (date, date -u, date +FORMAT)`);
  }
  return null;
}
function npmCheck(argv, vcwd, role, io) {
  if (role === 'night-shift' && argv.join(' ') === NIGHT_NPM) {
    if (projectRel(vcwd, vcwd, io) !== '.') return deny('routine (night-shift): run the toolkit install from the project folder, not after a cd');
    for (const d of [io.projectDir, join(io.projectDir, 'tools'), io.home]) {
      if (io.exists(join(d, '.npmrc'))) return deny(`routine (night-shift): ${join(d, '.npmrc')} exists; npm config can change what installs`);
    }
    const shadow = originMainCheck(io.projectDir, io, role); // SA-2
    if (shadow) return deny(shadow);
    const same = io.git(['diff', '--quiet', 'origin/main', '--', 'tools/package.json', 'tools/package-lock.json', 'tools/npm-shrinkwrap.json'], io.projectDir);
    if (same.code !== 0) return deny("routine (night-shift): the toolkit's manifest differs from main's; install only main's lockfile");
    // kit-v3-5 (SA5-1): npm reads tools/npm-shrinkwrap.json before the lockfile, so an untracked one refuses too
    const loose = io.git(['ls-files', '--others', '--', 'tools/npm-shrinkwrap.json'], io.projectDir);
    return loose.code === 0 && !loose.out.trim() ? null : deny('routine (night-shift): an untracked tools/npm-shrinkwrap.json would decide what npm installs');
  }
  return deny(`routine (${role}): npm only as "${NIGHT_NPM}" (night shift; the PR Advisor installs nothing)`);
}

// R-PLAIN (fix pass 3), routines only: a routine's Bash line must be in a plain form that parseShell splits exactly as
// bash does, or it is refused. It is checked on the raw text before parseShell, in a function of its own, so a parser
// slip cannot turn it off. Outside quotes: ASCII letters and digits, space, tab, newline, _ - . / : = @ % + , ^, a ~
// that does not start a word or follow = or :, and the operators && || ; | |& & > >> >| < &> &>> (a redirect may
// follow a file-descriptor number) and >& before a number or -. Inside single quotes: no control character but
// newline; inside double quotes: no $, backtick or backslash either. Every quote closed. Narrowed where parseShell and
// bash read this form differently: no <& (parseShell reads its & as a background &), no quoted word right before a <
// or > (bash passes '2'>x's 2 as an argument), no quoted NAME= before a command's program (bash runs "TZ=x" as a
// program, not as an assignment), and no ;; or ;& (case tokens). Returns what it found, or null.
// R-PROG (fix pass 4), a clause of R-PLAIN: every command (what a newline, ; & && || | or |& ends) is zero or more
// settings NAME=value with NAME unquoted and in ROLE_ENV_OK, then its program word, unquoted and one of ROUTINE_PROGS,
// then its arguments and redirects; a redirect (a descriptor number with it) comes only after the program, and a
// command with a word or a redirect but no program is refused. So no cd, wrapper, shell keyword, quoted program or
// program by a path. An R-PLAIN finding is returned at once; R-PROG's first finding is returned as { prog } at the end.
const ROUTINE_PROGS = new Set(['git', 'gh', 'npm', 'node', 'python', 'python3', 'date']);
const PLAIN_CHAR = /[A-Za-z0-9 \t\n_\-.\/:=@%+,^]/;
const PLAIN_CONTROL = /[\x00-\x09\x0b-\x1f\x7f]/;
const PLAIN_DQ = /[$`\\]/;
const PLAIN_END = /^$|^[ \t\n;&|<>]/; // what may follow >& and its number
const NAME_EQ = /^[A-Za-z_][A-Za-z0-9_]*=/;
const shownChar = (c) => (/[\x21-\x7e]/.test(c) ? c
  : `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
export function plainForm(src) {
  // start: where the current word starts; quoted: it holds a quote so far; atCmd: the command has no program word yet
  // (NAME=value words only); target: the next word is a redirect's target
  let start = 0, quoted = false, atCmd = true, target = false;
  // R-PROG: seen: the command has a word or a redirect so far; prog: R-PROG's first finding
  let seen = false, prog = null;
  const word = (k, fdOp) => { // the word that ends at k (a blank, an operator or the end); fdOp: a > or < follows
    const w = src.slice(start, k);
    start = k; quoted = false;
    if (w) seen = true;
    if (!w || (fdOp && /^\d+$/.test(w))) return null; // nothing, or a file-descriptor number of the redirect
    if (target) { target = false; return null; }
    if (!atCmd) return null;
    if (NAME_EQ.test(w)) { // a setting before the program (R-PROG: its name is one of ROLE_ENV_OK)
      if (!ROLE_ENV_OK.has(w.slice(0, w.indexOf('=')))) prog ??= `${w.slice(0, w.indexOf('='))}= may not be set`;
      return null;
    }
    if (/['"]/.test(w) && NAME_EQ.test(w.replace(/['"]/g, ''))) return 'a quoted NAME= before the program';
    if (!ROUTINE_PROGS.has(w)) prog ??= `${w} is not a routine program`; // R-PROG: unquoted, by its bare name
    atCmd = false;
    return null;
  };
  // R-PROG: a newline or a separator ends the command; one with a word or a redirect needs its program
  const cmdEnd = () => { if (seen && atCmd) prog ??= 'a command with no program'; seen = false; };
  for (let i = 0; i < src.length;) {
    const c = src[i];
    if (c === "'" || c === '"') {
      const j = src.indexOf(c, i + 1);
      if (j < 0) return 'an unclosed quote';
      const body = src.slice(i + 1, j);
      if (PLAIN_CONTROL.test(body)) return `a control character (${shownChar(body.match(PLAIN_CONTROL)[0])}) in quotes`;
      if (c === '"' && PLAIN_DQ.test(body)) return `a ${body.match(PLAIN_DQ)[0]} inside double quotes`;
      quoted = true; i = j + 1; continue;
    }
    if (c === ' ' || c === '\t' || c === '\n') {
      const f = word(i);
      if (f) return f;
      if (c === '\n') cmdEnd();
      if (c === '\n') atCmd = true;
      i = start = i + 1; continue;
    }
    if (c === '#') return 'a comment (#)';
    if (c === '$') return 'a $';
    if (c === '`') return 'a backtick';
    if (c === '\\') return 'a backslash';
    if ('(){}[]'.includes(c)) return `a parenthesis, brace or bracket (${c})`;
    if ('!*?'.includes(c)) return `a ${c}`;
    if (c === '~') {
      if (i === start || src[i - 1] === '=' || src[i - 1] === ':') return 'a ~ that starts a word or follows = or :';
      i++; continue;
    }
    if (src.startsWith('<<', i)) return 'a here-document or here-string (<<)';
    if (src.startsWith('<>', i)) return 'a <> redirect';
    if (src.startsWith('<&', i)) return 'a <& redirect';
    if (src.startsWith(';;', i) || src.startsWith(';&', i)) return `a ${src.slice(i, i + 2)}`;
    if ((c === '<' || c === '>') && quoted) return 'a quoted word right before a redirect';
    if (src.startsWith('>&', i)) {
      const m = /^(\d+-?|-)/.exec(src.slice(i + 2));
      if (!m || !PLAIN_END.test(src.slice(i + 2 + m[0].length))) return 'a >& before a word that is not a number or -';
      const f = word(i, true);
      if (f) return f;
      seen = true;
      if (atCmd) prog ??= 'a redirect before the program'; // R-PROG (>& and its number)
      i = start = i + 2 + m[0].length; continue;
    }
    const op = ['&&', '&>>', '&>', '||', '|&', '>>', '>|'].find((o) => src.startsWith(o, i))
      ?? ('&|;<>'.includes(c) ? c : '');
    if (op) {
      const redirect = /[<>]/.test(op);
      const f = word(i, redirect && op[0] !== '&');
      if (f) return f;
      if (redirect) { seen = true; if (atCmd) prog ??= 'a redirect before the program'; } else cmdEnd(); // R-PROG
      if (redirect) target = true; else { atCmd = true; target = false; }
      i = start = i + op.length; continue;
    }
    if (PLAIN_CONTROL.test(c)) return `a control character (${shownChar(c)})`;
    if (!PLAIN_CHAR.test(c)) return `the character ${shownChar(c)}`;
    i++;
  }
  const f = word(src.length);
  if (f) return f;
  cmdEnd();
  return prog === null ? null : { prog };
}
// what plainForm found: R-PROG's { prog } gets a reason of its own (progReason), anything else R-PLAIN's (plainText)
const plainReason = (role, found) => (found.prog ? progReason(role, found.prog) : plainText(role, found));
const progReason = (role, found) => `routine (${role}): start each command with its program by name (${found}): ` +
  'git, gh, npm, node, python, python3 or date, after only TZ=, LC_ALL=, LANG=, LANGUAGE= or NO_COLOR=; ' +
  'redirects after the program; no cd, wrappers or shell keywords';
const plainText = (role, found) => `routine (${role}): write the command plainly (${found}): ` +
  'one command per line or joined with && ; values in quotes; no comments, $, backslashes, here-documents, braces, ' +
  'brackets or parentheses';

async function bash(command, cwd, role, io, input) {
  if (role) { const found = plainForm(command); if (found) return deny(plainReason(role, found)); } // R-PLAIN, first
  const { cmds, subs, unterminated, forks, background, unreadable } = parseShell(command);
  // P3-4 (fix pass 3): git on a line with a background &, or in a call run in the background, is refused below
  const bgCall = input.tool_name !== 'Bash' || input.tool_input?.run_in_background === true;
  if (role && subs) return deny(`routine (${role}): no command substitution ($(...), backticks); run the commands one by one`);
  if (role && unterminated) return deny(`routine (${role}): an unterminated here-document; the command can't be read safely`);
  let vcwd = cwd, dayAsk = null, lost = null; // lost: the line's first NO-WAIT refusal
  // day sessions (fix round SA-8): a line that names GIT_DIR, GIT_WORK_TREE, GIT_COMMON_DIR or GIT_INDEX_FILE in its
  // raw text or in any word once quotes are removed (a prefix, an export, a GIT''_DIR= spelling) asks: git then reads
  // another folder or index, and the guard cannot follow it. The scan goes on, so a later deny in the line still wins.
  if (!role && (GIT_PLACE_VARS.test(command) || cmds.some((c) => [...c.argv, ...c.redirects, ...c.reads].some((w) => GIT_PLACE_VARS.test(w))))) {
    dayAsk = ask('kit and gate files ask first in a day session: the line names GIT_DIR, GIT_WORK_TREE, GIT_COMMON_DIR or ' +
      'GIT_INDEX_FILE, which point git at another folder or index, and the guard cannot follow it');
    lost = `${NW}the line names GIT_DIR, GIT_WORK_TREE, GIT_COMMON_DIR or GIT_INDEX_FILE, which point git at another folder the guard cannot follow; search for those names with the Grep tool, put text that names them in a file with the Write tool (git commit -F <file>, gh's --body-file <file>), or cd to that folder in a call of its own and run git there`;
  }
  // MAIN-REF (guard-repair): a line that sets a variable which changes what git reads (its config: a GIT_CONFIG variable,
  // HOME or XDG_CONFIG_HOME; its objects: GIT_REPLACE_REF_BASE), as a word NAME=value once quotes are removed or as the
  // bare name after export, read and the like, and runs git, is asked, an agent refused, where git is met below
  const setsConfig = !role && cmds.some((c) => c.argv.some((w) => /^(GIT_CONFIG\w*|GIT_REPLACE_REF_BASE|HOME|XDG_CONFIG_HOME)\+?=/.test(w)
    || (/^(GIT_CONFIG\w*|GIT_REPLACE_REF_BASE|HOME|XDG_CONFIG_HOME)$/.test(w) && /^(export|declare|typeset|local|readonly|read|printf)$/.test(c.argv[0]))));
  // day sessions (fix pass 3, D-ASK): a line holding a form the guard does not read (parseShell's unreadable) asks, and
  // an agent is refused; the scan goes on, so a later deny in the line still wins. Routines: R-PLAIN refuses it first.
  if (!role && unreadable) {
    if (input.agent_id) {
      return deny(`${KIT_AGENT}; an agent writes its shell lines without ${unreadable} ` +
        "(the guard can't fully read them)");
    }
    dayAsk ??= ask("kit and gate files ask first in a day session: the guard can't fully read this line " +
      `(${unreadable}), so it asks instead of guessing; write it without ${unreadable}, or approve it`);
    lost ??= `${NW}the guard can't fully read this line (${unreadable}); write it without that: one plain command per line, no comment or line continuation, a quoted here-document delimiter, or the Write tool for a file's text`;
  }
  // day sessions (fix round R-a..R-e): known false is the unknown ("lost") folder, a state, not a folder; lead stays
  // true while the line has run nothing but cd, pushd and popd; stack is the line's pushd stack (null: an unknown entry)
  const dirs = { stack: [], known: true, lead: true };
  // what git() reads of the whole line: alone, the line is this one command (parseShell drops the empty command after
  // a trailing ';' or newline), with no pipe, background job, subshell or substitution (fix pass 2, SD-1); gitBefore
  // (set below once a git command has run): a git command came earlier in the line (fix pass 2, SD-3, day main folder)
  const line = { alone: cmds.length === 1 && !forks && !subs };
  for (const c of cmds) {
    if (role && c.expand) return deny(`routine (${role}): an unquoted glob (* ?) or ~ would be expanded by the shell past the guard; quote it, or name the files`);
    let argv;
    if (role) { const u = unwrapRole(c.argv, role); if (u.deny) return deny(u.deny); argv = u.argv; }
    else {
      const u = unwrap(c.argv);
      argv = u.argv;
      if (u.unreadable) { // SEC-U7B-1: a wrapper form the guard does not follow asks, an agent is refused; the scan goes on
        if (input.agent_id) return deny(`${KIT_AGENT}; an agent runs commands without ${u.unreadable} (a wrapper form the guard does not follow)`);
        dayAsk ??= ask(`kit and gate files ask first in a day session: the guard does not follow ${u.unreadable} in front of a command ` +
          '(where git runs, on which words, or whether it runs), so it asks instead of guessing; write it without that, or approve it');
        lost ??= `${NW}the guard does not follow ${u.unreadable} in front of a command; write the command plainly, without that`;
      }
    }
    if (!role) { // day sessions (kit-v3-3): a kit write asks; the scan goes on, so a later deny in the line still wins
      const w = dayShellWrites(c, argv, dirs.known ? vcwd : null, io, input);
      if (w?.deny) return w;
      dayAsk ??= w;
      lost ??= w?.noWait;
    }
    if (!role) { // where the next command runs (R-a..R-e); the checks below read an unknown folder as the project folder
      vcwd = dayFolder(c, argv, vcwd, dirs, subs || forks, io);
      if (!dirs.known) vcwd = io.projectDir;
    }
    if (role) { // fix pass 4 (P4-S3, a second layer under R-PROG): a command with no program has its redirects checked
      for (const r of c.redirects) { const d = writeTarget('a redirect', r, vcwd, role, io, input); if (d) return d; }
      for (const r of c.reads) { const d = credentialDeny(r, vcwd, role, io); if (d) return d; }
    }
    if (!argv.length) continue;
    // SA-d: git run under one of its own helper names is read as git (`git <name>` itself runs `git-<name>`)
    if (!role && GIT_HELPER.test(argv[0].split('/').pop())) argv = ['git', argv[0].split('/').pop().slice(4), ...argv.slice(1)];
    const rawProg = argv[0];
    const prog = basename(rawProg);
    if (!role && (prog === 'cd' || prog === 'pushd' || prog === 'popd')) continue;
    // SAME-GAP rule U: a program the guard does not strip, with git or gh among its later words, may run them unread:
    // asked (an agent refused); git or gh is then read from that word on, which can only add a deny
    const front = !role && prog !== 'git' && prog !== 'gh' && !NON_RUNNERS.has(rawProg) && !rawProg.startsWith('-');
    const gw = front ? argv.findIndex((w, k) => k > 0 && gitWord(w)) : -1;
    if (gw > 0) {
      if (input.agent_id) return deny(`${KIT_AGENT}; an agent runs git and gh as their own command, not behind ${shownWord(prog)}`);
      dayAsk ??= ask(`kit and gate files ask first in a day session: the guard does not read ${shownWord(prog)} in front of git or gh, ` +
        'so it asks instead of guessing; run git or gh as their own command, or approve it');
      lost ??= `${NW}the guard does not read ${shownWord(prog)} in front of git or gh; run git or gh as their own command`;
      const h = argv[gw].split('/').pop(), sub = h.startsWith('git-') ? ['git', h.slice(4), ...argv.slice(gw + 1)] : argv.slice(gw);
      const r2 = h === 'gh' ? await gh(sub, role, io, vcwd, input) : await git(sub, vcwd, role, io, input, line);
      if (r2?.deny && (!(sub[1] ?? '').startsWith('-') || GIT_GLOBAL.test(sub[1]))) return r2; // SA-g: a data word before an option asks
      continue;
    }
    // ADV-R4-1: xargs behind such a program is read from each xargs word on, as at the front (R3-WAY): it asks unless a
    // read-only program follows it, an agent refused. R4-1: so is every wrapper whose options carry command words
    // (carriesWords: WRAP_OPTS's split and input), since a word test cannot see a program inside an option's value
    let seen = 0; // at most 8 such words are read, so a very long line stays cheap; a ninth asks
    const xu = front ? argv.map((w, k) => (k > 0 && w.split('/').slice(-1).some(carriesWords) && ++seen < 9 ? unwrap(argv.slice(k)).unreadable : null)).find(Boolean)
      ?? (seen > 8 ? 'more than 8 wrappers' : null) : null;
    if (xu) {
      if (input.agent_id) return deny(`${KIT_AGENT}; an agent does not run ${xu} behind ${shownWord(prog)} (a form the guard does not follow)`);
      dayAsk ??= ask(`kit and gate files ask first in a day session: the guard does not follow ${xu} behind ${shownWord(prog)}, ` +
        'so it asks instead of guessing; write it without that, or approve it');
      lost ??= `${NW}the guard does not follow ${xu} behind ${shownWord(prog)}; write it without that, naming the files or words directly (for an edit, the Edit tool)`;
    }
    // RUNNERS (guard-repair): node on a script named under .gate/ runs unasked (settings' allow rules), so the name must
    // be a file inside the project's .gate/: one that climbs out (a .. part, a link, another folder's .gate/) or that the
    // shell expands is refused (after a folder change the guard cannot follow, the name is read from the project folder)
    if (!role && prog === 'node' && /^(\.\/)*\.gate\//.test(argv[1] ?? '')
      && (/[$`*?[{]/.test(argv[1]) || !insideDir(argv[1], join(io.projectDir, '.gate'), vcwd, io))) {
      return deny(`a script named under .gate/ runs unasked, so it must be a file inside the project's .gate/, named plainly (${shownWord(argv[1])}): name the file by its own path`);
    }
    if (prog === 'cd') { // track the folder, so later paths in the line resolve where they will run
      const target = argv[1] && argv[1] !== '-' ? resolve(vcwd, argv[1].replace(/^~(?=\/|$)/, io.home)) : io.home;
      if (role && projectRel(target, vcwd, io) === null && !insideDir(target, input.scratchpad_dir, vcwd, io)) {
        return deny(`routine (${role}): cd outside the project`);
      }
      vcwd = target;
      continue;
    }
    if (role) {
      if (rawProg !== prog) return deny(`routine (${role}): run ${prog} by name, not by a path (${rawProg})`);
      if ((prog === 'git' || prog === 'gh') && argv.some((t) => t.includes('$') || t.includes('`'))) {
        return deny(`routine (${role}): write values out in ${prog} commands (no variables or substitutions)`);
      }
    }
    if (role && prog === 'git' && (background || bgCall)) {
      return deny(`routine (${role}): routines run git in the foreground ` +
        '(no background & or run_in_background on a line with git)');
    }
    if (setsConfig && prog === 'git') { // MAIN-REF: this git would read another config, or other objects
      if (input.agent_id) return deny(`${KIT_AGENT}; an agent runs git on a line that sets no GIT_CONFIG variable, GIT_REPLACE_REF_BASE, HOME or XDG_CONFIG_HOME (they can move origin/main)`);
      dayAsk ??= ask('kit and gate files ask first in a day session: the line sets a GIT_CONFIG variable, GIT_REPLACE_REF_BASE, HOME or XDG_CONFIG_HOME and runs git, ' +
        'which then reads another config or other objects and can move origin/main, the ref the main-folder rule trusts; write it without that, or approve it');
      lost ??= `${NW}the line sets a variable that changes the config or objects git reads, and runs git; run git without setting GIT_CONFIG variables, GIT_REPLACE_REF_BASE, HOME or XDG_CONFIG_HOME in that line`;
    }
    let r = null;
    if (prog === 'git') { r = await git(argv, vcwd, role, io, input, line); line.gitBefore = true; }
    else if (prog === 'gh') r = await gh(argv, role, io, vcwd, input);
    else if (role) r = await routineProgram(prog, argv, vcwd, role, io);
    if (!role && r?.ask) { // NO-WAIT: a main-folder check after a folder change the guard cannot follow is marked too
      dayAsk ??= r;
      lost ??= r.noWait ?? (dirs.known || !/^the main folder stays/.test(r.ask) ? null : `${NW}after a folder change the guard cannot follow, it cannot tell whether ${prog} moves the main folder; run it in a call of its own, from the folder it is for`);
      continue;
    }
    if (r) return r;
  }
  return lost && dayAsk ? { ...dayAsk, noWait: lost } : dayAsk;
}

// ---------- day sessions: kit writes and main-folder moves (kit-v3-3) ----------
// A seatbelt in a watched session, not a wall: scripts, inline code and the other writers are not inspected (stated
// limits L1-L4); the PR review and Mustafa's go remain the wall. A subagent (agent_id set; agent_type alone is also set
// in a session started with --agent, so it is never checked: E10-6) is refused where the main session is asked.
const KIT_AGENT = 'kit and gate files are edited by the main session, which asks Mustafa first';
const GIT_PLACE_VARS = /GIT_(DIR|WORK_TREE|COMMON_DIR|INDEX_FILE)/; // fix round SA-8
// git's own options before its subcommand: behind an unknown program they keep git's deny (the plugin review on SA-g)
const GIT_GLOBAL = /^(-[cCpP]|--(git-dir|work-tree|namespace|exec-path|config-env|no-pager|paginate|bare|no-replace-objects|literal-pathspecs|glob-pathspecs|noglob-pathspecs|icase-pathspecs|no-optional-locks|super-prefix|attr-source|no-lazy-fetch|no-advice))(=|$)/;
// SAME-GAP rule U: programs that only read their words (never run one), so git or gh among them asks nothing
const NON_RUNNERS = new Set(['echo', 'printf', 'which', 'type', 'whereis', 'grep', 'egrep', 'fgrep', 'ls', 'cat', 'head', 'tail', 'wc',
  'test', '[']);
// git clone's options that take the next word as their value (F-b: so the URL and the folder are found)
const CLONE_VALUE = new Set(['-o', '--origin', '-b', '--branch', '-u', '--upload-pack', '--reference', '--reference-if-able',
  '--depth', '--shallow-since', '--shallow-exclude', '-c', '--config', '--template', '-j', '--jobs', '--filter',
  '--bundle-uri', '--server-option', '--ref-format', '--revision']);
// git 2.43's documented clone flags that take no value (fix pass 3, P3-7): any other option word is unknown
const CLONE_FLAGS = new Set(['-q', '--quiet', '-v', '--verbose', '--progress', '-n', '--no-checkout', '--bare',
  '--mirror', '-l', '--local', '--no-local', '--no-hardlinks', '-s', '--shared', '--dissociate', '--recursive',
  '--recurse-submodules', '--single-branch', '--no-single-branch', '--no-tags', '--tags', '--shallow-submodules',
  '--no-shallow-submodules', '--remote-submodules', '--no-remote-submodules', '--sparse', '--reject-shallow',
  '--no-reject-shallow', '--also-filter-submodules']);
// the folder git clone makes when none is given: the URL's last part without a trailing / or /.git, and without .git
// or .bundle (as git's own guess)
const cloneDir = (url) => url.replace(/\/+$/, '').replace(/\/\.git$/, '').replace(/\/+$/, '').split(/[/:\\]/).pop()
  .replace(/\.(git|bundle)$/, '');
// The paths a writer command writes (its targets), as the words it was given.
function writtenBy(argv) {
  const prog = basename(argv[0] ?? '');
  const words = (a, valueOpts = []) => { // positional words and the -t/--target-directory folder
    const pos = []; let tdir = null;
    for (let i = 0; i < a.length; i++) {
      const w = a[i];
      if (w === '--') { pos.push(...a.slice(i + 1)); break; }
      if (w === '-t' || w === '--target-directory') { tdir = a[++i] ?? ''; continue; }
      if (w.startsWith('--target-directory=')) { tdir = w.slice(19); continue; }
      if (/^-t./.test(w) && ['cp', 'mv', 'ln'].includes(prog)) { tdir = w.slice(2); continue; }
      if (w.startsWith('-') && w.length > 1) { if (valueOpts.includes(w)) i++; continue; }
      pos.push(w);
    }
    return { pos, tdir };
  };
  const a = argv.slice(1);
  if (prog === 'tee' || prog === 'rm') return words(a).pos;
  if (prog === 'touch') return words(a, ['-r', '-d', '--reference', '--date']).pos;
  if (prog === 'truncate') return words(a, ['-s', '-r', '--size', '--reference']).pos;
  if (prog === 'cp' || prog === 'ln') {
    const { pos, tdir } = words(a, ['-S', '--suffix']);
    if (tdir !== null) return [tdir];
    return pos.length > 1 ? [pos[pos.length - 1]] : prog === 'ln' && pos.length === 1 ? [basename(pos[0])] : [];
  }
  if (prog === 'mv') {
    const { pos, tdir } = words(a, ['-S', '--suffix']);
    return tdir !== null ? [...pos, tdir] : pos;
  }
  if (prog === 'git' && (a[0] === 'rm' || a[0] === 'mv')) return words(a.slice(1)).pos;
  if (prog === 'git' && a[0] === 'worktree' && a[1] === 'add') { // F-b: git worktree add [opts] <path> [<commit-ish>]
    for (let i = 2; i < a.length; i++) {
      const w = a[i];
      if (w === '--') return a[i + 1] === undefined ? [] : [a[i + 1]];
      if (w === '-b' || w === '-B' || w === '--reason') { i++; continue; }
      if (w.startsWith('-') && w.length > 1) continue;
      return [w];
    }
    return [];
  }
  if (prog === 'git' && a[0] === 'clone') { // F-b: git clone [opts] <url> [<dir>]; --separate-git-dir writes there too
    const pos = [], gitDir = [];
    let unknown = false; // fix pass 3 (P3-7): an option the guard does not know, which may take the next word
    for (let i = 1; i < a.length; i++) {
      const w = a[i];
      if (w === '--') { pos.push(...a.slice(i + 1)); break; }
      if (w === '--separate-git-dir') { gitDir.push(a[++i] ?? ''); continue; }
      if (w.startsWith('--separate-git-dir=')) { gitDir.push(w.slice(19)); continue; }
      if (CLONE_VALUE.has(w)) { i++; continue; }
      if (w.startsWith('-') && w.length > 1) { if (!w.includes('=') && !CLONE_FLAGS.has(w)) unknown = true; continue; }
      pos.push(w);
    }
    // fix pass 2 (SD-5): every positional word after the first (an option the guard does not know may take a value,
    // which shifts the URL and the folder); fix pass 3 (P3-7): the folder git would make from the URL only where a word
    // can be the URL with no folder after it: the only positional word, and, after an unknown option, the second one
    // (leaving out the results . and .., which name no new folder: git clone . <dir>)
    const made = [...(pos.length === 1 ? [pos[0]] : []), ...(unknown && pos.length > 1 ? [pos[1]] : [])]
      .map(cloneDir).filter((d) => d && d !== '.' && d !== '..');
    return [...pos.slice(1), ...made, ...gitDir];
  }
  if (prog === 'sed' || prog === 'perl') { // sed -i / --in-place[=SUF] (any prefix from --i: SA-5); perl -i / -pi / -pi.bak
    const inPlace = prog === 'sed' ? (w) => /^-[^-]*i/.test(w) || (w.split('=')[0].length >= 3 && '--in-place'.startsWith(w.split('=')[0]))
      : (w) => /^-p?i/.test(w);
    // every word that is not an option or an option's value is a target (fix round, by construction): a script given
    // as a word of its own (no -e) is read as a path too, which only asks more; an attached -es/a/b/ or an abbreviated
    // --expr= no longer makes the first file look like the script
    let edits = false; const pos = [];
    const valueOpts = prog === 'sed' ? ['-e', '-f', '-l', '--expression', '--file', '--line-length'] : ['-e', '-E'];
    for (let i = 0; i < a.length; i++) {
      const w = a[i];
      if (w === '--') { pos.push(...a.slice(i + 1)); break; }
      if (w.startsWith('-') && w.length > 1) {
        if (inPlace(w)) edits = true;
        if (valueOpts.includes(w) || (prog === 'perl' && /^-[pnl]*e$/.test(w))) i++;
        continue;
      }
      pos.push(w);
    }
    return edits ? pos : [];
  }
  return [];
}
function dayShellWrites(c, argv, vcwd, io, input) {
  const agent = !!input.agent_id;
  let first = null, lost = null; // lost: the first NO-WAIT refusal among the targets
  const prog = basename(argv[0] ?? '');
  const writer = prog === 'git' ? `git ${argv[1]}` : prog;
  const targets = [...c.redirects.map((t) => ['a redirect', t]), ...writtenBy(argv).map((t) => [writer, t])];
  for (const [what, raw] of targets) {
    if (raw === '/dev/null' || /^\/dev\/(stdout|stderr|tty|fd\/\d+)$/.test(raw)) continue;
    if (/[$`*?[{]|^~[^/]/.test(raw)) { // NW-S6: a ~+, ~- or ~name prefix is expanded by the shell, not a relative path
      if (agent) return deny(`${KIT_AGENT}; an agent spells its write targets out (${what} writes ${raw}, a ` +
        'variable, substitution or glob the guard cannot resolve)');
      first ??= ask(`kit and gate files ask first in a day session: ${what} writes ${raw}, which the guard cannot ` +
        'resolve (a variable, substitution or glob)');
      // NO-WAIT: a quoted literal name with these signs has no other spelling, so only expanded or script words are marked
      if (/[$`]|^~/.test(raw) || c.expand || prog === 'sed' || prog === 'perl') lost ??= `${NW}${what} writes ${raw.slice(0, 200)}, which the guard cannot resolve (a variable, substitution or glob); name each file plainly, give a sed script with -e, or change the file with the Edit tool`;
      continue;
    }
    const t = raw.replace(/^~(?=\/|$)/, io.home);
    if (vcwd === null && !isAbsolute(t)) { // R-a: a relative target while the folder is unknown is unresolvable too
      if (agent) return deny(`${KIT_AGENT}; after a cd the guard cannot follow, an agent's ${what} cannot write the ` +
        `relative ${raw} (${UNKNOWN_FIX})`);
      first ??= ask(`kit and gate files ask first in a day session: ${what} writes ${raw} after a cd the guard ` +
        `cannot follow, so it cannot tell which folder that is (${UNKNOWN_FIX})`);
      lost ??= `${NW}${what} writes the relative ${raw.slice(0, 200)} where the guard cannot tell the folder (after a pipe, a subshell or a cd it cannot follow); write to an absolute path`;
      continue;
    }
    const rel = kitPath(t, vcwd ?? io.projectDir, io) ?? kitDir(t, vcwd ?? io.projectDir, io);
    if (rel === null) continue;
    if (agent) return deny(`${KIT_AGENT}: ${rel}`);
    first ??= ask(`kit and gate files ask first in a day session: ${rel} (${what})`);
    if (/ \(the guard could not list (this repository's worktrees|its files)\)$/.test(rel)) lost ??= `${NW}git could not list what ${raw.slice(0, 200)} reaches; retry, or write to a named file rather than a folder`;
  }
  return lost ? { ...first, noWait: lost } : first;
}
// Where the next command of a day line runs (fix round R-a..R-e, after S-4 and findings 5-8). The folder is known only
// where the line's text fixes it; anything else makes it unknown (dirs.known false), and an unknown folder makes both
// checks ask: a relative write target asks (an agent is refused), and the main-folder check reads the project folder.
// Followed (R-b, R-c, R-d): a cd, pushd or popd in the line's leading run (before any other command), spelled as the
// bare word, reached only through `if`, `{`, `time`, `builtin` or `command` (-p, --), not after `||`, nor after `&&`
// while the folder is unknown (fix pass 2, SD-4: the cd before it may have failed, and bash then skips this one), in
// a line with no subshell, pipe, background job or substitution; its target absolute, `.`, `..`, or starting with
// `./` or `../`, with no option but `-L` (cd) and `--`, and a folder that exists and can be entered now (so the cd
// cannot fail); pushd and popd on a stack of known entries. Unknown by construction: bare names (CDPATH,
// cdable_vars), `~`, no target (HOME), `-`, variables and globs; a cd behind `!` (SD-4: it turns the cd's success into
// a failure, so a later `&&` skips), then/else/elif/do/while/until (a branch or loop may skip or repeat it), behind
// `command -v`/`-V` (it does not run), a program wrapper, exec or a VAR= prefix, or spelled as a path. R-e: after
// source, `.`, eval, exec, function, trap or alias (fix pass 2, V-1: a function defined with the keyword, a DEBUG or
// RETURN trap, or an alias can run a cd in this shell later in the line), or a program word that starts with `-` or
// holds `$` or a backtick, the folder is unknown (only shell builtins move the shell's folder).
const UNKNOWN_FIX = 'write to an absolute path, or put the cd first in the line';
const CD_REACH = new Set(['if', '{', 'time', 'builtin', 'command', '-p', '--']);
function dayFolder(c, argv, vcwd, dirs, forked, io) {
  const unknown = () => { dirs.known = false; return vcwd; };
  const prefix = c.argv.slice(0, c.argv.length - argv.length);
  const prog = argv.length ? basename(argv[0]) : '';
  if (prog !== 'cd' && prog !== 'pushd' && prog !== 'popd') {
    // a bare keyword (`}`, `fi`, `done`) runs nothing; every other command ends the leading run
    if (!argv.length && !c.redirects.length && !c.reads.length && prefix.every((w) => WRAPPERS.has(w))) return vcwd;
    dirs.lead = false;
    if (prefix.includes('exec') || ['source', '.', 'eval'].includes(prog) || /^-|[$`]/.test(argv[0] ?? '')) return unknown();
    if (['function', 'trap', 'alias'].includes(prog)) return unknown(); // fix pass 2 (V-1), as command words only
    return vcwd;
  }
  const here = dirs.known ? vcwd : null;
  if (!dirs.lead || forked || c.sep === '||' || argv[0] !== prog || !prefix.every((w) => CD_REACH.has(w))) {
    dirs.lead = false; // no later cd, pushd or popd is followed, so the stack is not read again
    return unknown();
  }
  // fix pass 2 (SD-4): joined by && while the folder is unknown, bash may have skipped it (the cd before it failed):
  // the folder stays unknown, and so does a stack a skipped pushd or popd may not have changed
  if (c.sep === '&&' && !dirs.known) {
    if (prog !== 'cd') dirs.stack = null;
    return unknown();
  }
  let a = argv.slice(1);
  if (prog === 'cd') while (/^-L+$/.test(a[0] ?? '')) a = a.slice(1);
  if (a[0] === '--') a = a.slice(1);
  if (prog === 'popd' || (prog === 'pushd' && !a.length)) { // popd, or pushd alone (swaps the top two)
    if (a.length || !dirs.stack?.length) { dirs.stack = null; return unknown(); }
    const top = dirs.stack.shift();
    if (prog === 'pushd') dirs.stack.unshift(here);
    if (top === null) return unknown();
    dirs.known = true;
    return top;
  }
  const t = a[0];
  const fixed = a.length === 1 && (isAbsolute(t) || /^\.\.?(\/|$)/.test(t)) && !/[$`*?[{]/.test(t);
  const to = fixed && (here !== null || isAbsolute(t)) ? resolve(here ?? '/', t) : null;
  if (to === null || !(io.isDir ? io.isDir(to) : io.exists(to))) {
    if (prog === 'pushd') dirs.stack = null;
    return unknown();
  }
  if (prog === 'pushd') dirs.stack?.unshift(here);
  dirs.known = true;
  return to;
}
// The file tools on a kit path (kit-v3-3 item 1): the main session is asked, a subagent (agent_id) refused.
function dayEdit(tool, ti, cwd, io, input) {
  if (!['Edit', 'Write', 'NotebookEdit', 'MultiEdit'].includes(tool)) return null;
  const p = String(ti.file_path ?? ti.notebook_path ?? '');
  if (!p) return null;
  const rel = kitPath(p, cwd, io);
  if (rel === null) return null;
  if (input.agent_id) return deny(`${KIT_AGENT}: ${rel}`);
  return ask(`kit and gate files ask first in a day session: ${rel}`);
}

// The routine shell is a FIXED set: git, gh, `npm ci`, node/python on main's scripts, and date (the clock). Everything
// else — file tools, shells, installers, the network — is refused; reading and searching go through Read/Grep/Glob
// (Advisor's scope reset). The common denials name what to use instead.
async function routineProgram(prog, argv, vcwd, role, io) {
  if (prog === 'npm') return npmCheck(argv, vcwd, role, io);
  if (prog === 'node' || prog === 'nodejs' || prog === 'python' || prog === 'python3') return interpreter(prog, argv, vcwd, role, io);
  if (prog === 'date') return dateCheck(argv.slice(1), role);
  if (prog === 'sudo' || prog === 'su' || prog === 'doas') return deny(`routine (${role}): no ${prog}`);
  if (prog === 'kill' || prog === 'pkill' || prog === 'killall') return deny(`routine (${role}): stop the background saver with the TaskStop tool, not ${prog}`);
  if (NET.has(prog)) return deny(`routine (${role}): ${prog} reaches the network; routines never read the web — research is a daytime task`);
  if (INSTALLERS.has(prog)) return deny(`routine (${role}): ${prog} installs or runs downloaded code; the only install is "${NIGHT_NPM}"`);
  if (SHELLS.has(prog) || CODE_RUNNERS.has(prog)) return deny(`routine (${role}): ${prog} can run other commands; a routine runs only git, gh, npm ci, and node or python on main's tracked scripts`);
  // every other program, the file tools included (cat, ls, find, grep, sort, cp, mv, rm, sed, awk, mkdir, ...):
  return deny(`routine (${role}): the shell runs only git, gh, npm ci, node or python (main's tracked scripts) and date; read and search files with the Read, Grep and Glob tools, and edit with Edit/Write`);
}

// Routines run only a tracked script whose working copy equals main's (R2); the PR Advisor runs none.
function interpreter(prog, argv, vcwd, role, io) {
  if (role === 'pr-advisor') return deny("routine (pr-advisor): the PR Advisor runs no program; CI's gate and smoke results stand in");
  if (!['node', 'python', 'python3'].includes(prog)) return deny(`routine (${role}): ${prog} is not one of the routines' interpreters`);
  const flags = prog === 'node' ? ['--test', '--check'] : ['-I', '-B', '-u'];
  let i = 1;
  for (; i < argv.length && argv[i].startsWith('-'); i++) {
    if (!flags.includes(argv[i])) return deny(`routine (${role}): ${prog} ${argv[i]}: routines run only main's tracked scripts`);
  }
  const script = argv[i];
  if (!script || script === '-') return deny(`routine (${role}): ${prog} needs a tracked script file`);
  const rel = projectRel(script, vcwd, io);
  if (rel === null) return deny(`routine (${role}): ${script} is outside the project`);
  if (DENIED_SCRIPTS.has(rel) || rel.startsWith('.gate/')) return deny(`routine (${role}): ${rel} runs code from the tree; not in routines in phase 0`);
  const root = io.projectDir;
  if (io.git(['ls-files', '--error-unmatch', '--', rel], root).code !== 0) return deny(`routine (${role}): ${rel} is not a tracked file`);
  const shadow = originMainCheck(root, io, role); // SA-2: the next line's origin/main is refs/remotes/origin/main's commit
  if (shadow) return deny(shadow);
  if (io.git(['diff', '--quiet', 'origin/main', '--', rel], root).code !== 0) return deny(`routine (${role}): ${rel} differs from main's copy`);
  // checkpoint.mjs pushes the branch in a child process the guard never sees: check what it would publish first.
  if (rel === '.claude/scripts/checkpoint.mjs' && /^(save|watch)$/.test(argv[i + 1] ?? '')) {
    const hit = protectedInBranch(vcwd, io);
    return hit ? deny(hit) : null;
  }
  return null;
}

// SD-1 (fix pass 2), the night shift: what the guard checks before the line runs (the switch's target, the commit's
// files, the pushed branch) must be what git then reads, so git switch, commit and push run alone in their call.
const NIGHT_ALONE = {
  switch: ['checks its target', 'run git fetch in its own call first, then git switch <branch> alone'],
  commit: ['checks what it commits', 'run git add in its own call first, then git commit alone'],
  push: ['checks what it pushes', 'run git commit in its own call first, then git push alone'],
};
// fix pass 3 (P3-5), the night shift: a git commit takes only a message and the flags -a, -q, -s and --allow-empty, so
// git commits exactly the staged list (and the unstaged list with -a) and no path or pathspec option reaches git
const NIGHT_COMMIT_FLAG = /^(-a|--all|-q|--quiet|-s|--signoff|--allow-empty)$/;
const NIGHT_COMMIT_ONLY = 'routine (night-shift): git commit here is only git commit [-q] [-a] [-s] [--allow-empty] ' +
  '-m <message>; stage files with git add in its own call first';
// true when every word after `commit` is on the list and a message is given (-m, --message, a bundle of a, q, s with
// m last: the message attached, or the next word)
function nightCommitPlain(args) {
  let message = false;
  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (NIGHT_COMMIT_FLAG.test(t) || /^-[aqs]+$/.test(t)) continue;
    if (t.startsWith('--message=')) { message = true; continue; }
    const m = t === '--message' ? [t, ''] : /^-[aqs]*m([^]*)$/.exec(t);
    if (!m) return false;
    if (m[1] === '' && ++i >= args.length) return false;
    message = true;
  }
  return message;
}
// line: what bash() knows of the whole line ({ alone }); missing, a night switch, commit or push is refused
async function git(argv, vcwd, role, io, input = {}, line = {}) {
  let i = 1;
  if (argv[1] === '--version' || argv[1] === '--help' || argv.length === 1) return null;
  if (argv[1]?.startsWith('-')) return deny('git: no option before the subcommand (run git from the folder, without -C, -c or --git-dir)');
  const sub = argv[i];
  const args = argv.slice(i + 1);
  if (GIT_NEVER[sub]) return deny(`git ${sub} is not allowed here: ${GIT_NEVER[sub]}`);
  if (sub === 'reflog' && /^(expire|delete)$/.test(args[0] ?? '')) return deny('git reflog expire/delete is not allowed here');
  if (sub === 'stash' && /^(drop|clear)$/.test(args[0] ?? '')) return deny('git stash drop/clear is not allowed here');
  if (sub === 'submodule' && args.includes('foreach')) return deny('git submodule foreach runs commands; not here');
  if (sub === 'worktree' && args[0] === 'remove' && args.slice(1).some((a) => a === '--force' || (/^--f/.test(a) && '--force'.startsWith(a.split('=')[0])) || /^-[a-z]*f/.test(a))) return deny('git worktree remove --force deletes untracked work');
  if (sub === 'config' && args.some((a) => /extraheader|credential|token|password/i.test(a) || a === '--list' || a === '-l' || /^--li/.test(a))) return deny('git config: this reads credentials');
  if (sub === 'config' && role) { // plan M4: routines only read a few named keys
    const key = args[0] === '--get' && args.length === 2 ? args[1] : args.length === 1 ? args[0] : '';
    if (!GIT_CONFIG_READ.has(key.toLowerCase())) return deny(`routine (${role}): git config only reads ${[...GIT_CONFIG_READ].join(' or ')} (git config --get <key>)`);
  }
  if (sub === 'merge' && role) return deny(`routine (${role}): no git merge in routines (a day session merges main in)`);
  if (role && !GIT_ROUTINE.has(sub)) return deny(`routine (${role}): git ${sub} is not on the routines' list`);
  if (role === 'pr-advisor' && !GIT_READ.has(sub)) return deny(`routine (pr-advisor): git ${sub}: the PR Advisor only reads`);
  if (role === 'night-shift' && NIGHT_ALONE[sub] && !line.alone) {
    const [checks, fix] = NIGHT_ALONE[sub];
    return deny(`routine (night-shift): git ${sub} runs alone, the only command of its call (the guard ${checks} ` +
      `before the line runs): ${fix}`);
  }
  if (sub === 'commit' && role === 'night-shift' && !nightCommitPlain(args)) return deny(NIGHT_COMMIT_ONLY);
  const rest = gitArgsCheck(sub, args, io);
  if (typeof rest === 'string') return deny(rest);
  if (sub === 'reset') { // only unstaging: [HEAD] [-- <path>...]; anything that could name another commit is refused
    const k = rest.indexOf('--');
    const before = k < 0 ? rest : rest.slice(0, k);
    if (!(before.length === 0 || (before.length === 1 && before[0] === 'HEAD'))) {
      return deny('git reset only unstages here: git reset -q HEAD -- <path>');
    }
  }
  if (sub === 'push') {
    if (!rest.length) return deny('git push: name the remote and the branch (git push origin <branch>)');
    const refs = rest.slice(1).filter((r) => r !== '--');
    if (!refs.length) return deny('git push: name the branch (git push origin <branch>)');
    for (const r of refs) {
      if (r.startsWith('+') || r.startsWith(':') || /(^|:)(refs\/heads\/)?(main|master|HEAD)$/.test(r) || r === 'HEAD') return deny(`git push ${r}: no force, delete, HEAD or main pushes`);
    }
    if (role === 'night-shift') {
      if (rest[0] !== 'origin') return deny('routine (night-shift): push only to origin');
      const cur = io.git(['branch', '--show-current'], vcwd).out.trim();
      if (refs.length !== 1 || refs[0] !== cur) return deny(`routine (night-shift): push only the current branch (${cur || 'none'})`);
      const r = protectedInBranch(vcwd, io);
      if (r) return deny(r);
    }
    if (role === 'pr-advisor') return deny('routine (pr-advisor): the PR Advisor never pushes');
  }
  if (sub === 'fetch' && role) {
    const remote = rest[0];
    if (remote && remote !== 'origin') return deny(`routine (${role}): fetch only from origin`);
    if (rest.slice(1).some((r) => /(^|:|\/)pull\//.test(r))) return deny(`routine (${role}): no pull request refs; read PRs through the GitHub tools`);
  }
  if (sub === 'ls-remote' && role && rest.some((r) => /::|^file:|^\.|^\//.test(r))) return deny(`routine (${role}): ls-remote only on origin`);
  if (sub === 'switch' && role === 'pr-advisor' && !(args[0] === '--detach' && args[1] === 'origin/main' && args.length === 2)) return deny('routine (pr-advisor): the only switch is git switch --detach origin/main');
  if (sub === 'switch' && role === 'pr-advisor') { const s = originMainCheck(vcwd, io, role); if (s) return deny(s); } // SA-2
  // MAIN-REF (guard-repair), day sessions: the other ways to repoint origin/main, or the remote behind it, ask too (an
  // agent is refused): a push or send-pack to a path, a URL or a word the shell expands, a command that writes refs from
  // its input, a symbolic-ref or git remote that writes, and a config line that opens the editor or names a remote, url
  // or include key outside its read forms
  const moves = role ? null
    : (sub === 'push' || sub === 'send-pack') && /^[.~\/]|[$`:*?[{]/.test(rest.find((w) => w !== '--') ?? '') ? 'a path, a URL or an expanded word as the remote can be this repository'
    : /^(fast-import|receive-pack|http-backend)$/.test(sub) ? 'it writes any ref its input names'
    : sub === 'symbolic-ref' && (rest.length > 1 || args.some((w) => /^(-d|--delete)$/.test(w))) ? 'a symbolic ref can repoint origin/main'
    : sub === 'remote' && !(!args.length || /^(get-url|show)$/.test(args[0]) || (args.length === 1 && /^(-v|--verbose)$/.test(args[0]))) ? 'it changes what origin names'
    : sub === 'config' && (args[0] === 'edit' || args.some((a) => /^(-e|--edit)$/.test(a)) || args.some((a) => /[$`*?[{]/.test(a)) || (args.some((a) => /^(remote|url|include|includeif)\./i.test(a))
      && !(args.length === 1 || (args.length === 2 && /^(--get|get)$/.test(args[0]))))) ? 'the editor form or that key decides what a fetch brings and where it lands' : null;
  if (moves) {
    return !input.agent_id ? ask(`kit and gate files ask first in a day session: git ${sub} can move origin/main, the ref the main-folder rule trusts (${moves}); approve it, or leave it out`,
      /^(push|send-pack)$/.test(sub) && /[$`*?[{]/.test(rest.filter((w) => w !== '--')[0] ?? '') ? `${NW}git ${sub}'s remote is a word the shell expands, which the guard cannot resolve; name the remote plainly`
        : sub === 'config' && args.some((a) => /[$`*?[{]/.test(a)) ? `${NW}git config holds a word the shell expands, which the guard cannot read; write its key and value plainly` : undefined)
      : deny(`${KIT_AGENT}; an agent leaves git ${sub} to the main session where it can move origin/main (${moves})`);
  }
  // MAIN-REF (guard-repair): a fetch or pull that says where its refs land can repoint origin/main, the ref the main-folder
  // and run-from-main rules trust: refused in a routine (SA-2), asked in a day session, an agent refused. --stdin and a
  // word the shell expands can say it too; a shortened --stdin or --refmap is read here as well, in case git lists no options
  if ((sub === 'fetch' || sub === 'pull') && args.some((w) => /^--(st(d(in?)?)?$|refma?(=|$))|[$`*?[{]/.test(w) || w.includes(':') || w.startsWith('+') || /^--refmap(=|$)/.test(w))) {
    const how = `git ${sub} names no refspec with ':' or '+', no --refmap or --stdin and no word the shell expands (they can repoint origin/main); fetch as git fetch origin <branch>`;
    if (role) return deny(`routine (${role}): ${how}`);
    return !input.agent_id ? ask(`kit and gate files ask first in a day session: ${how}, or approve it`, args.some((w) => /^--st(d(in?)?)?$|[$`]/.test(w) || (/[*?[{]/.test(w) && !w.includes(':')))
      ? `${NW}git ${sub} takes refspecs from its input or from a word the shell expands, which the guard cannot read; name each refspec as a plain word` : undefined) : deny(`${KIT_AGENT}; an agent's ${how}`);
  }
  if (role) { // SA-2 (fix round): what could repoint origin/main or main, or redirect the next fetch, is refused
    const bad = newBranchNames(sub, args).find((n) => /^(origin\/|refs\/|remotes\/)/.test(n) || n === 'HEAD' || n === 'main');
    if (bad !== undefined) return deny(`routine (${role}): no new branch named ${bad} (origin/, refs/ and remotes/ names, HEAD and main would shadow origin/main or main)`);
    if (sub === 'symbolic-ref' && !(rest.length === 1 && rest[0] === 'HEAD' && args.every((w) => w === 'HEAD' || /^(-q|--quiet|--short|--no-short|--recurse|--no-recurse)$/.test(w)))) {
      return deny(`routine (${role}): git symbolic-ref only reads HEAD here (git symbolic-ref [--short] HEAD); a symbolic ref can repoint origin/main`);
    }
    if (sub === 'remote' && !(args.length === 0 || (args.length === 1 && /^(-v|--verbose)$/.test(args[0])) || /^(get-url|show)$/.test(args[0]))) {
      return deny(`routine (${role}): git remote only reads here (git remote -v, git remote get-url origin); its other forms write the remote's config`);
    }
    if (sub === 'branch' && args.includes('--edit-description')) return deny(`routine (${role}): git branch --edit-description writes git config and waits for an editor`);
  }
  // WT-NIGHT (a): the night's handoff switches only to a branch whose rules, CI and gate files equal main's
  const night = sub === 'switch' && role === 'night-shift' ? switchTargetCheck(args, vcwd, io) : null;
  if (night) return deny(night);
  if (sub === 'commit' && role === 'night-shift') {
    // fix pass 2 (SD-2): git's lists read as DIFF_NAMES gives them (NUL-separated, untrimmed); a list git can't give
    // is refused. fix pass 3 (P3-5): the command names no path (nightCommitPlain), so these lists are all it commits
    // (-a also counts in a message word such as -m -am: a longer list, never a shorter one)
    const lists = [io.git(['diff', '--cached', ...DIFF_NAMES], vcwd)];
    const all = args.some((a) => a === '-a' || a === '--all' || /^-[A-Za-z]*a/.test(a));
    if (all) lists.push(io.git(['diff', ...DIFF_NAMES], vcwd));
    if (lists.some((d) => d.code !== 0)) {
      return deny("routine (night-shift): git can't list what the commit would change; run git status, then commit");
    }
    const top = gitTop(vcwd, io);
    const hit = lists.flatMap((d) => d.out.split('\0')).filter(Boolean)
      .find((f) => kitName(f, top, vcwd, io));
    if (hit) return deny(`routine (night-shift): the commit would change ${hit} (a rules, CI or gate file)`);
  }
  if ((sub === 'rm' || sub === 'mv' || sub === 'add') && role) {
    for (const a of rest.filter((x) => x !== '--')) {
      const rel = projectRel(a, vcwd, io);
      if (rel !== null && protectedRel(rel) && sub !== 'add') return deny(`routine (${role}): git ${sub} ${rel} (a rules, CI or gate file)`);
    }
  }
  if (!role) return mainFolderMove(sub, args, vcwd, io, input, line);
  return null;
}
// A path git printed relative to its top level, as a project-relative path (worktrees under .claude/worktrees/ map
// back to their files).
const gitTop = (vcwd, io) => io.git(['rev-parse', '--show-toplevel'], vcwd).out.trim() || io.projectDir;
function worktreeRel(f, top, vcwd, io) {
  return projectRel(join(top, f), vcwd, io) ?? f;
}
// fix pass 4 (P4-S4, the worktree path rule): a name git printed is a kit path by its place in its own worktree (the
// tree path, what a commit or push publishes) or by its place in the project; the hit reported stays the tree path
const kitName = (f, top, vcwd, io) => protectedRel(f) || protectedRel(worktreeRel(f, top, vcwd, io));
// fix pass 2 (SD-2): how the guard has git list changed files: NUL-separated (-z: a non-ASCII name is not quoted),
// renames off (a kit file moved away still names its old path) and relative output off (diff.relative), so every
// name is relative to the worktree's top. fix pass 3 (P3-6): submodules never hidden (a branch's .gitmodules
// `ignore = all` or diff.ignoreSubmodules would leave out a gitlink added at a kit path). Every caller uses this list.
const DIFF_NAMES = ['--name-only', '-z', '--no-renames', '--no-relative', '--ignore-submodules=none'];
// The first protected file `git diff <DIFF_NAMES> <range...>` names: { hit }, { failed: true } when git can't compare,
// or null.
function protectedHit(range, vcwd, io) {
  const d = io.git(['diff', ...DIFF_NAMES, ...range], vcwd);
  if (d.code !== 0) return { failed: true };
  const top = gitTop(vcwd, io);
  const hit = d.out.split('\0').filter(Boolean).find((f) => kitName(f, top, vcwd, io));
  return hit ? { hit } : null;
}
function protectedInBranch(vcwd, io) {
  const shadow = originMainCheck(vcwd, io, 'night-shift'); // SA-2
  if (shadow) return shadow;
  const h = protectedHit(['origin/main...HEAD'], vcwd, io);
  if (h?.failed) return "routine (night-shift): can't compare the branch with origin/main; fetch it first";
  if (!h) return null;
  return `routine (night-shift): the branch changes ${h.hit} (a rules, CI or gate file); it can't be pushed at night`;
}
// WT-NIGHT (a) (Mustafa, 2026-11-05: "The exception holds only when the branch's rules, CI and gate files match
// main's."): the night shift's handoff may switch its folder to an item's branch only when the target's protected
// files (protectedRel) equal main's, because the folder's hook code runs this session from the next call. Every night
// switch is checked, in any folder. Only the forms git switch <branch>, -c <new> [<start>] and --detach [<ref>] (with
// -q) go on. The target is resolved to a commit as git reads it: a plain name as the branch refs/heads/<name>, else
// refs/remotes/origin/<name> (git switch creates the branch from it), each by its exact full name (fix pass 2, V-3:
// git show-ref --verify, so a tag such as refs/tags/refs/heads/<name> never answers for the branch), then peeled to
// its commit; -c's start point and --detach's ref by rev-parse, as git reads them (the line holds nothing else, SD-1);
// HEAD when none is named. origin/main must be refs/remotes/origin/main's commit (originMainCheck, SA-2); then only
// the two SHAs reach git. The names are read as tree paths, NUL-separated (-z: no quoted names), with renames off (a
// kit file moved away still names its old path) and relative output off (diff.relative). Returns the refusal, or null.
function switchTargetCheck(args, vcwd, io) {
  const R = 'routine (night-shift)';
  const stop = 'stop the item and record it under Decisions needed for a day session';
  let create = null, detach = false;
  const pos = [];
  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--') { pos.push(...args.slice(i + 1)); break; }
    if (t === '-q' || t === '--quiet') continue;
    if (t === '-d' || t === '--detach') { detach = true; continue; }
    if (create === null && (t === '-c' || t === '--create') && i + 1 < args.length) { create = args[++i]; continue; }
    if (create === null && /^-c./.test(t)) { create = t.slice(2); continue; }
    if (create === null && /^--create=./.test(t)) { create = t.slice(9); continue; }
    if (t.startsWith('-')) {
      return `${R}: the guard can't tell where git switch ${args.join(' ')} goes; use git switch <branch>, ` +
        `git switch -c <new> [<start>] or git switch --detach <ref>, or ${stop}`;
    }
    pos.push(t);
  }
  if (pos.length > 1 || (!pos.length && create === null && !detach)) {
    return `${R}: git switch ${args.join(' ')} names no single target; use git switch <branch>, or ${stop}`;
  }
  const name = pos[0];
  const target = name ?? 'HEAD';
  const sha = create !== null || detach ? commitOf(target, vcwd, io)
    : exactCommit(`refs/heads/${name}`, vcwd, io) ?? exactCommit(`refs/remotes/origin/${name}`, vcwd, io);
  const forged = originMainCheck(vcwd, io, 'night-shift');
  if (forged) return forged;
  const main = commitOf(ORIGIN_MAIN, vcwd, io);
  if (sha === null) return `${R}: can't resolve ${target} to a commit; fetch it first (git fetch origin <branch>), ` +
    `or ${stop}`;
  const d = io.git(['diff', ...DIFF_NAMES, main, sha, '--'], vcwd);
  if (d.code !== 0) return `${R}: can't compare ${target} with origin/main; fetch it first (git fetch origin main), ` +
    `or ${stop}`;
  const hit = d.out.split('\0').filter(Boolean).find((f) => protectedRel(f));
  return hit ? `${R}: ${target}'s rules, CI or gate files differ from main's (${hit}); switching this folder would ` +
    `run them in this session: ${stop}` : null;
}
// WT-DAY and WT-UPDATE (kit-v3-3), day sessions only: the main folder (the project folder's own worktree) stays on
// main's reviewed rules, because its hooks and rules are the ones this session runs. What would move it to another
// branch, a PR's head or an old commit asks; the updates from origin/main stay free. Other worktrees are ordinary
// branch work (L11); patch-applying commands are not inspected (L4).
const sameDir = (a, b, io) => fold(realOf(a, io), io) === fold(realOf(b, io), io);
// The guard's own git calls never take a word of the command as an option (S-1): a target is resolved to a commit
// first, and only the SHA goes on. A word starting with '-' never reaches git at all; null when it doesn't resolve.
const ORIGIN_MAIN = 'refs/remotes/origin/main';
function commitOf(ref, vcwd, io) {
  if (!ref || ref.startsWith('-')) return null;
  const r = io.git(['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`], vcwd);
  const sha = r.code === 0 ? r.out.trim() : '';
  return /^([0-9a-f]{40}|[0-9a-f]{64})$/.test(sha) ? sha : null;
}
// fix pass 2 (V-3): the commit of the ref by this exact full name only (git show-ref --verify reads no other ref, as
// rev-parse's guessing does), peeled by commitOf; null when there is no such ref.
function exactCommit(full, vcwd, io) {
  if (!full.startsWith('refs/')) return null;
  const r = io.git(['show-ref', '--verify', '--hash', full], vcwd);
  const sha = r.code === 0 ? r.out.trim() : '';
  return /^([0-9a-f]{40}|[0-9a-f]{64})$/.test(sha) ? commitOf(sha, vcwd, io) : null;
}
// origin/main by commit, not by name (S-2): git reads a local branch or tag called origin/main before the remote one.
function isOriginMain(ref, vcwd, io) {
  const o = commitOf(ORIGIN_MAIN, vcwd, io);
  return o !== null && commitOf(ref, vcwd, io) === o;
}
// SA-2 (fix round), routines: the word origin/main (in the guard's own git calls, and in the routine's, such as
// `node tools/gate.mjs origin/main` or `git switch --detach origin/main`) must name the commit of the full ref
// refs/remotes/origin/main: a local branch or tag of that name at another commit is refused, and so is a full ref git
// cannot resolve. Returns the refusal's reason, or null.
function originMainCheck(vcwd, io, role) {
  const full = commitOf(ORIGIN_MAIN, vcwd, io);
  if (full === null) return `routine (${role}): can't resolve ${ORIGIN_MAIN}; fetch it first (git fetch origin main)`;
  return commitOf('origin/main', vcwd, io) === full ? null
    : `routine (${role}): origin/main does not name ${ORIGIN_MAIN}'s commit (a local branch or tag of that name?); refused`;
}
// SA-2 (fix round), routines: the names a git command would give a new branch. git branch <name> [<start>] (not in a
// list or upstream mode); git switch -c/--create and --orphan, and a plain git switch <name> (git may create it from a
// remote branch of that name); git worktree add -b/-B, or with neither (and no --detach) the path's last part.
function newBranchNames(sub, args) {
  const pos = [], names = [];
  let mode = false, detach = false, made = false;
  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--') { pos.push(...args.slice(i + 1)); break; }
    if (sub === 'branch' && (/^--(list|all|remotes|contains|no-contains|merged|no-merged|points-at|show-current|set-upstream-to|unset-upstream|edit-description)(=|$)/.test(t) || /^-[^-]*[laru]/.test(t))) mode = true;
    if (sub === 'switch' && /^(-c|--create|--orphan)$/.test(t)) { names.push(args[++i] ?? ''); made = true; continue; }
    if (sub === 'switch' && (/^-c./.test(t) || /^--(create|orphan)=/.test(t))) { names.push(t.startsWith('-c') ? t.slice(2) : t.slice(t.indexOf('=') + 1)); made = true; continue; }
    if (sub === 'worktree' && /^-[bB]$/.test(t)) { names.push(args[++i] ?? ''); made = true; continue; }
    if (sub === 'worktree' && /^-[bB]./.test(t)) { names.push(t.slice(2)); made = true; continue; }
    if (sub === 'worktree' && t === '--reason') { i++; continue; }
    if (t === '--detach' || (sub === 'switch' && t === '-d')) detach = true;
    if (t.startsWith('-') && t !== '-') continue;
    pos.push(t);
  }
  if (sub === 'branch') return mode || !pos.length ? [] : [pos[0]];
  if (sub === 'switch') return made || detach || !/^(origin\/|refs\/|remotes\/)/.test(pos[0] ?? '') ? names : [pos[0]];
  if (sub === 'worktree') return pos[0] !== 'add' ? [] : made || detach || pos.length !== 2 ? names : [basename(pos[1])];
  return [];
}
// git switch <name> moves to the branch refs/heads/<name> (finding 6), while rev-parse reads a tag or another ref of the
// same name first: the branch's own commit, and only when the short name names that branch alone (an ambiguous name
// gets no full name from rev-parse). null otherwise, so the switch asks.
function branchCommit(name, vcwd, io) {
  if (!name || name.startsWith('-')) return null;
  const full = io.git(['rev-parse', '--verify', '--symbolic-full-name', '--end-of-options', name], vcwd);
  return full.code === 0 && full.out.trim() === `refs/heads/${name}` ? commitOf(`refs/heads/${name}`, vcwd, io) : null;
}
function switchWords(args) { // git switch: { create, pos, odd, detach }
  let create = null, odd = false, detach = false; const pos = [];
  for (let i = 0; i < args.length; i++) {
    const t = args[i];
    if (t === '--') { pos.push(...args.slice(i + 1)); break; }
    if (t === '-c' || t === '--create') { create = args[++i] ?? ''; continue; }
    if (/^-c./.test(t)) { create = t.slice(2); continue; }
    if (t.startsWith('--create=')) { create = t.slice(9); continue; }
    if (t === '--orphan' || t.startsWith('--orphan=')) { odd = true; continue; }
    if (t === '--detach' || t === '-d') { detach = true; continue; }
    if (t.startsWith('--no-d')) { odd = true; continue; } // --no-detach (or a short form of it) undoes a --detach
    if (t.startsWith('-') && t !== '-') continue;
    pos.push(t);
  }
  return { create, pos, odd, detach };
}
// line: what bash() knows of the whole line ({ gitBefore }); missing, no git command came before.
function mainFolderMove(sub, args, vcwd, io, input, line = {}) {
  if (!['switch', 'merge', 'pull', 'bisect', 'pr checkout'].includes(sub)) return null;
  if (!sameDir(gitTop(vcwd, io), io.projectDir, io)) return null;
  const say = sub === 'pr checkout' ? 'gh pr checkout' : `git ${sub}`;
  let why = null, ref = '<ref>';
  // fix pass 2 (SD-3): the guard resolves the target before the line runs, so an earlier git command in it (a fetch,
  // a git branch) can move the target after the check; only the word origin/main goes on (main's own updates)
  const later = (target) => `an earlier git command in this line could move ${target} after the guard checked it: ` +
    `run git fetch in its own call first, then the ${sub} alone`;
  if (sub === 'switch') {
    const { create, pos, odd, detach } = switchWords(args);
    if (odd || pos[0] === '-') why = 'the guard cannot tell what it switches to';
    else if (line.gitBefore && pos[0] !== 'origin/main') { ref = pos[0] ?? 'HEAD'; why = later(ref); }
    else if (create !== null) {
      if (pos[0] && !isOriginMain(pos[0], vcwd, io)) {
        why = `it starts ${create} from ${pos[0]}, not origin/main`;
        ref = pos[0];
      }
      else if (!pos[0]) {
        const h = protectedHit([ORIGIN_MAIN, 'HEAD', '--'], vcwd, io);
        if (h) why = h.failed ? "the guard can't compare HEAD with origin/main"
          : `HEAD's ${h.hit} differs from origin/main's`;
      }
    } else if (pos[0]) {
      ref = pos[0];
      // no name is exempt: a stale local main is an old commit. Only the target's SHA reaches git (S-1), and `--` makes
      // git read it as a commit, never a path.
      // Without --detach, git switches to the branch refs/heads/<name> (finding 6); --detach takes the general resolve.
      const sha = detach ? commitOf(pos[0], vcwd, io) : branchCommit(pos[0], vcwd, io);
      const h = sha ? protectedHit([ORIGIN_MAIN, sha, '--'], vcwd, io) : { failed: true };
      if (h) why = h.failed ? `the guard can't compare ${pos[0]} with origin/main` +
        (detach ? '' : ` (as the branch refs/heads/${pos[0]}, a name no tag or other ref shares)`)
        : `${pos[0]}'s ${h.hit} differs from origin/main's`;
    }
  } else if (sub === 'merge') {
    const t = args.length === 2 && args[0] === '--ff-only' ? args[1] : args.length === 1 ? args[0] : null;
    if (t !== null && line.gitBefore && t !== 'origin/main') { ref = t; why = later(t); }
    else if (t === null || !isOriginMain(t, vcwd, io)) {
      why = `only origin/main merges into the main folder (by commit: ${ORIGIN_MAIN})`;
    } else if (args.length === 1) {
      // a plain merge takes main's kit files exactly only when the branch changed none since the merge base (R2)
      const h = protectedHit([`${ORIGIN_MAIN}...HEAD`], vcwd, io);
      if (h) why = h.failed ? "the guard can't compare the branch with origin/main"
        : `the branch's own ${h.hit} would mix with main's; use git merge --ff-only origin/main or a worktree`;
    }
  } else if (sub === 'pull') {
    if (args.join(' ') !== '--ff-only origin main') why = 'only git pull --ff-only origin main updates the main folder';
  } else why = sub === 'bisect' ? 'bisect checks out old commits' : "it checks out a PR's head";
  if (!why) return null;
  const stale = ref === 'main' || ref === 'master'
    ? '; for a stale local main, start from origin/main (git switch -c <new> origin/main) or, when the folder is ' +
      'already on main, git fetch origin main, then git merge --ff-only origin/main' : '';
  const reason = `the main folder stays on main's reviewed rules: ${say} would move it (${why}). Work there in a ` +
    `worktree instead: git worktree add .gate/<slug> ${ref}${stale}`;
  return input.agent_id ? deny(`${reason}. A subagent never moves the main folder`) : ask(reason, /^(the guard cannot tell|an earlier git command|the guard can't compare)/.test(why) || args.some((w) => /[$`*?[{]/.test(w))
    ? `${NW}the guard cannot tell what this ${say} does to the main folder (${why}); ${/^an earlier/.test(why) ? `run git fetch in a call of its own, then the ${sub} alone` : `work there in a worktree instead: git worktree add .gate/<slug> ${ref}`}` : undefined);
}

async function gh(argv, role, io, vcwd = io.projectDir, input = {}) {
  // FLAG-POSITION: gh takes -R/--repo before its noun and before its verb, so the noun and verb are the first two words
  // past the flags (api: the noun alone; its own words are read below). A routine names them first, as before; any
  // other flag before them is not followed: a day session asks, an agent is refused, once nothing below refuses
  const w = []; let at = 1, odd = null;
  for (let k = 1; k < argv.length && w.length < (w[0] === 'api' ? 1 : 2); k++) {
    const t = argv[k];
    if (!t.startsWith('-')) { if (!w.length) at = k; w.push(t); }
    else if (t === '-R' || t === '--repo') k++;
    else if (!/^(-R.|--repo=|--help$|--version$)/.test(t)) odd ??= t;
  }
  const [sub = '', sub2 = ''] = w;
  if (role && (at !== 1 || (sub !== 'api' && sub2 !== (argv[2] ?? '')))) return deny(`routine (${role}): gh names its command first, before any flag`);
  const unread = () => (!odd ? null : input.agent_id ? deny(`${KIT_AGENT}; an agent runs gh without ${shownWord(odd)} before its command`)
    : ask(`kit and gate files ask first in a day session: the guard does not follow gh's ${shownWord(odd)} before its command, so it asks instead of guessing`,
      `${NW}the guard does not follow gh's ${shownWord(odd)} before its command; put gh's flags after its command`));
  if (['auth', 'secret', 'variable', 'ssh-key', 'gpg-key', 'extension', 'codespace'].includes(sub)) return deny(`gh ${sub} is not allowed here`);
  if (sub === 'repo' && /^(edit|delete|rename|archive|unarchive|fork|set-default|sync|deploy-key)$/.test(sub2)) return deny(`gh repo ${sub2} is not allowed here`);
  if ((sub === 'alias' && /^(set|import)$/.test(sub2)) || (sub === 'config' && sub2 === 'set')) return deny(`gh ${sub} ${sub2} is not allowed here`);
  if (sub === 'pr' && sub2 === 'merge') return deny('gh pr merge is not allowed: merge with the GitHub MCP merge tool and the approved SHA as expectedHeadSha');
  if (sub === 'api') {
    let method = 'GET', write = false, endpoint = null;
    for (let i = at + 1; i < argv.length; i++) {
      const t = argv[i];
      if (t === '-X' || t === '--method') { method = argv[++i] ?? ''; continue; }
      if (/^-X./.test(t)) { method = t.slice(2); continue; }
      if (t.startsWith('--method=')) { method = t.slice(9); continue; }
      if (/^(-f|-F|--field|--raw-field|--input)$/.test(t)) { write = true; i++; continue; }
      if (/^-[fF]./.test(t) || /^--(field|raw-field|input)=/.test(t)) { write = true; continue; }
      if (/^(-H|--header|--hostname|-q|--jq|-t|--template|--cache)$/.test(t)) { i++; continue; }
      if (t.startsWith('-')) continue;
      endpoint ??= t;
    }
    if (write || method.toUpperCase() !== 'GET') return deny('gh api is read-only here; GitHub writes go through the GitHub MCP tools');
    if (role && endpoint && !new RegExp(`^/?(repos/${REPO.replace('/', '\\/')}(/|$)|rate_limit$)`, 'i').test(endpoint)) return deny(`routine (${role}): gh api only on ${REPO}`);
    return unread();
  }
  if (role) { // deny-by-default (F6): only the named read-only forms; gh api (read) returned above
    if ((sub === 'pr' || sub === 'issue') && /^(view|list|status|diff|checks)$/.test(sub2)) return null;
    return deny(`routine (${role}): gh ${sub}${sub2 ? ' ' + sub2 : ''}: routines use only gh api (read), gh pr/issue view|list|status|diff|checks, and the GitHub MCP tools`);
  }
  // day sessions (kit-v3-3): gh pr checkout (and gh's built-in alias gh co) moves the folder it runs in
  if ((sub === 'pr' && sub2 === 'checkout') || sub === 'co') return mainFolderMove('pr checkout', [], vcwd, io, input) ?? unread();
  return unread();
}

// ---------- MCP ----------
const REMOTE_READ = /^(list_|get_|read_documentation$|check_repo_access$)/;
const GITHUB_READ = /^(get_|list_|search_)|_read$/;
// kit-v3-3 (C7): the PR Advisor's read-only GitHub Actions methods, on this repository only. Left out on purpose:
// download_workflow_run_artifact (bytes the PR's code produced) and get_workflow_run_logs_url (get_job_logs already
// gives one job's logs). Any other method, or none, is refused; the night shift gets none of them.
const ACTIONS_READ = {
  actions_get: ['get_workflow', 'get_workflow_run', 'get_workflow_job', 'get_workflow_run_usage'],
  actions_list: ['list_workflows', 'list_workflow_runs', 'list_workflow_jobs', 'list_workflow_run_artifacts'],
};
function actionsRead(name, ti, role) {
  const [owner, repo] = REPO.toLowerCase().split('/');
  if (String(ti.owner ?? '').toLowerCase() !== owner || String(ti.repo ?? '').toLowerCase() !== repo) {
    return deny(`routine (${role}): GitHub reads only on ${REPO}`);
  }
  if (role !== 'pr-advisor') return deny(`routine (${role}): ${name} is not on the night shift's GitHub list`);
  const ok = ACTIONS_READ[name];
  if (ok.includes(ti.method)) return null;
  const got = String(ti.method ?? 'none').slice(0, 40);
  return deny(`routine (pr-advisor): ${name} runs only the methods ${ok.join(', ')} (got ${got})`);
}

async function mcp(tool, ti, role, io) {
  const m = /^mcp__(.+?)__(.+)$/.exec(tool);
  const server = m?.[1] ?? '', name = m?.[2] ?? '';
  // MERGE-SCOPE: a merge or auto-merge tool, by the last "__" part of its name, on any connector and under any prefix,
  // goes only through mcp__github__ itself, where the checks below read it (a routine uses no other connector)
  const last = tool.split('__').pop();
  if (!role && /^(merge_pull_request|enable_pr_auto_merge)$/.test(last) && tool !== `mcp__github__${last}`) return deny('a merge goes only through the github connector, where the guard checks it');
  if (server === 'github') {
    if (name === 'enable_pr_auto_merge') return deny('auto-merge skips the expected-head check; merge with the MCP merge tool instead');
    // merge fails closed for every session (K1): if the check can't complete, refuse rather than let it through
    if (name === 'merge_pull_request') { try { return await mergeCheck(ti, role, io); } catch (e) { return deny(`merge: the check could not complete (${String(e?.message ?? e).slice(0, 80)}); refused`); } }
    if (role && Object.hasOwn(ACTIONS_READ, name)) return actionsRead(name, ti, role);
    if (!role || GITHUB_READ.test(name)) return null;
    if (`${ti.owner}/${ti.repo}`.toLowerCase() !== REPO.toLowerCase()) return deny(`routine (${role}): GitHub writes only on ${REPO}`);
    return githubWrite(name, ti, role, io);
  }
  if (!role) return null;
  if (server === 'claude-code-remote') return REMOTE_READ.test(name) ? null : deny(`routine (${role}): routines don't change routines or sessions`);
  return deny(`routine (${role}): the ${server} connector is not used in routines`);
}

function ghJson(io, path) {
  const r = io.gh(['api', path]);
  if (r.code !== 0) throw new Error(`gh api ${path} failed`);
  return JSON.parse(r.out);
}
async function githubWrite(name, ti, role, io) {
  const n = Number(ti.issue_number ?? ti.pullNumber ?? ti.pull_number);
  const isPr = (num) => io.gh(['api', `repos/${REPO}/pulls/${num}`]).code === 0;
  const ownPr = (num) => {
    const cur = io.git(['branch', '--show-current'], io.projectDir).out.trim();
    const pr = ghJson(io, `repos/${REPO}/pulls/${num}`);
    return cur && pr.head?.ref === cur && pr.head?.repo?.full_name?.toLowerCase() === REPO.toLowerCase();
  };
  const commentIssue = (id) => Number(String(ghJson(io, `repos/${REPO}/issues/comments/${id}`).issue_url ?? '').split('/').pop());
  if (role === 'night-shift') {
    if (name === 'add_issue_comment') return n === 16 || ownPr(n) ? null : deny('routine (night-shift): comments only on #16 and its own PRs');
    if (name === 'update_issue_comment') { const k = commentIssue(ti.comment_id); return k === 16 || ownPr(k) ? null : deny('routine (night-shift): edits only its comments on #16 and its own PRs'); }
    if (name === 'issue_write') return ti.method === 'update' && n === 16 && ti.title === undefined ? null : deny('routine (night-shift): issue_write only updates #16');
    if (name === 'create_pull_request') {
      const cur = io.git(['branch', '--show-current'], io.projectDir).out.trim();
      return ti.head === cur && (ti.base ?? 'main') === 'main' ? null : deny('routine (night-shift): a PR only from the current branch into main');
    }
    if (name === 'update_pull_request') {
      if (ti.base !== undefined || ti.state !== undefined) return deny('routine (night-shift): no base or state changes');
      return ownPr(n) ? null : deny('routine (night-shift): only its own PRs');
    }
    return deny(`routine (night-shift): ${name} is not on the night shift's GitHub list`);
  }
  // pr-advisor
  if (name === 'add_issue_comment') return n !== 16 && isPr(n) ? null : deny('routine (pr-advisor): comments only on pull requests, never on #16');
  if (name === 'update_issue_comment') { const k = commentIssue(ti.comment_id); return k !== 16 && isPr(k) ? null : deny('routine (pr-advisor): edits only its review comments on pull requests'); }
  if (name === 'issue_write') {
    const keys = Object.keys(ti).filter((k) => !['owner', 'repo', 'method', 'issue_number', 'labels'].includes(k));
    return ti.method === 'update' && !keys.length && n !== 16 && isPr(n) ? null : deny('routine (pr-advisor): issue_write only sets labels on pull requests');
  }
  return deny(`routine (pr-advisor): ${name} is not on the PR Advisor's GitHub list`);
}

async function mergeCheck(ti, role, io) {
  const sha = String(ti.expectedHeadSha ?? '');
  if (!/^[0-9a-f]{40}$/.test(sha)) return deny('merge: pass the approved head as expectedHeadSha (the full 40-character SHA)');
  const repo = `${ti.owner}/${ti.repo}`;
  if (role && repo.toLowerCase() !== REPO.toLowerCase()) return deny(`routine (${role}): merges only on ${REPO}`);
  if (role === 'night-shift') return deny('routine (night-shift): the night shift never merges');
  const pr = ghJson(io, `repos/${repo}/pulls/${ti.pullNumber}`);
  if (pr.head?.sha !== sha) return deny(`merge: the PR's head is ${pr.head?.sha}, not ${sha}`);
  if (pr.head?.repo?.full_name?.toLowerCase() !== pr.base?.repo?.full_name?.toLowerCase()) return deny('merge: the head is in another repository (a fork); not merged here');
  const cr = ghJson(io, `repos/${repo}/commits/${sha}/check-runs?per_page=100`);
  const runs = cr.check_runs ?? [];
  if (!Number.isInteger(cr.total_count) || cr.total_count > runs.length) return deny(`merge: the check list on ${sha.slice(0, 7)} was not read whole (${cr.total_count} reported, ${runs.length} read)`);
  for (const nm of ['gate', 'smoke', 'toolchain']) {
    const rs = runs.filter((r) => r.name === nm);
    if (!rs.length) return deny(`merge: no ${nm} check on ${sha.slice(0, 7)}`);
    if (rs.some((r) => r.status !== 'completed')) return deny(`merge: ${nm} is still running on ${sha.slice(0, 7)}`);
    if (rs.some((r) => !['success', 'skipped', 'neutral'].includes(r.conclusion)) || !rs.some((r) => r.conclusion === 'success')) return deny(`merge: ${nm} is not green on ${sha.slice(0, 7)}`);
  }
  if (role === 'pr-advisor') {
    // kit-v3-5: GitHub lists at most 3000 files; the list is read whole, one line per file (@tsv: the new name, a tab,
    // the old name of a renamed or copied file or nothing). A tab, newline or backslash inside a name stays escaped,
    // and mergeAllowed refuses the backslash.
    const cf = pr.changed_files;
    if (cf >= 3000) return deny(`routine (pr-advisor): the PR changes ${cf} files, more than GitHub lists; it merges from a day session`);
    if (cf < 1) return deny(`routine (pr-advisor): GitHub lists no changed file (${cf}); it merges from a day session`);
    const r = io.gh(['api', '--paginate', `repos/${repo}/pulls/${ti.pullNumber}/files?per_page=100`, '--jq', '.[] | [.filename, (.previous_filename // "")] | @tsv']);
    if (r.code !== 0) throw new Error('gh api pulls/files failed');
    const lines = r.out.split('\n');
    if (lines[lines.length - 1] === '') lines.pop();
    if (lines.length !== cf) return deny(`routine (pr-advisor): the file list was not read whole (${lines.length} read, ${cf} changed)`);
    if (lines.some((l) => !l.split('\t')[0])) return deny('routine (pr-advisor): the file list has a line without a name; it merges from a day session');
    const names = lines.flatMap((l) => l.split('\t')).filter(Boolean);
    const hit = names.find((f) => !mergeAllowed(f));
    if (hit) return deny(`routine (pr-advisor): the PR changes ${hit}; only plain docs and tools paths merge here, everything else merges from a day session on Mustafa's go`);
  }
  return null;
}

// ---------- the real io ----------
export function realIo() {
  const cache = new Map();
  const run = (cmd, args, cwd) => {
    // GIT_LITERAL_PATHSPECS: the guard's own git calls treat every path argument literally, never as a pathspec glob (L2).
    const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout: 20000, maxBuffer: 32 * 1024 * 1024, env: { ...process.env, GIT_LITERAL_PATHSPECS: '1' } });
    return { code: r.status ?? 1, out: r.stdout ?? '' };
  };
  const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  return {
    env: process.env,
    projectDir,
    home: homedir(),
    git: (args, cwd) => run('git', args, cwd || projectDir),
    gh: (args) => run('gh', args, projectDir),
    exists: (p) => existsSync(p),
    // a folder a cd can enter now (fix round R-b)
    isDir: (p) => { try { accessSync(p, constants.X_OK); return statSync(p).isDirectory(); } catch { return false; } },
    realpath: (p) => realpathSync(p),
    readFile: (p) => readFileSync(p, 'utf8'),
    gitLongOptions: (sub) => {
      if (!cache.has(sub)) {
        const r = /^[a-z][a-z-]*$/.test(sub) ? run('git', [sub, '--git-completion-helper'], projectDir) : { out: '' };
        cache.set(sub, r.out.split(/\s+/).filter((o) => o.startsWith('--')));
      }
      return cache.get(sub);
    },
  };
}
