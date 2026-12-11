// The docs-only skip of the toolchain workflow (Mustafa's CI-DIET of 2026-12-07): the step `scope` of
// .github/workflows/toolchain.yml, its own text, run with bash as GitHub runs it, in local repositories built like
// actions/checkout's (a depth-1 checkout of a pull request's merge commit, with an origin to fetch from). It must
// write docs_only=true for Markdown files under docs/ and, since ci-speedup (his paste of 2026-12-10, item 1 a),
// regular Markdown cards directly in .checkpoints/ or one folder below it, and nothing else, and write nothing
// (every step runs) for anything else, a failure included. Then the list's guard: no code that CI runs names a docs
// or card folder, or a Markdown file the step would skip, but the mentions listed here.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, test } from "vitest";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const WORKFLOW = path.join(root, ".github/workflows/toolchain.yml");
const SELF = "packages/client/scripts/docs-only-skip.test.mjs";

/** The step's `run: |` block: found by its `id: scope` line, inside the same step, unindented. */
function stepScript(text) {
  const lines = text.split("\n");
  const id = lines.indexOf("        id: scope");
  const run = lines.indexOf("        run: |", id);
  expect(id).toBeGreaterThan(0);
  expect(run).toBeGreaterThan(id);
  expect(lines.slice(id, run).some((line) => line.startsWith("      - "))).toBe(false);
  const body = [];
  for (const line of lines.slice(run + 1)) {
    if (line.trim() !== "" && !line.startsWith("          ")) break;
    body.push(line.slice(10));
  }
  const block = `${body.join("\n").trimEnd()}\n`;
  // Never a pass on an empty or truncated block: the one line that writes the output must be in it.
  expect(block).toContain('echo "docs_only=true" >> "$GITHUB_OUTPUT"');
  return block;
}

const tmp = mkdtempSync(path.join(tmpdir(), "docs-only-skip-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const script = path.join(tmp, "scope.sh");
writeFileSync(script, stepScript(readFileSync(WORKFLOW, "utf8")));

const env = {
  PATH: process.env.PATH ?? "/usr/bin:/bin",
  HOME: tmp,
  LANG: "C",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: "test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
};
const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();
let made = 0;

function put(folder, files) {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    rmSync(path.join(folder, name), { force: true });
    writeFileSync(path.join(folder, name), text);
  }
}

/** Symbolic links: name -> target. A file of that name goes first. */
function link(folder, links) {
  for (const [name, target] of Object.entries(links)) {
    mkdirSync(path.dirname(path.join(folder, name)), { recursive: true });
    rmSync(path.join(folder, name), { force: true });
    symlinkSync(target, path.join(folder, name));
  }
}

/**
 * An origin holding main (the base), the change's branch and its merge commit under refs/pull/1/merge, and a
 * checkout like actions/checkout's: an empty repository, origin added, the one commit fetched at depth 1, detached.
 * `at` picks the commit checked out: the merge commit (as GitHub tests a pull request) or the change's own commit.
 */
function pullRequest({ base = { "README.md": "base\n" }, change = {}, moves = [], removes = [], at = "merge",
  baseLinks = {}, links = {}, executables = [], gitlinks = [] }) {
  const dir = path.join(tmp, `case-${++made}`);
  const origin = path.join(dir, "origin.git");
  const seed = path.join(dir, "seed");
  const work = path.join(dir, "work");
  mkdirSync(dir);
  git(dir, "init", "-q", "--bare", "-b", "main", origin);
  git(origin, "config", "uploadpack.allowReachableSHA1InWant", "true");
  git(dir, "init", "-q", "-b", "main", seed);
  put(seed, base);
  link(seed, baseLinks);
  git(seed, "add", "-A");
  git(seed, "commit", "-q", "-m", "base");
  git(seed, "switch", "-q", "-c", "change");
  for (const [from, to] of moves) {
    mkdirSync(path.dirname(path.join(seed, to)), { recursive: true });
    git(seed, "mv", from, to);
  }
  for (const name of removes) git(seed, "rm", "-q", name);
  put(seed, change);
  link(seed, links);
  for (const name of executables) chmodSync(path.join(seed, name), 0o755);
  git(seed, "add", "-A");
  // A submodule's entry (mode 160000) under a card's name, pointing at the base commit.
  for (const name of gitlinks) git(seed, "update-index", "--add", "--cacheinfo", `160000,${git(seed, "rev-parse", "main")},${name}`);
  git(seed, "commit", "-q", "--allow-empty", "-m", "change");
  git(seed, "switch", "-q", "--detach", "main");
  git(seed, "merge", "-q", "--no-ff", "--no-edit", "change");
  const merge = git(seed, "rev-parse", "HEAD");
  git(seed, "push", "-q", origin, "main:refs/heads/main", "change:refs/heads/change", `${merge}:refs/pull/1/merge`);
  const sha = at === "merge" ? merge : git(seed, "rev-parse", "change");
  git(dir, "init", "-q", work);
  git(work, "remote", "add", "origin", `file://${origin}`);
  git(work, "fetch", "-q", "--no-tags", "--depth=1", "origin", `+${sha}:refs/remotes/checked`);
  git(work, "checkout", "-q", "--detach", sha);
  return { work, origin };
}

/** The step as GitHub runs it (`shell: bash` is bash --noprofile --norc -eo pipefail {0}), with a fresh runner temp. */
function scope(work, event = "pull_request", base = "main") {
  const runner = mkdtempSync(path.join(tmp, "runner-"));
  const output = path.join(runner, "github-output");
  writeFileSync(output, "");
  const run = spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", script], {
    cwd: work,
    env: { ...env, EVENT: event, BASE: base, RUNNER_TEMP: runner, GITHUB_OUTPUT: output },
    encoding: "utf8",
  });
  return { status: run.status, stdout: run.stdout, output: readFileSync(output, "utf8") };
}

