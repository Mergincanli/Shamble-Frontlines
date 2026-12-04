#!/usr/bin/env node
// B3: PM-0001-30's container run (plan-b3.md section 12; Mustafa's go of 4 Dec). From the repository root, under the
// lane lock as c-u4r-runs.mjs is run:
//   node spikes/netcode-proof/ops/runs/c-b3-pm-0001-30.mjs --date YYYY-MM-DD (--go 1|2|3 | --short) [--dry]
// - Three recordings (his RECORDINGS: SS-P0-s4, SS-P2-s1, ES-P3-s2), made again by `npt-lab scenario --record` at their
//   manifest entries' settings, each replayed to a real room (npt-server) over WebTransport and over WebSocket by
//   `npt-lab netreplay`; then the wall-clock fault's pair on the first; then `npt-judge --only PM-0001-30` once.
//   `netreplay --count` checks each recording's SHA-256 and gives the room its count (`recording_commands`: all-ran).
// - Each run: two free loopback ports; the room's settings (machine role C, layer L2, profile P0, the recording's scene,
//   seed and clients, option B, warm-up D 300 ticks, end tick D + its ticks, the tick hash, suite both-transports,
//   recording, twin, depth L 7); the room in its own process group with stdin held open (it ends itself at its end
//   tick), OPEN awaited 30 s; netreplay bounded at the run's length plus 120 s; a timeout or a throw kills both groups;
//   the token file is deleted after.
// - The guard (RUN-COUNTS): both exits 0, a clean footer, exactly D + ticks tick records, netreplay's OK with every
//   command sent, and the room's sums late 0, refused 0, accepted the count. The fault run: late 0 and accepted the
//   count, its refused sum printed, never VOID for it (the fault changes the aim on every copy, so the room refuses
//   copies: WALLCLOCK-COPIES, his to decide). Any other miss is VOID: the go stops, the judge still runs, and runs.txt
//   says NOT COUNTED. No late-command run (FAULT-ID-HOME, the netcode chat's).
// - RERUN (his (a) of 2 Dec): every go's logs kept; a set counts whole, from one go; at most three goes, each its own
//   set (go<N>, refused once started; go N only after go N-1 read VOID or INVALID). Raw logs: .gate/netcode-proof-test/
//   runs/<set>-<commit12>/ (rooms/ judged); a go's verdict.json and runs.txt: results/c-b3-pm-0001-30/go<N>-<commit12>/.
// - `--short`: an uncounted set on 300-tick recordings with the script's own manifest, all under .gate/ (section 12's
//   --ticks/--set by this mechanism). `--dry`: prints every build, command and settings file, and runs nothing.
// - Its order is c-u4r-runs.mjs's (git checks, CARGO_TARGET_DIR refusal, names, the floor before each build and run,
//   spikes/netcode-proof re-checked before the judge); its helpers are imported, never copied.

