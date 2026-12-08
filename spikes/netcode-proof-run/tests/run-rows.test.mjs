// U4a's proof by execution (run-script-plan.md, "U4a: run's steps, rows 0 to 13"): pwsh 7.7 walks r1-run.ps1's run
// mode, the real Invoke-RunMode with its rows, its catch and its journal, over fixtures: rows 0 to 13 on time, every
// stop they print, every resume state they meet, a clock that jumps, and errors no row handles. What the walks
// replace, by name, after loading the .ps1's functions from their AST (tests/pwsh.mjs): Invoke-Native (every
// program: the injected remote call and the laptop's programs), Get-RunClock and Wait-RunSeconds (the clock),
// Read-OperatorLine (his typing), Get-ProgramSignature, Get-FirewallFindings, Request-StayAwake (Windows only) and
// Get-VmsPath (his profile). Everything else runs: the lock, the journal, the files, the hashes of the frozen files.
// Sets computed from the data, never typed: every printed stop text of rows 0 to 13 (and of the reads 10r, 12r and
// 13r) is printed by some walk; every applying decide entry of those reads is reached, but for 10r's C entries,
// which no start can meet (every start sends row 10 #3 before 10r reads); every kept row of rows 0 to 13 runs in a
// walk that passes it. What the fixtures are: 10r's and 13r's outputs were recorded on U2's harness, 12r's are
// hand-made (bring-up cannot run there); row 7's sshd -T lines and nft ruleset (fixtures/row7) are the real outputs
// of "Ruling: U4a's four points" (Ubuntu noble's openssh-server 1:9.6p1-3ubuntu13.20 and nftables 1.0.9-1ubuntu0.2,
// run on rs.yaml at d17acc97 in the scratchpad, LG's address there 203.0.113.7); every other remote and laptop output
// below is hand-made from U1.1's cells and the frozen files. U4b1's first commit (R24-R30): row 3 reads btime (R24)
// and R25's restart check; the journal is one file per machine pair, named by RS's key and opened at row 2 (R30), its
// `done run 2 #1` line holding the fingerprint (R26); row 7 compares sshd -T and the ruleset (R27, R28).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { runPwsh } from "./pwsh.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const SPIKE = resolve(BASE, "..", "netcode-proof");
const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));
const ROWS = JSON.parse(readFileSync(join(HERE, "rows.json"), "utf8"));
const FIXDIR = join(HERE, "fixtures", "marker-reads");
const fix = (f) => readFileSync(join(FIXDIR, f), "utf8").replace(/\n$/, "").split("\n");
const DECIDE = DATA.reads.decide;
const RUN = DATA.run;

// ---- the walk's world ------------------------------------------------------------------------------------------------
const RS = "192.0.2.10";
const LG = "198.51.100.20";
const LGKEY = DATA.values["<hostline>"].sample.slice(LG.length + 1);
const RSKEY = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${"QrSt".repeat(10)}Qr1`;
const FP = `${"Zm9v".repeat(10)}YmE`;
const LAST4 = FP.slice(-4);
const S = "1796895900"; // 13r's recorded ended state holds this boot
const PUBLINE = DATA.values["<publine>"].sample;
const HOSTLINE = `${LG} ${LGKEY}`;
const yamlLines = (f) => readFileSync(join(SPIKE, "ops", "cloud-init", f), "utf8").replace(/\n$/, "").split("\n");
const commitOf = (f) => { const ls = yamlLines(f); const i = ls.findIndex((l) => l.trim() === "- path: /etc/npt/commit"); return ls[i + 3].trim(); };
const SSHD = (() => {
  const ls = yamlLines("rs.yaml");
  const i = ls.findIndex((l) => l.trim() === "- path: /etc/ssh/sshd_config.d/00-npt.conf");
  const out = [];
  for (let k = i + 3; k < ls.length && /^ {6}\S/.test(ls[k]); k++) out.push(ls[k].trim());
  return out;
})();
const SUDOERS = readFileSync(join(SPIKE, "ops", "sbin", "sudoers.d", "npt-lg"), "utf8").split("\n").filter((l) => l.startsWith("npt ALL=(root) NOPASSWD: ")).map((l) => l.split("NOPASSWD: ")[1].trim());
const cmd = (key, v = {}) => Object.entries({ "<RS>": RS, "<LG>": LG, "<s>": S, "<hostline>": HOSTLINE, ...v }).reduce((c, [k, x]) => c.split(k).join(x), DATA.commands[key].command);
const on = (host, key, v) => `${host} ${cmd(key, v)}`;
const ok = (lines = [], extra = {}) => ({ status: 0, lines, ...extra });
const fail = (status = 255, lines = []) => ({ status, lines });
const stamp = (iso) => iso.replace(/\.\d+Z$/, "Z");
const jline = (iso, who, kind, key, detail = "") => [stamp(iso), who, kind, key, detail].join("\t");
const EARLIER = "s20261208T092000Z-7";
// R24: T0 from RS's btime (09:20:00 UTC); R30: the pair's journal, named by RS's key field.
const T0S = String(Date.UTC(2026, 11, 8, 9, 20, 0) / 1000);
const jfile = (keyLine) => `npt-run-journal-${createHash("sha256").update(keyLine.split(" ")[1], "ascii").digest("hex").slice(0, 16)}.txt`;
const JFILE = jfile(RSKEY);
const OTHERKEY = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${"WxYz".repeat(10)}Wx2`;
const CONFIRMED = `host key confirmed SHA256:${FP}`;
// Row 7: the ruling's real outputs, LG's address put in.
const real = (f) => readFileSync(join(HERE, "fixtures", "row7", f), "utf8").replace(/\n$/, "").split("\n").map((l) => l.split("203.0.113.7").join(LG));
const SSHD_T = real("sshd-T.out");
const NFT = real("nft-ruleset.out");
const peersOut = (sshd = SSHD_T, nft = NFT) => [`peers: metrics_src {${LG}}; PermitOpen ${LG}:22; sshd -t ok; reloaded`, "--- sshd -T (the plan's keys)", ...sshd, "--- nft list ruleset", ...nft];

/** The on-time walk: every reply rows 0 to 13 need, each a queue whose last reply repeats. */
function base() {
  const r = {
    whoami: [ok(["GROUP INFORMATION", "Mandatory Label\\Medium Mandatory Level Label S-1-16-8192"])],
    curl: [ok([JSON.stringify({ Status: 0, Answer: [{ name: "rs.nt.shamblefrontlines.com.", type: 1, TTL: 300, data: RS }] })])],
    "ssh-keyscan": [ok([`${RS} ${RSKEY}`])],
    "ssh-keygen": [ok([`256 SHA256:${FP} ${RS} (ED25519)`])],
    [on("npt-rs", "run 3 #1")]: [ok(["rs"])],
    [on("npt-rs", "run 3 #2")]: [ok([`btime ${T0S}`])],
    [on("npt-rs", "run 4 #1")]: [ok(["2026-12-08T09:21:00Z first step", "2026-12-08T09:30:00Z build done"])],
    [on("npt-rs", "run 6 #1")]: [ok(yamlLines("rs.yaml"))],
    [on("npt-rs", "run 6 #2")]: [ok([`clone ${commitOf("rs.yaml")}`, `build ${commitOf("rs.yaml")}`])],
    [on("npt-rs", "run 7 #1")]: [ok(peersOut())],
    [on("npt-lg", "run 8 #1")]: [ok([], { append: `npt-lg ${LGKEY}` })],
    [on("npt-lg", "run 9 #1")]: [ok(["2026-12-08T09:22:00Z first step", "2026-12-08T09:31:00Z build done"])],
    [on("npt-lg", "run 9 #2")]: [ok(["lg"])],
    [on("npt-lg", "run 9 #3")]: [ok(["npt"])],
    [on("npt-lg", "run 9 #4")]: [ok(["Matching Defaults entries for npt on npt-lg:", "    env_reset, !setenv", "", "User npt may run the following commands on npt-lg:", `    (root) NOPASSWD: ${SUDOERS.join(", ")}`])],
    [on("npt-lg", "run 9 #5")]: [ok(yamlLines("lg.yaml"))],
    [on("npt-lg", "run 9 #6")]: [ok([`clone ${commitOf("lg.yaml")}`, `build ${commitOf("lg.yaml")}`])],
    [on("npt-rs", "run 10 #1")]: [ok([PUBLINE])],
    [on("npt-lg", "run 10 #2")]: [ok([`256 SHA256:${FP.split("").reverse().join("")} npt-rs-to-lg (ED25519)`])],
    [on("npt-rs", "run 10 #3")]: [ok()],
    [on("npt-rs", "run 10r #1")]: [ok(fix("10r/once.out"))],
    [on("npt-lg", "run 11 #1")]: [ok(["200"])],
    [on("npt-rs", "run 12r #1")]: [ok(fix("12r/none.out")), ok(fix("12r/live.out")), ok(fix("12r/ended.out"))],
    [on("npt-rs", "run 12 #2")]: [ok()],
    [on("npt-lg", "run 13 #1")]: [ok([`btime ${S}`])],
    [on("npt-rs", "run 13r #1")]: [ok(fix("13r/none.out")), ok(fix("13r/ended.out"))],
    [on("npt-rs", "run 13 #2")]: [ok()],
  };
  return { start: "2026-12-08T09:25:00Z", typed: ["y", LAST4], replies: r, signatures: {}, firewall: [], awake: 1, vms: `# the two kept addresses\n${LG}\n${RS}\n`, journals: {}, env: {}, jumps: [] };
}
/** A walk: the base with its changes; replies given here replace the base's for their keys. */
const walk = (name, f = () => {}) => { const s = base(); f(s); return { name, ...s }; };
const reply = (s, key, list) => { s.replies[key] = list; };
const with12 = (s, ...states) => reply(s, on("npt-rs", "run 12r #1"), states.map((x) => (typeof x === "string" ? ok(fix(x)) : x)));
const with13 = (s, ...states) => reply(s, on("npt-rs", "run 13r #1"), states.map((x) => (typeof x === "string" ? ok(fix(x)) : x)));
const edit = (lines, from, to) => lines.map((l) => (l === from ? to : l));
/** LG booted again (its btime is not the one 13r's recorded state holds): btime and the lg-boot call it makes. */
const otherBoot = (s) => { reply(s, on("npt-lg", "run 13 #1"), [ok(["btime 1796895901"])]); reply(s, on("npt-rs", "run 13 #2", { "<s>": "1796895901" }), [ok()]); };
const ended12 = fix("12r/ended.out");

