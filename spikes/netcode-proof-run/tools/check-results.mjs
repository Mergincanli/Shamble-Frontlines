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
// SAMPLE: SAMPLE.txt marks it; RAW-SHA256SUMS equals the expected lines (replay.json's sample.raw, from the on-time
// walk); SAMPLE-branches.txt holds every walk of the transcript as expected, in order; summary.txt holds every
// step's verdict, each passed. Results: no SAMPLE mark anywhere (no SAMPLE file, no SAMPLE line in summary.txt);
// SHA256SUMS, RAW-SHA256SUMS and summary.txt there; r1.tar.gz's line, when collect/tarball.sha256 is there, equal to
// RS's. R4 compares every RAW line with RS's, but the trial's and bring-up's RS lines never travel in the archive: the
// PASS line names them as not compared here (the laptop checked each copy against RS's line at row 21).
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// r1-run.ps1's own file names in the results folder: the laptop's ping lines (row 17) and N27's saved outputs
// (rows 4, 6, 7 and 9), each a Save-RunOutput name (tests/preflight.test.mjs checks this list against the .ps1).
export const SCRIPT_NAMES = { ping: "laptop-ping.txt", saved: ["rs-steps.log", "rs-userdata.txt", "rs-peers.txt", "lg-checks.txt"] };
const SAMPLE_FIRST = "SAMPLE: preflight's sample results file (PF14)";

/** The verdict on one archive in one mode: { ok, line }. */
export function check(mode, zip, base = BASE) {
  const MODE = mode === "sample" ? "SAMPLE" : "RESULTS";
  const fail = (why) => ({ ok: false, line: `${MODE}: FAIL: ${why}` });
  if (mode !== "sample" && mode !== "results") return { ok: false, line: `FAIL: the mode is sample or results, not ${mode}` };
  if (!zip || !existsSync(zip) || !statSync(zip).isFile()) return fail(`no archive at ${zip}`);
  const data = JSON.parse(readFileSync(join(base, "data", "commands.json"), "utf8"));
  const replay = JSON.parse(readFileSync(join(base, "data", "replay.json"), "utf8"));
  const list = spawnSync("unzip", ["-Z1", zip], { encoding: "utf8" });
  if (list.status !== 0) return fail("the archive cannot be listed (unzip -Z1)");
  const names = list.stdout.replace(/\n$/, "").split("\n").filter((l) => l.length > 0);
  const bad = names.filter((n) => !/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(n) || n.split("/").some((p) => p === "." || p === ".."));
  if (bad.length) return fail(`an entry is no plain relative path: ${bad[0]}`);
  if (new Set(names).size !== names.length) return fail("an entry is in the archive twice");
  const at = mkdtempSync(join(tmpdir(), "npt-check-"));
  try {
    if (spawnSync("unzip", ["-q", zip, "-d", at]).status !== 0) return fail("the archive cannot be unpacked");
    const files = [];
    const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else files.push(relative(at, p).split("\\").join("/")); } };
    walk(at);
    files.sort();
    for (const req of ["SHA256SUMS", "RAW-SHA256SUMS", "summary.txt"]) if (!files.includes(req)) return fail(`no ${req}`);
    // R4: a plain sha256sum -c SHA256SUMS, with no flag.
    const sums = spawnSync("sha256sum", ["-c", "SHA256SUMS"], { cwd: at, encoding: "utf8" });
    if (sums.status !== 0) return fail(`sha256sum -c SHA256SUMS: ${(sums.stdout + sums.stderr).split("\n").find((l) => !/: OK$/.test(l) && l.length > 0) ?? `exit ${sums.status}`}`);
    const listed = readFileSync(join(at, "SHA256SUMS"), "utf8").replace(/\n$/, "").split("\n").map((l) => l.slice(66)).sort();
    const others = files.filter((f) => f !== "SHA256SUMS");
    if (JSON.stringify(listed) !== JSON.stringify(others)) return fail("SHA256SUMS does not list exactly the archive's other files");
    const raw = readFileSync(join(at, "RAW-SHA256SUMS"), "utf8").replace(/\n$/, "").split("\n").filter((l) => l.length > 0);
    const rawOk = /^[0-9a-f]{64} {2}raw\/(r1|trial|bringup)\.tar\.gz$/;
    const badRaw = raw.filter((l) => !rawOk.test(l));
    if (badRaw.length) return fail(`RAW-SHA256SUMS holds a line that is no raw tarball's: ${badRaw[0]}`);
    if (new Set(raw.map((l) => l.slice(66))).size !== raw.length) return fail("RAW-SHA256SUMS names a tarball twice");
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
      const tb = files.includes("collect/tarball.sha256") ? readFileSync(join(at, "collect", "tarball.sha256"), "utf8").match(/^([0-9a-f]{64}) {2}\/var\/lib\/npt\/results\/r1\.tar\.gz\n?$/) : null;
      if (files.includes("collect/tarball.sha256")) {
        if (!tb) return fail("collect/tarball.sha256 is not one sha256sum line for r1.tar.gz");
        const r1 = raw.find((l) => l.endsWith("  raw/r1.tar.gz"));
        if (!r1 || r1.slice(0, 64) !== tb[1]) return fail("RAW-SHA256SUMS's r1.tar.gz line differs from RS's (collect/tarball.sha256)");
      }
      // R4 compares every RAW line with RS's; only r1.tar.gz's RS line (collect/tarball.sha256) travels in the archive,
      // so the others are named as not compared here (the laptop checked each copy against RS's line, row 21).
      const notCompared = raw.map((l) => l.slice(70)).filter((f) => !(tb && f === "r1.tar.gz"));
      return { ok: true, line: `RESULTS: PASS: ${sha}; sha256sum -c SHA256SUMS: ${others.length} files OK; RAW-SHA256SUMS: ${raw.map((l) => l.slice(70)).join(", ") || "no tarball"}${tb ? "; r1.tar.gz equal to RS's" : ""}${notCompared.length ? `; not compared here (no RS line in the archive): ${notCompared.join(", ")}` : ""}` };
    }
    // The SAMPLE's own checks.
    if (!files.includes("SAMPLE.txt") || !readFileSync(join(at, "SAMPLE.txt"), "utf8").startsWith(SAMPLE_FIRST)) return fail("no SAMPLE mark (SAMPLE.txt): this is not preflight's SAMPLE");
    if (stray.length) return fail(`a file not on the SAMPLE's list: ${stray[0]}`);
    const missing = exact.filter((f) => !files.includes(f) && !SCRIPT_NAMES.saved.includes(f));
    if (missing.length) return fail(`a file the SAMPLE must hold is missing: ${missing[0]}`);
    if (folders.some((d) => !files.some((f) => f.startsWith(d)))) return fail("a folder the SAMPLE must hold is empty or missing");
    if (JSON.stringify(raw) !== JSON.stringify(replay.sample.raw)) return fail("RAW-SHA256SUMS's lines are not the expected ones");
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
    return { ok: true, line: `SAMPLE: PASS: ${sha}; sha256sum -c SHA256SUMS: ${others.length} files OK; RAW-SHA256SUMS: ${raw.length} lines as expected; ${n} of ${n} branches as expected; ${steps[0]}-${steps.at(-1)} passed` };
  } finally {
    rmSync(at, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = check(process.argv[2], process.argv[3] ? resolve(process.argv[3]) : undefined);
  console.log(r.line);
  process.exit(r.ok ? 0 : 1);
}
