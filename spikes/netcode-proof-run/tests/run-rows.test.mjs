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
// `done run 2 #1` line holding the fingerprint (R26); row 7 compares sshd -T and the ruleset (R27, R28). U4b1's rows 14
// to 19a: the walks run on to row 20 (U4b2's), through every stop, every applying decide entry of 14r, 16r, 18r and
// 19r in A, B and C, the fit gates' misses (each ending at its path's named stub), the boundary walk and the laptop's
// slow clock. 14r's, 16r's, 18r's and 19r's outputs and 14s's are U2's recorded states (some edited by one line, named
// where they are); chain-status and ping.exe's outputs are hand-made in their programs' forms.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PS1, runPwsh } from "./pwsh.mjs";
import { check, SCRIPT_NAMES } from "../tools/check-results.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(HERE, "..");
const SPIKE = resolve(BASE, "..", "netcode-proof");
const DATA = JSON.parse(readFileSync(join(BASE, "data", "commands.json"), "utf8"));
const ROWS = JSON.parse(readFileSync(join(HERE, "rows.json"), "utf8"));
const FIXDIR = join(HERE, "fixtures", "marker-reads");
// 13r's recorded states hold the harness's boot (2026-12-10 09:45 UTC); U4b1's walks put in LG's boot of the walk's
// day (S below), so that E and the gates' E halves fall on that day.
const REC_S = "1796895900";
// 19r's recorded tarball line holds <sha256> (U2's tarball varies): the walks' own r1.tar.gz's is put in.
const fix = (f) => readFileSync(join(FIXDIR, f), "utf8").replace(/\n$/, "").split("\n").map((l) => l.split(REC_S).join(S))
  .map((l) => (l.startsWith("tarball.sha256: <sha256>") ? l.replace("<sha256>", sha(RAWF["r1.tar.gz"])) : l));
const DECIDE = DATA.reads.decide;
const RUN = DATA.run;

// ---- the walk's world ------------------------------------------------------------------------------------------------
const RS = "192.0.2.10";
const LG = "198.51.100.20";
const LGKEY = DATA.values["<hostline>"].sample.slice(LG.length + 1);
const RSKEY = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${"QrSt".repeat(10)}Qr1`;
const FP = `${"Zm9v".repeat(10)}YmE`;
const LAST4 = FP.slice(-4);
// R68 and R69 ("Ruling: U8's two reviews", Q3): he types the last two groups of four, 8 characters.
const LAST8 = FP.slice(-8);
// R24: T0 from RS's btime (09:20:00 UTC); LG's boot two minutes later (09:22:00 UTC), so D 13:15 and E 13:17.
const T0S = String(Date.UTC(2026, 11, 8, 9, 20, 0) / 1000);
const S = String(Number(T0S) + 120);
const S2 = String(Number(S) + 1);
const PUBLINE = DATA.values["<publine>"].sample;
const HOSTLINE = `${LG} ${LGKEY}`;
const yamlLines = (f) => readFileSync(join(SPIKE, "ops", "cloud-init", f), "utf8").replace(/\n$/, "").split("\n");
// R62 and R65 ("Ruling: U8's two reviews"): run 6 #1 and run 9 #5 print the user data as one base64 line
// (`| base64 -w 0`: no line break), so their replies are base64 of the frozen file's own bytes, its section sign
// (C2 A7) and its final newline included; `extra` adds bytes after them.
const yamlB64 = (f, extra = "") => Buffer.concat([readFileSync(join(SPIKE, "ops", "cloud-init", f)), Buffer.from(extra, "utf8")]).toString("base64");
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
// R81 ("Ruling: R1's first attempt, row 2's key read and PF15"): row 2's fetch call, keyed by its last two arguments
// (the replay's key, the ruling's JSON block), and a reply that writes one line into the fetch known_hosts.
const FETCH_KEY = "npt-fetch exit";
// R85 (set 4): the version RS and LG must print, and another (Ubuntu 26.04, the image Hetzner preselected on 12-11).
const UBUNTU = DATA.run.image.version;
const OTHER_UBUNTU = "26.04";
const fetched = (line, status = 255) => ({ status, lines: [], fetch: line });
const stamp = (iso) => iso.replace(/\.\d+Z$/, "Z");
const jline = (iso, who, kind, key, detail = "") => [stamp(iso), who, kind, key, detail].join("\t");
const EARLIER = "s20261208T092000Z-7";
// R30: the pair's journal, named by RS's key field.
// R47: the pair's run folder is .gate/npt-results-raw/<k>/, <k> the journal's.
const pairKey = (keyLine) => createHash("sha256").update(keyLine.split(" ")[1], "ascii").digest("hex").slice(0, 16);
const jfile = (keyLine) => `npt-run-journal-${pairKey(keyLine)}.txt`;
const JFILE = jfile(RSKEY);
const PAIR = pairKey(RSKEY);
const RUNF = `npt-results-raw/${PAIR}`;
const OTHERKEY = `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI${"WxYz".repeat(10)}Wx2`;
const CONFIRMED = `host key confirmed SHA256:${FP}`;
// Row 7: the ruling's real outputs, LG's address put in.
const real = (f) => readFileSync(join(HERE, "fixtures", "row7", f), "utf8").replace(/\n$/, "").split("\n").map((l) => l.split("203.0.113.7").join(LG));
const SSHD_T = real("sshd-T.out");
const NFT = real("nft-ruleset.out");
const peersOut = (sshd = SSHD_T, nft = NFT) => [`peers: metrics_src {${LG}}; PermitOpen ${LG}:22; sshd -t ok; reloaded`, "--- sshd -T (the plan's keys)", ...sshd, "--- nft list ruleset", ...nft];
// Rows 14 to 19 (U4b1). 14r is one command for rows 14, 15, 15b and 19a, so its queue runs through them in order: on
// time, row 15's read finds the trial moved, 15b's finds the tarball too, and 19a's the counted -a2 set (U2's
// recorded states, the tarball's line edited in where 15b made it).
const asReply = (x) => (typeof x === "string" ? ok(fix(x)) : Array.isArray(x) ? ok(x) : x);
const MOVED = fix("14r/moved.out");
const MOVED_TGZ = edit0(MOVED, "trial.tar.gz absent", "trial.tar.gz present");
const AT_19A = edit0(fix("14r/moved-at-19a.out"), "trial.tar.gz absent", "trial.tar.gz present");
function edit0(lines, from, to) { return lines.map((l) => (l === from ? to : l)); }
const trialReads = (row14, { row15 = [MOVED], row15b = [MOVED_TGZ], row19a = [AT_19A] } = {}) => [...row14, ...row15, ...row15b, ...row19a].map(asReply);
// Rows 20 to 24 (U4b2): RS's files, hand-made text in their forms (none is recorded in the repository), with their
// SHA-256s computed here; RS's lines are sha256sum's own (two spaces, the path relative to OUT/r1 or OUT).
const sha = (t) => createHash("sha256").update(t).digest("hex");
const RAWF = { "r1.tar.gz": "the counted run's tarball (a stand-in)\n", "trial.tar.gz": "the trial's tarball (a stand-in)\n", "bringup.tar.gz": "bring-up's tarball (a stand-in)\n" };
const PRESENCE = ["P0", "P1", "P2", "P3", "P4", "B1"].map((b) => `${b}: present at both edges`).join("\n") + "\nreport P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0\n";
// Q5 (f) ("Ruling: U8's two reviews"): RS's real layout, the names the frozen r1.sh and npt-s14 write (each file's text
// hand-made in its form): collect/'s four (r1.sh:805, :808, :819, :846), the three selected files, and s14/'s eleven
// (npt-s14:60, :65, :72, :73; r1.sh:732). With the two tarballs and the two TRIAL files, an on-time row 21 makes 22
// copies (R73: one scp per file).
const s14Set = (dir, summary) => ({
  [`${dir}/kernel.txt`]: "uname_r 6.8.0-49-generic\nmessages 28500\nruns 3\ntcp_congestion_control cubic\nqdisc netem 8001: root refcnt 2 limit 1000 delay 50ms loss 2%\nqdisc netem 8002: root refcnt 2 limit 1000 delay 50ms\n",
  ...Object.fromEntries([1, 2, 3].flatMap((run) => [
    [`${dir}/server-run${run}.json`, `{"run":${run},"side":"server","delivered":28500,"messages":28500}\n`],
    [`${dir}/bursts-run${run}.json`, `{"run":${run},"bursts":34,"len_ms":1000}\n`],
    [`${dir}/client-run${run}.json`, `{"run":${run},"side":"client","cc_client":"cubic","rtt_us":100500}\n`],
  ])),
  [`${dir}/summary.txt`]: summary,
});
const RSF = {
  "collect/judge.txt": "judge: R1, 41 marks read, 0 FAIL\n",
  "collect/verdicts.json": '{"marks":41,"fail":0}\n',
  "collect/lg-cpu.txt": "LG CPU, permille of the machine (a stand-in)\nheaders/load-01.jsonl: all 48 giving: 600 s (sec 1 to 600), peak 412, mean 380; every second: 640 s (600 measured), peak 412, mean 371\n",
  "collect/tarball.sha256": `${sha(RAWF["r1.tar.gz"])}  /var/lib/npt/results/r1.tar.gz\n`,
  "probe/presence.txt": PRESENCE,
  "ds-selftest/ws_split.txt": "ws_split: 48 rooms, 0 split\n",
  "bringup/facts.txt": "facts: kernel 6.8, 4 vCPUs, alone 1\n",
  ...s14Set("s14", "run1: delivered 28500 of 28500; 0 steady episodes: judged\nrun2: delivered 28500 of 28500; 0 steady episodes: judged\nrun3: delivered 28500 of 28500; 0 steady episodes: judged\n"),
};
// The real layout's other end (Q5 (f): 53 copies): npt-judge's whole-tree read failed, so collect judged each block
// folder apart (r1.sh:809-815: split.txt, and verdicts-<b>.json and judge-<b>.txt for each of the nine folders a run
// makes under OUT/r1: the eight blocks' `out` folders and chain's, r1.sh:457-755 and :852), and S14 read INVALID, so
// INVALID-s14.txt and rerun/'s eleven (r1.sh:740-744).
const SPLIT_BLOCKS = ["bites", "bringup", "calibrate", "chain", "ds-selftest", "headers", "probe", "s14", "starts"];
const INVALID_SUMMARY = "run1: delivered 28500 of 28500; 2 steady episodes; INVALID: a stand-in\n";
const RSF_SPLIT = {
  ...RSF,
  "collect/split.txt": "the whole-tree read failed; each block judged apart. npt-judge: a stand-in\n",
  ...Object.fromEntries(SPLIT_BLOCKS.flatMap((b) => [[`collect/verdicts-${b}.json`, `{"block":"${b}","fail":0}\n`], [`collect/judge-${b}.txt`, `judge: ${b}, 0 FAIL\n`]])),
  "s14/summary.txt": INVALID_SUMMARY,
  "s14/INVALID-s14.txt": INVALID_SUMMARY,
  ...s14Set("s14/rerun", "run1: delivered 28500 of 28500; 0 steady episodes: judged\n"),
};
const TRIALF = { "trial/presence.txt": PRESENCE.replace("rise 0,", "rise 0 ,").replace("rise 0 ,", "rise 0,") + "P1 non_integer_fields 0\n", "trial/exit.txt": "probe exit: nonzero 0\n", "r1/probe/exit.txt": "probe exit: nonzero 0\n" };
const sumLine = (path, text) => `${sha(text)}  ${path}`;
const ROW20 = [...Object.entries(RSF).map(([f, t]) => sumLine(f, t))];
const SUMS15B = [sumLine("trial.tar.gz", RAWF["trial.tar.gz"]), sumLine("trial/presence.txt", TRIALF["trial/presence.txt"]), sumLine("trial/exit.txt", TRIALF["trial/exit.txt"])];
// 14s after a stop at row 14 (the trial not moved): its tarball line, and the trial's files where they are, r1/probe/.
const SUMS14S = [sumLine("trial.tar.gz", RAWF["trial.tar.gz"]), sumLine("r1/probe/presence.txt", RSF["probe/presence.txt"]), sumLine("r1/probe/exit.txt", TRIALF["r1/probe/exit.txt"])];
/** U2's recorded trial files (the 1-trial fixture), whose SHA-256s the recorded 14s output holds. */
const U2_TRIAL = (f) => readFileSync(join(HERE, "fixtures", "trial-sequence", "1-trial", "files", "var", "lib", "npt", "results", "r1", "probe", f), "utf8");
const OUTP = "/var/lib/npt/results";
// R73: one scp per row 20 line, its source npt-rs:/var/lib/npt/results/r1/<name> (run.copies' remote form).
const rsScp = (f) => `scp npt-rs:${OUTP}/r1/${f}`;
const scpReplies = () => ({
  [`scp npt-rs:${OUTP}/r1.tar.gz`]: [ok([], { file: RAWF["r1.tar.gz"] })],
  [`scp npt-rs:${OUTP}/trial.tar.gz`]: [ok([], { file: RAWF["trial.tar.gz"] })],
  [`scp npt-rs:${OUTP}/bringup.tar.gz`]: [ok([], { file: RAWF["bringup.tar.gz"] })],
  ...Object.fromEntries(Object.entries(RSF).map(([f, t]) => [rsScp(f), [ok([], { file: t })]])),
  ...Object.fromEntries(Object.entries(TRIALF).map(([f, t]) => [`scp npt-rs:${OUTP}/${f}`, [ok([], { file: t })]])),
});
const CHAIN_STARTED = (name) => `chain ${name} started on RS (pid 4242); it holds its rooms itself; read it with \`r1.sh chain-status\``;
// chain-status as r1.sh prints it (r1.sh:928-935): `printf '%-12s %s\n'` per block, then `ls` of the .ended files.
const CHAIN_BLOCKS = ["headers", "probe", "calibrate", "starts", "ds-selftest", "s14", "bites"];
const chainStatus = (st, ended = []) => ok([...CHAIN_BLOCKS.map((b) => `${b.padEnd(12)} ${st[b] ?? "pending"}`), ...ended.map((n) => `/var/lib/npt/results/r1/chain/${n}.ended`)]);
const LG_BUSY = { headers: "done", probe: "done", calibrate: "running" };
const LG_FREE = { headers: "done", probe: "done", calibrate: "done", starts: "done", "ds-selftest": "done", s14: "running" };
const SERVER_DONE = { headers: "done", probe: "done", calibrate: "done", starts: "done", "ds-selftest": "done", s14: "done" };
// Windows' ping.exe, as it prints its summary (hand-made in its form; no real output is recorded in the repository).
const PING = ["", `Pinging ${LG} with 32 bytes of data:`, `Reply from ${LG}: bytes=32 time=21ms TTL=52`, "", `Ping statistics for ${LG}:`,
  "    Packets: Sent = 100, Received = 100, Lost = 0 (0% loss),", "Approximate round trip times in milli-seconds:", "    Minimum = 20ms, Maximum = 25ms, Average = 21ms"];