const skips = (r) => r.status === 0 && r.output === "docs_only=true\n";
const runsAll = (r) => r.output === "";

describe("the docs-only step skips only a pull request into main that changes Markdown under docs/ and nothing else", () => {
  test("Markdown under docs/, at the top and in a folder: skipped", () => {
    const r = scope(pullRequest({
      base: { "docs/STATUS.md": "a\n", "crates/x.rs": "fn x() {}\n" },
      change: { "docs/STATUS.md": "b\n", "docs/status/lane-1.md": "new\n" },
    }).work);
    expect(skips(r), r.stdout).toBe(true);
    expect(r.stdout).toContain("docs-only: 2 Markdown files under docs/");
  });

  test("a deleted Markdown file under docs/: skipped", () => {
    const r = scope(pullRequest({ base: { "docs/a.md": "a\n", "docs/b.md": "b\n" }, removes: ["docs/a.md"] }).work);
    expect(skips(r), r.stdout).toBe(true);
  });

  test("code, or docs and code together: every step runs", () => {
    for (const change of [{ "crates/sim/src/lib.rs": "x\n" }, { "docs/a.md": "x\n", "packages/client/src/a.ts": "x\n" }]) {
      const r = scope(pullRequest({ change }).work);
      expect(r.status, r.stdout).toBe(0);
      expect(runsAll(r), r.stdout).toBe(true);
      expect(r.stdout).toContain("not docs-only");
    }
  });

  test("a file moved from packages/ into docs/ keeps its old path in the list: every step runs", () => {
    const r = scope(pullRequest({ base: { "packages/client/src/x.ts": "export const x = 1;\n" },
      moves: [["packages/client/src/x.ts", "docs/x.md"]] }).work);
    expect(runsAll(r), r.stdout).toBe(true);
    expect(r.stdout).toContain("packages/client/src/x.ts");
  });

  test("docs/LOOK_V2.md (a test reads it), and a file under docs/ that is not Markdown: every step runs", () => {
    for (const change of [{ "docs/LOOK_V2.md": "x\n" }, { "docs/legacy-tuning.json": "{}\n" }, { "docs/a.MD": "x\n" }]) {
      const r = scope(pullRequest({ change }).work);
      expect(runsAll(r), JSON.stringify(change) + r.stdout).toBe(true);
    }
  });

  test("a name that carries a workflow command cannot set the output or start a command line", () => {
    const name = "crates/a\n::set-output name=docs_only::true\n";
    const r = scope(pullRequest({ change: { [name]: "x\n", "docs/a.md": "x\n" } }).work);
    expect(runsAll(r), r.stdout).toBe(true);
    expect(r.stdout.split("\n").filter((line) => line.startsWith("::"))).toEqual([]);
  });

  test("no list of changed files: every step runs (origin gone, an empty change, not a merge commit)", () => {
    const gone = pullRequest({ change: { "docs/a.md": "x\n" } });
    rmSync(gone.origin, { recursive: true, force: true });
    const r1 = scope(gone.work);
    expect(r1.status).not.toBe(0);
    expect(runsAll(r1)).toBe(true);
    const r2 = scope(pullRequest({ change: {} }).work);
    expect(runsAll(r2), r2.stdout).toBe(true);
    expect(r2.stdout).toContain("no changed file read");
    const r3 = scope(pullRequest({ change: { "docs/a.md": "x\n" }, at: "change" }).work);
    expect(runsAll(r3), r3.stdout).toBe(true);
    expect(r3.stdout).toContain("not a merge commit");
  });

  test("a push or any other event: every step runs", () => {
    const { work } = pullRequest({ change: { "docs/a.md": "x\n" } });
    for (const event of ["push", "workflow_dispatch", ""]) {
      const r = scope(work, event);
      expect(r.status).toBe(0);
      expect(runsAll(r), event + r.stdout).toBe(true);
    }
  });

  test("a pull request into another branch than main: every step runs (retargeted to main, it keeps its checks)", () => {
    const { work } = pullRequest({ change: { "docs/a.md": "x\n" } });
    for (const base of ["feature", "", "Main", "main2"]) {
      const r = scope(work, "pull_request", base);
      expect(r.status).toBe(0);
      expect(runsAll(r), base + r.stdout).toBe(true);
      expect(r.stdout).toContain("not a pull request into main");
    }
  });
});

