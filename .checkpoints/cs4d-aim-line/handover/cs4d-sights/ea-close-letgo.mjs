// Scratch check (engine-architect, review of 4d sights): after he lets go, does the follow camera come back to the
// same bits as one that never aimed, on his own camera file at 60 frames a second?
// Usage: node --experimental-strip-types letgo.mjs <worktree>
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [root] = process.argv.slice(2);
const { FollowCamera } = await import(pathToFileURL(path.join(root, "packages/client/src/camera/follow.ts")).href);
const his = JSON.parse(readFileSync(path.join(root, "content/camera/follow.json"), "utf8"));
const classic = { ...his, ...his.presets.find((p) => p.id === "classic"), id: his.id };
const foxhole = { ...his, ...his.presets.find((p) => p.id === "foxhole"), id: his.id };
const FRAME = 1 / 60;

function trial(name, table, cursorX, cursorY, frames = 60 * 30, aimFrom = 60, aimTo = 180) {
  const aimed = new FollowCamera();
  const never = new FollowCamera();
  let moved = 0;
  for (let frame = 0; frame < frames; frame += 1) {
    aimed.sights(frame >= aimFrom && frame < aimTo, 16 / 9, 1.8);
    never.sights(false, 16 / 9, 1.8);
    aimed.update(FRAME, 3, 0, -2, cursorX, cursorY, table);
    never.update(FRAME, 3, 0, -2, cursorX, cursorY, table);
    const d = Math.max(...[0, 1, 2].map((i) => Math.abs(aimed.target[i] - never.target[i])), ...[3, 4, 5].map((i) => Math.abs(aimed.target[i] - never.target[i])));
    moved = Math.max(moved, d);
  }
  const a = [...aimed.position, ...aimed.look];
  const n = [...never.position, ...never.look];
  const t = [...aimed.target].every((v, i) => v === never.target[i]);
  const same = a.every((v, i) => v === n[i]);
  const diff = a.map((v, i) => v - n[i]);
  const f32same = a.every((v, i) => Math.fround(v) === Math.fround(n[i]));
  console.log(`${name}: moved while aimed ${moved.toFixed(4)} m; targets same ${t}; pose same bits ${same}; pose same as f32 ${f32same}; share ${aimed.share}; pushX ${aimed.pushX}; diffs ${diff.map((d) => d.toExponential(2)).join(" ")}`);
}

trial("his file pitch, cursor 0.05,0.2", his, 0.05, 0.2);
trial("his file pitch, cursor 0.35,0.3 (between shrunk and whole dead zone)", his, 0.35, 0.3);
trial("classic pitch, cursor 0,0.2", classic, 0, 0.2);
trial("classic pitch, cursor 0,1", classic, 0, 1);
trial("foxhole pan, cursor 1,0", foxhole, 1, 0);
trial("foxhole pan, cursor 0.35,0.3", foxhole, 0.35, 0.3);
