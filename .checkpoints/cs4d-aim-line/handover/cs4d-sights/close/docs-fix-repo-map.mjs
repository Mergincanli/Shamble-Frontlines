// The fix pass's lines in docs/REPO_MAP.md (the aim line's close, step 2), by paragraph C: as little as can be.
// Reads the committed file as saved from c83d2b87 (scratch/REPO_MAP-base-c83d2b87.md), makes each replacement
// where its old text stands exactly once, and writes docs/REPO_MAP.md. Run again, it writes the same bytes.
// Usage: node .gate/notes/cs4d-sights/close/docs-fix-repo-map.mjs
import { readFileSync, writeFileSync } from "node:fs";

const base = readFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/scratch/REPO_MAP-base-c83d2b87.md", "utf8");

/** Each change: the row it is in, the old text, the new text. */
const CHANGES = [
  // Row 83, the writer: the text's size and its classes (EA-H1's fix and the two named rules, RR-AL-1 and RR-AL-2).
  [83, "(`vectors/sights-cases.txt`, 3,077 lines)", "(`vectors/sights-cases.txt`, 4,080 lines)"],
  [
    83,
    "must be narrowed before its root) and 71 shots from tables",
    "must be narrowed before its root) and 74 shots (three of them: a reach of minus zero, and a start level with a shape's top and with its side) from tables",
  ],
  [
    83,
    "1,000 seeded rays and 1,000 seeded shots on the test scene, and a last line",
    "1,000 seeded rays, 1,000 seeded shots and (on a stream of their own after every older line) 1,000 seeded facings from centres off the centimetre grid on the test scene, 3,201 cases in all, and a last line",
  ],
  // Row 101, the native test: the seeded count, and RR-AL-4 (the test pins counts per tag, not names).
  [101, "the 2,000 seeded cases included", "the 3,000 seeded cases included"],
  [
    101,
    "the six named cases with more than one reason are pinned by name",
    "the six named cases with more than one reason are pinned by their count per tag (5 and 1)",
  ],
  // Row 109, the vectors: RR-AL-3, the text's size (391,858 bytes after step h's line; 503,627 now).
  [109, "`sights-cases.txt` (391,754 bytes)", "`sights-cases.txt` (503,627 bytes)"],
  // Row 130, the boundary test, and row 173, the browsers' spec: the case count.
  [130, "read through `plain-file.ts`): 2,198 cases, no `broken:` line", "read through `plain-file.ts`): 3,201 cases, no `broken:` line"],
  [173, "also `sights.spec.ts`: the sights' 2,198 cases in the browser's own engine", "also `sights.spec.ts`: the sights' 3,201 cases in the browser's own engine"],
  // Row 161, the soldier's rows: the new reader the keep's rule reads (NC-1's fix).
  [
    161,
    "`ownId`, `ownFacing` and `turnOwn` (his row's turn in the blended poses, only while he is up)",
    "`ownId`, `ownFacing`, `turnOwn` (his row's turn in the blended poses, only while he is up) and `postUsed` (the post a block's tick ran last, read by the line's keep)",
  ],
  // Row 162, the copy's folder: the heap test's twelfth kind of frame, the keep's rule (NC-1) and the fence's door (EA-M1).
  [
    162,
    "and lets no script of the page outside the folder name the heap test's loops. |",
    "and lets no script of the page outside the folder name the heap test's loops. After a keep `line.ts` takes the server's facing once the newer block holds the page's aim and its tick ran a post made at the page's last turn or later (`postUsed`); and `fence.test.mjs` lets `app/boot.ts` alone import from the folder, and only `line.ts` and `world.ts`, and holds by its text that boot's frame posts before it updates the line and hands it `link.posts`. |",
  ],
  [
    162,
    "in eleven kinds of frame, each held steady (the mixed circle around him, short at the thin wall, short at the steep platform's side, the floor beyond the window, a point on a roof's slope, a wall's top, no aim yet, an aim inside the close aim, an aim held in the air, he is down, not aiming)",
    "in twelve kinds of frame, each held steady (the mixed circle around him, short at the thin wall, short at the steep platform's side, the floor beyond the window, a point on a roof's slope, a wall's top, no aim yet, an aim inside the close aim, at rest with the cursor by his feet and the server caught up, an aim held in the air, he is down, not aiming)",
  ],
];

const lines = base.split("\n");
for (const [row, old, now] of CHANGES) {
  const whole = base.split(old).length - 1;
  const inRow = lines[row - 1].split(old).length - 1;
  if (whole !== 1 || inRow !== 1) throw new Error(`row ${row}: the old text stands ${whole} times in the file and ${inRow} times in its row: ${old.slice(0, 60)}`);
  lines[row - 1] = lines[row - 1].replace(old, () => now);
}
const made = lines.join("\n");
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/REPO_MAP.md", made);
console.log(`docs/REPO_MAP.md: ${CHANGES.length} replacements in rows ${[...new Set(CHANGES.map(([row]) => row))].join(", ")}; ${base.length} to ${made.length} characters`);
