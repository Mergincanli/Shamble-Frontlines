// The take-in of main: REPO_MAP's row for `packages/e2e/tests/node/sources.spec.ts` was changed on both sides (ours:
// a1; main: lane 3's E1 and E2). It is one long line, so git cannot merge it. This writes the row's three versions
// (base :1:, ours :2:, main :3:) one word per line into three scratch files, for `git merge-file` to merge by words.
// Reads git's index only. Writes exactly the three files named below. Run from the worktree's root.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const KEY = "| `packages/e2e/tests/node/sources.spec.ts` |";
const row = (n) => {
  const rows = execFileSync("git", ["show", `:${n}:docs/REPO_MAP.md`], { encoding: "utf8", maxBuffer: 1 << 28 })
    .split("\n")
    .filter((l) => l.startsWith(KEY));
  if (rows.length !== 1) throw new Error(`stage ${n}: ${rows.length} rows`);
  return rows[0];
};
const words = (line) => `${line.split(" ").join("\n")}\n`;
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in/row-base.txt", words(row(1)));
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in/row-ours.txt", words(row(2)));
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in/row-main.txt", words(row(3)));
console.log("three files written");
