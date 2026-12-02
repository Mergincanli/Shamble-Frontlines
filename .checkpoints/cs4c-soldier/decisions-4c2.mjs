// Writes Mustafa's words that change-set 4c-2 built on, and that docs/DECISIONS.md did not hold yet, into that file in
// its new form (one line an entry: the date, a code, his deciding words quoted, what it changes), at 4c-2's close
// (the hand-over's promise 14: each answer gets its entry at the docs step of the part that builds it). No word of
// his is typed here: every quote is a line of a saved message (handover/his-words/, each copied by script from its
// chat's transcript), named by the file and its line number, whole or cut at a punctuation mark that is named here.
// From the worktree's root:
//   node .checkpoints/cs4c-soldier/decisions-4c2.mjs write
//   node .checkpoints/cs4c-soldier/decisions-4c2.mjs check
// `write` appends the entries after the file's last entry and refuses a code the file already holds. `check` reads
// the file back: every entry's quotes must stand, byte for byte, in the saved message it names, and that message
// must be the bytes and the sha256 its own header gives. The words outside the quotes are the builder chat's.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const WORDS = '.checkpoints/cs4c-soldier/handover/his-words/';
const DECISIONS = 'docs/DECISIONS.md';

// A quote: [file, line of the file (1-based), cut]. `cut` null takes the line whole; { through: mark } takes it from
// its start through the first place the mark stands (the mark is punctuation, never a word of his).
const ENTRIES = [
  {
    date: '2026-11-30',
    code: 'PANEL-WISHES',
    note: ' (two asks in his check of the early look\'s third zip, then his answer to the builder chat\'s question YELLOW)',
    quotes: [
      ['mustafa-2026-11-30-zip3-check.md', 392, { through: '?)' }],
      ['mustafa-2026-11-30-zip3-check.md', 393, null],
      ['mustafa-2026-11-30-yellow.md', 6, null],
    ],
    changes:
      'The development camera panel shows a number\'s name in yellow whenever that number\'s situation is on, also when it changes nothing just then (option (c) of YELLOW, in the builder chat\'s words and not his), and a click on a value lets him type it. Both built in change-set 4c-2 (868d4722, c52d54d3), past its stop line of 18,700 on these words of his (the advisor agent\'s ruling).',
  },
  {
    date: '2026-12-01',
    code: 'TOOLTIP',
    note: ' (an ask in his check of the early look\'s fourth zip)',
    quotes: [['mustafa-2026-12-01-zip4-check-and-seat-move.md', 241, null]],
    changes:
      'In the development camera panel each number\'s name shows that number\'s plain words once the mouse has rested on it for 5 seconds. The texts are the builder chat\'s, written from the follow camera\'s arithmetic, and his to change by a word. Built in change-set 4c-2 (ae9d5fd8), past its stop line on this word of his.',
  },
  {
    date: '2026-12-01',
    code: 'HEAD-BRANCH-4C2',
    note: '',
    quotes: [['mustafa-2026-12-01-head-branch-ci-models.md', 8, null]],
    changes:
      'Change-set 4c-2\'s pull request opens from the branch of the builder chat he calls Builder V7, which stands in for cs/4c-soldier; Builder V6\'s branch (claude/ecstatic-wozniak-5cbdzs) gets no more pushes.',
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
  const m = header.match(/\((\d+) bytes, sha256 ([0-9a-f]{64})\)/);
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
  const at = whole.indexOf(cut.through);
  if (at < 0) throw new Error(`${file}: line ${line} does not hold the mark ${cut.through}`);
  return whole.slice(0, at + cut.through.length);
}

function entry({ date, code, note, quotes, changes }) {
  const words = quotes.map(quote);
  for (const word of words) if (word.includes('"')) throw new Error(`${code}: a quoted line holds a double quote; write this entry another way`);
  return `- **${date} · ${code}**${note} · ${words.map((word) => `"${word}"`).join(' ')} · ${changes}`;
}

const mode = process.argv[2];
const file = readFileSync(DECISIONS, 'utf8');
if (mode === 'write') {
  for (const { code } of ENTRIES) if (file.includes(`· ${code}**`)) throw new Error(`${code} is already in ${DECISIONS}`);
  if (!file.endsWith('\n')) throw new Error(`${DECISIONS} does not end with a line end`);
  writeFileSync(DECISIONS, file + ENTRIES.map(entry).join('\n') + '\n');
  console.log(`${ENTRIES.length} entries written to ${DECISIONS}: ${ENTRIES.map(({ code }) => code).join(', ')}`);
} else if (mode === 'check') {
  for (const item of ENTRIES) {
    const line = entry(item);
    if (file.split('\n').filter((have) => have === line).length !== 1) throw new Error(`${item.code}: its entry is not in ${DECISIONS} once, byte for byte`);
  }
  console.log(`${ENTRIES.length} entries stand in ${DECISIONS}, each quote byte for byte a line of its saved message: ${ENTRIES.map(({ code }) => code).join(', ')}`);
} else {
  throw new Error('say write or check');
}
