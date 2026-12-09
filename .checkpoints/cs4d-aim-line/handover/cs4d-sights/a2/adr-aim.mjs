// The aim line's a2 (outside git; builder V7; plan-delta-aim.md revision 7, section 5, row a): his CAST-COPY (a)
// written into the two decision drafts in engine-architect's wording from its read of 4d's plan, his to change at
// merge (engine-architect-read-4d.md:40-46; the wording as put to him: plan-4d.md:374-380). Exactly four lines change:
// ADR 0004 `:286` (part 7) and `:368` (part 10), ADR 0001 `:838` (Q4) and `:862` (Q7); not the read's optional
// `0004:431`, and no row of ADR 0004's marks. The two lines of ADR 0004 are wrapped again within their own paragraph
// (no neighbouring line moves); the two of ADR 0001 are table rows, changed in place.
// The script proves: each old line is the named line, as read; each new sentence is word for word the read's (and,
// for ADR 0004's two, the plan's as put to him), with line breaks taken as spaces; nothing else in either file moves.
// Run from the worktree root: node .gate/notes/cs4d-sights/a2/adr-aim.mjs write | check
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = '/home/user/Shamble-Frontlines/.gate/cs4c-soldier/';
const ADR4 = `${ROOT}docs/adr/0004-simulation-core.md`;
const ADR1 = `${ROOT}docs/adr/0001-multiplayer-netcode.md`;
const READ = `${ROOT}.gate/notes/cs4d-sights/engine-architect-read-4d.md`;
const PLAN = `${ROOT}.gate/notes/cs4d-sights/plan-4d.md`;

const READ_286 =
  "No value of the simulation's state, a command or the wire is computed in TypeScript. One exception, for presentation only: the page may run a copy of a simulation query (today the sights' line) when a committed vector, written by the simulation, holds it to the simulation's answers bit for bit on every target, and nothing it gives enters a command, the state or the wire.";
const READ_368 =
  "The page's presentation copy of the aim query (part 7's exception) is held to these functions by a committed vector; it is not a second query set.";
const READ_0001 =
  "sim maths in TypeScript (only as ADR 0004 part 7's presentation copy) or Wasm calls from the page (ruled out by R1-BND-REC1)";

const OLD_286 = '   and test builds assert finite state each tick. No sim value is computed in TypeScript. Fused multiply-add across';
const NEW_286 = [
  "   and test builds assert finite state each tick. No value of the simulation's state, a command or the wire is",
  '   computed in TypeScript. One exception, for presentation only: the page may run a copy of a simulation query (today',
  "   the sights' line) when a committed vector, written by the simulation, holds it to the simulation's answers bit for",
  '   bit on every target, and nothing it gives enters a command, the state or the wire. Fused multiply-add across',
];
const OLD_368 = '    Shots, sight, blasts, melee, the aim point and the grenade-arc preview call the same query functions. Projectiles';
const NEW_368 = [
  "    Shots, sight, blasts, melee, the aim point and the grenade-arc preview call the same query functions. The page's",
  "    presentation copy of the aim query (part 7's exception) is held to these functions by a committed vector; it is",
  '    not a second query set. Projectiles',
];
const OLD_838_PART = 'sim maths the boundary forbids';
const OLD_862_PART = 'sim maths in TypeScript or Wasm calls from the page, both ruled out by R1-BND-REC1';

const flat = (text) => text.replace(/\n\s*/g, ' ');
const once = (haystack, needle, label) => {
  const at = haystack.indexOf(needle);
  if (at < 0 || haystack.indexOf(needle, at + 1) >= 0) throw new Error(`${label}: does not stand once`);
};

// The wording is the read's, word for word, and for ADR 0004's two the plan's as put to him.
const read = flat(readFileSync(READ, 'utf8'));
once(read, `\`0004:286\` becomes "${READ_286}"`, 'the read, 0004:286');
once(read, `\`0004:368\` gains "${READ_368}"`, 'the read, 0004:368');
once(read, `\`0001:838\` and \`0001:862\`: "${READ_0001}"`, 'the read, 0001:838 and 0001:862');
const plan = flat(readFileSync(PLAN, 'utf8'));
once(plan, `part 7's sentence becomes "${READ_286}"`, 'the plan, part 7');
once(plan, `part 10 gains "${READ_368}"`, 'the plan, part 10');
// The new lines say exactly the old line with the sentence changed, and stay within the paragraph's width.
if (flat(NEW_286.join('\n')) !== OLD_286.replace('No sim value is computed in TypeScript.', READ_286)) throw new Error('286: the new lines are not the old line with the read\'s sentence');
if (flat(NEW_368.join('\n')) !== OLD_368.replace('call the same query functions.', `call the same query functions. ${READ_368}`)) throw new Error('368: the new lines are not the old line with the read\'s sentence added');
for (const line of [...NEW_286, ...NEW_368]) if (line.length > 121) throw new Error(`wider than the paragraph's widest line (121): ${line.slice(0, 60)}`);