describe("a handoff card may ride along: a regular Markdown file directly in .checkpoints/ or one folder below it", () => {
  test("a card alone, a card with docs, a card in a task folder, a deleted card: skipped", () => {
    for (const [args, n] of [
      [{ change: { ".checkpoints/ci-speedup.md": "card\n" } }, 1],
      [{ change: { ".checkpoints/ci-speedup.md": "card\n", "docs/status/kit.md": "x\n" } }, 2],
      [{ change: { ".checkpoints/cs4b-content/dependency-check.md": "x\n" } }, 1],
      [{ base: { ".checkpoints/old.md": "card\n", "docs/a.md": "a\n" }, removes: [".checkpoints/old.md"], change: { "docs/a.md": "b\n" } }, 2],
    ]) {
      const r = scope(pullRequest(args).work);
      expect(skips(r), JSON.stringify(args) + r.stdout).toBe(true);
      expect(r.stdout).toContain(`docs-only: ${n} Markdown files under docs/ and .checkpoints/`);
    }
  });

  test("deeper than one folder, another ending or case, or a card with code: every step runs", () => {
    for (const change of [
      { ".checkpoints/a/b/c.md": "x\n" },
      { ".checkpoints/x.MD": "x\n" },
      { ".checkpoints/x.txt": "x\n" },
      { ".checkpoints/task/notes.json": "{}\n" },
      { ".checkpoints/task/run.sh": "echo\n" },
      { ".checkpoints/x.md": "card\n", "crates/sim/src/lib.rs": "x\n" },
    ]) {
      const r = scope(pullRequest({ change }).work);
      expect(r.status, r.stdout).toBe(0);
      expect(runsAll(r), JSON.stringify(change) + r.stdout).toBe(true);
    }
  });

  test("a card that is not a regular file: a link, executable, a submodule, or a link turned into a file: every step runs", () => {
    for (const args of [
      { links: { ".checkpoints/x.md": "../crates/sim/src/lib.rs" } },
      { change: { ".checkpoints/x.md": "#!/bin/sh\n" }, executables: [".checkpoints/x.md"] },
      { gitlinks: [".checkpoints/x.md"] },
      { baseLinks: { ".checkpoints/x.md": "../README.md" }, change: { ".checkpoints/x.md": "card\n" } },
    ]) {
      const r = scope(pullRequest(args).work);
      expect(r.status, r.stdout).toBe(0);
      expect(runsAll(r), JSON.stringify(args) + r.stdout).toBe(true);
      expect(r.stdout).toContain("a card that is not a regular file");
    }
  });

  test("a card changed in place: skipped; a card turned into a link or made executable: every step runs", () => {
    const base = { ".checkpoints/x.md": "card\n" };
    const kept = scope(pullRequest({ base, change: { ".checkpoints/x.md": "card, next step\n" } }).work);
    expect(skips(kept), kept.stdout).toBe(true);
    for (const args of [
      { base, links: { ".checkpoints/x.md": "../README.md" } },
      { base, change: { ".checkpoints/x.md": "card\n#!/bin/sh\n" }, executables: [".checkpoints/x.md"] },
    ]) {
      const r = scope(pullRequest(args).work);
      expect(runsAll(r), JSON.stringify(args) + r.stdout).toBe(true);
      expect(r.stdout).toContain("a card that is not a regular file");
    }
  });

  test("a Markdown file or a card moved to a code path: every step runs", () => {
    for (const [from, to] of [["docs/a.md", "crates/a.rs"], [".checkpoints/x.md", "crates/x.rs"]]) {
      const r = scope(pullRequest({ base: { [from]: "same text, so git would call it a rename\n" }, moves: [[from, to]] }).work);
      expect(runsAll(r), `${from} -> ${to}: ${r.stdout}`).toBe(true);
      expect(r.stdout).toContain(to);
    }
  });

  test("a submodule that .gitmodules on main hides from a plain diff (ignore = all) still runs every step", () => {
    const r = scope(pullRequest({
      base: { ".gitmodules": "[submodule \"s\"]\n\tpath = crates/s\n\turl = ./s\n\tignore = all\n" },
      change: { ".checkpoints/x.md": "card\n" },
      gitlinks: ["crates/s"],
    }).work);
    expect(runsAll(r), r.stdout).toBe(true);
    expect(r.stdout).toContain("crates/s");
  });

  test("a code file moved into .checkpoints/ keeps its old path in the list: every step runs", () => {
    const r = scope(pullRequest({ base: { "packages/client/src/x.ts": "export const x = 1;\n" },
      moves: [["packages/client/src/x.ts", ".checkpoints/x.md"]] }).work);
    expect(runsAll(r), r.stdout).toBe(true);
    expect(r.stdout).toContain("packages/client/src/x.ts");
  });
});

