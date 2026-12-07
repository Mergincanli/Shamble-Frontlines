// Writes two of Mustafa's words into docs/DECISIONS.md with the aim line's step g, in that file's form (one line an
// entry: the date, a code, his deciding words quoted, what it changes): his UPRIGHT-MARK line of 4 December (item 4
// of his message after the #84 answer; the advisor agent's a2 ruling set it for step g's commit, with what g builds)
// and his SLOPES-350 answer, (b), which reached the builder chat relayed and which his own sentence of 6 December
// names (slopes' plan, conditions 7 and 9: the entry quotes only his own saved words, and a relayed answer is marked
// relayed and never quoted as his). No word of his is typed here: every quote is a line of a saved message (each
// copied by script from its chat's transcript, with its bytes and sha256 in its header), named by the file and its
// line number, whole, or one sentence of it by its number in the line. The saved messages stand outside git, in WORDS
// below. This script calls no git. The words outside the quotes are the builder chat's. Pattern: ../a2/decisions-aim.mjs.
// From the worktree's root:
//   node .gate/notes/cs4d-sights/step-g/decisions-g.mjs show
//   node .gate/notes/cs4d-sights/step-g/decisions-g.mjs write
//   node .gate/notes/cs4d-sights/step-g/decisions-g.mjs check
// `write` refuses an entry the file already holds (by its date and code), puts the entry of 6 December above the
// file's first entry (the file is newest first) and UPRIGHT-MARK's right under EASED-FOLLOWS's (item 3 of the same
// message), and proves that no line the file held was changed or lost.
// `check` reads the file back: each entry stands once, byte for byte, each quote a piece of the saved message it
// names, that message the bytes and the sha256 its own header gives, and no entry above a newer one.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const WORDS = '/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/his-words/';
const DECISIONS = '/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md';
const AFTER84 = 'mustafa-2026-12-04-after-the-84-answer.md';
const SEAT = 'mustafa-2026-12-06-for-builder-v8.md';

// A quote: [file, line of the file (1-based), cut]. `cut` null takes the line whole. { sentence: n } takes the n-th
// sentence of the line (1-based), the line split where a full stop is followed by one space and a capital letter;
// the pieces put together again must be the line, byte for byte.
const ENTRIES = [
  {
    date: '2026-12-06',
    code: 'SLOPES-350',
    note: ' (his answer to the question his SLOPES-350 of 2 December kept for the slopes step; it reached the builder chat relayed by his Advisor on 5 December, with no words of his to quote; the sentence quoted here is his own, from item 7 of his message of 6 December to lane 1\'s builder chat)',
    quotes: [[SEAT, 20, { sentence: 5 }]],
    changes:
      'Option (b), in the builder chat\'s words and not his, as the question was put to him through his Advisor (his BOARD-LOOP): slopes, 4d\'s third pull request, read about 3,075 to 3,220 counted lines with all three carried items (under his stop line of 3,300 only if the generated tables count as measured; about 4,265 to 4,510 if every line is scaled), or about 2,500 to 2,840 with EASED (a), the re-measure of the yard\'s rows eased from rest, moved behind Shoot\'s first half (under his line every way). The options: (a) keep 3,300 and build all three, the stop line binding the build; (b) move EASED (a) behind Shoot\'s first half; (c) raise the line. Recommended: (b). What it changes: slopes is planned without EASED (a); EASED (a) is built behind Shoot\'s first half, beside BUILT-LAST\'s small change-set, in the form and at the size `docs/STATUS.md` names; the end of Walk\'s verifier runs without it. His stop line of 3,300 for slopes stands, and no test that exists is cut.',
  },
  {
    date: '2026-12-04',
    code: 'UPRIGHT-MARK',
    note: ' (the builder chat\'s name for its question on the upright mark\'s rule and numbers; his item 4 of 4 December)',
    quotes: [[AFTER84, 14, null]],
    changes:
      // Kept to the code's names (the advisor tool's point before the commit): the reply itself is in no file, so
      // the entry does not say its rule over again; the code and its tests do.
      'In the builder chat\'s words and not his: his Advisor\'s reply is in no file of the repository. Step g of change-set 4d\'s second pull request, the aim line, builds the upright mark from it in `packages/client/src/cast/line.ts` (`floorUnder`, `FLOOR_ABOVE_M`, `MARK_FROM_M`; that file and its tests say what is built). Its numbers are his sandbox\'s start values, named constants there, and his Brave check decides them. Defaults for his veto, on his Brave list: the mark is a plain segment of the line\'s own width, drawn opaque.',
  },
];

const sha = (text) => createHash('sha256').update(text).digest('hex');

