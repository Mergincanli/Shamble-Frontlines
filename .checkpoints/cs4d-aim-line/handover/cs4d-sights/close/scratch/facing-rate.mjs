// Scratch (engine-architect close review, not committed): how often three narrowings of the copy's `turn` that no
// committed case sees change the facing, on ordinary inputs (his centre anywhere on the test scene, an aim within
// 30 m of him). The copy's own facingToward is the reference; each variant takes one narrowing out.
import { pathToFileURL } from "node:url";

const tree = "/home/user/Shamble-Frontlines/.gate/cs4d-aim-line";
const cast = await import(pathToFileURL(`${tree}/packages/client/src/cast/cast.ts`).href);
const f = Math.fround;
const out = new Float32Array(2);
const centre = new Float32Array(2);

/** turn + the unit vector, as cast.ts writes it, with one step changeable. */
function variant(which, cx, cz, ax, az, zone) {
  const fx = f(ax / 100);
  const fz = which === "az/100" ? az / 100 : f(az / 100);
  const dx = which === "dx" ? fx - cx : f(fx - cx);
  const dz = f(fz - cz);
  const xx = which === "dx*dx" ? dx * dx : f(dx * dx);
  const distance = f(Math.sqrt(f(xx + f(dz * dz))));
  if (!(distance > cast.FACING_NEAR && distance >= f(zone))) return null;
  return [f(dx / distance), f(dz / distance)];
}

let seed = 12345;
const random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 2 ** 32);
const N = 200_000;
const differ = { dx: 0, "az/100": 0, "dx*dx": 0 };
let turned = 0;
let selfCheck = 0;
for (let n = 0; n < N; n += 1) {
  centre[0] = -30 + 110 * random();
  centre[1] = -22 + 44 * random();
  const ax = Math.round((centre[0] + (random() * 60 - 30)) * 100);
  const az = Math.round((centre[1] + (random() * 60 - 30)) * 100);
  if (!cast.facingToward(0.3, centre, ax, 0, az, out)) continue;
  turned += 1;
  const ref = variant("none", centre[0], centre[1], ax, az, 0.3);
  if (ref === null || ref[0] !== out[0] || ref[1] !== out[1]) selfCheck += 1;
  for (const which of Object.keys(differ)) {
    const got = variant(which, centre[0], centre[1], ax, az, 0.3);
    if (got === null || got[0] !== out[0] || got[1] !== out[1]) differ[which] += 1;
  }
}
console.log(`ordinary aims that turn him: ${turned}; the re-written reference differs from the copy in ${selfCheck}`);
for (const [which, count] of Object.entries(differ)) console.log(`  without the narrowing of ${which}: ${count} facings differ (${((100 * count) / turned).toFixed(2)} %)`);
