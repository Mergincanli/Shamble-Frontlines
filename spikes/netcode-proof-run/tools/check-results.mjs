#!/usr/bin/env node
// The container's check of the file he drops into the chat (N21, R4; U5's PF14): one checker for preflight's SAMPLE
// (npt-r1-SAMPLE.zip) and for a run's results file (npt-r1-results.zip), each refused in the other's mode, so the
// SAMPLE's round trip tests the very check the run day's file meets. It prints one verdict line and exits 0 (PASS)
// or 1 (FAIL); it reads nothing but the archive and this repository's data (data/commands.json, data/replay.json).
//   node tools/check-results.mjs sample  <npt-r1-SAMPLE.zip>
//   node tools/check-results.mjs results <npt-r1-results.zip>
// Both modes: every entry a plain relative path with forward slashes; a plain `sha256sum -c SHA256SUMS` with no flag
// (R4) passes; SHA256SUMS lists exactly the archive's other files; RAW-SHA256SUMS holds sha256sum lines for raw/
// tarballs only; every file is on U1.5's list (results_selected: RS's selected files, the laptop's own, the trial's
// two), r1-run.ps1's own names for the ping lines and N27's saved outputs, or, for the SAMPLE, its two SAMPLE files.
// R61 ("Ruling: U5's readings"), both modes, first: no text file of the archive holds a Windows drive path (a letter,
// a colon, a backslash) or the text \Users\; a hit is refused, naming the file and its line number, never the text.
// R55, both modes: RS-LINES holds RS's printed lines for trial.tar.gz and bring-up's tarball, each of its exact form
// (run.results.rs_lines), no name twice; raw/trial.tar.gz's and raw/bringup.tar.gz's RAW-SHA256SUMS lines equal its
// hashes for the same names, and raw/r1.tar.gz's equals collect/tarball.sha256; a tarball with no RS line is named
// 'not compared: no RS line' in the PASS line, and is no failure.
// SAMPLE: SAMPLE.txt marks it; RAW-SHA256SUMS and RS-LINES equal the expected lines (replay.json's sample.raw and
// sample.rs_lines, from the on-time walk); SAMPLE-branches.txt holds every walk of the transcript as expected, in
// order; summary.txt holds every step's verdict, each passed. Results: no SAMPLE mark anywhere (no SAMPLE file, no
// SAMPLE line in summary.txt).
// R71 ("Ruling: U8's two reviews", Q4 = SEC-U8-2), both modes, in this order: (a) before the unpack, from unzip -Z's
// long listing (-l), a link entry, more than 2,000 entries or a declared total over 256 MB is refused (the first
// character of each entry line, and zipinfo's own trailer for the count and the total: nothing else of it is read);
// (b) after the unpack, lstat on every path: anything but a regular file or a folder is refused, and no file is read
// through a link; (c) SHA256SUMS is parsed here before any sha256sum -c: each line one hash and one name, each name one
// of the archive's own files, each archive file but SHA256SUMS listed; (d) every program runs with R71's timeout and
// maxBuffer. Each refusal is R71's fixed text after the mode's "FAIL: ". A name is printed only after R61's refusal has
// passed; an entry whose name itself holds R61's drive path or \Users\ is named by its number in unzip -Z1's list.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// r1-run.ps1's own file names in the results folder: the laptop's ping lines (row 17) and N27's saved outputs
// (rows 4, 6, 7 and 9), each a Save-RunOutput name (tests/preflight.test.mjs checks this list against the .ps1).
export const SCRIPT_NAMES = { ping: "laptop-ping.txt", saved: ["rs-steps.log", "rs-userdata.txt", "rs-peers.txt", "lg-checks.txt"] };
const SAMPLE_FIRST = "SAMPLE: preflight's sample results file (PF14)";
// R61's Windows drive path: a letter, a colon, a backslash (it also matches JSON-escaped text such as `error:\n`).
export const WINDOWS_PATH = /[A-Za-z]:\\/;
/** R61's two patterns on one line of text (or one name). */
const r61Hit = (l) => WINDOWS_PATH.test(l) || l.includes("\\Users\\");
// R71's fixed texts (<name>, <n> and <program> put in), its caps and its two spawn bounds, byte for byte the ruling's
// (tests/preflight.test.mjs holds them equal to commands.json's ruling_u8_changes record, which gen-data reads from
// the plan).
export const R71 = {
  texts: {
    link: "refused: the archive holds a link entry",
    entries: "refused: the archive holds more than 2,000 entries",
    bytes: "refused: the archive unpacks to more than 256 MB",
    not_regular: "refused: <name> is not a regular file or folder",
    line: "refused: SHA256SUMS line <n> is not one hash and one name",
    not_held: "refused: SHA256SUMS names a file the archive does not hold (line <n>)",
    not_listed: "refused: the archive holds a file SHA256SUMS does not list: <name>",
    timeout: "refused: <program> did not finish in 60 s",
  },
  caps: { entries: 2000, bytes: 268435456 },
  spawn: { timeout: 60000, maxBuffer: 16777216 },
};
/** R71 (d): the checker's one spawnSync, so every program it runs has R71's timeout and maxBuffer (and SIGKILL at the
 * timeout, so a program that ignores SIGTERM cannot outlast it); `late` is true only when the timeout ended it. */
