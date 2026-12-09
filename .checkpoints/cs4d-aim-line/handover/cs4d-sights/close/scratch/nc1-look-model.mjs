// A scratch model for the netcode seat's one look at NC-1's fix (outside git, never committed). It drives the
// worktree's real `AimLine` (the fix) with a made timeline: the page at 60 Hz, one post a frame; the server one tick
// every second frame from the newest post (rule 2i by the copy's `facingToward`, the aim by the copy's `aimPoint`,
// which the committed vector holds equal to the simulation); a block per tick with the server's facing, the aim it
// holds and `post_used`; the page's picked `newer` block `lag` ticks behind the newest.
//   node --experimental-strip-types model.mjs [a variant of line.ts] [what boot hands as the post: own | before | zero | used]
const ROOT = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/packages";
const { BLOCK_BYTES, BLOCK_LAYOUT } = await import(`${ROOT}/types/src/index.ts`);
const { AimLine } = await import(process.argv[2] ?? `${ROOT}/client/src/cast/line.ts`);
const { aimPoint, facingToward, NO_AIM_X } = await import(`${ROOT}/client/src/cast/cast.ts`);
const { buildCastWorld } = await import(`${ROOT}/client/src/cast/world.ts`);
const { OWN_AIM_HELD, SOLDIER_ALIVE, SOLDIER_OCCUPIED } = await import(`${ROOT}/client/src/soldier/rows.ts`);
const HANDS = process.argv[3] ?? "own";

const GUN = 1.36;
const CLOSE = 0.3;
const BODY = 1.8;
const SOLDIERS = BLOCK_LAYOUT.soldiers;
const FIELD = SOLDIERS.fields;
const OWN = BLOCK_LAYOUT.own;
const SLOT = 5;
const ID = ((SLOT << 16) | 1) >>> 0;
const world = buildCastWorld({ id: "made", bounds: { min: [-32, 0, -24], max: [80, 20, 24] }, spawns: [], shapes: [], regions: [] });
if (world === null) throw new Error("no world");

