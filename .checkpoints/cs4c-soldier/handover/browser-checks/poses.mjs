// Scratch, outside git: a digest of every pose of the follow camera on scripted runs, to show that a change to
// follow.ts left its arithmetic alone (run before and after, compare the lines).
//   node /home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/turn-check/poses.mjs
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { FollowCamera } from "/home/user/Shamble-Frontlines/.gate/cs4b-2/packages/client/src/camera/follow.ts";

const root = "/home/user/Shamble-Frontlines/.gate/cs4b-2/";
const strip = ({ format, version, ...table }) => table;
const TEST = strip(JSON.parse(JSON.parse(readFileSync(root + "crates/content/src/camera_cases.json", "utf8")).base));
const HIS = strip(JSON.parse(readFileSync(root + "content/camera/follow.json", "utf8")));
const FRAME = 1 / 60;

function digest(camera, frames) {
  const follow = new FollowCamera();
  const hash = createHash("sha256");
  const out = new Float64Array(7);
  for (let frame = 0; frame < frames; frame += 1) {
    const [cursorX, cursorY] = [[0, 0], [0, 1], [0, -1], [1, 0], [0.9, 0.9], [-1.3, 0.2]][Math.floor(frame / 60) % 6];
    const time = frame * FRAME;
    if (frame % 240 >= 120 && frame % 240 < 180) follow.turnBy(frame % 7 === 0 ? -9 : 4, camera);
    if (frame === 400) follow.reset();
    if (frame === 700) follow.resetTurn();
    follow.update(frame % 97 === 0 ? 0.5 : FRAME, 6 * time, 0.8 * Math.max(0, Math.sin(4 * time)), -2 + 0.3 * time, cursorX, cursorY, camera);
    out.set(follow.position, 0);
    out.set(follow.look, 3);
    out[6] = follow.lensDeg;
    hash.update(Buffer.from(out.buffer));
  }
  return hash.digest("hex");
}

for (const [name, camera] of [["the kind's test table", TEST], ["his file", HIS], ["his file, the angle held at 40", { ...HIS, angle_override_deg: 40 }], ["the test table, turn 31", { ...TEST, turn_deg: 31 }]]) {
  console.log(`${digest(camera, 1200)}  ${name}, 1200 frames`);
}