// ---- the walks ---------------------------------------------------------------------------------------------------------
const WALKS = [
  walk("on time"),
  // row 0, one check at a time
  walk("0: whoami unread", (s) => reply(s, "whoami", [fail(1)])),
  walk("0: elevated", (s) => reply(s, "whoami", [ok(["Mandatory Label\\High Mandatory Level Label S-1-16-12288"])])),
  walk("0: node.exe unsigned", (s) => { s.signatures["node.exe"] = { Status: "NotSigned", Subject: "" }; }),
  walk("0: ssh.exe signed by another", (s) => { s.signatures["ssh.exe"] = { Status: "Valid", Subject: "CN=Someone, O=Someone Else, C=US" }; }),
  walk("0: a frozen file differs", (s) => { s.frozenEdit = "rs.yaml"; }),
  walk("0: the firewall", (s) => { s.firewall = ["an inbound allow rule for C:\\Program Files\\nodejs\\node.exe"]; }),
  walk("0: vms.txt with one address", (s) => { s.vms = `${RS}\n`; }),
  walk("0: vms.txt missing", (s) => { s.vms = null; }),
  walk("0: vms.txt with a private address", (s) => { s.vms = `${RS}\n10.0.0.5\n`; }),
  walk("0: the environment", (s) => { s.env = { NODE_OPTIONS: "--require x" }; }),
  walk("0: the lock held", (s) => { s.lockHeld = true; }),
  walk("0: not kept awake", (s) => { s.awake = 0; }),
  // rows 1 to 11
  walk("1: the DoH read fails", (s) => reply(s, "curl", [fail(22)])),
  walk("1: rs.nt points elsewhere", (s) => reply(s, "curl", [ok([JSON.stringify({ Status: 0, Answer: [{ type: 1, data: "203.0.113.9" }] })])])),
  walk("1: two A records", (s) => reply(s, "curl", [ok([JSON.stringify({ Status: 0, Answer: [{ type: 1, data: RS }, { type: 1, data: LG }] })])])),
  walk("1a: he types n", (s) => { s.typed = ["n"]; }),
  walk("2: no key in 15 minutes", (s) => reply(s, "ssh-keyscan", [fail(1)])),
  walk("2: the last group differs", (s) => { s.typed = ["y", "AAAA"]; }),
  walk("2: the fingerprint unread", (s) => reply(s, "ssh-keygen", [fail(1)])),
  walk("2: a key after two tries", (s) => reply(s, "ssh-keyscan", [fail(1), fail(1), ok([`${RS} ${RSKEY}`])])),
  walk("3: not RS", (s) => reply(s, on("npt-rs", "run 3 #1"), [ok(["lg"])])),
  walk("3: no boot time", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok(["up since a while"])])),
  walk("3: btime not ten digits", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S.slice(1)}`])])),
  walk("3: two btime lines", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S}`, `btime ${T0S}`])])),
  walk("3: btime unread", (s) => reply(s, on("npt-rs", "run 3 #2"), [fail(255)])),
  walk("4: FAILED", (s) => reply(s, on("npt-rs", "run 4 #1"), [ok(["2026-12-08T09:21:00Z FAILED at line 40"])])),
  walk("4: not done by T0 + 45", (s) => reply(s, on("npt-rs", "run 4 #1"), [ok(["2026-12-08T09:21:00Z first step"])])),
  walk("4: done after two polls", (s) => reply(s, on("npt-rs", "run 4 #1"), [ok(["a"]), ok(["a"]), ok(["2026-12-08T09:40:00Z build done"])])),
  walk("5: confirmed after T0 + 15", (s) => { s.start = "2026-12-08T09:36:00Z"; }),
  walk("6: user data differs", (s) => reply(s, on("npt-rs", "run 6 #1"), [ok([...yamlLines("rs.yaml"), "extra: line"])])),
  walk("6: head differs", (s) => reply(s, on("npt-rs", "run 6 #2"), [ok(["clone 0000000000000000000000000000000000000000", `build ${commitOf("rs.yaml")}`])])),
  walk("7: a key differs", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(edit(SSHD_T, "permitrootlogin no", "permitrootlogin yes")))])),
  walk("7: the call fails", (s) => reply(s, on("npt-rs", "run 7 #1"), [fail(2)])),
  // R27: sshd -T's 15 lines as a sorted list; R28: the ruleset's lines in order, a one-line set's members freed.
  walk("7: sshd -T sorted, upper case and double spaces", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut([...SSHD_T].sort().map((l) => l.replace(" ", "  ").replace(/^\w+/, (w) => w.toUpperCase()))))])),
  walk("7: an sshd line missing", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T.filter((l) => l !== "permitlisten none")))])),
  walk("7: an sshd line twice, in another's place", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(edit(SSHD_T, "permitlisten none", "permittunnel no")))])),
  walk("7: an sshd line more", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut([...SSHD_T, "permitlisten any"]))])),
  walk("7: an sshd line doubled", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut([...SSHD_T, "permittunnel no"]))])),
  walk("7: no ruleset header", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut().filter((l) => l !== "--- nft list ruleset"))])),
  walk("7: icmpv6 members reordered", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T, NFT.map((l) => (l.includes("icmpv6 type {") ? "\t\ticmpv6 type { nd-neighbor-advert,nd-router-advert ,  packet-too-big, nd-neighbor-solicit } accept" : l))))])),
  walk("7: a rule moved from input to output", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T, (() => { const x = NFT.filter((l) => l !== "\t\ttcp dport 22 accept"); x.splice(x.lastIndexOf("\t}"), 0, "\t\ttcp dport 22 accept"); return x; })()))])),
  walk("7: metrics_src's element missing", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T, NFT.filter((l) => !l.includes("elements = {"))))])),
  walk("7: metrics_src holds another address", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T, NFT.map((l) => l.split(`{ ${LG} }`).join("{ 203.0.113.9 }"))))])),
  walk("7: a ruleset line more", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T, [...NFT.slice(0, -1), "\ttable ip extra {", "\t}", "}"]))])),
  walk("8: LG not reached", (s) => reply(s, on("npt-lg", "run 8 #1"), [fail(255)])),
  walk("8: no new line", (s) => reply(s, on("npt-lg", "run 8 #1"), [ok()])),
  walk("9: FAILED", (s) => reply(s, on("npt-lg", "run 9 #1"), [ok(["FAILED at line 12"])])),
  walk("9: not done by T0 + 45", (s) => reply(s, on("npt-lg", "run 9 #1"), [ok(["first step"])])),
  walk("9: a sudo line more", (s) => reply(s, on("npt-lg", "run 9 #4"), [ok(["User npt may run the following commands on npt-lg:", `    (root) NOPASSWD: ${SUDOERS.join(", ")}, /usr/bin/bash`])])),
  walk("9: not lg", (s) => reply(s, on("npt-lg", "run 9 #2"), [ok(["rs"])])),
  walk("9: user data differs", (s) => reply(s, on("npt-lg", "run 9 #5"), [ok(yamlLines("rs.yaml"))])),
  walk("10: no key line", (s) => reply(s, on("npt-rs", "run 10 #1"), [ok(["not a key"])])),
  walk("10: loadkey fails", (s) => reply(s, on("npt-lg", "run 10 #2"), [fail(2)])),
  walk("10: 10r none", (s) => reply(s, on("npt-rs", "run 10r #1"), [ok(fix("10r/none.out"))])),
  walk("10: 10r more", (s) => reply(s, on("npt-rs", "run 10r #1"), [ok(fix("10r/more.out"))])),
  walk("10: 10r unread", (s) => reply(s, on("npt-rs", "run 10r #1"), [fail(255)])),
  walk("11: no IPv6", (s) => reply(s, on("npt-lg", "run 11 #1"), [ok(["000"])])),
  // row 12, as reads.decide gives it
  walk("12: C5", (s) => with12(s, "12r/none.out", ok(edit(edit(ended12, "r1/bringup/STOP absent", "r1/bringup/STOP present"), "r1/bringup/c5.txt present", "r1/bringup/c5.txt absent")))),
  walk("12: DIFFERS", (s) => with12(s, "12r/none.out", ok(edit(ended12, "r1/bringup/DIST-DIFFERS absent", "r1/bringup/DIST-DIFFERS present")))),
  walk("12: alone 0", (s) => with12(s, "12r/none.out", ok(edit(edit(ended12, "r1/bringup/TIMING-INVALID absent", "r1/bringup/TIMING-INVALID present"), "alone.txt: alone 1: hand-made", "alone.txt: alone 0: hand-made")))),
  walk("12: other (no c5.txt, no STOP)", (s) => with12(s, "12r/none.out", ok(edit(ended12, "r1/bringup/c5.txt present", "r1/bringup/c5.txt absent")))),
  walk("12: another block runs", (s) => with12(s, "12r/none-any-block-live.out")),
  walk("12: another block ends", (s) => with12(s, "12r/none-any-block-live.out", "12r/none.out", "12r/live.out", "12r/ended.out")),
  walk("12: live past 10 min", (s) => with12(s, "12r/none.out", "12r/live.out")),
  walk("12: cut before any send", (s) => with12(s, "12r/cut.out")),
  walk("12: cut after this start's send", (s) => with12(s, "12r/none.out", "12r/cut.out")),
  walk("12: none after this start's send", (s) => with12(s, "12r/none.out", "12r/none.out")),
  walk("12: unread", (s) => with12(s, fail(255))),
  walk("12: unread after the send", (s) => with12(s, "12r/none.out", fail(255))),
  walk("12: ended before any send (A)", (s) => with12(s, "12r/ended.out")),
  walk("12: live before any send (A)", (s) => with12(s, "12r/live.out", "12r/ended.out")),
  // row 13
  walk("13: no btime", (s) => reply(s, on("npt-lg", "run 13 #1"), [ok(["btime x"])])),
  walk("13: none after the send", (s) => with13(s, "13r/none.out", "13r/none.out")),
  walk("13: another boot after the send", (s) => { otherBoot(s); with13(s, "13r/none.out", "13r/ended.out"); }),
  walk("13: unread", (s) => with13(s, fail(255))),
  walk("13: unread after the send", (s) => with13(s, "13r/none.out", fail(255))),
  walk("13: cut, sent once", (s) => with13(s, "13r/cut.out", "13r/ended.out")),
  walk("13: cut after the send", (s) => with13(s, "13r/none.out", "13r/cut.out")),
  walk("13: ended, its own boot (A)", (s) => with13(s, "13r/ended.out")),
  walk("13: ended, another boot (A)", (s) => { otherBoot(s); with13(s, "13r/ended.out", ok(edit(fix("13r/ended.out"), "lg-boot.txt: 1796895900", "lg-boot.txt: 1796895901"))); }),
];
// The resume states rows 0 to 13 meet: a second start of the same pair, whose journal (this RS key's file) holds an
// earlier start's confirmation, T0 and sends (C).
const earlierLines = (sends) => [jline("2026-12-08T09:21:00Z", EARLIER, "start", "run"), jline("2026-12-08T09:21:00Z", EARLIER, "done", "run 2 #1", CONFIRMED),
  jline("2026-12-08T09:21:05Z", EARLIER, "done", "run 3 #2", `T0 ${T0S}`), ...sends.map((k) => jline("2026-12-08T10:25:00Z", EARLIER, "sent", k)), jline("2026-12-08T10:26:00Z", EARLIER, "stop", "run 12", "x-unexpected")];
