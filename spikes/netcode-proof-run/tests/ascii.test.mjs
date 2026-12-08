// N29 (C9): r1-run.ps1 and README.md's command lines are 7-bit ASCII. Windows PowerShell 5.1 reads a file with no
// byte-order mark in the ANSI code page, and he copies the README's command lines into a console, so a typographic
// quote, a dash or an ellipsis there would change what runs. The .ps1 is checked whole; README.md's command lines are
// every line inside a fenced code block and every inline code span.
// The real files' subtests fail until spikes/netcode-proof-run/r1-run.ps1 and README.md exist.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const BASE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PS1 = join(BASE, "r1-run.ps1");
const README = join(BASE, "README.md");

/** Each byte of 128 or more, by line and column (1-based), with its byte. */
export function nonAsciiBytes(buf) {
  const out = [];
  let line = 1, col = 1;
  for (const b of buf) {
    if (b >= 0x80) out.push({ line, col, byte: b.toString(16) });
    if (b === 0x0a) { line++; col = 1; } else col++;
  }
  return out;
}
/** README.md's command lines: the lines of every fenced code block, and every inline code span outside them. */
export function commandLines(md) {
  const out = [];
  let fence = null;
  for (const [i, l] of md.split("\n").entries()) {
    const f = l.match(/^\s*(`{3,}|~{3,})/);
    if (f && !fence) { fence = f[1][0]; continue; }
    if (f && fence === f[1][0]) { fence = null; continue; }
    if (fence) out.push({ line: i + 1, text: l });
    else for (const m of l.matchAll(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g)) out.push({ line: i + 1, text: m[2] });
  }
  return out;
}
const nonAsciiLines = (lines) => lines.filter((x) => /[^\x00-\x7f]/.test(x.text));

test("the checks: a byte of 128 or more is found, and README's command lines are its fences and its code spans", () => {
  assert.deepEqual(nonAsciiBytes(Buffer.from("plain\nascii 'only'\r\n")), []);
  assert.deepEqual(nonAsciiBytes(Buffer.from("ok\nnot … ok\n")).map((x) => [x.line, x.col]), [[2, 5], [2, 6], [2, 7]]);
  assert.deepEqual(nonAsciiBytes(Buffer.from("﻿BOM")).length, 3, "a byte-order mark is not ASCII");
  const md = ["# Title — prose may hold any character", "Run `Get-FileHash .\\r1-run.ps1`, then:", "```powershell",
    "powershell -NoProfile -ExecutionPolicy Bypass -File .\\r1-run.ps1 preflight", "```", "And ``a `tick` span``."].join("\n");
  assert.deepEqual(commandLines(md).map((x) => x.text), ["Get-FileHash .\\r1-run.ps1",
    "powershell -NoProfile -ExecutionPolicy Bypass -File .\\r1-run.ps1 preflight", "a `tick` span"]);
  assert.deepEqual(nonAsciiLines(commandLines(md)), [], "the prose's dash is not a command line");
  const bad = md.replace("-NoProfile", "–NoProfile").replace("`Get-FileHash", "`Get‑FileHash");
  assert.deepEqual(nonAsciiLines(commandLines(bad)).map((x) => x.line), [2, 4]);
});

test("N29: r1-run.ps1 is 7-bit ASCII", () => {
  assert.ok(existsSync(PS1), "r1-run.ps1 does not exist yet (expected to fail until the .ps1 unit)");
  const v = nonAsciiBytes(readFileSync(PS1));
  assert.deepEqual(v, [], v.slice(0, 20).map((x) => `line ${x.line}, column ${x.col}: byte 0x${x.byte}`).join("\n"));
});

test("N29: README.md's command lines are 7-bit ASCII", () => {
  assert.ok(existsSync(README), "README.md does not exist yet (expected to fail until the README unit)");
  const v = nonAsciiLines(commandLines(readFileSync(README, "utf8")));
  assert.ok(commandLines(readFileSync(README, "utf8")).length > 0, "README.md holds command lines");
  assert.deepEqual(v, [], v.map((x) => `line ${x.line}: ${x.text}`).join("\n"));
});