import { spawn } from "node:child_process";
import { createSocket } from "node:dgram";
import { copyFileSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { loadavg } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { run } from "../../check.mjs";
import { GATE, ROOT, SPIKE, build, committed, floor, sh, sha256 } from "./c-u4f-r2.mjs";
import { RUN_LIMIT_MS, nameProblems, setParts, spikeChanged } from "./c-u4r-runs.mjs";

const [MARK, WALLCLOCK] = ["PM-0001-30", "PM-0001-30/wallclock"];
/** The room's warm-up D (the replay's start tick), the replay's lead L (buffer_depth_ticks_count), the tick rate. */
const [D, LEAD, TICK_HZ] = [300, 7, 30];
const OPEN_MS = 30_000;
/** A run's projected room log, bytes: an estimate, about 500 B a tick record at 48 clients, doubled. */
const RUN_BYTES = 10_000_000;
const SCENES = { 1: "SS", 2: "ES" };
const RECORDINGS = [["precheck-recordings.json", "SS-P0-s4"], ["det-recordings.json", "SS-P2-s1"], ["det-recordings.json", "ES-P3-s2"]];
const HOME = join(SPIKE, "results", "c-b3-pm-0001-30");
const loads = () => loadavg().map((x) => x.toFixed(2)).join(" ");

/** A free loopback port for UDP or TCP now (bound and released: the room binds it next). */
const freePort = (udp) =>
  new Promise((ok, fail) => {
    const s = (udp ? createSocket("udp4") : createServer()).once("error", fail);
    const got = () => {
      const { port } = s.address();
      s.close(() => ok(port));
    };
    (udp ? s.bind : s.listen).call(s, 0, "127.0.0.1", got);
  });

/** `promise`'s value, or "timeout" after `ms`. */
const within = (ms, promise) => Promise.race([promise, new Promise((ok) => setTimeout(() => ok("timeout"), ms).unref())]);

/** A process in its own group: its last 64 KiB of output, its exit (a code or why not), OPEN seen, and a group kill. */
function start(exe, args, errFile) {
  const p = spawn(exe, args, { cwd: ROOT, detached: true, stdio: ["pipe", "pipe", errFile ? openSync(errFile, "w") : "pipe"] });
  let out = "";
  p.stdin.on("error", () => {});
  for (const s of [p.stdout, p.stderr]) s?.on("data", (b) => (out = (out + b).slice(-65_536)));
  const exit = new Promise((ok) => {
    p.once("exit", (code, sig) => ok(code ?? `by ${sig}`));
    p.once("error", (e) => ok(`not started (${e.code})`));
  });
  const opened = new Promise((ok) => {
    p.stdout.on("data", () => /^OPEN$/m.test(out) && ok(true));
    exit.then(() => ok(false));
  });
  const kill = () => {
    try {
      process.kill(-p.pid, "SIGKILL");
    } catch {
      // ESRCH: no process of the group is left.
    }
  };
  return { p, exit, opened, out: () => out, kill };
}

/** The room log's tick records counted, its three command counts summed over every tick, and its footer's end. */
function roomSums(path) {
  try {
    const recs = readFileSync(path, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
    const ticks = recs.filter((r) => r.k === "tick");
    const sum = (name) => ticks.reduce((s, t) => s + (t.v?.[name] ?? Number.NaN), 0);
    const [late, refused, accepted] = ["late_count", "cmd_refused_count", "cmd_accepted_count"].map(sum);
    const most = (name) => ticks.reduce((m, t) => Math.max(m, t.v?.[name] ?? 0), 0);
    const worst = `worst tick: jitter ${most("start_jitter_ns") / 1e6} ms, ${most("wake_ticks_count")} ticks a wake, work ${most("work_ns") / 1e6} ms`;
    return { ticks: ticks.length, late, refused, accepted, worst, ended: recs.find((r) => r.k === "footer")?.ended ?? "none" };
  } catch (e) {
    return { ticks: 0, late: Number.NaN, refused: Number.NaN, accepted: Number.NaN, worst: "worst tick: unread", ended: `unreadable (${e.message})` };
  }
}

/** The guard's misses for run `r` (the module text); empty when the run counts. */
export function guardMisses(r, exits, said, s) {
  const { count, ticks } = r.rec;
  const why = [];
  if (exits.room !== 0) why.push(`the room exited ${exits.room}`);
  if (exits.replay !== 0) why.push(`netreplay exited ${exits.replay}`);
  if (s.ended !== "clean") why.push(`the room log's footer: ${s.ended}`);
  if (s.ticks !== D + ticks) why.push(`${s.ticks} tick records, not ${D + ticks}`);
  if (!said.includes(`commands ${count}, sent ${count},`) || !said.endsWith(": OK")) why.push("netreplay did not send every command");
  if (s.late !== 0 || s.accepted !== count) why.push(`late ${s.late} and accepted ${s.accepted}, not 0 and ${count}`);
  if (r.role !== "bite" && s.refused !== 0) why.push(`refused ${s.refused}, not 0`);
  return why;
}

/** One run (the module text): its runs.txt line and whether it is VOID. */
async function oneRun(r, ctx) {
  const dir = join(ctx.rooms, r.run);
  const [wt, ws] = ctx.dry ? [0, 0] : await Promise.all([freePort(true), freePort(false)]);
  const s = {
    ...ctx.base, run: r.run, role: r.role, seed: r.rec.seed, scene: SCENES[r.rec.scene], clients: r.rec.clients,
    transport: r.transport, twin: r.twin, recording: r.rec.name, recording_commands: r.rec.count, end_tick: D + r.rec.ticks,
    wt_bind: `127.0.0.1:${wt}`, ws_bind: `127.0.0.1:${ws}`, log: join(dir, "room.jsonl"), token_file: join(dir, "tokens"),
    hash_path: join(dir, "hash", "room.json"), ...(r.bite ? { bite: r.bite } : {}),
  };
  const file = join(dir, "settings.json");
  const server = r.bite ? ctx.exe.serverBites : ctx.exe.server;
  const replayArgs = (pin) => ["netreplay", "--manifest", r.rec.manifest, "--name", r.rec.name, "--recording", r.rec.file,
    "--transport", r.transport, "--addr", `127.0.0.1:${r.transport === "wt" ? wt : ws}`, "--pin", pin,
    "--tokens", s.token_file, "--start-tick", String(D), "--lead", String(LEAD)];
  if (ctx.dry) {
    console.log(`## ${r.run}\n${JSON.stringify(s)}\n$ ${server} --settings ${file}\n$ ${ctx.exe.lab} ${replayArgs("<value_hex>").join(" ")}`);
    return { line: `${r.run}: dry`, void: false };
  }
  mkdirSync(join(dir, "hash"), { recursive: true });
  writeFileSync(file, `${JSON.stringify(s, null, 1)}\n`);
  const [t0, load] = [Date.now(), loads()];
  const room = start(server, ["--settings", file], join(dir, "room-stderr.txt"));
  const exits = { room: "not ended", replay: "not run" };
  let [replay, said] = [null, ""];
  try {
    if ((await within(OPEN_MS, room.opened)) === true) {
      const pin = JSON.parse(readFileSync(s.hash_path, "utf8")).value_hex;
      replay = start(ctx.exe.lab, replayArgs(pin));
      exits.replay = await within(((D + r.rec.ticks) / TICK_HZ + 120) * 1000, replay.exit);
      said = replay.out().trim().split("\n").pop() ?? "";
    } else exits.room = `${await within(1, room.exit)}, no OPEN within ${OPEN_MS / 1000} s`;
    // A replay that ended early leaves the room running to its end tick: stdin closed ends it now.
    if (exits.replay !== 0) room.p.stdin.end();
    if (exits.room === "not ended") exits.room = await within(60_000, room.exit);
  } finally {
    room.p.stdin.end();
    room.kill();
    replay?.kill();
    rmSync(s.token_file, { force: true });
  }
  const sums = roomSums(s.log);
  const misses = guardMisses(r, exits, said, sums);
  const counts = `room exit ${exits.room}, ${sums.ticks} tick records, accepted ${sums.accepted}, late ${sums.late}, refused ${sums.refused}, ${sums.worst}`;
  const build = r.bite ? "bites build" : "measured build";
  const line = `${r.run} (${r.role}, ${r.transport}, ${build}, ${r.rec.name}): ${counts}; ${said || "netreplay: no summary"} (wall ${((Date.now() - t0) / 1000).toFixed(1)} s, load at its start ${load}): ${misses.length ? `VOID: ${misses.join("; ")}` : "counts"}`;
  console.log(line);
  return { line, void: misses.length > 0 };
}

/** The set's recordings: each made again (or, `short`, 300 ticks long, with the script's own manifest) and counted. */
function recordings(ctx) {
  const recs = RECORDINGS.map(([m, name]) => {
    const e = JSON.parse(readFileSync(join(SPIKE, "crates", "lab", m), "utf8")).recordings.find((x) => x.name === name);
    if (!e) throw new Error(`${m} has no entry ${name}`);
    const [warmup_s, measured_s] = ctx.short ? [2, 8] : [e.warmup_s, e.measured_s];
    const rec = { ...e, name: ctx.short ? `${name}-short` : name, warmup_s, measured_s, ticks: (warmup_s + measured_s) * TICK_HZ };
    const manifest = ctx.short ? join(ctx.recDir, "short-recordings.json") : join(SPIKE, "crates", "lab", m);
    return { ...rec, file: join(ctx.recDir, `${rec.name}.rec`), manifest };
  });
  const bad = nameProblems(recs.map((r) => [`recording ${r.name}`, r.name]));
  if (bad.length) throw new Error(bad.join("; "));
  const lab = (args, limit) => {
    if (ctx.dry) return console.log(`$ ${ctx.exe.lab} ${args.join(" ")}`);
    const r = run(ctx.exe.lab, args, ROOT, process.env, limit);
    if (!r.ok) throw new Error(`${args.slice(0, 3).join(" ")}: ${r.timedOut ? "stopped" : `exit ${r.status}`}\n${r.out}`);
    return r.stdout.trim();
  };
  for (const rec of recs) {
    if (!ctx.dry) floor(`the recording ${rec.name}`, rec.bytes);
    lab(["scenario", "--run", `record-${rec.name}`, "--set", ctx.set, "--date", ctx.date, "--commit", ctx.commit, "--out",
      join(ctx.recDir, `record-${rec.name}`), "--scene", SCENES[rec.scene], "--profile", rec.profile, "--seed", String(rec.seed),
      "--clients", String(rec.clients), "--tick-start", String(rec.first_tick), "--warmup-s", String(rec.warmup_s),
      "--measured-s", String(rec.measured_s), "--logs", "0", "--suite", "record", "--record", rec.file], RUN_LIMIT_MS);
    if (ctx.short && !ctx.dry) Object.assign(rec, { bytes: readFileSync(rec.file).length, sha256: sha256(rec.file) });
  }
  if (ctx.short && !ctx.dry) {
    const entries = recs.map(({ file, manifest, ...x }) => x);
    writeFileSync(recs[0].manifest, `${JSON.stringify({ about: "c-b3's uncounted short set (never committed)", recordings: entries })}\n`);
  }
  for (const rec of recs) {
    const out = lab(["netreplay", "--manifest", rec.manifest, "--name", rec.name, "--recording", rec.file, "--count"], 120_000);
    rec.count = ctx.dry ? 0 : Number(out.match(/^commands (\d+) clients/m)?.[1] ?? Number.NaN);
    if (!ctx.dry && (!(rec.count > 0) || !out.includes(`; ${rec.ticks} ticks`))) throw new Error(`netreplay --count on ${rec.name}: no count, or not ${rec.ticks} ticks: ${out}`);
    rec.line = ctx.dry ? "" : out.split("\n").join("; ");
  }
  return recs;
}

async function main(argv) {
  const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : undefined);
  const [date, go, short, dry] = [opt("--date"), opt("--go"), argv.includes("--short"), argv.includes("--dry")];
  const known = new Set(["--date", date, "--go", go, "--short", "--dry"]);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || short === ["1", "2", "3"].includes(go) || argv.some((a) => !known.has(a))) {
    throw new Error("usage: c-b3-pm-0001-30.mjs --date YYYY-MM-DD (--go 1|2|3 | --short) [--dry]");
  }
  const git = dry ? { commit: sh("git", ["rev-parse", "HEAD"]) } : committed();
  if (process.env.CARGO_TARGET_DIR !== undefined) throw new Error("CARGO_TARGET_DIR is set: this script builds in the folder's own cache (plan §7.1 item 6)");
  const { commit } = git;
  const c12 = commit.slice(0, 12);
  const set = short ? "c-b3-pm-0001-30-short" : `c-b3-pm-0001-30-go${go}`;
  const logs = join(GATE, "runs", `${set}-${c12}`);
  const results = short ? null : join(HOME, `go${go}-${c12}`);
  if (existsSync(logs)) throw new Error(`${logs} exists: a set is never overwritten`);
  const used = (dir, pre) => (existsSync(dir) ? readdirSync(dir).filter((n) => n.startsWith(pre)) : []);
  if (!short && (used(HOME, `go${go}-`).length || used(join(GATE, "runs"), `${set}-`).length)) throw new Error(`go ${go} was started before: each go is its own set (RERUN)`);
  const prev = short || go === "1" ? [] : used(HOME, `go${go - 1}-`).map((n) => join(HOME, n, "runs.txt")).filter((f) => existsSync(f));
  if (!short && go !== "1" && !prev.some((f) => /NOT COUNTED|^judge: PM-0001-30\s+INVALID/m.test(readFileSync(f, "utf8")))) throw new Error(`go ${go - 1} did not read VOID or INVALID, or left no runs.txt: no go ${go}; to Mustafa (RERUN)`);
  const bin = join(GATE, "bin", `${set}-${c12}`);
  const exe = { server: join(bin, "npt-server"), serverBites: join(bin, "npt-server-bites"), lab: join(bin, "npt-lab"), judge: join(bin, "npt-judge") };
  const builds = [[["-p", "npt-server"], "npt-server", exe.server], [["-p", "npt-server", "--features", "bites"], "npt-server", exe.serverBites],
    [["-p", "npt-lab"], "npt-lab", exe.lab], [["-p", "npt-judge"], "npt-judge", exe.judge]];
  const before = floor(`${set}: three recordings and eight runs, before the builds`, 3 * 17_000_000 + 8 * RUN_BYTES);
  console.log(before);
  if (!dry) mkdirSync(bin, { recursive: true });
  for (const [args, target, to] of builds) {
    if (dry) console.log(`$ cargo build -v --release --locked --offline ${args.join(" ")} --message-format=json (copied to ${to})`);
    else build(args, target, to);
  }
  const ctx = { set, date, commit, short, dry, exe, recDir: join(logs, "recordings"), rooms: join(logs, "rooms") };
  if (!dry) mkdirSync(ctx.recDir, { recursive: true });
  const startLoad = loads();
  const recs = recordings(ctx);
  ctx.base = { set, marks: [MARK], date, commit, layer: "L2", profile: "P0", cmd_timing: "B", tick_hz: TICK_HZ,
    machine_role: "C", machine_name: "C", machine_plan: "container", machine_location: "container", machine_address: "",
    tick_vcpu: null, io_vcpus: [], io_threads: 2, duration_ms: 0, warmup_ticks: D, first_cpu_model: "", ws_cert_chain: "",
    ws_cert_key: "", ws_split_mark_s: null, suite: "both-transports", buffer_depth_ticks: LEAD, tick_hash: true };
  const pair = (rec, tag, roles, bite) =>
    ["wt", "ws"].map((t, i) => ({ run: `${set}-${tag}-${t}`, twin: `${set}-${tag}-${["ws", "wt"][i]}`, transport: t, role: roles[i], rec, bite }));
  const runs = [...recs.flatMap((rec, i) => pair(rec, `r${i + 1}`, ["measured", "measured"])), ...pair(recs[0], "bite", ["bite", "twin"], WALLCLOCK)];
  const lines = [];
  let voids = 0;
  for (const r of runs) {
    if (!dry) floor(r.run, RUN_BYTES);
    for (let i = 0; !dry && i < 60 && loadavg()[0] >= 1; i += 1) await new Promise((ok) => setTimeout(ok, 5_000));
    const o = await oneRun(r, ctx);
    lines.push(o.line);
    if (o.void) {
      voids += 1;
      lines.push(`the go stops at ${r.run}: ${runs.length - lines.length} runs not started (a VOID run: RERUN)`);
      break;
    }
  }
  const judgeArgs = ["--marks", join(logs, "marks.json"), "--logs", ctx.rooms, "--only", MARK, "--out", join(logs, "verdict.json")];
  if (dry) return console.log(`$ ${exe.judge} ${judgeArgs.join(" ")}`) ?? 0;
  const why = spikeChanged(git.start, git.reading());
  if (why) throw new Error(`spikes/netcode-proof changed since the set started (${why}): stopped before the judge`);
  copyFileSync(join(SPIKE, "marks", "marks.json"), join(logs, "marks.json"));
  const j = run(exe.judge, judgeArgs, ROOT, process.env, RUN_LIMIT_MS);
  const verdict = j.ok ? setParts(JSON.parse(readFileSync(join(logs, "verdict.json"), "utf8"))) : [];
  const head = [
    `# ${set}: PM-0001-30's C part, in this container on ${date} (plan-b3.md section 12); ${short ? "an uncounted short set" : voids ? "NOT COUNTED: a VOID run (RERUN)" : `go ${go}`}`,
    `commit ${commit}, spikes/netcode-proof tree ${git.start.tree}`,
    ...builds.map(([, , to]) => `${relative(bin, to)} sha256 ${sha256(to)}`),
    `marks.json sha256 ${sha256(join(logs, "marks.json"))}; warm-up D ${D} ticks, lead L ${LEAD}, each recording replayed from tick D`,
    ...recs.map((r) => `${r.line} (${r.ticks} ticks, scene ${SCENES[r.scene]}, seed ${r.seed}, recorded at ${r.profile})`),
    "no late-command run: FAULT-ID-HOME is the netcode chat's (his word of 4 Dec)",
    `raw logs: ${relative(ROOT, logs)}/ (not committed); ${before}`,
    `load average at the start ${startLoad}, at the end ${loads()}`,
    `judge: ${j.ok ? j.stdout.trim() : `${j.timedOut ? "stopped" : `exit ${j.status}`} (no verdict): ${j.out.trim()}`}`,
    ...verdict,
    "",
    "# one line per run: the room's sums from its log, netreplay's summary line, the guard's reading",
  ];
  const where = results ?? logs;
  mkdirSync(where, { recursive: true });
  if (results && j.ok) copyFileSync(join(logs, "verdict.json"), join(results, voids ? "verdict-not-counted.json" : "verdict.json"));
  writeFileSync(join(where, "runs.txt"), `${[...head, ...lines].join("\n")}\n`);
  console.log(`written: ${relative(ROOT, join(where, "runs.txt"))}`);
  return voids || !j.ok ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e) => {
      console.error(`c-b3-pm-0001-30: ${e.message}`);
      process.exit(1);
    },
  );
}
