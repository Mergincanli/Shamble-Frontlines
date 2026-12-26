// The split toolchain workflow (ci-split, Mustafa's CI-SPLIT go of 2026-12-26): the matrix `parts` on four machines,
// and the one required check, the job `toolchain`. Its check step, its own text run with bash as GitHub runs it, must
// pass only for a matrix that ended success with every part marked done; any other result, an empty one included,
// fails. Then the text: `toolchain` needs `parts`, runs always() and has no name of its own; every part of the matrix
// has its own output, which the check reads; the Chromium shard lists name existing spec files, each at most once.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, test } from "vitest";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const TEXT = readFileSync(path.join(root, ".github/workflows/toolchain.yml"), "utf8");
const LINES = TEXT.split("\n");
const PARTS = ["units", "chromium_1", "chromium_2", "chromium_3"];

/** A step's `run: |` block, found by its name line, inside the same step, unindented. */
function runOf(name) {
  const at = LINES.indexOf(`      - name: ${name}`);
  expect(at, name).toBeGreaterThan(0);
  const run = LINES.indexOf("        run: |", at);
  expect(run).toBeGreaterThan(at);
  expect(LINES.slice(at + 1, run).some((line) => line.startsWith("      - "))).toBe(false);
  const body = [];
  for (const line of LINES.slice(run + 1)) {
    if (line.trim() !== "" && !line.startsWith("          ")) break;
    body.push(line.slice(10));
  }
  const block = `${body.join("\n").trimEnd()}\n`;
  expect(block).toContain('echo "all four parts green and done"');
  return block;
}