const resumed = (name, sends, f) => walk(name, (s) => {
  s.start = "2026-12-08T10:30:00Z";
  s.journals[JFILE] = earlierLines(sends);
  f(s);
});
// R25: RS's boot read again at a later start: more than 60 s from the first T0 stops; within it, every bound counts
// from the first T0 (a T0 60 s later would make D 13:16).
const rebooted = (name, moved) => walk(name, (s) => {
  s.start = "2026-12-08T09:40:00Z";
  s.journals[JFILE] = [jline("2026-12-08T09:21:00Z", EARLIER, "start", "run"), jline("2026-12-08T09:21:00Z", EARLIER, "done", "run 2 #1", CONFIRMED),
    jline("2026-12-08T09:21:05Z", EARLIER, "done", "run 3 #2", `T0 ${T0S}`), jline("2026-12-08T09:22:00Z", EARLIER, "stop", "run 4", "x-unexpected")];
  reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${Number(T0S) + moved}`])]);
});
WALKS.push(rebooted("3: RS restarted (T0 61 s later)", 61), rebooted("3: T0 61 s earlier", -61), rebooted("3: T0 1 s later", 1), rebooted("3: T0 60 s later", 60));
WALKS.push(
  resumed("resume: 12 sent before, none", ["run 12 #2"], (s) => with12(s, "12r/none.out")),
  resumed("resume: 12 sent before, live then ended", ["run 12 #2"], (s) => with12(s, "12r/live.out", "12r/ended.out")),
  resumed("resume: 12 sent before, live past its 10 min", ["run 12 #2"], (s) => with12(s, "12r/live.out")),
  resumed("resume: 12 sent before, ended", ["run 12 #2"], (s) => with12(s, "12r/ended.out")),
  resumed("resume: 12 sent before, cut", ["run 12 #2"], (s) => with12(s, "12r/cut.out")),
  resumed("resume: 12 sent before, unread", ["run 12 #2"], (s) => with12(s, fail(255))),
  resumed("resume: 13 sent before, none", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); with13(s, "13r/none.out", "13r/ended.out"); }),
  resumed("resume: 13 sent before, ended", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); with13(s, "13r/ended.out"); }),
  resumed("resume: 13 sent before, ended with another boot", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); otherBoot(s); with13(s, "13r/ended.out", ok(edit(fix("13r/ended.out"), "lg-boot.txt: 1796895900", "lg-boot.txt: 1796895901"))); }),
  resumed("resume: 13 sent before, cut", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); with13(s, "13r/cut.out", "13r/ended.out"); }),
  resumed("resume: 13 sent before, unread", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); with13(s, fail(255)); }),
);
// A journal an earlier machine pair left (another day, another RS key's file, R30): its lines are not this pair's.
const OLD = "s20261201T091000Z-3";
const oldJournal = [jline("2026-12-01T09:12:00Z", OLD, "start", "run"), jline("2026-12-01T09:12:00Z", OLD, "done", "run 2 #1", `host key confirmed SHA256:${"T2xk".repeat(10)}T2x`), jline("2026-12-01T09:12:05Z", OLD, "done", "run 3 #2", "T0 1796116200"), jline("2026-12-01T09:30:00Z", OLD, "sent", "run 12 #2"), jline("2026-12-01T09:31:00Z", OLD, "sent", "run 13 #2")];
// D4: a second pair the same day, within the hour of the first pair's T0 (the first pair's bring-up sent at 09:05).
const D4 = "s20261208T084000Z-5";
const d4Journal = [jline("2026-12-08T08:41:00Z", D4, "start", "run"), jline("2026-12-08T08:41:00Z", D4, "done", "run 2 #1", `host key confirmed SHA256:${"Rk9y".repeat(10)}Rk9`), jline("2026-12-08T08:41:05Z", D4, "done", "run 3 #2", "T0 1796719200"),
  jline("2026-12-08T09:05:00Z", D4, "sent", "run 12 #2"), jline("2026-12-08T09:10:00Z", D4, "sent", "run 13 #2"), jline("2026-12-08T09:12:00Z", D4, "stop", "run 13", "row stop")];
WALKS.push(
  walk("old journal: on time", (s) => { s.journals[jfile(OTHERKEY)] = oldJournal; }),
  walk("old journal: confirmed late today", (s) => { s.journals[jfile(OTHERKEY)] = oldJournal; s.start = "2026-12-08T09:36:00Z"; }),
  walk("D4: a second pair within the hour", (s) => { s.journals[jfile(OTHERKEY)] = d4Journal; }),
);
// A clock that jumps (a sleeping laptop): every bound is an absolute deadline, read again after each wait.
WALKS.push(
  walk("jump at row 2", (s) => { reply(s, "ssh-keyscan", [fail(1)]); s.jumps = [{ at: 1, minutes: 20 }]; }),
  walk("jump at row 4", (s) => { reply(s, on("npt-rs", "run 4 #1"), [ok(["a"])]); s.jumps = [{ at: 1, minutes: 50 }]; }),
  walk("jump at row 9", (s) => { reply(s, on("npt-lg", "run 9 #1"), [ok(["a"])]); s.jumps = [{ at: 1, minutes: 50 }]; }),
  walk("jump at row 12", (s) => { with12(s, "12r/none.out", "12r/live.out"); s.jumps = [{ at: 1, minutes: 15 }]; }),
);
// Errors no row handles (x-unexpected), and a journal that cannot be read or written.
WALKS.push(
  walk("x: the peers call breaks", (s) => { s.throwAt = on("npt-rs", "run 7 #1"); }),
  walk("x: the journal cannot be written", (s) => { s.journalDir = true; }),
  walk("x: the journal is cut", (s) => { s.journals[JFILE] = `${jline("2026-12-08T09:20:30Z", EARLIER, "start", "run")}\n${jline("2026-12-08T09:21:00Z", EARLIER, "sent", "run 12 #2").slice(0, 30)}`; }),
);

// ---- running them ------------------------------------------------------------------------------------------------------
const HARNESS = String.raw`$script:Calls = [System.Collections.Generic.List[string]]::new()
# One sequence of the screen's lines and the journal's lines, in the order they are written (the real functions run).
$script:RealWriteRunLine = (Get-Item function:Write-RunLine).ScriptBlock
$script:RealAddJournalLine = (Get-Item function:Add-JournalLine).ScriptBlock
function Write-RunLine { param([AllowEmptyString()][string]$Line) $script:Calls.Add('screen: ' + $Line); & $script:RealWriteRunLine -Line $Line }
function Add-JournalLine { param($Path, $StartId, $Kind, $Key, $Detail = '') $script:Calls.Add('journal: ' + $Kind + ' ' + $Key + ' ' + $Detail); & $script:RealAddJournalLine -Path $Path -StartId $StartId -Kind $Kind -Key $Key -Detail $Detail }
function Get-RunClock { return $script:Now }
function Wait-RunSeconds { param([int]$Seconds)
  $script:Waits.Add($Seconds)
  $script:WaitCount++
  $script:Now = $script:Now.AddSeconds($Seconds)
  foreach ($j in @($script:Sc.jumps)) { if ([int]$j.at -eq $script:WaitCount) { $script:Now = $script:Now.AddMinutes([double]$j.minutes) } }
}
function Read-OperatorLine { param([string]$Prompt)
  $script:Calls.Add('typed: ' + $Prompt)
  if ($script:Typed.Count -eq 0) { throw 'the walk types nothing more' }
  return $script:Typed.Dequeue()
}
function Get-ProgramSignature { param([string]$Path)
  $name = [System.IO.Path]::GetFileName($Path.Replace('\', '/'))
  $o = $script:Sc.signatures.PSObject.Properties[$name]
  if ($null -ne $o) { return [pscustomobject]@{ Status = [string]$o.Value.Status; Subject = [string]$o.Value.Subject } }
  $subject = 'CN=Microsoft Windows, O=Microsoft Corporation, L=Redmond, S=Washington, C=US'
  if ($name -eq 'node.exe') { $subject = 'CN=OpenJS Foundation, O=OpenJS Foundation, L=San Francisco, S=California, C=US' }
  return [pscustomobject]@{ Status = 'Valid'; Subject = $subject }
}
function Get-FirewallFindings { return @($script:Sc.firewall) }
function Request-StayAwake { return [uint32]$script:Sc.awake }
function Get-VmsPath { return $script:VmsPath }
function Invoke-Native { param($Program, $Arguments, $InputText)
  $a = @($Arguments)
  $key = [string]$Program
  if ($Program -eq 'ssh') { $key = $a[$a.Count - 2] + ' ' + $a[$a.Count - 1] }
  $in = ''
  if ($null -ne $InputText) { $in = ' <<< ' + $InputText }
  $script:Calls.Add([string]$Program + ': ' + ($a -join ' ') + $in)
  if ($null -ne $script:Sc.PSObject.Properties['throwAt'] -and $key -ceq [string]$script:Sc.throwAt) { throw 'the fake connection broke: an error no row handles' }
  $p = $script:Sc.replies.PSObject.Properties[$key]
  if ($null -eq $p) { throw ('the walk has no reply for: ' + $key) }
  $list = @($p.Value)
  $i = 0
  if ($script:Queues.ContainsKey($key)) { $i = $script:Queues[$key] }
  $script:Queues[$key] = $i + 1
  $r = $list[[System.Math]::Min($i, $list.Count - 1)]
  if ($null -ne $r.PSObject.Properties['append']) { [System.IO.File]::AppendAllText($script:Paths.KnownHosts, [string]$r.append + [char]10) }
  return [pscustomobject]@{ Status = [int]$r.status; Lines = [string[]]@($r.lines) }
}
$results = [System.Collections.Generic.List[object]]::new()
foreach ($sc in @($In.walks)) {
  $script:Sc = $sc
  $script:Printed = [System.Collections.Generic.List[string]]::new()
  $script:ConsoleOnly = [System.Collections.Generic.List[string]]::new()
  $script:Calls = [System.Collections.Generic.List[string]]::new()
  $script:Waits = [System.Collections.Generic.List[int]]::new()
  $script:WaitCount = 0
  $script:Queues = @{}
  $script:Typed = [System.Collections.Generic.Queue[string]]::new()
  foreach ($t in @($sc.typed)) { $script:Typed.Enqueue([string]$t) }
  $script:Now = [System.DateTime]::Parse($sc.start, [System.Globalization.CultureInfo]::InvariantCulture, [System.Globalization.DateTimeStyles]::AdjustToUniversal)
  $script:ScriptPath = [System.IO.Path]::Combine($sc.clone, 'spikes', 'netcode-proof-run', 'r1-run.ps1')
  $script:VmsPath = $sc.vmsPath
  $script:RunState = $null
  $env:PATH = $RunPath
  foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Remove-Item -LiteralPath ('Env:\' + $n) -ErrorAction SilentlyContinue }
  foreach ($e in $sc.env.PSObject.Properties) { [System.Environment]::SetEnvironmentVariable($e.Name, [string]$e.Value) }
  $held = $null
  if ($null -ne $sc.PSObject.Properties['lockHeld']) { $held = [System.IO.FileStream]::new([System.IO.Path]::Combine($sc.clone, '.gate', 'npt-run.lock'), [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
  $code = Invoke-RunMode
  if ($null -ne (Get-Variable -Name RunLock -Scope Script -ErrorAction SilentlyContinue)) { if ($null -ne $script:RunLock) { $script:RunLock.Dispose() }; $script:RunLock = $null }
  if ($null -ne $held) { $held.Dispose() }
  $files = [ordered]@{}
  $gate = [System.IO.Path]::Combine($sc.clone, '.gate')
  foreach ($f in [System.IO.Directory]::GetFiles($gate, '*', [System.IO.SearchOption]::AllDirectories)) {
    $rel = $f.Substring($gate.Length + 1)
    if (-not $rel.StartsWith('npt-run' + [System.IO.Path]::DirectorySeparatorChar)) { $files[$rel] = [System.IO.File]::ReadAllText($f) }
  }
  $st = $script:RunState
  $done = @(); $reached = @(); $row = 'none'
  if ($null -ne $st) { $done = @($st.Done); $reached = @($st.Reached); $row = $st.Row }
  $results.Add([ordered]@{ name = $sc.name; code = $code; row = $row; printed = @($script:Printed); console = @($script:ConsoleOnly); calls = @($script:Calls); waits = @($script:Waits); done = $done; reached = $reached; files = $files })
}
Out-Result @($results)`;

let RESULTS;
function results() {
  if (RESULTS) return RESULTS;
  const dir = mkdtempSync(join(tmpdir(), "npt-walks-"));
  try {
    const walks = WALKS.map((w, i) => {
      const clone = join(dir, `w${i}`, "clone");
      for (const f of RUN.frozen) {
        const to = join(clone, ".gate", "npt-run", ...f.path.split("\\"));
        mkdirSync(dirname(to), { recursive: true });
        cpSync(join(BASE, "..", "..", ...f.path.split("\\")), to);
        if (w.frozenEdit === f.name) writeFileSync(to, `${readFileSync(to, "utf8")}# changed\n`);
      }
      const vmsPath = join(dir, `w${i}`, "vms.txt");
      if (w.vms !== null) writeFileSync(vmsPath, w.vms);
      for (const [f, x] of Object.entries(w.journals)) writeFileSync(join(clone, ".gate", f), typeof x === "string" ? x : `${x.join("\n")}\n`);
      if (w.journalDir) mkdirSync(join(clone, ".gate", JFILE), { recursive: true });
      return { ...w, clone, vmsPath };
    });
    const got = runPwsh(HARNESS, { walks });
    assert.equal(got.length, WALKS.length);
    RESULTS = Object.fromEntries(got.map((g, i) => [WALKS[i].name, { ...g, walk: walks[i] }]));
    return RESULTS;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const X_UNEXPECTED = RUN.script_texts["x-unexpected"].text;
const rowText = (id, i = 0) => RUN.rows[id][i].text;
const row0 = (check) => rowText("0").replace("<the check>", check);
const textOf = (id) => DATA.reads.texts[id].text;
/** A walk's end: its code, the screen's last line, and that it is a row's own stop (never wrapped as x-unexpected). */
function stopped(name, text, row) {
  const r = results()[name];
  assert.ok(r, `a walk named ${name}`);
  assert.equal(r.code, 1, `${name}: a row's own stop (exit code 1)\n${r.printed.join("\n")}\n${r.console.join("\n")}`);
  assert.equal(r.printed.at(-1), text, `${name}: its text`);
  assert.ok(!r.printed.includes(X_UNEXPECTED), `${name}: never wrapped as x-unexpected`);
  assert.equal(r.row, row, `${name}: stopped at row ${row}`);
  if (["0", "1", "1a", "2"].includes(row)) {
    // R30: the pair's journal is opened only after row 2's confirmation; no journal line before it.
    assert.ok(!r.calls.some((c) => c.startsWith("journal: ")), `${name}: no journal line before row 2's confirmation`);
    assert.deepEqual(Object.keys(r.files).filter((f) => f.startsWith("npt-run-journal")), Object.keys(r.walk.journals), `${name}: no journal file opened`);
    assert.equal(r.calls.at(-1), `screen: ${text}`, `${name}: the text, and nothing after`);
    return r;
  }
  const j = journalOf(r).at(-1);
  assert.deepEqual(j.slice(2), ["stop", `run ${row}`, "row stop"], `${name}: the pair's journal's last line names the row`);
  assert.deepEqual(r.calls.slice(-2), [`journal: stop run ${row} row stop`, `screen: ${text}`], `${name}: the journal's line first, then the text, and nothing after`);
  return r;
}
/** A journal file of a walk (the pair's by default), each line as its five tab-separated fields. */
const journalOf = (r, file = JFILE) => r.files[file].replace(/\n$/, "").split("\n").map((l) => l.split("\t"));
/** The text a walk wrote into a journal file before the start (none: undefined). */
const givenText = (w, f) => (w.journals[f] === undefined || typeof w.journals[f] === "string" ? w.journals[f] : `${w.journals[f].join("\n")}\n`);

// ---- the tests ---------------------------------------------------------------------------------------------------------
test("on time: rows 0 to 13 pass in order, D and E printed, the SSH config and known_hosts written under .gate, the pair's journal (R30) holding keys only but R26's fingerprint and R25's T0, then the end of what is built (row 14 is U4b's)", () => {
  const r = results()["on time"];
  assert.deepEqual(r.done, ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"]);
  assert.equal(r.code, 2);
  assert.deepEqual(r.printed.slice(-2), [X_UNEXPECTED, "Last step: 14"]);
  assert.deepEqual(r.console, ["Run's rows from 14 on are not built yet (U4b)."], "the error's first line, on the console only");
  assert.ok(r.printed.includes(`LG's kept address in vms.txt: ${LG}`));
  assert.ok(r.printed.some((l) => l.startsWith("RS's host key, SHA256: ") && l.endsWith(` ${LAST4}`)), "the fingerprint in groups of four, the last group his to type");
  assert.ok(r.printed.includes("RS's delete-by estimate, from its boot: 13:15. Your README's time for RS stands: by S + 3 h 55 min at the latest."), "D = T0 + 3:55 (T0 09:20 UTC; this container's clock is UTC)");
  const lgb = new Date(Number(S) * 1000);
  const e = new Date(lgb.getTime() + (4 * 60 - 5) * 60000);
  const hhmm = (d) => d.toISOString().slice(11, 16);
  assert.ok(r.printed.includes(`LG's delete-by estimate, from its boot: ${hhmm(e)}. Be back by ${hhmm(new Date(e.getTime() - 30 * 60000))}; your own L + 3 h 30 min wins if they differ.`), "E = LGB + 3:55 and the return time E - 0:30");
  // The files: the SSH config, known_hosts with both pins, the scanned line; the journal; nothing in results\.
  assert.deepEqual(Object.keys(r.files).sort(), [JFILE, "npt-run-ssh/config", "npt-run-ssh/known_hosts", "npt-run-ssh/rs-scan.pub", "npt-run.lock"].sort());
  assert.equal(r.files["npt-run-ssh/known_hosts"], `npt-rs ${RSKEY}\nnpt-lg ${LGKEY}\n`);
  const cfg = r.files["npt-run-ssh/config"].split("\n");
  for (const l of ["Host npt-rs", `  HostName ${RS}`, "  HostKeyAlias npt-rs", "Host npt-lg", `  HostName ${LG}`, "  HostKeyAlias npt-lg", "  ProxyJump npt-rs", "  User npt", "  IdentitiesOnly yes", "  ForwardAgent no", "  StrictHostKeyChecking yes", "  BatchMode yes", "  ConnectTimeout 10"]) assert.ok(cfg.includes(l), `config: ${l}`);
  assert.ok(cfg.some((l) => /^ {2}UserKnownHostsFile ".*\/\.gate\/npt-run-ssh\/known_hosts"$/.test(l)) && cfg.some((l) => /^ {2}GlobalKnownHostsFile ".*\/\.gate\/npt-run-ssh\/known_hosts"$/.test(l)), "N11: the run's known_hosts as both");
  const journal = journalOf(r);
  assert.deepEqual(journal.map((f) => `${f[2]} ${f[3]}`), ["start run", "done run 2 #1", "done run 3 #2", "sent run 7 #1", "done run 7 #1", "sent run 10 #2", "done run 10 #2", "sent run 10 #3", "done run 10 #3", "sent run 12 #2", "done run 12 #2", "sent run 13 #2", "done run 13 #2", "stop run 14"]);
  assert.equal(journal[1][4], CONFIRMED, "R26: the confirmation names the confirmed fingerprint");
  assert.equal(journal[2][4], `T0 ${T0S}`, "R25: the pair's journal keeps the first T0 it read");
  assert.deepEqual(journal.filter((f, i) => i > 2 && f[2] !== "stop").map((f) => f[4]), journal.filter((f, i) => i > 2 && f[2] !== "stop").map((f) => (f[2] === "done" ? "exit 0" : "")), "every other line keys only (a send's done line its exit status)");
  assert.equal(journal.at(-1)[4], "x-unexpected", "the stop line's detail is its kind's fixed word");
  for (const v of [RS, LG, S, PUBLINE, LGKEY, RSKEY.split(" ")[1]]) assert.ok(!r.files[JFILE].includes(v), `the journal holds keys only, never ${v.slice(0, 20)}`);
  // The calls: each program from the table, ssh with -F and the run's config; loadkey's key on stdin.
  assert.ok(r.calls.every((c) => /^(whoami|curl|ssh-keyscan|ssh-keygen|ssh): |^(typed|screen|journal): /.test(c)), "only the table's programs");
  assert.ok(r.calls.filter((c) => c.startsWith("ssh: ")).every((c) => / -F .*\/\.gate\/npt-run-ssh\/config /.test(c)), "every ssh call with -F and the run's config");
  assert.ok(r.calls.includes(`ssh: -F ${r.calls.find((c) => c.startsWith("ssh: ")).split(" ")[2]} npt-lg ${cmd("run 10 #2")} <<< ${PUBLINE}`), "row 10 #2: the key line on stdin");
  assert.ok(r.calls.some((c) => c.includes(" -o StrictHostKeyChecking=accept-new npt-lg true")), "row 8's first use through RS");
  assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 12 #2"))).length, 1, "bring-up sent once");
  assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 13 #2"))).length, 1, "lg-boot sent once");
});

test("row 0: each of preflight's cheap checks stops with row 0's text, naming the check, before any machine is touched", () => {
  const cases = [["0: whoami unread", "whoami could not read this window's groups"], ["0: elevated", "this window runs as administrator"],
    ["0: node.exe unsigned", "node.exe is not signed as expected"], ["0: ssh.exe signed by another", "ssh.exe is not signed as expected"],
    ["0: a frozen file differs", "a frozen file differs from the pinned commit: rs.yaml"],
    ["0: the firewall", "the firewall lets something in that the run must not have: an inbound allow rule for C:\\Program Files\\nodejs\\node.exe"],
    ["0: vms.txt with one address", "vms.txt does not hold the two kept addresses"], ["0: vms.txt missing", "vms.txt does not hold the two kept addresses"],
    ["0: vms.txt with a private address", "vms.txt does not hold the two kept addresses"], ["0: the environment", "the run's environment could not be set"],
    ["0: the lock held", "another start of the script is running"], ["0: not kept awake", "Windows refused to keep the laptop awake"]];
  for (const [name, check] of cases) {
    const r = stopped(name, row0(check), "0");
    assert.ok(!r.calls.some((c) => c.startsWith("ssh: ") || c.startsWith("curl: ") || c.startsWith("ssh-keyscan: ")), `${name}: no machine is touched`);
  }
});

test("rows 1 to 11: each stop prints its row's own text; N27's outputs are saved in the results first", () => {
  const cases = [["1: the DoH read fails", "1"], ["1: rs.nt points elsewhere", "1"], ["1: two A records", "1"], ["1a: he types n", "1a"],
    ["2: no key in 15 minutes", "2"], ["2: the last group differs", "2"], ["2: the fingerprint unread", "2"], ["3: not RS", "3"], ["3: no boot time", "3"],
    ["3: btime not ten digits", "3"], ["3: two btime lines", "3"], ["3: btime unread", "3"],
    ["4: FAILED", "4"], ["4: not done by T0 + 45", "4"], ["5: confirmed after T0 + 15", "5"], ["6: user data differs", "6"], ["6: head differs", "6"],
    ["7: a key differs", "7"], ["7: the call fails", "7"], ["7: an sshd line missing", "7"], ["7: an sshd line twice, in another's place", "7"], ["7: an sshd line more", "7"], ["7: an sshd line doubled", "7"],
    ["7: no ruleset header", "7"], ["7: a rule moved from input to output", "7"], ["7: metrics_src's element missing", "7"], ["7: metrics_src holds another address", "7"],
    ["7: a ruleset line more", "7"], ["8: LG not reached", "8"], ["8: no new line", "8"],
    ["9: FAILED", "9", 0], ["9: not done by T0 + 45", "9", 0], ["9: a sudo line more", "9", 1], ["9: not lg", "9", 1], ["9: user data differs", "9", 1],
    ["10: no key line", "10"], ["10: loadkey fails", "10"], ["11: no IPv6", "11"]];
  for (const [name, row, i = 0] of cases) stopped(name, rowText(row, i), row);
  // N27 and row 4's last lines: saved in results\ before the stop.
  assert.match(results()["4: FAILED"].files["npt-results-raw/results/rs-steps.log"], /FAILED at line 40/);
  assert.match(results()["6: user data differs"].files["npt-results-raw/results/rs-userdata.txt"], /^--- user data, exit 0\n[\s\S]*extra: line\n--- head, exit 0\n/);
  assert.match(results()["7: a key differs"].files["npt-results-raw/results/rs-peers.txt"], /permitrootlogin yes/);
  assert.match(results()["9: a sudo line more"].files["npt-results-raw/results/lg-checks.txt"], /\/usr\/bin\/bash/);
  // The walks that pass a row after a wait.
  assert.deepEqual(results()["2: a key after two tries"].done.slice(0, 4), ["0", "1", "1a", "2"]);
  assert.deepEqual(results()["2: a key after two tries"].waits.slice(0, 2), [30, 30]);
  assert.deepEqual(results()["4: done after two polls"].waits.slice(0, 2), [300, 300]);
  assert.ok(results()["4: done after two polls"].done.includes("4"));
});

test("rows 10, 12 and 13 as reads.decide gives them: every stop, the waits, and the sends, once each", () => {
  stopped("10: 10r none", textOf("x10"), "10");
  stopped("10: 10r more", textOf("x10"), "10");
  const u = stopped("10: 10r unread", textOf("x10"), "10");
  assert.equal(u.waits.reduce((a, b) => a + b, 0), 300, "10r retried every 30 s for 5 minutes");
  stopped("12: C5", rowText("12", 0), "12");
  stopped("12: DIFFERS", rowText("12", 1), "12");
  stopped("12: alone 0", rowText("12", 2), "12");
  stopped("12: other (no c5.txt, no STOP)", rowText("12", 3), "12");
  const busy = stopped("12: another block runs", textOf("x12-busy"), "12");
  assert.equal(busy.waits.reduce((a, b) => a + b, 0), 300, "any-block live: at most 5 minutes");
  assert.ok(results()["12: another block ends"].done.includes("12"), "the other block ends inside the 5 minutes: bring-up starts");
  const lim = stopped("12: live past 10 min", textOf("x12-limit"), "12");
  assert.equal(lim.waits.reduce((a, b) => a + b, 0), 600, "polled every 30 s for 10 minutes from this start's send");
  stopped("12: cut before any send", textOf("x12-cut"), "12");
  stopped("12: cut after this start's send", textOf("x12-other"), "12");
  stopped("12: none after this start's send", textOf("x12-cnr"), "12");
  stopped("12: unread", textOf("x12-cnr"), "12");
  stopped("12: unread after the send", textOf("x12-cnr"), "12");
  for (const n of ["12: ended before any send (A)", "12: live before any send (A)"]) {
    assert.ok(results()[n].done.includes("12"), `${n}: passes`);
    assert.equal(results()[n].calls.filter((c) => c.endsWith(cmd("run 12 #2"))).length, 0, `${n}: never sends bring-up`);
  }
  stopped("13: no btime", rowText("13"), "13");
  stopped("13: none after the send", textOf("x13"), "13");
  stopped("13: another boot after the send", textOf("x13"), "13");
  stopped("13: unread", textOf("x13"), "13");
  stopped("13: cut after the send", textOf("x13"), "13");
  stopped("13: unread after the send", textOf("x13"), "13");
  for (const n of ["13: cut, sent once", "13: ended, its own boot (A)", "13: ended, another boot (A)"]) assert.ok(results()[n].done.includes("13"), `${n}: passes`);
  assert.equal(results()["13: ended, its own boot (A)"].calls.filter((c) => c.includes(" lg-boot ")).length, 0, "its own boot already recorded: not sent");
  assert.equal(results()["13: ended, another boot (A)"].calls.filter((c) => c.includes(" lg-boot ")).length, 1, "another boot: sent once");
});

test("resume (a second start): rows 0 to 11 run again, row 5 reads the first confirmation from the journal, and rows 12 and 13 act in context C as reads.decide gives it", () => {
  for (const n of ["resume: 12 sent before, live then ended", "resume: 12 sent before, ended", "resume: 13 sent before, none", "resume: 13 sent before, ended", "resume: 13 sent before, ended with another boot", "resume: 13 sent before, cut"]) {
    const r = results()[n];
    assert.ok(r.done.includes("13"), `${n}: passes rows 0 to 13 (${r.printed.at(-1)})`);
    assert.ok(r.done.includes("5"), `${n}: row 5 passes although this start confirmed at 10:30 (the earlier start's 09:21 confirmation)`);
    assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 12 #2"))).length, 0, `${n}: bring-up is never sent again`);
  }
  // Each resume's first read is read in context C (the earlier start's send), never as A.
  for (const [n, k] of [["resume: 12 sent before, none", "12r|row 12|none|C|any"], ["resume: 12 sent before, live then ended", "12r|row 12|live|C|any"],
    ["resume: 12 sent before, ended", "12r|row 12|ended|C|any"], ["resume: 12 sent before, cut", "12r|row 12|cut|C|any"], ["resume: 12 sent before, unread", "12r|row 12|could-not-read|C|any"],
    ["resume: 13 sent before, none", "13r|row 13|none|C|any"], ["resume: 13 sent before, ended", "13r|row 13|ended|C|any"],
    ["resume: 13 sent before, ended with another boot", "13r|row 13|ended|C|any"], ["resume: 13 sent before, cut", "13r|row 13|cut|C|any"], ["resume: 13 sent before, unread", "13r|row 13|could-not-read|C|any"]]) {
    assert.ok(results()[n].reached.includes(k), `${n}: ${k}`);
  }
  stopped("resume: 12 sent before, none", textOf("x12-cnr"), "12");
  stopped("resume: 12 sent before, live past its 10 min", textOf("x12-limit"), "12");
  stopped("resume: 12 sent before, cut", textOf("x12-cut"), "12");
  stopped("resume: 12 sent before, unread", textOf("x12-cnr"), "12");
  stopped("resume: 13 sent before, unread", textOf("x13"), "13");
  assert.equal(results()["resume: 12 sent before, live past its 10 min"].waits.reduce((a, b) => a + b, 0), 300, "C's 10 minutes count from the journal's send time (10:25), not from this start's first read (10:30)");
});

test("R30: another pair's journal (another RS key's file) is never read: an old one and a same-day one within the hour (D4) both pass on time in context A, their files untouched; a same pair's restart reads its own file (C)", () => {
  for (const [n, lines] of [["old journal: on time", oldJournal], ["D4: a second pair within the hour", d4Journal]]) {
    const r = results()[n];
    assert.deepEqual(r.done, ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"], n);
    assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 12 #2"))).length, 1, `${n}: bring-up sent today (context A, not C)`);
    assert.ok(r.reached.includes("12r|row 12|none|A|none"), `${n}: 12r read in A`);
    assert.ok(r.reached.includes("13r|row 13|none|A|any"), `${n}: 13r read in A`);
    assert.equal(r.files[jfile(OTHERKEY)], `${lines.join("\n")}\n`, `${n}: the other pair's file is untouched`);
    assert.deepEqual(journalOf(r).map((f) => f[1]).filter((x, i, a) => a.indexOf(x) === i).length, 1, `${n}: this pair's file holds this start's lines only`);
  }
  stopped("old journal: confirmed late today", rowText("5"), "5");
  const c = results()["resume: 12 sent before, live then ended"];
  assert.equal(journalOf(c).slice(0, 5).map((f) => f[1]).join(" "), Array(5).fill(EARLIER).join(" "), "the same pair's restart appends to its own file");
  assert.equal(journalOf(c).filter((f) => f[3] === "run 3 #2").length, 1, "R25: a later start does not write T0 again");
});

test("R24 and R25: T0 from RS's btime; a later start whose T0 moved by more than 60 s stops with x3-reboot, within 60 s every bound counts from the first T0", () => {
  const r = stopped("3: RS restarted (T0 61 s later)", RUN.script_texts["x3-reboot"].text, "3");
  assert.ok(!r.calls.some((c) => c.endsWith(cmd("run 4 #1"))), "nothing more is read from RS");
  stopped("3: T0 61 s earlier", RUN.script_texts["x3-reboot"].text, "3");
  for (const n of ["3: T0 1 s later", "3: T0 60 s later"]) {
    const x = results()[n];
    assert.ok(x.done.includes("13"), `${n}: passes (${x.printed.at(-1)})`);
    assert.ok(x.printed.includes("RS's delete-by estimate, from its boot: 13:15. Your README's time for RS stands: by S + 3 h 55 min at the latest."), `${n}: D from the first T0`);
    assert.equal(journalOf(x).filter((f) => f[3] === "run 3 #2").length, 1, `${n}: the first T0 stays the journal's only one`);
  }
  // A first start writes its T0 once, after row 3's two reads.
  const o = results()["on time"];
  const at = o.calls.indexOf(`journal: done run 3 #2 T0 ${T0S}`);
  assert.ok(at > o.calls.findIndex((c) => c.endsWith(cmd("run 3 #2"))), "T0 journalled after btime is read");
  assert.equal(cmd("run 3 #2"), "grep btime /proc/stat", "R24's command");
});

test("R27 and R28: row 7 passes on the ruling's real sshd -T and nft output (tabs, blank lines, nft's member order), on sshd's lines in any order or case, and on a set's members reordered; it stops on any other sshd line, a missing or doubled one, a rule in another chain, a lost or changed element", () => {
  for (const n of ["on time", "7: sshd -T sorted, upper case and double spaces", "7: icmpv6 members reordered"]) assert.ok(results()[n].done.includes("7"), `${n}: row 7 passes`);
  // The fixture is what the ruling recorded: 15 lines in npt-ctl's grep order, and nft's tab-indented rendering.
  assert.equal(SSHD_T.length, 15);
  assert.deepEqual([...SSHD_T].sort(), [...SSHD.map((l) => l.toLowerCase().replace(/\s+/g, " ")), `permitopen ${LG}:22`].sort(), "the dump equals rs.yaml's block plus PermitOpen, as R27 reads it");
  assert.ok(NFT.some((l) => l.startsWith("\t\t")) && NFT.includes(""), "tabs and blank lines, as nft prints them");
  assert.ok(NFT.some((l) => l.includes("icmpv6 type { packet-too-big,")), "nft's own member order");
  // Format-RulesetLine on nft's real output gives R29's 42 lines (the check the ruling ran, here on the .ps1's code).
  const got = runPwsh(String.raw`Out-Result @(foreach ($l in @($In.lines)) { $x = Format-RulesetLine -Line $l; if ($x.Length -gt 0) { $x } })`, { lines: NFT });
  assert.deepEqual(got, RUN.ruleset.map((l) => l.split("<LG>").join(LG)));
  const saved = results()["7: a rule moved from input to output"].files["npt-results-raw/results/rs-peers.txt"];
  assert.match(saved, /^--- the peers call, exit 0\npeers: metrics_src/);
  assert.ok(saved.includes("\t\ttcp dport 22 accept\n\t}\n}"), "the whole output saved first (N27)");
});

test("row 10 #2's stdin (ruled Low, no fix): the pinned npt-ctl's loadkey still deletes CRs from the key line it reads", () => {
  const ctl = readFileSync(join(SPIKE, "ops", "sbin", "npt-ctl"), "utf8").split("\n");
  assert.equal(ctl[190], "  key=$(head -c 512 | head -n 1 | tr -d '\\r')", "npt-ctl:191 at d17acc97");
  assert.equal(ctl.filter((l) => l.includes("head -c 512")).length, 1, "loadkey's one stdin read");
});

test("the journal across every walk: no line holds an address, a key or LG's boot; a detail is empty but R26's fingerprint, R25's T0, a send's exit status and a stop's fixed word", () => {
  let seen = 0;
  for (const [n, r] of Object.entries(results())) {
    for (const [f, t] of Object.entries(r.files)) {
      // Files this start did not write to, and the walk's own cut journal (unreadable by design), are not this start's.
      if (!f.startsWith("npt-run-journal") || givenText(r.walk, f) === t || typeof r.walk.journals[f] === "string") continue;
      seen++;
      assert.doesNotMatch(t, /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/, `${n}: no address in ${f}`);
      for (const v of [S, PUBLINE.split(" ")[1], LGKEY.split(" ")[1], RSKEY.split(" ")[1]]) assert.ok(!t.includes(v), `${n}: ${f} never holds ${v.slice(0, 16)}`);
      for (const [, , kind, key, detail] of t.replace(/\n$/, "").split("\n").map((l) => l.split("\t"))) {
        if (kind === "done" && key === "run 2 #1") assert.match(detail, /^host key confirmed SHA256:[A-Za-z0-9+/]{43}$/, n);
        else if (kind === "done" && key === "run 3 #2") assert.match(detail, /^T0 \d{10}$/, n);
        else if (kind === "stop") assert.ok(["row stop", "x-unexpected"].includes(detail), `${n}: ${detail}`);
        else if (kind === "done") assert.match(detail, /^exit \d+$/, `${n}: ${key}'s exit status only`);
        else assert.equal(detail, "", `${n}: ${kind} ${key} keys only`);
      }
    }
  }
  assert.ok(seen > 50, `journals checked: ${seen}`);
});

test("a clock that jumps (a sleeping laptop): the bound is read again after each wait, at rows 2, 4, 9 and 12", () => {
  for (const [n, t, row] of [["jump at row 2", rowText("2"), "2"], ["jump at row 4", rowText("4"), "4"], ["jump at row 9", rowText("9", 0), "9"], ["jump at row 12", textOf("x12-limit"), "12"]]) {
    const r = stopped(n, t, row);
    assert.equal(r.waits.length, 1, `${n}: one wait, the jump past the bound, then the stop (no wait is planned from a stale clock)`);
  }
});

test("x-unexpected: the journal's last line first, no machine contacted after the error, the ruled text and the last step on screen, the error's first line on the console only and in no file; an unwritable or cut journal still prints", () => {
  const r = results()["x: the peers call breaks"];
  assert.equal(r.code, 2);
  assert.deepEqual(r.printed.slice(-2), [X_UNEXPECTED, "Last step: 7"]);
  assert.deepEqual(r.console, ["the fake connection broke: an error no row handles"]);
  const last = journalOf(r).at(-1);
  assert.deepEqual(last.slice(2), ["stop", "run 7", "x-unexpected"]);
  const at = r.calls.findIndex((c) => c.startsWith("ssh: ") && c.endsWith(cmd("run 7 #1")));
  const after = r.calls.slice(at + 1);
  assert.deepEqual(after.filter((c) => !c.startsWith("screen: ") && !c.startsWith("journal: ")), [], "no call after the error, only the journal and the screen");
  assert.deepEqual(after, ["journal: stop run 7 x-unexpected", `screen: ${X_UNEXPECTED}`, "screen: Last step: 7"], "the journal's last line first, then the screen");
  for (const [f, t] of Object.entries(r.files)) assert.ok(!t.includes("the fake connection broke"), `the error's line is in no file: ${f}`);
  // R30: the pair's journal is first read and written at row 2, once RS's key is confirmed.
  const w = results()["x: the journal cannot be written"];
  assert.equal(w.code, 2);
  assert.deepEqual(w.printed.slice(-2), [X_UNEXPECTED, "Last step: 2"]);
  assert.ok(!w.calls.some((c) => c.startsWith("ssh: ")), "no machine contacted over ssh: the journal fails before row 3");
  const c = results()["x: the journal is cut"];
  assert.equal(c.code, 2);
  assert.deepEqual(c.printed.slice(-2), [X_UNEXPECTED, "Last step: 2"]);
  assert.match(c.console[0], /The journal cannot be read: its last line is cut\./);
  assert.ok(!c.calls.some((x) => x.startsWith("ssh: ")), "no machine contacted over ssh after an unreadable journal");
  // No walk ends on a missing fixture: every walk's end is its own.
  for (const [n, x] of Object.entries(results())) assert.ok(!x.console.some((l) => l.startsWith("the walk has no reply")), `${n}: ${x.console.join(" ")}`);
});

test("computed from the data: every printed stop text of rows 0 to 13, 10r, 12r and 13r is printed by some walk; every applying decide entry of 10r, 12r and 13r is reached (10r's C entries aside: no start meets them); every kept row of rows 0 to 13 runs in a walk that passes it", () => {
  const all = Object.values(results());
  const printed = all.flatMap((r) => r.printed);
  const texts = [];
  for (const id of ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "10r", "12r", "13r"]) {
    for (const t of DATA.rows[`run ${id}`].stop_texts.filter((x) => x.role === "printed")) texts.push([id, t.full]);
  }
  for (const [id, t] of texts) {
    const parts = t.split(/<[^<>]+>/).map((p) => p.trim()).filter(Boolean);
    assert.ok(printed.some((l) => parts.every((p) => l.includes(p))), `row ${id}'s text is printed by a walk: ${t}`);
  }
  // The script's own texts (x-unexpected, R25's x3-reboot).
  for (const [k, v] of Object.entries(RUN.script_texts)) assert.ok(printed.includes(v.text), `${k} is printed by a walk`);
  const reached = new Set(all.flatMap((r) => r.reached));
  const key = (e) => `${e.read}|${e.step}|${e.answer}|${e.context}|${e.any_block}`;
  const applying = DECIDE.filter((e) => ["10r", "12r", "13r"].includes(e.read) && e.applies);
  const never = applying.filter((e) => e.read === "10r" && e.context === "C").map(key);
  assert.deepEqual(never.sort(), ["10r|row 10|could-not-read|C|any", "10r|row 10|more|C|any", "10r|row 10|none|C|any", "10r|row 10|once|C|any"].sort());
  const missed = applying.map(key).filter((k) => !never.includes(k) && !reached.has(k));
  assert.deepEqual(missed, [], "every applying entry reached");
  for (const k of never) assert.ok(!reached.has(k), `${k}: unreachable, and not reached`);
  // Kept rows: those rows.json marks kept or partial, among rows 0 to 13's U1.1 row ids, each run by a walk that passes its row.
  const kinds = Object.fromEntries(ROWS.rows.map((r) => [r.id, r.kind]));
  const want = new Set();
  const ran = new Set();
  for (const id of ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"]) {
    for (const x of DATA.rows[`run ${id}`].rows) if (["kept", "partial"].includes(kinds[x])) want.add(x);
    if (all.some((r) => r.done.includes(id))) for (const x of DATA.rows[`run ${id}`].rows) if (["kept", "partial"].includes(kinds[x])) ran.add(x);
  }
  assert.deepEqual([...ran].sort(), [...want].sort());
  assert.ok(want.size >= 14, `kept rows of 0 to 13: ${[...want].join(", ")}`);
});

test("one clock: only Get-RunClock reads the time (by AST), and the rows' deadlines come from it", () => {
  const got = runPwsh(String.raw`$reads = @($Ast.FindAll({ param($n) ($n -is [System.Management.Automation.Language.MemberExpressionAst] -and $n.Static -and @('Now', 'UtcNow', 'Today') -contains [string]$n.Member.Value) -or ($n -is [System.Management.Automation.Language.CommandAst] -and @('Get-Date', 'Microsoft.PowerShell.Utility\Get-Date') -contains [string]$n.GetCommandName()) }, $true))
$where = @(foreach ($n in $reads) { $p = $n.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($null -eq $p) { '(top level)' } else { $p.Name } })
Out-Result @{ where = $where; texts = @($reads | ForEach-Object { $_.Extent.Text }) }`);
  assert.deepEqual(got.where, ["Get-RunClock"], got.texts.join(", "));
});
