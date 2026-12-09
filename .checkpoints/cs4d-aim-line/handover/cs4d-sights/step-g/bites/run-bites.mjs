// Bite checks for step g (never committed): each new rule changed alone, in memory, must fail a test. Runs the
// named test files of the client package once unchanged (they must pass), then once for each change below (the run
// must apply the change and fail). Writes no file. From the worktree's root:
//   node .gate/mut/run-bites.mjs
import { spawnSync } from "node:child_process";

const CLIENT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client";
const CONFIG = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/mut/vitest.mut.config.mjs";
const LINE = "src/cast/line.ts";
const ROWS = "src/soldier/rows.ts";
const LINE_TESTS = ["src/cast/line.test.ts", "src/cast/line-scene.test.mjs"];
const ROW_TESTS = ["src/soldier/rows.test.ts"];

const BITES = [
  ["a top exactly 5 cm above the end no longer counts", LINE, "if (top <= most && top > floor) floor = top;", "if (top < most && top > floor) floor = top;", LINE_TESTS],
  ["the last top wins, not the highest", LINE, "if (top <= most && top > floor) floor = top;", "if (top <= most) floor = top;", LINE_TESTS],
  ["any top counts, however high above the end", LINE, "if (top <= most && top > floor) floor = top;", "if (top > floor) floor = top;", LINE_TESTS],
  ["the footprint is not grown along x", LINE, "if (!(x >= sub(world.min[at] ?? 0, HOLD) && x <= add(world.max[at] ?? 0, HOLD))) continue;", "if (!(x >= (world.min[at] ?? 0) && x <= (world.max[at] ?? 0))) continue;", LINE_TESTS],
  ["the footprint is not grown along z", LINE, "if (!(z >= sub(world.min[at + 2] ?? 0, HOLD) && z <= add(world.max[at + 2] ?? 0, HOLD))) continue;", "if (!(z >= (world.min[at + 2] ?? 0) && z <= (world.max[at + 2] ?? 0))) continue;", LINE_TESTS],
  ["a ramp is read as a box", LINE, "if (form !== FORM_BOX) {", "if (false) {", LINE_TESTS],
  ["a ramp's low and high ends are swapped", LINE, "form === RAMP_PLUS_X || form === RAMP_PLUS_Z ? sub(place, low) : sub(high, place)", "form === RAMP_PLUS_X || form === RAMP_PLUS_Z ? sub(high, place) : sub(place, low)", LINE_TESTS],
  ["a ramp's axis is always x", LINE, "const axis = form === RAMP_PLUS_X || form === RAMP_MINUS_X ? 0 : 2;", "const axis = 0;", LINE_TESTS],
  ["a mark at exactly the least height", LINE, "if (sub(ey, floor) > MARK_FROM_M)", "if (sub(ey, floor) >= MARK_FROM_M)", LINE_TESTS],
  ["no upright mark at all", LINE, "if (sub(ey, floor) > MARK_FROM_M)", "if (false)", LINE_TESTS],
  ["a replayed recording is turned and drawn", LINE, "if (world === null || !live || !ownPose(older, newer, blend, pose)) {", "if (world === null || !ownPose(older, newer, blend, pose)) {", LINE_TESTS],
  ["his soldier is kept across a frame without him", LINE, "      this.#soldier = NO_SOLDIER;\n      return;", "      return;", LINE_TESTS],
  ["a new soldier keeps the page's old facing", LINE, "if (!ownFacing(newer, facing)) facing.fill(Number.NaN);", "", LINE_TESTS],
  ["a new soldier never takes the server's aim", LINE, "if (!ownAimCm(newer, aim)) {", "if (true) {", LINE_TESTS],
  ["a new soldier keeps the page's old aim", LINE, "        aim[0] = NO_AIM_X;\n", "", LINE_TESTS],
  ["the cursor's ray is not cast", LINE, "    aimPoint(world, ray, aim);\n", "", LINE_TESTS],
  ["no close aim: every aim turns him", LINE, "facingToward(this.#closeAimM, this.#centre,", "facingToward(0, this.#centre,", LINE_TESTS],
  ["a soldier who is down is turned", LINE, "    if (pose[4] !== UP) return;\n", "", LINE_TESTS],
  ["a line without aiming", LINE, "if (!aiming || Number.isNaN(turn)) return;", "if (Number.isNaN(turn)) return;", LINE_TESTS],
  ["the tip is taken at the server's turn", LINE, "    pose[3] = turn;\n", "", LINE_TESTS],
  ["the line always ends at the stop", LINE, "const reached = (path.t[0] ?? 0) >= 1;", "const reached = false;", LINE_TESTS],
  ["the line always ends at the aimed point", LINE, "const reached = (path.t[0] ?? 0) >= 1;", "const reached = true;", LINE_TESTS],
  // Not a bite: `> 1` in place of `>= 1` differs only where the shot stops exactly at the aimed point, and there
  // the stop and the aimed point are one place (to the last bit's rounding), so no test can tell the two apart.
  ["red on every line", LINE, "if (path.facts[FACT_SHORT] === 1) {", "if (true) {", LINE_TESTS],
  ["no red at all", LINE, "if (path.facts[FACT_SHORT] === 1) {", "if (false) {", LINE_TESTS],
  ["the red part is drawn plain", LINE, "this.#segment(sx, sy, sz, ax, ay, az, RED);", "this.#segment(sx, sy, sz, ax, ay, az, PLAIN);", LINE_TESTS],
  ["the mark stands under the aimed point, not the line's end", LINE, "const floor = floorUnder(world, ex, ey, ez);", "const floor = floorUnder(world, ax, ay, az);", LINE_TESTS],
  ["the gun's height is not the table's", LINE, "if (!shotPath(world, this.#gunHeightM,", "if (!shotPath(world, 1,", LINE_TESTS],
  ["the shot's close aim is not the table's", LINE, "this.#closeAimM, pose, facing,", "0, pose, facing,", LINE_TESTS],
  ["the fence reads an import only by its first line", "src/cast/fence.test.mjs", " || /\\bfrom\\s*[\"']/.test(line)", "", ["src/cast/fence.test.mjs"]],
  ["the fence lets any file of the folder read the two soldier files", "src/cast/fence.test.mjs", "else if (name === \"line.ts\" && LINE_READS.has(whole[3])) {", "else if (LINE_READS.has(whole[3])) {", ["src/cast/fence.test.mjs"]],
  ["the fence lets a file of the copy import the line", "src/cast/fence.test.mjs", "    else if (whole[3] === \"./line.ts\") found.push(`${name}: an import of the line, which the copy must not rest on`);\n", "", ["src/cast/fence.test.mjs"]],
  ["the fence lets the line take a whole soldier file under one name", "src/cast/fence.test.mjs", "      if (!whole[2].startsWith(\"{\")) found.push(`${name}: what the line reads outside the folder is imported by name: ${whole[3]}`);\n", "", ["src/cast/fence.test.mjs"]],
  ["the fence does not hold the soldier files to their imports", "src/cast/fence.test.mjs", "  if (JSON.stringify(importsOf(source)) !== JSON.stringify(LINE_READS.get(name))) found.push(`${name}: its imports are not the ones the fence holds it to`);\n", "", ["src/cast/fence.test.mjs"]],
  ["the own turn also turns a soldier who is down", ROWS, " || poses[slot * POSE + 4] !== UP) return;", ") return;", ROW_TESTS],
  ["a turn that is no number is written", ROWS, "if (!Number.isFinite(turn) || poses[slot * POSE + 4] !== UP) return;", "if (poses[slot * POSE + 4] !== UP) return;", ROW_TESTS],
  ["the aim's centimetres are cut, not rounded (x)", ROWS, "out[0] = Math.round(block.getFloat32(OWN.offset + OWN.fields.aim_x.offset, true) * 100);", "out[0] = Math.trunc(block.getFloat32(OWN.offset + OWN.fields.aim_x.offset, true) * 100);", ROW_TESTS],
  ["the aim's centimetres are cut, not rounded (y)", ROWS, "out[1] = Math.round(block.getFloat32(OWN.offset + OWN.fields.aim_y.offset, true) * 100);", "out[1] = Math.trunc(block.getFloat32(OWN.offset + OWN.fields.aim_y.offset, true) * 100);", ROW_TESTS],
  ["the aim's centimetres are cut, not rounded (z)", ROWS, "out[2] = Math.round(block.getFloat32(OWN.offset + OWN.fields.aim_z.offset, true) * 100);", "out[2] = Math.trunc(block.getFloat32(OWN.offset + OWN.fields.aim_z.offset, true) * 100);", ROW_TESTS],
  ["an aim is read though none is held", ROWS, "if (!whole(block) || (block.getUint8(OWN.offset + OWN.fields.own_flags.offset) & OWN_AIM_HELD) === 0) return false;\n  out[0] = Math.round(", "if (!whole(block)) return false;\n  out[0] = Math.round(", [...ROW_TESTS, ...LINE_TESTS]],
  ["a facing that is no number is handed on", ROWS, "  if (!(Number.isFinite(x) && Number.isFinite(z))) return false;\n", "", [...ROW_TESTS, ...LINE_TESTS]],
];

