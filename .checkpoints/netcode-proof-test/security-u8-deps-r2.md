Task: security-auditor, return of C3(c) (security-u8-deps.md, C3) for U8's browser package at the frozen fill
d17acc97da3af789dce9dca7742add5a6d30ae80, 2026-12-05. Read only: git show at d17acc97, a scratch copy under
.gate/sec-audit-r2/ (npm ci --ignore-scripts, npm audit; never npm audit fix), OSV and the GitHub advisory pages.

## Plan (blocks)
- D0: the files at d17acc97 (hashes; package.json; lock entries for minimatch, glob, readdir-glob, archiver).
- D1: the real `npm audit` output in the scratch copy (text and --json), with npm and Node versions.
- D2: the two advisories from their sources (OSV, GitHub): ranges, severity, CVSS, publication dates, fixes.
- D3: reach, minimatch 10.2.6 (nested, readdir-glob 3.0.0) and minimatch 11.0.8 (top level, glob 14.0.6):
  the six .mjs imports, webdriverio 10.2.0's import graph, file:line.
- D4: fixes and the 7-day hold (minimatch 11.0.10, 10.x line, readdir-glob 4.0.0, override costs).
- D5: ruling, the exact expected audit output, conditions.

## Verdict (D5)
ACCEPT both, lock unchanged (a0efce8e511a8865d50008172b3f88e9cc072efbe92a85a035340562b7c49524), fill d17acc97 stands:
SEC-U8D2-1 (Low, GHSA-c859-jr93-m5j4 on minimatch 10.2.6: loaded, `escape()` never called) and SEC-U8D2-2 (Low,
GHSA-3924-r96c-gp9w on minimatch 11.0.8: glob never loaded, so 11.0.8 never loads). The 7-day hold changes nothing.
The expected audit output and its comparison rule (replacing security-u8-deps.md C3(c)) and conditions C-R2-1..4 are
in D5.

## Notes

### D0 the files at d17acc97 DONE
- `git show d17acc97:spikes/netcode-proof/ops/browser/package-lock.json | sha256sum` =
  a0efce8e511a8865d50008172b3f88e9cc072efbe92a85a035340562b7c49524 and package.json =
  8370495dee2ed77e6a937c6f40c72a5485015428d57f90505f4e440504293c90: both equal to security-u8-deps.md C4's lines.
  The lock is the one C2 cleared.
- ops/browser at d17acc97 holds package.json, package-lock.json and six scripts: cert14d.mjs, config.mjs,
  fallback.mjs, lib.mjs, mds36.mjs, smoke.mjs.
- Lock entries (line numbers in the lock at d17acc97): node_modules/minimatch 11.0.8 (:1292; deps
  @isaacs/nonrecursive-glob-match ^1.1.0, brace-expansion ^5.0.12); node_modules/glob 14.0.6 (:968; minimatch
  ^11.0.5); node_modules/readdir-glob 3.0.0 (:1496; minimatch ^10.2.2); node_modules/readdir-glob/node_modules/
  minimatch 10.2.6 (:1511); node_modules/archiver 8.0.0 (:251; readdir-glob ^3.0.0).
- Dependents in the whole lock (script over `packages`): minimatch <- glob (^11.0.5) and readdir-glob (^10.2.2)
  only; glob <- @wdio/config (^14.0.2) only; readdir-glob <- archiver only; archiver <- webdriverio only;
  @wdio/config <- webdriverio and webdriver. So 11.0.8 loads only if something loads glob, which only @wdio/config
  depends on.

### D1 the real npm audit in the scratch copy DONE
- .gate/sec-audit-r2/browser: package.json and package-lock.json from `git show d17acc97:...`, hashes re-checked
  (equal); Node v22.23.4, npm 10.9.9; `npm ci --ignore-scripts --no-fund`: "added 167 packages, and audited 168
  packages", "4 moderate severity vulnerabilities". Lock hash unchanged after ci and after audit (a0efce8e...49524).