/** A saved message: its file's lines, and its text checked against the bytes and the sha256 its header gives. */
function saved(file) {
  const all = readFileSync(WORDS + file, 'utf8');
  const cut = all.indexOf('\n---\n');
  if (cut < 0) throw new Error(`${file}: no line of three dashes ends its header`);
  const header = all.slice(0, cut);
  const text = all.slice(cut + 5).replace(/\n$/, '');
  // A message saved in part names the part's own bytes and sha256 ("Saved here: its first ... bytes (sha256 ...)").
  const m = header.match(/Saved here: its first (\d+) bytes \(sha256 ([0-9a-f]{64})\)/) ?? header.match(/\((\d+) bytes, sha256 ([0-9a-f]{64})\)/);
  if (!m) throw new Error(`${file}: its header gives no bytes and sha256`);
  if (Buffer.byteLength(text) !== Number(m[1]) || sha(text) !== m[2]) throw new Error(`${file}: its text is not the ${m[1]} bytes with sha256 ${m[2]} its header gives`);
  const firstLine = header.split('\n').length + 2; // the header's lines, the line of dashes, then the message
  return { lines: all.split('\n'), firstLine };
}

function quote([file, line, cut]) {
  const message = saved(file);
  if (line < message.firstLine) throw new Error(`${file}: line ${line} is in its header, not in his message`);
  const whole = message.lines[line - 1];
  if (whole === undefined || whole.trim() === '') throw new Error(`${file}: line ${line} is empty or missing`);
  if (cut === null) return whole;
  const sentences = whole.split(/(?<=\.) (?=[A-Z])/);
  if (sentences.join(' ') !== whole) throw new Error(`${file}: line ${line} does not come back from its sentences`);
  const one = sentences[cut.sentence - 1];
  if (one === undefined || !one.endsWith('.')) throw new Error(`${file}: line ${line} has no sentence ${cut.sentence} that ends with a full stop`);
  return one;
}

function entry({ date, code, note, quotes, changes }) {
  const words = quotes.map(quote);
  for (const word of words) if (word.includes('"')) throw new Error(`${code}: a quoted piece holds a double quote; write this entry another way`);
  if (changes.includes('"') || note.includes('"')) throw new Error(`${code}: the builder chat's words hold a double quote, which would read as his`);
  return `- **${date} · ${code}**${note} · ${words.map((word) => `"${word}"`).join(' ')} · ${changes}`;
}

const mode = process.argv[2];
const file = readFileSync(DECISIONS, 'utf8');
const made = ENTRIES.map(entry);
const isEntry = (line) => /^- \*\*\d{4}-\d{2}-\d{2} · /.test(line);
if (mode === 'show') {
  console.log(made.join('\n\n'));
} else if (mode === 'write') {
  for (const { date, code } of ENTRIES) if (file.includes(`- **${date} · ${code}**`)) throw new Error(`${date} · ${code} is already in ${DECISIONS}`);
  if (file.includes('· UPRIGHT-MARK**')) throw new Error(`UPRIGHT-MARK is already in ${DECISIONS}`);
  if (!file.endsWith('\n')) throw new Error(`${DECISIONS} does not end with a line end`);
  const before = file.split('\n');
  const lines = [...before];
  const place = (start) => {
    const found = lines.flatMap((line, index) => (line.startsWith(start) ? [index] : []));
    if (found.length !== 1) throw new Error(`${start}: ${found.length} entries in ${DECISIONS}, not one`);
    return found[0];
  };
  const [slopes, upright] = made;
  // UPRIGHT-MARK's goes right under EASED-FOLLOWS's, a one-line entry followed by ROADS-ROOM's.
  const eased = place('- **2026-12-04 · EASED-FOLLOWS**');
  if (eased + 1 !== place('- **2026-12-04 · ROADS-ROOM**')) throw new Error('ROADS-ROOM does not follow EASED-FOLLOWS: the file is not as this script read it');
  lines.splice(eased + 1, 0, upright);
  // The entry of 6 December goes above the file's first entry, which must not be newer than it.
  const first = lines.findIndex(isEntry);
  if (first < 0 || lines[first].slice(4, 14) > '2026-12-06') throw new Error('the file\'s first entry is newer than 2026-12-06: place the entry by hand');
  lines.splice(first, 0, slopes);
  if (JSON.stringify([...before, ...made].sort()) !== JSON.stringify([...lines].sort())) throw new Error('a line was changed or lost');
  writeFileSync(DECISIONS, lines.join('\n'));
  console.log(`${ENTRIES.length} entries written to ${DECISIONS}: ${ENTRIES.map(({ date, code }) => `${date} ${code}`).join(', ')}`);
} else if (mode === 'check') {
  for (const [index, item] of ENTRIES.entries()) {
    if (file.split('\n').filter((have) => have === made[index]).length !== 1) throw new Error(`${item.code}: its entry is not in ${DECISIONS} once, byte for byte`);
  }
  const dates = file.split('\n').flatMap((line) => line.match(/^- \*\*(\d{4}-\d{2}-\d{2}) · /)?.[1] ?? []);
  for (let at = 1; at < dates.length; at += 1) if (dates[at] > dates[at - 1]) throw new Error(`an entry of ${dates[at]} stands under one of ${dates[at - 1]}: the file is newest first`);
  console.log(`${ENTRIES.length} entries stand in ${DECISIONS}, each quote byte for byte a piece of its saved message: ${ENTRIES.map(({ date, code }) => `${date} ${code}`).join(', ')}`);
} else {
  throw new Error('say show, write or check');
}
