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
// In the harness, three swaps, each counted: /var/lib/npt/ is the root's; `-u npt` is this container's user (no npt
// user exists here); the patterns' `'r1[.]sh` gain the root's stand-in path, so another root's r1.sh cannot answer.
// The exact strings run unswapped in the self-match subtest and the no-npt-user subtest. Where U2's stand-ins cannot
// make a state (bring-up, the chains: their blocks need the VM), its markers are written by hand from U1.1's names,
// and a live process is a stand-in process whose command line has r1.sh's form; the fixtures' index says which.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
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
  // A collect re-run cut after it emptied judge.txt (r1.sh:804-805): judge.txt newer than tarball.sha256.
  await new Promise((r) => setTimeout(r, 20));
  writeFileSync(join(vm.R, "collect", "judge.txt"), "");
  record(root, "19r", "cut", "hand-made: judge.txt emptied again after tarball.sha256", readIn("19r", root, U2.NOW.collect), "cut");
}));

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
