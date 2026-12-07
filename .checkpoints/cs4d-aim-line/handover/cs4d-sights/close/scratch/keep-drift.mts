// Scratch evidence for the netcode-architect's close review (never in the tree).
// The page turns its figure every frame by the copy's rule 2i; the endpoint builds one command a tick (30 Hz) from
// the newest post. A cursor that sweeps into the close aim: which facing does each side keep once the cursor rests?
import { facingToward } from "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages/client/src/cast/cast.ts";

const CLOSE = 0.3;
const centre = Float32Array.of(0, 0); // he stands still at the origin: drawn and server places are one
const deg = (f: Float32Array) => (Math.atan2(f[0]!, f[1]!) * 180) / Math.PI; // the page's turn convention (x, z)

function run(label: string, cursorCm: [number, number][], tickPhase: number) {
  const page = Float32Array.of(0, 1); // both start facing +z
  const server = Float32Array.of(0, 1);
  cursorCm.forEach(([x, z], frame) => {
    facingToward(CLOSE, centre, x, 0, z, page); // every frame (60 Hz)
    if (frame % 2 === tickPhase) facingToward(CLOSE, centre, x, 0, z, server); // the tick's command: the newest post
  });
  // The cursor then rests at its last place: both sides keep from here on, frame after frame, tick after tick.
  const [x, z] = cursorCm[cursorCm.length - 1]!;
  for (let rest = 0; rest < 600; rest += 1) {
    facingToward(CLOSE, centre, x, 0, z, page);
    facingToward(CLOSE, centre, x, 0, z, server);
  }
  console.log(`${label} (tick phase ${tickPhase}): page keeps ${deg(page).toFixed(1)} deg, server keeps ${deg(server).toFixed(1)} deg, apart ${Math.abs(deg(page) - deg(server)).toFixed(1)} deg; a 400 m line ends ${(400 * Math.abs(Math.sin(((deg(page) - deg(server)) * Math.PI) / 180))).toFixed(1)} m off the shot's way`);
}

// A flick of the cursor from 1 m east of him, round toward his feet, ending 10 cm off his centre (one frame each).
const flick: [number, number][] = [[100, 0], [80, 30], [55, 45], [30, 40], [20, 25], [10, 10]];
run("flick onto his feet", flick, 0);
run("flick onto his feet", flick, 1);
// A slow drag along a straight line past him (2 cm a frame), stopping 20 cm north of him.
const drag: [number, number][] = [];
for (let x = 60; x >= 0; x -= 2) drag.push([x, 20]);
run("slow drag to 20 cm north", drag, 0);
run("slow drag to 20 cm north", drag, 1);
// The cursor at a moderate mouse speed: about 25 cm of floor a frame at 60 Hz (some 500 pixels a second at the
// resting camera's roughly 3 cm a pixel, an estimate), coming in from the east-north-east and stopping 10 cm from him.
const sweep: [number, number][] = [[110, 40], [85, 35], [60, 30], [35, 25], [10, 20], [-5, 10]];
run("moderate sweep stopping at his feet", sweep, 0);
run("moderate sweep stopping at his feet", sweep, 1);
// Round his figure at about 35 cm, then in to 10 cm.
const orbit: [number, number][] = [[35, 0], [25, 25], [0, 35], [-10, 10]];
run("round him, then in", orbit, 0);
run("round him, then in", orbit, 1);
