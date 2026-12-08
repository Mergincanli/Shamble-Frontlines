// The R1 run script's trial sequence (run-script-plan.md rev 4: C3, C5; the fourth pass's rows 14, 15 and 19; the
// third pass's T3), run on the frozen r1.sh's own text in bash, on r1sh.test.mjs's pattern:
//   1. the trial: one direct `r1.sh probe` (row 14), never judged;
//   2. row 15's move of its files out of results/r1/probe, then row 15b's tarball of them outside results/r1 (C3),
//      both commands taken from data/commands.json (U3m term 7: the table's 15b wins over this test's own tar);
//   3. the counted probe, a new bash run: block_start reads the one-line attempts, so -a2 (r1.sh:106-108);
//   4. collect (row 19): it reads only results/r1, judges the counted probe, and sees nothing of the trial.
// It reads spikes/netcode-proof (pinned at d17acc97) in place and writes nothing there. Its trees go under
// os.tmpdir(); it writes ./fixtures/trial-sequence only when NPT_FIXTURES=write, and otherwise compares the run's
// output with those fixtures.
// Real: all of r1.sh's text, its functions and its dispatch, with four swaps, each asserted to match once: the path
// constants (r1.sh:30-33, to a temporary root), the user check (:50), the library's path (:51), and the stand-ins put
// in just before the dispatch (:882), where they replace r1.sh's own rs_ip, stat_cpu, lg and room_up; and npt-lib.sh,
// sourced (its npt_super_args checks the -a2 names as npt-ctl does). Stand-ins, hand-made from the frozen formats,
// with no binary run: the clock (`date`, fixed per step), `sleep`, RS's address, /proc/stat, the room (npt-ctl,
// npt-super and npt-server's probe mode), LG (npt-load-ctl and npt-load) and npt-judge, which only parses each log and
// records what it read: the real npt-judge is not run here.
// NPT_JUDGE=<an npt-judge binary>: the stand-in runs that judge after its record (the fixture comparison is then
// skipped). NPT_TRIAL_TREE=<a new folder>: the final results tree is kept there for a real npt-judge run.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SPIKE = resolve(HERE, "..", "..", "netcode-proof");
const R1 = readFileSync(join(SPIKE, "ops", "runs", "r1.sh"), "utf8");
const LIB = join(SPIKE, "ops", "sbin", "npt-lib.sh");
const FIXTURES = join(HERE, "fixtures", "trial-sequence");
/** RS's clone, as r1.sh names it (r1.sh:30-31): the fixtures name the spike by this path. */
const CLONE = "/opt/npt/clone/spikes/netcode-proof";
const ADDR = { rs: "192.0.2.10", lg: "198.51.100.20" };
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const LEGS = ["P0", "P1", "P2", "P3", "P4", "B1"];
/** The stand-in clock per step, epoch s (the day itself is unknown: these are the test's). */
const NOW = { trial: Date.UTC(2026, 11, 10, 10, 0, 0) / 1000, counted: Date.UTC(2026, 11, 10, 10, 25, 0) / 1000,
  collect: Date.UTC(2026, 11, 10, 12, 50, 0) / 1000 };
const stampOf = (s) => new Date(s * 1000).toISOString().replace(/\.000Z$/, "Z");

/** One function of r1.sh, from `name() {` to its closing `}` at the line's start (r1sh.test.mjs's `fn`). */
function fn(name) {
  const m = R1.match(new RegExp(`^${name}\\(\\) \\{(?:\\n[\\s\\S]*?\\n\\}| .*; \\})\\n`, "m"));
  assert.ok(m, `r1.sh has ${name}()`);
  return m[0];
}
/** `body` with its one `from` swapped for `to` (asserted to occur exactly once). */
function once(body, from, to) {
  assert.equal(body.split(from).length - 1, 1, `r1.sh holds once: ${from.split("\n")[0]}`);
  return body.replace(from, () => to);
}
const plainPath = (p) => assert.match(p, /^[A-Za-z0-9._/-]+$/, `a path the bash text can hold unquoted: ${p}`);