- `npm audit` (2026-12-05, exit 1) text, saved .gate/sec-audit-r2/audit.txt; `npm audit --json` saved
  .gate/sec-audit-r2/audit.json. Facts from the JSON:
  - minimatch node: severity moderate, range "7.0.0 - 11.0.9", nodes node_modules/minimatch AND
    node_modules/readdir-glob/node_modules/minimatch, via three advisories:
    GHSA-g3hv-75wg-m249 (source 1244623, moderate, CWE-405, range >=7.0.0 <11.0.1, cvss score 0 / null vector);
    GHSA-c859-jr93-m5j4 (source 1251034, moderate, CWE-116, CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:L/A:N 5.4,
    range >=7.4.0 <=11.0.7); GHSA-3924-r96c-gp9w (source 1251593, low, CWE-1321,
    CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:N/I:L/A:N 3.7, range >=11.0.6 <=11.0.9).
  - readdir-glob 2.0.0 - 3.0.0, archiver >=8.0.0, webdriverio >=9.32.0-alpha.0: moderate, via the chain.
  - metadata: moderate 4, total 4; info/low/high/critical 0. fixAvailable everywhere: webdriverio 9.31.9,
    isSemVerMajor true (a downgrade to 9.x, which security-r1-deps.md refuses: "never 9.x").
  - The low advisory raises no "low" count: npm audit counts one entry per package at its highest severity, and
    minimatch is already moderate (via g3hv and c859).

### D2 the two advisories from their sources DONE
- GHSA-c859-jr93-m5j4 (CVE-2026-140006). Sources: OSV https://api.osv.dev/v1/vulns/GHSA-c859-jr93-m5j4 (read
  2026-12-05) and https://github.com/advisories/GHSA-c859-jr93-m5j4 (read 2026-12-05). Title "minimatch:
  minimatch.escape() output matches more or less than the literal input"; GitHub-reviewed; severity MODERATE,
  CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:L/A:N = 5.4; CWE-116. Affected ">= 7.4.0, <= 11.0.7" (OSV events
  introduced 7.4.0, fixed 11.0.8; last_known_affected "<= 11.0.7"); patched 11.0.8. Dates: repository advisory
  header Nov 11 2026; NVD 2026-11-30T22:17:30Z; GitHub database reviewed/published 2026-12-01T18:06:47Z.
  Defect: `minimatch.escape()` leaves a leading `!` and `#` unescaped, and its escaped backslash collapses under
  brace expansion, so the escaped string matches more or less than the literal. It bites only a caller that builds
  a pattern with `escape()` from untrusted text. For this lock: minimatch 10.2.6 (nested under readdir-glob) is
  inside the range: REAL. minimatch 11.0.8 (top level) is the patched version: NOT affected. npm audit's JSON range
  for it is the same (>=7.4.0 <=11.0.7). Confidence high (three sources agree). The GitHub page's body still talks
  of 11.0.5 as the latest; the database range is the one npm and OSV use.
- GHSA-3924-r96c-gp9w (CVE-2026-141514). Sources: https://github.com/advisories/GHSA-3924-r96c-gp9w (read
  2026-12-05); OSV has no GHSA record yet ("Vulnerability not found, but the following aliases were:
  CVE-2026-141514"), so OSV https://api.osv.dev/v1/vulns/CVE-2026-141514 (from the CVE list, CNA GitHub_M, read
  2026-12-05). Title "minimatch: Proto Key Bypasses Cache-Key Weighting in minimatch's Shared Matcher Cache";
  GitHub-reviewed; severity Low, CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:N/I:L/A:N = 3.7; CWE-1321. Affected ">= 11.0.6,
  <= 11.0.9"; patched 11.0.10. Dates: GitHub "Published Nov 30, 2026", updated Dec 4 2026; CVE record in OSV
  published 2026-12-01T20:37:23Z. Defect (CVE text): "minimatch's module-global matcher cache can be poisoned when
  an options object passed to minimatch() contains an own __proto__ property"; a later caller matching the same
  pattern without options can get the poisoned matcher; "does not modify Object.prototype". It needs an attacker
  to control the options object handed to minimatch(). For this lock: minimatch 11.0.8 (top level) is inside the
  range: REAL. minimatch 10.2.6 is below 11.0.6: NOT affected. Confidence high (GitHub page, CVE record and npm's
  audit JSON agree).
