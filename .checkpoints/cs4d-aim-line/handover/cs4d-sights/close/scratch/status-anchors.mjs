// Prints the exact wording around each place of STATUS's row 21 that the docs script changes (reads only).
import { readFileSync } from "node:fs";

const row = readFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/scratch/STATUS-base-c83d2b87.md", "utf8").split("\n")[20];
const show = (mark, before, after) => {
  const at = row.indexOf(mark);
  console.log(`[${row.split(mark).length - 1}x @${at}] ${row.slice(Math.max(0, at - before), at + mark.length + after)}\n`);
};
show("Builder V8; his SIGHTS-CUT", 60, 10);
show("the conflicts in three docs keeping both sides whole)", 40, 10);
show("runs the update in 11 kinds of frame", 10, 10);
show("in 6 of the 360 runs of the committed test", 10, 160);
show("in 360 runs one after another on the committed bytes", 80, 200);
show("20720aec0c9dbf5daf865c3603e26447766ef959d8f70ca78273db4f9d5bd6e9)", 10, 80);
show("a Medium, closed by slopes", 10, 640);
show("the committed text's 2,198 cases", 10, 40);
show("k is docs;", 10, 60);
show("the close aim's keep with it", 200, 400);