// ---- the stand-ins ------------------------------------------------------------------------------------------------
/** A bash text: String.raw, with `\${` written for bash's own `${` (a template literal would read it). */
const bash = (s, ...v) => String.raw(s, ...v).replaceAll("\\${", "${");
// Put into r1.sh's text just before its dispatch, so they replace r1.sh's functions of the same names; every other
// function stays r1.sh's. They print only what the program they stand for prints.
const STANDINS = bash`# ---- trial-sequence.test.mjs's stand-ins (hand-made from the frozen formats; r1.sh's other functions stay real) ----
# The VM's clock, fixed for the step (NPT_NOW, epoch s); its waits pass at once.
date() { command date -d "@$NPT_NOW" "$@"; }
sleep() { :; }
# RS's own address and /proc's CPU counters (the VM's reads).
rs_ip() { printf '%s\n' 192.0.2.10; }
stat_cpu() {
  { printf 'utc %s\nuptime %s\n' "$(stamp)" '3600.00 14000.00'
    printf 'cpu  4000 0 2000 360000 40 0 80 0 0 0\n'
    for c in 0 1 2 3; do printf 'cpu%s 1000 0 500 90000 10 0 20 0 0 0\n' "$c"; done; } > "$1"
}
# The room: sudo npt-ctl rooms start NN (npt-ctl:155-170), npt-super's hold form running npt-server's probe mode.
# Every name comes from the settings file r1.sh's room_settings wrote, never from ATT: npt-super's flags through
# npt-lib.sh's own reader and checks (NPT_SETTINGS_PY, npt_super_args, which must admit the run id and the log path),
# its log by npt_super_args' room- to super- rule, the legs' logs by the probe's leg rule (probe.rs:73-80). As with
# create_new (super main.rs:214-217; probe.rs:377-380), an existing log refuses the start, and room_up's stop for a
# room that ends at its start follows (r1.sh:298-300).
room_up() {
  local nn=$1 vals=() i super=''
  OPENED+=("$nn")
  mapfile -t vals < <(python3 -I -c "$NPT_SETTINGS_PY" "$RUN/room-$nn.json" "$NPT_SUPER_FIELDS")
  [ "\${#vals[@]}" = 17 ] && vals[16]=\${vals[16]#"$NPT_ROOT"} && npt_super_args "$nn" "\${vals[@]}" \
    || die "room $nn did not open within 15 s (its output: $RUN/room-$nn.out)"
  for i in "\${!NPT_SUPER_ARGS[@]}"; do [ "\${NPT_SUPER_ARGS[i]}" != --log ] || super=$NPT_ROOT\${NPT_SUPER_ARGS[i + 1]}; done
  # room_up's records of its holder and of npt-ctl (r1.sh:290, :292), for room_down to clear: a pid no process can
  # have (PID_MAX_LIMIT, 2^22, is never a pid), as both have ended by the time room_down reads them.
  printf '4194304\n' > "$RUN/room-$nn.holder"
  printf '4194304\n' > "$RUN/room-$nn.pid"
  python3 -I "$NPT_ROOT/stand-ins/npt-room.py" "$RUN/room-$nn.json" "$super" 2> "$RUN/room-$nn.out" \
    || die "room $nn ended at its start (room_exit right after room_start; its output: $RUN/room-$nn.out)"
}
# LG: npt-load-ctl's verbs and their prints (npt-load-ctl:38-76) over LG's own folder; start runs npt-load's
# stand-in, which writes its log and npt-log from the settings r1.sh sent. Each call is recorded.
lg() {
  local base=$NPT_ROOT/LG/var/lib/npt-load verb=\${1% *} nn=\${1##* }
  printf '%s\n' "$1" >> "$NPT_ROOT/stand-ins/lg-calls.txt"
  case $verb in
    token) cat > "$base/tokens/room-$nn.tok"; printf 'stored %s bytes\n' "$(wc -c < "$base/tokens/room-$nn.tok")" ;;
    settings) cat > "$base/run/load-$nn.json"; printf 'stored %s bytes\n' "$(wc -c < "$base/run/load-$nn.json")" ;;
    start)
      rm -f -- "$base/logs/load-$nn.jsonl"
      python3 -I "$NPT_ROOT/stand-ins/npt-load.py" "$base" "$nn"
      printf 'load %s started\n' "$nn"
      ;;
    status) printf 'load %s stopped\n' "$nn" ;;
    log) cat "$base/logs/load-$nn.log" ;;
    npt-log) cat "$base/logs/load-$nn.jsonl" ;;
    *) printf 'npt-load-ctl: not served by the test: %s\n' "$1" >&2; return 2 ;;
  esac
}
`;

// npt-super and npt-server's probe mode: npt-log's records (log/src/lib.rs:136-169, :344-350, every header field),
// npt-super's events (super main.rs:303-312), the probe's legs (probe.rs:574-590's header; the events r1.sh's
// probe_presence reads, as r1sh.test.mjs's legLog writes them). The probe writes no log at the settings' own path:
// probe mode branches off before run() opens it (server main.rs:645-648, :868-877).
const ROOM_PY = String.raw`import json, os, sys

settings, super_log = sys.argv[1:3]
s = json.load(open(settings, encoding="utf-8"))
ev = lambda name, ph, f: {"k": "event", "ev": name, "ph": ph, "f": f}


def leg_log(log, leg):
    at = log.rfind("/") + 1
    dot = log[at:].rfind(".")
    return log[: at + dot] + "-" + leg + log[at + dot :] if dot >= 0 else log + "-" + leg


def head(run, process, **o):
    h = {"k": "header", "schema": 1, "run": run, "set": s["set"], "role": s["role"], "marks": s["marks"],
         "machine": {"role": s["machine_role"], "name": s["machine_name"], "plan": s["machine_plan"], "arch": "x86_64",
                     "cpu": "hand-made", "vcpus": 4, "mem_mb": 16384, "location": s["machine_location"],
                     "kernel": "hand-made", "address": s["machine_address"], "threads_per_core": 1,
                     "smt": [[0], [1], [2], [3]], "clock_res_ns": 1},
         "build": {"commit": s["commit"], "binary_sha256": "0" * 64, "features": [], "profile": "release"},
         "bite": s.get("bite"), "layer": s["layer"], "profile": s["profile"], "seed": s["seed"], "tick_hz": s["tick_hz"],
         "clients": s["clients"], "scene": s["scene"], "process": process, "slot": 0, "date": s["date"], "params": {}}
    h.update(o)
    return h


def write(path, records):
    with open(path, "x", encoding="utf-8") as f:
        for r in records + [{"k": "footer", "records": len(records), "ended": "clean"}]:
            f.write(json.dumps(r, separators=(",", ":")) + "\n")


if os.path.exists(super_log):
    sys.exit("npt-super: the log " + super_log + ": File exists (os error 17)")
legs = [leg_log(s["log"], leg) for leg in s["probe_legs"]]
start = ev("room_start", "measured", {"spawn_to_open_ns": 41000000})
supers = head(s["run"], "super", seed=0, clients=0)
taken = [p for p in legs if os.path.exists(p)]
if taken:
    write(super_log, [supers, start, ev("room_exit", "measured", {"nonzero": 1})])
    sys.exit("npt-server: the leg's log " + taken[0] + " exists")
reads = {"probe_start_timer_slack_ns": 1, "probe_start_sched_policy": "SCHED_FIFO 50", "l2_timer_slack_ns": 1,
         "l2_sched_policy": "SCHED_FIFO 50", "probe_rate_pps": 10000, "probe_sent_count": s["probe_packets"],
         "probe_packets_count": s["probe_packets"], "probe_warmup_ns": s["probe_warmup_s"] * 1000000000}
edge = lambda ph: ev("leg_edge", ph, {"udp_row_found": 1, "udp_drops_count": 7, "snmp_udp_in_datagrams_count": 5})
cpu = lambda ph: ev("cpu_stat", ph, {"cpu_user_count": 1000, "cpu_system_count": 50, "cpu3_user_count": 400})
summary = ev("l2_summary", "after", {"probe_up_window_count": 1000000, "probe_down_window_count": 1000000,
                                     "probe_window_ns": 100000000000, "probe_up_window_ns": 100000000000,
                                     "probe_down_window_ns": 100000000000})
for leg, path in zip(s["probe_legs"], legs):
    h = head(s["run"] + "-" + leg, "probe", profile=leg, layer="L2", params=reads)
    write(path, [h, edge("warmup"), cpu("warmup"), edge("after"), cpu("after"), summary])
write(super_log, [supers, start, ev("room_exit", "measured", {"nonzero": 0})])
`;

