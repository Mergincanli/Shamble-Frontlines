// The old game's damage by part and distance, from its own code, for the simulation's proof (PM-0005-22), from the
// repository's root:
//
//   node packages/client/scripts/legacy-damage.mjs [--check]
//
// It cuts the old game's own shot out of its source text (`T`, `WEAPONS`, `falloffMult`, `castShot`, `damageEnemy`),
// runs it in a context of its own, and writes what each shot takes to crates/devtools/vectors/legacy-damage.txt. The
// file's head says what stands in for the rest of the old game. `--check` writes nothing and fails when the committed
// file is not byte for byte what this script makes (legacy-damage.test.mjs runs it). The script takes no path from
// outside: its inputs and its output are the constants below.

import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";
import { readPlain, writePlain } from "./legacy-extract.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const DAMAGE = path.join(root, "crates/devtools/vectors/legacy-damage.txt");
/** The last commit that changed the two files, and their sha256 there: a changed file stops the script until these name it. */
const COMMIT = "b9aad01954be666340a7ec5c6e9fc9353b11abf1";
const CORE = ["legacy/shamble-core.js", "8eec678c19123cb80fce4c0a4074b79b0e7dd62e342692b0ce423c2d57795ae9"];
const GAME = ["legacy/shamble-game.js", "6b84dd76e8e1afd17d9b7a0baf5a7bdd29fd779b31928391036e1205af6156b5"];
/** Our gun's name and its place in the old list. */
const GUNS = [["smg", 2], ["rifle", 0]];
/** PM-0005-22's five distances, and two more on the way down of the SMG's falloff. */
const METRES = [10, 15, 20, 25, 30, 35, 50];
const PARTS = ["head", "body", "legs"];

/** The text from `from`, which stands there once, to the end of the first `to` after it. */
export function cut(text, from, to) {
  const at = text.indexOf(from);
  if (at < 0 || text.includes(from, at + 1)) throw new Error(`the old source does not have this once: ${from.trim()}`);
  const end = text.indexOf(to, at + from.length);
  if (end < 0) throw new Error(`the old source does not end this: ${from.trim()}`);
  return text.slice(at, end + to.length);
}

/** A vector of the old game's, as far as its shot uses one. */
const vector = () => ({
  x: 0, y: 0, z: 0,
  set(x, y, z) { return Object.assign(this, { x, y, z }); },
  copy(other) { return this.set(other.x, other.y, other.z); },
  distanceTo(other) { return Math.hypot(other.x - this.x, other.y - this.y, other.z - this.z); },
});

/** The file's whole text, from the two old files' texts. */
export function damageFile(core, game) {
  const source = [cut(core, "\nconst T = {", "\n};"), cut(core, "\nconst WEAPONS = [", "\n];"), cut(game, "\nfunction falloffMult(", "}\n"), cut(game, "\nfunction castShot(", "\n}"), cut(game, "\nfunction damageEnemy(", "\n}")];
  // What the shot meets (`met`, set below) and what it takes (`taken`).
  const met = { kind: "enemy", id: 1, part: "body", px: 0, py: 0, pz: 0, nx: 0, ny: 1, nz: 0 };
  const taken = [];
  const nothing = () => {};
  const context = createContext({
    SIM: {}, SIM_PLAYER: 0, PLAYER_TEAM: 0, ps: null, player: { position: vector() }, SOLDIERS: [null, { id: 1, alive: true }], origin: vector(), _dmgPt: vector(), _hpV: vector(), _hnV: vector(),
    syncSimWorld: nothing, teamFilter: nothing, addTracer: nothing, addImpact: nothing, resolveShot: () => met, applyDamage: (_shooter, _victim, amount) => taken.push(amount),
  });
  runInContext(source.join("\n"), context);
  const lines = [];
  for (const [name, place] of GUNS) {
    const gun = runInContext(`WEAPONS[${place}]`, context);
    // A gun with no falloff keeps its damage to its range, which is how our table says it.
    const [start, end, least] = gun.falloffStart ? [gun.falloffStart, gun.falloffEnd, gun.falloffMin] : [gun.range, gun.range, 1];
    lines.push(["gun", name, gun.damage, start, end, least].join("\t"));
  }
  const times = runInContext("[T.headMult, T.bodyMult, T.legMult]", context);
  PARTS.forEach((part, at) => lines.push(["part", part, times[at]].join("\t")));
  for (const [name, place] of GUNS) {
    for (const metres of METRES) {
      for (const part of PARTS) {
        Object.assign(met, { px: metres, part });
        taken.length = 0;
        runInContext(`castShot(origin, { x: 1, y: 0, z: 0 }, WEAPONS[${place}], null)`, context);
        if (taken.length !== 1 || !(taken[0] > 0)) throw new Error(`the old ${name} took ${taken.join(", ") || "nothing"} at ${metres} m`);
        lines.push(["shot", name, metres, part, taken[0]].join("\t"));
      }
    }
  }
  return `# What one shot of the old game takes, by gun, distance and part: made by packages/client/scripts/legacy-damage.mjs,
# read by crates/devtools/tests/legacy_damage.rs. The old game's own code worked it out (inventory row CD8, and of CS7
# what follows once a part is met): \`castShot\`, \`falloffMult\`, \`damageEnemy\`, \`T\` and \`WEAPONS\`, as they stand at commit
# ${COMMIT}:
#   ${CORE.join("  sha256 ")}
#   ${GAME.join("  sha256 ")}
# Standing in for the rest: \`resolveShot\` (gives the part and the point asked for), \`applyDamage\` (keeps the points it is
# handed) and the calls that draw or ask for a team. So the old shapes, walls and floor are not in it (CS7 stays open).
# The tolerance is half a hundredth of a point, our count's own step: on these rows the 1e-6 of PM-0005-22 answers the same.
#   gun    our name, its damage, where its falloff starts and ends in metres, its least share
#   part   its name, how many times the damage it takes
#   shot   the gun, the distance in metres, the part, the points it takes
${lines.join("\n")}
`;
}

/** `--check` or the write; returns the line to print. Throws when the check fails or an old file is not the one named. */
export function run(check, file = DAMAGE) {
  const [core, game] = [CORE, GAME].map(([name, sum]) => {
    const bytes = readPlain(path.join(root, name));
    if (createHash("sha256").update(bytes).digest("hex") !== sum) throw new Error(`${name} is not the file of commit ${COMMIT}: name its commit and its sha256 in this script`);
    return bytes.toString("utf8");
  });
  const made = damageFile(core, game);
  const name = path.relative(root, file);
  if (!check) writePlain(file, made);
  else if (readPlain(file).toString("utf8") !== made) throw new Error(`${name} is not what this script makes: run it without --check`);
  return `${name} (${made.match(/^shot\t/gm).length} shots) ${check ? "is what this script makes" : "written"}`;
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  try {
    if (args.length > 1 || (args.length === 1 && args[0] !== "--check")) throw new Error(`unknown option: ${args.join(" ")}`);
    console.log(run(args[0] === "--check"));
  } catch (error) {
    console.error(`legacy-damage: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}