const mode = process.argv[2];
const adr4 = readFileSync(ADR4, 'utf8');
const adr1 = readFileSync(ADR1, 'utf8');
if (mode === 'write') {
  const four = adr4.split('\n');
  if (four[285] !== OLD_286) throw new Error('ADR 0004:286 is not the line the read names');
  if (four[367] !== OLD_368) throw new Error('ADR 0004:368 is not the line the read names');
  once(adr4, OLD_286, 'ADR 0004, the old line 286');
  once(adr4, OLD_368, 'ADR 0004, the old line 368');
  const fourOut = [...four.slice(0, 285), ...NEW_286, ...four.slice(286, 367), ...NEW_368, ...four.slice(368)];
  const one = adr1.split('\n');
  if (!one[837].startsWith('| Buffer on the page (TypeScript) |')) throw new Error('ADR 0001:838 is not the row the read names');
  if (!one[861].startsWith('| The page casts the ray |')) throw new Error('ADR 0001:862 is not the row the read names');
  once(adr1, OLD_838_PART, 'ADR 0001, Q4\'s reason');
  once(adr1, OLD_862_PART, 'ADR 0001, Q7\'s reason');
  once(one[837], OLD_838_PART, 'ADR 0001:838');
  once(one[861], OLD_862_PART, 'ADR 0001:862');
  const oneOut = [...one];
  oneOut[837] = one[837].replace(OLD_838_PART, READ_0001);
  oneOut[861] = one[861].replace(OLD_862_PART, READ_0001);
  // Nothing else moves: ADR 0004 keeps every other line in order, ADR 0001 every line but the two rows.
  const kept4 = fourOut.filter((line) => !NEW_286.includes(line) && !NEW_368.includes(line));
  const was4 = four.filter((line, index) => index !== 285 && index !== 367);
  if (JSON.stringify(kept4) !== JSON.stringify(was4)) throw new Error('ADR 0004: a line other than 286 and 368 moved');
  if (oneOut.length !== one.length || oneOut.some((line, index) => index !== 837 && index !== 861 && line !== one[index])) throw new Error('ADR 0001: a line other than 838 and 862 moved');
  writeFileSync(ADR4, fourOut.join('\n'));
  writeFileSync(ADR1, oneOut.join('\n'));
  console.log('written: ADR 0004 lines 286 and 368 (now 286-289 and 371-373), ADR 0001 rows 838 and 862, in the read\'s wording');
} else if (mode === 'check') {
  const four = adr4.split('\n');
  if (JSON.stringify(four.slice(285, 289)) !== JSON.stringify(NEW_286)) throw new Error('ADR 0004: part 7\'s lines are not at 286-289 as written');
  if (JSON.stringify(four.slice(370, 373)) !== JSON.stringify(NEW_368)) throw new Error('ADR 0004: part 10\'s lines are not at 371-373 as written');
  once(flat(adr4), READ_286, 'ADR 0004, part 7\'s sentence');
  once(flat(adr4), READ_368, 'ADR 0004, part 10\'s sentence');
  if (adr4.includes('No sim value is computed in TypeScript.')) throw new Error('ADR 0004 still holds the old sentence');
  const one = adr1.split('\n');
  once(one[837], READ_0001, 'ADR 0001:838');
  once(one[861], READ_0001, 'ADR 0001:862');
  if (adr1.includes(OLD_838_PART) || adr1.includes(OLD_862_PART)) throw new Error('ADR 0001 still holds an old reason');
  console.log('ADR 0004 parts 7 and 10 and ADR 0001 rows 838 and 862 hold the read\'s wording, word for word');
} else {
  throw new Error('say write or check');
}