// npt-load in probe mode: its header (load.rs:440-490), seconds, its probe_peer event and SUMMARY line (load.rs:614-623;
// the names: net l2/probe.rs:575-587), then DONE (load.rs:643). No READY in probe mode (load.rs:651).
const LOAD_PY = String.raw`import json, os, sys

base, nn = sys.argv[1:3]
s = json.load(open(os.path.join(base, "run", "load-" + nn + ".json"), encoding="utf-8"))
m = s["machine"]
head = {"k": "header", "schema": 1, "run": s["run"], "set": s["set"], "role": s["role"], "marks": s["marks"],
        "machine": {"role": m["role"], "name": m["name"], "plan": m["plan"], "arch": "x86_64", "cpu": "hand-made",
                    "vcpus": 4, "mem_mb": 8192, "location": m["location"], "kernel": "hand-made",
                    "address": m["address"], "threads_per_core": 1, "smt": [[0], [1], [2], [3]], "clock_res_ns": 1},
        "build": {"commit": s["commit"], "binary_sha256": "", "features": [], "profile": "release"},
        "bite": None, "layer": s["layer"], "profile": s["profile"], "seed": s["seed"], "tick_hz": s["tick_hz"],
        "clients": s["clients"], "scene": s["scene"], "process": "load", "slot": 0, "date": s["date"],
        "params": {"room": s["room"], "mode": s["mode"], "transport": s["transport"], "behaviour": s["behaviour"]}}
sent = s["duration_s"] * 10000
counts = [("probe_peer_sent_count", sent), ("probe_peer_send_err_count", 0), ("probe_peer_received_count", sent),
          ("probe_peer_recv_err_count", 0), ("probe_peer_refused_count", 0), ("probe_peer_echoed_count", sent)]
recs = [head] + [{"k": "second", "sec": i, "ph": "measured", "v": {"cpu_permille": 40}} for i in range(3)]
recs.append({"k": "event", "ev": "probe_peer", "ph": "after", "f": dict(counts)})
with open(os.path.join(base, "logs", "load-" + nn + ".jsonl"), "x", encoding="utf-8") as f:
    for r in recs + [{"k": "footer", "records": len(recs), "ended": "clean"}]:
        f.write(json.dumps(r, separators=(",", ":")) + "\n")
with open(os.path.join(base, "logs", "load-" + nn + ".log"), "w", encoding="utf-8") as f:
    f.write("SUMMARY " + " ".join(k + "=" + str(v) for k, v in counts) + "\nDONE\n")
`;

// npt-judge's stand-in: r1sh.test.mjs's JUDGE_STUB (a line that is not one JSON record, or an empty log, fails the
// whole read naming its file), plus a record of its call and of each log it read with that log's header run.
const JUDGE = bash`#!/bin/bash
set -u
T=$NPT_ROOT/stand-ins/judge-trace.txt
args=("$@")
printf 'npt-judge%s\n' "$(printf ' %s' "$@")" >> "$T"
while [ $# -gt 0 ]; do case $1 in --logs) L=$2 ;; --out) O=$2 ;; esac; shift 2; done
for f in $(find "$L" -name '*.jsonl' | sort); do
  msg=$(python3 -I -c 'import json, sys
lines = open(sys.argv[1], encoding="utf-8").read().splitlines() or sys.exit("empty log: no header")
for n, l in enumerate(lines, 1):
    try:
        json.loads(l)
    except ValueError:
        sys.exit(f"line {n}: not one JSON record")
print(json.loads(lines[0]).get("run"))' "$f" 2>&1) || { echo "npt-judge: $f: $msg"; exit 1; }
  printf 'read %s run %s\n' "$f" "$msg" >> "$T"
done
[ -z "\${NPT_JUDGE:-}" ] || exec "$NPT_JUDGE" "\${args[@]}"
echo '{"verdicts": []}' > "$O"
`;

