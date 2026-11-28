// LG-TYPE's dry run (lgtype-plan.md): CPX32 for the load machine, in fsn1 or with nbg1, applied to a DRY-RUN WORKTREE
// under .gate/ only, never the main tree. Usage: node lgtype-dry.mjs <worktree under .gate/> <shape>, shapes:
//   label     r1.sh:348's LG plan label CAX21 -> CPX32 (alone: r1sh.test.mjs:199 must turn red)
//   pin       r1sh.test.mjs:199's plan CAX21 -> CPX32
//   plan      R1.md :4, :59, :62, :114, :127-129 (alone: r1plan.test.mjs must turn red)
//   tests     r1plan.test.mjs :52-58 (the cost arithmetic) and :162 (the Limits line)
//   rustup    lg.yaml's rustup URL and sha256 lines replaced by rs.yaml's x86_64 pair, copied from rs.yaml by this script
//   checklist ops/checklists/operations.md:20's R1 cap
//   nbg1      the location lines on top of the CPX32 shapes: r1.sh:34, r1sh.test.mjs:199, R1.md :63, :114, :135
//   undo      every shape above reversed, newest first (the worktree back to X's bytes)
//   show      numstat and the sha256 of `git diff HEAD -- spikes/netcode-proof`, status, the lg.yaml/rs.yaml rustup block
//             equality, and R1.md's widest line
// Each replacement must match exactly once, else it stops with exit 1. git runs with cwd = the worktree (no -C).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";

