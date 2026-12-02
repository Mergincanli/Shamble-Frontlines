// Writes Mustafa's words that change-set 4c-2 built on, and that docs/DECISIONS.md did not hold yet, into that file in
// its new form (one line an entry: the date, a code, his deciding words quoted, what it changes), at 4c-2's close
// (the hand-over's promise 14: each answer gets its entry at the docs step of the part that builds it). No word of
// his is typed here: every quote is a line of a saved message (handover/his-words/, each copied by script from its
// chat's transcript), named by the file and its line number, whole or cut at a punctuation mark that is named here.
// From the worktree's root:
//   node .checkpoints/cs4c-soldier/decisions-4c2.mjs write
//   node .checkpoints/cs4c-soldier/decisions-4c2.mjs check
// `write` puts the entries where their dates belong (the file is newest first) and refuses a code the file already
// holds: the two of 1 December after main's entries of that day, the two of 30 November after them, and with those two
// it moves 4c-2's two earlier entries of 30 November (CAM-TURN, TURN-NOW) up from the file's end, byte for byte and in
// their order (CAM-TURN names TURN-NOW as "below"). The advisor agent's ruling at the close (advisor-close.md,
// ruling 4): all four entries, in date order. `check` reads the file back: every entry's quotes must stand, byte for
// byte, in the saved message it names, that message must be the bytes and the sha256 its own header gives, and no
// entry may stand above a newer one. The words outside the quotes are the builder chat's.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const WORDS = '.checkpoints/cs4c-soldier/handover/his-words/';
const DECISIONS = 'docs/DECISIONS.md';

// A quote: [file, line of the file (1-based), cut]. `cut` null takes the line whole; { through: mark } takes it from
// its start through the first place the mark stands; { between: [mark, mark] } takes what stands between the first
// mark and the next place the second stands (a mark is punctuation or Markdown's signs, never a word of his).
const ENTRIES = [
  {
    date: '2026-11-30',
    code: 'PANEL-WISHES',
    note: ' (the builder chat\'s name for two asks in his check of the early look\'s third zip, then his answer to the builder chat\'s question YELLOW)',
    quotes: [
      ['mustafa-2026-11-30-zip3-check.md', 392, { through: '?)' }],
      ['mustafa-2026-11-30-zip3-check.md', 393, null],
      ['mustafa-2026-11-30-yellow.md', 6, null],
    ],
    changes:
      'The development camera panel shows a number\'s name in yellow whenever that number\'s situation is on, also when it changes nothing just then (option (c) of YELLOW, in the builder chat\'s words and not his), and a click on a value lets him type it. Both built in change-set 4c-2 (868d4722, c52d54d3), past its stop line of 18,700 on these words of his (the advisor agent\'s ruling).',
  },
  {
    date: '2026-11-30',
    code: 'BUILT-LAST',
    note: ' (one of his answers to the eight questions of 4d\'s plan)',
    quotes: [['mustafa-2026-11-30-eight-answers.md', 15, { between: ['- **', '**'] }]],
    changes:
      'Option (b), in the builder chat\'s words and not his: the four things the approved Walk plan builds last (the old tuning\'s import report, the development reload, the frame-cap readings and the SIMD reading) are not built in 4d and move behind the first half of Shoot, where 4d\'s plan puts them in a small change-set of their own; until then five marks stay open in STATUS (PM-0005-14, PM-0005-10, PM-0002-31, PM-0003-42, PM-0004-25). The next line of his message asks for a flag before the development reload moves, if it is live tuning he would use during 4d (not quoted here: that line holds quote marks of its own); the advisor agent\'s ruling: it is not, since the reload needs the game\'s dev server run from the repository and he plays from zips, so it moves with the rest.',
  },
  {
    date: '2026-12-01',
    code: 'TOOLTIP',
    note: ' (the builder chat\'s name for an ask in his check of the early look\'s fourth zip)',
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
  if (cut.between !== undefined) {
    const [open, close] = cut.between;
    const from = whole.indexOf(open);
    const to = from < 0 ? -1 : whole.indexOf(close, from + open.length);
    if (to < 0) throw new Error(`${file}: line ${line} does not hold the marks ${open} and ${close}`);
    return whole.slice(from + open.length, to);
  }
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
  const before = file.split('\n');
  const lines = [...before];
  const place = (code) => {
    const found = lines.flatMap((line, index) => (line.startsWith('- **') && line.includes(` · ${code}** `) ? [index] : []));
    if (found.length !== 1) throw new Error(`${code}: ${found.length} entries in ${DECISIONS}, not one`);
    return found[0];
  };
  const made = (code) => entry(ENTRIES.find((item) => item.code === code));
  // 4c-2's two earlier entries of 30 November, as they stand: the file's last two entries, CAM-TURN then TURN-NOW.
  const moved = lines.splice(place('CAM-TURN'), 2);
  if (!moved[1].includes(' · TURN-NOW** ') || lines[lines.length - 1] !== '' || place('GO-ON') !== lines.length - 2) throw new Error('CAM-TURN and TURN-NOW are not the file\'s last two entries, in that order');
  // Main's entries of 1 December end with CHROME-TIME, and its entries of 29 November begin with SCENE-FIT.
  const cut = place('SCENE-FIT');
  if (cut !== place('CHROME-TIME') + 1) throw new Error('SCENE-FIT does not follow CHROME-TIME: the file is not as this script read it');
  lines.splice(cut, 0, made('HEAD-BRANCH-4C2'), made('TOOLTIP'), made('PANEL-WISHES'), made('BUILT-LAST'), ...moved);
  const added = ENTRIES.map(entry);
  if (JSON.stringify([...before, ...added].sort()) !== JSON.stringify([...lines].sort())) throw new Error('a line was changed or lost in the move');
  writeFileSync(DECISIONS, lines.join('\n'));
  console.log(`${ENTRIES.length} entries written to ${DECISIONS}, by date: ${ENTRIES.map(({ code }) => code).join(', ')}; CAM-TURN and TURN-NOW moved up with them, byte for byte`);
} else if (mode === 'check') {
  for (const item of ENTRIES) {
    const line = entry(item);
    if (file.split('\n').filter((have) => have === line).length !== 1) throw new Error(`${item.code}: its entry is not in ${DECISIONS} once, byte for byte`);
  }
  const dates = file.split('\n').flatMap((line) => line.match(/^- \*\*(\d{4}-\d{2}-\d{2}) · /)?.[1] ?? []);
  for (let at = 1; at < dates.length; at += 1) if (dates[at] > dates[at - 1]) throw new Error(`an entry of ${dates[at]} stands under one of ${dates[at - 1]}: the file is newest first`);
  console.log(`${ENTRIES.length} entries stand in ${DECISIONS}, each quote byte for byte a line of its saved message: ${ENTRIES.map(({ code }) => code).join(', ')}`);
} else {
  throw new Error('say write or check');
}