/** The frozen r1.sh's text with the four swaps, for a VM whose / is `root`. */
function stubbedR1(root, self) {
  for (const p of [root, SPIKE, LIB, self]) plainPath(p);
  const paths = [
    "readonly SELF=/opt/npt/clone/spikes/netcode-proof/ops/runs/r1.sh",
    "readonly SPIKE=/opt/npt/clone/spikes/netcode-proof",
    "readonly R=/var/lib/npt/results/r1 RUN=/var/lib/npt/run ROOMS=/var/lib/npt/rooms BIN=/opt/npt/bin HASH=/var/lib/npt/hash",
    "readonly B=/var/lib/npt/bringup STATE=/var/lib/npt/state EXPECTED_DIST=$SPIKE/ops/runs/r1-dist.sha256\n",
  ].join("\n");
  const mine = paths.replace(`SELF=${CLONE}/ops/runs/r1.sh`, `SELF=${self}`).replace(`SPIKE=${CLONE}`, `SPIKE=${SPIKE}`)
    .replaceAll("=/var/lib/npt/", `=${root}/var/lib/npt/`).replace("=/opt/npt/bin", `=${root}/opt/npt/bin`);
  let body = once(R1, paths, mine);
  body = once(body, '[ "$(id -un)" = npt ] || die "run as npt"\n', ": the test runs r1.sh as its own user\n");
  body = once(body, ". /usr/local/lib/npt/npt-lib.sh\n", `. ${LIB}\n`);
  return once(body, '[ "$#" -ge 1 ] || die "a block is needed"\n', `${STANDINS}\n[ "$#" -ge 1 ] || die "a block is needed"\n`);
}

/** A fresh VM under `root`: RS's records set before the trial (hand-made), LG's folders, the stand-ins. */
function prepare(root) {
  const v = (...p) => join(root, "var", "lib", "npt", ...p);
  for (const d of [v("state"), v("bringup"), v("run"), v("rooms"), v("hash"), v("results", "r1", "bringup"),
    join(root, "opt", "npt", "bin"), join(root, "stand-ins"),
    ...["tokens", "run", "logs"].map((d) => join(root, "LG", "var", "lib", "npt-load", d))]) mkdirSync(d, { recursive: true });
  writeFileSync(v("state", "cpus"), "tick=3\nhousekeeping=0-2\n");
  writeFileSync(v("state", "peers"), `lg=${ADDR.lg}\n`);
  writeFileSync(v("bringup", "head.txt"), `${COMMIT}\n`);
  // Bring-up's own facts file (r1.sh:462-478), only its model line, which room_settings reads (r1.sh:256).
  writeFileSync(v("results", "r1", "bringup", "facts.txt"), "model hand-made\n");
  writeFileSync(join(root, "stand-ins", "npt-room.py"), ROOM_PY);
  writeFileSync(join(root, "stand-ins", "npt-load.py"), LOAD_PY);
  writeFileSync(join(root, "opt", "npt", "bin", "npt-judge"), JUDGE, { mode: 0o755 });
  const self = join(root, "stand-ins", "r1.sh");
  writeFileSync(self, stubbedR1(root, self));
  const R1SH = `bash ${self}`;
  const OUT = v("results");
  return { R1SH, OUT, R: join(OUT, "r1"), ROOMS: v("rooms"), RUN: v("run"), self };
}

/** One bash call, as an SSH command to RS would run it; the stand-ins' clock reads `now`. */
function sh(root, now, cmd) {
  const r = spawnSync("bash", ["-c", cmd], { env: { ...process.env, NPT_ROOT: root, NPT_NOW: String(now) }, encoding: "utf8" });
  return { cmd, status: r.status, stdout: r.stdout, stderr: r.stderr };
}