/** The on-time walk: every reply rows 0 to 13 need, each a queue whose last reply repeats. */
function base() {
  const r = {
    whoami: [ok(["GROUP INFORMATION", "Mandatory Label\\Medium Mandatory Level Label S-1-16-8192"])],
    curl: [ok([JSON.stringify({ Status: 0, Answer: [{ name: "rs.nt.shamblefrontlines.com.", type: 1, TTL: 300, data: RS }] })])],
    // R81: row 2's fetch (`ssh.exe -F <fetch-config> npt-fetch exit`) ends in 255 and writes RS's key line into the
    // fetch known_hosts (the reply's `fetch`, written from nothing by the stand-in).
    [FETCH_KEY]: [fetched(`${RS} ${RSKEY}`)],
    "ssh-keygen": [ok([`256 SHA256:${FP} ${RS} (ED25519)`])],
    [on("npt-rs", "run 3 #1")]: [ok(["rs"])],
    [on("npt-rs", "run 3 #2")]: [ok([`btime ${T0S}`], { rsClock: true })],
    [on("npt-rs", "run 4 #1")]: [ok(["2026-12-08T09:21:00Z first step", "2026-12-08T09:30:00Z build done"])],
    [on("npt-rs", "run 6 #1")]: [ok([yamlB64("rs.yaml")])],
    [on("npt-rs", "run 6 #2")]: [ok([`clone ${commitOf("rs.yaml")}`, `build ${commitOf("rs.yaml")}`])],
    [on("npt-rs", "run 7 #1")]: [ok(peersOut())],
    [on("npt-lg", "run 8 #1")]: [ok([], { append: `npt-lg ${LGKEY}` })],
    [on("npt-lg", "run 9 #1")]: [ok(["2026-12-08T09:22:00Z first step", "2026-12-08T09:31:00Z build done"])],
    [on("npt-lg", "run 9 #2")]: [ok(["lg"])],
    [on("npt-lg", "run 9 #3")]: [ok(["npt"])],
    [on("npt-lg", "run 9 #4")]: [ok(["Matching Defaults entries for npt on npt-lg:", "    env_reset, !setenv", "", "User npt may run the following commands on npt-lg:", `    (root) NOPASSWD: ${SUDOERS.join(", ")}`])],
    [on("npt-lg", "run 9 #5")]: [ok([yamlB64("lg.yaml")])],
    [on("npt-lg", "run 9 #6")]: [ok([`clone ${commitOf("lg.yaml")}`, `build ${commitOf("lg.yaml")}`])],
    [on("npt-rs", "run 10 #1")]: [ok([PUBLINE])],
    [on("npt-lg", "run 10 #2")]: [ok([`256 SHA256:${FP.split("").reverse().join("")} npt-rs-to-lg (ED25519)`])],
    [on("npt-rs", "run 10 #3")]: [ok()],
    [on("npt-rs", "run 10r #1")]: [ok(fix("10r/once.out"))],
    // R88 (R1-FIX2): row 11 records the code and goes on; 301 is what raw.githubusercontent.com is likely to answer.
    [on("npt-lg", "run 11 #1")]: [ok(["301"])],
    [on("npt-rs", "run 12r #1")]: [ok(fix("12r/none.out")), ok(fix("12r/live.out")), ok(fix("12r/ended.out"))],
    [on("npt-rs", "run 12 #2")]: [ok()],
    [on("npt-lg", "run 13 #1")]: [ok([`btime ${S}`])],
    [on("npt-rs", "run 13r #1")]: [ok(fix("13r/none.out")), ok(fix("13r/ended.out"))],
    [on("npt-rs", "run 13 #2")]: [ok()],
    // Rows 14 to 19 (U4b1), on time: the trial live for a minute; the server chain live for two, its LG blocks done
    // at the third chain-status; the bites and collect live for a minute each.
    [on("npt-rs", "run 14r #1")]: trialReads(["14r/none.out", "14r/live.out", "14r/live.out", "14r/ended.out"]),
    [on("npt-rs", "run 14 #2")]: [ok()],
    [on("npt-rs", "run 15 #1")]: [ok()],
    [on("npt-rs", "run 15b #1")]: [ok(SUMS15B)],
    [on("npt-rs", "run 14s #1")]: [{ status: 1, lines: SUMS14S }],
    [on("npt-rs", "run 16r #1")]: [ok(fix("16r/none.out")), ...Array(4).fill(ok(fix("16r/live.out"))), ok(fix("16r/ended.out"))],
    [on("npt-rs", "run 16 #2")]: [ok([CHAIN_STARTED("server")])],
    [on("npt-rs", "run 16 #3")]: [chainStatus(LG_BUSY), chainStatus(LG_BUSY), chainStatus(LG_FREE), chainStatus(LG_FREE), chainStatus(SERVER_DONE, ["server"])],
    ping: [ok(PING)],
    [on("npt-rs", "run 18r #1")]: [ok(fix("18r/none.out")), ok(fix("18r/live.out")), ok(fix("18r/live.out")), ok(fix("18r/ended.out"))],
    [on("npt-rs", "run 18 #1")]: [ok([CHAIN_STARTED("bites")])],
    [on("npt-rs", "run 19r #1")]: [ok(fix("19r/none.out")), ok(fix("19r/live.out")), ok(fix("19r/live.out")), ok(fix("19r/ended.out"))],
    [on("npt-rs", "run 20 #1")]: [ok(ROW20)],
    [on("npt-rs", "run 20m #1")]: [{ status: 1, lines: [sumLine("bringup.tar.gz", RAWF["bringup.tar.gz"]), sumLine("r1/bringup/facts.txt", RSF["bringup/facts.txt"])] }],
    ...scpReplies(),
    [on("npt-rs", "run 19 #1")]: [ok()],
    [on("npt-rs", "run 19 #2")]: [ok()],
    // R85 (set 4): RS's and LG's Ubuntu version (run 3 #3, run 9 #7), each one line, 24.04 (last here, so the
    // replay's earlier keys keep their places).
    [on("npt-rs", "run 3 #3")]: [ok([UBUNTU])],
    [on("npt-lg", "run 9 #7")]: [ok([UBUNTU])],
  };
  return { start: "2026-12-08T09:25:00Z", typed: ["y", LAST8], replies: r, signatures: {}, firewall: [], awake: 1, vms: `# the two kept addresses\n${LG}\n${RS}\n`, journals: {}, env: {}, jumps: [] };
}
/** A walk: the base with its changes; replies given here replace the base's for their keys. */
const walk = (name, f = () => {}) => { const s = base(); f(s); return { name, ...s }; };
const reply = (s, key, list) => { s.replies[key] = list; };
const with12 = (s, ...states) => reply(s, on("npt-rs", "run 12r #1"), states.map((x) => (typeof x === "string" ? ok(fix(x)) : x)));
const with13 = (s, ...states) => reply(s, on("npt-rs", "run 13r #1"), states.map((x) => (typeof x === "string" ? ok(fix(x)) : x)));
const edit = (lines, from, to) => lines.map((l) => (l === from ? to : l));
/** LG booted again (its btime is not the one 13r's recorded state holds): btime and the lg-boot call it makes. */
const otherBoot = (s) => { reply(s, on("npt-lg", "run 13 #1"), [ok([`btime ${S2}`])]); reply(s, on("npt-rs", "run 13 #2", { "<s>": S2 }), [ok()]); };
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
  walk("2: no key in 15 minutes", (s) => reply(s, FETCH_KEY, [fail(1)])),
  // R90 (R1-FIX2): an empty answer at row 1a asks again; a wrong one at row 2 is typed three times before it stops.
  walk("2: the last two groups differ", (s) => { s.typed = ["", "y", "AAAAAAAA", "AAAAAAAA", "AAAAAAAA"]; }),
  walk("2: the fingerprint unread", (s) => reply(s, "ssh-keygen", [fail(1)])),
  walk("2: a key after two tries", (s) => reply(s, FETCH_KEY, [fail(1), fail(1), fetched(`${RS} ${RSKEY}`)])),
  walk("3: not RS", (s) => reply(s, on("npt-rs", "run 3 #1"), [ok(["lg"])])),
  // R91 (R1-FIX2): row 3's first call at 255 until its budget ends (x3-login), as "3: btime unread" and "3: RS's
  // version unread" now end for the other two calls.
  walk("3: no login", (s) => reply(s, on("npt-rs", "run 3 #1"), [fail(255)])),
  walk("3: no boot time", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok(["up since a while"])])),
  walk("3: btime not ten digits", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S.slice(1)}`], { rsClock: true })])),
  walk("3: RS's clock not ten digits", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S}`, "17967"])])),
  walk("3: no clock line (R24's one line)", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S}`])])),
  walk("3: a third line", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S}`, "x"], { rsClock: true })])),
  walk("3: two btime lines", (s) => reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${T0S}`, `btime ${T0S}`])])),
  walk("3: btime unread", (s) => reply(s, on("npt-rs", "run 3 #2"), [fail(255)])),
  // R85 (set 4): RS runs another Ubuntu (x3-image), RS's version unread (exit 255: x3-login since R91).
  walk("3: RS runs another Ubuntu", (s) => reply(s, on("npt-rs", "run 3 #3"), [ok([OTHER_UBUNTU])])),
  walk("3: RS's version unread", (s) => reply(s, on("npt-rs", "run 3 #3"), [fail(255)])),
  walk("4: FAILED", (s) => reply(s, on("npt-rs", "run 4 #1"), [ok(["2026-12-08T09:21:00Z FAILED at line 40"])])),
  walk("4: not done by T0 + 45", (s) => reply(s, on("npt-rs", "run 4 #1"), [ok(["2026-12-08T09:21:00Z first step"])])),
  walk("4: done after two polls", (s) => reply(s, on("npt-rs", "run 4 #1"), [ok(["a"]), ok(["a"]), ok(["2026-12-08T09:40:00Z build done"])])),
  walk("5: confirmed after T0 + 15", (s) => { s.start = "2026-12-08T09:36:00Z"; }),
  walk("6: user data differs", (s) => reply(s, on("npt-rs", "run 6 #1"), [ok([yamlB64("rs.yaml", "extra: line\n")])])),
  walk("6: head differs", (s) => reply(s, on("npt-rs", "run 6 #2"), [ok(["clone 0000000000000000000000000000000000000000", `build ${commitOf("rs.yaml")}`])])),
  // R63 and R64: a line that does not decode is a mismatch, saved as received under its heading; the read before R62
  // (the text itself, many lines) is one; an empty user data (exit 0, no line) decodes to nothing and differs.
  walk("6: user data not base64", (s) => reply(s, on("npt-rs", "run 6 #1"), [ok(["not base64!"])])),
  walk("6: user data as raw text (the read before R62)", (s) => reply(s, on("npt-rs", "run 6 #1"), [ok(yamlLines("rs.yaml"))])),
  walk("6: user data empty", (s) => reply(s, on("npt-rs", "run 6 #1"), [ok([])])),
  walk("6: user data unread (exit 1)", (s) => reply(s, on("npt-rs", "run 6 #1"), [fail(1)])),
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
  // R85 (set 4): LG runs another Ubuntu (row 9's second text, its block in lg-checks.txt).
  walk("9: LG runs another Ubuntu", (s) => reply(s, on("npt-lg", "run 9 #7"), [ok([OTHER_UBUNTU])])),
  walk("9: user data differs", (s) => reply(s, on("npt-lg", "run 9 #5"), [ok([yamlB64("rs.yaml")])])),
  // R63: base64 that decodes to bytes that are not UTF-8 (C3 28) does not decode.
  walk("9: user data not UTF-8", (s) => reply(s, on("npt-lg", "run 9 #5"), [ok([Buffer.from([0x6c, 0x67, 0xc3, 0x28, 0x0a]).toString("base64")])])),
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
  walk("13: ended, another boot (A)", (s) => { otherBoot(s); with13(s, "13r/ended.out", ok(edit(fix("13r/ended.out"), `lg-boot.txt: ${S}`, `lg-boot.txt: ${S2}`))); }),
];
// The resume states rows 0 to 13 meet: a second start of the same pair, whose journal (this RS key's file) holds an
// earlier start's confirmation, T0 and sends (C).
const earlierLines = (sends) => [jline("2026-12-08T09:21:00Z", EARLIER, "start", "run"), jline("2026-12-08T09:21:00Z", EARLIER, "done", "run 2 #1", CONFIRMED),
  jline("2026-12-08T09:21:05Z", EARLIER, "done", "run 3 #2", `T0=${T0S} F=0`), ...sends.map((k) => jline("2026-12-08T10:25:00Z", EARLIER, "sent", k)), jline("2026-12-08T10:26:00Z", EARLIER, "stop", "run 12", "x-unexpected")];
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
    jline("2026-12-08T09:21:05Z", EARLIER, "done", "run 3 #2", `T0=${T0S} F=0`), jline("2026-12-08T09:22:00Z", EARLIER, "stop", "run 4", "x-unexpected")];
  reply(s, on("npt-rs", "run 3 #2"), [ok([`btime ${Number(T0S) + moved}`], { rsClock: true })]);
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
  resumed("resume: 13 sent before, ended with another boot", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); otherBoot(s); with13(s, "13r/ended.out", ok(edit(fix("13r/ended.out"), `lg-boot.txt: ${S}`, `lg-boot.txt: ${S2}`))); }),
  resumed("resume: 13 sent before, cut", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); with13(s, "13r/cut.out", "13r/ended.out"); }),
  resumed("resume: 13 sent before, unread", ["run 12 #2", "run 13 #2"], (s) => { with12(s, "12r/ended.out"); with13(s, fail(255)); }),
);
// A journal an earlier machine pair left (another day, another RS key's file, R30): its lines are not this pair's.
const OLD = "s20261201T091000Z-3";
const oldJournal = [jline("2026-12-01T09:12:00Z", OLD, "start", "run"), jline("2026-12-01T09:12:00Z", OLD, "done", "run 2 #1", `host key confirmed SHA256:${"T2xk".repeat(10)}T2x`), jline("2026-12-01T09:12:05Z", OLD, "done", "run 3 #2", "T0=1796116200 F=0"), jline("2026-12-01T09:30:00Z", OLD, "sent", "run 12 #2"), jline("2026-12-01T09:31:00Z", OLD, "sent", "run 13 #2")];
// D4: a second pair the same day, within the hour of the first pair's T0 (the first pair's bring-up sent at 09:05).
const D4 = "s20261208T084000Z-5";
const d4Journal = [jline("2026-12-08T08:41:00Z", D4, "start", "run"), jline("2026-12-08T08:41:00Z", D4, "done", "run 2 #1", `host key confirmed SHA256:${"Rk9y".repeat(10)}Rk9`), jline("2026-12-08T08:41:05Z", D4, "done", "run 3 #2", "T0=1796719200 F=-4"),
  jline("2026-12-08T09:05:00Z", D4, "sent", "run 12 #2"), jline("2026-12-08T09:10:00Z", D4, "sent", "run 13 #2"), jline("2026-12-08T09:12:00Z", D4, "stop", "run 13", "row stop")];
WALKS.push(
  walk("old journal: on time", (s) => { s.journals[jfile(OTHERKEY)] = oldJournal; }),
  walk("old journal: confirmed late today", (s) => { s.journals[jfile(OTHERKEY)] = oldJournal; s.start = "2026-12-08T09:36:00Z"; }),
  walk("D4: a second pair within the hour", (s) => { s.journals[jfile(OTHERKEY)] = d4Journal; }),
);
// A clock that jumps (a sleeping laptop): every bound is an absolute deadline, read again after each wait.
WALKS.push(
  walk("jump at row 2", (s) => { reply(s, FETCH_KEY, [fail(1)]); s.jumps = [{ at: 1, minutes: 20 }]; }),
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

// ---- U4b1's walks: rows 14 to 19a, as reads.decide gives them ------------------------------------------------------
const n = (k, x) => Array(k).fill(x);
const with14 = (s, row14, more) => reply(s, on("npt-rs", "run 14r #1"), trialReads(row14, more));
const in14 = (s, row14) => with14(s, row14, { row15: [], row15b: [], row19a: [] });
const with16 = (s, ...states) => reply(s, on("npt-rs", "run 16r #1"), states.map(asReply));
const with18 = (s, ...states) => reply(s, on("npt-rs", "run 18r #1"), states.map(asReply));
const with19 = (s, ...states) => reply(s, on("npt-rs", "run 19r #1"), states.map(asReply));
const status16 = (s, ...states) => reply(s, on("npt-rs", "run 16 #3"), states);
const ENDED14 = fix("14r/ended.out");
const P1_LINE = "presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0";
const before = (lines, at, line) => lines.flatMap((l) => (l === at ? [line, l] : [l]));
const without = (lines, line) => lines.filter((l) => l !== line);
// A later start of the same pair: the earlier start's journal holds its confirmation, its T0 and the sends named
// (at 10:25), and this start begins at the given time (10:30 unless named). Rows 12 and 13 read ended (C).
const later = (name, sends, f, start = "2026-12-08T10:30:00Z") => walk(name, (s) => {
  s.start = start;
  s.journals[JFILE] = earlierLines(sends);
  with12(s, "12r/ended.out");
  with13(s, "13r/ended.out");
  f(s);
});
const UP_TO_13 = ["run 12 #2", "run 13 #2"];
const UP_TO_15B = [...UP_TO_13, "run 14 #2", "run 15 #1", "run 15b #1"];
const UP_TO_16 = [...UP_TO_15B, "run 16 #2"];
const UP_TO_18 = [...UP_TO_16, "run 18 #1"];
const UP_TO_19 = [...UP_TO_18, "run 19 #1"];
// After an earlier start sent 15b: 14r at row 14 reads moved, at 15b (C) moved, then (B, after the re-send) the tarball.
const resumedTrial = (s, more = {}) => with14(s, [MOVED], { row15: [], row15b: [MOVED, MOVED_TGZ], ...more });
// LG booted 70 minutes before RS (08:10 UTC): E 12:05, so E's halves of the gates bind first (14a: E - 1:25 10:40;
// 16a: E - 1:00 11:05).
const EARLY_S = String(Number(T0S) - 70 * 60);
const earlyLg = (s) => { reply(s, on("npt-lg", "run 13 #1"), [ok([`btime ${EARLY_S}`])]); with13(s, ok(edit(fix("13r/ended.out"), `lg-boot.txt: ${S}`, `lg-boot.txt: ${EARLY_S}`))); };
WALKS.push(
  // row 14 (14r at row 14) and its C5 checks
  walk("14: another block runs", (s) => in14(s, ["14r/none-any-block-live.out"])),
  walk("14: another block ends", (s) => with14(s, ["14r/none-any-block-live.out", "14r/none-any-block-live.out", "14r/none.out", "14r/live.out", "14r/ended.out"])),
  walk("14: none after the send", (s) => in14(s, ["14r/none.out", "14r/none.out"])),
  walk("14: live past 25 min", (s) => in14(s, ["14r/none.out", "14r/live.out"])),
  walk("14: unread", (s) => in14(s, [fail(255)])),
  walk("14: unread after the send", (s) => in14(s, ["14r/none.out", fail(255)])),
  walk("14: cut after the send", (s) => in14(s, ["14r/none.out", "14r/cut-after-send.out"])),
  walk("14: P1 trip", (s) => in14(s, ["14r/none.out", edit(ENDED14, P1_LINE, P1_LINE.replace("rise 0,", "rise 3,"))])),
  walk("14: P1 trip beside another failure", (s) => in14(s, ["14r/none.out", edit(edit(ENDED14, P1_LINE, P1_LINE.replace("rise 0,", "rise 12,")), "exit.txt: probe exit: nonzero 0", "exit.txt: probe exit: nonzero 1")])),
  walk("14: the probe exited non-zero", (s) => in14(s, ["14r/none.out", edit(ENDED14, "exit.txt: probe exit: nonzero 0", "exit.txt: probe exit: nonzero 1")])),
  walk("14: a presence line holds INVALID", (s) => in14(s, ["14r/none.out", before(ENDED14, "presence.txt: B1: present at both edges", "presence.txt: P3 INVALID: an edge missed")])),
  walk("14: INVALID-presence.txt beside it", (s) => in14(s, ["14r/none.out", edit(ENDED14, "r1/probe/INVALID-presence.txt absent", "r1/probe/INVALID-presence.txt present")])),
  walk("14: a presence edge line missing", (s) => in14(s, ["14r/none.out", without(ENDED14, "presence.txt: P4: present at both edges")])),
  walk("14: no report P1 line", (s) => in14(s, ["14r/none.out", without(ENDED14, P1_LINE)])),
  walk("14: P1's rise unread", (s) => in14(s, ["14r/none.out", edit(ENDED14, P1_LINE, P1_LINE.replace("rise 0,", "rise x,"))])),
  walk("14: two attempts at the trial", (s) => in14(s, ["14r/none.out", edit(ENDED14, "attempts 1", "attempts 2")])),
  walk("14: cut before any send (A)", (s) => in14(s, ["14r/cut.out"])),
  walk("14: move-cut before any send (A)", (s) => in14(s, ["14r/move-cut.out"])),
  walk("14: live before any send (A)", (s) => with14(s, ["14r/live.out", "14r/live.out", "14r/ended.out"])),
  walk("14: ended before any send (A)", (s) => with14(s, ["14r/ended.out"])),
  walk("14: moved before any send (A)", (s) => with14(s, [MOVED], { row15: [] })),
  // row 15 (14r at row 15, after this start's move)
  walk("15: the read finds the trial not moved", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: ["14r/ended.out"], row15b: [], row19a: [] })),
  walk("15: the move cut", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: ["14r/move-cut.out"], row15b: [], row19a: [] })),
  walk("15: a trial file left in probe", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: [before(MOVED, "trial exit.txt: probe exit: nonzero 0", "probe: load-02.log")], row15b: [], row19a: [] })),
  walk("15: no trial/presence.txt", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: [edit(MOVED, "trial/presence.txt present", "trial/presence.txt absent")], row15b: [], row19a: [] })),
  walk("15: live after the move", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: ["14r/live.out"], row15b: [], row19a: [] })),
  walk("15: cut after the move", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: ["14r/cut.out"], row15b: [], row19a: [] })),
  walk("15: none after the move", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: ["14r/none.out"], row15b: [], row19a: [] })),
  walk("15: unread after the move", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15: [fail(255)], row15b: [], row19a: [] })),
  // row 15b (14r at row 15b)
  walk("15b: the tar fails", (s) => { reply(s, on("npt-rs", "run 15b #1"), [fail(2)]); with14(s, ["14r/none.out", "14r/ended.out"], { row15b: [MOVED], row19a: [] }); }),
  walk("15b: two lines of three", (s) => reply(s, on("npt-rs", "run 15b #1"), [ok(SUMS15B.slice(0, 2))])),
  walk("15b: no trial.tar.gz", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15b: [MOVED], row19a: [] })),
  ...["move-cut", "live", "cut", "ended", "none"].map((a) => walk(`15b: ${a} after the tar`, (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15b: [`14r/${a}.out`], row19a: [] }))),
  walk("15b: unread after the tar", (s) => with14(s, ["14r/none.out", "14r/ended.out"], { row15b: [fail(255)], row19a: [] })),
  // rows 14, 15 and 15b on a later start (C)
  later("resume: 14 sent before, none", [...UP_TO_13, "run 14 #2"], (s) => in14(s, ["14r/none.out"])),
  later("resume: 14 sent before, live then ended", [...UP_TO_13, "run 14 #2"], (s) => with14(s, ["14r/live.out", "14r/live.out", "14r/ended.out"])),
  later("resume: 14 sent before, live past its 25 min", [...UP_TO_13, "run 14 #2"], (s) => in14(s, ["14r/live.out"])),
  later("resume: 14 sent before, ended", [...UP_TO_13, "run 14 #2"], (s) => with14(s, ["14r/ended.out"])),
  later("resume: 14 sent before, cut", [...UP_TO_13, "run 14 #2"], (s) => in14(s, ["14r/cut.out"])),
  later("resume: 14 sent before, move-cut", [...UP_TO_13, "run 14 #2"], (s) => in14(s, ["14r/move-cut.out"])),
  later("resume: 14 sent before, unread", [...UP_TO_13, "run 14 #2"], (s) => in14(s, [fail(255)])),
  later("resume: 15 sent before, moved", [...UP_TO_13, "run 14 #2", "run 15 #1"], (s) => with14(s, [MOVED], { row15: [] })),
  later("resume: 15 sent before, the trial not moved", [...UP_TO_13, "run 14 #2", "run 15 #1"], (s) => with14(s, ["14r/ended.out"])),
  later("resume: 15b sent before, moved", UP_TO_15B, (s) => resumedTrial(s)),
  ...["move-cut", "live", "cut", "ended", "none"].map((a) => later(`resume: 15b sent before, then ${a}`, UP_TO_15B, (s) => with14(s, [MOVED], { row15: [], row15b: [`14r/${a}.out`], row19a: [] }))),
  later("resume: 15b sent before, unread", UP_TO_15B, (s) => with14(s, [MOVED], { row15: [], row15b: [fail(255)], row19a: [] })),
  // row 16 (16r) and 17
  walk("16: another block runs", (s) => with16(s, "16r/none-any-block-live.out")),
  walk("16: another block ends", (s) => with16(s, "16r/none-any-block-live.out", "16r/none.out", "16r/live.out", "16r/ended.out")),
  walk("16: the call refused", (s) => { reply(s, on("npt-rs", "run 16 #2"), [fail(1)]); with16(s, "16r/none.out", "16r/none.out"); }),
  walk("16: none after an exit-0 call", (s) => with16(s, "16r/none.out", "16r/none.out")),
  walk("16: live past D - 0:20", (s) => with16(s, "16r/none.out", "16r/live.out")),
  walk("16: cut after the call", (s) => with16(s, "16r/none.out", "16r/live.out", "16r/cut.out")),
  walk("16: the chain's child before its exec", (s) => with16(s, "16r/none.out", "16r/live-chain.out", "16r/live.out", "16r/ended.out")),
  walk("16: unread", (s) => with16(s, fail(255))),
  walk("16: unread after the call", (s) => with16(s, "16r/none.out", fail(255))),
  walk("16: ended before any send (A)", (s) => with16(s, "16r/ended.out")),
  walk("16: live before any send (A)", (s) => with16(s, "16r/live.out", "16r/ended.out")),
  walk("16: cut before any send (A)", (s) => with16(s, "16r/cut.out")),
  walk("16: a server block stopped", (s) => status16(s, chainStatus({ ...LG_BUSY, calibrate: "stopped" }), chainStatus({ ...LG_FREE, calibrate: "stopped" }), chainStatus({ ...SERVER_DONE, calibrate: "stopped" }, ["server"]))),
  walk("16: chain-status unread", (s) => status16(s, fail(255))),
  walk("16: the LG blocks busy until the chain ends", (s) => status16(s, ...n(4, chainStatus(LG_BUSY)), chainStatus(SERVER_DONE, ["server"]))),
  walk("17: the ping fails", (s) => reply(s, "ping", [fail(1, ["Request timed out."])])),
  later("resume: 16 sent before, none", UP_TO_16, (s) => { resumedTrial(s); with16(s, "16r/none.out"); }),
  later("resume: 16 sent before, live then ended", UP_TO_16, (s) => { resumedTrial(s); with16(s, "16r/live.out", "16r/ended.out"); }),
  later("resume: 16 sent before, ended", UP_TO_16, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); }),
  later("resume: 16 sent before, cut", UP_TO_16, (s) => { resumedTrial(s); with16(s, "16r/cut.out"); }),
  later("resume: 16 sent before, unread", UP_TO_16, (s) => { resumedTrial(s); with16(s, fail(255)); }),
  // row 18 (18r)
  walk("18: another block runs", (s) => with18(s, "18r/none-any-block-live.out")),
  walk("18: another block ends", (s) => with18(s, "18r/none-any-block-live.out", "18r/none.out", "18r/live.out", "18r/ended.out")),
  walk("18: the call refused", (s) => { reply(s, on("npt-rs", "run 18 #1"), [fail(1)]); with18(s, "18r/none.out", "18r/none.out"); }),
  walk("18: none after an exit-0 call", (s) => with18(s, "18r/none.out", "18r/none.out")),
  walk("18: live past 15 min", (s) => with18(s, "18r/none.out", "18r/live.out")),
  walk("18: cut after the call", (s) => with18(s, "18r/none.out", "18r/cut.out")),
  walk("18: the chain's child before its exec", (s) => with18(s, "18r/none.out", "18r/live-chain.out", "18r/ended.out")),
  walk("18: unread", (s) => with18(s, fail(255))),
  walk("18: unread after the call", (s) => with18(s, "18r/none.out", fail(255))),
  walk("18: ended before any send (A)", (s) => with18(s, "18r/ended.out")),
  walk("18: live before any send (A)", (s) => with18(s, "18r/live.out", "18r/ended.out")),
  walk("18: cut before any send (A)", (s) => with18(s, "18r/cut.out")),
  later("resume: 18 sent before, none", UP_TO_18, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/none.out"); }),
  later("resume: 18 sent before, live then ended", UP_TO_18, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/live.out", "18r/ended.out"); }),
  later("resume: 18 sent before, ended", UP_TO_18, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); }),
  later("resume: 18 sent before, cut", UP_TO_18, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/cut.out"); }),
  later("resume: 18 sent before, unread", UP_TO_18, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, fail(255)); }),
  // row 19a (14r read again)
  walk("19a: a trial file left", (s) => with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"], { row19a: ["14r/moved-trial-left.out"] })),
  walk("19a: a folder in probe", (s) => with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"], { row19a: [edit(AT_19A, "probe: room-02-a2-P0.jsonl", "probe: room-02-a2/")] })),
  walk("19a: three attempts", (s) => with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"], { row19a: [edit(AT_19A, "attempts 2", "attempts 3")] })),
  walk("19a: one attempt passes (R9: attempts 1 or 2)", (s) => with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"], { row19a: [edit(AT_19A, "attempts 2", "attempts 1")] })),
  // row 14s's own outcomes (a P1 trip brings it): the tar cannot write, and RS cannot be read for its 5 minutes
  // Its recorded lines (U2's harness) hash U2's real trial files (fixtures/trial-sequence/1-trial), which this walk's RS
  // serves, so R40's last clause copies them (hand-back 3, set 2).
  walk("14s: the trial cannot be packed", (s) => { in14(s, ["14r/none.out", edit(ENDED14, P1_LINE, P1_LINE.replace("rise 0,", "rise 3,"))]); reply(s, on("npt-rs", "run 14s #1"), [{ status: 1, lines: fix("14s/tar-cannot-write.out") }]);
    for (const f of ["presence.txt", "exit.txt"]) reply(s, `scp npt-rs:${OUTP}/r1/probe/${f}`, [ok([], { file: U2_TRIAL(f) })]); }),
  walk("14s: RS unread", (s) => { in14(s, ["14r/none.out", edit(ENDED14, P1_LINE, P1_LINE.replace("rise 0,", "rise 3,"))]); reply(s, on("npt-rs", "run 14s #1"), [fail(255)]); }),
  walk("19a: unread", (s) => with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"], { row19a: [fail(255)] })),
  ...["move-cut", "live", "cut", "ended", "none"].map((a) => walk(`19a: ${a} (A)`, (s) => with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"], { row19a: [`14r/${a}.out`] }))),
  // rows 19a and 19 on a later start that an earlier start's collect precedes (C)
  later("resume: 19 sent before, 19a passes, collect ended", UP_TO_19, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); with19(s, "19r/ended.out"); }),
  ...["move-cut", "live", "cut", "ended", "none"].map((a) => later(`resume: 19 sent before, 19a ${a}`, UP_TO_19, (s) => { resumedTrial(s, { row19a: [`14r/${a}.out`] }); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); })),
  later("resume: 19 sent before, 19a unread", UP_TO_19, (s) => { resumedTrial(s, { row19a: [fail(255)] }); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); }),
  // row 19 (19r)
  walk("19: another block runs", (s) => with19(s, "19r/none-any-block-live.out")),
  walk("19: another block ends", (s) => with19(s, "19r/none-any-block-live.out", "19r/none.out", "19r/live.out", "19r/ended.out")),
  walk("19: none after the send", (s) => with19(s, "19r/none.out", "19r/none.out")),
  walk("19: cut, re-run once, ended", (s) => with19(s, "19r/none.out", "19r/live.out", "19r/cut-before-rerun.out", "19r/live.out", "19r/ended-after-rerun.out")),
  walk("19: cut after the re-run", (s) => with19(s, "19r/none.out", "19r/cut-before-rerun.out", "19r/live.out", "19r/cut-after-rerun.out")),
  walk("19: cut with another block live", (s) => with19(s, "19r/none.out", edit(fix("19r/cut-before-rerun.out"), "any-block: none", "any-block: live"))),
  walk("19: cut, its tarball line empty, re-run", (s) => with19(s, "19r/none.out", "19r/cut-empty.out", "19r/ended-after-rerun.out")),
  walk("19: ended on judge.txt's own time (R13)", (s) => with19(s, "19r/none.out", "19r/ended-equal-mtime.out")),
  walk("19: unread", (s) => with19(s, fail(255))),
  walk("19: unread after the send", (s) => with19(s, "19r/none.out", fail(255))),
  walk("19: cut before any send (A)", (s) => with19(s, "19r/cut-before-rerun.out", "19r/live.out", "19r/ended-after-rerun.out")),
  walk("19: ended before any send (A)", (s) => with19(s, "19r/ended.out")),
  walk("19: live before any send (A)", (s) => with19(s, "19r/live.out", "19r/ended.out")),
  later("resume: 19 sent before, none", UP_TO_19, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); with19(s, "19r/none.out"); }),
  later("resume: 19 sent before, live then ended", UP_TO_19, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); with19(s, "19r/live.out", "19r/ended.out"); }),
  later("resume: 19 sent before, cut, re-run", UP_TO_19, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); with19(s, "19r/cut-before-rerun.out", "19r/ended-after-rerun.out"); }),
  later("resume: 19 sent before, cut too late for a re-run", UP_TO_19, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); with19(s, "19r/cut-before-rerun.out"); }, "2026-12-08T12:56:00Z"),
  later("resume: 19 sent before, unread", UP_TO_19, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, "18r/ended.out"); with19(s, fail(255)); }),
  // the fit gates (C4): each bound, and R12's check again after a wait
  later("14a: at D - 2:30", UP_TO_13, () => {}, "2026-12-08T10:45:00Z"),
  later("14a: past D - 2:30", UP_TO_13, () => {}, "2026-12-08T10:45:30Z"),
  later("14a: past E - 1:25", UP_TO_13, (s) => earlyLg(s), "2026-12-08T10:40:30Z"),
  later("16a: past E - 1:00 after a wait (R12)", UP_TO_13, (s) => {
    earlyLg(s);
    with14(s, ["14r/none.out", ...n(47, "14r/live.out"), "14r/ended.out"]);
    with16(s, ...n(4, "16r/none-any-block-live.out"), "16r/none.out", "16r/ended.out");
  }, "2026-12-08T10:40:00Z"),
  later("16a: the laptop slept through the trial", UP_TO_13, (s) => { s.jumps = [{ at: 1, minutes: 45 }]; with14(s, ["14r/none.out", "14r/live.out", "14r/ended.out"]); }),
  later("18a: the server chain ends after D - 0:30", UP_TO_16, (s) => { resumedTrial(s); with16(s, ...n(12, "16r/live.out"), "16r/ended.out"); }, "2026-12-08T12:40:00Z"),
  // Hand-back 3, set 2: C4's paths M1, M2 and M3 (U4b2's), reached in every state their gates meet: a gate is checked
  // only right before its row's first send (A), after a busy wait (R12), and on a later start whose earlier rows read
  // C; and a start after an earlier start's M1, M2 or M3 meets its gate again.
  later("14a: past D - 2:30 after a busy wait (R12)", UP_TO_13, (s) => with14(s, [...n(3, "14r/none-any-block-live.out"), "14r/none.out"]), "2026-12-08T10:44:00Z"),
  later("resume after M1: M1 again", [...UP_TO_13, "run 20m #1"], () => {}, "2026-12-08T10:50:00Z"),
  later("16a: a restart after 15b, past D - 2:00 (C)", UP_TO_15B, (s) => resumedTrial(s), "2026-12-08T11:16:00Z"),
  later("resume after M2: M2 again", [...UP_TO_15B, "run 20m #1"], (s) => resumedTrial(s), "2026-12-08T11:20:00Z"),
  later("18a: past D - 0:30 after a busy wait (R12)", UP_TO_16, (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with18(s, ...n(3, "18r/none-any-block-live.out"), "18r/none.out"); }, "2026-12-08T12:44:00Z"),
  later("resume after M3: the bites never sent, collect sent before, M3 again", [...UP_TO_16, "run 19 #1"], (s) => { resumedTrial(s); with16(s, "16r/ended.out"); with19(s, "19r/ended.out"); }, "2026-12-08T12:50:00Z"),
);
// ---- U4b2's walks: rows 20 to 25 and the short path ----------------------------------------------------------------
/** RS's files changed for a walk (a path's text, or null for a file RS lacks): row 20's lines and the scp replies. */
function rsFiles(s, changes, from = RSF) {
  const files = { ...from, ...changes };
  for (const [k, v] of Object.entries(files)) if (v === null) delete files[k];
  reply(s, on("npt-rs", "run 20 #1"), [ok(Object.entries(files).map(([f, t]) => sumLine(f, t)))]);
  for (const f of Object.keys(RSF)) if (files[f] === undefined) delete s.replies[rsScp(f)];
  for (const [f, t] of Object.entries(files)) reply(s, rsScp(f), [ok([], { file: t })]);
}
// redact-check admits the documentation ranges (redact-check.mjs:106-115), which the walks' RS and LG use, so a planted
// finding is a public address.
const PLANTED = "93.184.216.34";
const P1_TRIP = (s) => in14(s, ["14r/none.out", edit(ENDED14, P1_LINE, P1_LINE.replace("rise 0,", "rise 3,"))]);
WALKS.push(
  // row 20: a file RS lacks is named, never a stop; RS unread for 5 minutes leaves nothing to check the copies by
  walk("20: ws_split.txt missing on RS", (s) => rsFiles(s, { "ds-selftest/ws_split.txt": null })),
  walk("20: no s14/ on RS", (s) => rsFiles(s, Object.fromEntries(Object.keys(RSF).filter((f) => f.startsWith("s14/")).map((f) => [f, null])))),
  walk("20: RS unread", (s) => reply(s, on("npt-rs", "run 20 #1"), [fail(255)])),
  // row 21: a copy that is not RS's file, or an scp that fails (RS deleted mid-copy), stops with row 21's text
  walk("21: a copied file differs from RS's line", (s) => reply(s, rsScp("collect/judge.txt"), [ok([], { file: "judge: changed on the way\n" })])),
  walk("21: r1.tar.gz differs from collect's line", (s) => reply(s, `scp npt-rs:${OUTP}/r1.tar.gz`, [ok([], { file: "another tarball\n" })])),
  walk("21: trial.tar.gz differs from 15b's line (N13)", (s) => reply(s, `scp npt-rs:${OUTP}/trial.tar.gz`, [ok([], { file: "another trial tarball\n" })])),
  walk("21: TRIAL-exit.txt differs from 15b's line", (s) => reply(s, `scp npt-rs:${OUTP}/trial/exit.txt`, [ok([], { file: "probe exit: nonzero 1\n" })])),
  walk("21: scp fails (RS deleted mid-copy)", (s) => reply(s, rsScp("s14/kernel.txt"), [fail(255)])),
  // rows 22 and 23: the real frozen redact-check, on an address planted in RS's files
  walk("22: an address planted in s14/", (s) => rsFiles(s, { "s14/client-run2.json": `{"run":2,"peer":"${PLANTED}"}\n` })),
  walk("23: an address planted in collect/", (s) => rsFiles(s, { "collect/judge.txt": `judge: R1, read from ${PLANTED}\n` })),
  walk("23: node exits 2 (an error no row handles)", (s) => { s.nodeExit = 2; }),
  // The saved outputs (the ruling of that name): an earlier start's row 7 stop left rs-peers.txt, LG's address in it,
  // in the results folder; row 23's --vms admits the run's own addresses, so it passes, and it is sent.
  walk("23: an earlier row 7 stop's rs-peers.txt passes", (s) => { s.results = { "rs-peers.txt": ["--- the peers call, exit 0", ...peersOut(edit(SSHD_T, "permitrootlogin no", "permitrootlogin yes"))].join("\n") + "\n" }; }),
  // row 24 over an earlier start's results folder (a stop at row 24): its stale lists are rewritten, never listed
  walk("24: an earlier start's SHA256SUMS and summary in the results", (s) => { s.results = { SHA256SUMS: "stale\n", "summary.txt": "stale\n" }; }),
  // row 24: the archive cannot be written
  walk("24: the results file cannot be written", (s) => { s.zipDir = true; }),
  // the short path: bring-up packed on RS (20m); a stop at row 12 after its send, at row 13, and a copy failing on it
  walk("12: C5, then the short path", (s) => with12(s, "12r/none.out", ok(edit(edit(ended12, "r1/bringup/STOP absent", "r1/bringup/STOP present"), "r1/bringup/c5.txt present", "r1/bringup/c5.txt absent")))),
  walk("20m: bring-up could not be packed", (s) => { P1_TRIP(s); reply(s, on("npt-rs", "run 20m #1"), [{ status: 1, lines: [sumLine("r1/bringup/facts.txt", RSF["bringup/facts.txt"])] }]); }),
  walk("20m: RS unread on the short path", (s) => { P1_TRIP(s); reply(s, on("npt-rs", "run 20m #1"), [fail(255)]); }),
  walk("21: the short path's copy differs", (s) => { P1_TRIP(s); reply(s, `scp npt-rs:${OUTP}/bringup.tar.gz`, [ok([], { file: "another bring-up tarball\n" })]); }),
);
// ---- hand-back 3's walks: "Ruling: U4b2's readings" (R39-R49) and "Ruling: R49's five minutes" ----------------------
// R47 (P13): another machine pair's run folder, full of its files, is never read or listed.
const OTHER = pairKey(OTHERKEY);
const OTHER_FOLDER = { [`${OTHER}/raw/bringup.tar.gz`]: "another pair's bring-up tarball\n", [`${OTHER}/raw/r1.tar.gz`]: "another pair's counted tarball\n",
  [`${OTHER}/results/collect/judge.txt`]: "judge: another pair's R1\n", [`${OTHER}/results/s14/run-9/s14.jsonl`]: '{"run":9}\n', [`${OTHER}/results/summary.txt`]: "another pair's summary\n",
  [`${OTHER}/npt-r1-results.zip`]: "another pair's results file\n" };
const C5_STOP = (s) => with12(s, "12r/none.out", ok(edit(edit(ended12, "r1/bringup/STOP absent", "r1/bringup/STOP present"), "r1/bringup/c5.txt present", "r1/bringup/c5.txt absent")));
const JUDGE_COPY = scpReplies()[rsScp("collect/judge.txt")][0];
const R43_STOP = "R43: a stop before row 16's call (x16-busy), then the short path";
WALKS.push(
  walk("R47: another pair's folder, a full run", (s) => { s.runFiles = OTHER_FOLDER; }),
  walk("R47: another pair's folder, then a short path", (s) => { s.runFiles = OTHER_FOLDER; C5_STOP(s); }),
  resumed("R47: a restart of the same pair keeps its saved rs-peers.txt", ["run 7 #1"], (s) => { s.results = { "rs-peers.txt": ["--- the peers call, exit 0", ...peersOut(edit(SSHD_T, "permitrootlogin no", "permitrootlogin yes"))].join("\n") + "\n" }; }),
  // R49 and "Ruling: R49's five minutes" (P14): a copy that fails is copied again every 30 s, inside one 5-minute
  // budget for row 21 as a whole, counted from its first failed copy.
  walk("R49: an scp that fails twice, then copies", (s) => reply(s, rsScp("collect/judge.txt"), [fail(255), fail(255), JUDGE_COPY])),
  walk("R49: a copy that differs once, then matches", (s) => reply(s, `scp npt-rs:${OUTP}/trial.tar.gz`, [ok([], { file: "a trial tarball cut on the way\n" }), ok([], { file: RAWF["trial.tar.gz"] })])),
  // R74 ("Ruling: U8's two reviews"): the budget counts from the first failed copy since the last copy that succeeded,
  // so a copy that fails for 5 minutes after another copy's success stops 5 minutes after its own first failure.
  walk("R74: a later copy fails for 5 minutes after a success", (s) => { reply(s, rsScp("collect/judge.txt"), [...n(6, fail(255)), JUDGE_COPY]); reply(s, rsScp("s14/kernel.txt"), [fail(255)]); }),
  walk("R49: the short path's copy fails, then copies", (s) => { P1_TRIP(s); reply(s, `scp npt-rs:${OUTP}/bringup.tar.gz`, [fail(255), ok([], { file: RAWF["bringup.tar.gz"] })]); }),
  // R40's last clause ("Ruling: hand-back 3 set 1's two readings", set 2): 14s printed both TRIAL lines and no tarball
  // line; with no row 15b lines, the TRIAL files come from 14s's lines, and the missing tarball line is named.
  walk("R40: 14s with no tarball line but both TRIAL lines", (s) => { P1_TRIP(s); reply(s, on("npt-rs", "run 14s #1"), [{ status: 1, lines: SUMS14S.slice(1) }]); }),
  // R45 (P11): an error inside the short path prints the first stop's text too.
  walk("R45: redact-check exits 2 on the short path", (s) => { P1_TRIP(s); s.nodeExit = 2; }),
  // H4 (P12): r1.sh's chain rules decide the blocks, the script does not judge them: a stopped server block and an
  // INVALID line in the counted probe's presence.txt still end in Done.
  walk("H4: a stopped server block and an INVALID line in the counted probe's presence.txt", (s) => {
    status16(s, chainStatus({ ...LG_BUSY, calibrate: "stopped" }), chainStatus({ ...LG_FREE, calibrate: "stopped" }), chainStatus({ ...SERVER_DONE, calibrate: "stopped" }, ["server"]));
    rsFiles(s, { "probe/presence.txt": `${PRESENCE}P2 INVALID: an edge missed\n` });
  }),
  // R42 (P8): a later start on the journal Done left (its `done run 25` line) reads it. A walk that runs after another
  // in its clone changes that clone's files, so the earlier walk is one of its own (its results file is not checked).
  walk("R42: a run that ends in Done (its clone is the next walk's)"),
  walk("R42: a start on the journal of a run that ended in Done", (s) => { s.after = "R42: a run that ends in Done (its clone is the next walk's)"; s.start = "2026-12-08T13:00:00Z"; }),
  // R43 (P8): a stop deletes the run's known_hosts; the same pair's restart, in the same clone, writes it again from
  // nothing and ends in Done.
  walk(R43_STOP, (s) => with16(s, "16r/none-any-block-live.out")),
  walk("R43: the same pair's restart after it, in the same clone, ends in Done", (s) => { s.after = R43_STOP; s.start = "2026-12-08T10:30:00Z"; with12(s, "12r/ended.out"); with13(s, "13r/ended.out"); resumedTrial(s); }),
);

// The boundary walk (U4b1's brief; R31): the bites sent at D - 0:30 exactly (12:45:00), the bites' 6 min, then collect.
// On time to the chain's call at 09:26:30 (one 30 s wait at row 12, two at row 14), then 397 live reads. Collect on its
// 15-minute figure ends at D - 0:09, inside 19r's D - 0:03; 7 minutes over it, it is still live at D - 0:03.
const boundary = (name, collectLive) => walk(name, (s) => {
  with16(s, "16r/none.out", ...n(397, "16r/live.out"), "16r/ended.out");
  status16(s, ...n(100, chainStatus(LG_BUSY)), ...n(297, chainStatus(LG_FREE)), chainStatus(SERVER_DONE, ["server"]));
  with18(s, "18r/none.out", ...n(12, "18r/live.out"), "18r/ended.out");
  with19(s, "19r/none.out", ...n(collectLive, "19r/live.out"), "19r/ended.out");
});
WALKS.push(boundary("boundary: bites at D - 0:30, collect 15 min", 30), boundary("boundary: collect 7 minutes over its figure", 44));
// Path M3 in A (set 2): the server chain one poll longer, so the bites' gate reads 12:45:30, past D - 0:30.
WALKS.push(walk("18a: past D - 0:30 by one poll (A)", (s) => {
  with16(s, "16r/none.out", ...n(398, "16r/live.out"), "16r/ended.out");
  status16(s, ...n(100, chainStatus(LG_BUSY)), ...n(298, chainStatus(LG_FREE)), chainStatus(SERVER_DONE, ["server"]));
}));
// D - 0:31 (12:44:00), U4b1's latest send that passed under D - 0:10: it still passes.
WALKS.push(walk("boundary: bites at D - 0:31, collect 15 min", (s) => {
  with16(s, "16r/none.out", ...n(395, "16r/live.out"), "16r/ended.out");
  status16(s, ...n(100, chainStatus(LG_BUSY)), ...n(295, chainStatus(LG_FREE)), chainStatus(SERVER_DONE, ["server"]));
  with18(s, "18r/none.out", ...n(12, "18r/live.out"), "18r/ended.out");
  with19(s, "19r/none.out", ...n(30, "19r/live.out"), "19r/ended.out");
}));
// The laptop 10 minutes slow against RS (U4b1's walks): R32 reads RS's clock at row 3, so each now stops there with
// x3-clock's slow form, m = 10, before any send (R33). `fast` is the laptop's lead on RS's clock, in seconds.
WALKS.push(
  walk("slow laptop: on time", (s) => { s.start = "2026-12-08T09:15:00Z"; s.fast = -600; }),
  walk("slow laptop: confirmed at true T0 + 0:22", (s) => { s.start = "2026-12-08T09:32:00Z"; s.fast = -600; }),
  later("slow laptop: the trial gate at true D - 2:25", UP_TO_13, (s) => { s.fast = -600; }, "2026-12-08T10:40:00Z"),
  later("true clock: the trial gate at D - 2:25", UP_TO_13, () => {}, "2026-12-08T10:50:00Z"),
);
// R32 and R33 (row 3): RS's clock in the same call; |F| at most 60 s passes, above it x3-clock in its two forms, m the
// minutes rounded up. R32's real output (this container, Ubuntu 24.04.5: tests/fixtures/row3) with the laptop 30 s
// ahead of it. R34 (row 5): a confirmation is judged at its true time, less its own start's F.
const ROW3_REAL = readFileSync(join(HERE, "fixtures", "row3", "btime-date.out"), "utf8").replace(/\n$/, "").split("\n");
const CLOCKED = "s20261208T093500Z-11";
const earlierAt = (iso, f) => [jline(iso, CLOCKED, "start", "run"), jline(iso, CLOCKED, "done", "run 2 #1", CONFIRMED),
  ...(f === null ? [] : [jline(iso, CLOCKED, "done", "run 3 #2", `T0=${T0S} F=${f}`)]), jline(iso, CLOCKED, "stop", "run 3", "row stop")];
WALKS.push(
  walk("3: the laptop 61 s fast", (s) => { s.fast = 61; }),
  walk("3: the laptop 61 s slow", (s) => { s.fast = -61; }),
  walk("3: the laptop 601 s fast", (s) => { s.fast = 601; }),
  walk("3: the laptop 60 s slow", (s) => { s.fast = -60; }),
  walk("3: the laptop 30 s fast", (s) => { s.fast = 30; }),
  walk("3: R32's real output, the laptop 30 s ahead", (s) => { s.start = "2026-12-08T19:50:26Z"; reply(s, on("npt-rs", "run 3 #2"), [ok(ROW3_REAL)]); }),
  // The start before stopped with x3-clock, 10 minutes fast: its confirmation at 09:37 by its clock was 09:27 true.
  walk("3: a restart after x3-clock", (s) => { s.start = "2026-12-08T09:40:00Z"; s.journals[JFILE] = earlierAt("2026-12-08T09:37:00Z", 600); }),
  // The start before was 10 minutes slow: its 09:30 confirmation was 09:40 true, past T0 + 15.
  walk("5: confirmed under a slow clock, late in true time (R34)", (s) => { s.start = "2026-12-08T09:45:00Z"; s.journals[JFILE] = earlierAt("2026-12-08T09:30:00Z", -600); }),
  // The start before journalled no T0 line (it stopped at row 3's first read): this start's F (50 s fast) stands in.
  walk("5: the confirming start journalled no F, this start's stands in (R34)", (s) => { s.start = "2026-12-08T09:40:00Z"; s.fast = 50; s.journals[JFILE] = earlierAt("2026-12-08T09:35:30Z", null); }),
);
// ---- U8's fix pass, set 1b: the early path (R66) -----------------------------------------------------------------------
// A stop at row 4, 6, 7 or 9 runs rows 23 and 24 on the results folder as it stands. An address in a saved output
// stops row 23 there (its text after the row's); an earlier start of the same pair left its files in the folder (and a
// tarball in raw/, which RAW-SHA256SUMS still leaves out); an error no row handles on the early path.
const EARLIER_PING = ["--- ping.exe -n 100 to LG, exit 0", PING[5].trim(), PING[7].trim()].join("\n") + "\n";
WALKS.push(
  walk("7: an address in the saved rs-peers.txt (the early path's row 23)", (s) => reply(s, on("npt-rs", "run 7 #1"), [ok(peersOut(SSHD_T, NFT.map((l) => l.split(`{ ${LG} }`).join(`{ ${PLANTED} }`))))])),
  resumed("6: an earlier start's files in the results folder, then the early path", ["run 12 #2"], (s) => {
    reply(s, on("npt-rs", "run 6 #2"), [ok(["clone 0000000000000000000000000000000000000000", `build ${commitOf("rs.yaml")}`])]);
    s.results = { "laptop-ping.txt": EARLIER_PING };
    s.runFiles = { [`${PAIR}/raw/trial.tar.gz`]: RAWF["trial.tar.gz"], [`${PAIR}/results/collect/judge.txt`]: RSF["collect/judge.txt"] };
  }),
  walk("6: node exits 2 on the early path", (s) => { reply(s, on("npt-rs", "run 6 #2"), [ok(["clone 0000000000000000000000000000000000000000", `build ${commitOf("rs.yaml")}`])]); s.nodeExit = 2; }),
);
// ---- U8's fix pass, set 2a: row 21's names and copies (R72-R74, Q5 (f)) ---------------------------------------------
// Q5 (f)'s five planted names, each a raw `<hash>  <name>` line a hostile RS would print in row 20's output (a real
// sha256sum writes a name holding a backslash with a leading `\`, which Read-RsSums drops: the hostile line is the
// test), at lines 1, 7, 13, 19 and 28 of row 20's 31. `..` (its pattern holds, its part rule refuses it) and the
// address (pattern and parts hold) each meet one rule alone; the backslash, the colon and the absolute name fail the
// pattern. None has an scp reply: a copy of one is a walk fault. Their targets, if a path were built, land under the
// walk's .gate (the `..` and backslash ones) or at the root folder named here, so each is checkable.
const PLANTED_ROOT = "/npt-r72-planted";
const PLANTED_NAMES = ["collect/../../planted-dotdot.txt", "collect/..\\..\\planted-backslash.txt", "s14/planted:colon.json", `${PLANTED_ROOT}/absolute.txt`, `s14/${PLANTED}.json`];
const PLANTED_AT = [1, 7, 13, 19, 28];
// R80 ("Ruling: F1, Windows names in R72"): the same walk gains eight row 20 lines, and no new walk (96 stay; the walk
// keeps its name, which preflight prints on his screen). Each passes R72; four meet one of R80's part rules (a device
// name before the first dot: CON, nul, Aux; a final dot), and four are two twin pairs, one at the whole name and one
// at a folder (`d` and `D`), each pair's lines far apart with real lines between them. None has an scp reply either.
const PLANTED_R80 = ["collect/CON.json", "s14/nul", "collect/Aux/x.txt", "collect/x.", "collect/twin.txt", "collect/TWIN.txt", "collect/d/a.txt", "collect/D/b.txt"];
const PLANTED_R80_AT = [5, 11, 16, 22, 3, 25, 9, 31];
const PLANTED_LINES = [...PLANTED_AT.map((at, i) => [at, PLANTED_NAMES[i]]), ...PLANTED_R80_AT.map((at, i) => [at, PLANTED_R80[i]])].sort((a, b) => a[0] - b[0]);
const plantedRow20 = () => {
  const lines = [...ROW20];
  for (const [at, name] of PLANTED_LINES) lines.splice(at - 1, 0, sumLine(name, "planted\n"));
  return lines;
};
// R74's walks on the boundary walk's clock (row 21 starts at 13:06, D - 0:09): two copies each failing for 4 minutes,
// then copying, so neither failure run spends its 5 minutes; a third fails from 13:14, and D (13:15) ends row 21
// part-way.
const flakyAtD = (s) => {
  with16(s, "16r/none.out", ...n(397, "16r/live.out"), "16r/ended.out");
  status16(s, ...n(100, chainStatus(LG_BUSY)), ...n(297, chainStatus(LG_FREE)), chainStatus(SERVER_DONE, ["server"]));
  with18(s, "18r/none.out", ...n(12, "18r/live.out"), "18r/ended.out");
  with19(s, "19r/none.out", ...n(30, "19r/live.out"), "19r/ended.out");
  reply(s, rsScp("collect/judge.txt"), [...n(8, fail(255)), JUDGE_COPY]);
  reply(s, rsScp("collect/verdicts.json"), [...n(8, fail(255)), ok([], { file: RSF["collect/verdicts.json"] })]);
  reply(s, rsScp("s14/kernel.txt"), [fail(255)]);
};
WALKS.push(
  walk("R72: five planted names in row 20's lines", (s) => reply(s, on("npt-rs", "run 20 #1"), [ok(plantedRow20())])),
  walk("21: a split judge read and an S14 re-run (53 copies)", (s) => rsFiles(s, {}, RSF_SPLIT)),
  // R74: three copies each failing for 2 min 30 s, then copying (7 min 30 s of failures in all), still finish.
  walk("R74: failures spread between successes, more than 5 minutes in all, finish", (s) => {
    for (const f of ["collect/judge.txt", "s14/kernel.txt", "s14/summary.txt"]) reply(s, rsScp(f), [...n(5, fail(255)), ok([], { file: RSF[f] })]);
  }),
  walk("R74: D reached part-way through row 21's copies", flakyAtD),
);
// ---- U8's fix pass, set 2b: a restart once the server chain has started (R75), row 17's lines (R77) ------------------
// Q6's test: a restart in context C (the pair's journal holds an earlier start's `sent run 16 #2`) with LG deleted:
// every LG call fails, the ping too (ping.exe's form when no reply comes back, hand-made). Rows 8 to 11 and 13 are
// skipped; the ping and 'LG is free' run unless the earlier start journalled them (R75).
const lgGone = (s) => {
  for (const k of Object.keys(s.replies)) if (k.startsWith("npt-lg ")) s.replies[k] = [fail(255)];
  s.replies.ping = [fail(1, ["PING: transmit failed. General failure. ", "PING: transmit failed. General failure. "])];
};
const afterChain = (s) => { lgGone(s); resumedTrial(s); with16(s, "16r/ended.out"); status16(s, chainStatus(SERVER_DONE, ["server"])); };
const LG_JOURNALLED = () => [...earlierLines(UP_TO_16).slice(0, -1), jline("2026-12-08T10:26:00Z", EARLIER, "done", "run 17 #1", "exit 0"), jline("2026-12-08T10:26:00Z", EARLIER, "done", "run 17b"), earlierLines(UP_TO_16).at(-1)];
// R77: ping.exe's statistics in other languages (hand-made in Windows' form, from the review's words: no localized
// output is recorded in the repository), and a reply with no statistics block.
const PING_TR = ["", `${LG} adresine 32 bayt veri ile Ping g\u00f6nderiliyor:`, `${LG} yan\u0131t\u0131: bayt=32 s\u00fcre=21ms TTL=52`, "", `${LG} i\u00e7in Ping istatistikleri:`,
  "    Paketler: G\u00f6nderilen = 100, Al\u0131nan = 100, Kaybedilen = 0 (%0 kay\u0131p),", "Milisaniye olarak al\u0131\u015f-veri\u015f s\u00fcreleri:", "    En Az = 20ms, En \u00c7ok = 25ms, Ortalama = 21ms"];
WALKS.push(
  later("R75: a restart after the server chain's call, LG deleted (every LG call fails)", UP_TO_16, afterChain),
  later("R75: the same, the earlier start's ping and 'LG is free' journalled", UP_TO_16, (s) => { afterChain(s); s.journals[JFILE] = LG_JOURNALLED(); }),
  walk("R77: ping.exe in Turkish", (s) => reply(s, "ping", [ok(PING_TR)])),
  walk("R77: no statistics lines", (s) => reply(s, "ping", [fail(1, [`Pinging ${LG} with 32 bytes of data:`, "Request timed out.", "", "General failure."])])),
);
// ---- U8's fix pass, set 2c: row 2's typed check (R68, R69) ------------------------------------------------------------
// The fingerprint's last character carries 4 bits: the last two groups are 7 characters of 6 bits and one of 4 (46).
// White space in his text does not matter (R69 removes it); case does; the last group alone is not enough.
WALKS.push(
  walk("2: the two groups typed with spaces", (s) => { s.typed = ["y", ` ${LAST8.slice(0, 4)}	${LAST8.slice(4, 6)} ${LAST8.slice(6)} `]; }),
  // R90 (R1-FIX2): a wrong answer is typed three times before row 2 stops.
  walk("2: a letter's case changed", (s) => { s.typed = ["y", ...Array(3).fill(LAST8.replace(/[A-Za-z]/, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())))]; }),
  walk("2: only the last group typed", (s) => { s.typed = ["y", LAST4, LAST4, LAST4]; }),
);

