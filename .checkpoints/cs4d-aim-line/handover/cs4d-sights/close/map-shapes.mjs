// Prints the test scene's shapes, one a line: id, type, min and max (and a ramp's own fields). Reads the map named
// on the command line; writes nothing.
import { readFileSync } from "node:fs";

const map = JSON.parse(readFileSync(process.argv[2], "utf8"));
for (const key of Object.keys(map)) {
  const value = map[key];
  if (!Array.isArray(value)) {
    console.log(`${key}: ${JSON.stringify(value).slice(0, 200)}`);
    continue;
  }
  console.log(`${key}: ${value.length}`);
  for (const entry of value) console.log(`  ${JSON.stringify(entry)}`);
}