/** Every file under `dir`, as { relative path: Buffer }. */
function files(dir, base = dir, out = new Map()) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) files(p, base, out);
    else out.set(p.slice(base.length), readFileSync(p));
  }
  return out;
}
const read = (p) => readFileSync(p, "utf8");
const lines = (p) => read(p).split("\n").filter(Boolean);
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const tarList = (tgz) => {
  const r = spawnSync("tar", ["-tzf", tgz], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.split("\n").filter(Boolean).sort();
};
/** A log's header run. */
const runOf = (p) => JSON.parse(read(p).split("\n")[0]).run;

/** What r1.sh prints at a probe block's exit: its EXIT trap's down_all runs room_down 02 a second time (r1.sh:93-95,
 * :109), whose input redirections find the records the first call removed, and bash names them before the
 * `2> /dev/null` that follows applies (r1.sh:311-312). Read from the code, a probe block on RS ends with the same two
 * lines (r1.sh's room_up writes both records, r1.sh:290, :292); no VM has shown it yet. */
function exitNoise(vm) {
  const at = (s) => R1.split("\n").indexOf(s) + 1;
  const holder = at("  holder=$(tr -dc '0-9' < \"$RUN/room-$nn.holder\" 2> /dev/null) || true");
  const pid = at("  pid=$(tr -dc '0-9' < \"$RUN/room-$nn.pid\" 2> /dev/null) || true");
  assert.deepEqual([holder, pid], [311, 312], "room_down's two reads at r1.sh:311-312");
  return `${vm.self}: line ${holder}: ${vm.RUN}/room-02.holder: No such file or directory\n`
    + `${vm.self}: line ${pid}: ${vm.RUN}/room-02.pid: No such file or directory\n`;
}
/** Step 1, the trial: row 14's start, without setsid nohup and & (the test waits for it). */
const TRIAL = (vm) => `set -C; ${vm.R1SH} probe < /dev/null > ${vm.OUT}/run-trial.out 2>&1`;
function runTrial(root, vm) {
  const trial = sh(root, NOW.trial, TRIAL(vm));
  const out = join(vm.OUT, "run-trial.out");
  assert.equal(trial.status, 0, `the trial ran: ${trial.stderr}${existsSync(out) ? read(out) : ""}`);
  return trial;
}
/** A run-table command from data/commands.json (generated from U1.1), its OUT set to `OUT`. */
const COMMANDS = JSON.parse(readFileSync(join(HERE, "..", "data", "commands.json"), "utf8")).commands;
function tableCommand(key, OUT) {
  const t = COMMANDS[key].template;
  assert.doesNotMatch(t, /<[A-Za-z]|\bR1SH\b/, `${key} holds no value to put in`);
  return t.replace(/\bOUT\b/g, OUT);
}
/** Step 2's move: row 15's command (data/commands.json), for `OUT`. */
const ROW15 = (OUT) => tableCommand("run 15 #1", OUT);
/** C3's tarball: row 15b's tar and hash (data/commands.json), beside r1.tar.gz in results, outside results/r1. */
const ROW15B = (OUT) => tableCommand("run 15b #1", OUT);

// ---- the fixtures: per step, its commands and what they printed, and the files it made or changed -----------------
/** Which program wrote a file of the VM (the fixtures' tree.txt). */
function writer(p) {
  if (p.startsWith("/var/lib/npt/rooms/") || p.startsWith("/LG/var/lib/npt-load/logs/") || /^\/var\/lib\/npt\/run\/room-\d+\.out$/.test(p)) return "stand-in";
  if (p.startsWith("/stand-ins/")) return "stand-in";
  if (p.startsWith("/LG/")) return "r1.sh>LG";
  if (p.startsWith("/var/lib/npt/results/trial")) return "script";
  if (p === "/var/lib/npt/results/r1/bringup/facts.txt" || p.startsWith("/var/lib/npt/state/") || p.startsWith("/var/lib/npt/bringup/")) return "vm";
  return "r1.sh";
}
const TREE_HEAD = [
  "# Every file of the VM after this step, by its writer:",
  "#   r1.sh     r1.sh's own code (the frozen text at d17acc97); a .list.txt is `tar -tzf` of the tarball, sorted",
  "#   r1.sh>LG  what r1.sh sent to LG, as LG's npt-load-ctl stand-in stored it",
  "#   stand-in  the test's hand-made VM part: the room (npt-super, npt-server's probe mode), LG's npt-load, npt-judge,",
  "#             and their records of r1.sh's calls (stand-ins/)",
  "#   script    a run-script step as the test runs it (row 15's move, C3's tarball)",
  "#   vm        RS's records set before the trial, hand-made",
  "# Every time and date in these files is the stand-in clock's (the test's), not a run's.",
  "# files/ holds those this step made or changed (a *.log as <name>.log.txt: the repository ignores *.log);",
  "# same.txt names each one that is a byte copy of another; removed.txt, those this step removed.",
  "",
];

/** The VM's files under `root`, normalized for the fixtures (paths from /, the clone's path, tarballs as listings). */
function vmFiles(root) {
  const out = new Map();
  for (const [p, b] of files(root)) {
    if (["/stand-ins/r1.sh", "/stand-ins/npt-room.py", "/stand-ins/npt-load.py", "/opt/npt/bin/npt-judge"].includes(p)) continue;
    if (p.endsWith(".tar.gz")) out.set(`${p}.list.txt`, `${tarList(join(root, p)).join("\n")}\n`);
    else out.set(p, norm(root, b.toString("utf8")));
  }
  return out;
}
function norm(root, t) {
  return t.split(`${root}/stand-ins/r1.sh`).join(`${CLONE}/ops/runs/r1.sh`).split(root).join("")
    .split(SPIKE).join(CLONE).replace(/\b[0-9a-f]{64}(?=  (?:\/var\/lib\/npt\/results\/)?(?:r1|trial)\.tar\.gz)/g, "<sha256>");
}
/** One step's fixture files: commands.txt, tree.txt, and the files it made or changed (an exact copy of another such
 * file, or of one this step removed, is named in same.txt instead; r1.sh's copies under results/r1 are written). */
function stepFixture(root, name, calls, before, after, note) {
  const out = new Map();
  const f = (p) => `${name}/${p}`;
  const cmd = calls.map((c) => [`$ ${norm(root, c.cmd)}`, `exit ${c.status}`,
    ...norm(root, c.stdout).split("\n").filter(Boolean).map((l) => `stdout: ${l}`),
    ...norm(root, c.stderr).split("\n").filter(Boolean).map((l) => `stderr: ${l}`)].join("\n"));
  out.set(f("commands.txt"), `${note.map((l) => `# ${l}`).join("\n")}\n${cmd.join("\n")}\n`);
  out.set(f("tree.txt"), `${TREE_HEAD.join("\n")}${[...after.keys()].sort().map((p) => `${writer(p).padEnd(9)} ${p}`).join("\n")}\n`);
  const removed = [...before.keys()].filter((p) => !after.has(p)).sort();
  if (removed.length) out.set(f("removed.txt"), `${removed.join("\n")}\n`);
  const rank = (p) => (p.startsWith("/var/lib/npt/results/r1/") ? 0 : 1);
  const made = [...after.keys()].filter((p) => before.get(p) !== after.get(p)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  // Each content's files written in full, or removed in this step; a copy names the one of its own name if any.
  const full = new Map();
  const add = (t, name) => full.set(t, [...(full.get(t) ?? []), name]);
  for (const p of removed) add(before.get(p), `${p} (removed in this step)`);
  const base = (p) => p.split(" ")[0].split("/").at(-1);
  const same = [];
  for (const p of made) {
    const t = after.get(p);
    const c = t.length > 0 ? full.get(t) : undefined;
    if (c) same.push(`${p}  same bytes as  ${c.find((n) => base(n) === base(p)) ?? c[0]}`);
    else {
      // The repository ignores *.log (.gitignore:8), so such a file is kept as <name>.log.txt.
      out.set(f(`files${p.endsWith(".log") ? `${p}.txt` : p}`), t);
      add(t, p);
    }
  }
  if (same.length) out.set(f("same.txt"), `${same.join("\n")}\n`);
  return out;
}
/** Writes the fixtures (NPT_FIXTURES=write), or checks that the committed ones equal this run's. */
function fixtures(all) {
  if (process.env.NPT_FIXTURES === "write") {
    rmSync(FIXTURES, { recursive: true, force: true });
    for (const [p, t] of all) {
      mkdirSync(dirname(join(FIXTURES, p)), { recursive: true });
      writeFileSync(join(FIXTURES, p), t);
    }
    return;
  }
  assert.ok(existsSync(FIXTURES), "the fixtures exist (NPT_FIXTURES=write makes them)");
  const disk = new Map([...files(FIXTURES)].map(([p, b]) => [p.slice(1), b.toString("utf8")]));
  assert.deepEqual([...disk.keys()].sort(), [...all.keys()].sort(), "the fixtures' files are this run's");
  for (const [p, t] of all) assert.equal(disk.get(p), t, `fixture ${p}`);
}

// ---- the sequence ---------------------------------------------------------------------------------------------------
test("the trial, its move out of results/r1, the counted probe as -a2, and collect, which sees nothing of the trial", () => {
  const root = mkdtempSync(join(tmpdir(), "npt-trial-"));
  try {
    const vm = prepare(root);
    const { R1SH, OUT, R, ROOMS, RUN } = vm;
    const probe = join(R, "probe");
    const snaps = [vmFiles(root)];
    const fix = [];
    const legLogs = (sfx) => LEGS.map((l) => `room-02${sfx}-${l}.jsonl`);
    const probeFiles = (sfx) => ["attempts", "exit.txt", `load-02${sfx}.jsonl`, `load-02${sfx}.log`, "presence.txt", ...legLogs(sfx),
      "stat-after.txt", "stat-before.txt", `super-02${sfx}.jsonl`].sort();
    const presentLines = LEGS.map((l) => `${l}: present at both edges`);

    // 1. The trial: r1.sh's direct `probe`. Its files sit in results/r1/probe.
    const trial = runTrial(root, vm);
    const t1 = files(OUT);
    assert.deepEqual([...t1.keys()].filter((p) => p.startsWith("/r1/probe/")).map((p) => p.slice(10)).sort(),
      probeFiles(""), "the trial's copies: unsuffixed names");
    assert.equal(t1.get("/r1/probe/attempts").toString(), `attempt 1 ${stampOf(NOW.trial)}\n`, "attempt 1");
    assert.ok(!existsSync(join(R, "chain")), "a direct call writes no chain marker, so block_start lets the counted probe run");
    const s1 = JSON.parse(read(join(RUN, "room-02.json")));
    assert.deepEqual([s1.run, s1.log, s1.mode], ["R1-probe-02", `${ROOMS}/room-02.jsonl`, "probe"], "room_settings: the trial's names");
    for (const l of LEGS) assert.equal(runOf(join(ROOMS, `room-02-${l}.jsonl`)), `R1-probe-02-${l}`);
    assert.equal(runOf(join(ROOMS, "super-02.jsonl")), "R1-probe-02");
    assert.ok(!existsSync(join(ROOMS, "room-02.jsonl")), "probe mode writes no log at the settings' own path");
    // The trial passes C5's rule (row 14 reads results/r1/probe once its process has ended).
    const P = (f) => join(probe, f);
    assert.equal(read(P("exit.txt")), "probe exit: nonzero 0\n", "C5: exit.txt exactly");
    const pres = lines(P("presence.txt"));
    assert.deepEqual(pres.slice(0, 6), presentLines, "C5: the six present lines");
    assert.ok(!pres.some((l) => l.includes("INVALID")) && !existsSync(P("INVALID-presence.txt")), "C5: no INVALID");
    assert.ok(pres.includes("report P1 (never judged): rise 0, up span excess 0 intervals, rise - excess 0"), "C5: P1's report, rise 0");
    assert.equal(read(join(OUT, "run-trial.out")), `stored 0 bytes\nstored ${read(join(root, "LG/var/lib/npt-load/run/load-02.json")).length} bytes\n`
      + `load 02 started\n${read(P("exit.txt"))}${read(P("presence.txt"))}${exitNoise(vm)}`,
    "what r1.sh printed: LG's stores and start, exit.txt, presence.txt, then the EXIT trap's second room_down");
    // The re-sent start finds row 14's output file and fails before r1.sh runs (bash's noclobber, set -C).
    const again = sh(root, NOW.trial, TRIAL(vm));
    assert.notEqual(again.status, 0);
    assert.match(again.stderr, /run-trial\.out: cannot overwrite existing file/);
    assert.equal(lines(P("attempts")).length, 1, "r1.sh did not run again");
    snaps.push(vmFiles(root));
    fix.push(...stepFixture(root, "1-trial", [trial, again], snaps[0], snaps[1],
      ["Step 1, the trial: run-script-plan.md row 14's start, without setsid nohup and & (the test waits for it).",
        "Then the same start re-sent: its output file exists, so bash's set -C refuses it before r1.sh runs."]));

    // 2. Row 15's move, then C3's tarball. The move's pass rule: probe/ holds only attempts, one line; trial/presence.txt.
    const moved = sh(root, NOW.trial, ROW15(OUT));
    assert.equal(moved.status, 0, moved.stderr);
    assert.deepEqual(readdirSync(probe), ["attempts"]);
    assert.equal(lines(join(probe, "attempts")).length, 1);
    assert.deepEqual(readdirSync(join(OUT, "trial")).sort(), [...probeFiles("").filter((f) => f !== "attempts"), "run-trial.out"].sort());
    for (const [p, b] of t1) if (p.startsWith("/r1/probe/") && p !== "/r1/probe/attempts") assert.ok(b.equals(readFileSync(join(OUT, "trial", p.slice(10)))), `moved whole: ${p}`);
    const tar = sh(root, NOW.trial, ROW15B(OUT));
    assert.equal(tar.status, 0, tar.stderr);
    const tgz = readFileSync(join(OUT, "trial.tar.gz"));
    assert.equal(tar.stdout, `${sha256(tgz)}  trial.tar.gz\n${sha256(readFileSync(join(OUT, "trial", "presence.txt")))}  trial/presence.txt\n`
      + `${sha256(readFileSync(join(OUT, "trial", "exit.txt")))}  trial/exit.txt\n`, "RS's three SHA-256 lines for the script's check (row 21, N13)");
    assert.deepEqual(tarList(join(OUT, "trial.tar.gz")), ["trial/", ...readdirSync(join(OUT, "trial")).map((f) => `trial/${f}`)].sort());
    // On RS the trial's originals stay in the rooms folder, which npt cannot clean.
    for (const f of [...legLogs(""), "super-02.jsonl"]) assert.ok(existsSync(join(ROOMS, f)), f);
    const roomsAfterTrial = files(ROOMS);
    snaps.push(vmFiles(root));
    fix.push(...stepFixture(root, "2-move", [moved, tar], snaps[1], snaps[2],
      ["Step 2: row 15's move (fg), then row 15b's tarball of trial/ (C3), outside results/r1: both commands from",
        "data/commands.json, for OUT = /var/lib/npt/results."]));

    // 3. The counted probe: a new bash run, as the chain's `bash "$SELF" probe` (r1.sh:874) or a new SSH call.
    const counted = sh(root, NOW.counted, `${R1SH} probe < /dev/null`);
    assert.equal(counted.status, 0, counted.stderr);
    assert.equal(read(join(probe, "attempts")), `attempt 1 ${stampOf(NOW.trial)}\nattempt 2 ${stampOf(NOW.counted)}\n`, "attempt 2");
    const s2 = JSON.parse(read(join(RUN, "room-02.json")));
    assert.deepEqual([s2.run, s2.log], ["R1-probe-02-a2", `${ROOMS}/room-02-a2.jsonl`], "room_settings: run and log -a2 (r1.sh:263, :267)");
    assert.equal(JSON.parse(read(join(root, "LG/var/lib/npt-load/run/load-02.json"))).run, "R1-probe-02-a2", "LG's settings carry the -a2 run");
    assert.deepEqual(readdirSync(probe).sort(), probeFiles("-a2"), "keep and lg_keep: only -a2 names (r1.sh:439-450)");
    for (const l of LEGS) assert.equal(runOf(join(probe, `room-02-a2-${l}.jsonl`)), `R1-probe-02-a2-${l}`);
    assert.equal(runOf(join(probe, "super-02-a2.jsonl")), "R1-probe-02-a2");
    assert.equal(runOf(join(probe, "load-02-a2.jsonl")), "R1-probe-02-a2");
    assert.deepEqual(lines(join(probe, "presence.txt")).slice(0, 6), presentLines, "probe_presence read the -a2 legs (r1.sh:592)");
    assert.equal(read(join(probe, "exit.txt")), "probe exit: nonzero 0\n");
    for (const [p, b] of roomsAfterTrial) assert.ok(b.equals(readFileSync(join(ROOMS, p))), `the trial's original kept as it was: ${p}`);
    assert.equal(counted.stderr, exitNoise(vm), "stderr: only the EXIT trap's second room_down");
    snaps.push(vmFiles(root));
    fix.push(...stepFixture(root, "3-counted", [counted], snaps[2], snaps[3],
      ["Step 3, the counted probe: a new bash run of r1.sh probe (on the day, the server chain's bash \"$SELF\" probe)."]));

    // 4. Collect: row 19's start (setsid nohup and & left out).
    const collect = sh(root, NOW.collect, `${R1SH} collect < /dev/null > ${OUT}/run-collect.out 2>&1`);
    assert.equal(collect.status, 0, read(join(OUT, "run-collect.out")));
    const trace = lines(join(root, "stand-ins", "judge-trace.txt"));
    const calls = trace.filter((l) => l.startsWith("npt-judge "));
    assert.deepEqual(calls, [`npt-judge --marks ${SPIKE}/marks/marks.json --logs ${R} --out ${R}/collect/verdicts.json`],
      "one judge call, over results/r1 alone (r1.sh:808)");
    assert.ok(!existsSync(join(R, "collect", "split.txt")), "the whole tree read: no block judged apart");
    const readLogs = trace.filter((l) => l.startsWith("read ")).map((l) => l.split(" "));
    assert.deepEqual(readLogs.map((r) => r[1]), [...probeFiles("-a2").filter((f) => f.endsWith(".jsonl")).map((f) => `${probe}/${f}`)].sort(),
      "the judge read the counted probe's logs, and nothing else");
    assert.deepEqual(readLogs.map((r) => r[3]).sort(), ["R1-probe-02-a2", "R1-probe-02-a2", ...LEGS.map((l) => `R1-probe-02-a2-${l}`)].sort());
    assert.ok(!readLogs.some((r) => /^R1-probe-02(-(P[0-4]|B1))?$/.test(r[3])), "no trial run reached the judge");
    if (!process.env.NPT_JUDGE) assert.equal(read(join(R, "collect", "verdicts.json")), '{"verdicts": []}\n');
    // The tarball takes results/r1 alone (r1.sh:845): no trial file; probe/ holds the -a2 copies and the 2-line attempts.
    const r1tgz = join(OUT, "r1.tar.gz");
    const members = tarList(r1tgz);
    assert.ok(members.every((m) => m.startsWith("r1/")) && !members.some((m) => m.includes("trial")), "nothing from trial/");
    assert.deepEqual(members.filter((m) => m.startsWith("r1/probe/") && m !== "r1/probe/").map((m) => m.slice(9)), probeFiles("-a2"));
    const att = spawnSync("tar", ["-xzOf", r1tgz, "r1/probe/attempts"], { encoding: "utf8" });
    assert.equal(att.stdout.split("\n").filter(Boolean).length, 2, "the tarball's attempts: line 1 the trial's start, line 2 the counted");
    assert.equal(read(join(R, "collect", "tarball.sha256")), `${sha256(readFileSync(r1tgz))}  ${r1tgz}\n`);
    assert.equal(read(join(OUT, "run-collect.out")), read(join(R, "collect", "tarball.sha256")), "collect printed its tarball's line");
    // The trial's kept files are untouched.
    for (const [p, b] of t1) if (p.startsWith("/r1/probe/") && p !== "/r1/probe/attempts") assert.ok(b.equals(readFileSync(join(OUT, "trial", p.slice(10)))));
    assert.ok(tgz.equals(readFileSync(join(OUT, "trial.tar.gz"))), "C3's tarball untouched");
    snaps.push(vmFiles(root));
    fix.push(...stepFixture(root, "4-collect", [collect], snaps[3], snaps[4],
      ["Step 4, collect: run-script-plan.md row 19's start, without setsid nohup and & (the test waits for it).",
        "npt-judge is the test's stand-in (it parses each log and records what it read), not the real judge."]));

    if (process.env.NPT_TRIAL_TREE) {
      assert.ok(!existsSync(process.env.NPT_TRIAL_TREE), "NPT_TRIAL_TREE names a new folder");
      cpSync(OUT, process.env.NPT_TRIAL_TREE, { recursive: true });
    }
    if (!process.env.NPT_JUDGE) fixtures(new Map(fix));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the control: with attempts moved too, the counted probe reuses the trial's names and stops at its start", () => {
  const root = mkdtempSync(join(tmpdir(), "npt-trial-"));
  try {
    const vm = prepare(root);
    const { R1SH, OUT, R, ROOMS, RUN } = vm;
    runTrial(root, vm);
    const all = sh(root, NOW.trial, ROW15(OUT).replace(" ! -name attempts", ""));
    assert.equal(all.status, 0, all.stderr);
    assert.deepEqual(readdirSync(join(R, "probe")), [], "probe/ emptied, attempts too");
    const rooms = files(ROOMS);
    const counted = sh(root, NOW.counted, `${R1SH} probe < /dev/null`);
    assert.equal(counted.status, 2);
    assert.match(counted.stderr, /^r1\.sh: room 02 ended at its start/m, "the trial's originals refuse the same names");
    assert.equal(read(join(R, "probe", "attempts")), `attempt 1 ${stampOf(NOW.counted)}\n`, "attempt 1 again, so no -a2");
    assert.equal(JSON.parse(read(join(RUN, "room-02.json"))).run, "R1-probe-02");
    assert.deepEqual([...files(ROOMS).keys()].sort(), [...rooms.keys()].sort(), "nothing new in the rooms folder");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("collect's reads and its tarball name results/r1 alone; the stand-ins replace only the VM's parts", () => {
  const c = fn("collect");
  assert.doesNotMatch(c, /\$ROOMS|\$RUN|trial/, "collect never names the rooms, the run folder or a trial");
  assert.deepEqual(c.match(/--logs "[^"]*"/g), ['--logs "$R"', '--logs "$R/$b"'], "the judge reads R, or each block folder in R");
  assert.match(c, /\n {2}tar -C "\$\{R%\/\*\}" -czf "\$\{R%\/\*\}\/r1\.tar\.gz" "\$\{R##\*\/\}"\n/, "the tarball: R's own folder only");
  assert.deepEqual([...STANDINS.matchAll(/^([a-z_]+)\(\) \{/gm)].map((m) => m[1]), ["date", "sleep", "rs_ip", "stat_cpu", "room_up", "lg"]);
  for (const f of ["rs_ip", "stat_cpu", "room_up", "lg"]) fn(f);
  assert.doesNotMatch(STANDINS, /\$ATT|ATT=/, "no stand-in reads or sets the attempt suffix");
});