- Registry (https://registry.npmjs.org/minimatch, read 2026-12-05): latest 11.0.10 published
  2026-11-30T19:39:15.988Z; 11.0.9 2026-11-16T21:52:08Z; the 10.x line ends at 10.2.6 (2026-07-27): no 10.x
  release after the advisories, so no 10.x fix for c859 exists. readdir-glob: 3.0.0 is the only 3.x; 4.0.0
  (2026-11-09) needs minimatch ^11.0.1. glob 14.0.7 (2026-11-29) and 15.0.0 still need minimatch ^11.0.5.

### D3 reach DONE
- The six scripts at d17acc97 (`git show`, imports): config.mjs:13-17 imports node:crypto, node:fs, node:os,
  node:path, node:url only; lib.mjs:4-10 node: modules, lib.mjs:11 `import { remote } from "webdriverio"`,
  lib.mjs:12-15 ./config.mjs; cert14d.mjs:7-10, fallback.mjs:7-10, mds36.mjs:5-6, smoke.mjs:5-6 import only
  ./config.mjs and ./lib.mjs. No dynamic import, no require. WebdriverIO calls: lib.mjs:89 `remote(remoteOptions(...))`,
  :94 `deleteSession()`, :103 `url()`, :116 `execute()`. remoteOptions (config.mjs:223-226): hostname "127.0.0.1",
  port, path "/", no automationProtocol.
- Static import graph (script .checkpoints/netcode-proof-test/security-u8-r2/import_graph.mjs: acorn parse of
  every file, Node's resolution with package "exports" key order and conditions node/import/module-sync/default
  (require: node/require/module-sync/default); executes no package code), roots = the six scripts, over the
  scratch copy's node_modules: 757 files, 98 packages reachable.
  - node_modules/minimatch (11.0.8): 0 files reachable. node_modules/glob (14.0.6): 0 files.
  - node_modules/@wdio/config: only build/index.js, from webdriverio/build/node.js:17260
    `import { validateConfig } from "@wdio/config"` (webdriver/build/node.js:8 imports the same name from the same
    entry). @wdio/config/build/index.js has no import statement at all (164 lines). glob is imported only by
    @wdio/config/build/node/index.js:10 (`import { sync as globSync } from "glob"`), the "./node" subpath, which no
    file in node_modules imports (grep over every .js/.mjs/.cjs outside @wdio/config: none).
  - node_modules/readdir-glob/node_modules/minimatch (10.2.6): LOADED at import: webdriverio/build/node.js:16909
    `import { ZipArchive } from "archiver"` -> archiver/index.js:1 -> archiver/lib/core.js:3
    `import readdirGlob from "readdir-glob"` -> readdir-glob/dist/index.mjs:3 `import { Minimatch } from
    "minimatch"` -> minimatch 10.2.6 dist/esm/index.js (which imports ./escape.js at :4).
  - Non-literal dynamic imports in the graph, each read: webdriverio/build/node.js:17848
    `import(options.automationProtocol || "webdriver")` -> "webdriver" (unset here; already a static import at
    :216); :10833 (reloadSession, same option) and :17963 (multiremote): not called; @wdio/utils/build/index.js:301
    userImport, only caller webdriverio/build/node.js:7432 `userImport("puppeteer-core")` in getPuppeteer (not
    called; puppeteer-core is not in the lock); :333 safeImport, only from initializePlugin/initializeServices
    (:729-845), which no file of webdriverio or webdriver calls (testrunner service loading); :773
    `import("./node.js")` in startWebDriver, skipped because definesRemoteDriver (:370-374) is true when hostname
    differs from "localhost" (:123) or a port is set: both hold here. Re-run with @wdio/utils/build/node.js added as
    a root anyway (the driver-start path we do not take): 1148 files, still 0 files of minimatch 11.0.8 and of glob.
  - Unresolved in the graph, none relevant: chalk's `#ansi-styles`/`#supports-color` (package imports map),
    optional absent modules kerberos, utf-8-validate, bufferutil (and yauzl, proxy-agent on the unused path).
- Calls, minimatch 10.2.6: `escape` is only exported (index.js:1107, attached at :1112, defaults wrapper :122);
  nothing inside minimatch calls it, and readdir-glob/dist/index.mjs uses only `new Minimatch(...)` (:111, :121,
  :126); no `escape(` in readdir-glob or archiver. readdir-glob itself runs only from archiver's `directory()`
  (core.js:632) and `glob()` (core.js:672), which webdriverio never calls: its only archiver use is
  zipDirectory (node.js:16941-16970: new ZipArchive, appendDirectory with fs, finalize) for installExtension
  (:16938), which the scripts never call. So c859 (needs escape()) and g3hv (needs a pattern) are loaded but not
  callable from the scripts; 3924's 11.0.8 is never loaded. Confidence high (static graph over the real installed
  tree plus each dynamic site read by hand; no runtime trace was run, to execute no package code).
