// The two Exports, row by row (read-only; prints, writes nothing).
//   old: content/source/testlines-export.json, the saved Export the game's content is built from.
//   new: the Export Mustafa sent into lane 1's chat on 2 December 2026, as it stands inside his saved message
//        (his-words/mustafa-2026-12-02-sight-ends-screenshots-and-export.md, copied by script from the transcript).
// Asked for: the smg, shot_geometry and pushing rows. Printed after them: every other group, so that the
// reader sees what else moved between the two builds.
// Run from the worktree's root: node .gate/notes/cs4d-sights/close/export-rows.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ROOT = '/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/';
const OLD = ROOT + 'content/source/testlines-export.json';
const MSG = ROOT + '.gate/notes/cs4d-sights/his-words/mustafa-2026-12-02-sight-ends-screenshots-and-export.md';
const sha = b => createHash('sha256').update(b).digest('hex');

const oldBytes = readFileSync(OLD);
const oldX = JSON.parse(oldBytes.toString('utf8'));

// The new Export is the JSON object inside his message: from the first line that is "{" to the closing "}" that
// makes the text parse. Tried from the last "}" line backwards, so text after the object cannot be taken in.
const msg = readFileSync(MSG, 'utf8');
const start = msg.indexOf('\n{\n') + 1;
if (start < 1) throw new Error('no JSON object found in the saved message');
let newX = null, newText = '';
for (let end = msg.lastIndexOf('\n}'); end > start; end = msg.lastIndexOf('\n}', end - 1)) {
  const text = msg.slice(start, end + 2);
  try { newX = JSON.parse(text); newText = text; break; } catch { /* a shorter end is tried next */ }
}
if (!newX) throw new Error('the JSON object in the saved message does not parse');
const after = msg.slice(start + newText.length).trim();

const head = (name, x) => `${name}: build "${x.build}", build_commit ${x.build_commit}, exported_utc ${x.exported_utc}, format ${x.format} v${x.format_version}`;
console.log(head('old', oldX));
console.log(`     file content/source/testlines-export.json, ${oldBytes.length} bytes, sha256 ${sha(oldBytes)}`);
console.log(head('new', newX));
console.log(`     inside his saved message of 2 December: ${Buffer.byteLength(newText)} bytes of JSON, sha256 ${sha(Buffer.from(newText))}`);
console.log(`     text after the object in his message: ${after.length} characters${after.length ? ' (not part of the Export)' : ''}`);
if (newX.build_commit !== '72e81cf94b078dd6efe3d8eca12ff72af9a487a6') throw new Error('the new Export is not build 72e81cf');
if (oldX.build_commit !== '4c34e750f5edda22547e3bbe4074faadee5961ae') throw new Error('the saved Export is not build 4c34e750');

const show = v => JSON.stringify(v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isGroup = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// One group, row by row. Returns [equal, differ, onlyOld, onlyNew].
function rows(title, a, b, print) {
  const count = [0, 0, 0, 0];
  if (print) console.log(`\n== ${title} ==`);
  if (!isGroup(a) || !isGroup(b)) {
    if (a === undefined) { count[3]++; if (print) console.log(`  ONLY IN NEW  ${show(b)}`); }
    else if (b === undefined) { count[2]++; if (print) console.log(`  ONLY IN OLD  ${show(a)}`); }
    else if (same(a, b)) { count[0]++; if (print) console.log(`  equal        ${show(a)}`); }
    else { count[1]++; if (print) console.log(`  DIFFERS      old ${show(a)}  new ${show(b)}`); }
    return count;
  }
  const keys = [...Object.keys(a), ...Object.keys(b).filter(k => !(k in a))];
  for (const k of keys) {
    if (!(k in b)) { count[2]++; if (print) console.log(`  ONLY IN OLD  ${k} = ${show(a[k])}`); }
    else if (!(k in a)) { count[3]++; if (print) console.log(`  ONLY IN NEW  ${k} = ${show(b[k])}`); }
    else if (same(a[k], b[k])) { count[0]++; if (print) console.log(`  equal        ${k} = ${show(a[k])}`); }
    else { count[1]++; if (print) console.log(`  DIFFERS      ${k}: old ${show(a[k])}  new ${show(b[k])}`); }
  }
  return count;
}
const line = c => `${c[0]} equal, ${c[1]} differ, ${c[2]} only in old, ${c[3]} only in new`;

console.log('\n######## The three groups asked for, row by row ########');
const asked = [
  ['values.smg', oldX.values.smg, newX.values.smg],
  ['constants.shot_geometry', oldX.constants.shot_geometry, newX.constants.shot_geometry],
  ['values.pushing', oldX.values.pushing, newX.values.pushing],
];
const askedCount = [];
for (const [t, a, b] of asked) { const c = rows(t, a, b, true); askedCount.push([t, c]); console.log(`  -> ${t}: ${line(c)}`); }

console.log('\n######## Every group of both Exports: counts, and each row that is not equal ########');
const tops = [...Object.keys(oldX), ...Object.keys(newX).filter(k => !(k in oldX))];
for (const top of tops) {
  const a = oldX[top], b = newX[top];
  const nested = isGroup(a) && isGroup(b) && [...Object.values(a), ...Object.values(b)].some(isGroup);
  if (!nested) {
    const c = rows(top, a, b, false);
    console.log(`\n${top}: ${line(c)}`);
    if (c[1] + c[2] + c[3]) rows(top, a, b, true);
    continue;
  }
  const subs = [...Object.keys(a), ...Object.keys(b).filter(k => !(k in a))];
  for (const s of subs) {
    const c = rows(`${top}.${s}`, a[s], b[s], false);
    console.log(`\n${top}.${s}: ${line(c)}`);
    if (c[1] + c[2] + c[3]) rows(`${top}.${s}`, a[s], b[s], true);
  }
}

console.log('\n######## In one line each ########');
for (const [t, c] of askedCount) console.log(`${t}: ${line(c)}`);