// ---- running them ------------------------------------------------------------------------------------------------------
const HARNESS = String.raw`$script:Calls = [System.Collections.Generic.List[string]]::new()
$script:NodeExe = [string]$In.node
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
  # R81: each fetch call's config as written (its bytes) and whether the fetch known_hosts was there when it ran.
  if ($Program -eq 'ssh' -and $a.Count -ge 2 -and [string]$a[$a.Count - 2] -ceq 'npt-fetch') {
    $fi = [System.Array]::IndexOf([string[]]$a, '-F')
    $cfg = ''
    if ($fi -ge 0 -and [System.IO.File]::Exists([string]$a[$fi + 1])) { $cfg = [System.Convert]::ToBase64String([System.IO.File]::ReadAllBytes([string]$a[$fi + 1])) }
    $script:Fetches.Add([ordered]@{ args = @($a); config = $cfg; khBefore = [System.IO.File]::Exists($script:Paths.FetchKnownHosts) })
  } elseif ($Program -eq 'ssh' -and $null -eq $script:KhFirst -and [System.IO.File]::Exists($script:Paths.KnownHosts)) {
    # The run's known_hosts as the first remote call meets it (row 2's pin, before any later row adds to it).
    $script:KhFirst = [System.IO.File]::ReadAllText($script:Paths.KnownHosts)
  }
  if ($Program -eq 'node' -and $null -ne $script:Sc.PSObject.Properties['nodeExit']) { return [pscustomobject]@{ Status = [int]$script:Sc.nodeExit; Lines = [string[]]@('redact-check: bad usage') } }
  if ($Program -eq 'node') {
    # The real node.exe's stand-in: this test's own node, on the real arguments (the frozen redact-check.mjs).
    $out = & $script:NodeExe @a
    $st = $LASTEXITCODE
    $nl = @(); if ($null -ne $out) { $nl = @($out | ForEach-Object { [string]$_ }) }
    return [pscustomobject]@{ Status = $st; Lines = [string[]]$nl }
  }
  if ($Program -eq 'scp') { $key = 'scp ' + @($a | Where-Object { ([string]$_).StartsWith('npt-rs:') })[0] }
  if ($null -ne $script:Sc.PSObject.Properties['throwAt'] -and $key -ceq [string]$script:Sc.throwAt) { throw 'the fake connection broke: an error no row handles' }
  $p = $script:Sc.replies.PSObject.Properties[$key]
  if ($null -eq $p) { throw ('the walk has no reply for: ' + $key) }
  $list = @($p.Value)
  $i = 0
  if ($script:Queues.ContainsKey($key)) { $i = $script:Queues[$key] }
  $script:Queues[$key] = $i + 1
  $r = $list[[System.Math]::Min($i, $list.Count - 1)]
  $lines = [System.Collections.Generic.List[string]]::new()
  foreach ($l in @($r.lines)) { $lines.Add([string]$l) }
  if ($null -ne $r.PSObject.Properties['rsClock']) { $fast = 0; if ($null -ne $script:Sc.PSObject.Properties['fast']) { $fast = [int64]$script:Sc.fast }; $lines.Add([string]([int64][System.Math]::Floor(($script:Now - [System.DateTime]::new(1970, 1, 1, 0, 0, 0, [System.DateTimeKind]::Utc)).TotalSeconds) - $fast)) }
  if ($null -ne $r.PSObject.Properties['append']) { [System.IO.File]::AppendAllText($script:Paths.KnownHosts, [string]$r.append + [char]10) }
  # R81: row 2's fetch writes into the fetch known_hosts from nothing: one line (fetch), or a text as given (fetchText,
  # R1-FIX's cases: an empty file, two lines, a CRLF line).
  if ($null -ne $r.PSObject.Properties['fetch']) { [System.IO.File]::WriteAllText($script:Paths.FetchKnownHosts, [string]$r.fetch + [char]10) }
  if ($null -ne $r.PSObject.Properties['fetchText']) { [System.IO.File]::WriteAllText($script:Paths.FetchKnownHosts, [string]$r.fetchText) }
  # scp: a file's text written at the destination (R73: one file per scp, no -r).
  $utf8 = [System.Text.UTF8Encoding]::new($false)
  if ($Program -eq 'scp' -and $null -ne $r.PSObject.Properties['file']) { [System.IO.File]::WriteAllText($a[$a.Count - 1], [string]$r.file, $utf8) }
  return [pscustomobject]@{ Status = [int]$r.status; Lines = $lines.ToArray() }
}
$results = [System.Collections.Generic.List[object]]::new()
foreach ($sc in @($In.walks)) {
  $script:Sc = $sc
  $script:Printed = [System.Collections.Generic.List[string]]::new()
  $script:ConsoleOnly = [System.Collections.Generic.List[string]]::new()
  $script:Calls = [System.Collections.Generic.List[string]]::new()
  $script:Fetches = [System.Collections.Generic.List[object]]::new()
  $script:KhFirst = $null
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
  # R43's acceptance check: whether the run's known_hosts is there when this start begins.
  $khStart = [System.IO.File]::Exists([System.IO.Path]::Combine($sc.clone, '.gate', 'npt-run-ssh', 'known_hosts'))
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
  $done = @(); $reached = @(); $row = 'none'; $kept = $null; $sums = @(); $end = $script:Now.ToString('yyyy-MM-ddTHH:mm:ssZ', [System.Globalization.CultureInfo]::InvariantCulture)
  if ($null -ne $st) { $done = @($st.Done); $reached = @($st.Reached); $row = $st.Row; $kept = $st.TrialKept; $sums = @($st.TrialSums) }
  $results.Add([ordered]@{ name = $sc.name; khStart = $khStart; code = $code; row = $row; printed = @($script:Printed); console = @($script:ConsoleOnly); calls = @($script:Calls); fetches = @($script:Fetches); khFirst = $script:KhFirst; waits = @($script:Waits); done = $done; reached = $reached; files = $files; kept = $kept; sums = $sums; end = $end })
}
Out-Result @($results)`;

let RESULTS;
function results() {
  if (!RESULTS) RESULTS = runWalkList(WALKS);
  return RESULTS;
}
/** Runs a list of walks in pwsh 7.7, each in a clone of its own (or an earlier walk's, R43), and returns each one's end
 * by its name (R1-FIX's row 2 walks run in a list of their own, so WALKS and the replay stay as they are). */