- Aliased-loader check: a tree-wide grep of every .js/.mjs/.cjs for the quoted strings "glob", "minimatch" and
  "@wdio/config/node", outside the glob, minimatch, readdir-glob and @wdio/config packages themselves, finds no file,
  so no createRequire alias or computed loader names them either.
- Aside: glob 14.0.6's "." entries (dist/esm/index.min.js, dist/commonjs/index.min.js) are bundles that import no
  "minimatch" package (only node: builtins and fs), so even a loaded glob would not load node_modules/minimatch
  11.0.8 except through glob's "./raw" subpath; npm audit cannot see a bundled copy. Moot here: glob is not loaded.

### D4 fixes, their costs, and the 7-day hold DONE
- Every fix changes package.json and the lock, so the lock's sha256 a0efce8e...49524 changes and the frozen fill
  d17acc97 is void (a new fill, build, CI, head read and his approvals; R1 and R2 move by days). The options:
  - `"overrides": {"minimatch": "11.0.10"}`: inferred, not run, to clear all three advisories (11.0.10 is past
    every range),
    forcing readdir-glob 3.0.0 onto minimatch 11 (readdir-glob 4.0.0 is the same code with ^11.0.1, C2). 11.0.10
    was published 2026-11-30T19:39:15.988Z: on 2026-12-05 it is inside the 7-day hold until 2026-12-07T19:39Z, so it
    needs SEC-R1D-6's named security-fix exception, and a read of the 11.0.8 -> 11.0.10 code change.
  - `"overrides": {"readdir-glob": "4.0.0"}` (2026-11-09, outside the hold): drops minimatch 10.2.6 (c859 and g3hv)
    but makes readdir-glob load minimatch 11.0.8 at import, so 3924's package goes from never loaded to loaded; the
    audit would still list minimatch 11.0.8 (low; inferred, not run). Worse than today on reach.
  - No 10.x release fixes c859 (the 10 line ends at 10.2.6, 2026-07-27).
  - `npm audit fix --force` = webdriverio 9.31.9 (the audit's fixAvailable): refused, as security-r1-deps.md's
    verdict says "Never the 9.x line (extract-zip GHSA-7pqw-9j4j-h8q3)".
- Gain of any fix for the rehearsal and R1: none measurable. c859 needs a caller of escape() and there is none;
  3924 needs minimatch 11.0.8 loaded and an attacker-shaped options object, and it never loads; the patterns any of
  this code could ever take are local paths we write, never network input, and the laptop scripts take no input
  from the network into a glob.
- The 7-day hold (SEC-R1D-6, security-r1-deps.md:218-220: "`--before` 7 days back (security fixes excepted,
  named)") governs versions that enter a lock. With the lock unchanged nothing enters, so it changes nothing. Its
  exception would only matter for the minimatch 11.0.10 override; I do not name it, since the fix buys no reach
  reduction (11.0.8 never loads). After 2026-12-07T19:39Z 11.0.10 is outside the hold anyway, if a later lock
  (after R1/R2, or a fill that changes ops/browser for another reason) takes it.
- npm on the laptop: Node v22.23.5 ships npm 10.9.9 (https://nodejs.org/dist/index.json, read 2026-12-05), the
  same npm as my scratch run (Node v22.23.4, npm 10.9.9), so the audit text format is the same.


### D5 ruling DONE
Verdict (2026-12-05, against the advisory data npm, GitHub and OSV served that day): ACCEPT both advisories. The lock
stays: package-lock.json a0efce8e511a8865d50008172b3f88e9cc072efbe92a85a035340562b7c49524, package.json
8370495dee2ed77e6a937c6f40c72a5485015428d57f90505f4e440504293c90; the frozen fill d17acc97 stands. Not BLOCK: the
rehearsal's and R1's browser legs may run under the conditions below. C3(c) of security-u8-deps.md is replaced by the
expected output and comparison rule here; C3(a), C3(b), C2 and C4's other conditions stand.

Findings:
- SEC-U8D2-1 (Low). GHSA-c859-jr93-m5j4 (CVE-2026-140006) on minimatch 10.2.6,
  node_modules/readdir-glob/node_modules/minimatch (lock :1511). Real for this lock: official range >= 7.4.0,
  <= 11.0.7, Moderate, CVSS 3.1 5.4, patched 11.0.8, no 10.x fix (D2). Exploit sketch: none for these scripts; in
  general a program that builds a pattern from `escape(untrustedText)` gets a negated (`!`) or comment (`#`) pattern,
  or a live `*` after brace expansion. No path here, because nothing calls `escape()`: the module loads at import
  (webdriverio/build/node.js:16909 -> archiver/lib/core.js:3 -> readdir-glob/dist/index.mjs:3), but minimatch only
  exports `escape` (dist/esm/index.js:1107, :1112, :122), readdir-glob only constructs `new Minimatch` (:111, :121,
  :126), and readdir-glob itself runs only under archiver's `directory()`/`glob()` (core.js:632, :672), which
  webdriverio never calls; its one archiver use is installExtension's zipDirectory (node.js:16938-16970), and the
  scripts call only remote, url, execute and deleteSession (lib.mjs:89, :94, :103, :116). Fix: none required;
  accepted. A later lock (after R1/R2) may drop it with readdir-glob 4.0.0 together with minimatch >= 11.0.10.
- SEC-U8D2-2 (Low). GHSA-3924-r96c-gp9w (CVE-2026-141514) on minimatch 11.0.8, node_modules/minimatch (lock :1292),
  required by glob 14.0.6 (:968), required by @wdio/config 10.2.0. Real for this lock: official range >= 11.0.6,
  <= 11.0.9, Low, CVSS 3.1 3.7, patched 11.0.10 (D2). Exploit sketch: none for these scripts; in general a caller
  that passes an options object with an own `__proto__` key to `minimatch()` poisons the shared matcher cache for a
  later caller of the same pattern. No path here, because glob is never loaded: its only importer in the tree is
  @wdio/config/build/node/index.js:10, the package's "./node" subpath, which no file imports (tree-wide search, D3);
  webdriverio/build/node.js:17260 and webdriver/build/node.js:8 import `validateConfig` from the main entry
  @wdio/config/build/index.js, which imports nothing. Neither node_modules/minimatch 11.0.8 nor glob's own bundled
  copy (which npm audit cannot see) is ever loaded. Fix: none required; accepted. A later lock may take 11.0.10 once
  it is outside the 7-day hold (after 2026-12-07T19:39Z).
- GHSA-g3hv-75wg-m249 on minimatch 10.2.6: unchanged, still accepted (SEC-R1D-5; security-u8-deps.md C2).
- No fix is ruled: each one voids the fill for no reach reduction (D4), and `npm audit fix --force` (webdriverio
  9.31.9) stays refused ("Never the 9.x line").

The 7-day hold (question 5): changes nothing. It binds versions entering a lock, and nothing enters; its security-fix
exception is not named for minimatch 11.0.10, because 11.0.8 never loads (D4).

Expected `npm audit` output (replaces C3(c)'s "exactly those 4 moderate lines"). Run in
spikes/netcode-proof/ops/browser at d17acc97, after `npm ci --ignore-scripts` (exit 0), as `npm audit` with stdout and
stderr redirected to a file (expected exit code 1, because vulnerabilities are found), with `node --version` and
`npm --version` recorded beside it; compare the file, never a retyped copy. Seen on 2026-12-05 with npm 10.9.9 (the npm
Node v22.23.5 ships), verbatim:

```
# npm audit report

minimatch  7.0.0 - 11.0.9
Severity: moderate
minimatch has potential denial of service via globparts amplification - https://github.com/advisories/GHSA-g3hv-75wg-m249
minimatch: minimatch.escape() output matches more or less than the literal input - https://github.com/advisories/GHSA-c859-jr93-m5j4
minimatch: Proto Key Bypasses Cache-Key Weighting in minimatch's Shared Matcher Cache - https://github.com/advisories/GHSA-3924-r96c-gp9w
fix available via `npm audit fix --force`
Will install webdriverio@9.31.9, which is a breaking change
node_modules/minimatch
node_modules/readdir-glob/node_modules/minimatch
  readdir-glob  2.0.0 - 3.0.0
  Depends on vulnerable versions of minimatch
  node_modules/readdir-glob
    archiver  >=8.0.0
    Depends on vulnerable versions of readdir-glob
    node_modules/archiver
      webdriverio  >=9.32.0-alpha.0
      Depends on vulnerable versions of archiver
      node_modules/webdriverio

4 moderate severity vulnerabilities

To address all issues (including breaking changes), run:
  npm audit fix --force
```

`npm ci --ignore-scripts` output seen on 2026-12-05, verbatim (the time and the funding count may vary):

```
npm warn deprecated whatwg-encoding@3.1.1: Use @exodus/bytes instead for a more spec-conformant and faster implementation

added 167 packages, and audited 168 packages in 2s

53 packages are looking for funding
  run `npm fund` for details

4 moderate severity vulnerabilities

To address all issues (including breaking changes), run:
  npm audit fix --force

Run `npm audit` for details.
```

Comparison rule. Binding: any difference in these returns here before the browser legs:
1. The vulnerable packages are exactly minimatch, readdir-glob, archiver and webdriverio, in that chain, and no other.
2. Under minimatch, exactly three advisory URLs: https://github.com/advisories/GHSA-g3hv-75wg-m249,
   https://github.com/advisories/GHSA-c859-jr93-m5j4 and https://github.com/advisories/GHSA-3924-r96c-gp9w: no fourth,
   none missing. The count alone does not bind: it stayed at 4 while two advisories were added.
3. The node paths: node_modules/minimatch and node_modules/readdir-glob/node_modules/minimatch under minimatch;
   node_modules/readdir-glob, node_modules/archiver and node_modules/webdriverio for the chain.
4. "Severity: moderate" under minimatch, and the count line exactly "4 moderate severity vulnerabilities": no low,
   high or critical count.
5. In the `npm ci` output: "added 167 packages, and audited 168 packages" and "4 moderate severity vulnerabilities".
Not binding (record as seen; they do not return here on their own): the advisory titles' wording; the range strings
(7.0.0 - 11.0.9, 2.0.0 - 3.0.0, >=8.0.0, >=9.32.0-alpha.0: unions of advisory ranges and registry state); the fix
lines ("fix available via ...", "Will install webdriverio@9.31.9, which is a breaking change", "To address all issues
..."), whatever version or form they take; in `npm ci`, the time, the funding lines, the deprecation warning and npm
notices. Colour codes, CRLF line endings and the capture file's text encoding are not differences. An npm other than
10.9.9: compare by items 1-5; if its format makes that impossible, return here.

Conditions:
- C-R2-1: never run `npm audit fix` (with or without `--force`), `npm install`, `npm update` or any command a fix
  line suggests; the only install command stays `npm ci --ignore-scripts` (C3(a)).
- C-R2-2: re-check returns here if any script under ops/browser calls installExtension, archiver, or a WebdriverIO
  command beyond remote, url, execute and deleteSession that zips or globs; or imports @wdio/config/node, glob or the
  @wdio/cli testrunner; or sets automationProtocol.
- C-R2-3: any change under spikes/netcode-proof/ops/browser (package.json, the lock or a script) returns here for a
  read (it voids the fill anyway).
- C-R2-4: this ruling is dated 2026-12-05; the laptop's audit before each browser leg (rehearsal and R1) is compared
  by the rule above, so an advisory published after today shows as a binding difference and returns here.

DONE

## C-R2-4 at R1
Read: msg-2026-12-04.md's staged start words, item (11) (:77-87), and R1.md at d17acc97 (ops/runs/R1.md: section 2's
step 4 install, :68-73; the day table, :114-119; section 3's case where the browser legs wait, :134-139).
- Four items at R1: yes. Items 1 to 4 are what an audit shows. Item 5 binds only where `npm ci` runs (the install on
  the rehearsal side). R1 runs no `npm ci`, and a plain `npm audit` prints no package count, so item 5 has nothing to
  compare at R1. If `npm ci` does run again on R1's day, its output is compared by item 5 as well.
- Timing: one compare at R1's start checks satisfies C-R2-4. "Before each browser leg" means before the first browser
  leg of each run day, not before each script. No second audit runs at 11:39. Why:
  - The compare reads only the laptop's npm tree, and nothing changes that tree between 09:30 and 11:39 (C-R2-1: no
    npm command runs). So a later audit can differ only by a new advisory, not by a different tree.
  - A difference at 09:30 holds the browser legs only. The server chain does not use the laptop's npm tree, so from a
    security view it goes on. The two hours before 11:39 leave time for my ruling, and the legs may still run that
    day. The same difference found at 11:39 holds the legs mid-run, and a re-run means another bring-up day
    (section 3's case, about EUR 0.20).
  - The risk I prefer to carry is the gap: an advisory published between the start checks and the end of the browser
    legs (about 09:30 to 13:00) goes unseen until the next audit. In that window the scripts drive drivers bound to
    loopback, on a firewalled laptop, against our own page host; they take no network input into a glob or a parser
    of the audited chain. A new advisory that is also reachable there within those hours is much less likely than
    the cost of a stop mid-run is certain. I do not prefer the risk of a stop mid-run.
- The wording I want in (11), replacing it whole:

(11) At the start checks, before any block runs, in the Push-Location form of (7)'s section 5, run `npm audit` in the
run worktree's spikes\netcode-proof\ops\browser with its output in a file under .gate\npt-browser\logs, and compare
that file, never a retyped copy, by the security-auditor's four binding items of 5 December: the vulnerable packages
are exactly minimatch, readdir-glob, archiver and webdriverio, in that chain, and no others; exactly the advisory URLs
GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 and GHSA-3924-r96c-gp9w under minimatch, no fourth and none missing; the node
paths node_modules/minimatch, node_modules/readdir-glob/node_modules/minimatch, node_modules/readdir-glob,
node_modules/archiver and node_modules/webdriverio; "Severity: moderate" under minimatch and exactly "4 moderate
severity vulnerabilities", with no low, high or critical count. The advisory titles, the range strings, the fix lines,
colour codes and line endings are not differences. This one compare covers every browser leg of the day; no second
audit runs before them. Any difference holds every browser leg and comes to him for the security-auditor's ruling; it
does not hold the server chain. Never run npm audit fix, npm install, npm update or a command a fix line suggests.