describe("the list stays true: no code the toolchain job runs names a docs or card folder or a Markdown file the step skips", () => {
  // The tracked files of the folders the job builds and tests, and the one tool its tests run
  // (packages/client/src/assets/model-check-command.test.mjs runs tools/model-check.mjs).
  const SCANNED = ["crates", "packages", "content", "tools/model-check.mjs"];
  // A string literal without white space, closed by the quote that opened it (backticks count in JavaScript and
  // TypeScript only), whose text is `docs` or `.checkpoints`, begins with either and a slash, or holds either as a
  // whole path segment.
  const LITERAL = { script: /(["'`])([^"'`\s]*)\1/g, other: /(["'])([^"'\s]*)\1/g };
  const DOCS = /(?:^|\/)(?:docs|\.checkpoints)(?:\/|$)/;
  // A listed mention is not a read: a test's temporary folders named docs.
  const MENTIONS = ["packages/client/scripts/testlines.test.mjs docs"];

  test("every such literal is a listed mention, a file that is not Markdown, or a file the step runs everything for", () => {
    const files = git(root, "ls-files", "-z", "--", ...SCANNED).split("\0")
      .filter((file) => /\.(rs|[cm]?[jt]sx?|py|toml|json|ya?ml|html|sh)$/.test(file) && file !== SELF);
    expect(files.length).toBeGreaterThan(100);
    const named = [];
    for (const file of files) {
      const text = readFileSync(path.join(root, file), "utf8");
      const pattern = /\.[cm]?[jt]sx?$/.test(file) ? LITERAL.script : LITERAL.other;
      for (const m of text.matchAll(pattern)) if (DOCS.test(m[2])) named.push([file, m[2]]);
    }
    expect(named.length).toBeGreaterThan(0);
    const odd = [];
    for (const [file, name] of named) {
      if (MENTIONS.includes(`${file} ${name}`)) continue;
      const clean = name.slice(name.search(DOCS)).replace(/^\//, "");
      const leaf = clean.split("/").pop() ?? "";
      if (clean === "docs" || clean === ".checkpoints" || leaf === "" || !leaf.includes(".")) { odd.push(`${file}: ${name} (a folder)`); continue; }
      if (!/\.md$/i.test(leaf)) continue;
      const r = scope(pullRequest({ change: { [clean]: "x\n" } }).work);
      if (!runsAll(r)) odd.push(`${file}: ${name} (the step would skip a change to it)`);
    }
    expect(odd).toEqual([]);
  });
});

// hosting/preview.test.mjs holds the same, but preview.yml runs it only for changes to hosting/ or its own workflows:
// a rename in toolchain.yml alone would turn every docs-only pull request's preview check red.
describe("the names find-pr reads (hosting/preview.mjs) stand in toolchain.yml, checked on every code pull request", () => {
  function namesStand(source, workflow) {
    const value = (name) => source.match(new RegExp(`^export const ${name} = '([^'\\n]+)';$`, "m"))?.[1];
    const [job, step] = [value("TOOLCHAIN_JOB"), value("HANDOVER_STEP")];
    const lines = workflow.split("\n");
    const jobsAt = lines.indexOf("jobs:"), jobAt = lines.indexOf(`  ${job}:`), stepAt = lines.indexOf(`      - name: ${step}`);
    const starts = (line) => /^\S/.test(line) || /^  [A-Za-z0-9_-]+:/.test(line);
    // The job keeps no name of its own: the jobs API answers with that name, and find-pr looks for the key's.
    return Boolean(job && step) && jobsAt >= 0 && jobAt > jobsAt && stepAt > jobAt
      && !lines.slice(jobAt + 1, stepAt).some((line) => starts(line) || /^ {4}name:/.test(line));
  }
  const SOURCE = readFileSync(path.join(root, "hosting/preview.mjs"), "utf8");
  const TEXT = readFileSync(WORKFLOW, "utf8");
  test("they stand", () => expect(namesStand(SOURCE, TEXT)).toBe(true));
  test("planted: the step or the job renamed, a name given to the job, or a constant gone: they do not stand", () => {
    for (const [source, text] of [
      [SOURCE, TEXT.replace("      - name: Hand the tested build", "      - name: Hand over the tested build")],
      [SOURCE, TEXT.replace("\n  toolchain:\n", "\n  build:\n")],
      [SOURCE, TEXT.replace("\n  toolchain:\n", "\n  toolchain:\n    name: Toolchain\n")],
      [SOURCE.replace("export const HANDOVER_STEP", "export const HANDOVER"), TEXT],
    ]) {
      expect(source === SOURCE && text === TEXT).toBe(false);
      expect(namesStand(source, text)).toBe(false);
    }
  });
});