function runWalkList(list) {
  const dir = mkdtempSync(join(tmpdir(), "npt-walks-"));
  try {
    const walks = list.map((w, i) => {
      // R43: a later start of the same pair in an earlier walk's own clone (that walk runs first: the list's order).
      if (w.after) {
        const j = list.findIndex((x) => x.name === w.after);
        assert.ok(j >= 0 && j < i, `${w.name}: its earlier walk ${w.after} comes first`);
        return { ...w, clone: join(dir, `w${j}`, "clone"), vmsPath: join(dir, `w${j}`, "vms.txt") };
      }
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
      for (const [f, x] of Object.entries(w.results ?? {})) { mkdirSync(join(clone, ".gate", "npt-results-raw", PAIR, "results"), { recursive: true }); writeFileSync(join(clone, ".gate", "npt-results-raw", PAIR, "results", f), x); }
      // R47: files already in the run folder (another pair's folder, or this pair's from an earlier start), by their paths under npt-results-raw.
      for (const [f, x] of Object.entries(w.runFiles ?? {})) { mkdirSync(dirname(join(clone, ".gate", "npt-results-raw", f)), { recursive: true }); writeFileSync(join(clone, ".gate", "npt-results-raw", f), x); }
      if (w.zipDir) mkdirSync(join(clone, ".gate", "npt-results-raw", PAIR, "npt-r1-results.zip"), { recursive: true });
      if (w.journalDir) mkdirSync(join(clone, ".gate", JFILE), { recursive: true });
      // R81: a fetch known_hosts already there before the start (a stale one), as its text.
      if (w.fetchPlanted !== undefined) { mkdirSync(join(clone, ".gate", "npt-run-ssh"), { recursive: true }); writeFileSync(join(clone, ".gate", "npt-run-ssh", "fetch-known_hosts"), w.fetchPlanted); }
      return { ...w, clone, vmsPath };
    });
    const got = runPwsh(HARNESS, { walks, node: process.execPath });
    assert.equal(got.length, list.length);
    return Object.fromEntries(got.map((g, i) => [list[i].name, { ...g, walk: walks[i], container: container(walks[i].clone) }]));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
/** The container's side of a walk's results file (R4): its entry names by a real unzip, then a real plain
 * `sha256sum -c SHA256SUMS` in the unpacked folder, and RAW-SHA256SUMS's lines; nothing when no results file was made. */
function container(clone) {
  const zip = join(clone, ".gate", "npt-results-raw", PAIR, "npt-r1-results.zip");
  if (!existsSync(zip) || !statSync(zip).isFile()) return null;
  const at = mkdtempSync(join(tmpdir(), "npt-unzip-"));
  try {
    const names = spawnSync("unzip", ["-Z1", zip], { encoding: "utf8" });
    const un = spawnSync("unzip", ["-q", zip, "-d", at], { encoding: "utf8" });
    const sums = spawnSync("sha256sum", ["-c", "SHA256SUMS"], { cwd: at, encoding: "utf8" });
    const raw = existsSync(join(at, "RAW-SHA256SUMS")) ? readFileSync(join(at, "RAW-SHA256SUMS"), "utf8") : null;
    // R66: an early stop's RAW-SHA256SUMS is empty (no line to check).
    const rawOk = raw === null ? null : raw.trimEnd().split("\n").filter(Boolean).every((l) => { const [h, f] = [l.slice(0, 64), l.slice(66)]; return createHash("sha256").update(readFileSync(join(clone, ".gate", "npt-results-raw", PAIR, f))).digest("hex") === h; });
    // U5: the container's checker (tools/check-results.mjs, N21) on the same file, in both modes.
    const checker = { results: check("results", zip), sample: check("sample", zip) };
    // R55's RS-LINES, and R61's guard here: the files that hold this walk's clone path (a laptop path on his).
    const rsLines = existsSync(join(at, "RS-LINES")) ? readFileSync(join(at, "RS-LINES"), "utf8") : null;
    const holdsClone = names.stdout.trimEnd().split("\n").filter((n) => existsSync(join(at, n)) && statSync(join(at, n)).isFile() && readFileSync(join(at, n), "utf8").includes(clone));
    return { names: names.stdout.trimEnd().split("\n"), unzip: un.status, check: { status: sums.status, out: sums.stdout.trimEnd().split("\n") }, raw, rawOk, sha: createHash("sha256").update(readFileSync(zip)).digest("hex"), checker, rsLines, holdsClone };
  } finally {
    rmSync(at, { recursive: true, force: true });
  }
}
const X_UNEXPECTED = RUN.script_texts["x-unexpected"].text;
const rowText = (id, i = 0) => RUN.rows[id][i].text;
const row0 = (check) => rowText("0").replace("<the check>", check);
const textOf = (id) => DATA.reads.texts[id].text;
/** R33's x3-clock text, its form by id, with m put in. */
const clock = (id, m) => RUN.script_texts[id].text.split("<m>").join(String(m));
/** A walk's end: its code, the screen's last line, and that it is a row's own stop (never wrapped as x-unexpected). */
function stopped(name, text, row) {
  const r = results()[name];
  assert.ok(r, `a walk named ${name}`);
  // R66: a stop at row 4, 6, 7 or 9 goes on to rows 23 and 24 and ends with row 24's results line.
  if (RUN.early.rows.includes(row)) return earlyStopped(r, name, text, row);
  assert.equal(r.code, 1, `${name}: a row's own stop (exit code 1)\n${r.printed.join("\n")}\n${r.console.join("\n")}`);
  assert.equal(r.printed.at(-1), text, `${name}: its text`);
  assert.ok(!r.printed.includes(X_UNEXPECTED), `${name}: never wrapped as x-unexpected`);
  assert.equal(r.row, row, `${name}: stopped at row ${row}`);
  // R43: the run's known_hosts goes at every end of a start that has written it (and none was there before row 2).
  assert.equal(r.files["npt-run-ssh/known_hosts"], undefined, `${name}: R43, no known_hosts left at the stop`);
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
// R66's results line (run.early's words), the walk's own path and SHA-256 put in by their forms.
const RESULTS_LINE = new RegExp(`^${RUN.early.results_line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("<path>", `\\S+/\\.gate/npt-results-raw/${PAIR}/npt-r1-results\\.zip`).replace("<hex>", "[0-9a-f]{64}")}$`);
/** The files an early stop's results file holds (Q2 (a)): always run.early's four; the row's saved output (row 9's
 * only in its second case); and whatever an earlier start of the same pair left in the results folder. */
function earlyFiles(r, text, row) {
  const saved = row === "9" && text === rowText("9", 0) ? [] : [RUN.early.saved[row]];
  const earlier = [...Object.keys(r.walk.results ?? {}), ...Object.keys(r.walk.runFiles ?? {}).filter((f) => f.startsWith(`${PAIR}/results/`)).map((f) => f.slice(`${PAIR}/results/`.length))];
  return [...new Set([...RUN.early.always, ...saved, ...earlier])].sort();
}
/** R66: a stop at row 4, 6, 7 or 9. Its journal line first, then its own text; then rows 23 and 24 on the results
 * folder as it stands, with no RS or LG call (only row 23's redaction runs a program); row 24's results line last. Its
 * results file holds exactly the stop's file set, RAW-SHA256SUMS and RS-LINES empty, and the container's checks pass. */
function earlyStopped(r, name, text, row) {
  assert.equal(r.code, 1, `${name}: a row's own stop (exit code 1)\n${r.printed.join("\n")}\n${r.console.join("\n")}`);
  assert.equal(r.row, row, `${name}: the run's last step is the stopping row, ${row}`);
  assert.ok(!r.printed.includes(X_UNEXPECTED), `${name}: never wrapped as x-unexpected`);
  assert.equal(r.printed.at(-2), text, `${name}: its own text first (R66)`);
  assert.match(r.printed.at(-1), RESULTS_LINE, `${name}: then row 24's results line, last (R66)`);
  assert.equal(r.files["npt-run-ssh/known_hosts"], undefined, `${name}: R43, no known_hosts left at the stop`);
  assert.deepEqual(journalOf(r).at(-1).slice(2), ["stop", `run ${row}`, "row stop"], `${name}: the pair's journal's last line names the row`);
  const at = r.calls.lastIndexOf(`journal: stop run ${row} row stop`);
  assert.equal(r.calls[at + 1], `screen: ${text}`, `${name}: the journal's line, then the text`);
  const after = r.calls.slice(at + 2);
  assert.deepEqual(after.map((c) => c.split(":")[0]), ["node", "screen"], `${name}: then row 23's redaction alone, then the results line: no RS call (R66)\n${after.join("\n")}`);
  assert.ok(after[0].includes(" --vms "), `${name}: row 23 with the run's vms.txt`);
  assert.deepEqual(r.done.slice(-2), ["23", "24"], `${name}: rows 23 and 24 ran; 20m to 22 did not`);
  assert.ok(!r.done.some((d) => ["20m", "20", "21", "22"].includes(d)), `${name}: rows 20m to 22 did not run`);
  const c = r.container;
  assert.ok(c, `${name}: a results file was made`);
  assert.equal(c.check.status, 0, `${name}: a plain sha256sum -c SHA256SUMS passes`);
  assert.deepEqual([c.raw, c.rsLines], ["", ""], `${name}: RAW-SHA256SUMS and RS-LINES written empty (R66)`);
  assert.deepEqual([...c.names].sort(), earlyFiles(r, text, row), `${name}: the stop's file set (Q2 (a))`);
  assert.equal(c.checker.results.ok, true, `${name}: ${c.checker.results.line}`);
  return r;
}
/** A journal file of a walk (the pair's by default), each line as its five tab-separated fields. */
const journalOf = (r, file = JFILE) => r.files[file].replace(/\n$/, "").split("\n").map((l) => l.split("\t"));
/** The text a walk wrote into a journal file before the start (none: undefined). */
const givenText = (w, f) => (w.journals[f] === undefined || typeof w.journals[f] === "string" ? w.journals[f] : `${w.journals[f].join("\n")}\n`);

// ---- the tests ---------------------------------------------------------------------------------------------------------
// s14/'s files on time (Q5 (f): npt-s14's ten and r1.sh's summary.txt).
const S14_N = Object.keys(RSF).filter((f) => f.startsWith("s14/")).length;
const ON_TIME_DONE = ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14a", "14", "15", "15b", "16a", "17", "17b", "16", "18a", "18", "19a", "19", "20", "21", "22", "23", "24", "25"];
const DONE = rowText("25");
test("on time: rows 0 to 25 pass in order (the gates, 17 and 17b inside rows 14, 16 and 18), D and E printed, the SSH config and known_hosts written under .gate, the pair's journal (R30) holding keys only but R26's fingerprint and R25's T0, the ping kept, then the results file and Done (exit 0)", () => {
  const r = results()["on time"];
  assert.deepEqual(r.done, ON_TIME_DONE);
  assert.equal(r.code, 0);
  assert.equal(r.printed.at(-1), DONE);
  assert.match(r.printed.at(-2), new RegExp(`^Your results file: \\S+/\\.gate/npt-results-raw/${PAIR}/npt-r1-results\\.zip \\(SHA-256 [0-9a-f]{64}\\)\\.$`), "R47: the results file in the pair's run folder");
  assert.deepEqual(r.console, [], "nothing on the console only");
  assert.equal(r.printed.filter((l) => l === RUN.lines["17b"]).length, 1, "LG is free, once");
  assert.ok(!r.printed.includes(RUN.lines["16"]), "no server block stopped: no summary line");
  assert.equal(r.files[`${RUNF}/results/laptop-ping.txt`], ["--- ping.exe -n 100 to LG, exit 0", PING[5].trim(), PING[7].trim(), ""].join("\n"), "row 17 (R77): the Packets line and the Minimum line, each with two or more ` = <digits>`; the header line holds no number and goes");
  assert.ok(r.calls.includes(`ping: -n 100 ${LG}`), "row 17's ping, its arguments from run.embed with LG put in");
  const at = (p) => r.calls.findIndex(p);
  assert.ok(at((c) => c === "screen: LG is free") > at((c) => c.startsWith("ping: ")) && at((c) => c.startsWith("ping: ")) > at((c) => c.endsWith(cmd("run 16 #2"))), "the ping after the chain's call, LG is free after the ping");
  assert.ok(at((c) => c.endsWith(cmd("run 18 #1"))) > at((c) => c === "screen: LG is free"), "the bites after LG is free (the server chain ended first)");
  const statusCalls = r.calls.map((c, i) => [c, i]).filter(([c]) => c.endsWith(cmd("run 16 #3"))).map(([, i]) => i);
  assert.ok(at((c) => c.startsWith("ping: ")) > statusCalls[2] && at((c) => c.startsWith("ping: ")) < statusCalls[3], "the ping at the first chain-status whose four LG blocks read done, while S14 still runs");
  assert.ok(r.printed.includes(`LG's kept address in vms.txt: ${LG}`));
  assert.ok(r.printed.some((l) => l.startsWith("RS's host key, SHA256: ") && l.endsWith(` ${LAST8.slice(0, 4)} ${LAST4}`)), "the fingerprint in groups of four, the last two groups his to type (R68)");
  assert.ok(r.printed.includes("RS's delete-by estimate, from its boot: 13:15. Your README's time for RS stands: by S + 3 h 55 min at the latest."), "D = T0 + 3:55 (T0 09:20 UTC; this container's clock is UTC)");
  const lgb = new Date(Number(S) * 1000);
  const e = new Date(lgb.getTime() + (4 * 60 - 5) * 60000);
  const hhmm = (d) => d.toISOString().slice(11, 16);
  assert.ok(r.printed.includes(`LG's delete-by estimate, from its boot: ${hhmm(e)}. Be back by ${hhmm(new Date(e.getTime() - 30 * 60000))}; your own L + 3 h 30 min wins if they differ.`), "E = LGB + 3:55 and the return time E - 0:30");
  // The files: the SSH config, known_hosts with both pins, the scanned line; the journal; the ping in results\.
  const RES = (f) => `${RUNF}/results/${f}`;
  // R81: row 2's two fetch files stay where it wrote them (nothing reads them again).
  assert.deepEqual(Object.keys(r.files).sort(), [JFILE, "npt-run-ssh/config", "npt-run-ssh/fetch-config", "npt-run-ssh/fetch-known_hosts", "npt-run-ssh/rs-scan.pub", "npt-run.lock", `${RUNF}/npt-r1-results.zip`,
    ...Object.keys(RAWF).filter((f) => f !== "bringup.tar.gz").map((f) => `${RUNF}/raw/${f}`),
    ...["laptop-ping.txt", ...Object.keys(RSF), "TRIAL-presence.txt", "TRIAL-exit.txt", "s14-redact.txt", "summary.txt", "RAW-SHA256SUMS", "RS-LINES", "SHA256SUMS"].map(RES)].sort(), "row 25 deleted the run's known_hosts (T10); R55's RS-LINES is row 24's");
  for (const [f, t] of Object.entries(RSF)) assert.equal(r.files[RES(f)], t, `${f}: RS's bytes`);
  assert.equal(r.files[RES("TRIAL-presence.txt")], TRIALF["trial/presence.txt"], "the moved trial's files, from OUT/trial/ (15b's lines name them there)");
  assert.equal(r.files[RES("TRIAL-exit.txt")], TRIALF["trial/exit.txt"]);
  assert.match(r.files[RES("s14-redact.txt")], new RegExp(`^redact-check: ${S14_N} item\\(s\\) checked, 0 finding\\(s\\)\\n$`), "row 22: the real redact-check on s14/, its whole output kept");
  // Q5 (f) and R73: the real layout's 22 copies, one scp per file, none with -r.
  assert.equal(r.calls.filter((c) => c.startsWith("scp: ")).length, 22, "22 copies on time (Q5 (f))");
  assert.equal(r.files[RES("RAW-SHA256SUMS")], [sumLine("raw/r1.tar.gz", RAWF["r1.tar.gz"]), sumLine("raw/trial.tar.gz", RAWF["trial.tar.gz"])].join("\n") + "\n");
  const sums = r.files[RES("SHA256SUMS")].replace(/\n$/, "").split("\n");
  for (const l of ROW20) assert.ok(sums.includes(l), `SHA256SUMS holds RS's line: ${l.slice(66)}`);
  assert.deepEqual(sums.map((l) => l.slice(66)), [...sums.map((l) => l.slice(66))].sort(), "ordinal order");
  assert.ok(!sums.some((l) => l.endsWith("  SHA256SUMS")) && sums.some((l) => l.endsWith("  RAW-SHA256SUMS")), "every file he drops but SHA256SUMS itself");
  const summary = r.files[RES("summary.txt")].split("\n");
  assert.equal(summary[0], "builds: RS build done 10 min after RS's boot; LG build done 11 min after RS's boot", "steps.log's times");
  assert.equal(summary[1], "bring-up: r1/bringup/c5.txt present; dist.txt: dist: equal to the expected list (3 files); alone.txt: alone 1: hand-made", "bring-up's three passes");
  assert.equal(summary[2], "trial P1: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0");
  assert.ok(summary.includes("trial: P1: present at both edges") && summary.includes("trial: P1 non_integer_fields 0") && summary.includes(`s14 redaction: redact-check: ${S14_N} item(s) checked, 0 finding(s)`));
  // The container's side (R4): a real unzip, then a plain sha256sum -c SHA256SUMS; RAW-SHA256SUMS against the raw folder.
  const c = r.container;
  assert.equal(c.unzip, 0, "a real unzip opens it");
  assert.deepEqual([...c.names].sort(), sums.map((l) => l.slice(66)).concat("SHA256SUMS").sort(), "one entry per file he drops, no folder entry");
  assert.ok(c.names.every((n) => !n.includes("\\") && !n.startsWith("/") && !/^[A-Za-z]:/.test(n)), "forward slashes, no absolute path");
  assert.equal(c.check.status, 0, c.check.out.join("\n"));
  assert.ok(c.check.out.every((l) => l.endsWith(": OK")) && c.check.out.length === sums.length, "every line OK");
  assert.equal(c.rawOk, true, "RAW-SHA256SUMS's lines equal the raw tarballs' hashes");
  assert.ok(r.printed.at(-2).includes(`(SHA-256 ${c.sha})`), "the printed SHA-256 is the archive's");
  const cfg = r.files["npt-run-ssh/config"].split("\n");
  for (const l of ["Host npt-rs", `  HostName ${RS}`, "  HostKeyAlias npt-rs", "Host npt-lg", `  HostName ${LG}`, "  HostKeyAlias npt-lg", "  ProxyJump npt-rs", "  User npt", "  IdentitiesOnly yes", "  ForwardAgent no", "  StrictHostKeyChecking yes", "  BatchMode yes", "  ConnectTimeout 10"]) assert.ok(cfg.includes(l), `config: ${l}`);
  // R48: both hosts, right after ConnectTimeout 10, the ruling's two lines (as commands.json records them from its words).
  const r48 = DATA.ruling_u4b2_changes.find((c) => c.ruling === "R48" && c.lines);
  assert.deepEqual(r48.lines, ["ServerAliveInterval 15", "ServerAliveCountMax 4"]);
  for (const h of ["Host npt-rs", "Host npt-lg"]) {
    const at = cfg.indexOf(h);
    const block = cfg.slice(at, cfg.findIndex((l, i) => i > at && l.startsWith("Host ")) === -1 ? cfg.length : cfg.findIndex((l, i) => i > at && l.startsWith("Host ")));
    const ct = block.indexOf("  ConnectTimeout 10");
    assert.deepEqual(block.slice(ct + 1, ct + 3), r48.lines.map((l) => `  ${l}`), `R48: ${h}'s keepalives after ConnectTimeout 10`);
  }
  assert.ok(cfg.some((l) => /^ {2}UserKnownHostsFile ".*\/\.gate\/npt-run-ssh\/known_hosts"$/.test(l)) && cfg.some((l) => /^ {2}GlobalKnownHostsFile ".*\/\.gate\/npt-run-ssh\/known_hosts"$/.test(l)), "N11: the run's known_hosts as both");
  const journal = journalOf(r);
  const sends = (...ks) => ks.flatMap((k) => [`sent ${k}`, `done ${k}`]);
  assert.deepEqual(journal.map((f) => `${f[2]} ${f[3]}`), ["start run", "done run 2 #1", "done run 3 #2", ...sends("run 7 #1", "run 10 #2", "run 10 #3", "run 12 #2", "run 13 #2", "run 14 #2", "run 15 #1", "run 15b #1", "run 16 #2"), "done run 17 #1", "done run 17b", ...sends("run 18 #1", "run 19 #1"), "done run 25"], "Done writes no stop line, and its own `done run 25` last (R42); R75's `done run 17 #1` after the ping and `done run 17b` after 'LG is free'");
  assert.equal(journal[1][4], CONFIRMED, "R26: the confirmation names the confirmed fingerprint");
  assert.equal(journal[2][4], `T0=${T0S} F=0`, "R32: T0 and the laptop's offset F, journalled first");
  assert.deepEqual(journal.filter((f, i) => i > 2 && f[2] !== "stop").map((f) => f[4]), journal.filter((f, i) => i > 2 && f[2] !== "stop").map((f) => (f[2] === "done" && f[3] !== "run 25" && f[3] !== "run 17b" ? "exit 0" : "")), "every other line keys only (a send's done line and the ping's its exit status; Done's own line and 17b's none: R42, R75)");
  for (const v of [RS, LG, S, PUBLINE, LGKEY, RSKEY.split(" ")[1]]) assert.ok(!r.files[JFILE].includes(v), `the journal holds keys only, never ${v.slice(0, 20)}`);
  // The calls: each program from the table, ssh with -F and the run's config; loadkey's key on stdin.
  assert.ok(r.calls.every((c) => /^(whoami|curl|ssh-keygen|ssh|ping|scp|node): |^(typed|screen|journal): /.test(c)), "only the table's programs");
  assert.ok(r.calls.filter((c) => c.startsWith("scp: ")).every((c) => / -F .*\/\.gate\/npt-run-ssh\/config /.test(c)), "every scp with -F and the run's config");
  assert.ok(r.calls.filter((c) => c.startsWith("node: ")).every((c) => / ?\S*\/\.gate\/npt-run\/spikes\/netcode-proof\/ops\/operator\/redact-check\.mjs /.test(` ${c.slice(6)} `)), "node runs only the frozen redact-check");
  // R81: row 2's fetch is the one ssh call with the fetch config (and the first).
  const fetchCall = (c) => / -F \S*\/\.gate\/npt-run-ssh\/fetch-config npt-fetch exit$/.test(c);
  assert.ok(fetchCall(r.calls.find((c) => c.startsWith("ssh: "))) && r.calls.filter(fetchCall).length === 1, "R81: row 2's fetch, once, before any other ssh call");
  assert.ok(r.calls.filter((c) => c.startsWith("ssh: ") && !fetchCall(c)).every((c) => / -F .*\/\.gate\/npt-run-ssh\/config /.test(c)), "every other ssh call with -F and the run's config");
  assert.ok(r.calls.includes(`ssh: -F ${r.calls.find((c) => c.startsWith("ssh: ") && !fetchCall(c)).split(" ")[2]} npt-lg ${cmd("run 10 #2")} <<< ${PUBLINE}`), "row 10 #2: the key line on stdin");
  assert.ok(r.calls.some((c) => c.includes(" -o StrictHostKeyChecking=accept-new npt-lg true")), "row 8's first use through RS");
  assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 12 #2"))).length, 1, "bring-up sent once");
  assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 13 #2"))).length, 1, "lg-boot sent once");
  for (const k of ["run 14 #2", "run 15 #1", "run 15b #1", "run 16 #2", "run 18 #1", "run 19 #1"]) assert.equal(r.calls.filter((c) => c.endsWith(cmd(k))).length, 1, `${k} sent once`);
  for (const k of ["run 14s #1", "run 19 #2"]) assert.equal(r.calls.filter((c) => c.endsWith(cmd(k))).length, 0, `${k} never sent on time`);
  // The reads, each in the context the table names: before each send in A, after it in B.
  for (const k of ["14r|row 14|none|A|none", "14r|row 14|live|B|any", "14r|row 14|ended|B|any", "14r|row 15|moved|B|any", "14r|row 15b|moved|B|any",
    "16r|row 16|none|A|none", "16r|row 16|live|B|any", "16r|row 16|ended|B|any", "18r|row 18|none|A|none", "18r|row 18|live|B|any", "18r|row 18|ended|B|any",
    "14r|row 19a|moved|A|any", "19r|row 19|none|A|none", "19r|row 19|live|B|any", "19r|row 19|ended|B|any"]) assert.ok(r.reached.includes(k), k);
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
    assert.ok(!r.calls.some((c) => c.startsWith("ssh: ") || c.startsWith("curl: ")), `${name}: no machine is touched (R81: row 2's key read is an ssh call)`);
  }
});

test("rows 1 to 11: each stop prints its row's own text; N27's outputs are saved in the results first", () => {
  const cases = [["1: the DoH read fails", "1"], ["1: rs.nt points elsewhere", "1"], ["1: two A records", "1"], ["1a: he types n", "1a"],
    ["2: no key in 15 minutes", "2"], ["2: the last two groups differ", "2"], ["2: the fingerprint unread", "2"], ["3: not RS", "3"], ["3: no boot time", "3"],
    ["3: btime not ten digits", "3"], ["3: two btime lines", "3"],
    ["3: RS's clock not ten digits", "3"], ["3: no clock line (R24's one line)", "3"], ["3: a third line", "3"],
    ["4: FAILED", "4"], ["4: not done by T0 + 45", "4"], ["5: confirmed after T0 + 15", "5"], ["6: user data differs", "6"], ["6: head differs", "6"],
    ["6: user data not base64", "6"], ["6: user data as raw text (the read before R62)", "6"], ["6: user data empty", "6"], ["6: user data unread (exit 1)", "6"],
    ["7: a key differs", "7"], ["7: the call fails", "7"], ["7: an sshd line missing", "7"], ["7: an sshd line twice, in another's place", "7"], ["7: an sshd line more", "7"], ["7: an sshd line doubled", "7"],
    ["7: no ruleset header", "7"], ["7: a rule moved from input to output", "7"], ["7: metrics_src's element missing", "7"], ["7: metrics_src holds another address", "7"],
    ["7: a ruleset line more", "7"], ["8: LG not reached", "8"], ["8: no new line", "8"],
    ["9: FAILED", "9", 0], ["9: not done by T0 + 45", "9", 0], ["9: a sudo line more", "9", 1], ["9: not lg", "9", 1], ["9: user data differs", "9", 1], ["9: user data not UTF-8", "9", 1],
    ["10: no key line", "10"], ["10: loadkey fails", "10"]];
  for (const [name, row, i = 0] of cases) stopped(name, rowText(row, i), row);
  // R91 (R1-FIX2): btime unread is exit 255 until its budget ends, so row 3 stops with x3-login, not its own text.
  // R88 (R1-FIX2): row 11 never stops; no IPv6 (`000`) is one line of summary.txt, and the run goes on to Done.
  stopped("3: btime unread", RUN.script_texts["x3-login"].text, "3");
  assert.deepEqual(summaryOf(passes("11: no IPv6")).filter((l) => l.startsWith("IPv6 fetch")), ["IPv6 fetch from LG: 000"], "row 11's one line in summary.txt");
  // N27 and row 4's last lines: saved in results\ before the stop.
  assert.match(results()["4: FAILED"].files[`${RUNF}/results/rs-steps.log`], /FAILED at line 40/);
  assert.match(results()["6: user data differs"].files[`${RUNF}/results/rs-userdata.txt`], /^--- user data, exit 0\n[\s\S]*extra: line\n--- head, exit 0\n/);
  assert.match(results()["7: a key differs"].files[`${RUNF}/results/rs-peers.txt`], /permitrootlogin yes/);
  assert.match(results()["9: a sudo line more"].files[`${RUNF}/results/lg-checks.txt`], /\/usr\/bin\/bash/);
  // R63 and R64: the saved user data is the decoded text, byte for byte the frozen file's when RS's is (its section
  // sign included); a line that does not decode is saved as received under run.userdata's heading.
  const RSY = readFileSync(join(SPIKE, "ops", "cloud-init", "rs.yaml"), "utf8");
  const LGY = readFileSync(join(SPIKE, "ops", "cloud-init", "lg.yaml"), "utf8");
  assert.ok(RSY.includes("\u00a7") && LGY.includes("\u00a7"), "the frozen files hold the section sign");
  const HEAD6 = `--- head, exit 0\nclone 0000000000000000000000000000000000000000\nbuild ${commitOf("rs.yaml")}\n`;
  const ud = (name) => results()[name].files[`${RUNF}/results/rs-userdata.txt`];
  assert.equal(ud("6: head differs"), `--- user data, exit 0\n${RSY}${HEAD6}`, "R64: the decoded text, the frozen rs.yaml's own");
  const OK6 = `--- head, exit 0\nclone ${commitOf("rs.yaml")}\nbuild ${commitOf("rs.yaml")}\n`;
  assert.equal(ud("6: user data differs"), `--- user data, exit 0\n${RSY}extra: line\n${OK6}`);
  assert.equal(ud("6: user data not base64"), `--- user data, exit 0\n${RUN.userdata.heading}\nnot base64!\n${OK6}`, "R64: the line as received, under its heading");
  assert.equal(ud("6: user data as raw text (the read before R62)"), `--- user data, exit 0\n${RUN.userdata.heading}\n${RSY}${OK6}`, "more than one line does not decode");
  assert.equal(ud("6: user data empty"), `--- user data, exit 0\n${OK6}`, "an empty user data decodes to nothing and differs (R62)");
  assert.equal(ud("6: user data unread (exit 1)"), `--- user data, exit 1\n${OK6}`, "a failed read keeps its non-zero status and the row's stop (R62)");
  const lgc = (name) => results()[name].files[`${RUNF}/results/lg-checks.txt`];
  assert.ok(lgc("9: not lg").includes(`--- run 9 #5, exit 0\n${LGY}--- run 9 #6, exit 0\n`), "R64: run 9 #5's decoded text, the frozen lg.yaml's own");
  assert.ok(lgc("9: user data differs").includes(`--- run 9 #5, exit 0\n${RSY}--- run 9 #6, exit 0\n`));
  assert.ok(lgc("9: user data not UTF-8").includes(`--- run 9 #5, exit 0\n${RUN.userdata.heading}\n${Buffer.from([0x6c, 0x67, 0xc3, 0x28, 0x0a]).toString("base64")}\n--- run 9 #6, exit 0\n`), "R63: not UTF-8 does not decode");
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
    assert.deepEqual(r.done, ON_TIME_DONE, n);
    assert.equal(r.calls.filter((c) => c.endsWith(cmd("run 12 #2"))).length, 1, `${n}: bring-up sent today (context A, not C)`);
    assert.ok(r.reached.includes("12r|row 12|none|A|none"), `${n}: 12r read in A`);
    assert.ok(r.reached.includes("13r|row 13|none|A|any"), `${n}: 13r read in A`);
    assert.equal(r.files[jfile(OTHERKEY)], `${lines.join("\n")}\n`, `${n}: the other pair's file is untouched`);
    assert.deepEqual(journalOf(r).map((f) => f[1]).filter((x, i, a) => a.indexOf(x) === i).length, 1, `${n}: this pair's file holds this start's lines only`);
  }
  stopped("old journal: confirmed late today", rowText("5"), "5");
  const c = results()["resume: 12 sent before, live then ended"];
  assert.equal(journalOf(c).slice(0, 5).map((f) => f[1]).join(" "), Array(5).fill(EARLIER).join(" "), "the same pair's restart appends to its own file");
  assert.deepEqual(journalOf(c).filter((f) => f[3] === "run 3 #2").map((f) => f[1]), [EARLIER, journalOf(c).at(-1)[1]], "R32: each start journals its own T0 and F; R25 reads the first");
});

test("R24 and R25: T0 from RS's btime; a later start whose T0 moved by more than 60 s stops with x3-reboot, within 60 s every bound counts from the first T0", () => {
  const r = stopped("3: RS restarted (T0 61 s later)", RUN.script_texts["x3-reboot"].text, "3");
  assert.ok(!r.calls.some((c) => c.endsWith(cmd("run 4 #1"))), "nothing more is read from RS");
  stopped("3: T0 61 s earlier", RUN.script_texts["x3-reboot"].text, "3");
  for (const n of ["3: T0 1 s later", "3: T0 60 s later"]) {
    const x = results()[n];
    assert.ok(x.done.includes("13"), `${n}: passes (${x.printed.at(-1)})`);
    assert.ok(x.printed.includes("RS's delete-by estimate, from its boot: 13:15. Your README's time for RS stands: by S + 3 h 55 min at the latest."), `${n}: D from the first T0`);
    assert.equal(journalOf(x).filter((f) => f[3] === "run 3 #2")[0][4], `T0=${T0S} F=0`, `${n}: the first T0 stays the first line's`);
  }
  // A first start writes its T0 and F once, after row 3's two reads.
  const o = results()["on time"];
  const at = o.calls.indexOf(`journal: done run 3 #2 T0=${T0S} F=0`);
  assert.ok(at > o.calls.findIndex((c) => c.endsWith(cmd("run 3 #2"))), "T0 journalled after btime is read");
  assert.equal(cmd("run 3 #2"), "grep btime /proc/stat; date +%s", "R32's command");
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
  const saved = results()["7: a rule moved from input to output"].files[`${RUNF}/results/rs-peers.txt`];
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
        else if (kind === "done" && key === "run 3 #2") assert.match(detail, /^T0=\d{10} F=-?\d+$/, n);
        else if (kind === "stop") assert.ok(["row stop", "x-unexpected"].includes(detail), `${n}: ${detail}`);
        else if (kind === "done" && key === "run 25") assert.equal(detail, "", `${n}: R42's done run 25, no detail`);
        else if (kind === "done" && key === "run 17b") assert.equal(detail, "", `${n}: R75's done run 17b, no detail`);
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
  assert.equal(r.files["npt-run-ssh/known_hosts"], undefined, "R43: the run's known_hosts deleted at an x-unexpected end too");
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
  // R81: row 2's own key read is an ssh call (`npt-fetch exit`); no other ssh call runs.
  assert.ok(!w.calls.some((c) => c.startsWith("ssh: ") && !c.endsWith(` ${FETCH_KEY}`)), "no machine contacted over ssh but row 2's key read: the journal fails before row 3");
  const c = results()["x: the journal is cut"];
  assert.equal(c.code, 2);
  assert.deepEqual(c.printed.slice(-2), [X_UNEXPECTED, "Last step: 2"]);
  assert.match(c.console[0], /The journal cannot be read: its last line is cut\./);
  assert.ok(!c.calls.some((x) => x.startsWith("ssh: ") && !x.endsWith(` ${FETCH_KEY}`)), "no machine contacted over ssh after an unreadable journal (row 2's key read aside, R81)");
  // No walk ends on a missing fixture: every walk's end is its own.
  for (const [n, x] of Object.entries(results())) assert.ok(!x.console.some((l) => l.startsWith("the walk has no reply")), `${n}: ${x.console.join(" ")}`);
});

// ---- U4b1: rows 14 to 19a -------------------------------------------------------------------------------------------
const SHORT_ROWS = ["20m", "21", "22", "23", "24"];
const sentCalls = (r, key) => r.calls.filter((c) => c.endsWith(cmd(key))).length;
const timeOf = (r, kind, key) => journalOf(r).find((f) => f[2] === kind && f[3] === key)?.[0];
/** A stop the short path follows (from row 12's send to row 16's call): rows 20m-24 ran on what RS holds and made the
 * results file, which the container's checks pass; then the row's own text, after the journal's line. */
function shortStop(name, id, row, text = textOf(id)) {
  const r = stopped(name, text, row);
  assert.deepEqual(r.done.slice(-5), SHORT_ROWS, `${name}: rows 20m-24 ran`);
  assert.deepEqual(r.console, [], `${name}: nothing on the console only`);
  assert.ok(sentCalls(r, "run 20m #1") >= 1, `${name}: bring-up packed on RS (20m)`);
  assert.ok(r.container && r.container.check.status === 0 && r.container.unzip === 0, `${name}: a results file the container's checks pass`);
  assert.ok(r.printed.at(-2).startsWith("Your results file: "), `${name}: the results file's line, then the text`);
  return r;
}
const RES_F = (r, f) => r.files[`${RUNF}/results/${f}`];
const summaryOf = (r) => RES_F(r, "summary.txt").replace(/\n$/, "").split("\n");
/** R41 (P7): the short path kept both raw tarballs, bring-up's (20m) and the trial's, and nothing else raw. */
function keptBoth(r) {
  assert.equal(RES_F(r, "RAW-SHA256SUMS"), [sumLine("raw/bringup.tar.gz", RAWF["bringup.tar.gz"]), sumLine("raw/trial.tar.gz", RAWF["trial.tar.gz"])].join("\n") + "\n", `${r.name}: trial.tar.gz and bringup.tar.gz in raw`);
  assert.ok(r.container.rawOk, `${r.name}: RAW-SHA256SUMS's lines are the raw files'`);
  return r;
}
/** A stop the short path does not follow: no row 20m, no results file. */
function noShortPath(r) {
  assert.ok(!r.done.includes("20m") && sentCalls(r, "run 20m #1") === 0 && r.container === null, `${r.name}: no short path`);
  return r;
}
/** A stop at row 14, 15 or 15b: row 14s kept the trial first (R16). */
function trialStop(name, id, row) {
  const r = shortStop(name, id, row);
  assert.ok(r.done.includes("14s"), `${name}: row 14s ran`);
  const at = r.calls.findIndex((c) => c.endsWith(cmd("run 14s #1")));
  assert.ok(at >= 0 && at < r.calls.length - 2, `${name}: 14s sent before the stop`);
  return r;
}
/** A text that says the rest is collected: printed, then rows 19a and 19 run, and the end of what is built (row 20). */
function goesOn(name, id) {
  const r = results()[name];
  assert.ok(r.printed.includes(textOf(id)), `${name}: ${id} printed`);
  assert.equal(r.printed.at(-1), DONE, `${name}: on to Done`);
  assert.equal(r.code, 0, name);
  assert.ok(r.done.includes("19a") && r.done.includes("19"), `${name}: 19a and 19 ran`);
  return r;
}
/** A miss path (C4; set 2): M1 and M2 stop with their text after the short path (rows 20m-24), the gate's row the last
 * step, and collect not run; M3 prints its text once and goes on to Done, rows 19a and 19 as after a normal end, row
 * 18 not passed. No send of the gate's row after the gate, and the gate is not done. */
function missed(name, gate, path, notSent) {
  const r = results()[name];
  assert.ok(r, `a walk named ${name}`);
  const text = RUN.paths[path].text;
  assert.equal(sentCalls(r, notSent), 0, `${name}: ${notSent} not sent`);
  assert.ok(!r.done.includes(gate), `${name}: the gate ${gate} missed`);
  if (path === "M3") {
    passes(name);
    assert.equal(r.printed.filter((l) => l === text).length, 1, `${name}: M3's text, once`);
    assert.ok(r.done.includes("19a") && r.done.includes("19") && !r.done.includes("18"), `${name}: rows 19a and 19 as after a normal end`);
    return r;
  }
  shortStop(name, null, gate, text);
  assert.ok(sentCalls(r, "run 19 #1") === 0 && sentCalls(r, "run 19 #2") === 0, `${name}: collect not run (N23)`);
  return r;
}
const passes = (name) => { const r = results()[name]; assert.equal(r.printed.at(-1), DONE, `${name}: ${r.printed.at(-1)} ${r.console.join(" ")}`); assert.equal(r.code, 0, name); assert.ok(r.done.includes("25"), name); return r; };

test("rows 14, 15 and 15b: every stop prints its text after row 14s kept the trial (R16), and the console names the short path; C5's P1 trip wins over any other failure", () => {
  for (const [n, id] of [["14: another block runs", "x14-busy"], ["14: none after the send", "x14-cnr"], ["14: live past 25 min", "x14-cut"], ["14: unread", "x14-cnr"],
    ["14: unread after the send", "x14-cnr"], ["14: cut after the send", "x14-other"], ["14: P1 trip", "x14-p1"], ["14: P1 trip beside another failure", "x14-p1"],
    ["14: the probe exited non-zero", "x14-other"], ["14: a presence line holds INVALID", "x14-other"], ["14: INVALID-presence.txt beside it", "x14-other"],
    ["14: a presence edge line missing", "x14-other"], ["14: no report P1 line", "x14-other"], ["14: P1's rise unread", "x14-other"], ["14: two attempts at the trial", "x14-other"],
    ["14: cut before any send (A)", "x14-cut"], ["14: move-cut before any send (A)", "x14-movecut"], ["resume: 14 sent before, none", "x14-cnr"],
    ["resume: 14 sent before, live past its 25 min", "x14-cut"], ["resume: 14 sent before, cut", "x14-cut"], ["resume: 14 sent before, move-cut", "x14-movecut"],
    ["resume: 14 sent before, unread", "x14-cnr"], ["14s: the trial cannot be packed", "x14-p1"], ["14s: RS unread", "x14-p1"]]) trialStop(n, id, "14");
  for (const [n, id] of [["15: the read finds the trial not moved", "x15"], ["15: the move cut", "x15"], ["15: a trial file left in probe", "x15"], ["15: no trial/presence.txt", "x15"],
    ["15: live after the move", "x14-cnr"], ["15: cut after the move", "x14-cnr"], ["15: none after the move", "x14-cnr"], ["15: unread after the move", "x14-cnr"],
    ["resume: 15 sent before, the trial not moved", "x15"]]) trialStop(n, id, "15");
  for (const n of ["15b: the tar fails", "15b: two lines of three", "15b: no trial.tar.gz"]) trialStop(n, "x15b", "15b");
  for (const a of ["move-cut", "live", "cut", "ended", "none", "unread"]) {
    trialStop(`15b: ${a} after the tar`, "x14-cnr", "15b");
    trialStop(a === "unread" ? "resume: 15b sent before, unread" : `resume: 15b sent before, then ${a}`, "x14-cnr", "15b");
  }
  // Row 14's limits: 25 min from this start's send (09:25:30), then 14s's 5 more while the trial still runs; a trial
  // that ended is packed at once. In C the 25 min count from the journal's send (10:25).
  const live = results()["14: live past 25 min"];
  assert.equal(live.end, "2026-12-08T09:55:30Z");
  assert.deepEqual([live.kept.Read, live.kept.Packed, live.kept.Cut], [true, true, true], "packed as it is and named cut");
  assert.equal(results()["resume: 14 sent before, live past its 25 min"].end, "2026-12-08T10:55:00Z");
  const p1 = results()["14: P1 trip"];
  assert.deepEqual([p1.kept.Read, p1.kept.Packed, p1.kept.Cut], [true, true, false], "an ended trial: packed at once");
  assert.equal(p1.end, "2026-12-08T09:25:30Z", "no wait at 14s");
  assert.deepEqual(results()["14s: the trial cannot be packed"].kept.Packed, false, "no tarball line: named, not a stop of its own");
  const un = results()["14s: RS unread"];
  assert.deepEqual([un.kept.Read, un.kept.Packed], [false, false]);
  assert.equal(un.end, "2026-12-08T09:30:30Z", "14s's could-not-read retried every 30 s while the next try starts within 5 minutes of the first (09:25:30)");
  assert.equal(results()["14: another block runs"].end, "2026-12-08T09:30:30Z", "any-block live: 5 minutes from the first read");
  // Never sent twice: the trial and the move, once each; none after this start's send stops.
  for (const n of ["14: none after the send", "resume: 14 sent before, none"]) assert.ok(sentCalls(results()[n], "run 14 #2") <= 1, n);
  assert.equal(sentCalls(results()["resume: 14 sent before, none"], "run 14 #2"), 0, "C: never again");
  assert.equal(sentCalls(results()["resume: 15 sent before, the trial not moved"], "run 15 #1"), 0, "row 15 never again (the builder's reading)");
});

test("rows 14, 15 and 15b pass: a busy RS waited on, then the gate checked again before the send (R12); a trial found live, ended or moved before any send; a resume reads C and re-sends only 15b, once", () => {
  for (const n of ["14: another block ends", "14: live before any send (A)", "14: ended before any send (A)", "14: moved before any send (A)",
    "resume: 14 sent before, live then ended", "resume: 14 sent before, ended", "resume: 15 sent before, moved", "resume: 15b sent before, moved"]) passes(n);
  const busy = results()["14: another block ends"];
  const gate = busy.calls.findIndex((c) => c.endsWith(cmd("run 14 #2")));
  assert.ok(busy.waits.slice(0, 3).filter((w) => w === 30).length >= 2 && gate > 0, "two busy waits, then the send");
  assert.equal(sentCalls(results()["14: moved before any send (A)"], "run 15 #1"), 0, "moved: rows 14 and 15 done");
  assert.equal(sentCalls(results()["resume: 14 sent before, ended"], "run 14 #2"), 0, "C ended: the trial is not sent again");
  assert.equal(sentCalls(results()["resume: 14 sent before, ended"], "run 15 #1"), 1, "the move, sent once (A for row 15)");
  const r15b = results()["resume: 15b sent before, moved"];
  assert.deepEqual([sentCalls(r15b, "run 14 #2"), sentCalls(r15b, "run 15 #1"), sentCalls(r15b, "run 15b #1")], [0, 0, 1], "only 15b is re-runnable: sent again, once");
  assert.ok(r15b.reached.includes("14r|row 15b|moved|C|any") && r15b.reached.includes("14r|row 15b|moved|B|any"));
  assert.deepEqual(results()["on time"].sums, SUMS15B, "RS's three SHA-256 lines kept for row 21 (N13)");
});

test("row 16 and its rows 17 and 17b: a stop before the chain runs takes the short path; past D - 0:20 its x16-limit takes it too (R41); a cut collects the rest without the bites (R20); a stopped server block is a summary line; LG is free once the ping has run", () => {
  for (const [n, id] of [["16: another block runs", "x16-busy"], ["16: the call refused", "x16-call"], ["16: none after an exit-0 call", "x16-cnr"], ["16: unread", "x16-cnr"],
    ["16: unread after the call", "x16-cnr"], ["resume: 16 sent before, none", "x16-cnr"], ["resume: 16 sent before, unread", "x16-cnr"]]) {
    const r = shortStop(n, id, "16");
    assert.ok(!r.done.includes("14s"), `${n}: no 14s after the trial was packed`);
  }
  const lim = shortStop("16: live past D - 0:20", "x16-limit", "16");
  keptBoth(lim);
  assert.equal(lim.end, "2026-12-08T12:55:00Z", "D - 0:20");
  assert.equal(results()["16: unread"].end, "2026-12-08T12:55:00Z", "could-not-read retried inside the cell's limit, D - 0:20");
  for (const n of ["16: cut after the call", "16: cut before any send (A)", "resume: 16 sent before, cut"]) {
    const r = goesOn(n, "x16-cut");
    assert.ok(!r.done.includes("18a") && !r.done.includes("18"), `${n}: no bites`);
    assert.equal(sentCalls(r, "run 18 #1"), 0, `${n}: the bites not called`);
  }
  for (const n of ["16: another block ends", "16: the chain's child before its exec", "16: ended before any send (A)", "16: live before any send (A)",
    "resume: 16 sent before, live then ended", "resume: 16 sent before, ended", "16: a server block stopped", "16: chain-status unread",
    "16: the LG blocks busy until the chain ends", "17: the ping fails"]) passes(n);
  assert.equal(sentCalls(results()["resume: 16 sent before, ended"], "run 16 #2"), 0, "C: the chain is not sent again");
  const stoppedBlock = results()["16: a server block stopped"];
  assert.equal(stoppedBlock.printed.filter((l) => l === RUN.lines["16"]).length, 1, "the summary line, once");
  const noStatus = results()["16: chain-status unread"];
  assert.ok(!noStatus.calls.some((c) => c.startsWith("ping: ")) && !noStatus.printed.includes(RUN.lines["17b"]), "no chain-status read: no ping and no LG is free (the builder's reading)");
  const late = results()["16: the LG blocks busy until the chain ends"];
  const status = late.calls.map((c, i) => [c, i]).filter(([c]) => c.endsWith(cmd("run 16 #3"))).map(([, i]) => i);
  assert.equal(status.length, 5);
  assert.ok(late.calls.findIndex((c) => c.startsWith("ping: ")) > status[4], "the ping after the chain's end, when the LG blocks first read done");
  const noPing = results()["17: the ping fails"];
  assert.equal(noPing.files[`${RUNF}/results/laptop-ping.txt`], "--- ping.exe -n 100 to LG, exit 1\n", "no stop: the exit kept, no lines");
  assert.ok(noPing.printed.includes(RUN.lines["17b"]), "LG is free once the ping has run, whatever it found");
});

test("row 18: a busy RS stops; a chain past its limit stops after the short path (R41); the call refused, none, could-not-read and a cut print their text and collect the rest; a resume reads C and never calls the bites again", () => {
  stopped("18: another block runs", textOf("x18-busy"), "18");
  noShortPath(stopped("18: another block runs", textOf("x18-busy"), "18"));
  const lim = shortStop("18: live past 15 min", "x18-limit", "18");
  keptBoth(lim);
  assert.equal(timeOf(lim, "sent", "run 18 #1"), "2026-12-08T09:28:30Z");
  assert.equal(lim.end, "2026-12-08T09:43:30Z", "15 min after the call");
  for (const [n, id] of [["18: the call refused", "x18-call"], ["18: none after an exit-0 call", "x18-cnr"], ["18: cut after the call", "x18-cut"], ["18: unread", "x18-cnr"],
    ["18: unread after the call", "x18-cnr"], ["18: cut before any send (A)", "x18-cut"], ["resume: 18 sent before, none", "x18-cnr"], ["resume: 18 sent before, cut", "x18-cut"],
    ["resume: 18 sent before, unread", "x18-cnr"]]) {
    const r = goesOn(n, id);
    assert.ok(!r.done.includes("18"), `${n}: row 18 not passed`);
  }
  for (const n of ["18: another block ends", "18: the chain's child before its exec", "18: ended before any send (A)", "18: live before any send (A)",
    "resume: 18 sent before, live then ended", "resume: 18 sent before, ended"]) passes(n);
  assert.equal(sentCalls(results()["resume: 18 sent before, none"], "run 18 #1"), 0, "C none: never again");
});

test("row 19a: R9's allow-list on 14r read again, before collect; any other answer stops with x19a after the short path (R41), could-not-read with x19a-cnr (X14-19A) without it; its context is collect's", () => {
  for (const n of ["19a: a trial file left", "19a: a folder in probe", "19a: three attempts", "19a: move-cut (A)", "19a: live (A)", "19a: cut (A)", "19a: ended (A)", "19a: none (A)"]) {
    const r = shortStop(n, "x19a", "19a");
    keptBoth(r);
    assert.equal(sentCalls(r, "run 19 #1"), 0, `${n}: collect not run`);
  }
  for (const a of ["move-cut", "live", "cut", "ended", "none"]) keptBoth(shortStop(`resume: 19 sent before, 19a ${a}`, "x19a", "19a"));
  noShortPath(stopped("19a: unread", textOf("x19a-cnr"), "19a"));
  noShortPath(stopped("resume: 19 sent before, 19a unread", textOf("x19a-cnr"), "19a"));
  for (const n of ["19a: one attempt passes (R9: attempts 1 or 2)", "resume: 19 sent before, 19a passes, collect ended"]) passes(n);
  assert.ok(results()["resume: 19 sent before, 19a passes, collect ended"].reached.includes("14r|row 19a|moved|C|any"));
});

test("row 19: collect sent once, polled until D - 0:03 (R31); after a cut, R14's one re-run, only with run-collect-2.out absent, any-block none and now at most D - 0:20; x19 then takes the short path (R41), x19-busy and x19-cnr do not", () => {
  noShortPath(stopped("19: another block runs", textOf("x19-busy"), "19"));
  for (const n of ["19: none after the send", "19: unread", "19: unread after the send", "resume: 19 sent before, none", "resume: 19 sent before, unread"]) noShortPath(stopped(n, textOf("x19-cnr"), "19"));
  assert.equal(results()["19: unread"].end, "2026-12-08T13:12:00Z", "could-not-read retried inside the cell's limit, D - 0:03 (R31)");
  for (const n of ["19: cut after the re-run", "19: cut with another block live", "resume: 19 sent before, cut too late for a re-run"]) keptBoth(shortStop(n, "x19", "19"));
  assert.equal(sentCalls(results()["19: cut after the re-run"], "run 19 #2"), 1, "the re-run, once");
  assert.equal(sentCalls(results()["19: cut with another block live"], "run 19 #2"), 0);
  assert.equal(sentCalls(results()["resume: 19 sent before, cut too late for a re-run"], "run 19 #2"), 0, "12:56 is past D - 0:20");
  for (const n of ["19: another block ends", "19: cut, re-run once, ended", "19: cut, its tarball line empty, re-run", "19: ended on judge.txt's own time (R13)",
    "19: cut before any send (A)", "19: ended before any send (A)", "19: live before any send (A)", "resume: 19 sent before, live then ended", "resume: 19 sent before, cut, re-run"]) passes(n);
  const rerun = results()["19: cut, re-run once, ended"];
  assert.deepEqual([sentCalls(rerun, "run 19 #1"), sentCalls(rerun, "run 19 #2")], [1, 1]);
  const a = results()["19: cut before any send (A)"];
  assert.deepEqual([sentCalls(a, "run 19 #1"), sentCalls(a, "run 19 #2")], [0, 1], "a cut found before any send: R14's re-run, never the first call");
  assert.equal(sentCalls(results()["resume: 19 sent before, live then ended"], "run 19 #1"), 0, "C: collect not sent again");
});

test("the fit gates (C4): 14a, 16a and 18a each miss on their D bound, 14a and 16a on E's too; R12's gate checked again after a wait; M1 and M2 stop after the short path (bring-up packed by 20m, M2 with row 15b's trial tarball), M3 prints its text and goes on to Done without the bites; each in every state its gate meets, and again on a start after it", () => {
  for (const n of ["14a: past D - 2:30", "14a: past E - 1:25", "true clock: the trial gate at D - 2:25", "14a: past D - 2:30 after a busy wait (R12)", "resume after M1: M1 again"]) {
    const r = missed(n, "14a", "M1", "run 14 #2");
    assert.equal(RES_F(r, "RAW-SHA256SUMS"), `${sumLine("raw/bringup.tar.gz", RAWF["bringup.tar.gz"])}\n`, `${n}: bring-up's tarball only, before any trial`);
    assert.ok(!r.done.includes("14s") && sentCalls(r, "run 14s #1") === 0, `${n}: no trial to keep`);
    assert.ok(!summaryOf(r).some((l) => l.startsWith("trial: ")) && RES_F(r, "TRIAL-presence.txt") === undefined, `${n}: no trial named or copied`);
    assert.equal(RES_F(r, "bringup/facts.txt"), RSF["bringup/facts.txt"]);
  }
  assert.equal(results()["14a: past D - 2:30 after a busy wait (R12)"].end, "2026-12-08T10:45:30Z", "the gate read after three busy waits");
  passes("14a: at D - 2:30");
  const r12 = missed("16a: past E - 1:00 after a wait (R12)", "16a", "M2", "run 16 #2");
  assert.equal(r12.end, "2026-12-08T11:05:30Z", "the gate read after the busy waits");
  assert.equal(r12.reached.filter((k) => k === "16r|row 16|none|A|live").length, 4, "four busy reads, then none, then the gate");
  for (const n of ["16a: past E - 1:00 after a wait (R12)", "16a: the laptop slept through the trial", "16a: a restart after 15b, past D - 2:00 (C)", "resume after M2: M2 again"]) {
    const r = keptBoth(missed(n, "16a", "M2", "run 16 #2"));
    assert.equal(RES_F(r, "TRIAL-presence.txt"), TRIALF["trial/presence.txt"], `${n}: the trial's files, from where 15b's lines name them`);
  }
  for (const n of ["18a: the server chain ends after D - 0:30", "18a: past D - 0:30 by one poll (A)", "18a: past D - 0:30 after a busy wait (R12)", "resume after M3: the bites never sent, collect sent before, M3 again"]) {
    const r = missed(n, "18a", "M3", "run 18 #1");
    assert.ok(r.container.check.status === 0 && RES_F(r, "RAW-SHA256SUMS").split("\n").filter(Boolean).length === 2, `${n}: rows 20 to 24 as after a normal end`);
  }
  assert.equal(timeOf(results()["18a: past D - 0:30 by one poll (A)"], "sent", "run 19 #1"), "2026-12-08T12:45:30Z", "collect sent at the gate's miss");
  for (const n of ["resume after M1: M1 again", "resume after M2: M2 again"]) assert.equal(sentCalls(results()[n], "run 20m #1"), 1, `${n}: row 20m sent again by this start (P10)`);
  assert.ok(results()["16a: a restart after 15b, past D - 2:00 (C)"].reached.includes("14r|row 15b|moved|C|any"));
});

// The boundary walk (U4b1's brief; R31, "Ruling: U4b1's points"): the bites sent at D - 0:30 exactly, the bites taking
// R1:43's 0.10 h (6 min), then collect; 19r's live limit is D - 0:03.
test("the boundary walk (R31): the bites sent at D - 0:30 (12:45) and collect on its 15-minute figure end inside 19r's D - 0:03 and go on; collect 7 minutes over its figure is still live at D - 0:03 (13:12) and stops with x19, after the short path (R41)", () => {
  const r = passes("boundary: bites at D - 0:30, collect 15 min");
  assert.equal(timeOf(r, "sent", "run 18 #1"), "2026-12-08T12:45:00Z", "the bites at D - 0:30, the gate's own bound");
  assert.equal(timeOf(r, "sent", "run 19 #1"), "2026-12-08T12:51:00Z");
  assert.equal(r.end, "2026-12-08T13:06:00Z", "collect's end read at D - 0:09");
  assert.ok(r.done.includes("18a") && r.done.includes("18") && r.done.includes("19a") && r.done.includes("19"));
  const over = shortStop("boundary: collect 7 minutes over its figure", "x19", "19");
  keptBoth(over);
  assert.equal(timeOf(over, "sent", "run 19 #1"), "2026-12-08T12:51:00Z");
  assert.equal(over.end, "2026-12-08T13:12:00Z", "D - 0:03");
  const p = passes("boundary: bites at D - 0:31, collect 15 min");
  assert.equal(timeOf(p, "sent", "run 18 #1"), "2026-12-08T12:44:00Z");
  assert.equal(p.end, "2026-12-08T13:05:00Z");
});

// The laptop 10 minutes slow against RS (U4b1's walks): R32's read of RS's clock at row 3 now stops each.
test("the laptop 10 minutes slow (R32, R33): each of U4b1's slow-laptop walks now stops at row 3 with x3-clock's slow form, m = 10, its journal line first and nothing sent; the true-clock twin still takes path M1 at 14a", () => {
  for (const n of ["slow laptop: on time", "slow laptop: confirmed at true T0 + 0:22", "slow laptop: the trial gate at true D - 2:25"]) {
    const r = stopped(n, clock("x3-clock-slow", 10), "3");
    assert.equal(journalOf(r).filter((f) => f[3] === "run 3 #2").at(-1)[4], `T0=${T0S} F=-600`, `${n}: T0 and F journalled before the stop`);
    assert.ok(!r.calls.some((c) => c.startsWith("journal: sent ")), `${n}: nothing sent`);
  }
  missed("true clock: the trial gate at D - 2:25", "14a", "M1", "run 14 #2");
});

test("R32, R33 and R34: row 3 reads RS's clock in the same call; F journalled first as T0=<s> F=<F>; |F| above 60 s stops with x3-clock (fast or slow, m rounded up), at most 60 s passes; a restart after x3-clock meets context A and goes on; row 5 judges the first confirmation at its true time, less its own start's F", () => {
  for (const [n, id, m, f] of [["3: the laptop 61 s fast", "x3-clock-fast", 2, 61], ["3: the laptop 61 s slow", "x3-clock-slow", 2, -61], ["3: the laptop 601 s fast", "x3-clock-fast", 11, 601]]) {
    const r = stopped(n, clock(id, m), "3");
    assert.deepEqual(journalOf(r).slice(-2).map((x) => `${x[2]} ${x[3]} ${x[4]}`), [`done run 3 #2 T0=${T0S} F=${f}`, "stop run 3 row stop"], `${n}: the journal line, then the stop`);
  }
  assert.match(clock("x3-clock-fast", 2), /2 minutes fast against the test server's\..*take 2 minutes off them\./);
  assert.match(clock("x3-clock-slow", 2), /2 minutes slow against the test server's\..*add 2 minutes to them\./);
  for (const [n, f] of [["3: the laptop 60 s slow", -60], ["3: the laptop 30 s fast", 30]]) {
    const r = passes(n);
    assert.equal(journalOf(r)[2][4], `T0=${T0S} F=${f}`, n);
  }
  // R32's real output: two lines, btime then RS's epoch; T0 19:45:22 UTC, F +30 s (the walk's day; E is 09:22's, so
  // the walk ends at 14a's gate, which is not this test's).
  assert.deepEqual(ROW3_REAL, ["btime 1796759122", "1796759396"]);
  const real = results()["3: R32's real output, the laptop 30 s ahead"];
  assert.ok(real.done.includes("3") && real.done.includes("5"), `rows 3 and 5 pass: ${real.printed.at(-1)}`);
  assert.equal(journalOf(real)[2][4], "T0=1796759122 F=30");
  assert.ok(real.printed.includes("RS's delete-by estimate, from its boot: 23:40. Your README's time for RS stands: by S + 3 h 55 min at the latest."), "D from the real btime");
  // A restart after x3-clock: nothing had been sent, so every step meets context A; its earlier confirmation (09:37 by a
  // clock 10 min fast) is judged at 09:27.
  const re = results()["3: a restart after x3-clock"];
  assert.deepEqual(re.done, ON_TIME_DONE);
  for (const k of ["12r|row 12|none|A|none", "14r|row 14|none|A|none", "16r|row 16|none|A|none", "19r|row 19|none|A|none"]) assert.ok(re.reached.includes(k), k);
  stopped("5: confirmed under a slow clock, late in true time (R34)", rowText("5"), "5");
  passes("5: the confirming start journalled no F, this start's stands in (R34)");
});

test("the computed checks of R31-R38 in the data: 19r's limit D - 0:03 in reads.decide and reads.limits; 18r's could-not-read collects (R36) and R23's rules carry its line; N12's words (R37); R35's README step; N1's list with whoami.exe and PING.EXE (R38)", () => {
  assert.equal(DATA.reads.limits.live["19r"], "until D - 0:03");
  for (const e of DECIDE.filter((x) => x.read === "19r" && x.answer === "live")) assert.equal(e.action, "poll until D - 0:03; at the limit stop `x19`");
  for (const e of DECIDE.filter((x) => x.read === "18r" && x.answer === "could-not-read")) assert.match(e.action, /, then `x18-cnr`, rows 19a-24; no stop \(R36\)$/);
  assert.equal(DATA.reads.ruled.filter((l) => l.startsWith("**R36 ") && l.endsWith("For 18r, could-not-read at its limit prints `x18-cnr` and goes on to rows 19a-24; it is no stop.")).length, 1, "R36's line in the reads' rules (R41's follows it: hand-back 3)");
  assert.match(ROWS.n_ids.find((n) => n.id === "N12").what, /^The clock reads \(C1, R24, R32\): RS's `btime` \(run 3 #2\) gives T0 and D, and RS's `date \+%s` in the same call gives the laptop's offset F;/);
  assert.deepEqual(ROWS.readme_steps.map((x) => [x.ruling, x.before]), [["R35", "create LG"]]);
  assert.deepEqual(RUN.signed.slice(-2), ["whoami.exe", "PING.EXE"]);
  for (const name of RUN.signed) assert.ok(results()["on time"].done.includes("0"), `${name}: row 0 checks it, by its full path`);
});
// ---- U4b2: rows 20 to 25 and the short path -----------------------------------------------------------------------
test("rows 20 to 25: a file RS lacks is named in the summary and the run goes on; no s14/ skips row 22's redaction, named; RS unread at row 20 stops with x20-cnr and no short path (R44); Done journals `done run 25` (R42) and deletes the run's known_hosts", () => {
  const ws = passes("20: ws_split.txt missing on RS");
  assert.ok(summaryOf(ws).includes("missing on RS: ds-selftest/ws_split.txt"));
  assert.equal(RES_F(ws, "ds-selftest/ws_split.txt"), undefined, "not copied");
  assert.equal(ws.container.check.status, 0);
  const no14 = passes("20: no s14/ on RS");
  assert.ok(summaryOf(no14).includes("missing on RS: s14/") && summaryOf(no14).includes("s14 redaction: skipped, no s14/ was copied"));
  assert.equal(RES_F(no14, "s14-redact.txt"), undefined);
  const x20 = RUN.rows["20"].find((t) => t.id === "x20-cnr");
  assert.equal(x20.text, DATA.rows["run 20"].stop_texts[0].full, "R44's text: row 20's stop cell");
  const un = noShortPath(stopped("20: RS unread", x20.text, "20"));
  assert.deepEqual(un.console, [], "a row's own stop, never x-unexpected");
  assert.equal(un.container, null, "no results file");
  assert.equal(un.end, "2026-12-08T09:35:30Z", "retried every 30 s for 5 minutes");
  assert.ok(!un.calls.some((c) => c.startsWith("scp: ")), "nothing copied without RS's lines");
  assert.equal(results()["on time"].files["npt-run-ssh/known_hosts"], undefined, "row 25: the run's known_hosts deleted (T10)");
  const done = results()["on time"].calls;
  assert.deepEqual(done.slice(-2), ["journal: done run 25 ", `screen: ${DONE}`], "R42: Done's journal line, then its text");
  assert.ok(results()["on time"].files["npt-run-ssh/config"], "the config stays (the key's files are his: T11)");
});

test("row 21: each copy checked against RS's line (N13 for the trial's tarball); a copy that differs, or an scp that fails (RS deleted mid-copy), stops with row 21's text, once R49's 5 minutes of copies again are spent, and makes no results file", () => {
  for (const n of ["21: a copied file differs from RS's line", "21: r1.tar.gz differs from collect's line", "21: trial.tar.gz differs from 15b's line (N13)", "21: TRIAL-exit.txt differs from 15b's line", "21: scp fails (RS deleted mid-copy)"]) {
    const r = stopped(n, rowText("21"), "21");
    assert.equal(r.container, null, `${n}: no results file`);
    assert.ok(!r.calls.some((c) => c.startsWith("node: ")), `${n}: no redaction after it`);
  }
});

test("rows 22 and 23: the real frozen redact-check; an address planted in s14/ stops row 22 (no VM list), one planted in collect/ stops row 23 (--vms); node exiting other than 0 or 1 is an error no row handles; an earlier row 7 stop's rs-peers.txt (LG's address) passes and is sent", () => {
  const s14 = stopped("22: an address planted in s14/", rowText("22"), "22");
  assert.match(RES_F(s14, "s14-redact.txt"), new RegExp(`client-run2\\.json:1:\\d+: .*\\nredact-check: ${S14_N} item\\(s\\) checked, 1 finding\\(s\\)\\n$`), "its whole output kept");
  assert.ok(!RES_F(s14, "s14-redact.txt").includes(PLANTED), "the finding masked");
  assert.equal(s14.container, null);
  const c = stopped("23: an address planted in collect/", rowText("23"), "23");
  assert.equal(c.container, null);
  assert.ok(c.calls.some((x) => x.startsWith("node: ") && x.includes(" --vms ")), "row 23 with the run's vms.txt");
  const two = results()["23: node exits 2 (an error no row handles)"];
  assert.deepEqual([two.code, two.printed.at(-1), two.console[0]], [2, "Last step: 22", "redact-check exited 2."]);
  const peers = passes("23: an earlier row 7 stop's rs-peers.txt passes");
  assert.ok(RES_F(peers, "rs-peers.txt").includes(LG) && RES_F(peers, "SHA256SUMS").includes("  rs-peers.txt\n"), "kept and listed (C8 (f), N27)");
  assert.ok(peers.container.names.includes("rs-peers.txt") && peers.container.check.status === 0);
});

// "Ruling: the saved outputs and row 23": the walks' VMs are documentation addresses, which redact-check always admits,
// so the ruling's reading is shown on the real frozen tool with a public address standing for LG's.
test("the saved outputs (its ruling): the real frozen redact-check with --vms admits the run's own VM address in rs-peers.txt, and without the list finds it", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-peers-"));
  try {
    mkdirSync(join(dir, "results"));
    writeFileSync(join(dir, "results", "rs-peers.txt"), `peers: metrics_src {${PLANTED}}; PermitOpen ${PLANTED}:22; sshd -t ok; reloaded\n`);
    writeFileSync(join(dir, "vms.txt"), `# the two kept addresses\n${PLANTED}\n${RS}\n`);
    const tool = join(SPIKE, "ops", "operator", "redact-check.mjs");
    const withVms = spawnSync(process.execPath, [tool, "--vms", join(dir, "vms.txt"), join(dir, "results")], { encoding: "utf8" });
    const without = spawnSync(process.execPath, [tool, join(dir, "results")], { encoding: "utf8" });
    assert.equal(withVms.status, 0, withVms.stdout);
    assert.equal(without.status, 1, without.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("row 24: the results file cannot be written stops with row 24's text; the archive's entries are forward-slash relative names a real unzip opens", () => {
  const r = stopped("24: the results file cannot be written", rowText("24"), "24");
  const stale = passes("24: an earlier start's SHA256SUMS and summary in the results");
  assert.ok(!RES_F(stale, "SHA256SUMS").includes("  SHA256SUMS\n") && stale.container.check.status === 0 && RES_F(stale, "summary.txt") !== "stale\n", "rewritten, and never listing itself");
  assert.ok(RES_F(r, "SHA256SUMS"), "SHA256SUMS was made before the archive");
  for (const n of ["on time", "20: ws_split.txt missing on RS", "23: an earlier row 7 stop's rs-peers.txt passes"]) {
    const c = results()[n].container;
    assert.ok(c.names.every((x) => /^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(x) && !x.includes("\\")), `${n}: ${c.names.join(" ")}`);
  }
});

test("the short path (rows 20m-24 after every stop from row 12's send to row 16's call): bring-up packed on RS and copied with the trial's tarball where one was made, RAW-SHA256SUMS holding their lines, a results file the container's checks pass, then the stop's own text; a copy failing on it prints the stop's text, then row 21's", () => {
  const c5 = shortStop("12: C5, then the short path", null, "12", rowText("12", 0));
  assert.equal(RES_F(c5, "RAW-SHA256SUMS"), `${sumLine("raw/bringup.tar.gz", RAWF["bringup.tar.gz"])}\n`, "bring-up's tarball only: no trial was made");
  assert.equal(RES_F(c5, "bringup/facts.txt"), RSF["bringup/facts.txt"]);
  assert.ok(c5.container.rawOk);
  const p1 = shortStop("20m: bring-up could not be packed", "x14-p1", "14");
  assert.ok(summaryOf(p1).includes("bring-up: could not be packed"));
  assert.equal(RES_F(p1, "RAW-SHA256SUMS"), `${sumLine("raw/trial.tar.gz", RAWF["trial.tar.gz"])}\n`, "14s's trial tarball (N13)");
  assert.equal(RES_F(p1, "TRIAL-presence.txt"), RSF["probe/presence.txt"], "the trial not moved: its files from OUT/r1/probe/, where 14s's lines name them (R17)");
  assert.ok(summaryOf(p1).includes("s14 redaction: skipped, no s14/ was copied"));
  const un = shortStop("20m: RS unread on the short path", "x14-p1", "14");
  assert.equal(sentCalls(un, "run 20m #1"), 11, "20m re-sent every 30 s while the next try starts within 5 minutes (R21)");
  for (const n of ["12: C5, then the short path", "20m: bring-up could not be packed"]) assert.equal(sentCalls(results()[n], "run 20m #1"), 1, n);
  assert.ok(summaryOf(un).includes("bring-up: RS could not be read, so it could not be packed") && summaryOf(un).includes("missing on RS: bringup/facts.txt"));
  const both = stopped("21: the short path's copy differs", rowText("21"), "21");
  assert.equal(both.printed.at(-2), textOf("x14-p1"), "the stop's own text first, then row 21's");
  // Every short-path stop of rows 14 to 16 (the walks above) made its results file.
  const P1 = results()["14: P1 trip"];
  assert.equal(RES_F(P1, "RAW-SHA256SUMS"), [sumLine("raw/bringup.tar.gz", RAWF["bringup.tar.gz"]), sumLine("raw/trial.tar.gz", RAWF["trial.tar.gz"])].join("\n") + "\n", "RAW-SHA256SUMS: three lines on the short paths at most (R4, R22)");
  assert.ok(!Object.keys(P1.files).some((f) => f.endsWith("raw/r1.tar.gz")), "no collect: no r1.tar.gz");
});


test("computed from the data: every printed stop text of rows 0 to 25, of the reads 10r to 19r and of paths M1 to M3, and every line rows 16 and 17b print, is printed by some walk; every applying decide entry of those reads is reached (10r's C entries aside: no start meets them); every kept row of rows 0 to 25 runs in a walk that passes it", () => {
  const all = Object.values(results());
  const printed = all.flatMap((r) => r.printed);
  const ROW_IDS = ["0", "1", "1a", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14a", "14", "14s", "15", "15b", "16a", "16", "17", "17b", "18a", "18", "19a", "19", "20", "20m", "21", "22", "23", "24", "25"];
  const READ_IDS = ["10r", "12r", "13r", "14r", "16r", "18r", "19r"];
  const texts = [];
  for (const id of [...ROW_IDS, ...READ_IDS]) {
    for (const t of DATA.rows[`run ${id}`].stop_texts.filter((x) => x.role === "printed" || x.role === "summary line")) texts.push([id, t.full]);
  }
  for (const id of ["path M1", "path M2", "path M3"]) for (const t of DATA.rows[id].stop_texts.filter((x) => x.role === "printed")) texts.push([id, t.full]);
  assert.ok(texts.length >= 40, `printed texts: ${texts.length}`);
  for (const [id, t] of texts) {
    const parts = t.split(/<[^<>]+>/).map((p) => p.trim()).filter(Boolean);
    assert.ok(printed.some((l) => parts.every((p) => l.includes(p))), `row ${id}'s text is printed by a walk: ${t}`);
  }
  // Every text the reads' entries name, the script's own texts (x-unexpected, R25's x3-reboot) and run.embed's lines.
  for (const e of DECIDE.filter((x) => READ_IDS.includes(x.read) && x.applies)) for (const id of e.texts) assert.ok(printed.includes(textOf(id)), `${id} is printed by a walk`);
  for (const [k, v] of Object.entries(RUN.script_texts)) {
    const parts = v.text.split(/<[^<>]+>/).map((p) => p.trim()).filter(Boolean);
    assert.ok(printed.some((l) => parts.every((p) => l.includes(p))), `${k} is printed by a walk`);
  }
  for (const [k, v] of Object.entries(RUN.lines)) assert.ok(printed.includes(v), `row ${k}'s line is printed by a walk`);
  const reached = new Set(all.flatMap((r) => r.reached));
  const key = (e) => `${e.read}|${e.step}|${e.answer}|${e.context}|${e.any_block}`;
  const applying = DECIDE.filter((e) => READ_IDS.includes(e.read) && e.applies);
  const never = applying.filter((e) => e.read === "10r" && e.context === "C").map(key);
  assert.deepEqual(never.sort(), ["10r|row 10|could-not-read|C|any", "10r|row 10|more|C|any", "10r|row 10|none|C|any", "10r|row 10|once|C|any"].sort());
  const unreached = applying.map(key).filter((k) => !never.includes(k) && !reached.has(k));
  assert.deepEqual(unreached, [], "every applying entry reached");
  for (const k of never) assert.ok(!reached.has(k), `${k}: unreachable, and not reached`);
  assert.ok(applying.length - never.length >= 130, `applying entries reached: ${applying.length - never.length}`);
  // No entry that does not apply is ever acted on (it would be an error no row handles).
  const notApplying = new Set(DECIDE.filter((e) => !e.applies).map(key));
  assert.deepEqual([...reached].filter((k) => notApplying.has(k)), []);
  // Kept rows: those rows.json marks kept or partial, among the rows' and reads' U1.1 row ids, each run by a walk that
  // passes its row (a read's rows by the row that reads it).
  const kinds = Object.fromEntries(ROWS.rows.map((r) => [r.id, r.kind]));
  const by = { "14r": "14", "16r": "16", "18r": "18", "19r": "19" };
  const want = new Set();
  const ran = new Set();
  for (const id of [...ROW_IDS, "14r", "16r", "18r", "19r"]) {
    for (const x of DATA.rows[`run ${id}`].rows) if (["kept", "partial"].includes(kinds[x])) want.add(x);
    if (all.some((r) => r.done.includes(by[id] ?? id))) for (const x of DATA.rows[`run ${id}`].rows) if (["kept", "partial"].includes(kinds[x])) ran.add(x);
  }
  assert.deepEqual([...ran].sort(), [...want].sort());
  for (const x of ["B18", "H1", "W9", "H3", "T1", "H2", "T2", "T3", "T4", "T9"]) assert.ok(want.has(x), `row ${x} is among rows 14 to 25's kept rows`);
});

test("one clock: only Get-RunClock reads the time (by AST), and the rows' deadlines come from it", () => {
  const got = runPwsh(String.raw`$reads = @($Ast.FindAll({ param($n) ($n -is [System.Management.Automation.Language.MemberExpressionAst] -and $n.Static -and @('Now', 'UtcNow', 'Today') -contains [string]$n.Member.Value) -or ($n -is [System.Management.Automation.Language.CommandAst] -and @('Get-Date', 'Microsoft.PowerShell.Utility\Get-Date') -contains [string]$n.GetCommandName()) }, $true))
$where = @(foreach ($n in $reads) { $p = $n.Parent; while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; if ($null -eq $p) { '(top level)' } else { $p.Name } })
Out-Result @{ where = $where; texts = @($reads | ForEach-Object { $_.Extent.Text }) }`);
  assert.deepEqual(got.where, ["Get-RunClock"], got.texts.join(", "));
});

// ---- hand-back 3: "Ruling: U4b2's readings" (R39-R49) and "Ruling: R49's five minutes" -----------------------------
const U4B2C = (ruling) => DATA.ruling_u4b2_changes.filter((c) => c.ruling === ruling);
test("the computed checks of R39-R49 in the data: the carry-over's precedence, the three sections read, row 22's folder (R39), row 21's TRIAL cell (R40), the short path's range in its cells and the reads' rules (R41), Done's journal line (R42), x20-cnr (R44), PF10's two keys (R48), row 21's one copy budget (R49)", () => {
  // From U8's fix pass on the precedence is its addendum's, "Ruling: U8's two reviews" first, then the README unit's
  // brief's, "Ruling: U5's readings" first, then the U5 brief's, "Ruling: U5's five points" first; the carry-over's list
  // follows it whole. From R1-FIX's set 1 on, its addendum's: "Ruling: R1's first attempt, row 2's key read and PF15"
  // first, then the U8 fix pass's list; from set 3 on, its addendum's: "Ruling: R1-FIX's review pass" first, then set
  // 1's list. From R1-FIX2 on, its addendum's: "Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal" first,
  // then set 3's list.
  assert.ok(DATA.precedence.startsWith("\"Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal\", \"Ruling: R1-FIX's review pass\", \"Ruling: R1's first attempt, row 2's key read and PF15\", \"Ruling: U8's two reviews\", \"Ruling: U5's readings\", \"Ruling: U5's five points\", \"Ruling: hand-back 3 set 1's two readings\", \"Ruling: R49's five minutes\", \"Ruling: U4b2's readings\", \"Ruling: the saved outputs and row 23\", \"Ruling: U4b1's points\""), DATA.precedence);
  for (const s of ["## U4b2 hand-back 3: what carries over", "## Ruling: U4b2's readings", "## Ruling: R49's five minutes", "## Ruling: hand-back 3 set 1's two readings"]) assert.match(DATA.source.sections[s], /^[0-9a-f]{64}$/, `${s}: read and hashed`);
  // U8's fix pass, the regeneration: the plan at 66bd31a6 holds "Ruling: U8's two reviews", the builders' addenda and
  // "Ruling: row 0's README words". F1's set: the plan at ef1de403 holds those and "Ruling: F1, Windows names in R72"
  // (R80, read in place; no addendum of F1's is read). R1-FIX's set 1: the plan at 36614238 holds "Ruling: R1's first
  // attempt, row 2's key read and PF15" (R81-R84, read in place) and its brief; the builder's addendum follows it in the
  // worktree's plan. R1-FIX's regeneration (F2, "Ruling: R1-FIX's review pass"): the plan at a65049ce is the final one
  // (sets 1 and 3's addenda and both rulings in their final form). R1-FIX2: the plan at 16d5c7a0 holds "Ruling: R1-FIX2,
  // row 11, the one-try calls and the rehearsal" (R88-R93) and its brief; the builder's addendum follows it in the
  // worktree's plan; the data records that commit.
  assert.equal(DATA.source.commit, "16d5c7a0dc48f8c5048d6928257b95112ed40ca2");
  assert.ok(DATA.rows["run 22"].command.includes("redact-check.mjs <run>\\results\\s14`") && !DATA.rows["run 22"].command.includes("<run>\\r1\\s14"), "R39");
  assert.ok(DATA.rows["run 21"].command.includes("from the place the trial's own checksum lines name, `OUT/r1/probe/` or `OUT/trial/` (row 15b's lines, else row 14s's); a file those lines do not name is named in summary.txt, never taken from elsewhere. When row 15b's lines are absent, the TRIAL files come from row 14s's lines, whether or not those hold a tarball line; a missing tarball line is named 'trial: could not be packed' in summary.txt, as R21 says, and is no stop `[R40]`"), "R40, with its last clause as the readings ruling words it");
  const range = "every stop from row 12's send to row 16's call, and the stops `x16-limit`, `x18-limit`, `x19`, `x19a` `[R41]`";
  for (const [k, col] of [["run 20m", "step"], ["run 21", "command"]]) assert.ok(DATA.rows[k][col].includes(`(M1, M2, and ${range})`), `R41: ${k}'s ${col}`);
  const r41 = DATA.reads.ruled.filter((l) => l.startsWith("**R41 "));
  assert.equal(r41.length, 1, "R41's words in the reads' rules");
  assert.ok(r41[0].endsWith("- The stops `x18-cnr`, `x19-cnr` and `x19a-cnr` are not followed by the short path; `x16-cnr` is, as for every row 16 stop, so the trial and bring-up are kept when RS still answers (an exit-0 call, then `none`), and when it does not answer the short path ends with row 21's text after x16-cnr's, well before D."), "R41's sub-bullet as the readings ruling words it");
  assert.ok(!r41[0].includes("(`x16-cnr`, `x18-cnr`"), "the old sub-bullet is gone");
  assert.deepEqual(RUN.short_path, { added: ["x16-limit", "x18-limit", "x19", "x19a"], not_added: ["x18-cnr", "x19-cnr", "x19a-cnr"], followed_as_built: ["x16-cnr"], ruling: "R41 and \"Ruling: hand-back 3 set 1's two readings\"" });
  assert.ok(DATA.rows["run 25"].pass.endsWith("; Done writes `done run 25` to the pair's journal before its text (R42)"), "R42");
  assert.deepEqual(RUN.rows["20"].map((t) => t.id), ["x20-cnr"], "R44: row 20's one text");
  assert.ok(DATA.rows.PF10.pass.includes("`connecttimeout 10`, `serveraliveinterval 15`, `serveralivecountmax 4` (R48)."), "R48: PF10's two keys (data only: preflight is U5's)");
  // R74 ("Ruling: U8's two reviews") replaces R49's "row 21's first failed copy", and bounds row 21 by D.
  assert.deepEqual(RUN.copies, { retry_s: 30, budget_min: 5, from: "the first failed copy since the last copy that succeeded", ends_by: "D", ruling: "R49, R74" });
  assert.match(U4B2C("R49")[0].five, /^R49's 5 minutes are one budget for row 21 as a whole, counted from row 21's first failed copy\./);
  assert.deepEqual(U4B2C("R46")[0].checks.map((c) => c.split(":")[0]), ["G7", "G8", "G11"]);
});

// R41 (P7): every walk that ends with one of the four texts took the short path first; the stops whose state could not
// be read after row 16's call, and the busy waits there, did not; x16-cnr did, as every row 16 stop does ("Ruling:
// hand-back 3 set 1's two readings", point 1).
test("R41 (P7): every walk that stops with x16-limit, x18-limit, x19 or x19a runs rows 20m-24 first and keeps trial.tar.gz and bringup.tar.gz in raw, its own text printed after; x18-busy, x19-busy, x19-cnr and x19a-cnr never take the short path; x16-cnr always does", () => {
  const all = Object.values(results());
  const seen = {};
  for (const id of RUN.short_path.added) {
    const ws = all.filter((r) => r.code === 1 && r.printed.at(-1) === textOf(id));
    seen[id] = ws.length;
    for (const r of ws) { shortStop(r.name, id, r.row); keptBoth(r); }
  }
  assert.ok(seen["x16-limit"] >= 1 && seen["x18-limit"] >= 1 && seen.x19 >= 4 && seen.x19a >= 13, JSON.stringify(seen));
  for (const id of ["x18-busy", "x19-busy", ...RUN.short_path.not_added.filter((x) => x !== "x18-cnr")]) {
    const ws = all.filter((r) => r.code === 1 && r.printed.at(-1) === textOf(id));
    assert.ok(ws.length >= 1, `${id}: walked`);
    for (const r of ws) noShortPath(r);
  }
  // x18-cnr is no stop (R36): it collects the rest. x16-cnr, followed as built, after the call and before it.
  assert.ok(all.filter((r) => r.printed.includes(textOf("x18-cnr"))).every((r) => r.code === 0 && !r.done.includes("20m")), "x18-cnr: the rest collected, no short path");
  const cnr16 = all.filter((r) => r.code === 1 && r.printed.at(-1) === textOf("x16-cnr"));
  assert.ok(cnr16.length >= 5, `x16-cnr walks: ${cnr16.length}`);
  for (const r of cnr16) shortStop(r.name, "x16-cnr", "16");
});

test("R40's last clause (\"Ruling: hand-back 3 set 1's two readings\"): with no row 15b lines, the TRIAL files come from row 14s's lines whether or not they hold a tarball line, and a missing tarball line is named 'trial: could not be packed', no stop", () => {
  const name = DATA.ruling_u4b2_changes.find((c) => c.ruling === "the readings ruling, point 2 (R40's last clause)").name;
  assert.equal(name, "trial: could not be packed");
  for (const [n, presence, exit] of [["R40: 14s with no tarball line but both TRIAL lines", RSF["probe/presence.txt"], TRIALF["r1/probe/exit.txt"]], ["14s: the trial cannot be packed", U2_TRIAL("presence.txt"), U2_TRIAL("exit.txt")]]) {
    const r = trialStop(n, "x14-p1", "14");
    assert.equal(r.kept.Packed, false, `${n}: 14s printed no tarball line`);
    assert.ok(summaryOf(r).includes(name), `${n}: '${name}' in summary.txt`);
    assert.equal(RES_F(r, "TRIAL-presence.txt"), presence, `${n}: TRIAL-presence.txt from 14s's line`);
    assert.equal(RES_F(r, "TRIAL-exit.txt"), exit, `${n}: TRIAL-exit.txt from 14s's line`);
    assert.equal(RES_F(r, "RAW-SHA256SUMS"), `${sumLine("raw/bringup.tar.gz", RAWF["bringup.tar.gz"])}\n`, `${n}: no trial tarball copied`);
    assert.ok(r.container.names.includes("TRIAL-presence.txt") && r.container.names.includes("TRIAL-exit.txt"), `${n}: both sent`);
  }
  const un = trialStop("14s: RS unread", "x14-p1", "14");
  assert.ok(summaryOf(un).includes(name) && RES_F(un, "TRIAL-presence.txt") === undefined, "14s unread: no lines, nothing copied, named the same way (R21)");
});

test("R45 (P11): on the short path, an error no row handles prints the first stop's text first, then x-unexpected's lines; a row's stop there prints the first text, then its own", () => {
  const r = results()["R45: redact-check exits 2 on the short path"];
  assert.equal(r.code, 2);
  assert.deepEqual(r.printed.slice(-3), [textOf("x14-p1"), X_UNEXPECTED, "Last step: 23"]);
  assert.deepEqual(r.console, ["redact-check exited 2."]);
  assert.deepEqual(journalOf(r).at(-1).slice(2), ["stop", "run 23", "x-unexpected"]);
  assert.ok(r.done.includes("20m") && r.done.includes("21") && r.done.includes("22"), "the short path ran up to row 23");
  const both = results()["21: the short path's copy differs"];
  assert.deepEqual(both.printed.slice(-2), [textOf("x14-p1"), rowText("21")]);
});

test("R47 (P13): one run folder per machine pair: another pair's folder full of files is never read or listed (a full run's RAW-SHA256SUMS holds its two lines, a short path's its own bringup.tar.gz); a restart of the same pair keeps a saved rs-peers.txt and sends it", () => {
  for (const n of ["R47: another pair's folder, a full run", "R47: another pair's folder, then a short path"]) {
    const r = results()[n];
    for (const [f, x] of Object.entries(OTHER_FOLDER)) assert.equal(r.files[`npt-results-raw/${f}`], x, `${n}: another pair's ${f} untouched`);
    assert.ok(r.calls.every((c) => !c.includes(OTHER)), `${n}: no call names another pair's folder`);
    assert.ok(r.container.names.every((x) => !["s14/run-9/s14.jsonl"].includes(x)) && !RES_F(r, "SHA256SUMS").includes("run-9"), `${n}: none of its files listed`);
  }
  const full = passes("R47: another pair's folder, a full run");
  assert.equal(RES_F(full, "RAW-SHA256SUMS"), [sumLine("raw/r1.tar.gz", RAWF["r1.tar.gz"]), sumLine("raw/trial.tar.gz", RAWF["trial.tar.gz"])].join("\n") + "\n", "two lines");
  assert.match(full.printed.at(-2), new RegExp(`/\\.gate/npt-results-raw/${PAIR}/npt-r1-results\\.zip `), "this pair's results file");
  const short = shortStop("R47: another pair's folder, then a short path", null, "12", rowText("12", 0));
  assert.equal(RES_F(short, "RAW-SHA256SUMS"), `${sumLine("raw/bringup.tar.gz", RAWF["bringup.tar.gz"])}\n`, "its own bringup.tar.gz only");
  const re = passes("R47: a restart of the same pair keeps its saved rs-peers.txt");
  assert.ok(re.walk.journals[JFILE], "a restart: the pair's journal holds an earlier start");
  assert.ok(RES_F(re, "rs-peers.txt").includes(LG) && RES_F(re, "SHA256SUMS").includes("  rs-peers.txt\n") && re.container.names.includes("rs-peers.txt"), "kept and sent (the saved-outputs ruling)");
});

test("R48, R49 and R74 (P14): the SSH keepalives on both hosts; an scp that fails twice, then copies, passes row 21; a copy that differs once, then matches, passes; one that fails for 5 minutes stops with row 21's text; R74: the 5 minutes count from the first failed copy since the last copy that succeeded", () => {
  const onTime = results()["on time"].end;
  const at = (iso, s) => new Date(Date.parse(iso) + s * 1000).toISOString().replace(/\.\d+Z$/, "Z");
  const scps = (r, src) => r.calls.filter((c) => c.startsWith("scp: ") && c.includes(` npt-rs:${OUTP}/${src} `)).length;
  const two = passes("R49: an scp that fails twice, then copies");
  assert.equal(scps(two, "r1/collect/judge.txt"), 3, "copied three times");
  assert.equal(two.end, at(onTime, 60), "two waits of 30 s");
  assert.ok(two.container.check.status === 0 && RES_F(two, "collect/judge.txt") === RSF["collect/judge.txt"]);
  const differs = passes("R49: a copy that differs once, then matches");
  assert.equal(scps(differs, "trial.tar.gz"), 2, "a copy that differs is copied again");
  assert.equal(differs.end, at(onTime, 30));
  const gone = stopped("21: scp fails (RS deleted mid-copy)", rowText("21"), "21");
  assert.equal(scps(gone, "r1/s14/kernel.txt"), 11, "every 30 s while the next try starts within 5 minutes");
  assert.equal(gone.end, at(onTime, 300), "5 minutes from the first failed copy");
  // R74 (it replaces R49's one budget): collect/judge.txt fails six times (0 to 2:30 after row 21's first copy), then
  // copies at 3:00, which ends that budget; s14/kernel.txt fails from 3:00, and its copies stop at 8:00, 5 minutes
  // after its own first failure (under R49's one budget they stopped at 5:00).
  const one = stopped("R74: a later copy fails for 5 minutes after a success", rowText("21"), "21");
  assert.equal(scps(one, "r1/collect/judge.txt"), 7);
  assert.equal(scps(one, "r1/s14/kernel.txt"), 11, "s14/kernel.txt every 30 s from 3:00 to 8:00");
  assert.equal(one.end, at(onTime, 480), "the budget restarted at s14/kernel.txt's first failure");
  const sp = shortStop("R49: the short path's copy fails, then copies", "x14-p1", "14");
  assert.equal(scps(sp, "bringup.tar.gz"), 2);
  for (const n of ["21: a copied file differs from RS's line", "21: r1.tar.gz differs from collect's line", "21: trial.tar.gz differs from 15b's line (N13)", "21: TRIAL-exit.txt differs from 15b's line"]) {
    assert.equal(results()[n].end, at(onTime, 300), `${n}: copied again every 30 s for 5 minutes before row 21's text`);
  }
  // R48: the config's two keepalive lines (the on-time test checks their place), and PF10's two keys in the data.
  assert.deepEqual(U4B2C("R48").find((c) => c.lines).lines.map((l) => results()["on time"].files["npt-run-ssh/config"].split("\n").filter((x) => x === `  ${l}`).length), [2, 2], "both hosts");
  assert.ok(DATA.rows.PF10.pass.includes("`serveraliveinterval 15`") && DATA.rows.PF10.pass.includes("`serveralivecountmax 4`"), "PF10's two keys");
});

test("H4 (P12): r1.sh's own chain rules decide the blocks: a stopped server block and an INVALID line in the counted probe's presence.txt end in Done, the summary line printed and the probe's file sent as RS made it", () => {
  const r = passes("H4: a stopped server block and an INVALID line in the counted probe's presence.txt");
  assert.equal(r.printed.filter((l) => l === RUN.lines["16"]).length, 1, "the stopped block's summary line");
  assert.ok(RES_F(r, "probe/presence.txt").includes("P2 INVALID: an edge missed"), "the counted probe's INVALID line, sent as RS made it");
  assert.equal(r.container.check.status, 0);
});

// The 26 resumed walks (a later start of the same pair: its journal holds an earlier start) that ended in Done at
// 2ce33a9a, before hand-back 3 (captured by the builder from that commit's walks).
const RESUMED_DONE = ["3: T0 1 s later", "3: T0 60 s later", "resume: 12 sent before, live then ended", "resume: 12 sent before, ended", "resume: 13 sent before, none",
  "resume: 13 sent before, ended", "resume: 13 sent before, ended with another boot", "resume: 13 sent before, cut", "resume: 14 sent before, live then ended", "resume: 14 sent before, ended",
  "resume: 15 sent before, moved", "resume: 15b sent before, moved", "resume: 16 sent before, live then ended", "resume: 16 sent before, ended", "resume: 16 sent before, cut",
  "resume: 18 sent before, none", "resume: 18 sent before, live then ended", "resume: 18 sent before, ended", "resume: 18 sent before, cut", "resume: 18 sent before, unread",
  "resume: 19 sent before, 19a passes, collect ended", "resume: 19 sent before, live then ended", "resume: 19 sent before, cut, re-run", "14a: at D - 2:30", "3: a restart after x3-clock",
  "5: the confirming start journalled no F, this start's stands in (R34)"];
test("R43 (P8): every resumed walk starts without a known_hosts file, and the 26 that ended in Done before hand-back 3 still do; a stop deletes it, and the same pair's restart in the same clone writes it again from nothing and ends in Done; Done's journal line reads at a later start (R42)", () => {
  const all = Object.values(results());
  const resumedWalks = all.filter((r) => r.walk.journals[JFILE] !== undefined || r.walk.after);
  assert.ok(resumedWalks.length >= 65, `resumed walks: ${resumedWalks.length}`);
  for (const r of resumedWalks) assert.equal(r.khStart, false, `${r.name}: no known_hosts at its start`);
  for (const n of RESUMED_DONE) { const r = passes(n); assert.equal(r.files["npt-run-ssh/known_hosts"], undefined, `${n}: deleted at Done`); }
  // The first start's results file is the restart's clone's now (the restart wrote its own): its rows, not its file.
  const first = stopped(R43_STOP, textOf("x16-busy"), "16");
  assert.deepEqual(first.done.slice(-5), SHORT_ROWS, "the short path ran");
  assert.equal(first.files["npt-run-ssh/known_hosts"], undefined, "the stop deleted it");
  assert.equal(results()["R42: a run that ends in Done (its clone is the next walk's)"].printed.at(-1), DONE);
  const again = passes("R43: the same pair's restart after it, in the same clone, ends in Done");
  assert.equal(again.khStart, false);
  assert.ok(again.calls.some((c) => c.includes(" -o StrictHostKeyChecking=accept-new npt-lg true")) && again.done.includes("8"), "row 8 pinned LG again in the new file");
  assert.ok(journalOf(again).some((f) => f[1] !== journalOf(again).at(-1)[1] && f[2] === "stop" && f[3] === "run 16"), "the same journal: the first start's stop is in it");
  const after = results()["R42: a start on the journal of a run that ended in Done"];
  assert.equal(after.khStart, false, "Done deleted it");
  assert.ok(after.code === 1 && !after.printed.includes(X_UNEXPECTED) && after.done.includes("3"), `the journal holding \`done run 25\` reads (${after.row}: ${after.printed.at(-1)})`);
  assert.ok(journalOf(after).some((f) => f[2] === "done" && f[3] === "run 25"), "Done's line is there");
});

// ---- U5: the replay walk (PF12) against these walks ------------------------------------------------------------------
// The transcript the script carries (data/replay.json's embed, written by tools/gen-data.mjs through tests/walks.mjs
// from this file's own walks) is decoded here and compared with WALKS; then the script's own PF12 replays it in 7.7
// (Invoke-PreflightPF12 and Invoke-ReplayWalks, by their functions, with node this test's own) and each walk's end is
// compared with this file's harness's run of the same walk.
const REPLAY = JSON.parse(readFileSync(join(BASE, "data", "replay.json"), "utf8"));
test("the replay walk (PF12, U5): its transcript is these walks' own data, and each of its 97 walks (R85's among them) ends as the run-rows walk of the same name: exit code, last row, every screen line in order, the decide entries reached, the rows done and the raw folder's files", () => {
  const e = JSON.parse(REPLAY.embed);
  // R85 (set 4): its first walk joins the replay, 97 in all (96 before it, R80's count).
  assert.ok(e.walks.some((w) => w.name === "3: RS runs another Ubuntu"), "R85's walk is in the replay");
  const iso = (t) => new Date(t * 1000).toISOString().replace(/\.000Z$/, "Z");
  const decode = (pairs) => Object.fromEntries(pairs.map(([k, v]) => [e.keys[k], v.map((i) => e.pool[i])]));
  assert.equal(e.walks.length, 97);
  assert.deepEqual(DATA.ruling_u8_changes.find((c) => c.ruling === "R85").counts, { without: 96, with: 97 }, "R85's counts both ways");
  for (const w of e.walks) {
    const mine = WALKS.find((x) => x.name === w.name);
    assert.ok(mine, `${w.name}: one of these walks`);
    const { replies, ...rest } = w.w;
    const got = { name: w.name, ...e.base, ...rest, start: iso(rest.start ?? e.base.start), replies: { ...decode(e.base.replies), ...decode(replies ?? []) } };
    assert.deepEqual(got, mine, `${w.name}: the transcript's walk is this file's`);
  }
  const dir = mkdtempSync(join(tmpdir(), "npt-replay-rows-"));
  try {
    const clone = join(dir, "clone");
    for (const f of RUN.frozen) { const to = join(clone, ".gate", "npt-run", ...f.path.split("\\")); mkdirSync(dirname(to), { recursive: true }); cpSync(join(BASE, "..", "..", ...f.path.split("\\")), to); }
    const got = runPwsh(String.raw`$script:Pre = ConvertFrom-Json -InputObject $PreflightJson
# N9's top-level statement (the loader runs no top-level statement but the data's): the explicit environment.
$env:PATH = $RunPath
foreach ($n in 'NODE_OPTIONS', 'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY') { Remove-Item -LiteralPath ('Env:\' + $n) -ErrorAction SilentlyContinue }
$script:Programs['node'] = $In.node
$script:ScriptPath = [System.IO.Path]::Combine($In.clone, 'spikes', 'netcode-proof-run', 'r1-run.ps1')
$pf = New-PreflightState
$pf.Paths = Get-RunPaths -ScriptPath $script:ScriptPath
$script:Paths = $pf.Paths
Open-PreflightFolder -Pf $pf
$texts = @(Invoke-PreflightPF12 -Pf $pf)
$script:PreflightLock.Dispose()
Out-Result @{ texts = $texts; ends = @($pf.Replay | ForEach-Object { [ordered]@{ name = $_.Name; code = $_.Code; row = $_.Row; printed = @($_.Printed); reached = @($_.Reached); done = @($_.Done); raw = @($_.Raw); why = @($_.Why) } }) }`, { node: process.execPath, clone });
    assert.deepEqual(got.texts, [], "PF12 passes");
    assert.deepEqual(got.ends.map((x) => x.name), e.walks.map((w) => w.name));
    // Row 24's line names the walk's own clone and the archive's SHA-256, which covers its entries' write times (no
    // two runs share it, run-rows' own included): compared from .gate/ on, the hash set aside.
    const same = (ls) => ls.map((l) => { const m = l.match(/^Your results file: (.*) \(SHA-256 [0-9a-f]{64}\)\.$/); return m ? `Your results file: ${m[1].slice(m[1].replaceAll("\\", "/").lastIndexOf("/.gate/"))} (SHA-256 <hex>).` : l; });
    for (const x of got.ends) {
      const r = results()[x.name];
      const raw = Object.keys(r.files).filter((f) => f.startsWith(`${RUNF}/raw/`)).map((f) => f.slice(`${RUNF}/raw/`.length)).sort();
      assert.deepEqual({ code: x.code, row: x.row, printed: same(x.printed), reached: x.reached, done: x.done, raw: [...x.raw].sort() }, { code: r.code, row: r.row, printed: same(r.printed), reached: r.reached, done: r.done, raw }, `${x.name}: the replay's end is run-rows'`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---- U8's fix pass, set 1: "Ruling: U8's two reviews" Q1 (R62-R65), NET-U8-1 -----------------------------------------
test("R65: the transcript's replies for run 6 #1 and run 9 #5 (its base world) are one base64 line each, of the frozen rs.yaml's and lg.yaml's own bytes, the section sign (C2 A7) included; no decoded user data is left in the transcript", () => {
  const e = JSON.parse(REPLAY.embed);
  for (const [host, key, f] of [["npt-rs", "run 6 #1", "rs.yaml"], ["npt-lg", "run 9 #5", "lg.yaml"]]) {
    const k = e.keys.indexOf(on(host, key));
    assert.ok(k >= 0, `${key}: a key of the transcript`);
    const pair = e.base.replies.find(([i]) => i === k);
    assert.ok(pair, `${key}: a reply of the base world`);
    const replies = pair[1].map((i) => e.pool[i]);
    assert.deepEqual(replies.map((r) => [r.status, r.lines.length]), [[0, 1]], `${key}: one reply, exit 0, one line`);
    assert.match(replies[0].lines[0], /^[A-Za-z0-9+/]+={0,2}$/, `${key}: a base64 line`);
    const bytes = Buffer.from(replies[0].lines[0], "base64");
    assert.ok(bytes.equals(readFileSync(join(SPIKE, "ops", "cloud-init", f))), `${key}: the frozen ${f}'s own bytes`);
    assert.ok(bytes.includes(Buffer.from([0xc2, 0xa7])), `${key}: the section sign's two bytes`);
  }
  assert.ok(!REPLAY.embed.includes("\\u00a7"), "no section sign left in the transcript: the user data is base64 only");
  assert.equal(DATA.commands["run 6 #1"].command, DATA.commands["run 9 #5"].command, "R62: one command for both");
  assert.equal(DATA.commands["run 6 #1"].command, "set -o pipefail; sudo -n /usr/local/sbin/npt-userdata | base64 -w 0", "R62, byte for byte");
  for (const k of ["run 6 #2", "run 9 #6"]) assert.equal(DATA.commands[k].command, "sudo -n /usr/local/sbin/npt-userdata head", `${k}: unchanged (R64)`);
});

// NET-U8-1 through the real wrapper: the replay's stand-in hands back strings already decoded, so it passes with or
// without R62. Here the script's own Invoke-Native runs a real program (a stand-in ssh.exe, then bash and a stand-in
// sudo that cats the frozen file, as npt-userdata:13-14 does) that writes the frozen files' bytes, the section sign's C2
// A7 included, with [Console]::OutputEncoding forced to code page 437 (the U.S. OEM page) under pwsh 7.7, as the
// reviewer showed it in scratch (u8-netcode.md:57-60), and under 65001 as the control.
test("R62 and R63 through the real Invoke-Native: under code page 437 the read before R62 (the text itself) fails the compare against the frozen file's hash, R62's base64 line decoded by R63 passes it; rows 6 and 9 as built pass under 437 and 65001", () => {
  const dir = mkdtempSync(join(tmpdir(), "npt-codepage-"));
  try {
    const stand = join(dir, "stand-ins");
    mkdirSync(stand);
    const rsy = join(SPIKE, "ops", "cloud-init", "rs.yaml");
    const lgy = join(SPIKE, "ops", "cloud-init", "lg.yaml");
    for (const p of [dir, rsy, lgy]) assert.match(p, /^[\w/.-]+$/, "a path the stand-ins hold unquoted");
    const sudoL = join(dir, "sudo-l.txt");
    writeFileSync(sudoL, `${["Matching Defaults entries for npt on npt-lg:", "    env_reset, !setenv", "", "User npt may run the following commands on npt-lg:", `    (root) NOPASSWD: ${SUDOERS.join(", ")}`].join("\n")}\n`);
    writeFileSync(join(stand, "sudo"), ["#!/bin/bash", "# The stand-in sudo: `-n /usr/local/sbin/npt-userdata` cats the stored user data (npt-userdata:13-14); `head`", "# prints the two clones' commits; `-n -l` prints npt's list.",
      '[ "$1" = -n ] || exit 64',
      'if [ "$2" = /usr/local/sbin/npt-userdata ] && [ $# -eq 2 ]; then exec /usr/bin/cat "$NPT_UD"; fi',
      'if [ "$2" = /usr/local/sbin/npt-userdata ] && [ $# -eq 3 ] && [ "$3" = head ]; then printf \'clone %s\\nbuild %s\\n\' "$NPT_Y" "$NPT_Y"; exit 0; fi',
      `if [ "$2" = -l ] && [ $# -eq 2 ]; then exec /usr/bin/cat ${sudoL}; fi`, "exit 64", ""].join("\n"), { mode: 0o755 });
    writeFileSync(join(stand, "ssh"), ["#!/bin/bash", "# The stand-in ssh.exe: `-F <config> <host> <command>`; row 9's three plain reads answered as the on-time walk", "# answers them, every other command run by bash (npt's shell: rs.yaml:19), the stand-in sudo first on PATH.",
      'host=${@: -2:1}', 'cmd=${@: -1}',
      `case "$host" in npt-rs) export NPT_UD=${rsy} NPT_Y=${commitOf("rs.yaml")} ;; npt-lg) export NPT_UD=${lgy} NPT_Y=${commitOf("lg.yaml")} ;; *) exit 255 ;; esac`,
      'case "$cmd" in',
      "  'cat /var/lib/npt/bringup/steps.log') printf '%s\\n' '2026-12-08T09:31:00Z build done'; exit 0 ;;",
      "  'cat /etc/npt/role') printf 'lg\\n'; exit 0 ;;",
      "  'id -nG') printf 'npt\\n'; exit 0 ;;",
      "esac",
      `PATH=${stand}:/usr/bin:/bin exec /bin/bash -c "$cmd"`, ""].join("\n"), { mode: 0o755 });
    const before = DATA.ruling_u8_changes.find((c) => c.ruling === "R62" && c.row === "6").from.match(/^`([^`]+)`, then$/)[1];
    assert.equal(before, "sudo -n /usr/local/sbin/npt-userdata", "the read before R62, from the cell R62 replaced");
    const got = runPwsh(String.raw`$script:Programs['ssh'] = [System.IO.Path]::Combine($In.stand, 'ssh')
$script:Paths = [pscustomobject]@{ SshConfig = [System.IO.Path]::Combine($In.dir, 'config') }
$state = [pscustomobject]@{ Paths = [pscustomobject]@{ Frozen = $In.frozen }; Results = [System.IO.Path]::Combine($In.dir, 'results'); T0 = [System.DateTime]::UtcNow; LgBuild = $null; RetryEnd = $null }
$yaml = @{ 'npt-rs' = (Read-FrozenText -State $state -Name 'rs.yaml'); 'npt-lg' = (Read-FrozenText -State $state -Name 'lg.yaml') }
$keys = @{ 'npt-rs' = 'run 6 #1'; 'npt-lg' = 'run 9 #5' }
$out = [ordered]@{}
foreach ($cp in 437, 65001) {
  [Console]::OutputEncoding = [System.Text.Encoding]::GetEncoding($cp)
  $r = [ordered]@{}
  foreach ($h in 'npt-rs', 'npt-lg') {
    # The read before R62: the stored user data as text, through the real wrapper, then today's normal form and hash.
    $raw = Invoke-Remote -HostAlias $h -Command $In.before
    $text = @($raw.Lines) -join "` + "`" + String.raw`n"
    $r[$h + ' raw'] = [ordered]@{ status = $raw.Status; same = ((Get-NormalizedSha256 -Text $text) -ceq (Get-NormalizedSha256 -Text $yaml[$h])); sign = $text.Contains([string][char]0xA7) }
    # R62's line through the same wrapper, decoded by R63.
    $b = Invoke-Remote -HostAlias $h -Command (Format-RemoteCommand -Key $keys[$h])
    $d = ConvertFrom-UserDataLine -Lines @($b.Lines)
    $r[$h + ' base64'] = [ordered]@{ status = $b.Status; lines = @($b.Lines).Count; ok = $d.Ok; same = ($d.Ok -and (Get-NormalizedSha256 -Text ([string]$d.Text)) -ceq (Get-NormalizedSha256 -Text $yaml[$h])) }
  }
  foreach ($row in '6', '9') {
    try { if ($row -ceq '6') { Invoke-Row6 -State $state } else { Invoke-Row9 -State $state }; $r['row ' + $row] = 'passed' } catch { $r['row ' + $row] = [string]$_.Exception.Message }
  }
  $out[[string]$cp] = $r
}
Out-Result $out`, { stand, dir, frozen: resolve(BASE, "..", ".."), before });
    for (const h of ["npt-rs", "npt-lg"]) {
      assert.deepEqual(got["437"][`${h} raw`], { status: 0, same: false, sign: false }, `${h}: under 437 the raw read's section sign comes back as two other characters, and the compare fails (NET-U8-1)`);
      assert.deepEqual(got["65001"][`${h} raw`], { status: 0, same: true, sign: true }, `${h}: under 65001 the same raw read matches (the control: the code page is the cause)`);
      for (const cp of ["437", "65001"]) assert.deepEqual(got[cp][`${h} base64`], { status: 0, lines: 1, ok: true, same: true }, `${h} under ${cp}: R62's one base64 line, decoded by R63, matches`);
    }
    for (const cp of ["437", "65001"]) assert.deepEqual([got[cp]["row 6"], got[cp]["row 9"]], ["passed", "passed"], `rows 6 and 9 as built pass under ${cp}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---- U8's fix pass, set 1b: "Ruling: U8's two reviews" Q2 (R66, the file set, R67), NET-U8-10 --------------------------
test("R66, Q2 (a) and R67 in the data: the early path's four rows and results line, each stop's file set (its saved names the checker's own), and the five stop texts, each ending in its send", () => {
  assert.deepEqual(RUN.early, { rows: ["4", "6", "7", "9"], results_line: "Your results file: <path> (SHA-256 <hex>).", always: ["summary.txt", "RAW-SHA256SUMS", "RS-LINES", "SHA256SUMS"], saved: { 4: "rs-steps.log", 6: "rs-userdata.txt", 7: "rs-peers.txt", 9: "lg-checks.txt" }, saved_when: { 9: "row 9's second case" }, ruling: "R66 and Q2 (a)" });
  assert.deepEqual(Object.values(RUN.early.saved), SCRIPT_NAMES.saved, "the saved outputs are the checker's own names (SCRIPT_NAMES.saved), in its order");
  const want = {
    4: ["RS's build failed, or was not done 45 minutes after RS started. Its last lines are in the results file. Delete LG, then RS, then send the results file."],
    6: ["RS was not built from the pinned cloud config or code. Its full output is in the results file. Delete LG, then RS, then send the results file."],
    7: ["RS's SSH or firewall settings are not as built. The full output is in the results file. Delete LG, then RS, then send the results file."],
    9: ["LG's build failed, or was not done 45 minutes after RS started. Delete LG, then RS, then send the results file.", "LG is not the machine the plan built; its full output is in the results file. Delete LG, then RS, then send the results file."],
  };
  for (const [row, texts] of Object.entries(want)) {
    assert.deepEqual(RUN.rows[row].map((t) => t.text), texts, `row ${row}: R67's text(s) in run.embed, byte for byte`);
    assert.deepEqual(DATA.rows[`run ${row}`].stop_texts.map((t) => [t.full, t.ruling]), texts.map((t) => [t, "R67"]), `row ${row}: R67's in commands.json`);
  }
  assert.ok(!DATA.rows["run 9"].stop.includes("Both end"), "row 9's two texts are whole");
  assert.deepEqual(DATA.ruling_u8_changes.filter((c) => c.ruling === "R67").map((c) => c.row), ["4", "6", "7", "9"]);
});

// One test per early stop (Q2 (b)): each results file through the real frozen redact-check and the container's checker.
// Rows 6 and 9 save the real frozen yaml files (their section sign included), decoded from base64 (R62-R64).
const EARLY_STOPS = [["4: FAILED", "4", 0], ["6: head differs", "6", 0], ["7: a key differs", "7", 0], ["9: FAILED", "9", 0], ["9: not lg", "9", 1]];
for (const [name, row, i] of EARLY_STOPS) {
  test(`R66 and Q2 (b), row ${row}${row === "9" ? (i ? ", its second case" : ", its first case") : ""} (${name}): its own text, then rows 23 and 24 with no RS call, then 'Your results file:' last; the file holds the stop's file set, RAW-SHA256SUMS and RS-LINES empty, and the container's checker passes it as a results file`, () => {
    const text = rowText(row, i);
    const r = stopped(name, text, row);
    assert.deepEqual(earlyFiles(r, text, row), [...RUN.early.always, ...(row === "9" && i === 0 ? [] : [RUN.early.saved[row]])].sort(), `${name}: no earlier start's file here`);
    assert.match(r.container.checker.results.line, /^RESULTS: PASS: [0-9a-f]{64}; sha256sum -c SHA256SUMS: \d+ files OK; RAW-SHA256SUMS: no tarball$/);
    assert.equal(r.container.checker.sample.line, "SAMPLE: FAIL: no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE");
    const summary = summaryOf(r);
    const none = (m) => `${m} build: no build done line read`;
    const rsB = row === "4" ? none("RS") : "RS build done 10 min after RS's boot";
    const lgB = row === "9" && i === 1 ? "LG build done 11 min after RS's boot" : none("LG");
    assert.equal(summary[0], `builds: ${rsB}; ${lgB}`, `${name}: summary.txt's builds line, each machine's build as far as it was read`);
    assert.deepEqual(summary.slice(1), ["bring-up: not read", "trial P1: not read"], `${name}: nothing else read`);
    if (row === "6") assert.equal(RES_F(r, "rs-userdata.txt"), `--- user data, exit 0\n${readFileSync(join(SPIKE, "ops", "cloud-init", "rs.yaml"), "utf8")}--- head, exit 0\nclone 0000000000000000000000000000000000000000\nbuild ${commitOf("rs.yaml")}\n`, "the frozen rs.yaml's own text, through the real redact-check");
    if (row === "9" && i === 1) assert.ok(RES_F(r, "lg-checks.txt").includes(`--- run 9 #5, exit 0\n${readFileSync(join(SPIKE, "ops", "cloud-init", "lg.yaml"), "utf8")}--- run 9 #6, exit 0\n`), "the frozen lg.yaml's own text, through the real redact-check");
    if (row === "9" && i === 0) assert.equal(RES_F(r, "lg-checks.txt"), undefined, "row 9's first case saves nothing");
  });
}

test("Q2 (a) and (b) with an earlier start of the same pair: the files it left in the results folder go into the early stop's file (R47), its tarball in raw/ stays out of RAW-SHA256SUMS (written empty, R66), and the checker passes the file", () => {
  const name = "6: an earlier start's files in the results folder, then the early path";
  const r = stopped(name, rowText("6"), "6");
  assert.deepEqual([...r.container.names].sort(), ["RAW-SHA256SUMS", "RS-LINES", "SHA256SUMS", "collect/judge.txt", "laptop-ping.txt", "rs-userdata.txt", "summary.txt"]);
  assert.equal(r.files[`${RUNF}/raw/trial.tar.gz`], RAWF["trial.tar.gz"], "the earlier start's tarball is still in raw/");
  assert.equal(r.container.raw, "", "and RAW-SHA256SUMS names no tarball");
  assert.equal(RES_F(r, "laptop-ping.txt"), EARLIER_PING, "the earlier start's file as it left it");
  assert.match(r.container.checker.results.line, /; sha256sum -c SHA256SUMS: 6 files OK; RAW-SHA256SUMS: no tarball$/);
});

test("R66's other ends: an address in a saved output stops row 23 on the early path, its text after the row's own, and no results file is made; an error no row handles there prints x-unexpected's lines after the row's text; stops at rows 5 and 8 still make no results file", () => {
  const p = results()["7: an address in the saved rs-peers.txt (the early path's row 23)"];
  assert.deepEqual([p.code, p.row], [1, "23"]);
  assert.deepEqual(p.printed.slice(-2), [rowText("7"), rowText("23")], "the row's text, then row 23's (R66: its own text follows instead)");
  assert.equal(p.container, null, "no results file");
  assert.ok(RES_F(p, "rs-peers.txt").includes(PLANTED), "the saved output holds the address, on his laptop only");
  assert.deepEqual(journalOf(p).filter((f) => f[2] === "stop").map((f) => f[3]), ["run 7", "run 23"], "a stop line for row 7, then row 23's");
  const x = results()["6: node exits 2 on the early path"];
  assert.deepEqual([x.code, x.row], [2, "23"]);
  assert.deepEqual(x.printed.slice(-3), [rowText("6"), X_UNEXPECTED, "Last step: 23"]);
  assert.deepEqual(x.console, ["redact-check exited 2."]);
  assert.equal(x.container, null);
  for (const n of ["5: confirmed after T0 + 15", "8: LG not reached"]) {
    const r = results()[n];
    assert.equal(r.container, null, `${n}: no results file`);
    assert.ok(!r.printed.some((l) => l.startsWith("Your results file: ")), `${n}: no results line`);
  }
});

// The brief's reading: what row 7's saved output holds. The fixture is the ruling's real sshd -T and nft output on
// rs.yaml (fixtures/row7); npt-ctl's peers prints it after its line (npt-ctl:52-58 at d17acc97).
test("reading (Q2): row 7's saved rs-peers.txt, from the real sshd -T and nft output, names no address but LG's and the ruleset's three fixed ones, so no SSH peer's; with a public address standing for LG, the real frozen redact-check with --vms passes it, and without LG in the list finds it", () => {
  const text = `${["--- the peers call, exit 0", ...peersOut()].join("\n")}\n`;
  assert.deepEqual([...new Set(text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g))].sort(), ["127.0.0.53", "169.254.169.254", LG].sort(), "IPv4: LG's, and the output chain's two fixed ones");
  assert.deepEqual([...new Set(text.match(/[0-9a-f]*::[0-9a-f:]*/gi))], ["fe80::a9fe:a9fe"], "IPv6: the output chain's one fixed one");
  const dir = mkdtempSync(join(tmpdir(), "npt-peers-early-"));
  try {
    mkdirSync(join(dir, "results"));
    writeFileSync(join(dir, "results", "rs-peers.txt"), text.split(LG).join(PLANTED));
    const tool = join(SPIKE, "ops", "operator", "redact-check.mjs");
    writeFileSync(join(dir, "vms.txt"), `# the two kept addresses\n${PLANTED}\n${RS}\n`);
    const withVms = spawnSync(process.execPath, [tool, "--vms", join(dir, "vms.txt"), join(dir, "results")], { encoding: "utf8" });
    assert.equal(withVms.status, 0, withVms.stdout);
    writeFileSync(join(dir, "vms.txt"), `# the two kept addresses\n${RS}\n`);
    const without = spawnSync(process.execPath, [tool, "--vms", join(dir, "vms.txt"), join(dir, "results")], { encoding: "utf8" });
    assert.equal(without.status, 1, without.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("N21 (U5): the container's checker passes every results file these walks make (Done, the short paths, the stops after row 24's file), as a results file, and refuses each as a SAMPLE", () => {
  const made = Object.entries(results()).filter(([, r]) => r.container);
  assert.ok(made.length >= 100, `results files: ${made.length}`);
  for (const [name, r] of made) {
    assert.equal(r.container.checker.results.ok, true, `${name}: ${r.container.checker.results.line}`);
    assert.equal(r.container.checker.sample.line, "SAMPLE: FAIL: no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE", name);
  }
  assert.ok(made.some(([, r]) => r.container.checker.results.line.includes("bringup.tar.gz")), "a short path's file among them");
  assert.ok(made.some(([, r]) => r.container.checker.results.line.endsWith("; RAW-SHA256SUMS: r1.tar.gz, trial.tar.gz; equal to RS's: r1.tar.gz, trial.tar.gz")), "a full run's: r1.tar.gz against collect/tarball.sha256, the trial's tarball against RS-LINES (R55)");
});

test("R55 and R61 on every results file these walks make: RS-LINES holds only lines of its form, the trial's first, each equal to its raw tarball's RAW line; the trial's line comes from row 15b's or row 14s's, bring-up's from row 20m's; no file holds the walk's clone path (R61 would refuse his drive path)", () => {
  const made = Object.entries(results()).filter(([, r]) => r.container);
  const RL = RUN.results.rs_lines;
  const form = new RegExp(RL.form);
  const count = { "trial, row 15b": 0, "trial, row 14s": 0, "bring-up, row 20m": 0, "not compared: no RS line": 0, "RS-LINES empty": 0 };
  // A walk whose clone a later walk starts in (R42's pair): its archive on disk is that later start's, so only the
  // later walk's rows tell where its lines came from.
  const reused = new Set(made.map(([, r]) => r.walk.after).filter(Boolean));
  const noLine = [];
  for (const [name, r] of made) {
    const c = r.container;
    assert.deepEqual(c.holdsClone, [], `${name}: no file holds the clone's path`);
    assert.ok(c.rsLines !== null && c.names.includes("RS-LINES"), `${name}: RS-LINES is in the file`);
    const ls = c.rsLines.split("\n").filter(Boolean);
    assert.ok(ls.every((l) => form.test(l)), `${name}: RS-LINES' lines are of its form`);
    assert.deepEqual(ls.map((l) => l.slice(66)), RL.names.filter((n) => ls.some((l) => l.endsWith(`  ${n}`))), `${name}: the trial's line first`);
    const raw = c.raw.trimEnd().split("\n");
    for (const l of ls) assert.equal(raw.find((x) => x.endsWith(`  raw/${l.slice(66)}`))?.slice(0, 64), l.slice(0, 64), `${name}: ${l.slice(66)}'s RS line equals its raw tarball's`);
    if (reused.has(name)) continue;
    if (!ls.length) count["RS-LINES empty"]++;
    if (ls.some((l) => l.endsWith("  trial.tar.gz"))) count[r.done.includes("15b") ? "trial, row 15b" : "trial, row 14s"]++;
    if (ls.some((l) => l.endsWith("  bringup.tar.gz"))) { assert.ok(r.done.includes("20m"), `${name}: bring-up's line is row 20m's`); count["bring-up, row 20m"]++; }
    if (c.checker.results.line.includes(`; ${RL.not_compared}: `)) { count["not compared: no RS line"]++; noLine.push(`${name} (${c.checker.results.line.split(`; ${RL.not_compared}: `)[1]})`); }
  }
  console.log(`# R55 across ${made.length} results files: ${Object.entries(count).map(([k, v]) => `${k} ${v}`).join("; ")}; with no RS line: ${noLine.join("; ") || "none"}`);
  for (const k of ["trial, row 15b", "trial, row 14s", "bring-up, row 20m"]) assert.ok(count[k] > 0, `R55: a results file whose ${k}`);
});

// ---- U8's fix pass, set 2a: row 21's names and copies (R72-R74, Q5 (f)) ---------------------------------------------
/** R72 in JavaScript, from the data (run.names): the check the script's Test-RsName makes, with R80's part rules (a
 * part's text before its first dot, upper-cased by toUpperCase, is no device name; no part ends in a dot). */
const rsNameOk = (x) => { const m = RUN.names; return (m.fixed.includes(x) || new RegExp(m.pattern).test(x)) && !x.split("/").some((p) => m.parts.includes(p) || m.devices.includes(p.split(".")[0].toUpperCase()) || p.endsWith(".")) && !new RegExp(m.ipv4).test(x); };
/** R80's twin rule in JavaScript, pair by pair as the ruling words it (the script's Test-RsNameSet groups by key
 * instead): over all of row 20's names, a name passes when rsNameOk passes it and no other line is a twin of it, i.e.
 * no k makes the two names' first k parts equal ignoring case but not as written, and no other line is the same name
 * as written. One bool per name, in order. */
const rsNamesOk = (names) => {
  const parts = names.map((x) => x.split("/"));
  const twins = (i, j) => names[i] === names[j] || parts[i].some((_, k) => {
    if (k >= parts[j].length) return false;
    const a = parts[i].slice(0, k + 1).join("/");
    const b = parts[j].slice(0, k + 1).join("/");
    return a !== b && a.toUpperCase() === b.toUpperCase();
  });
  return names.map((x, i) => rsNameOk(x) && !names.some((_, j) => j !== i && twins(i, j)));
};
/** R80's entry in commands.json's ruling_u8_changes: its words, devices, reading and proof's names, from the plan. */
const R80 = () => DATA.ruling_u8_changes.find((c) => c.ruling === "R80");
// Every name the frozen r1.sh and npt-s14 (d17acc97) write under collect/ and s14/, each with its file and line:
// collect()'s "$d/<name>", s14()'s "$d/<name>", s14_run's "$1/<name>" (for s14/ and s14/rerun/) and npt-s14's
// "$OUT/<name>", which s14_run copies whole into its folder (r1.sh:731). `$b` is each folder `for b in "$R"/*/` meets
// (every `out <x>` folder's first part and chain's, collect's own aside: r1.sh:812); `$run` is 1 to npt-s14's RUNS.
const FROZEN_NAMES = (() => {
  const read = (...p) => readFileSync(join(SPIKE, ...p), "utf8").split("\n");
  const r1 = read("ops", "runs", "r1.sh");
  const s14 = read("ops", "sbin", "npt-s14");
  const body = (ls, fn) => { const a = ls.indexOf(`${fn}() {`); const b = ls.findIndex((l, i) => i > a && l === "}"); assert.ok(a >= 0 && b > a, `r1.sh: ${fn}()`); return [a, b]; };
  const blocks = [...new Set([...r1.join("\n").matchAll(/\$\(out "?([a-z0-9-]+)/g)].map((m) => m[1]).concat(r1.some((l) => l.includes('mkdir -p "$R/chain"')) ? ["chain"] : []))].filter((b) => b !== "collect").sort();
  const runs = Number(s14.find((l) => / RUNS=\d+ /.test(l)).match(/ RUNS=(\d+) /)[1]);
  const out = [];
  const take = (ls, file, [a, b], v, dirs) => {
    for (let i = a; i <= b; i++) for (const m of ls[i].matchAll(new RegExp(`"\\$${v}/([^"$]*(?:\\$[a-z]+[^"$]*)*)"`, "g"))) {
      if (m[1] === "" || m[1] === "rerun") continue;
      const names = m[1].includes("$b") ? blocks.map((b) => m[1].replace("$b", b)) : m[1].includes("$run") ? Array.from({ length: runs }, (_, k) => m[1].replace("$run", String(k + 1))) : [m[1]];
      for (const d of dirs) for (const n of names) out.push({ name: `${d}/${n}`, at: `${file}:${i + 1}` });
    }
  };
  take(r1, "r1.sh", body(r1, "collect"), "d", ["collect"]);
  take(r1, "r1.sh", body(r1, "s14"), "d", ["s14"]);
  take(r1, "r1.sh", body(r1, "s14_run"), "1", ["s14", "s14/rerun"]);
  take(s14, "npt-s14", [0, s14.length - 1], "OUT", ["s14", "s14/rerun"]);
  return { blocks, runs, names: out };
})();
test("R72 and R80 over every name the frozen r1.sh and npt-s14 write under collect/ and s14/ (each by its file and line, not only the ruling's list): every one is admitted, so no good run's file is refused; none trips R80's part rules, and no two of them, nor any of them with the three fixed names, are twins at any depth (in JavaScript and through the script's own Test-RsNameSet); Q5 (f)'s fixture names are among them, 22 copies on time and 53 with a split read and an S14 re-run", () => {
  const { blocks, runs, names } = FROZEN_NAMES;
  assert.deepEqual(blocks, ["bites", "bringup", "browsers", "calibrate", "cert", "chain", "ds-selftest", "headers", "probe", "s14", "starts"], "every folder under OUT/r1 but collect");
  assert.equal(runs, 3);
  const refused = names.filter((x) => !rsNameOk(x.name));
  assert.deepEqual(refused, [], "R72 with R80's part rules admits every name r1.sh and npt-s14 write");
  const set = new Set(names.map((x) => x.name));
  // R80: the 53 names and R72's three fixed names, as one row 20 output would hold them: none meets a part rule (a
  // device name before a part's first dot, a part ending in a dot), and no two are twins at any depth (their first k
  // parts equal ignoring case but not as written) or the same name twice; the script's real Test-RsNameSet agrees.
  const all = [...set, ...RUN.names.fixed];
  assert.equal(all.length, 56, "the 53 names and the three fixed ones");
  assert.deepEqual(all.filter((x) => x.split("/").some((p) => RUN.names.devices.includes(p.split(".")[0].toUpperCase()) || p.endsWith("."))), [], "R80: no part of any of them is a device name or ends in a dot");
  const folded = new Map();
  for (const x of all) { const p = x.split("/"); for (let k = 1; k <= p.length; k++) { const a = p.slice(0, k).join("/"); folded.set(a.toUpperCase(), new Set([...(folded.get(a.toUpperCase()) ?? []), a])); } }
  assert.deepEqual([...folded.values()].filter((v) => v.size > 1).map((v) => [...v]), [], "R80: no prefix at any depth is written two ways");
  assert.deepEqual(all.filter((x, i) => !rsNamesOk(all)[i]), [], "R80: rsNamesOk passes all 56");
  const got = runPwsh(String.raw`$script:Run = $Run
Out-Result (Test-RsNameSet -Names ([string[]]@($In.names)))`, { names: all });
  assert.deepEqual(got, all.map(() => true), "R80: the script's Test-RsNameSet passes all 56");
  for (const n of ["collect/judge.txt", "collect/C1.txt", "collect/verdicts.json", "collect/split.txt", "collect/verdicts-ds-selftest.json", "collect/judge-chain.txt", "collect/lg-cpu.txt", "collect/tarball.sha256",
    "s14/summary.txt", "s14/INVALID-s14.txt", "s14/rerun-R2.txt", "s14/browser-stamps.txt", "s14/kernel.txt", "s14/server-run3.json", "s14/rerun/bursts-run1.json", "s14/rerun/summary.txt"]) assert.ok(set.has(n), `the frozen code writes ${n}`);
  for (const n of [...Object.keys(RSF_SPLIT).filter((f) => f.startsWith("collect/") || f.startsWith("s14/"))]) assert.ok(set.has(n), `Q5 (f): the fixture's ${n} is a name the frozen code writes`);
  for (const f of RUN.names.fixed) assert.ok(rsNameOk(f), `${f}: one of R72's three`);
  // 22 and 53 (Q5 (f), R74): the two tarballs, the two TRIAL files and one copy per row 20 line.
  assert.equal(Object.keys(RSF).length + 4, 22);
  assert.equal(Object.keys(RSF_SPLIT).length + 4, 53);
  assert.deepEqual(SPLIT_BLOCKS, blocks.filter((b) => !["browsers", "cert"].includes(b)), "a run's nine folders (it sends no browsers or cert verb)");
  const cites = new Map();
  for (const x of names) { const k = x.name.replace(/(verdicts|judge)-[a-z0-9-]+/, "$1-<b>").replace(/run\d\.json$/, "run<N>.json"); cites.set(k, [...new Set([...(cites.get(k) ?? []), x.at])]); }
  console.log(`# R72 admits all ${set.size} names: ${[...cites.entries()].map(([k, v]) => `${k} (${v.join(", ")})`).join("; ")}`);
  console.log(`# R80: none of the ${set.size} names trips a part rule, and none of the ${all.length} (with the three fixed names) is a twin or a duplicate: ${all.join(", ")}`);
});

test("R80's data (\"Ruling: F1, Windows names in R72\"): run.names holds its 22 device names in the ruling's order and R72's summary line unchanged; the script upper-cases by ToUpperInvariant and compares exactly, through ordinal keys and no case-blind hashtable or cmdlet, as the ruling's reading words it; R80's entry in ruling_u8_changes holds its words; the replay keeps its 96 walks and the planted walk its name", () => {
  const r = R80();
  assert.deepEqual(RUN.names.devices, ["CON", "PRN", "AUX", "NUL", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9"]);
  assert.deepEqual(r.devices, RUN.names.devices);
  assert.equal(RUN.names.summary, "row 21: RS's line <n> named a file outside the expected form; not copied", "R72's line, reused");
  assert.equal(RUN.names.ruling, "R72, R80");
  assert.ok(r.words.startsWith("Each part of a row 20 line's name, the text between its slashes, is also refused when its text before its first dot, upper-cased, is one of CON, PRN, AUX, NUL, COM1,") && r.words.endsWith("and is named once in summary.txt by R72's own line, by its number."), r.words);
  assert.deepEqual([r.read.upper, r.read.compare], [{ script: "ToUpperInvariant()", js: "toUpperCase()" }, { script: "-ceq", js: "===" }]);
  const ps = readFileSync(PS1, "utf8");
  const body = (fn) => { const a = ps.indexOf(`\nfunction ${fn} {\n`); assert.ok(a >= 0, fn); return ps.slice(a, ps.indexOf("\n}\n", a)); };
  assert.ok(body("Test-RsName").includes("      if (@($n.devices) -ccontains $p.Split('.')[0].ToUpperInvariant()) { $ok = $false }\n"), "Test-RsName: the stem upper-cased by ToUpperInvariant, compared exactly with the device names");
  assert.ok(body("Test-RsName").includes("      if ($p.EndsWith('.', [System.StringComparison]::Ordinal)) { $ok = $false }\n"), "Test-RsName: a part that ends in a dot");
  const set = body("Test-RsNameSet");
  assert.ok(set.includes("$u = $p.ToUpperInvariant()") && set.includes("elseif (-not ($form[$u] -ceq $p))") && set.split("[System.StringComparer]::Ordinal").length - 1 === 4, "Test-RsNameSet: ToUpperInvariant, -ceq, four ordinal collections");
  assert.ok(!/@\{|Group-Object|Compare-Object|Sort-Object|Select-Object|-eq |-contains /.test(set), "Test-RsNameSet: no case-blind hashtable, cmdlet or operator");
  assert.ok(ps.includes("    $okAll = Test-RsNameSet -Names $all\n"), "row 21 checks all of row 20's names at once");
  const walks = JSON.parse(REPLAY.embed).walks;
  // R80 added no walk (its 96); R85 (R1-FIX set 4) adds its one: 97 = R80's count + 1.
  assert.equal(walks.length, r.proof.walks + 1, "no new walk of R80's (R85's one aside)");
  assert.equal(walks.filter((w) => w.name === "3: RS runs another Ubuntu").length, 1, "R85's walk");
  assert.equal(walks.filter((w) => w.name === "R72: five planted names in row 20's lines").length, 1, "the planted walk keeps the name preflight prints on his screen");
});

test("R72 and R80 in the script (Test-RsName and Test-RsNameSet, the real functions on run.names): the three files and r1.sh's names pass; `..`, `.`, a backslash, a colon, an absolute name, an address part, a folder outside collect/ and s14/ and an empty part are refused (R72); R80's nine device and final-dot names are refused and its five controls pass; its twin pairs (at the whole name, at a folder, a fixed name with its folder upper-cased) and one name given twice are both refused wherever they sit among the real lines, which pass, and a line R72 refuses still makes a twin; a folder name met in another folder is no twin", () => {
  // R80's names, byte for byte as the ruling's proof lists them (commands.json's ruling_u8_changes, from the plan).
  const R80_REFUSED = ["collect/CON.json", "collect/con", "s14/nul", "s14/Prn.txt", "collect/Aux/x.txt", "collect/COM1.tar.gz", "collect/lpt9", "collect/x.", "collect/d./x.txt"];
  const R80_PASSED = ["collect/CONsole.txt", "collect/COM0.txt", "collect/LPT10.txt", "collect/nul-x.txt", "collect/a.CON"];
  const R80_PAIRS = [["collect/twin.txt", "collect/TWIN.txt"], ["collect/d/a.txt", "collect/D/b.txt"], ["bringup/facts.txt", "BRINGUP/facts.txt"]];
  const p = R80().proof;
  assert.deepEqual([R80_REFUSED, R80_PASSED, R80_PAIRS, PLANTED_R80], [p.refused, p.passed, p.pairs, p.walk], "the test's names are the ruling's, byte for byte");
  assert.equal(p.twice, "one name given twice as written");
  // One by one (Test-RsName): R72's cases, the four names an earlier reading let pass (each refused by R80 now), R80's
  // nine and five, and the walk's eight (its twins pass alone: the twin rule is the set's).
  const names = [...RUN.names.fixed, "collect/judge.txt", "collect/verdicts-ds-selftest.json", "s14/rerun/client-run3.json", ...PLANTED_NAMES, "collect/./judge.txt", "s14/rerun/..", "collect", "collect/", "collect//judge.txt", "probe/exit.txt", "raw/r1.tar.gz", "s14/run-1.2.3.4.json", "s14/x1.22.333.4y",
    "collect/NUL", "s14/CON.json", "collect/judge.txt.", "s14/aux", ...R80_REFUSED, ...R80_PASSED, ...PLANTED_R80];
  // All at once (Test-RsNameSet): each pair and the name given twice, its two lines far apart with the real lines
  // (row 20's 18 on time, the pair's own names aside) between them; an R72-refused line twinning a real one; two
  // controls; and the planted walk's 31 lines.
  const real = Object.keys(RSF);
  const around = (a, b) => [a, ...real.filter((x) => x !== a && x !== b), b];
  const sets = [...R80_PAIRS.map(([a, b]) => around(a, b)), around("collect/judge.txt", "collect/judge.txt"), ["collect/judge.txt", "COLLECT/x.txt"], ["collect/sub/a.txt", "s14/SUB/b.txt"], ["collect/x", "collect/x/y"], plantedRow20().map((l) => l.slice(66))];
  const got = runPwsh(String.raw`$script:Run = $Run
Out-Result @{ one = @(foreach ($n in @($In.names)) { [bool](Test-RsName -Name ([string]$n)) }); sets = @(foreach ($s in @($In.sets)) { ,(Test-RsNameSet -Names ([string[]]@($s))) }) }`, { names, sets });
  assert.deepEqual(got.one, names.map(rsNameOk), "Test-RsName is the data's check");
  assert.deepEqual(names.filter((x, i) => got.one[i]), [...RUN.names.fixed, "collect/judge.txt", "collect/verdicts-ds-selftest.json", "s14/rerun/client-run3.json", ...R80_PASSED, "collect/twin.txt", "collect/TWIN.txt", "collect/d/a.txt", "collect/D/b.txt"], "only these pass one by one");
  assert.deepEqual(got.sets, sets.map(rsNamesOk), "Test-RsNameSet is the ruling's pair-by-pair reading (rsNamesOk)");
  const ends = (s) => s.map((_, i) => i !== 0 && i !== s.length - 1);
  for (let i = 0; i < 4; i++) assert.deepEqual(got.sets[i], ends(sets[i]), `${sets[i][0]} with ${sets[i].at(-1)}: both refused, the real lines between them pass`);
  assert.deepEqual(got.sets[4], [false, false], "a line R72 refuses (COLLECT/) still makes a twin of a real one: both refused");
  assert.deepEqual(got.sets[5], [true, true], "sub and SUB in different folders: no twin (prefixes are compared, not parts by place)");
  assert.deepEqual(got.sets[6], [true, true], "a reading, not a rule of R80's: a file beside a folder of its own name is no twin");
  const at = new Set(PLANTED_LINES.map(([n]) => n));
  assert.deepEqual(got.sets[7], sets[7].map((_, i) => !at.has(i + 1)), "the walk's 31 lines: the 13 planted refused, the 18 real ones pass");
});

test("R72 and R80, Q5 (f): thirteen planted names in row 20's 31 lines (R72's `..`, backslash, colon, absolute name and address part; R80's CON.json, nul, Aux/x.txt and x., and two twin pairs) are not copied, never reach scp's arguments or a local path, are taken out of the RS lines row 24 checks, and are each named once in summary.txt by its line number, never by its text; the run goes on to Done and its results file passes the container's checker", () => {
  const r = passes("R72: five planted names in row 20's lines");
  assert.equal(plantedRow20().length, 31, "row 20's 18 real lines and the 13 planted");
  const summary = RES_F(r, "summary.txt").split("\n");
  assert.deepEqual(summary.filter((l) => l.startsWith("row 21: ")), PLANTED_LINES.map(([n]) => RUN.names.summary.replace("<n>", String(n))), "each by its number, once, in order");
  for (const p of PLANTED_NAMES) {
    assert.ok(!r.calls.some((c) => c.includes(p.split("/").at(-1))), `${p}: in no call`);
    assert.ok(!RES_F(r, "summary.txt").includes(p) && !RES_F(r, "SHA256SUMS").includes(p.split("/").at(-1)), `${p}: in no file he sends`);
  }
  // R80's eight, by their whole names (their last parts, `nul` or `x.`, could meet unrelated text): in no call, as
  // RS's path or as a local one in either slash form; no file under .gate ends in it, case ignored (Windows would fold
  // a twin onto its pair); not in summary.txt, and no SHA256SUMS line names it.
  for (const p of PLANTED_R80) {
    assert.ok(!r.calls.some((c) => c.includes(`npt-rs:${OUTP}/r1/${p}`) || c.includes(p) || c.includes(p.replaceAll("/", "\\"))), `${p}: in no call`);
    assert.ok(!Object.keys(r.files).some((f) => f.toUpperCase().endsWith(`/${p.toUpperCase()}`)), `${p}: no local file`);
    assert.ok(!RES_F(r, "summary.txt").includes(p) && !RES_F(r, "SHA256SUMS").split("\n").some((l) => l.slice(66) === p), `${p}: in no file he sends`);
  }
  assert.ok(!r.calls.some((c) => c.includes("planted")) && !Object.keys(r.files).some((f) => f.includes("planted") || f.includes(PLANTED)), "no planted name reached a call or a file under .gate");
  assert.ok(!existsSync(PLANTED_ROOT), "the absolute name's folder was never made");
  assert.equal(r.calls.filter((c) => c.startsWith("scp: ")).length, 22, "the 18 real lines copied, one scp each, with the four tarball and TRIAL copies");
  assert.ok(r.container.checker.results.ok, r.container.checker.results.line);
  assert.equal(r.container.check.status, 0);
  assert.deepEqual([...r.container.names].sort(), [...results()["on time"].container.names].sort(), "the same files as on time");
});

test("R73: no -r; one scp per row 20 line, from R73's remote form (npt-rs:/var/lib/npt/results/r1/<name>) to the results folder's file of the same name, each checked against its line; the split read and S14 re-run's 53 copies end in Done, every file sent; no walk's scp holds -r", () => {
  // R73's remote form (commands.json's ruling_u8_changes; run.embed names no RS path) is the script's one per-line
  // source: its literal prefix, then the line's name.
  const r73 = DATA.ruling_u8_changes.find((c) => c.ruling === "R73");
  assert.equal(r73.remote, "npt-rs:/var/lib/npt/results/r1/<name>");
  assert.equal(readFileSync(PS1, "utf8").split(`-Remote ('${r73.remote.replace("<name>", "")}' + $rel)`).length - 1, 1, "the script's row 21 builds R73's source from the line's name");
  const r = passes("21: a split judge read and an S14 re-run (53 copies)");
  const scp = r.calls.filter((c) => c.startsWith("scp: "));
  assert.equal(scp.length, 53, "53 copies (Q5 (f))");
  for (const [f, t] of Object.entries(RSF_SPLIT)) {
    assert.ok(scp.some((c) => / -F \S+ /.test(c) && c.includes(` npt-rs:${OUTP}/r1/${f} `) && c.endsWith(`/results/${f}`)), `${f}: one scp to its own file`);
    assert.equal(RES_F(r, f), t, `${f}: RS's bytes`);
  }
  assert.ok(r.container.checker.results.ok && r.container.check.out.length === Object.keys(RSF_SPLIT).length + 7, `${r.container.checker.results.line}`);
  for (const [n, w] of Object.entries(results())) assert.ok(!w.calls.some((c) => c.startsWith("scp: ") && / -r( |$)/.test(c)), `${n}: no scp with -r`);
});

test("R74: failures spread between successes, more than 5 minutes in all, still finish; one file failing for 5 minutes stops with row 21's text; D reached part-way stops with row 21's text at D, the files already copied not sent and r1.tar.gz kept in raw (T13)", () => {
  const onTime = results()["on time"].end;
  const at = (iso, s) => new Date(Date.parse(iso) + s * 1000).toISOString().replace(/\.\d+Z$/, "Z");
  const spread = passes("R74: failures spread between successes, more than 5 minutes in all, finish");
  assert.equal(spread.end, at(onTime, 450), "three runs of 2 min 30 s of failures, 7 min 30 s in all");
  assert.ok(spread.container.checker.results.ok);
  const gone = stopped("21: scp fails (RS deleted mid-copy)", rowText("21"), "21");
  assert.equal(gone.end, at(onTime, 300), "5 minutes from s14/kernel.txt's first failure");
  assert.equal(results()["boundary: bites at D - 0:30, collect 15 min"].end, "2026-12-08T13:06:00Z", "the boundary walk's row 21 starts at D - 0:09");
  const d = stopped("R74: D reached part-way through row 21's copies", rowText("21"), "21");
  assert.equal(d.end, "2026-12-08T13:15:00Z", "at D (13:15), not at the budget's 13:19");
  const scps = (src) => d.calls.filter((c) => c.startsWith("scp: ") && c.includes(` npt-rs:${OUTP}/r1/${src} `)).length;
  assert.deepEqual([scps("collect/judge.txt"), scps("collect/verdicts.json"), scps("s14/kernel.txt")], [9, 9, 3]);
  assert.equal(d.container, null, "no results file: the copies made are not sent");
  assert.equal(d.files[`${RUNF}/raw/r1.tar.gz`], RAWF["r1.tar.gz"], "r1.tar.gz stays in raw (T13)");
  assert.ok(RES_F(d, "collect/judge.txt") === RSF["collect/judge.txt"] && RES_F(d, "SHA256SUMS") === undefined, "copied, never listed");
  assert.equal(RUN.copies.from, "the first failed copy since the last copy that succeeded");
  assert.equal(RUN.copies.ends_by, "D");
});

// ---- U8's fix pass, set 2b: a restart once the server chain has started (R75, Q6's test), row 17's lines (R77) -------
const ownJournal = (r) => journalOf(r).filter((f) => f[1] !== EARLIER);
test("R75 and Q6's test: a restart in context C (the pair's journal holds an earlier start's `sent run 16 #2`) with every LG call failing reaches Done: rows 8 to 11 and 13 skipped with R75's one line, no LG call, no E printed; the ping and 'LG is free' run and are journalled unless the earlier start journalled them", () => {
  assert.deepEqual(RUN.lg_skip, { kind: "sent", key: "run 16 #2", rows: ["8", "9", "10", "11", "13"], line: "Rows 8 to 11 and 13 skipped: an earlier start already started the server chain, so the laptop does not need LG again.", ruling: "R75" });
  assert.deepEqual(RUN.journal_done, { 17: "run 17 #1", "17b": "run 17b", ruling: "R75" });
  for (const [n, journalled] of [["R75: a restart after the server chain's call, LG deleted (every LG call fails)", false], ["R75: the same, the earlier start's ping and 'LG is free' journalled", true]]) {
    const r = passes(n);
    assert.ok(r.walk.journals[JFILE].some((l) => l.split("\t")[2] === "sent" && l.split("\t")[3] === "run 16 #2"), `${n}: context C`);
    assert.equal(r.printed.filter((l) => l === RUN.lg_skip.line).length, 1, `${n}: R75's line, once`);
    assert.ok(r.printed.indexOf(RUN.lg_skip.line) > r.printed.findIndex((l) => l.startsWith("RS's host key, SHA256: ")), `${n}: at row 8's place`);
    assert.ok(!r.calls.some((c) => c.startsWith("ssh: ") && / npt-lg /.test(c)), `${n}: no call to LG`);
    assert.ok(!r.printed.some((l) => l.startsWith("LG's delete-by estimate")), `${n}: E and the return time not printed again`);
    for (const id of RUN.lg_skip.rows) assert.ok(!r.done.includes(id), `${n}: row ${id} skipped`);
    assert.ok(r.done.includes("12") && r.done.includes("16") && r.done.includes("25"), `${n}: row 12 (RS's) runs, and the rest to Done`);
    const summary = RES_F(r, "summary.txt").split("\n");
    assert.equal(summary[0], "builds: RS build done 10 min after RS's boot; LG build: no build done line read", `${n}: row 9 skipped, so the summary has no LG build line (a reading)`);
    const mine = ownJournal(r).map((f) => `${f[2]} ${f[3]} ${f[4]}`);
    if (!journalled) {
      assert.equal(r.calls.filter((c) => c.startsWith("ping: ")).length, 1, `${n}: the ping, once (it fails: no stop)`);
      assert.equal(RES_F(r, "laptop-ping.txt"), "--- ping.exe -n 100 to LG, exit 1\n");
      assert.ok(summary.includes(RUN.ping.none), `${n}: R77's summary line`);
      assert.equal(r.printed.filter((l) => l === RUN.lines["17b"]).length, 1, `${n}: LG is free, once`);
      assert.ok(mine.includes("done run 17 #1 exit 1") && mine.includes("done run 17b ") && mine.indexOf("done run 17 #1 exit 1") < mine.indexOf("done run 17b "), `${n}: R75's two journal lines, in order`);
      assert.ok(r.done.includes("17") && r.done.includes("17b"));
    } else {
      assert.ok(!r.calls.some((c) => c.startsWith("ping: ")) && !r.printed.includes(RUN.lines["17b"]), `${n}: neither the ping nor 'LG is free' again`);
      assert.ok(!mine.some((l) => l.startsWith("done run 17")) && !r.done.includes("17") && !r.done.includes("17b"), `${n}: and nothing journalled for them`);
      assert.equal(RES_F(r, "laptop-ping.txt"), undefined, `${n}: no ping file of its own`);
    }
    assert.ok(r.container.checker.results.ok, r.container.checker.results.line);
  }
  assert.ok(!results()["on time"].printed.includes(RUN.lg_skip.line), "a start with no earlier `sent run 16 #2` skips nothing");
  for (const n of ["resume: 16 sent before, ended", "resume: 18 sent before, ended"]) assert.ok(results()[n].printed.includes(RUN.lg_skip.line), `${n}: skips too`);
  for (const n of ["resume: 13 sent before, ended", "resume: 14 sent before, ended"]) assert.ok(!results()[n].printed.includes(RUN.lg_skip.line), `${n}: before row 16's send, LG is checked again`);
});

test("R77: row 17 keeps each line of ping.exe's output, trimmed, with two or more ` = <digits>` matches, drops one holding an address other than LG's, writes each character outside 7-bit ASCII as `?`, and names 'laptop ping: no statistics lines' when it keeps none (the real Invoke-Row17 in pwsh, and two walks)", () => {
  assert.deepEqual(RUN.ping, { stat: " = [0-9]+", min: 2, ipv4: RUN.names.ipv4, ascii: "?", none: "laptop ping: no statistics lines", ruling: "R77" });
  const cases = {
    english: [PING, ["Packets: Sent = 100, Received = 100, Lost = 0 (0% loss),", "Minimum = 20ms, Maximum = 25ms, Average = 21ms"]],
    dutch: [[`Ping-statistieken voor ${LG}:`, "    Pakketten: verzonden = 100, ontvangen = 100, verloren = 0", "    (0% verlies).", "De gemiddelde tijd voor het uitvoeren van één bewerking in milliseconden:", "    Minimum = 20ms, Maximum = 25ms, Gemiddelde = 21ms"],
      ["Pakketten: verzonden = 100, ontvangen = 100, verloren = 0", "Minimum = 20ms, Maximum = 25ms, Gemiddelde = 21ms"]],
    german: [[`Ping-Statistik für ${LG}:`, "    Pakete: Gesendet = 100, Empfangen = 100, Verloren = 0", "    (0% Verlust),", "Ca. Zeitangaben in Millisek.:", "    Minimum = 20ms, Maximum = 25ms, Mittelwert = 21ms"],
      ["Pakete: Gesendet = 100, Empfangen = 100, Verloren = 0", "Minimum = 20ms, Maximum = 25ms, Mittelwert = 21ms"]],
    turkish: [PING_TR, ["Paketler: G?nderilen = 100, Al?nan = 100, Kaybedilen = 0 (%0 kay?p),", "En Az = 20ms, En ?ok = 25ms, Ortalama = 21ms"]],
    addresses: [[`Reply from ${LG}: bytes = 32 time = 21ms`, "Antwort von 192.168.1.1: Bytes = 32 Zeit = 1ms", "Reply from 192.168.1.1: Destination host unreachable.", "Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),"],
      [`Reply from ${LG}: bytes = 32 time = 21ms`, "Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),"]],
    none: [["Request timed out.", "General failure.", "one = 1 only"], []],
  };
  const got = runPwsh(String.raw`$script:Run = $Run
function Invoke-Native { param($Program, $Arguments, $InputText) return [pscustomobject]@{ Status = 0; Lines = [string[]]@($script:CaseLines) } }
$out = [ordered]@{}
foreach ($p in $In.cases.PSObject.Properties) {
  $script:CaseLines = @($p.Value)
  $st = [pscustomobject]@{ LG = [string]$In.lg; Results = [System.IO.Path]::Combine($Work, $p.Name); Journal = [System.IO.Path]::Combine($Work, 'journal.txt'); StartId = 's20261208T092000Z-1'; Named = [System.Collections.Generic.List[string]]::new() }
  Invoke-Row17 -State $st
  $out[$p.Name] = [ordered]@{ file = [System.IO.File]::ReadAllText([System.IO.Path]::Combine($st.Results, 'laptop-ping.txt')); named = @($st.Named) }
}
$out.journal = [System.IO.File]::ReadAllText([System.IO.Path]::Combine($Work, 'journal.txt'))
Out-Result $out`, { lg: LG, cases: Object.fromEntries(Object.entries(cases).map(([k, [lines]]) => [k, lines])) });
  for (const [k, [, want]] of Object.entries(cases)) {
    assert.equal(got[k].file, ["--- ping.exe -n 100 to LG, exit 0", ...want, ""].join("\n"), `${k}: the kept lines`);
    assert.deepEqual(got[k].named, want.length ? [] : [RUN.ping.none], `${k}: the summary's line only when none is kept`);
    assert.ok(/^[\x0a\x20-\x7e]*$/.test(got[k].file), `${k}: ASCII`);
  }
  assert.equal(got.journal.trimEnd().split("\n").length, Object.keys(cases).length, "R75: one `done run 17 #1` line per ping");
  assert.ok(got.journal.trimEnd().split("\n").every((l) => l.split("\t").slice(2).join(" ") === "done run 17 #1 exit 0"));
  const tr = passes("R77: ping.exe in Turkish");
  assert.equal(RES_F(tr, "laptop-ping.txt"), ["--- ping.exe -n 100 to LG, exit 0", ...cases.turkish[1], ""].join("\n"));
  assert.ok(!RES_F(tr, "summary.txt").includes(RUN.ping.none));
  const no = passes("R77: no statistics lines");
  assert.equal(RES_F(no, "laptop-ping.txt"), "--- ping.exe -n 100 to LG, exit 1\n");
  assert.ok(RES_F(no, "summary.txt").split("\n").includes(RUN.ping.none), "summary.txt names it");
  assert.ok(no.container.checker.results.ok && tr.container.checker.results.ok);
});

// ---- U8's fix pass, set 2c: row 2's typed check (R68, R69) ------------------------------------------------------------
test("R68 and R69: row 2 asks for the last two groups of four (8 characters) and compares his text, all white space removed, with the fingerprint's last two groups, case-sensitive; spaces inside pass; a changed case, the last group alone or another text stop with row 2's text, nothing trusted", () => {
  const r68 = DATA.ruling_u8_changes.find((c) => c.ruling === "R68").words;
  assert.equal(r68, "Type the last two groups of four of the fingerprint on RS's Hetzner console (8 characters)");
  const prompts = (r) => r.calls.filter((c) => c.startsWith("typed: ")).map((c) => c.slice(7));
  const ok = passes("on time");
  assert.deepEqual(prompts(ok).at(-1), r68, "R68's prompt, as the ruling words it");
  const sp = passes("2: the two groups typed with spaces");
  assert.ok(/\s/.test(sp.walk.typed[1]) && sp.walk.typed[1].replace(/\s/g, "") === LAST8, "spaces, a tab, and spaces at both ends");
  assert.equal(journalOf(sp)[1][4], CONFIRMED, "the key confirmed, its fingerprint journalled (R26)");
  for (const n of ["2: a letter's case changed", "2: only the last group typed", "2: the last two groups differ"]) {
    const r = stopped(n, rowText("2"), "2");
    assert.ok(!Object.keys(r.files).includes("npt-run-ssh/known_hosts") && !Object.keys(r.files).some((f) => f.startsWith("npt-run-journal")), `${n}: nothing pinned, no journal`);
  }
  assert.notEqual(results()["2: a letter's case changed"].walk.typed[1], LAST8);
  assert.equal(results()["2: a letter's case changed"].walk.typed[1].toLowerCase(), LAST8.toLowerCase(), "only a letter's case differs");
  const r69 = DATA.ruling_u8_changes.find((c) => c.ruling === "R69");
  assert.deepEqual([r69.expression, r69.operator], ["$groups[$groups.Count - 2] + $groups[$groups.Count - 1]", "-ceq"]);
  // R90 (R1-FIX2): after each answer the 15 minutes first, then R69's compare, unchanged but for its sign (a match goes on).
  assert.equal(readFileSync(PS1, "utf8").split(`    if ((Get-RunClock) -gt $deadline) { Stop-RunStep -Row '2' -Text $text }\n    if (($typed -replace '\\s', '') -ceq (${r69.expression})) { break }\n`).length - 1, 1, "the script's compare is R69's expression, case-sensitive (-ceq), white space removed, right after the unchanged 15 minutes' check");
});

// ---- R1-FIX set 1 ("Ruling: R1's first attempt, row 2's key read and PF15"): R81's key read, R82's two lines ----------
// The proof set R1-FIX's run-rows tests (1 to 8): WALKS' own on-time and row 2 walks (the replay's), and a list of row
// 2 walks of R1-FIX's own, run apart (runWalkList) so WALKS and the replay stay as they are: a pass at exit 0 and on a
// CR LF line, a stale right line planted before the start, and seven fetch files that never pass.
const R81 = DATA.ruling_u8_changes.find((c) => c.ruling === "R81" && c.call);
const R82 = DATA.ruling_u8_changes.find((c) => c.ruling === "R82" && c.block);
const RSLINE = `${RS} ${RSKEY}`;
const fetchText = (t) => ({ status: 255, lines: [], fetchText: t });
// Each never passes: no file, an empty file, the right line twice, the right line and another, a line for another
// address, a hashed line (HashKnownHosts' form) and an ecdsa line (another host-key type).
const NEVER = {
  "no file": [fail(255)],
  "an empty file": [fetchText("")],
  "the right line twice": [fetchText(`${RSLINE}\n${RSLINE}\n`)],
  "the right line and another": [fetchText(`${RSLINE}\n${RS} ${OTHERKEY}\n`)],
  "a line for another address": [fetched(`203.0.113.9 ${RSKEY}`)],
  "a hashed line": [fetched(`|1|c2FsdHNhbHRzYWx0c2FsdHNhbHQ=|aGFzaGhhc2hoYXNoaGFzaGhhc2g= ${RSKEY}`)],
  "an ecdsa line": [fetched(`${RS} ecdsa-sha2-nistp256 AAAAE2VjZHNhLXNoYTItbmlzdHAyNTYAAAAIbmlzdHAyNTYAAABBBEmKSENjQEezOmxkZMy7opKgwFB9nkt5YRrYMjNuG5N87uRgg6CLrbo5wAdT/y6v0mKV0U2w0WZ2YB/++Tpockg=`)],
};
const STALE = "R81: a stale right line planted, replies that write nothing";
const ON_TIME = "R1-FIX: on time (the base world, as WALKS' own)";
let R1FIX;
const r1fixResults = () => (R1FIX ??= runWalkList([
  walk(ON_TIME),
  walk("R81: a pass at exit 0", (s) => reply(s, FETCH_KEY, [fetched(RSLINE, 0)])),
  walk("R81: a pass on a line ending in CR LF", (s) => reply(s, FETCH_KEY, [fetchText(`${RSLINE}\r\n`)])),
  walk(STALE, (s) => { s.fetchPlanted = `${RSLINE}\n`; reply(s, FETCH_KEY, [fail(255)]); }),
  ...Object.entries(NEVER).map(([n, rs]) => walk(`R81: ${n}`, (s) => reply(s, FETCH_KEY, rs))),
]));
const sshDir = (r) => join(r.walk.clone, ".gate", "npt-run-ssh");
/** R1-FIX's own on-time walk, ended in Done. */
const r1On = () => { const r = r1fixResults()[ON_TIME]; assert.equal(r.printed.at(-1), DONE, `${ON_TIME}: ${r.printed.at(-1)} ${r.console.join(" ")}`); assert.equal(r.code, 0); return r; };
/** A row 2 stop after the whole 15 minutes: 31 key reads (one every 30 s from the start), each with the fetch
 * known_hosts deleted first; row 2's text last; nothing pinned, no journal. */
function row2Stop(r, name) {
  assert.equal(r.code, 1, `${name}: a row's own stop`);
  assert.equal(r.row, "2", `${name}: at row 2`);
  assert.equal(r.printed.at(-1), rowText("2"), `${name}: row 2's own text`);
  assert.equal(r.end, "2026-12-08T09:40:00Z", `${name}: at the 15 minutes' end, counted from the start`);
  assert.equal(r.fetches.length, 31, `${name}: retried every 30 s inside the 15 minutes`);
  assert.deepEqual([...new Set(r.waits)], [30], `${name}: 30 s between reads`);
  assert.ok(r.fetches.every((f) => f.khBefore === false), `${name}: the fetch known_hosts deleted before each read`);
  assert.ok(!r.calls.some((c) => c.startsWith("ssh-keygen: ") || c.startsWith("typed: Type the last")), `${name}: no fingerprint, no question`);
  assert.ok(!Object.keys(r.files).includes("npt-run-ssh/known_hosts") && !Object.keys(r.files).some((f) => f.startsWith("npt-run-journal")), `${name}: nothing pinned, no journal`);
}

test("R81 (R1-FIX test 1): row 2's fetch config is run.fetch.config filled, byte for byte (RS's address; the fetch known_hosts in Write-SshConfig's quoting), LF, no byte-order mark; the call is exactly `-F <FetchConfig> npt-fetch exit`, on ssh; the shared quoting turns a Windows path's backslashes into slashes", () => {
  const r = r1On();
  assert.equal(r.fetches.length, 1, "one key read on time");
  const f = r.fetches[0];
  assert.deepEqual(f.args, ["-F", join(sshDir(r), "fetch-config"), "npt-fetch", "exit"], "the call's arguments, exactly");
  assert.ok(r.calls.includes(`ssh: ${f.args.join(" ")}`), "on the table's ssh");
  assert.deepEqual(RUN.laptop["run 2 #1"], { program: "ssh", args: ["-F", "<fetch-config>", "npt-fetch", "exit"] }, "run.laptop's 'run 2 #1' (the JSON block's)");
  const kh = `"${join(sshDir(r), "fetch-known_hosts").replaceAll("\\", "/")}"`;
  const want = `${RUN.fetch.config.map((l) => l.replace("<host>", RS).replace("<known_hosts>", kh)).join("\n")}\n`;
  const got = Buffer.from(f.config, "base64");
  assert.equal(got.toString("utf8"), want, "the fetch config, byte for byte");
  assert.ok(!got.includes(13) && got[0] !== 0xef, "LF line ends, no byte-order mark");
  // R87 ("Ruling: R1-FIX's review pass"): run.fetch is R87's record's; less R87's two lines, it is R81's record's config.
  const R87 = DATA.ruling_u8_changes.find((c) => c.ruling === "R87");
  assert.deepEqual(RUN.fetch, R87.fetch, "run.fetch is the ruling's (R87)");
  const R87_LINES = ["  ServerAliveInterval 15", "  ServerAliveCountMax 4"];
  assert.deepEqual(R87.lines.map((l) => `  ${l}`), R87_LINES, "R87's two lines");
  assert.deepEqual(RUN.fetch.config.filter((l) => !R87_LINES.includes(l)), R81.fetch.config, "less R87's two lines, R81's config");
  // Each line the ruling names a mutant for, in its place.
  for (const l of ["  User npt", "  KexAlgorithms curve25519-sha256", "  HostKeyAlgorithms ssh-ed25519", "  StrictHostKeyChecking accept-new", "  HashKnownHosts no", "  UpdateHostKeys no", "  CheckHostIP no", "  BatchMode yes", "  PubkeyAuthentication no", "  ConnectTimeout 10", ...R87_LINES]) assert.ok(want.split("\n").includes(l), `the fetch config holds ${l.trim()}`);
  // R87's two lines right after ConnectTimeout 10 and right before ConnectionAttempts 1.
  const wl = want.split("\n");
  const ct = wl.indexOf("  ConnectTimeout 10");
  assert.deepEqual(wl.slice(ct, ct + 4), ["  ConnectTimeout 10", ...R87_LINES, "  ConnectionAttempts 1"], "R87: its two lines between ConnectTimeout 10 and ConnectionAttempts 1");
  const q = runPwsh(String.raw`Out-Result @{ win = (ConvertTo-SshConfigPath -Path 'D:\work\clone\.gate\npt-run-ssh\fetch-known_hosts'); fns = @($Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] -and $n.GetCommandName() -eq 'ConvertTo-SshConfigPath' }, $true) | ForEach-Object { $p = $_.Parent; while ($p -isnot [System.Management.Automation.Language.FunctionDefinitionAst]) { $p = $p.Parent }; $p.Name }) }`);
  assert.equal(q.win, "\"D:/work/clone/.gate/npt-run-ssh/fetch-known_hosts\"", "a Windows path: quoted, its backslashes slashes");
  // R93 (R1-FIX2): PF15's jump config names the fetch known_hosts through the same quoting.
  assert.deepEqual([...q.fns].sort(), ["Invoke-PreflightPF15", "Read-HostKeyLine", "Write-SshConfig", "Write-SshConfig"], "one quoting for the fetch config, the run's config and PF15's jump config");
});

test("R81 (R1-FIX test 2): a stale fetch known_hosts holding RS's right line, planted before row 2, with replies that write nothing: row 2 never passes on it (deleted before every read) and stops at 15 minutes", () => {
  const r = r1fixResults()[STALE];
  assert.equal(r.walk.fetchPlanted, `${RSLINE}\n`, "RS's right line, planted");
  row2Stop(r, STALE);
});

test("R81 (R1-FIX test 3): a pass on exactly one right line, whatever ssh's exit status: 255 (on time, its normal end), 0, and the one line ending in CR LF; then 'run 2 #2', his 8 characters and the pin as before", () => {
  for (const [r, name] of [[r1On(), "on time"], [r1fixResults()["R81: a pass at exit 0"], "exit 0"], [r1fixResults()["R81: a pass on a line ending in CR LF"], "CR LF"]]) {
    assert.equal(r.code, 0, `${name}: ${r.printed.at(-1)}`);
    assert.equal(r.printed.at(-1), DONE, `${name}: Done`);
    assert.equal(r.fetches.length, 1, `${name}: one read`);
    assert.equal(r.khFirst, `npt-rs ${RSKEY}\n`, `${name}: RS's key pinned under npt-rs`);
  }
  assert.equal(r1fixResults()[ON_TIME].walk.replies[FETCH_KEY][0].status, 255, "on time: ssh's 255");
  assert.equal(r1fixResults()["R81: a pass at exit 0"].walk.replies[FETCH_KEY][0].status, 0, "exit 0");
});

test("R81 (R1-FIX test 4): a retry every 30 s, then row 2's stop at 15 minutes, on each of: no file, an empty file, the right line twice, the right line and another, a line for another address, a hashed line, an ecdsa line", () => {
  for (const n of Object.keys(NEVER)) row2Stop(r1fixResults()[`R81: ${n}`], n);
});

test("R81 (R1-FIX test 5): the pin and the journal unchanged: known_hosts holds `npt-rs ssh-ed25519 <key>` when the first remote call runs; `done run 2 #1` holds the fingerprint; ssh-keygen runs on rs-scan.pub, which holds RS's line", () => {
  const r = r1On();
  assert.equal(r.khFirst, `npt-rs ${RSKEY}\n`, "the pin, from nothing");
  const j = journalOf(r);
  assert.deepEqual([j[1][2], j[1][3], j[1][4]], ["done", "run 2 #1", CONFIRMED], "R26's line");
  assert.ok(r.calls.includes(`ssh-keygen: -lf ${join(sshDir(r), "rs-scan.pub")}`), "ssh-keygen -lf on rs-scan.pub");
  assert.equal(r.files["npt-run-ssh/rs-scan.pub"], `${RSLINE}\n`, "rs-scan.pub holds the line read");
  assert.equal(r.files["npt-run-ssh/fetch-known_hosts"], `${RSLINE}\n`, "the fetch file is left as ssh wrote it; nothing reads it again");
});

test("R82 (R1-FIX test 6): Write-SshConfig's whole output, npt-rs's block and npt-lg's, byte for byte as the ruling writes npt-rs's, with KexAlgorithms curve25519-sha256 and HostKeyAlgorithms ssh-ed25519 right after StrictHostKeyChecking yes", () => {
  const r = r1On();
  assert.deepEqual([R82.after, R82.lines, R82.lg], ["StrictHostKeyChecking yes", ["KexAlgorithms curve25519-sha256", "HostKeyAlgorithms ssh-ed25519"], "  ProxyJump npt-rs"], "R82's words");
  const q = (p) => `"${p.replaceAll("\\", "/")}"`;
  const rs = R82.block.map((l) => l.replace("<RS>", RS).replace("<key>", q(join(sshDir(r), "npt_r1"))).replace("<known_hosts>", q(join(sshDir(r), "known_hosts"))));
  const lg = rs.map((l) => ({ "Host npt-rs": "Host npt-lg", [`  HostName ${RS}`]: `  HostName ${LG}`, "  HostKeyAlias npt-rs": "  HostKeyAlias npt-lg" })[l] ?? l);
  lg.splice(lg.indexOf("  HostKeyAlias npt-lg") + 1, 0, R82.lg);
  assert.equal(r.files["npt-run-ssh/config"], `${[...rs, ...lg].join("\n")}\n`, "the run's SSH config, byte for byte");
  assert.equal(R82.block.indexOf(`  ${R82.lines[0]}`), R82.block.indexOf(`  ${R82.after}`) + 1, "the ruling's block: the two lines right after StrictHostKeyChecking yes");
});

test("R81 (R1-FIX test 7): the walks 'on time' and '2: a key after two tries' pass on the new reply (status 255, the line in the fetch file); '2: no key in 15 minutes' stops as before", () => {
  assert.deepEqual(results()["on time"].walk.replies[FETCH_KEY], [fetched(RSLINE)], "the base reply: 255, no lines, RS's line in `fetch`");
  passes("on time");
  const two = passes("2: a key after two tries");
  assert.equal(two.fetches.length, 3, "two misses, then the key");
  assert.ok(two.fetches.every((f) => f.khBefore === false), "the fetch file deleted before each read");
  assert.equal(journalOf(two)[1][4], CONFIRMED);
  stopped("2: no key in 15 minutes", rowText("2"), "2");
  assert.equal(results()["2: no key in 15 minutes"].fetches.length, 31);
});

test("R81 (R1-FIX test 8): `ssh-keyscan` is nowhere in r1-run.ps1, data/replay.json, data/d1.json or tests/rows.json, nor in data/commands.json outside the old text of ruled-change records; $Programs holds 7 entries, and run.signed the JSON block's 7 names", () => {
  for (const f of [PS1, join(BASE, "data", "replay.json"), join(BASE, "data", "d1.json"), join(HERE, "rows.json")]) assert.ok(!readFileSync(f, "utf8").includes("ssh-keyscan"), `${f}: no ssh-keyscan`);
  // In commands.json: only a ruled-change record's old text (from, removed, replaces), or the ruling's own words in
  // R81's records (its rule names what it replaces).
  const hits = [];
  const walkJ = (o, path, rec) => {
    if (typeof o === "string") { if (o.includes("ssh-keyscan")) hits.push({ path, rec }); return; }
    if (Array.isArray(o)) { o.forEach((x, i) => walkJ(x, `${path}[${i}]`, rec)); return; }
    if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) walkJ(v, `${path}.${k}`, rec ?? (/^\.ruling_[a-z0-9_]*changes\[\d+\]$/.test(path) ? o : undefined));
  };
  walkJ(DATA, "", undefined);
  const ok = (h) => h.rec && (/\.(from|removed|replaces)$/.test(h.path) || (/\.words$/.test(h.path) && /^R81\b/.test(h.rec.ruling)));
  assert.deepEqual(hits.filter((h) => !ok(h)).map((h) => h.path), [], "no other place");
  assert.ok(hits.length >= 4, `the old texts are recorded (${hits.length})`);
  const table = readFileSync(PS1, "utf8").match(/^\$Programs = \[ordered\]@\{\n((?:  '[^']+' = '[^']+'\n)+)\}$/m)[1].trimEnd().split("\n");
  assert.equal(table.length, 7, "$Programs: 7 entries");
  assert.deepEqual(RUN.signed, ["node.exe", "ssh.exe", "scp.exe", "ssh-keygen.exe", "curl.exe", "whoami.exe", "PING.EXE"], "run.signed: the JSON block's 7 names");
  assert.deepEqual(RUN.signed, DATA.ruling_u8_changes.find((c) => c.removed === "ssh-keyscan.exe").signed);
  assert.ok(!/ssh-keyscan/.test(JSON.stringify(ROWS)) && !DATA.rows.PF4.command.includes("keyscan") && !ROWS.n_ids.find((n) => n.id === "N1").what.includes("keyscan"), "PF4's cell and N1's words lose it");
});

// ---- R1-FIX set 4 (R85, "Ruling: R1's first attempt, row 2's key read and PF15"; his Advisor's pick: keep) -------------
// RS's and LG's Ubuntu version, read once each: 'run 3 #3' right after 'run 3 #1' passes, 'run 9 #7' last in row 9's
// loop; its three walks; x3-image as ruled; the command in the data, on its host.
test("R85 (R1-FIX set 4): RS's version is read right after the role check ('run 3 #3') and LG's last in row 9's loop ('run 9 #7'); 24.04 passes both; RS on another Ubuntu stops with x3-image, RS unread (255) with x3-login (R91), both before btime is read and nothing journalled; LG on another Ubuntu is row 9's second case, its block `--- run 9 #7, exit 0` and the version in lg-checks.txt", () => {
  const R85 = DATA.ruling_u8_changes.find((c) => c.ruling === "R85");
  const CMD = ". /etc/os-release; echo $VERSION_ID";
  assert.deepEqual([R85.command, DATA.commands["run 3 #3"].command, DATA.commands["run 3 #3"].side, DATA.commands["run 9 #7"].command, DATA.commands["run 9 #7"].side], [CMD, CMD, "RS", CMD, "LG"], "the command, on each host");
  assert.deepEqual([RUN.image.version, R85.version, OTHER_UBUNTU], ["24.04", "24.04", "26.04"]);
  assert.deepEqual(RUN.script_texts["x3-image"], { text: "RS does not run Ubuntu 24.04 (README step 9). Delete LG, then RS.", new: true, ruling: "R85" }, "x3-image, byte for byte as ruled");
  assert.deepEqual(R85.walks, { rs: "3: RS runs another Ubuntu", unread: "3: RS's version unread", unread_exit: 255, lg: "9: LG runs another Ubuntu", replay: "3: RS runs another Ubuntu" }, "its three walks");
  // On time: run 3 #3 right after run 3 #1, before run 3 #2; run 9 #7 last of row 9's calls.
  const r = passes("on time");
  const at = (k) => r.calls.findIndex((c) => c === `ssh: -F ${r.calls.find((x) => x.startsWith("ssh: -F ") && x.includes("/npt-run-ssh/config ")).split(" ")[2]} ${DATA.commands[k].side === "LG" ? "npt-lg" : "npt-rs"} ${cmd(k)}`);
  assert.ok(at("run 3 #1") >= 0 && at("run 3 #3") === at("run 3 #1") + 1 && at("run 3 #2") === at("run 3 #3") + 1, "run 3 #3 right after run 3 #1, before run 3 #2");
  assert.equal(r.calls.filter((c) => c.endsWith(` npt-rs ${CMD}`)).length, 1, "RS's version read once");
  const row9 = ["run 9 #2", "run 9 #3", "run 9 #4", "run 9 #5", "run 9 #6", "run 9 #7"].map(at);
  assert.ok(row9.every((x, i) => x >= 0 && (i === 0 || x === row9[i - 1] + 1)), "row 9's loop in order, run 9 #7 last");
  assert.equal(r.calls.filter((c) => c.endsWith(` npt-lg ${CMD}`)).length, 1, "LG's version read once");
  // RS on another Ubuntu: x3-image; RS's version unread (exit 255 until its budget ends): x3-login, since R91
  // (R1-FIX2). Neither reads btime.
  for (const [name, text] of [[R85.walks.rs, RUN.script_texts["x3-image"].text], [R85.walks.unread, RUN.script_texts["x3-login"].text]]) {
    const s = stopped(name, text, "3");
    assert.ok(!s.calls.some((c) => c.endsWith(cmd("run 3 #2"))), `${name}: btime is never read`);
    assert.ok(!s.calls.some((c) => c.startsWith("journal: done run 3 #2")), `${name}: no T0 journalled`);
  }
  assert.equal(results()[R85.walks.unread].walk.replies[on("npt-rs", "run 3 #3")][0].status, R85.walks.unread_exit);
  // LG on another Ubuntu: row 9's second case (R66's early path), its lg-checks.txt holding run 9 #7's block.
  const g = stopped(R85.walks.lg, rowText("9", 1), "9");
  const lgc = RES_F(g, "lg-checks.txt");
  assert.ok(lgc.split("\n").includes(R85.lg.block) && lgc.endsWith(`${R85.lg.block}\n${OTHER_UBUNTU}\n`), "lg-checks.txt: run 9 #7's block last, the version under it");
  // Other answers: two lines, or an empty line, from RS (row 3's text, x3-image), and LG's version with exit 255.
  const extra = runWalkList([
    walk("R85: RS prints two lines", (s) => reply(s, on("npt-rs", "run 3 #3"), [ok([UBUNTU, UBUNTU])])),
    walk("R85: RS prints an empty line", (s) => reply(s, on("npt-rs", "run 3 #3"), [ok([""])])),
    walk("R85: LG's version unread", (s) => reply(s, on("npt-lg", "run 9 #7"), [fail(255)])),
  ]);
  assert.deepEqual([extra["R85: RS prints two lines"].code, extra["R85: RS prints two lines"].printed.at(-1)], [1, rowText("3")], "exit 0 with two lines: row 3's own text");
  assert.deepEqual([extra["R85: RS prints an empty line"].code, extra["R85: RS prints an empty line"].printed.at(-1)], [1, RUN.script_texts["x3-image"].text], "exit 0 with one other line (empty): x3-image");
  assert.equal(extra["R85: LG's version unread"].printed.at(-2), rowText("9", 1), "LG unread: row 9's second case");
  assert.ok(RES_F(extra["R85: LG's version unread"], "lg-checks.txt").includes("--- run 9 #7, exit 255\n"), "its block, exit 255");
});

// ---- R1-FIX2 ("Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal"): R88 to R91 -----------------------------
// The ruling's tests 1 to 10, by its numbers (11 is in preflight.test.mjs, 12 in coverage.test.mjs). Each test runs its
// own short list of walks (runWalkList), so WALKS and the replay stay as they are and one test runs alone in seconds.
// A walk's lost calls are counted (never "255 for ever"), its own answer after them: a retry that does not end where
// the ruling ends it then shows as another end, not as a walk that never comes back.
const RETRY = RUN.retry;
const R89 = DATA.ruling_u8_changes.find((c) => c.ruling === "R89" && c.rule);
const R89_SENDS = ["run 7 #1", "run 10 #2", "run 10 #3", "run 12 #2", "run 13 #2", "run 14 #2", "run 15 #1", "run 15b #1", "run 16 #2", "run 19 #1", "run 19 #2"];
const LOST_ALL = 60;
const lost = (n) => Array.from({ length: n }, () => fail(255));
/** A command's reply key: its host by commands.json's side, its values put in. */
const keyOf = (id) => on(DATA.commands[id].side === "LG" ? "npt-lg" : "npt-rs", id);
/** `n` lost calls before a command's own answers. */
const loseFirst = (s, id, n) => { assert.ok(s.replies[keyOf(id)], `${id}: a reply of the walk`); reply(s, keyOf(id), [...lost(n), ...s.replies[keyOf(id)]]); };
/** The ssh calls of a command, whole (options, host, command and stdin). */
const callsOf = (r, id) => r.calls.filter((c) => c.startsWith("ssh: ") && (c.endsWith(` ${keyOf(id)}`) || c.includes(` ${keyOf(id)} <<< `)));
const total = (waits) => waits.reduce((a, b) => a + b, 0);
/** A list of walks made from WALKS' own by name (`from`), each changed by `f`. */
const fix2Walk = (name, f, from = "on time") => { const w = WALKS.find((x) => x.name === from); assert.ok(w, `a walk named ${from}`); const s = structuredClone(w); f(s); return { ...s, name }; };
const isDone = (r, name) => { assert.deepEqual([r.code, r.printed.at(-1)], [0, DONE], `${name}: Done\n${r.printed.slice(-3).join("\n")}\n${r.console.join("\n")}`); assert.ok(r.done.includes("25"), `${name}: every row ran`); };
/** A stop: exit 1 at its row, with its text (the last line; the one before row 24's results line for an early row, R66). */
const isStop = (r, name, row, words) => {
  assert.deepEqual([r.code, r.row], [1, row], `${name}: stops at row ${row}\n${r.printed.slice(-3).join("\n")}\n${r.console.join("\n")}`);
  assert.equal(r.printed.at(RUN.early.rows.includes(row) ? -2 : -1), words, `${name}: its text`);
  assert.ok(!r.printed.includes(X_UNEXPECTED), `${name}: a row's own stop`);
};

test("R89 (R1-FIX2 test 1): each of run.retry's 25 calls, lost once (exit 255) and then answered, ends as its walk on time does: the same call made twice (the same stdin and options), 30 s waited, and for a send two `sent` and two `done` lines; nothing else changes", () => {
  assert.deepEqual([RETRY.calls.length, new Set(RETRY.calls).size, RETRY.status, RETRY.every_s, RETRY.budget_s, RETRY.first], [25, 25, 255, 30, 300, { key: "run 3 #1", budget_s: 60 }], "the ruling's 25 calls and its figures");
  assert.ok(R89 && !RETRY.calls.includes("run 18 #1") && !RETRY.calls.includes("run 11 #1"), "18 #1 and row 11's call stay one try (R89, R88)");
  // Run 19 #2 is sent only after a cut: its walk on time is "19: cut, re-run once, ended"; the 24 others', "on time".
  const RERUN = "19: cut, re-run once, ended";
  const from = (id) => (id === "run 19 #2" ? RERUN : "on time");
  const got = runWalkList([walk("on time"), fix2Walk(RERUN, () => {}, RERUN), ...RETRY.calls.map((id) => fix2Walk(`${id} lost once`, (s) => loseFirst(s, id, 1), from(id)))]);
  // The calls, journal lines and screen lines in order, less what differs from start to start: the walk's own folder and
  // the results file's SHA-256 (the times in its journal differ).
  const plain = (r, c) => c.split(r.walk.clone).join("<clone>").split(r.walk.vmsPath).join("<vms.txt>").replace(/\(SHA-256 [0-9a-f]{64}\)/, "(SHA-256 <hex>)");
  const seq = (r) => r.calls.map((c) => plain(r, c));
  const sends = [];
  for (const id of RETRY.calls) {
    const base1 = got[from(id)];
    const r = got[`${id} lost once`];
    isDone(base1, from(id));
    isDone(r, id);
    const mine = callsOf(r, id);
    assert.equal(callsOf(base1, id).length, 1, `${id}: one call on time`);
    assert.deepEqual([mine.length, new Set(mine).size], [2, 1], `${id}: called twice, the same arguments, options and stdin`);
    assert.deepEqual([...r.waits].sort((a, b) => a - b), [...base1.waits, 30].sort((a, b) => a - b), `${id}: 30 s waited, once, and no other wait changed`);
    const want = seq(base1);
    const at = want.indexOf(plain(base1, callsOf(base1, id)[0]));
    const send = want[at - 1] === `journal: sent ${id} `;
    if (send) sends.push(id);
    want.splice(send ? at - 1 : at, 0, ...(send ? [want[at - 1], want[at], `journal: done ${id} exit 255`] : [want[at]]));
    assert.deepEqual(seq(r), want, `${id}: on time's calls, journal and screen lines, with the lost try before them`);
    const j = journalOf(r).filter((l) => l[3] === id).map((l) => [l[2], l[4]]);
    if (send) assert.deepEqual(j, [["sent", ""], ["done", "exit 255"], ["sent", ""], ["done", "exit 0"]], `${id}: two sent and two done lines in the pair's journal`);
    else assert.ok(!j.some(([kind]) => kind === "sent"), `${id}: a read, no sent line`);
  }
  assert.deepEqual(sends, R89_SENDS, "the 11 sends of the list");
  assert.ok(callsOf(got["run 10 #2 lost once"], "run 10 #2").every((c) => c.endsWith(` <<< ${PUBLINE}`)), "10 #2: RS's key line on stdin at both tries");
  assert.ok(callsOf(got["run 8 #1 lost once"], "run 8 #1").every((c) => c.includes(" -o StrictHostKeyChecking=accept-new npt-lg ")), "8 #1: its option at both tries");
});

test("R89 (R1-FIX2 test 2): the budget: 8 #1 always lost makes 11 calls in 300 s, then row 8's text; 3 #1 always lost makes 3 calls in 60 s, then x3-login; 9 #2 to #7 all lost make 16 calls in all in 300 s (one budget, counted from the first), then row 9's second text", () => {
  const nine = [2, 3, 4, 5, 6, 7].map((n) => `run 9 #${n}`);
  const got = runWalkList([
    fix2Walk("8 #1 lost", (s) => loseFirst(s, "run 8 #1", LOST_ALL)),
    fix2Walk("3 #1 lost", (s) => loseFirst(s, "run 3 #1", LOST_ALL)),
    fix2Walk("9 #2 to #7 lost", (s) => { for (const id of nine) loseFirst(s, id, LOST_ALL); }),
  ]);
  isStop(got["8 #1 lost"], "8 #1 lost", "8", rowText("8"));
  assert.deepEqual([callsOf(got["8 #1 lost"], "run 8 #1").length, total(got["8 #1 lost"].waits)], [11, 300]);
  isStop(got["3 #1 lost"], "3 #1 lost", "3", RUN.script_texts["x3-login"].text);
  assert.deepEqual([callsOf(got["3 #1 lost"], "run 3 #1").length, total(got["3 #1 lost"].waits)], [3, 60]);
  isStop(got["9 #2 to #7 lost"], "9 #2 to #7 lost", "9", rowText("9", 1));
  assert.deepEqual([nine.map((id) => callsOf(got["9 #2 to #7 lost"], id).length), total(got["9 #2 to #7 lost"].waits)], [[11, 1, 1, 1, 1, 1], 300], "11 and five ones: 16 calls");
});

test("R89 (R1-FIX2 test 3): only exit 255 is tried again: exits 1 and 2 at rows 7 and 10 make one call and stop with the row's text; an answered call starts the next outage's budget afresh: two outages of 4 minutes, at rows 6 and 8, end in Done", () => {
  const cases = [["run 7 #1", 1, "7"], ["run 7 #1", 2, "7"], ["run 10 #1", 1, "10"], ["run 10 #1", 2, "10"], ["run 10 #2", 1, "10"], ["run 10 #2", 2, "10"]];
  const got = runWalkList([
    // The call's own answer waits behind the failure: a second try would find it, and the run would go on.
    ...cases.map(([id, st]) => fix2Walk(`${id} exits ${st}`, (s) => reply(s, keyOf(id), [fail(st), ...s.replies[keyOf(id)]]))),
    fix2Walk("two outages", (s) => { loseFirst(s, "run 6 #1", 8); loseFirst(s, "run 8 #1", 8); }),
  ]);
  for (const [id, st, row] of cases) {
    const r = got[`${id} exits ${st}`];
    isStop(r, `${id} exits ${st}`, row, rowText(row));
    assert.deepEqual([callsOf(r, id).length, r.waits], [1, []], `${id} exits ${st}: one call, no wait`);
  }
  const two = got["two outages"];
  isDone(two, "two outages");
  assert.deepEqual([callsOf(two, "run 6 #1").length, callsOf(two, "run 8 #1").length], [9, 9], "8 lost tries (4 minutes) and the answer, twice");
});

test("R89 (R1-FIX2 test 4): a send lost until its budget ends clears it: 12 #2 lost for 5 minutes (11 tries, each journalled), 12r then live and ended, and 13 #1, lost once, has a budget of its own: Done. The five minutes of rows 13 and 15b", () => {
  const got = runWalkList([
    fix2Walk("12 #2 lost", (s) => { loseFirst(s, "run 12 #2", LOST_ALL); loseFirst(s, "run 13 #1", 1); }),
    fix2Walk("13 #2 back after 5 minutes", (s) => loseFirst(s, "run 13 #2", 10)),
    fix2Walk("13 #2 back after 5 minutes, then 13r lost", (s) => { loseFirst(s, "run 13 #2", 10); with13(s, "13r/none.out", fail(255), "13r/ended.out"); }),
    fix2Walk("15b #1 back after 5 minutes", (s) => loseFirst(s, "run 15b #1", 10)),
  ]);
  const r = got["12 #2 lost"];
  isDone(r, "12 #2 lost");
  assert.deepEqual([callsOf(r, "run 12 #2").length, callsOf(r, "run 13 #1").length], [11, 2]);
  const j = journalOf(r).filter((l) => l[3] === "run 12 #2").map((l) => `${l[2]} ${l[4]}`.trim());
  assert.deepEqual(j, Array.from({ length: 11 }, () => ["sent", "done exit 255"]).flat(), "a sent and a done line for each try");
  // Rows 13 and 15b count their five minutes from before the send (13 #2, 15b #1), and the send's own tries may use
  // them up. The coordinator's reading, of 2026-12-22: the code stays as it is. A send that came back means that the
  // line is up again, and the read after it still gets one try: it passes when that try is answered, and a read lost
  // then is not tried again.
  for (const [name, id] of [["13 #2 back after 5 minutes", "run 13 #2"], ["15b #1 back after 5 minutes", "run 15b #1"]]) {
    isDone(got[name], name);
    assert.equal(callsOf(got[name], id).length, 11, `${name}: ten lost tries, 300 s, then its answer`);
  }
  const l = got["13 #2 back after 5 minutes, then 13r lost"];
  isStop(l, "13r lost after the five minutes", "13", textOf("x13"));
  assert.equal(callsOf(l, "run 13r #1").length, 2, "13r once before the send, once after it");
});

test("R89 (R1-FIX2 test 5): row 8's known_hosts lines are read once, before the call and its retries: a first try that saves LG's line and is then lost, and a second that answers, pass", () => {
  const r = runWalkList([fix2Walk("8 #1 saved LG's key, then lost", (s) => reply(s, keyOf("run 8 #1"), [{ ...fail(255), append: `npt-lg ${LGKEY}` }, ok()]))])["8 #1 saved LG's key, then lost"];
  isDone(r, "8 #1 saved LG's key, then lost");
  assert.equal(callsOf(r, "run 8 #1").length, 2);
});

test("R89 (R1-FIX2 test 6): a source rule: none of the 25 keys is passed to Invoke-Remote or Send-Remote outside Invoke-RemoteRetry, directly, through a variable or through another function; each is passed to it", () => {
  // Every place of a listed key in the script's own functions (the generated block aside): the nearest command it is an
  // argument of, or, outside any command, its parent node's kind; and each loop over listed keys: the commands its
  // variable goes to.
  const got = runPwsh(String.raw`$keys = @($Run.retry.calls)
$isKey = { param($n) $n -is [System.Management.Automation.Language.StringConstantExpressionAst] -and $keys -ccontains $n.Value }
$places = @(foreach ($f in $Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) {
  foreach ($s in $f.FindAll($isKey, $true)) {
    $p = $s.Parent
    # Up to the nearest command, or to the statement block it stands in (an @(...) list's own block is no such block).
    while ($null -ne $p -and $p -isnot [System.Management.Automation.Language.CommandAst] -and ($p -isnot [System.Management.Automation.Language.StatementBlockAst] -or $p.Parent -is [System.Management.Automation.Language.ArrayExpressionAst])) { $p = $p.Parent }
    $by = 'no command: ' + $s.Parent.GetType().Name
    if ($p -is [System.Management.Automation.Language.CommandAst]) { $by = [string]$p.GetCommandName() }
    [ordered]@{ key = $s.Value; fn = $f.Name; by = $by }
  }
})
$loops = @(foreach ($e in $Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.ForEachStatementAst] }, $true)) {
  $ks = @($e.Condition.FindAll($isKey, $true) | ForEach-Object { $_.Value })
  if ($ks.Count -eq 0) { continue }
  $v = $e.Variable.VariablePath.UserPath
  foreach ($c in $e.Body.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] }, $true)) {
    if (@($c.FindAll({ param($n) $n -is [System.Management.Automation.Language.VariableExpressionAst] -and $n.VariablePath.UserPath -eq $v }, $true)).Count -gt 0) { [ordered]@{ keys = $ks; by = [string]$c.GetCommandName() } }
  }
})
# Who calls the two wrappers at all, and with which keys.
$calls = @(foreach ($f in $Ast.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] }, $false)) {
  foreach ($c in $f.FindAll({ param($n) $n -is [System.Management.Automation.Language.CommandAst] -and @('Invoke-Remote', 'Send-Remote') -contains $n.GetCommandName() }, $true)) { [ordered]@{ fn = $f.Name; by = [string]$c.GetCommandName(); text = $c.Extent.Text } }
})
Out-Result @{ places = $places; loops = $loops; calls = $calls }`);
  assert.ok(got.places.length > 40 && got.calls.length >= 10, `the script's own functions read: ${got.places.length} places, ${got.calls.length} calls`);
  // A key may name a step's context or a journal line, or be compared with one or index its answer; nothing else.
  const FINE = ["Invoke-RemoteRetry", "Get-StepContext", "Add-JournalLine", "no command: BinaryExpressionAst", "no command: IndexExpressionAst", "no command: ArrayLiteralAst"];
  assert.deepEqual(got.places.filter((p) => !FINE.includes(p.by)), [], "no other place");
  assert.deepEqual(got.loops, [{ keys: [2, 3, 4, 5, 6, 7].map((n) => `run 9 #${n}`), by: "Invoke-RemoteRetry" }], "row 9's loop, the one over listed keys, hands them to Invoke-RemoteRetry alone");
  assert.deepEqual([...new Set(got.places.filter((p) => p.by === "no command: ArrayLiteralAst").map((p) => p.fn))], ["Invoke-Row9"], "a list of keys outside a command is that loop's");
  assert.deepEqual(got.calls.filter((c) => c.fn !== "Invoke-RemoteRetry" && RETRY.calls.some((k) => c.text.includes(`'${k}'`))), [], "no listed key in a call of the two wrappers");
  const through = new Set([...got.places.filter((p) => p.by === "Invoke-RemoteRetry").map((p) => p.key), ...got.loops.flatMap((l) => l.keys)]);
  assert.deepEqual(RETRY.calls.filter((k) => !through.has(k)), [], "each of the 25 goes through it");
  // The function itself: a key that is not on the list is an error before any call, and so is an ssh option on a send
  // (Send-Remote takes none, so it would be lost without a word).
  const refused = runPwsh(String.raw`$script:Asked = 0
function Invoke-Remote { $script:Asked++; return [pscustomobject]@{ Status = 0; Lines = @() } }
function Send-Remote { $script:Asked++; return [pscustomobject]@{ Status = 0; Lines = @() } }
$state = [pscustomobject]@{ RetryEnd = $null; Journal = 'x'; StartId = 'x' }
$out = foreach ($c in @(@{ Key = 'run 18 #1'; Send = $true }, @{ Key = 'run 11 #1' }, @{ Key = 'run 12 #2'; Send = $true; Options = @('-o', 'X=y') })) { try { $null = Invoke-RemoteRetry -State $state -HostAlias 'npt-rs' @c; 'no error' } catch { $_.Exception.Message } }
Out-Result @{ said = @($out); asked = $script:Asked }`);
  assert.deepEqual(refused, { said: ["No retried call has the key run 18 #1.", "No retried call has the key run 11 #1.", "A send takes no ssh option: run 12 #2."], asked: 0 });
});

/** A command of the .ps1's own generated block, run by a real bash as sshd would hand it over, RS's two places
 * (the results folder, r1.sh) replaced by this test's: `root`/results and a stand-in r1.sh. */
function rsBash(root, command) {
  const at = [["/var/lib/npt/results", join(root, "results")], ["/opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh", join(root, "r1.sh")]];
  let text = command;
  assert.ok(text.includes(at[1][0]), "the command names r1.sh");
  for (const [from, to] of at) { assert.match(to, /^[\w/.-]+$/, "a path the command holds unquoted"); text = text.split(from).join(to); }
  assert.doesNotMatch(text, /\/var\/lib\/|\/opt\//, "none of RS's own places is left in it");
  const f = join(root, "command.sh");
  writeFileSync(f, `${text}\n`);
  const r = spawnSync("bash", [f], { encoding: "utf8", timeout: 20000 });
  assert.equal(r.error, undefined, "bash ran");
  return r;
}
/** Waits (at most `ms`) until `f` holds; its last answer. */
const until = (f, ms) => { const end = Date.now() + ms; while (!f() && Date.now() < end) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); return f(); };

test("R89 (R1-FIX2 test 7): in a real bash, the script's own two guarded sends: 19 #1's second start leaves run-collect.out's bytes as they were and starts nothing; 16 #2 with a server.chain.log there, server.ended there or not, exits 1 and runs nothing, and without one reaches r1.sh with `chain server`, whose exit status it gives back", () => {
  const cmds = runPwsh("Out-Result @{ collect = [string]$Commands['run 19 #1']; chain = [string]$Commands['run 16 #2'] }");
  const root = mkdtempSync(join(tmpdir(), "npt-guards-"));
  try {
    const chain = join(root, "results", "r1", "chain");
    mkdirSync(chain, { recursive: true });
    const log = join(root, "ran");
    const ran = () => (existsSync(log) ? readFileSync(log, "utf8").trimEnd().split("\n") : []);
    // The stand-in r1.sh: one line per start in `ran`, its number on its own output, and the exit status the test asks.
    writeFileSync(join(root, "r1.sh"), `echo "$*" >> ${log}\necho "start $(wc -l < ${log}): $*"\nif [ -e ${root}/exit ]; then exit "$(cat ${root}/exit)"; fi\n`);
    const out = join(root, "results", "run-collect.out");
    const first = rsBash(root, cmds.collect);
    assert.equal(first.status, 0, first.stderr);
    assert.ok(until(() => existsSync(out) && readFileSync(out, "utf8").endsWith("collect\n"), 10000), "19 #1's first start runs r1.sh collect, its output in run-collect.out");
    assert.deepEqual([ran(), readFileSync(out, "utf8")], [["collect"], "start 1: collect\n"]);
    rsBash(root, cmds.collect);
    assert.ok(!until(() => ran().length > 1 || readFileSync(out, "utf8") !== "start 1: collect\n", 1000), "a second start (a second later): no second collect, and run-collect.out's bytes as they were");
    assert.deepEqual([ran(), readFileSync(out, "utf8")], [["collect"], "start 1: collect\n"]);
    // 16 #2: no chain log: r1.sh runs, and its status comes back (0, then 3).
    rmSync(log);
    for (const st of [0, 3]) {
      writeFileSync(join(root, "exit"), `${st}\n`);
      const r = rsBash(root, cmds.chain);
      assert.deepEqual([r.status, r.stdout, ran()], [st, "start 1: chain server\n", ["chain server"]], `no server.chain.log: r1.sh chain server runs, exit ${st}`);
      rmSync(log);
    }
    writeFileSync(join(root, "exit"), "0\n");
    writeFileSync(join(chain, "server.chain.log"), "a chain's log\n");
    for (const f of [null, "server.ended"]) {
      if (f) writeFileSync(join(chain, f), "ended\n");
      const r = rsBash(root, cmds.chain);
      assert.deepEqual([r.status, r.stdout, r.stderr, ran()], [1, "", "", []], `server.chain.log there${f ? " and server.ended too" : ""}: exit 1, nothing runs`);
    }
    assert.equal(readFileSync(join(chain, "server.ended"), "utf8"), "ended\n", "server.ended is left alone");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("R90 (R1-FIX2 test 8): row 1a: ` Y ` goes on, `N` stops, an empty line and `yes` ask again, each with run.lines 1a; row 2: two misses, each with run.lines 2, then a match go on; three misses stop, and a fourth answer is never asked for; an answer after the 15 minutes, right or wrong, stops with no further question", () => {
  const P1A = "typed: Type y if Hetzner's Primary IPs page shows this address for npt-lg";
  const P2 = `typed: ${DATA.ruling_u8_changes.find((c) => c.ruling === "R68").words}`;
  const [L1A, L2] = [`screen: ${RUN.lines["1a"]}`, `screen: ${RUN.lines["2"]}`];
  // Row 2's fetch lost once, and 15 minutes gone in that wait: the key comes back at the last moment, his answer after it.
  const late = (typed) => (s) => { s.typed = typed; reply(s, FETCH_KEY, [fail(1), ...s.replies[FETCH_KEY]]); s.jumps = [{ at: 1, minutes: 15 }]; };
  const typed = (list) => (s) => { s.typed = list; };
  const got = runWalkList([
    fix2Walk("1a: ' Y '", typed([" Y ", LAST8])),
    fix2Walk("1a: 'N'", typed(["N", "y", LAST8])),
    fix2Walk("1a: an empty line, 'yes', then 'y'", typed(["", "yes", "y", LAST8])),
    fix2Walk("2: two misses, then right", typed(["y", "AAAAAAAA", LAST4, LAST8])),
    fix2Walk("2: three misses", typed(["y", "AAAAAAAA", LAST4, "BBBBBBBB", LAST8])),
    fix2Walk("2: right, after the 15 minutes", late(["y", LAST8, LAST8])),
    fix2Walk("2: wrong, after the 15 minutes", late(["y", "AAAAAAAA", LAST8])),
  ]);
  /** His questions and the two rows' lines, in order. */
  const asked = (r) => r.calls.filter((c) => c.startsWith("typed: ") || c === L1A || c === L2);
  const cases = [
    ["1a: ' Y '", [P1A, P2], null], ["1a: 'N'", [P1A], "1a"], ["1a: an empty line, 'yes', then 'y'", [P1A, L1A, P1A, L1A, P1A, P2], null],
    ["2: two misses, then right", [P1A, P2, L2, P2, L2, P2], null], ["2: three misses", [P1A, P2, L2, P2, L2, P2], "2"],
    ["2: right, after the 15 minutes", [P1A, P2], "2"], ["2: wrong, after the 15 minutes", [P1A, P2], "2"],
  ];
  for (const [name, want, row] of cases) {
    if (row === null) isDone(got[name], name);
    else isStop(got[name], name, row, rowText(row));
    assert.deepEqual(asked(got[name]), want, `${name}: the questions and the lines between them`);
  }
  assert.deepEqual([RUN.lines["1a"], RUN.lines["2"].endsWith(" Three tries in all.")], ["Type y for yes or n for no.", true], "the two lines, the ruling's");
});

test("R91 (R1-FIX2 test 9): row 3: each of its three calls still at 255 when its budget ends stops with x3-login; `lg`, exit 1 at each call and no boot time stop with row 3's own text; run.lines 3 is printed once, when the row has passed, and never at a stop", () => {
  const LOGIN = RUN.script_texts["x3-login"].text;
  assert.equal(LOGIN, "This laptop could not log in to RS. If the line just above says 'Permission denied (publickey)', RS was not created with the key npt-r1: delete LG, then RS. If it says anything else, check the laptop's internet and start the run again with README step 10's command.", "x3-login, as ruled");
  const three = ["run 3 #1", "run 3 #3", "run 3 #2"];
  const got = runWalkList([
    walk("on time"),
    ...three.map((id) => fix2Walk(`${id} lost`, (s) => loseFirst(s, id, LOST_ALL))),
    ...three.map((id) => fix2Walk(`${id} exits 1`, (s) => reply(s, keyOf(id), [fail(1), ...s.replies[keyOf(id)]]))),
    fix2Walk("3 #1 says lg", (s) => reply(s, keyOf("run 3 #1"), [ok(["lg"])])),
    fix2Walk("no boot time", (s) => reply(s, keyOf("run 3 #2"), [ok(["up since a while"])])),
  ]);
  for (const id of three) isStop(got[`${id} lost`], `${id} lost`, "3", LOGIN);
  assert.deepEqual(three.map((id) => callsOf(got[`${id} lost`], id).length), [3, 11, 11], "60 s for the first call, 300 s for the two others");
  for (const n of [...three.map((id) => `${id} exits 1`), "3 #1 says lg", "no boot time"]) isStop(got[n], n, "3", rowText("3"));
  const LINE = `screen: ${RUN.lines["3"]}`;
  for (const [n, r] of Object.entries(got)) assert.equal(r.calls.filter((c) => c === LINE).length, n === "on time" ? 1 : 0, `${n}: line 3`);
  const on1 = got["on time"];
  isDone(on1, "on time");
  const at = on1.calls.indexOf(LINE);
  const last3 = on1.calls.findIndex((c) => c.startsWith("journal: done run 3 #2 T0="));
  const first4 = on1.calls.findIndex((c) => c.endsWith(` ${keyOf("run 4 #1")}`));
  assert.ok(last3 >= 0 && last3 < at && at < first4, `line 3 after row 3's last act and before row 4's first call: ${last3}, ${at}, ${first4}`);
});

test("R88 (R1-FIX2 test 10): row 11 records and never stops: `301`, `000`, exit 28, exit 255, two lines and a line of text each make one call and go on to Done, with one line in summary.txt: the code, or `no answer`; no other text from LG is written anywhere", () => {
  const HELLO = "a line of LG's own words";
  const cases = [
    ["301", ok(["301"]), "301"], ["000", ok(["000"]), "000"], ["000, exit 28", { status: 28, lines: ["000"] }, "000"], ["exit 28, no line", fail(28), "no answer"],
    ["exit 255", fail(255), "no answer"], ["two lines", ok(["301", "200"]), "no answer"], ["a line of text", ok([HELLO]), "no answer"], ["a code with text after it", ok([`301 ${HELLO}`]), "no answer"],
  ];
  const got = runWalkList(cases.map(([n, r]) => fix2Walk(`11: ${n}`, (s) => reply(s, keyOf("run 11 #1"), [r]))));
  for (const [n, , want] of cases) {
    const r = got[`11: ${n}`];
    isDone(r, n);
    assert.equal(callsOf(r, "run 11 #1").length, 1, `${n}: one call`);
    assert.deepEqual(summaryOf(r).filter((l) => l.includes("IPv6")), [`IPv6 fetch from LG: ${want}`], `${n}: its line in summary.txt`);
    for (const [f, t] of Object.entries(r.files)) assert.ok(!t.includes(HELLO), `${n}: LG's words are not in ${f}`);
    assert.ok(!r.printed.some((l) => l.includes(HELLO) || l.includes("IPv6")), `${n}: nothing on the screen`);
  }
});
