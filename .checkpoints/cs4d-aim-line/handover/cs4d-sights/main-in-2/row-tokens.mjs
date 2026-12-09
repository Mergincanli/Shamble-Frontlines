// The second take-in of main (ddf117cf): four long lines were changed on both sides, and git cannot merge inside a
// line: REPO_MAP's rows for `crates/`, `packages/client/scripts/build-checks.mjs` and
// `packages/e2e/tests/node/sources.spec.ts`, and STATUS's first line under "Waiting on Mustafa" ("- 4d, the sights:").
// This writes each line's three versions (the base ba4be1f0, ours, main) one word per line into scratch files, for
// `git merge-file` to merge by words. Reads through `git show` only. Writes exactly the twelve files named below.
// Run from the worktree's root, with our side's ref: node .gate/notes/cs4d-sights/main-in-2/row-tokens.mjs <ours ref>
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const ours = process.argv[2];
if (ours === undefined) throw new Error("name our side's ref");
const REFS = { base: "ba4be1f005baf3f63650b159210f070f70104065", ours, main: "origin/main" };
const line = (ref, path, key) => {
  const lines = execFileSync("git", ["show", `${ref}:${path}`], { encoding: "utf8", maxBuffer: 1 << 28 })
    .split("\n")
    .filter((l) => l.startsWith(key));
  if (lines.length !== 1) throw new Error(`${ref} ${path}: ${lines.length} lines start with ${key}`);
  return lines[0];
};
const words = (text) => `${text.split(" ").join("\n")}\n`;
const three = (path, key) => [words(line(REFS.base, path, key)), words(line(REFS.ours, path, key)), words(line(REFS.main, path, key))];

const crates = three("docs/REPO_MAP.md", "| `crates/` |");
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/crates-base.txt", crates[0]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/crates-ours.txt", crates[1]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/crates-main.txt", crates[2]);
const checks = three("docs/REPO_MAP.md", "| `packages/client/scripts/build-checks.mjs` |");
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/checks-base.txt", checks[0]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/checks-ours.txt", checks[1]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/checks-main.txt", checks[2]);
const sources = three("docs/REPO_MAP.md", "| `packages/e2e/tests/node/sources.spec.ts` |");
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/sources-base.txt", sources[0]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/sources-ours.txt", sources[1]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/sources-main.txt", sources[2]);
const waiting = three("docs/STATUS.md", "- 4d, the sights: merged as #87 (2026-12-04).");
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/waiting-base.txt", waiting[0]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/waiting-ours.txt", waiting[1]);
writeFileSync("/tmp/claude-0/s/816022815228/scratchpad/main-in-2/waiting-main.txt", waiting[2]);
console.log("twelve files written");