const [wt, shape] = process.argv.slice(2);
const SHAPES = ["label", "pin", "plan", "tests", "rustup", "checklist", "nbg1", "undo", "show"];
if (!wt || !wt.includes("/.gate/") || !SHAPES.includes(shape)) {
  console.error(`usage: node lgtype-dry.mjs <a worktree under .gate/> ${SHAPES.join("|")}`);
  process.exit(1);
}
const NP = join(wt, "spikes", "netcode-proof");
const OPS = join(NP, "ops");
const F = {
  r1sh: join(OPS, "runs", "r1.sh"),
  r1shTest: join(OPS, "tests", "r1sh.test.mjs"),
  r1md: join(OPS, "runs", "R1.md"),
  r1planTest: join(OPS, "tests", "r1plan.test.mjs"),
  lg: join(OPS, "cloud-init", "lg.yaml"),
  rs: join(OPS, "cloud-init", "rs.yaml"),
  ops: join(OPS, "checklists", "operations.md"),
};
const ARM_URL = "        https://static.rust-lang.org/rustup/archive/1.29.3/aarch64-unknown-linux-gnu/rustup-init\n";
const ARM_SHA = '      echo "9f608c142e0e38a78957d0661ba1dfaf0b6fb37184cfaa4b9a0aa57af6184282  rustup-init" | sha256sum -c -\n';
function rsPair() {
  const lines = readFileSync(F.rs, "utf8").split("\n");
  const i = lines.findIndex((l) => l.endsWith("/x86_64-unknown-linux-gnu/rustup-init"));
  if (i < 0 || !/^ {6}echo "[0-9a-f]{64} {2}rustup-init" \| sha256sum -c -$/.test(lines[i + 1])) {
    console.error("rs.yaml: the x86_64 rustup URL and its sha256 line were not found together");
    process.exit(1);
  }
  return lines[i] + "\n" + lines[i + 1] + "\n";
}
const EDITS = {
  label: [[F.r1sh, '"plan": "CAX21", "location": location', '"plan": "CPX32", "location": location']],
  pin: [[F.r1shTest, 'plan: "CAX21", location: "fsn1", address: ADDR.lg', 'plan: "CPX32", location: "fsn1", address: ADDR.lg']],
  plan: [
    [F.r1md, "its cap (EUR 0.80) and its delete-by times", "its cap (EUR 1.00) and its delete-by times"],
    [F.r1md, "RS plus five CAX21s, and six Primary IPv4s", "RS plus five CPX32s, and six Primary IPv4s"],
    [F.r1md, "he confirms that CCX23 and CAX21 are both offered in", "he confirms that CCX23 and CPX32 are both offered in"],
    [F.r1md, "| 09:15 | Create LG (CAX21, `fsn1`,", "| 09:15 | Create LG (CPX32, `fsn1`,"],
    [F.r1md, "- **Planned EUR 0.62:** 4 h × 0.1386 + 4 h × 0.0176 = 0.5544 + 0.0704 = 0.6248. **Cap EUR 0.80:**",
      "- **Planned EUR 0.79:** 4 h × 0.1386 + 4 h × 0.0577 = 0.5544 + 0.2308 = 0.7852. **Cap EUR 1.00:**"],
    [F.r1md, "per VM, 5 × 0.1386 + 5 × 0.0176 = 0.693 + 0.088 = 0.781, rounded up",
      "per VM, 5 × 0.1386 + 5 × 0.0577 = 0.693 + 0.2885 = 0.9815, rounded up"],
    [F.r1md, "prices read\n  2026-11-05, before VAT).", "prices read\n  2026-11-28, before VAT)."],
    [F.r1md, "(one more bring-up, about EUR 0.15)", "(one more bring-up, about EUR 0.20)"],
    [F.r1md, "(0.16 + 0.62: cap EUR 0.78)", "(0.20 + 0.79: cap EUR 0.99)"],
  ],
  tests: [
    [F.r1planTest, "const plannedEur = 4 * 0.1386 + 4 * 0.0176;", "const plannedEur = 4 * 0.1386 + 4 * 0.0577;"],
    [F.r1planTest, "const capRaw = 5 * 0.1386 + 5 * 0.0176;", "const capRaw = 5 * 0.1386 + 5 * 0.0577;"],
    [F.r1planTest, "assert.equal(round2(plannedEur), 0.62);", "assert.equal(round2(plannedEur), 0.79);"],
    [F.r1planTest, "assert.equal(Math.ceil(Math.round(capRaw * 1e6) / 1e5) / 10, 0.8);", "assert.equal(Math.ceil(Math.round(capRaw * 1e6) / 1e5) / 10, 1);"],
    [F.r1planTest, "/= 0\\.5544 \\+ 0\\.0704 = 0\\.6248/", "/= 0\\.5544 \\+ 0\\.2308 = 0\\.7852/"],
    [F.r1planTest, "/= 0\\.693 \\+ 0\\.088 = 0\\.781, rounded up to the next 0\\.10/", "/= 0\\.693 \\+ 0\\.2885 = 0\\.9815, rounded up to the next 0\\.10/"],
    [F.r1planTest, "/\\*\\*Cap EUR 0\\.80:\\*\\*/", "/\\*\\*Cap EUR 1\\.00:\\*\\*/"],
    [F.r1planTest, "RS plus five CAX21s, and six Primary IPv4s", "RS plus five CPX32s, and six Primary IPv4s"],
    [F.r1planTest, "Math.round((0.16 + 0.62) * 100) / 100, 0.78,", "Math.round((0.20 + 0.79) * 100) / 100, 0.99,"],
  ],
  checklist: [[F.ops, "R1 EUR 0.80;", "R1 EUR 1.00;"]],
  nbg1: [
    [F.r1sh, "readonly TICK=3 TICK_HZ=30 LOCATION=fsn1 #", "readonly TICK=3 TICK_HZ=30 LOCATION=nbg1 #"],
    [F.r1shTest, 'plan: "CPX32", location: "fsn1", address: ADDR.lg', 'plan: "CPX32", location: "nbg1", address: ADDR.lg'],
    [F.r1md, "the location is a fill (r1.sh's LOCATION, this plan's `fsn1`).", "the location is a fill (r1.sh's LOCATION, this plan's `nbg1`)."],
    [F.r1md, "| 09:15 | Create LG (CPX32, `fsn1`,", "| 09:15 | Create LG (CPX32, `nbg1`,"],
    [F.r1md, "Hetzner `fsn1` refuses the VMs: R1 waits (the kept addresses are bound to `fsn1`).",
      "Hetzner `nbg1` refuses the VMs: R1 waits (the kept addresses are bound to `nbg1`)."],
  ],
};
function replaceOnce(file, from, to) {
  const text = readFileSync(file, "utf8");
  const n = text.split(from).length - 1;
  if (n !== 1) {
    console.error(`${file}: expected exactly one match, found ${n}: ${JSON.stringify(from).slice(0, 80)}`);
    process.exit(1);
  }
  writeFileSync(file, text.replace(from, to));
  console.log(`${file.slice(wt.length + 1)}: ${JSON.stringify(from).slice(0, 60)} -> ${JSON.stringify(to).slice(0, 60)}`);
}
function block(file, startPattern) {
  const lines = readFileSync(file, "utf8").split("\n");
  const i = lines.findIndex((l) => l.includes(startPattern));
  return i < 0 ? null : lines.slice(i, i + 5).join("\n");
}
if (shape === "show") {
  const git = (args) => execFileSync("git", args, { cwd: wt, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  console.log(`HEAD ${git(["rev-parse", "HEAD"]).trim()}`);
  console.log(git(["diff", "--numstat", "HEAD", "--", "spikes/netcode-proof"]).trimEnd() || "(no diff)");
  const diff = execFileSync("git", ["diff", "HEAD", "--", "spikes/netcode-proof"], { cwd: wt, maxBuffer: 64 * 1024 * 1024 });
  console.log(`diff sha256 ${createHash("sha256").update(diff).digest("hex")} (${diff.length} bytes)`);
  console.log(`status:\n${git(["status", "--short", "--untracked-files=all", "--", "spikes/netcode-proof"]).trimEnd() || "(clean)"}`);
  const lgB = block(F.lg, "-o rustup-init");
  const rsB = block(F.rs, "-o rustup-init");
  console.log(`rustup block (curl line and the 4 after it): lg.yaml ${lgB === rsB ? "EQUALS" : "differs from"} rs.yaml`);
  const widths = readFileSync(F.r1md, "utf8").split("\n").map((l, i) => [i + 1, [...l].length]);
  const widest = widths.reduce((a, b) => (b[1] > a[1] ? b : a));
  console.log(`R1.md widest line: ${widest[1]} characters at :${widest[0]}; lines over 120: ${widths.filter((w) => w[1] > 120).map((w) => `:${w[0]}`).join(" ") || "none"}`);
  // B6's LGT-1 and R2: the CAX21-priced figures left anywhere in ops/ (the sums 0.0176, 0.0704, 0.088, 0.1562 and the
  // retry line's old form), printed with their lines; at X they are the lines this change replaces.
  let old = "";
  try {
    old = git(["grep", "-n", "-E", "0\\.0176|0\\.0704|0\\.088[^0-9]|0\\.1562|0\\.16 \\+ 0\\.62|EUR 0\\.15[^0-9]|EUR 0\\.78|EUR 0\\.80|CAX21|aarch64", "--", "spikes/netcode-proof/ops"]).trimEnd();
  } catch (e) {
    if (e.status !== 1) throw e; // git grep's exit 1 means no line matched
  }
  console.log(`old price figures, CAX21 and aarch64 in ops/:\n${old || "(none)"}`);
} else if (shape === "rustup") {
  const pair = rsPair();
  replaceOnce(F.lg, ARM_URL + ARM_SHA, pair);
} else if (shape === "undo") {
  const has = (file, s) => readFileSync(file, "utf8").includes(s);
  for (const s of ["nbg1", "checklist"]) for (const [file, from, to] of [...EDITS[s]].reverse()) if (has(file, to)) replaceOnce(file, to, from);
  const pair = rsPair();
  if (has(F.lg, pair) && !has(F.lg, ARM_URL)) replaceOnce(F.lg, pair, ARM_URL + ARM_SHA);
  for (const s of ["tests", "plan", "pin", "label"]) for (const [file, from, to] of [...EDITS[s]].reverse()) if (has(file, to)) replaceOnce(file, to, from);
} else {
  for (const [file, from, to] of EDITS[shape]) replaceOnce(file, from, to);
}
