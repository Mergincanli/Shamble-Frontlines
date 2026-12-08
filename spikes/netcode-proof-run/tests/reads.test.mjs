// U3m's marker reads (data/commands.json's rows 10r-19r, from the plan's "U3m addendum"), each run inside U2's harness
// root (tests/u2-harness.mjs) in every resume state, as one command string handed to bash -c, as sshd hands it to
// npt's /bin/bash (rs.yaml:19). U3m's terms:
//   1. every read in each state: no trace; an end marker; a trace with no end and no live process; a live process;
//   2. one closing token for every answer; "could not read" (exit != 0, 255 included; empty output; anything but
//      exactly one closing line, last, for this read, with one of its answers) is never a state, and no failed,
//      empty or cut read yields `none`, the one answer that starts anything;
//   3. the pgrep self-match, with the real pgrep: the exact string handed to bash -c with no live process answers
//      `process: none`; a control written without the brackets does match itself;
//   4. row 14's refused re-send is seen by the read before and after the send, not by stderr;
//   5. the replay answers are this run's outputs (tests/fixtures/marker-reads; NPT_FIXTURES=write writes them).
// And the U3m ruling's (R8-R20, as addendum 2 carries them): R9's allow-list for row 19a's re-read of 14r, both ways;
// R13's time-free end for collect; R14's one re-run; R16's split between this start's own send and a resume; R17's
// 14s on a failed and on a half-moved trial; R18's chain patterns on both of a chain's command lines; R19's pattern test.
// In the harness, three swaps, each counted: /var/lib/npt/ is the root's; `-u npt` is this container's user (no npt
// user exists here); the patterns' `'r1[.]sh` gain the root's stand-in path, so another root's r1.sh cannot answer.
// The exact strings run unswapped in the self-match subtest and the no-npt-user subtest. Where U2's stand-ins cannot
// make a state (bring-up, the chains: their blocks need the VM), its markers are written by hand from U1.1's names,
// and a live process is a stand-in process whose command line has r1.sh's form; the fixtures' index says which.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, rmdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { U2, live, shIn, waitEnd, withRoot } from "./u2-harness.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA = JSON.parse(readFileSync(resolve(HERE, "..", "data", "commands.json"), "utf8"));
const READS = Object.fromEntries(Object.entries(DATA.commands).filter(([, e]) => e.read).map(([k, e]) => [e.read.id, { key: k, ...e }]));
const FIX = join(HERE, "fixtures", "marker-reads");
const USER = userInfo().username;
assert.match(USER, /^[a-z_][a-z0-9_-]*$/);

/** The addendum's rule for a read's output: its answer and data lines, or why it could not be read. */
export function parseRead(id, { status, stdout }) {
  const r = READS[id];
  assert.ok(r, `a read ${id}`);
  if (status !== 0) return { ok: false, why: `exit ${status}` };
  if (typeof stdout !== "string" || stdout.trim() === "") return { ok: false, why: "empty output" };
  const lines = stdout.replace(/\n$/, "").split("\n").map((l) => l.replace(/\r$/, ""));
  const tokens = lines.map((l, i) => [l, i]).filter(([l]) => /^read [0-9]+r: /.test(l));
  if (tokens.length !== 1) return { ok: false, why: `${tokens.length} closing lines` };
  const [last, at] = tokens[0];
  if (at !== lines.length - 1) return { ok: false, why: "the closing line is not last" };
  const m = last.match(/^read ([0-9]+r): ([a-z-]+)$/);
  if (!m || m[1] !== id) return { ok: false, why: `another read's or a malformed closing line: ${last}` };
  if (!r.read.answers.includes(m[2])) return { ok: false, why: `not one of its answers: ${m[2]}` };
  return { ok: true, answer: m[2], data: lines.slice(0, -1) };
}

/** R9 (row 19a's pass cell): 14r read again before row 19's send. */
export function passR9(p) {
  if (!p.ok || p.answer !== "moved") return false;
  if (!p.data.some((l) => l === "attempts 1" || l === "attempts 2")) return false;
  const own = ["attempts", "exit.txt", "presence.txt", "INVALID-presence.txt", "stat-before.txt", "stat-after.txt", "cut.txt"];
  return p.data.filter((l) => l.startsWith("probe: ")).map((l) => l.slice(7))
    .every((n) => own.includes(n) || (/^(super-02-a2|room-02-a2|load-02-a2)/.test(n) && !n.endsWith("/")));
}
/** R14's re-run of collect, from 19r's lines (its D - 0:20 gate is the laptop's clock, outside the harness). */
export function decideR14(p) {
  if (!p.ok) return "could not read";
  if (p.answer !== "cut") return p.answer;
  const d = new Set(p.data);
  return d.has("any-block: none") && d.has("run-collect-2.out absent") ? "re-send" : "stop";
}
/** R16: the text a `cut` gives, after this start's own send of the step, or found before any send (a resume). Null
 * where addendum 2 leaves it open (its "Open" list: 16r after a send, R16 against R20; 19r on a resume, R16 against R14). */