function run(tests, env) {
  const result = spawnSync("node", ["../../node_modules/vitest/vitest.mjs", "run", "--config", CONFIG, ...tests], { cwd: CLIENT, env: { ...process.env, ...env }, encoding: "utf8" });
  return { status: result.status, text: `${result.stdout}\n${result.stderr}` };
}

const control = run([...LINE_TESTS, ...ROW_TESTS], { MUT_FILE: "" });
const passed = /Tests\s+(\d+) passed/.exec(control.text);
console.log(`unchanged: exit ${control.status}, ${passed === null ? "no count" : passed[1]} tests passed`);
if (control.status !== 0) {
  console.log(control.text);
  process.exit(1);
}
let missed = 0;
for (const [what, file, from, to, tests] of BITES) {
  const result = run(tests, { MUT_FILE: file, MUT_FROM: from, MUT_TO: to });
  const applied = result.text.includes("BITE APPLIED") && !result.text.includes("BITE NOT APPLIED");
  const failed = /Tests\s+(\d+) failed/.exec(result.text);
  const names = [...result.text.matchAll(/(?:FAIL|×)\s+(.*)/g)].map((match) => match[1].trim().slice(0, 110));
  const bit = applied && result.status !== 0 && failed !== null;
  if (!bit) missed += 1;
  console.log(`${bit ? "BITES" : "MISSED"}: ${what}: ${applied ? "applied" : "NOT APPLIED"}, exit ${result.status}, ${failed === null ? "no test failed" : `${failed[1]} failed`}${names.length > 0 ? ` (${[...new Set(names)].slice(0, 2).join(" | ")})` : ""}`);
}
console.log(`${BITES.length - missed} of ${BITES.length} changes fail a test; ${missed} missed`);
process.exit(missed === 0 ? 0 : 1);