const tmp = mkdtempSync(path.join(tmpdir(), "toolchain-parts-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const script = path.join(tmp, "every-part.sh");
writeFileSync(script, runOf("Every part green and done"));

/** The check step as GitHub runs it (`shell: bash`: bash --noprofile --norc -eo pipefail {0}); undefined leaves a value unset. */
function judge(result, done = ["yes", "yes", "yes", "yes"]) {
  const env = { PATH: process.env.PATH ?? "/usr/bin:/bin", RESULT: result };
  PARTS.forEach((part, i) => { env[part.toUpperCase()] = done[i]; });
  for (const key of Object.keys(env)) if (env[key] === undefined) delete env[key];
  return spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", script], { env, encoding: "utf8" });
}

describe("the job toolchain is green only when every part is", () => {
  test("the matrix ended success and all four parts marked themselves done: green", () => {
    const r = judge("success");
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toContain("all four parts green and done");
  });

  test("a part failed, was cancelled or skipped, or the result is empty, unset or another word: red", () => {
    for (const result of ["failure", "cancelled", "skipped", "", undefined, "Success", "success ", "neutral"]) {
      expect(judge(result).status, String(result)).not.toBe(0);
    }
  });

  test("a part that did not mark itself done (empty, unset or another word): red, even with the matrix green", () => {
    for (let i = 0; i < PARTS.length; i++) {
      for (const value of ["", undefined, "no", "yes ", "YES"]) {
        const done = ["yes", "yes", "yes", "yes"];
        done[i] = value;
        expect(judge("success", done).status, `${PARTS[i]}: ${String(value)}`).not.toBe(0);
      }
    }
  });
});

describe("the workflow's text holds the split together", () => {
  const jobsAt = LINES.indexOf("jobs:");
  const jobs = LINES.slice(jobsAt + 1).filter((line) => /^  [A-Za-z0-9_-]+:$/.test(line)).map((line) => line.trim().slice(0, -1));

  test("two jobs, parts then toolchain; toolchain needs parts, runs always() and has no name of its own", () => {
    expect(jobsAt).toBeGreaterThan(0);
    expect(jobs).toEqual(["parts", "toolchain"]);
    const at = LINES.indexOf("  toolchain:");
    const head = LINES.slice(at + 1, LINES.indexOf("    steps:", at));
    expect(head).toContain("    needs: parts");
    expect(head).toContain("    if: always()");
    expect(head.some((line) => /^ {4}name:/.test(line))).toBe(false);
    expect(head.some((line) => /continue-on-error/.test(line))).toBe(false);
  });

  test("the check step is exactly a name, its env and its run: no if, no continue-on-error, no other shell", () => {
    const at = LINES.indexOf("      - name: Every part green and done");
    const end = LINES.findIndex((line, i) => i > at && (line.startsWith("      - ") || /^  \S/.test(line) || /^\S/.test(line)));
    const keys = LINES.slice(at + 1, end).filter((line) => /^ {8}\S/.test(line)).map((line) => line.trim().split(":")[0]);
    expect(at).toBeGreaterThan(0);
    expect(keys).toEqual(["env", "run"]);
    const env = LINES.slice(at + 1, end).filter((line) => /^ {10}[A-Z0-9_]+:/.test(line)).map((line) => line.trim());
    expect(env).toEqual([
      "RESULT: ${{ needs.parts.result }}",
      ...PARTS.map((part) => `${part.toUpperCase()}: \${{ needs.parts.outputs.${part} }}`),
    ]);
    // It is the first step of the job, so nothing before it can end the job green.
    const steps = LINES.indexOf("    steps:", LINES.indexOf("  toolchain:"));
    expect(LINES[steps + 1]).toBe("      - name: Every part green and done");
  });

  test("each browser machine's proof stands in the cut: the shares counted, checked and summed, its run read whole", () => {
    for (const line of [
      'for n in "$all" "$one" "$two" "$rest"; do case "$n" in [1-9]|[1-9][0-9]|[1-9][0-9][0-9]|[1-9][0-9][0-9][0-9]) ;; *) echo "a share is empty or not a count: \\"$n\\""; exit 1 ;; esac; done',
      '[ "$((one + two + rest))" -eq "$all" ] || { echo "the three shares do not add up to every Chromium test"; exit 1; }',
      '[ "$ran" = "$mine 0" ] || { echo "this machine ran \\"$ran\\" (run or skipped, then failed or flaky), not its share of $mine with none failed"; exit 1; }',
      'npx --no -- playwright test -c packages/e2e/playwright.config.ts --project=chromium --workers=1 --retries=0 \\',
      '$share --reporter=list,json --global-timeout=1200000',
      'npx --no -- playwright test -c packages/e2e/playwright.config.ts --project=firefox --workers=1 --retries=0 \\',
      '--reporter=list --global-timeout=300000',
    ]) {
      expect(LINES.filter((l) => l.trim() === line), line).toHaveLength(1);
    }
    expect(TEXT).toContain("    timeout-minutes: 45\n");
  });

  test("the matrix holds the four parts, each with its own output, and the check reads every one", () => {
    expect(/^ {8}part: \[([a-z0-9_, ]+)\]$/m.exec(TEXT)?.[1].split(", ")).toEqual(PARTS);
    for (const part of PARTS) {
      expect(TEXT).toContain(`      ${part}: \${{ steps.done.outputs.${part} }}`);
      expect(TEXT).toContain(`          ${part.toUpperCase()}: \${{ needs.parts.outputs.${part} }}`);
    }
    expect(TEXT).toContain(`case "$PART" in ${PARTS.join("|")}) `);
    expect(TEXT).toContain('run: echo "$PART=yes" >> "$GITHUB_OUTPUT"');
  });
});

describe("the Chromium shard lists (packages/e2e/shards/, Playwright's --test-list)", () => {
  const e2e = path.join(root, "packages/e2e");
  const entries = (name) => readFileSync(path.join(e2e, "shards", name), "utf8").split("\n")
    .map((line) => line.trim()).filter((line) => line !== "" && !line.startsWith("#"));

  test("each names spec files of the chromium project that exist, by their path from packages/e2e, and none is on both", () => {
    const one = entries("1.txt");
    const two = entries("2.txt");
    expect(one.length).toBeGreaterThan(0);
    expect(two.length).toBeGreaterThan(0);
    for (const file of [...one, ...two]) {
      expect(file).toMatch(/^tests\/(?!node\/)[a-z0-9-]+\/[a-z0-9-]+\.spec\.ts$/);
      expect(existsSync(path.join(e2e, file)), file).toBe(true);
    }
    expect(new Set([...one, ...two]).size).toBe(one.length + two.length);
  });
});