export const OPEN_R16 = { "16r": [true], "19r": [false] };
export function textR16(id, sentThisStart) {
  if (OPEN_R16[id]?.includes(sentThisStart)) return null;
  const texts = (row) => DATA.rows[row].stop_texts;
  if (!sentThisStart) return texts(`run ${id}`).find((t) => t.label.startsWith("cut")).full;
  const own = {
    "12r": () => texts("run 12").find((t) => t.label === "Other").full,
    "14r": () => texts("run 14").find((t) => t.label.startsWith("Every other failure")).full,
    "16r": () => texts("run 16").filter((t) => t.role === "printed").at(-1).full,
    "18r": () => texts("run 18").filter((t) => t.role === "printed").at(-1).full,
    "19r": () => "R14",
  }[id];
  return own();
}
/** R17's TRIAL cell: each TRIAL file from OUT/r1/probe/ where present there, else from OUT/trial/ (from 14s's lines). */
export function trialSource(lines) {
  const out = {};
  for (const f of ["presence.txt", "exit.txt"]) out[f] = [`r1/probe/${f}`, `trial/${f}`].find((x) => x in lines) ?? null;
  return out;
}
/** A read as the harness runs it (the three swaps, counted). */
function forHarness(id, root, { user = USER, pattern = true } = {}) {
  let c = READS[id].command;
  const pg = (c.match(/pgrep -u npt -f '/g) ?? []).length;
  assert.equal((c.match(/pgrep /g) ?? []).length, pg, `${id}: every pgrep is pgrep -u npt -f '...'`);
  c = c.replaceAll("/var/lib/npt/", `${root}/var/lib/npt/`).replaceAll("pgrep -u npt -f '", `pgrep -u ${user} -f '`);
  if (pattern) {
    assert.equal((c.match(/'r1\[\.\]sh/g) ?? []).length, pg, `${id}: each pattern starts 'r1[.]sh`);
    c = c.replaceAll("'r1[.]sh", `'${root}/stand-ins/r1[.]sh`);
  }
  return c.replaceAll("<hostline>", DATA.values["<hostline>"].sample);
}
/** One read, in the root, as bash -c. */
const readIn = (id, root, now, opts) => {
  const r = shIn(root, now, forHarness(id, root, opts));
  return { ...r, parsed: parseRead(id, r) };
};
const norm = (root, t) => t.split(root).join("").replace(/\b[0-9a-f]{64}(?=  \/var\/lib\/npt\/results\/r1\.tar\.gz)/g, "<sha256>");
const dataOf = (r) => new Set(r.parsed.data);

/** A stand-in process whose command line has r1.sh's form for `args` (the real pgrep sees it); stop() ends it. */
async function standIn(root, ...args) {
  const p = spawn("bash", ["-c", "sleep 120; :", `${root}/stand-ins/r1.sh`, ...args], { stdio: "ignore", detached: true });
  for (let i = 0; i < 100 && !live(root); i++) await new Promise((r) => setTimeout(r, 20));
  assert.ok(live(root), "the stand-in process lives");
  return { stop: async () => {
    try { process.kill(-p.pid, "SIGKILL"); } catch { /* already gone */ }
    for (let i = 0; i < 100 && live(root); i++) await new Promise((r) => setTimeout(r, 20));
  } };
}
const write = (p, t) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, t); };

// ---- what each state's run printed: the replay answers (term 5) -------------------------------------------------------
const RECORD = []; // { id, state, made, status, stdout, answer }
function record(root, id, state, made, r, want) {
  assert.equal(r.status, 0, `${id} ${state}: exit 0\n${r.stderr}`);
  assert.ok(r.parsed.ok, `${id} ${state}: ${r.parsed.why}\n${r.stdout}`);
  assert.equal(r.parsed.answer, want, `${id} ${state}: answer\n${r.stdout}`);
  RECORD.push({ id, state, made, status: r.status, stdout: norm(root, r.stdout), answer: r.parsed.answer });
}

test("12r, bring-up's markers (hand-made: U2's stand-ins do not run bring-up) in every state", () => withRoot(async (root, vm) => {
  const B = join(vm.R, "bringup");
  record(root, "12r", "none", "fresh harness root", readIn("12r", root, U2.NOW.trial), "none");
  write(join(vm.OUT, "run-bringup.out"), "");
  write(join(B, "attempts"), "attempt 1 2026-12-10T09:00:00Z\n");
  const s = await standIn(root, "bringup");
  const lv = readIn("12r", root, U2.NOW.trial);
  await s.stop();
  record(root, "12r", "live", "hand-made trace, stand-in r1.sh bringup process", lv, "live");
  assert.ok(dataOf(lv).has("process: live") && dataOf(lv).has("any-block: live"));
  record(root, "12r", "cut", "hand-made trace, no end marker, no process", readIn("12r", root, U2.NOW.trial), "cut");
  write(join(B, "STOP"), "C5\n");
  record(root, "12r", "ended-stop", "hand-made STOP (C5)", readIn("12r", root, U2.NOW.trial), "ended");
  unlinkSync(join(B, "STOP"));
  write(join(B, "c5.txt"), "hand-made\n");
  write(join(B, "dist.txt"), "dist: equal to the expected list (3 files)\n");
  write(join(B, "alone.txt"), "alone 1: hand-made\n");
  write(join(B, "done"), "");
  const ended = readIn("12r", root, U2.NOW.trial);
  record(root, "12r", "ended", "hand-made done, c5.txt, dist.txt, alone.txt", ended, "ended");
  for (const l of ["process: none", "any-block: none", "attempts 1", "r1/bringup/done present", "r1/bringup/STOP absent", "r1/bringup/c5.txt present",
    "r1/bringup/DIST-DIFFERS absent", "r1/bringup/TIMING-INVALID absent", "dist.txt: dist: equal to the expected list (3 files)", "alone.txt: alone 1: hand-made"]) {
    assert.ok(dataOf(ended).has(l), `12r ended: ${l}`);
  }
}));

test("13r, LG's boot record (row 13 #2 run on U2's stand-in r1.sh) in every state", () => withRoot(async (root, vm) => {
  record(root, "13r", "none", "fresh harness root", readIn("13r", root, U2.NOW.trial), "none");
  const s = String(U2.NOW.trial - 900);
  const cmd = DATA.commands["run 13 #2"].template.replace(/\bR1SH\b/, vm.R1SH).replace("<s>", s);
  assert.equal(U2.sh(root, U2.NOW.trial, cmd).status, 0);
  const ended = readIn("13r", root, U2.NOW.trial);
  record(root, "13r", "ended", "row 13 #2 on U2's r1.sh", ended, "ended");
  assert.ok(dataOf(ended).has(`lg-boot.txt: ${s}`));
  const st = await standIn(root, "lg-boot", s);
  const lv = readIn("13r", root, U2.NOW.trial);
  await st.stop();
  record(root, "13r", "live", "a stand-in r1.sh lg-boot process: 13r reads the file only", lv, "ended");
  writeFileSync(join(vm.R, "bringup", "lg-boot.txt"), `${s}\n${s}\n`);
  record(root, "13r", "cut-two-lines", "hand-made: two lines of 10 digits (point 10: lg-boot writes one)", readIn("13r", root, U2.NOW.trial), "cut");
  writeFileSync(join(vm.R, "bringup", "lg-boot.txt"), "17973");
  record(root, "13r", "cut", "hand-made: a cut write", readIn("13r", root, U2.NOW.trial), "cut");
}));

test("10r, row 10's known_hosts line (row 10 #3 run in the root, as npt's home) in every state", () => withRoot(async (root) => {
  record(root, "10r", "none", "no .ssh/known_hosts", readIn("10r", root, U2.NOW.trial), "none");
  mkdirSync(join(root, ".ssh"));
  writeFileSync(join(root, ".ssh", "known_hosts"), "192.0.2.99 ssh-ed25519 AAAAother\n");
  record(root, "10r", "none-other", "another host's line only", readIn("10r", root, U2.NOW.trial), "none");
  const add = DATA.commands["run 10 #3"].command.replaceAll("<hostline>", DATA.values["<hostline>"].sample);
  assert.equal(shIn(root, U2.NOW.trial, add).status, 0);
  record(root, "10r", "once", "after row 10 #3", readIn("10r", root, U2.NOW.trial), "once");
  const st = await standIn(root, "bringup");
  const lv = readIn("10r", root, U2.NOW.trial);
  await st.stop();
  record(root, "10r", "live", "a stand-in r1.sh process: 10r reads the file only", lv, "once");
  writeFileSync(join(root, ".ssh", "known_hosts"), `${readFileSync(join(root, ".ssh", "known_hosts"), "utf8")}${DATA.values["<hostline>"].sample}\n`);
  record(root, "10r", "more", "hand-made: the line twice", readIn("10r", root, U2.NOW.trial), "more");
}));

for (const [id, chain] of [["16r", "server"], ["18r", "bites"]]) {
  test(`${id}, the ${chain} chain's markers (hand-made: the chain's blocks need the VM) in every state`, () => withRoot(async (root, vm) => {
    const C = join(vm.R, "chain");
    record(root, id, "none", "fresh harness root", readIn(id, root, U2.NOW.counted), "none");
    write(join(C, `${chain}.chain.log`), "");
    const st = await standIn(root, "chain-run", chain);
    const lv = readIn(id, root, U2.NOW.counted);
    await st.stop();
    record(root, id, "live", `hand-made chain.log, stand-in r1.sh chain-run ${chain} process`, lv, "live");
    const st2 = await standIn(root, "chain", chain);
    const lv2 = readIn(id, root, U2.NOW.counted);
    await st2.stop();
    record(root, id, "live-chain", `hand-made chain.log, stand-in r1.sh chain ${chain} process (the child before its exec: R18)`, lv2, "live");
    record(root, id, "cut", "hand-made chain.log, no ended, no process", readIn(id, root, U2.NOW.counted), "cut");
    write(join(C, `${chain}.ended`), "");
    record(root, id, "ended", "hand-made chain.log and ended", readIn(id, root, U2.NOW.counted), "ended");
    // The other chain's live process is not this chain's: only any-block sees it.
    const other = await standIn(root, "chain-run", chain === "server" ? "bites" : "server");
    const o = readIn(id, root, U2.NOW.counted);
    await other.stop();
    assert.equal(o.parsed.answer, "ended");
    assert.ok(dataOf(o).has("process: none") && dataOf(o).has("any-block: live"));
  }));
}

test("14r, the trial on U2's stand-in r1.sh: none, live, ended, the refused re-send, cut, moved, move-cut, and after the counted probe", () => withRoot(async (root, vm) => {
  const P = join(vm.R, "probe");
  const start = DATA.commands["run 14 #2"].template.replace(/\bR1SH\b/, vm.R1SH).replace(/\bOUT\b/g, vm.OUT);
  const before = readIn("14r", root, U2.NOW.trial);
  record(root, "14r", "none", "fresh harness root", before, "none");
  assert.ok(dataOf(before).has("process: none") && dataOf(before).has("any-block: none") && dataOf(before).has("attempts 0"));
  const st = await standIn(root, "probe");
  const lv = readIn("14r", root, U2.NOW.trial);
  await st.stop();
  record(root, "14r", "live", "a stand-in r1.sh probe process, no trace yet", lv, "live");
  // The first send: none before it; ended, attempts 1, after it.
  assert.equal(U2.sh(root, U2.NOW.trial, start).status, 0);
  await waitEnd(root, () => existsSync(join(P, "presence.txt")) && existsSync(join(P, "exit.txt")));
  const ended = readIn("14r", root, U2.NOW.trial);
  record(root, "14r", "ended", "row 14 #2 on U2's r1.sh, detached", ended, "ended");
  for (const l of ["attempts 1", "exit.txt: probe exit: nonzero 0", "presence.txt: P0: present at both edges", "presence.txt: B1: present at both edges",
    "presence.txt: report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0", "r1/probe/INVALID-presence.txt absent",
    "/var/lib/npt/run/room-02.holder absent".replace("/var", `${root}/var`), "process: none"]) assert.ok(dataOf(ended).has(l), `14r ended: ${l}`);
  // Term 4: a re-send, refused by set -C, exits 0 as the first did; the reads before and after it are the same.
  const again = U2.sh(root, U2.NOW.trial, start);
  assert.equal(again.status, 0, "the refused re-send exits 0");
  await waitEnd(root, () => true);
  const after = readIn("14r", root, U2.NOW.trial);
  assert.equal(after.stdout, ended.stdout, "the read after the re-send equals the read before it: the send started nothing");
  record(root, "14r", "ended-after-refused-resend", "the read after a re-sent row 14 #2", after, "ended");
  // The holder of a room left up: a trace without its end, so cut.
  writeFileSync(join(vm.RUN, "room-02.holder"), "4194304\n");
  record(root, "14r", "cut-holder", "hand-made room-02.holder after the trial", readIn("14r", root, U2.NOW.trial), "cut");
  unlinkSync(join(vm.RUN, "room-02.holder"));
  // A trial cut before its end: presence.txt and exit.txt set aside (hand-made from the real run).
  renameSync(join(P, "presence.txt"), join(root, "presence.txt"));
  renameSync(join(P, "exit.txt"), join(root, "exit.txt"));
  record(root, "14r", "cut", "the real run's presence.txt and exit.txt set aside", readIn("14r", root, U2.NOW.trial), "cut");
  renameSync(join(root, "presence.txt"), join(P, "presence.txt"));
  renameSync(join(root, "exit.txt"), join(P, "exit.txt"));
  // Row 15's move, cut before its last step: trial/ without trial/run-trial.out.
  mkdirSync(join(vm.OUT, "trial"));
  renameSync(join(P, "presence.txt"), join(vm.OUT, "trial", "presence.txt"));
  record(root, "14r", "move-cut", "hand-made: trial/ holds presence.txt only", readIn("14r", root, U2.NOW.trial), "move-cut");
  renameSync(join(vm.OUT, "trial", "presence.txt"), join(P, "presence.txt"));
  rmSync(join(vm.OUT, "trial"), { recursive: true });
  // Row 15's move itself, then 15b's tarball.
  assert.equal(U2.sh(root, U2.NOW.trial, U2.ROW15(vm.OUT)).status, 0);
  const moved = readIn("14r", root, U2.NOW.trial);
  record(root, "14r", "moved", "row 15 on the real trial", moved, "moved");
  assert.deepEqual(moved.parsed.data.filter((l) => l.startsWith("probe: ")), ["probe: attempts"], "row 15's pass rule: probe/ holds attempts alone");
  assert.ok(dataOf(moved).has("attempts 1") && dataOf(moved).has("trial/run-trial.out present") && dataOf(moved).has("trial presence.txt: P0: present at both edges"));
  assert.equal(U2.sh(root, U2.NOW.trial, U2.ROW15B(vm.OUT)).status, 0);
  assert.ok(dataOf(readIn("14r", root, U2.NOW.trial)).has("trial.tar.gz present"));
  // The counted probe (the server chain's `bash "$SELF" probe`): still moved; attempts 2; the -a2 names.
  assert.equal(U2.sh(root, U2.NOW.counted, `${vm.R1SH} probe < /dev/null`).status, 0);
  const counted = readIn("14r", root, U2.NOW.counted);
  record(root, "14r", "moved-after-counted", "after the counted probe (U2's step 3)", counted, "moved");
  assert.ok(dataOf(counted).has("attempts 2") && dataOf(counted).has("probe: room-02-a2-P1.jsonl"));
}));

test("19r, collect on U2's stand-in r1.sh (row 19 #1, detached) in every state", () => withRoot(async (root, vm) => {
  assert.equal(U2.sh(root, U2.NOW.trial, DATA.commands["run 14 #2"].template.replace(/\bR1SH\b/, vm.R1SH).replace(/\bOUT\b/g, vm.OUT)).status, 0);
  await waitEnd(root, () => existsSync(join(vm.R, "probe", "presence.txt")) && existsSync(join(vm.R, "probe", "exit.txt")));
  assert.equal(U2.sh(root, U2.NOW.trial, U2.ROW15(vm.OUT)).status, 0);
  assert.equal(U2.sh(root, U2.NOW.counted, `${vm.R1SH} probe < /dev/null`).status, 0);
  record(root, "19r", "none", "after the counted probe, before collect", readIn("19r", root, U2.NOW.collect), "none");
  const st = await standIn(root, "collect");
  const lv = readIn("19r", root, U2.NOW.collect);
  await st.stop();
  record(root, "19r", "live", "a stand-in r1.sh collect process", lv, "live");
  const start = DATA.commands["run 19 #1"].template.replace(/\bR1SH\b/, vm.R1SH).replace(/\bOUT\b/g, vm.OUT);
  assert.equal(U2.sh(root, U2.NOW.collect, start).status, 0);
  await waitEnd(root, () => existsSync(join(vm.R, "collect", "tarball.sha256")));
  const ended = readIn("19r", root, U2.NOW.collect);
  record(root, "19r", "ended", "row 19 #1 on U2's r1.sh, detached", ended, "ended");
  assert.ok(ended.parsed.data.some((l) => /^tarball\.sha256: [0-9a-f]{64} {2}\S+\/r1\.tar\.gz$/.test(l)), "row 21's line");
  // R13: the end is tarball.sha256's one whole line, whatever the clocks say.
  const T = join(vm.R, "collect", "tarball.sha256");
  const J = join(vm.R, "collect", "judge.txt");
  assert.equal(spawnSync("touch", ["-r", J, T]).status, 0);
  assert.equal(statSync(T, { bigint: true }).mtimeNs, statSync(J, { bigint: true }).mtimeNs, "the same mtime, to the nanosecond");
  record(root, "19r", "ended-equal-mtime", "the real tarball.sha256 touched to judge.txt's time", readIn("19r", root, U2.NOW.collect), "ended");
  writeFileSync(J, "");
  record(root, "19r", "ended-judge-newer", "judge.txt written again after the real tarball.sha256", readIn("19r", root, U2.NOW.collect), "ended");
  const whole = readFileSync(T, "utf8");
  writeFileSync(T, "");
  record(root, "19r", "cut-empty", "hand-made: tarball.sha256 empty", readIn("19r", root, U2.NOW.collect), "cut");
  // A line cut short: 40 of a hash's 64 digits (fixed digits, so the replay answer is the same each run).
  writeFileSync(T, `${"0123456789abcdef".repeat(3).slice(0, 40)}\n`);
  record(root, "19r", "cut-partial", "hand-made: one line, not a whole sha256sum line", readIn("19r", root, U2.NOW.collect), "cut");
  writeFileSync(T, `${whole}${whole}`);
  record(root, "19r", "cut-two-lines", "hand-made: the whole line twice", readIn("19r", root, U2.NOW.collect), "cut");
  writeFileSync(T, whole);
}));

/** The trial, its move and the counted probe, on U2's stand-in r1.sh (row 14 #2 detached, row 15, the chain's probe). */
async function countedProbe(root, vm) {
  assert.equal(U2.sh(root, U2.NOW.trial, DATA.commands["run 14 #2"].template.replace(/\bR1SH\b/, vm.R1SH).replace(/\bOUT\b/g, vm.OUT)).status, 0);
  await waitEnd(root, () => existsSync(join(vm.R, "probe", "presence.txt")) && existsSync(join(vm.R, "probe", "exit.txt")));
  assert.equal(U2.sh(root, U2.NOW.trial, U2.ROW15(vm.OUT)).status, 0);
  assert.equal(U2.sh(root, U2.NOW.counted, `${vm.R1SH} probe < /dev/null`).status, 0);
}
const start = (key, vm) => DATA.commands[key].template.replace(/\bR1SH\b/, vm.R1SH).replace(/\bOUT\b/g, vm.OUT);

test("R14: a cut collect is re-sent once (run 19 #2), ends, refuses a second send, and a second cut stops", () => withRoot(async (root, vm) => {
  await countedProbe(root, vm);
  const T = join(vm.R, "collect", "tarball.sha256");
  assert.equal(U2.sh(root, U2.NOW.collect, start("run 19 #1", vm)).status, 0);
  await waitEnd(root, () => existsSync(T));
  unlinkSync(T);
  const c1 = readIn("19r", root, U2.NOW.collect);
  record(root, "19r", "cut-before-rerun", "the real collect's tarball.sha256 removed", c1, "cut");
  assert.equal(decideR14(c1.parsed), "re-send", "cut, any-block none, run-collect-2.out absent");
  const s2 = U2.sh(root, U2.NOW.collect, start("run 19 #2", vm));
  assert.deepEqual([s2.status, s2.stdout, s2.stderr], [0, "", ""], "row 19's second call: status 0, no output");
  await waitEnd(root, () => existsSync(T));
  const e2 = readIn("19r", root, U2.NOW.collect);
  record(root, "19r", "ended-after-rerun", "run 19 #2 on U2's r1.sh, detached", e2, "ended");
  assert.ok(dataOf(e2).has("run-collect-2.out present"));
  assert.equal(decideR14(e2.parsed), "ended");
  // Once only: a second send of run 19 #2 is refused by its set -C (status 0, the refusal on stderr only).
  const s3 = U2.sh(root, U2.NOW.collect, start("run 19 #2", vm));
  await waitEnd(root, () => true);
  assert.equal(s3.status, 0);
  assert.match(s3.stderr, /run-collect-2\.out: cannot overwrite existing file/);
  assert.equal(readIn("19r", root, U2.NOW.collect).stdout, e2.stdout, "the read after it is the read before it");
  // A second cut: run-collect-2.out present, so it stops with row 19's C2 text.
  unlinkSync(T);
  const c2 = readIn("19r", root, U2.NOW.collect);
  record(root, "19r", "cut-after-rerun", "run 19 #2's tarball.sha256 removed", c2, "cut");
  assert.equal(decideR14(c2.parsed), "stop");
  assert.ok(DATA.rows["run 19"].stop_texts.some((t) => t.words === "C2's"), "row 19's C2 text");
  // A cut with another r1.sh live is no re-send either.
  const st = await standIn(root, "bringup");
  const c3 = readIn("19r", root, U2.NOW.collect);
  await st.stop();
  assert.equal(decideR14(c3.parsed), "stop");
}));

test("R9: row 19a's re-read of 14r passes the counted probe's names, and refuses a trial name, a folder (R8's ls -Ap) or a third attempt", () => withRoot(async (root, vm) => {
  await countedProbe(root, vm);
  const P = join(vm.R, "probe");
  const ok = readIn("14r", root, U2.NOW.counted);
  record(root, "14r", "moved-at-19a", "after the counted probe: row 19a's re-read", ok, "moved");
  assert.ok(passR9(ok.parsed), `the counted -a2 set passes\n${ok.stdout}`);
  copyFileSync(join(vm.OUT, "trial", "load-02.log"), join(P, "load-02.log"));
  const left = readIn("14r", root, U2.NOW.counted);
  record(root, "14r", "moved-trial-left", "hand-made: the trial's load-02.log copied back into r1/probe", left, "moved");
  assert.ok(!passR9(left.parsed), "a trial name left in r1/probe fails R9 (19a's find missed load-02.log)");
  unlinkSync(join(P, "load-02.log"));
  mkdirSync(join(P, "room-02-a2x"));
  const dir = readIn("14r", root, U2.NOW.counted);
  assert.ok(dir.parsed.data.includes("probe: room-02-a2x/"), "R8: ls -Ap marks a folder with /");
  assert.ok(!passR9(dir.parsed), "a folder fails R9");
  rmdirSync(join(P, "room-02-a2x"));
  appendFileSync(join(P, "attempts"), "attempt 3 hand-made\n");
  assert.ok(!passR9(readIn("14r", root, U2.NOW.counted).parsed), "a third attempt fails R9");
  assert.ok(!passR9({ ok: true, answer: "ended", data: ok.parsed.data }), "only moved passes");
}));

test("R16 and R17: a trial that dies before presence.txt reads cut; after this start's own send it gives row 14's own text, on a resume 14r's; 14s keeps it", () => withRoot(async (root, vm) => {
  // U2's stand-in LG cannot store the token, so the trial dies at lg "token 02" (r1.sh's set -e), before r1.sh:592.
  rmSync(join(root, "LG", "var", "lib", "npt-load", "tokens"), { recursive: true });
  assert.equal(readIn("14r", root, U2.NOW.trial).parsed.answer, "none");
  assert.equal(U2.sh(root, U2.NOW.trial, start("run 14 #2", vm)).status, 0);
  await waitEnd(root, () => existsSync(join(vm.OUT, "run-trial.out")));
  const cut = readIn("14r", root, U2.NOW.trial);
  record(root, "14r", "cut-after-send", "row 14 #2 on U2's r1.sh with LG's token store removed: it dies before presence.txt", cut, "cut");
  assert.ok(dataOf(cut).has("attempts 1") && dataOf(cut).has("r1/probe/presence.txt absent") && dataOf(cut).has("process: none"));
  assert.equal(textR16("14r", true), "The trial probe failed; the counted run did not start. Delete LG, then RS.", "after this start's own send: row 14's own text");
  assert.equal(textR16("14r", false), DATA.rows["run 14r"].stop_texts.find((t) => t.label.startsWith("cut")).full, "on a resume: 14r's cut text");
  for (const id of ["12r", "14r", "16r", "18r", "19r"]) for (const sent of [true, false]) {
    if (OPEN_R16[id]?.includes(sent)) assert.equal(textR16(id, sent), null, `${id} ${sent}: open, no text decides it`);
    else assert.ok(textR16(id, sent), `${id} ${sent}`);
  }
  assert.equal(DATA.u3m2_open.length, 3, "addendum 2's three open clashes");
  assert.equal(textR16("12r", true), "Bring-up failed; its output is kept on your laptop. Delete LG, then RS.", "row 12's Other (R15's words)");
  assert.equal(textR16("16r", false), "The server chain stopped on RS without its end marker; no bites were run, and the rest is collected.", "R20");
  // R16's last line, R17's command: row 14s keeps what the failed trial left (no trial/, no presence.txt).
  const k = U2.sh(root, U2.NOW.trial, start("run 14s #1", vm));
  assert.equal(k.status, 1, "sha256sum's status for the four missing TRIAL files: no stop");
  const lines = Object.fromEntries(k.stdout.split("\n").filter(Boolean).map((l) => l.split("  ").reverse()));
  assert.deepEqual(Object.keys(lines), ["trial.tar.gz"]);
  const members = spawnSync("tar", ["-tzf", join(vm.OUT, "trial.tar.gz")], { encoding: "utf8" }).stdout.split("\n");
  assert.ok(members.includes("run-trial.out") && members.includes("r1/probe/attempts"), "the failed trial is kept (C3)");
  assert.deepEqual(trialSource(lines), { "presence.txt": null, "exit.txt": null }, "no TRIAL file to send: each named");
}));

test("R17: row 14s keeps a half-moved trial, and TRIAL's files come from r1/probe where present there, else from trial/", () => withRoot(async (root, vm) => {
  assert.equal(U2.sh(root, U2.NOW.trial, start("run 14 #2", vm)).status, 0);
  await waitEnd(root, () => existsSync(join(vm.R, "probe", "presence.txt")) && existsSync(join(vm.R, "probe", "exit.txt")));
  mkdirSync(join(vm.OUT, "trial"));
  renameSync(join(vm.R, "probe", "presence.txt"), join(vm.OUT, "trial", "presence.txt"));
  assert.equal(readIn("14r", root, U2.NOW.trial).parsed.answer, "move-cut");
  const k = U2.sh(root, U2.NOW.trial, start("run 14s #1", vm));
  assert.equal(k.status, 1, "two TRIAL paths missing: no stop");
  const lines = Object.fromEntries(k.stdout.split("\n").filter(Boolean).map((l) => l.split("  ").reverse()));
  assert.deepEqual(Object.keys(lines), ["trial.tar.gz", "r1/probe/exit.txt", "trial/presence.txt"]);
  const members = spawnSync("tar", ["-tzf", join(vm.OUT, "trial.tar.gz")], { encoding: "utf8" }).stdout.split("\n");
  for (const m of ["trial/presence.txt", "r1/probe/exit.txt", "run-trial.out", "r1/probe/attempts"]) assert.ok(members.includes(m), m);
  assert.deepEqual(trialSource(lines), { "presence.txt": "trial/presence.txt", "exit.txt": "r1/probe/exit.txt" });
}));

test("R19: each live pattern matches its row's start strings and r1.sh's own command line for the step, and never its own read", () => {
  const r1 = readFileSync(resolve(HERE, "..", "..", "netcode-proof", "ops", "runs", "r1.sh"), "utf8").split("\n");
  const self = r1[29].match(/^readonly SELF=(\S+)$/);
  assert.ok(self, "r1.sh:30 holds SELF");
  assert.match(r1[923], /setsid nohup bash "\$SELF" chain-run "\$2" < \/dev\/null/, "r1.sh:924 starts chain-run");
  const STEP = { "12r": ["bringup", ["run 12 #2"]], "14r": ["probe", ["run 14 #2"]], "16r": ["server", ["run 16 #2"], true],
    "18r": ["bites", ["run 18 #1"], true], "19r": ["collect", ["run 19 #1", "run 19 #2"]] };
  for (const [id, [block, starts, chain]] of Object.entries(STEP)) {
    const pat = READS[id].command.match(/pgrep -u npt -f '([^']+)'/)[1];
    const re = new RegExp(pat);
    for (const k of starts) assert.ok(re.test(DATA.commands[k].command), `${id}: ${pat} matches ${k}`);
    const lines = chain ? [`bash ${self[1]} chain ${block}`, `bash ${self[1]} chain-run ${block}`] : [`bash ${self[1]} ${block}`];
    for (const l of lines) assert.ok(re.test(l), `${id}: ${pat} matches ${l}`);
    assert.ok(!re.test(READS[id].command), `${id}: never its own read (term 3)`);
  }
  const bites = new RegExp(READS["18r"].command.match(/pgrep -u npt -f '([^']+)'/)[1]);
  assert.ok(![`bash ${self[1]} chain server`, `bash ${self[1]} chain-run server`].some((l) => bites.test(l)), "the bites pattern is not the server's");
});

test("term 3: the exact reads, handed to bash -c with no live r1.sh, answer no live process; a pattern without brackets matches itself", async () => {
  // No r1.sh of any root may live meanwhile (the reads' own patterns are global here).
  const any = () => spawnSync("pgrep", ["-f", "r1[.]sh"]).status === 0;
  for (let i = 0; i < 600 && any(); i++) await new Promise((r) => setTimeout(r, 100));
  assert.ok(!any(), "no r1.sh lives in the container (run this file alone)");
  await withRoot(async (root) => {
    for (const id of ["12r", "14r", "16r", "18r", "19r"]) {
      const exact = forHarness(id, root, { pattern: false });
      assert.ok(exact.includes("'r1[.]sh") && !exact.includes(`${root}/stand-ins`), `${id}: its patterns as shipped`);
      const r = shIn(root, U2.NOW.trial, exact);
      const p = parseRead(id, r);
      assert.ok(p.ok, `${id}: ${p.why}`);
      assert.ok(p.data.includes("process: none") && p.data.includes("any-block: none"), `${id}: no live process\n${r.stdout}`);
    }
    const control = forHarness("14r", root, { pattern: false }).replace("'r1[.]sh probe'", "'r1.sh probe'");
    const c = shIn(root, U2.NOW.trial, control);
    assert.ok(c.stdout.split("\n").includes("process: live"), `the control's shell matches itself\n${c.stdout}`);
  });
});

test("term 2: a read whose pgrep fails (the exact -u npt: no such user here) cannot be read, never none", { skip: spawnSync("id", ["npt"]).status === 0 && "a user npt exists here" }, () => withRoot(async (root) => {
  for (const id of ["12r", "14r", "16r", "18r", "19r"]) {
    const r = readIn(id, root, U2.NOW.trial, { user: "npt" });
    assert.notEqual(r.status, 0, `${id}: exit status`);
    assert.equal(r.parsed.ok, false, `${id}: ${r.stdout}`);
    assert.doesNotMatch(r.stdout, /^read /m, `${id}: no closing line`);
  }
  // A missing results folder (cd fails): cannot be read either.
  rmSync(join(root, "var", "lib", "npt", "results"), { recursive: true });
  for (const id of ["12r", "13r", "14r", "16r", "18r", "19r"]) assert.equal(readIn(id, root, U2.NOW.trial).parsed.ok, false, id);
}));

test("term 2: no failed, empty, cut or doubled output of any recorded state parses as none, and ssh's 255 is never a state", () => {
  assert.ok(RECORD.length >= 30, `the states recorded: ${RECORD.length}`);
  for (const rec of RECORD) {
    const full = { status: 0, stdout: rec.stdout };
    assert.equal(parseRead(rec.id, full).answer, rec.answer, `${rec.id} ${rec.state}: the full output`);
    const bad = [{ status: 255, stdout: rec.stdout }, { status: 1, stdout: rec.stdout }, { status: null, stdout: rec.stdout }, { status: 0, stdout: "" },
      { status: 0, stdout: "\n" }, { status: 0, stdout: rec.stdout + rec.stdout }, { status: 0, stdout: `${rec.stdout}${rec.stdout.split("\n").at(-2)}\n` },
      { status: 0, stdout: rec.stdout.replace(/read ([0-9]+r): /, (m, i) => `read ${i === "14r" ? "12r" : "14r"}: `) }];
    const lastNl = rec.stdout.length - 1;
    for (let k = 0; k < lastNl; k++) bad.push({ status: 0, stdout: rec.stdout.slice(0, k) });
    for (const b of bad) {
      const p = parseRead(rec.id, b);
      assert.ok(!(p.ok && p.answer === "none"), `${rec.id} ${rec.state}: a bad output read as none: ${JSON.stringify(b).slice(0, 200)}`);
      if (b.status !== 0 || b.stdout.length < lastNl) assert.equal(p.ok, false, `${rec.id} ${rec.state}: a bad output was read`);
    }
  }
});

test("term 5: the replay answers are this run's outputs (tests/fixtures/marker-reads)", () => {
  const files = new Map();
  const index = RECORD.map(({ id, state, made, status, answer }) => ({ id, state, made, status, answer, file: `${id}/${state}.out` }));
  for (const r of RECORD) files.set(`${r.id}/${r.state}.out`, r.stdout);
  files.set("index.json", `${JSON.stringify({ note: "Each read's output in each state, from tests/reads.test.mjs's run in U2's harness root; the root's path removed and r1.tar.gz's hash written <sha256>. made: what made the state.", reads: index }, null, 2)}\n`);
  if (process.env.NPT_FIXTURES === "write") {
    rmSync(FIX, { recursive: true, force: true });
    for (const [p, t] of files) write(join(FIX, p), t);
    return;
  }
  assert.ok(existsSync(FIX), "the replay fixtures exist (NPT_FIXTURES=write makes them)");
  const disk = [];
  const walk = (d, rel = "") => { for (const e of spawnSync("ls", ["-A", d], { encoding: "utf8" }).stdout.split("\n").filter(Boolean)) {
    const p = join(d, e);
    if (spawnSync("test", ["-d", p]).status === 0) walk(p, `${rel}${e}/`); else disk.push(`${rel}${e}`);
  } };
  walk(FIX);
  assert.deepEqual(disk.sort(), [...files.keys()].sort(), "the fixtures' files are this run's");
  for (const [p, t] of files) assert.equal(readFileSync(join(FIX, p), "utf8"), t, `fixture ${p}`);
});
