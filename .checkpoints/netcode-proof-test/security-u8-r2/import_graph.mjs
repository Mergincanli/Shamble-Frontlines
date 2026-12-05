// Static import graph of the browser scripts (security-u8-deps-r2.md D3). Executes no package code: it parses each
// file with acorn and resolves specifiers by Node's rules (package "exports" key order; ESM conditions node/import/
// module-sync/default, CJS node/require/module-sync/default). Usage: node import_graph.mjs <dir> <entry.mjs>...
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, relative, sep } from "node:path";
import { builtinModules } from "node:module";
import * as acorn from "/home/user/Shamble-Frontlines/tools/node_modules/acorn/dist/acorn.mjs";
import * as walk from "/home/user/Shamble-Frontlines/tools/node_modules/acorn-walk/dist/walk.mjs";

const root = resolve(process.argv[2]);
const entries = process.argv.slice(3).map((e) => join(root, e));
const builtins = new Set(builtinModules);
const ESM = ["node", "import", "module-sync", "default"];
const CJS = ["node", "require", "module-sync", "default"];

function isFile(p) { try { return statSync(p).isFile(); } catch { return false; } }
function pkgJsonFor(file) {
  let d = dirname(file);
  for (;;) { const p = join(d, "package.json"); if (isFile(p)) return { dir: d, json: JSON.parse(readFileSync(p, "utf8")) }; const u = dirname(d); if (u === d) return null; d = u; }
}
function isEsm(file) {
  if (file.endsWith(".mjs")) return true; if (file.endsWith(".cjs")) return false;
  const p = pkgJsonFor(file); return !!(p && p.json.type === "module");
}
function pickTarget(t, conds) {
  if (typeof t === "string") return t;
  if (Array.isArray(t)) { for (const x of t) { const r = pickTarget(x, conds); if (r) return r; } return null; }
  if (t && typeof t === "object") { for (const k of Object.keys(t)) if (conds.includes(k)) { const r = pickTarget(t[k], conds); if (r) return r; } }
  return null;
}
function resolveExports(exp, sub, conds) {
  if (typeof exp === "string" || Array.isArray(exp)) exp = { ".": exp };
  else if (exp && !Object.keys(exp).some((k) => k.startsWith("."))) exp = { ".": exp };
  if (exp[sub] !== undefined) return pickTarget(exp[sub], conds);
  for (const k of Object.keys(exp)) {
    const i = k.indexOf("*"); if (i < 0) continue;
    const pre = k.slice(0, i), post = k.slice(i + 1);
    if (sub.startsWith(pre) && sub.endsWith(post) && sub.length >= k.length - 1) {
      const star = sub.slice(pre.length, sub.length - post.length); const t = pickTarget(exp[k], conds);
      if (t) return t.split("*").join(star);
    }
  }
  return null;
}
function fileOrDir(p, esm) {
  if (isFile(p)) return p;
  if (!esm) { for (const e of [".js", ".json", ".node", ".cjs"]) if (isFile(p + e)) return p + e;
    if (isFile(join(p, "package.json"))) { const j = JSON.parse(readFileSync(join(p, "package.json"), "utf8")); if (j.main) { const r = fileOrDir(join(p, j.main), false); if (r) return r; } }
    if (isFile(join(p, "index.js"))) return join(p, "index.js"); }
  return null;
}
function resolveSpec(spec, from, kind) {
  if (spec.startsWith("node:") || builtins.has(spec) || builtins.has(spec.split("/")[0])) return { builtin: spec };
  const conds = kind === "require" ? CJS : ESM;
  if (spec.startsWith(".") || spec.startsWith("/")) return { file: fileOrDir(resolve(dirname(from), spec), kind !== "require") };
  const parts = spec.split("/"); const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
  const sub = "." + spec.slice(name.length);
  let d = dirname(from);
  for (;;) {
    const pd = join(d, "node_modules", name);
    if (isFile(join(pd, "package.json"))) {
      const j = JSON.parse(readFileSync(join(pd, "package.json"), "utf8"));
      if (j.exports !== undefined) { const t = resolveExports(j.exports, sub, conds); return { file: t ? join(pd, t) : null, pkg: pd }; }
      if (sub === ".") return { file: fileOrDir(join(pd, j.main || "index.js"), false) || fileOrDir(join(pd, "index.js"), false), pkg: pd };
      return { file: fileOrDir(join(pd, sub), false), pkg: pd };
    }
    const u = dirname(d); if (u === d) return { file: null, unresolved: spec }; d = u;
  }
}
function specsOf(file) {
  const src = readFileSync(file, "utf8").replace(/^#!.*/, "");
  const out = []; let ast;
  const esm = isEsm(file);
  try { ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: esm ? "module" : "script", allowReturnOutsideFunction: true, allowHashBang: true, locations: true }); }
  catch (e) { try { ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "module", locations: true }); } catch (e2) { return { err: String(e2), out }; } }
  walk.full(ast, (n) => {
    const line = n.loc ? n.loc.start.line : 0;
    if ((n.type === "ImportDeclaration" || n.type === "ExportAllDeclaration" || (n.type === "ExportNamedDeclaration" && n.source)) && n.source) out.push({ spec: n.source.value, kind: "import", line });
    else if (n.type === "ImportExpression") { if (n.source.type === "Literal") out.push({ spec: n.source.value, kind: "dynamic", line }); else out.push({ spec: null, kind: "dynamic-nonliteral", line }); }
    else if (n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "require") {
      const a = n.arguments[0]; if (a && a.type === "Literal" && typeof a.value === "string") out.push({ spec: a.value, kind: "require", line }); else out.push({ spec: null, kind: "require-nonliteral", line });
    }
  });
  return { out };
}
const seen = new Map(); const queue = [...entries]; const nonLiteral = []; const unresolved = []; const parseErr = [];
for (const e of entries) seen.set(e, { via: "entry" });
while (queue.length) {
  const f = queue.shift();
  if (!f.endsWith(".js") && !f.endsWith(".mjs") && !f.endsWith(".cjs")) continue;
  const { out, err } = specsOf(f); if (err) parseErr.push(`${relative(root, f)}: ${err}`);
  for (const s of out) {
    if (!s.spec) { nonLiteral.push(`${relative(root, f)}:${s.line} ${s.kind}`); continue; }
    const kind = s.kind === "require" ? "require" : "import";
    const r = resolveSpec(s.spec, f, kind);
    if (r.builtin) continue;
    if (!r.file) { unresolved.push(`${relative(root, f)}:${s.line} ${s.kind} ${s.spec}`); continue; }
    if (!seen.has(r.file)) { seen.set(r.file, { via: `${relative(root, f)}:${s.line} ${s.kind} "${s.spec}"` }); queue.push(r.file); }
  }
}
const files = [...seen.keys()].map((f) => relative(root, f)).sort();
const pkgs = new Set(files.filter((f) => f.startsWith("node_modules" + sep)).map((f) => { const p = f.split(sep); let i = p.lastIndexOf("node_modules"); return p.slice(0, i + (p[i + 1].startsWith("@") ? 3 : 2)).join("/"); }));
console.log(`reachable files: ${files.length}; packages: ${pkgs.size}`);
console.log("packages:", [...pkgs].sort().join(" "));
for (const want of process.env.SHOW ? process.env.SHOW.split(",") : []) {
  const hits = files.filter((f) => f.split(sep).join("/").startsWith(want + "/"));
  console.log(`== ${want}: ${hits.length} file(s)`);
  for (const h of hits) console.log(`   ${h}  <- ${seen.get(join(root, h)).via}`);
}
console.log("non-literal dynamic import/require sites:", nonLiteral.length ? "\n   " + nonLiteral.join("\n   ") : "none");
console.log("unresolved:", unresolved.length ? "\n   " + unresolved.join("\n   ") : "none");
console.log("parse errors:", parseErr.length ? "\n   " + parseErr.join("\n   ") : "none");