function blockOf(at, facing, aim, used) {
  const view = new DataView(new ArrayBuffer(BLOCK_BYTES));
  const start = SOLDIERS.offset + SLOT * SOLDIERS.stride;
  view.setUint32(BLOCK_LAYOUT.link.offset + BLOCK_LAYOUT.link.fields.post_used.offset, used >>> 0, true);
  view.setUint32(OWN.offset + OWN.fields.soldier.offset, ID, true);
  view.setUint32(start + FIELD.id.offset, ID, true);
  view.setFloat32(start + FIELD.pos_x.offset, at[0], true);
  view.setFloat32(start + FIELD.pos_y.offset, 0, true);
  view.setFloat32(start + FIELD.pos_z.offset, at[1], true);
  view.setFloat32(start + FIELD.facing_x.offset, facing[0], true);
  view.setFloat32(start + FIELD.facing_z.offset, facing[1], true);
  view.setUint8(start + FIELD.flags.offset, SOLDIER_OCCUPIED | SOLDIER_ALIVE);
  if (!(aim[0] === NO_AIM_X && aim[1] === 0 && aim[2] === 0)) {
    view.setUint8(OWN.offset + OWN.fields.own_flags.offset, OWN_AIM_HELD);
    view.setFloat32(OWN.offset + OWN.fields.aim_x.offset, Math.fround(aim[0] / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_y.offset, Math.fround(aim[1] / 100), true);
    view.setFloat32(OWN.offset + OWN.fields.aim_z.offset, Math.fround(aim[2] / 100), true);
  }
  return { view, used, facing: [facing[0], facing[1]], aim: [aim[0], aim[1], aim[2]], at: [at[0], at[1]] };
}

const down = (x, z) => Float32Array.of(x, 15, z, 0, -1, 0);
const deg = (turn) => (turn * 180) / Math.PI;
const apart = (a, b) => Math.abs(((deg(a) - deg(b) + 540) % 360) - 180);

/**
 * One run. `cursor(n, drawn)` gives frame n's cursor spot on the floor in metres (n from 1); `walk(tick)` the
 * server's place at a tick. Returns the end, the settle, and every breach of the property: a turning frame that is
 * not the page's own turn, and a keep whose drawn turn changes to anything but the facing of a block that holds the
 * page's aim and whose tick ran a post made at the page's last turning frame or after it.
 */
function run({ frames, cursor, phase, lag, walk = () => [0, 0], firstPost = 1 }) {
  const serverFacing = Float32Array.of(0, 1);
  const serverAim = Int32Array.of(NO_AIM_X, 0, 0);
  const serverCentre = new Float32Array(2);
  const blocks = [blockOf([0, 0], serverFacing, serverAim, 0)];
  const line = new AimLine(world, GUN, CLOSE, BODY);
  // The old rule (4be2b41a): the page's own facing only, for the "apart at rest" it left.
  const oldFacing = Float32Array.of(0, 1);
  const pageAim = Int32Array.of(NO_AIM_X, 0, 0);
  const drawnCentre = new Float32Array(2);
  let drawn = [0, 0];
  let newest = null;
  let tick = 0;
  let turnedPost = 0;
  let lastTurnFrame = 0;
  let before = Number.NaN;
  const breaches = [];
  let takes = 0;
  let settle = 0;
  let settledAt = 0;
  for (let n = 1; n <= frames; n += 1) {
    const post = (firstPost + n - 1) | 0;
    const spot = cursor(n, drawn);
    const ray = down(spot[0], spot[1]);
    newest = { post, ray };
    if (n % 2 === phase) {
      tick += 1;
      const at = walk(tick);
      serverCentre[0] = at[0];
      serverCentre[1] = at[1];
      aimPoint(world, newest.ray, serverAim);
      facingToward(CLOSE, serverCentre, serverAim[0], serverAim[1], serverAim[2], serverFacing);
      blocks.push(blockOf(at, serverFacing, serverAim, newest.post));
    }
    const newer = blocks[Math.max(0, blocks.length - 1 - lag)];
    const older = blocks[Math.max(0, blocks.length - 2 - lag)];
    drawn = [Math.fround(older.at[0] + (newer.at[0] - older.at[0]) * 0.5), Math.fround(older.at[1] + (newer.at[1] - older.at[1]) * 0.5)];
    // What boot.ts hands as the frame's post: its own (the fix), or a wrong wiring.
    const handed = HANDS === "own" ? post : HANDS === "before" ? (post - 1) | 0 : HANDS === "zero" ? 0 : blocks[blocks.length - 1].used | 0;
    line.update(older.view, newer.view, 0.5, ray, true, true, handed);
    // What the page did this frame, worked out apart from line.ts: its aim, and whether that aim turns him.
    aimPoint(world, ray, pageAim);
    drawnCentre[0] = drawn[0];
    drawnCentre[1] = drawn[1];
    const turned = facingToward(CLOSE, drawnCentre, pageAim[0], pageAim[1], pageAim[2], oldFacing);
    const own = Math.atan2(oldFacing[0], oldFacing[1]);
    if (turned) {
      turnedPost = post;
      lastTurnFrame = n;
      takes = 0;
      settle = 0;
      if (!Object.is(line.turn, own)) breaches.push(`frame ${n}: a turning frame drew ${deg(line.turn).toFixed(2)}, not the page's own ${deg(own).toFixed(2)}`);
    } else if (n > 1 && !Object.is(line.turn, before)) {
      // A keep whose drawn turn changed: a take.
      takes += 1;
      settle = apart(line.turn, before);
      settledAt = n;
      const server = Math.atan2(newer.facing[0], newer.facing[1]);
      const fresh = ((newer.used | 0) - (turnedPost | 0)) | 0;
      if (!Object.is(line.turn, server)) breaches.push(`frame ${n}: a keep changed the turn to ${deg(line.turn).toFixed(2)}, which is not the newer block's ${deg(server).toFixed(2)}`);
      if (fresh < 0) breaches.push(`frame ${n}: took the facing of a block that ran post ${newer.used}, before the page's last turn at post ${turnedPost}`);
      if (!(newer.aim[0] === pageAim[0] && newer.aim[1] === pageAim[1] && newer.aim[2] === pageAim[2])) breaches.push(`frame ${n}: took a facing from a block with another aim`);
    }
    before = line.turn;
  }
  const server = Math.atan2(serverFacing[0], serverFacing[1]);
  return { equal: Object.is(line.turn, server), oldApart: apart(Math.atan2(oldFacing[0], oldFacing[1]), server), takes, settle, after: settledAt === 0 ? 0 : settledAt - lastTurnFrame, breaches };
}

const pathOf = (points) => (n) => {
  const p = points[Math.min(n - 1, points.length - 1)];
  return [p[0] / 100, p[1] / 100];
};
const far = new Array(10).fill([100, 0]);
const rest = new Array(40).fill([10, 10]);
const PATHS = [
  ["flick", [[100, 0], [80, 30], [55, 45], [30, 40], [20, 25], [10, 10]]],
  ["slow drag", Array.from({ length: 31 }, (_, at) => [60 - 2 * at, 20])],
  ["moderate sweep", [[110, 40], [85, 35], [60, 30], [35, 25], [10, 20], [-5, 10]]],
  ["round him, then in", [[35, 0], [25, 25], [0, 35], [-10, 10]]],
  // The brief's case A: both face +x; at rest at P; one frame just outside turns the page to +z; back at P's centimetre.
  ["case A: rest, one frame out, back", [...far, ...rest, [0, 31], [10, 10]]],
  ["case A, two frames out", [...far, ...rest, [0, 31], [-31, 0], [10, 10]]],
  // Case D: the cursor moves inside the close aim after the turn, then rests.
  ["case D: moves inside, then rests", [[100, 0], [20, 0], [15, 5], [10, 10], [5, 15], [0, 20], [-5, 15]]],
];

let bad = 0;
let runs = 0;
let apartAtRest = 0;
const settles = [];
for (const [name, points] of PATHS) {
  const lines = [];
  for (const phase of [0, 1]) {
    for (const lag of [0, 1, 2, 3]) {
      for (const firstPost of [1, 0x7fff_ffe0, 0xffff_ffe0]) {
        const result = run({ frames: points.length + 600, cursor: pathOf(points), phase, lag, firstPost });
        runs += 1;
        const ok = result.equal && result.breaches.length === 0 && result.takes <= 1;
        if (!ok) bad += 1;
        if (!result.equal) apartAtRest += 1;
        if (result.takes > 0) settles.push(result.after);
        if ((firstPost === 1 && (result.oldApart > 0 || result.takes > 0)) || !ok) {
          lines.push(
            `  phase ${phase} lag ${lag}${firstPost === 1 ? "" : ` first post ${firstPost.toString(16)}`}: old rule apart ${result.oldApart.toFixed(1)} deg; this line.ts: ${result.equal ? "equal to the bit" : "APART"}, ` +
              `takes after the last turn ${result.takes}, settle ${result.settle.toFixed(1)} deg, ${result.after} frames after the last turn` +
              (result.breaches.length === 0 ? "" : `; BREACH: ${result.breaches.slice(0, 2).join(" | ")}`),
          );
        }
      }
    }
  }
  console.log(`${name}\n${lines.join("\n")}`);
}

// Walk, then stop, the cursor held at a spot by his drawn feet (the camera follows where he is drawn): the server's
// centre runs ahead of the drawn one while he walks. Only the end and the property are judged: at rest the two are one.
const STEP = 3.465 / 30;
for (const [name, way, offset] of [
  ["walk +x, cursor 6 cm ahead of his drawn feet", [1, 0], [0.05, 0.03]],
  ["walk -z, cursor 10 cm behind", [0, -1], [0, 0.1]],
  ["walk +x, cursor 28 cm to his side (near the edge)", [1, 0], [0, 0.28]],
]) {
  const lines = [];
  for (const phase of [0, 1]) {
    for (const lag of [1, 2, 3]) {
      const walk = (tick) => {
        const ticks = Math.min(tick, 45);
        return [Math.fround(way[0] * STEP * ticks), Math.fround(way[1] * STEP * ticks)];
      };
      const result = run({ frames: 90 + 600, cursor: (n, drawn) => [drawn[0] + offset[0], drawn[1] + offset[1]], phase, lag, walk });
      runs += 1;
      const ok = result.equal && result.breaches.length === 0;
      if (!ok) bad += 1;
      if (!result.equal) apartAtRest += 1;
      lines.push(`  phase ${phase} lag ${lag}: ${result.equal ? "equal to the bit" : "APART"} at rest, last settle ${result.settle.toFixed(1)} deg` + (result.breaches.length === 0 ? "" : `; BREACH: ${result.breaches.slice(0, 2).join(" | ")}`));
    }
  }
  console.log(`${name}\n${lines.join("\n")}`);
}
console.log(`${HANDS}: ${runs} runs, ${bad} not as the property asks, ${apartAtRest} apart at rest; a take came ${Math.min(...settles)} to ${Math.max(...settles)} frames after the last turn`);