function run(program, args, opts = {}) {
  const r = spawnSync(program, args, { ...opts, timeout: R71.spawn.timeout, maxBuffer: R71.spawn.maxBuffer, killSignal: "SIGKILL" });
  return { ...r, late: r.error?.code === "ETIMEDOUT" };
}

/** The verdict on one archive in one mode: { ok, line }. */
export function check(mode, zip, base = BASE) {
  const MODE = mode === "sample" ? "SAMPLE" : "RESULTS";
  const fail = (why) => ({ ok: false, line: `${MODE}: FAIL: ${why}` });
  const late = (program) => fail(R71.texts.timeout.replace("<program>", program));
  if (mode !== "sample" && mode !== "results") return { ok: false, line: `FAIL: the mode is sample or results, not ${mode}` };
  if (!zip || !existsSync(zip) || !statSync(zip).isFile()) return fail(`no archive at ${zip}`);
  const data = JSON.parse(readFileSync(join(base, "data", "commands.json"), "utf8"));
  const replay = JSON.parse(readFileSync(join(base, "data", "replay.json"), "utf8"));
  const list = run("unzip", ["-Z1", zip], { encoding: "utf8" });
  if (list.late) return late("unzip");
  if (list.status !== 0) return fail("the archive cannot be listed (unzip -Z1)");
  const names = list.stdout.replace(/\n$/, "").split("\n").filter((l) => l.length > 0);
  const badAt = names.findIndex((n) => !/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(n) || n.split("/").some((p) => p === "." || p === ".."));
  // R71's names rule: a name that holds R61's drive path or \Users\ is never printed; its number in the list is.
  if (badAt >= 0) return fail(`an entry is no plain relative path: ${r61Hit(names[badAt]) ? `entry ${badAt + 1}, whose name holds a Windows drive path or \\Users\\ (R61)` : names[badAt]}`);
  if (new Set(names).size !== names.length) return fail("an entry is in the archive twice");
  // R71 (a), before the unpack: unzip -Z's long listing. Each entry line's first character (`l`: a link), and the count
  // and the declared total from zipinfo's own trailer ("<n> files, <x> bytes uncompressed, ..."), never its ratio.
  const long = run("unzip", ["-Z", "-l", zip], { encoding: "utf8" });
  if (long.late) return late("unzip");
  const ls = long.status === 0 ? long.stdout.replace(/\n$/, "").split("\n") : [];
  const entries = ls.slice(2, -1);
  const tail = ls.at(-1)?.match(/^(\d+) files?, (\d+) bytes uncompressed, \d+ bytes compressed: /);
  if (!tail || Number(tail[1]) !== entries.length || entries.length !== names.length) return fail("the archive cannot be listed (unzip -Z -l)");
  if (entries.some((l) => l[0] === "l")) return fail(R71.texts.link);
  if (entries.length > R71.caps.entries) return fail(R71.texts.entries);
  if (Number(tail[2]) > R71.caps.bytes) return fail(R71.texts.bytes);
  const at = mkdtempSync(join(tmpdir(), "npt-check-"));
  try {
    const un = run("unzip", ["-q", zip, "-d", at]);
    if (un.late) return late("unzip");
    if (un.status !== 0) return fail("the archive cannot be unpacked");
    // R71 (b): lstat on every path, so a link is never followed; each kept apart until R61 has passed.
    const files = [];
    const odd = [];
    const walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); const s = lstatSync(p); const rel = relative(at, p).split("\\").join("/"); if (s.isDirectory()) walk(p); else if (s.isFile()) files.push(rel); else odd.push(rel); } };
    walk(at);
    files.sort();
    odd.sort();
    // R61: a Windows drive path or \Users\ in any regular file, by its file and line number only.
    for (const f of files) {
      const hit = readFileSync(join(at, f), "utf8").split("\n").findIndex(r61Hit);
      if (hit >= 0) return fail(`a file holds a Windows drive path or \\Users\\ (R61): ${f}, line ${hit + 1}`);
    }
    if (odd.length) return fail(R71.texts.not_regular.replace("<name>", odd[0]));
    const RL = data.run.results.rs_lines;
    for (const req of ["SHA256SUMS", "RAW-SHA256SUMS", "summary.txt", RL.file]) if (!files.includes(req)) return fail(`no ${req}`);
    // R71 (c): SHA256SUMS parsed here, before any sha256sum -c: one hash and one name a line, each name one of the
    // archive's own files, each of its other files listed; then exactly once each (no name twice, not itself).
    const sumLines = readFileSync(join(at, "SHA256SUMS"), "utf8").replace(/\n$/, "").split("\n").map((l) => l.match(/^[0-9a-f]{64} {2}(.+)$/));
    const badLine = sumLines.findIndex((m) => m === null);
    if (badLine >= 0) return fail(R71.texts.line.replace("<n>", String(badLine + 1)));
    const notHeld = sumLines.findIndex((m) => !files.includes(m[1]));
    if (notHeld >= 0) return fail(R71.texts.not_held.replace("<n>", String(notHeld + 1)));
    const listed = sumLines.map((m) => m[1]).sort();
    const others = files.filter((f) => f !== "SHA256SUMS");
    const unlisted = others.find((f) => !listed.includes(f));
    if (unlisted !== undefined) return fail(R71.texts.not_listed.replace("<name>", unlisted));
    if (JSON.stringify(listed) !== JSON.stringify(others)) return fail("SHA256SUMS does not list exactly the archive's other files");
    // R4: a plain sha256sum -c SHA256SUMS, with no flag, over the archive's own files only.
    const sums = run("sha256sum", ["-c", "SHA256SUMS"], { cwd: at, encoding: "utf8" });
    if (sums.late) return late("sha256sum");
    if (sums.status !== 0) return fail(`sha256sum -c SHA256SUMS: ${(sums.stdout + sums.stderr).split("\n").find((l) => !/: OK$/.test(l) && l.length > 0) ?? `exit ${sums.status}`}`);
    const raw = readFileSync(join(at, "RAW-SHA256SUMS"), "utf8").replace(/\n$/, "").split("\n").filter((l) => l.length > 0);
    const rawOk = /^[0-9a-f]{64} {2}raw\/(r1|trial|bringup)\.tar\.gz$/;
    const badRaw = raw.filter((l) => !rawOk.test(l));
    if (badRaw.length) return fail(`RAW-SHA256SUMS holds a line that is no raw tarball's: ${badRaw[0]}`);
    if (new Set(raw.map((l) => l.slice(66))).size !== raw.length) return fail("RAW-SHA256SUMS names a tarball twice");
    // R55: RS-LINES, each line of its exact form, no name twice; each raw tarball against RS's line for it.
    const rsLines = readFileSync(join(at, RL.file), "utf8").replace(/\n$/, "").split("\n").filter((l) => l.length > 0);
    const rsForm = new RegExp(RL.form);
    const badRs = rsLines.findIndex((l) => !rsForm.test(l));
    if (badRs >= 0) return fail(`${RL.file} line ${badRs + 1} is not of its form (64 hex digits, two spaces, ${RL.names.join(" or ")})`);
    if (new Set(rsLines.map((l) => l.slice(66))).size !== rsLines.length) return fail(`${RL.file} names a tarball twice`);
    const tbFile = files.includes("collect/tarball.sha256") ? readFileSync(join(at, "collect", "tarball.sha256"), "utf8") : null;
    const tb = tbFile === null ? null : tbFile.match(/^([0-9a-f]{64}) {2}\/var\/lib\/npt\/results\/r1\.tar\.gz\n?$/);
    if (tbFile !== null && !tb) return fail("collect/tarball.sha256 is not one sha256sum line for r1.tar.gz");
    const equal = [];
    const notCompared = [];
    for (const l of raw) {
      const name = l.slice(70);
      const want = name === "r1.tar.gz" ? tb?.[1] : rsLines.find((x) => x.slice(66) === name)?.slice(0, 64);
      if (want === undefined) { notCompared.push(name); continue; }
      if (l.slice(0, 64) !== want) return fail(`RAW-SHA256SUMS's ${name} line differs from RS's (${name === "r1.tar.gz" ? "collect/tarball.sha256" : RL.file})`);
      equal.push(name);
    }
    const compared = `${equal.length ? `; equal to RS's: ${equal.join(", ")}` : ""}${notCompared.length ? `; ${RL.not_compared}: ${notCompared.join(", ")}` : ""}`;
    // U1.5's list, with the script's own names, and the SAMPLE's two files in its mode only.
    const R = data.run.results;
    const laptop = R.laptop_made.map((x) => (x === "the laptop ping lines" ? SCRIPT_NAMES.ping : x));
    const exact = [...R.from_rs.filter((x) => !x.endsWith("/")), ...laptop, ...R.trial_sent, ...SCRIPT_NAMES.saved, ...(mode === "sample" ? replay.sample.lists : [])];
    const folders = R.from_rs.filter((x) => x.endsWith("/"));
    const stray = files.filter((f) => !exact.includes(f) && !folders.some((d) => f.startsWith(d)));
    const summary = readFileSync(join(at, "summary.txt"), "utf8").replace(/\n$/, "").split("\n");
    const marked = files.filter((f) => f.split("/").some((p) => p.startsWith("SAMPLE")));
    const sha = createHash("sha256").update(readFileSync(zip)).digest("hex");
    if (mode === "results") {
      if (marked.length || summary.some((l) => l.startsWith("SAMPLE"))) return fail("this is a SAMPLE, not a run's results file");
      if (stray.length) return fail(`a file not on the results' list: ${stray[0]}`);
      return { ok: true, line: `RESULTS: PASS: ${sha}; sha256sum -c SHA256SUMS: ${others.length} files OK; RAW-SHA256SUMS: ${raw.map((l) => l.slice(70)).join(", ") || "no tarball"}${compared}` };
    }
    // The SAMPLE's own checks.
    if (!files.includes("SAMPLE.txt") || !readFileSync(join(at, "SAMPLE.txt"), "utf8").startsWith(SAMPLE_FIRST)) return fail("no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE");
    if (stray.length) return fail(`a file not on the SAMPLE's list: ${stray[0]}`);
    const missing = exact.filter((f) => !files.includes(f) && !SCRIPT_NAMES.saved.includes(f));
    if (missing.length) return fail(`a file the SAMPLE must hold is missing: ${missing[0]}`);
    if (folders.some((d) => !files.some((f) => f.startsWith(d)))) return fail("a folder the SAMPLE must hold is empty or missing");
    if (JSON.stringify(raw) !== JSON.stringify(replay.sample.raw)) return fail("RAW-SHA256SUMS's lines are not the expected ones");
    if (JSON.stringify(rsLines) !== JSON.stringify(replay.sample.rs_lines)) return fail(`${RL.file}'s lines are not the expected ones`);
    const branches = readFileSync(join(at, "SAMPLE-branches.txt"), "utf8").replace(/\n$/, "").split("\n");
    const n = replay.walks.length;
    const want = replay.walks.map((w, i) => `SAMPLE ${i + 1}/${n} as expected: ${w.name}`);
    const off = want.filter((w, i) => branches[i] !== w);
    if (branches.length !== n || off.length) return fail(`${off.length || Math.abs(branches.length - n)} branch(es) not as expected, the first: ${branches.find((b, i) => b !== want[i]) ?? want[branches.length]}`);
    const steps = data.preflight.order.filter((id) => id !== "PF14");
    const verdict = (id) => summary.find((l) => l.startsWith(`${id}: `))?.slice(id.length + 2);
    const notPassed = steps.filter((id) => verdict(id) !== "passed");
    if (notPassed.length) return fail(`step(s) not passed in summary.txt: ${notPassed.map((id) => `${id} ${verdict(id) ?? "missing"}`).join(", ")}`);
    if (verdict("PF14") !== "this file") return fail("summary.txt does not name PF14's file");
    return { ok: true, line: `SAMPLE: PASS: ${sha}; sha256sum -c SHA256SUMS: ${others.length} files OK; RAW-SHA256SUMS: ${raw.length} lines as expected${compared}; ${n} of ${n} branches as expected; ${steps[0]}-${steps.at(-1)} passed` };
  } finally {
    rmSync(at, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = check(process.argv[2], process.argv[3] ? resolve(process.argv[3]) : undefined);
  console.log(r.line);
  process.exit(r.ok ? 0 : 1);
}
