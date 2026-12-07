// Writes Mustafa's words that change-set 4d's first pull request ("the sights") rests on into docs/DECISIONS.md, in
// that file's form (one line an entry: the date, a code, his deciding words quoted, what it changes): his message of
// 2026-12-02 (his item 4: "by script with 4d's first docs commit") and, of his answers of 2026-11-30, those whose
// part this pull request builds (4d's plan, step 0: "each where its part is built"). No word of his is typed here:
// every quote is a line of a saved message (each copied by script from its chat's transcript, with its bytes and
// sha256 in its header), named by the file and its line number, whole or cut at punctuation that is named here.
// The saved messages stand outside git (his lean rules: no notes folder in git), in the folder WORDS below: the
// three of 30 November restored from the notes' last commit (git show 94055a82...:.checkpoints/cs4c-soldier/
// handover/his-words/<file>), the one of 2 December saved from this chat. This script calls no git.
// From the worktree's root:
//   node .gate/notes/cs4d-sights/decisions-4d.mjs write
//   node .gate/notes/cs4d-sights/decisions-4d.mjs check
// `write` refuses a code the file already holds, puts the entries of 2 December at the file's top (it is newest
// first) and those of 30 November before CAM-TURN's entry, and proves that no line the file held was changed or lost.
// `check` reads the file back: every entry stands once, byte for byte, each quote a piece of the saved message it
// names, that message the bytes and the sha256 its own header gives, and no entry above a newer one.
// The words outside the quotes are the builder chat's.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const WORDS = '.gate/notes/cs4d-sights/his-words/';
const DECISIONS = 'docs/DECISIONS.md';
const DEC2 = 'mustafa-2026-12-02-84-merged-4d-start.md';
const EIGHT = 'mustafa-2026-11-30-eight-answers.md';
const THREE = 'mustafa-2026-11-30-three-answers.md';
const NOTES = '94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier';

// A quote: [file, line of the file (1-based), cut]. `cut` null takes the line whole. { between: [mark, mark] } takes
// what stands between the first mark and the next place the second stands. { sentence: k } splits the line at every
// full stop followed by a space and takes piece k (0-based) with the full stop that ends it. A mark is punctuation or
// Markdown's signs, never a word of his.
const BOLD = { between: ['- **', '**'] };
const ITALIC = { between: ['*', '*'] };
const QUOTED = { between: ['"', '"'] };

const ENTRIES = [
  {
    date: '2026-12-02',
    code: 'BRANCH-4D',
    note: '',
    quotes: [[DEC2, 9, { sentence: 1 }], [DEC2, 9, { sentence: 2 }]],
    changes:
      'The question BRANCH-4D (the advisor agent\'s, 2026-12-02: where 4d\'s work goes while pull request #84 is open) is settled by #84\'s merge: change-set 4d is built by the builder chat he calls Builder V7 on `claude/hopeful-darwin-bjki28`, which stands in for 4d\'s own branch. Main was taken in once on this word, a fast-forward to #84\'s merge commit (f3ffcc73). 4d\'s first pull request, the sights, keeps its stop line of 7,200 counted lines (SIGHTS-CUT, below).',
  },
  {
    date: '2026-12-02',
    code: 'SLOPES-350',
    note: ' (the builder chat\'s name)',
    quotes: [[DEC2, 10, { sentence: 1 }]],
    changes:
      'Three items carried into 4d\'s third pull request, slopes and the end of Walk, at 4c-2\'s close (the ridge, PM-0004-35\'s count of unhandled results, the eased re-measure) put it about 350 counted lines over his stop line of 3,300, by the plan\'s own estimate at its ratio. The question (raise the line, or move an item behind Shoot\'s first half) goes to him when that step comes, not at 4d\'s start.',
  },
  {
    date: '2026-12-02',
    code: 'PM-0004-39',
    note: ' (ADR 0004\'s mark for the far corner)',
    quotes: [[DEC2, 12, QUOTED], [DEC2, 11, { sentence: 3 }]],
    changes:
      'How the far corner\'s test holds the mark (`crates/sim/tests/far_corner.rs`; the numbers: STATUS, its line on this mark) is his decision for the mark from now on. Until then it was the advisor agent\'s reading of 2026-11-30, shown to him in pull request #84. ADR 0004\'s row is not edited. Open in the same mark as before: PM-0004-37\'s tunnelling half (projectiles), until the weapons exist.',
  },
  {
    date: '2026-12-02',
    code: 'PM-WORDING',
    note: ' (the builder chat\'s name; ADR 0004\'s marks PM-0004-20 and PM-0004-35)',
    quotes: [[DEC2, 13, QUOTED]],
    changes:
      `He read the old and the new rows of the two marks side by side and takes the new wording. The rows stand in one file, the one pull request #84's text pointed him to (that text holds no copy of them; read again with gh on 2026-12-02): \`git show ${NOTES}/pm-wording-4c2.md\`. ADR 0004's rows are not edited until he says so (his sentence in PM-0004-39's entry, above). His yes is to the wording: what the new wording asks and no test shows yet stays open by name in STATUS (PM-0004-35's count of unhandled results, not built: 4d's slopes step; PM-0004-20's 48-soldier run and its query times; PM-0004-31's 48-soldier runs).`,
  },
  {
    date: '2026-11-30',
    code: 'SIGHTS-CUT',
    note: '',
    quotes: [[THREE, 8, null]],
    changes:
      `Option (a), in the builder chat's words and not his: change-set 4d is three pull requests, each with its own stop line in counted lines: the sights (the right mouse button aims, the aimed walk, the sights camera; 7,200), the aim line (8,400), and slopes and the end of Walk (his 3,300 stays). It replaces his stop line of 3,450 for all of 4d (SIZE-4D, in his eight answers of that day) and the two pull requests of 9,250 and 3,300 that followed it the same afternoon (SIZE-4D-AGAIN, option (c), taken with his answer to nine questions as recommended): the 3,450 fell when the plan was sized again at the soldier's measured ratio of built to designed lines (3.3), before the plan's two reads; the reads then counted more than the 9,250 held. The question as it was put to him, with the builder chat's three sizing misses: 4d's plan, section 8 (\`git show ${NOTES}/plan-4d.md\`). His word of 2026-12-02 names the 7,200 again (BRANCH-4D, above).`,
  },
  {
    date: '2026-11-30',
    code: 'ROWS-6-7',
    note: '',
    quotes: [[EIGHT, 11, BOLD], [EIGHT, 12, ITALIC]],
    changes:
      'The right mouse button alone aims down the sights, and Q does not (his MOVE-RULES row 6 of 2026-11-28 had Q beside it: `docs/archive/DECISIONS-to-2026-11-28.md`); the sights camera (row 7) follows his sandbox, with his Export\'s numbers. Built in change-set 4d\'s first pull request, the sights. For his information, from 4d\'s plan: with the right button alone, Firefox opens its own menu on Shift with a right click, whatever a page does; 4d\'s plan has the page let go of the aim there (not built yet; whether Firefox hands the page the event it waits for is not confirmed), and Brave, Chrome and Edge are not affected.',
  },
  {
    date: '2026-11-30',
    code: 'SPRINT-DELAY-4',
    note: '',
    quotes: [[EIGHT, 8, BOLD], [EIGHT, 9, ITALIC], [EIGHT, 10, ITALIC]],
    changes:
      `Option (a), in the builder chat's words and not his: after a sprint only the gun waits before it can fire, as in his sandbox; the aim and the sights camera answer at once (built in change-set 4d's first pull request, the sights). The gun's wait and his new wish, the aim line drawn darker while the gun cannot fire, come with the fire delay in Shoot's first half (its plan: \`git show ${NOTES}/plan-shoot-1.md\`). This answers SPRINT-DELAY-4, open since change-set 4a's report.`,
  },
  {
    date: '2026-11-30',
    code: 'BASE-4D',
    note: '',
    quotes: [[EIGHT, 20, BOLD]],
    changes:
      'Option (a), in the builder chat\'s words and not his: 4d starts from change-set 4c-2\'s final code, not from main as it stood without the soldier; since #84\'s merge that code is main (BRANCH-4D, above).',
  },
  {
    date: '2026-11-30',
    code: 'CONTROLLER',
    note: ' (the builder chat\'s name for a note under his eight answers)',
    quotes: [[EIGHT, 29, BOLD], [EIGHT, 30, ITALIC]],
    changes:
      'No controller work before Slice 1 is done. engine-architect\'s read of 4d\'s plan found the table cheap (about 35 lines of code and 40 of tests), so the page\'s keys and mouse buttons go through one table of named actions (move, jump, sprint, aim, turn the camera), built in change-set 4d\'s first pull request, the sights. A stick\'s analog move and turn are not buttons: they need a small path of their own when the controller comes.',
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
  // A sentence: the pieces between ". " marks, each taken with the full stop that ends it.
  let from = 0;
  for (let piece = 0; ; piece += 1) {
    const stop = whole.indexOf('. ', from);
    const end = stop < 0 ? whole.length : stop + 1;
    if (piece === cut.sentence) {
      const text = whole.slice(from, end);
      if (!text.endsWith('.')) throw new Error(`${file}: line ${line}, sentence ${cut.sentence} does not end with a full stop`);
      return text;
    }
    if (stop < 0) throw new Error(`${file}: line ${line} has no sentence ${cut.sentence}`);
    from = stop + 2;
  }
}

function entry({ date, code, note, quotes, changes }) {
  const words = quotes.map(quote);
  for (const word of words) if (word.includes('"')) throw new Error(`${code}: a quoted piece holds a double quote; write this entry another way`);
  if (changes.includes('"')) throw new Error(`${code}: the builder chat's words hold a double quote, which would read as his`);
  return `- **${date} · ${code}**${note} · ${words.map((word) => `"${word}"`).join(' ')} · ${changes}`;
}

const mode = process.argv[2];
const file = readFileSync(DECISIONS, 'utf8');
const made = ENTRIES.map(entry);
if (mode === 'show') {
  console.log(made.join('\n\n'));
} else if (mode === 'write') {
  for (const { code } of ENTRIES) if (file.includes(`· ${code}**`)) throw new Error(`${code} is already in ${DECISIONS}`);
  if (!file.endsWith('\n')) throw new Error(`${DECISIONS} does not end with a line end`);
  const before = file.split('\n');
  const lines = [...before];
  const place = (code) => {
    const found = lines.flatMap((line, index) => (line.startsWith('- **') && line.includes(` · ${code}** `) ? [index] : []));
    if (found.length !== 1) throw new Error(`${code}: ${found.length} entries in ${DECISIONS}, not one`);
    return found[0];
  };
  const of = (date) => ENTRIES.flatMap((item, index) => (item.date === date ? [made[index]] : []));
  // The entries of 30 November go before CAM-TURN's, which follows BUILT-LAST's (CAM-TURN names TURN-NOW as "below").
  const camTurn = place('CAM-TURN');
  if (camTurn !== place('BUILT-LAST') + 1) throw new Error('CAM-TURN does not follow BUILT-LAST: the file is not as this script read it');
  lines.splice(camTurn, 0, ...of('2026-11-30'));
  // The entries of 2 December go to the top: before the first entry the file holds, which is of 1 December.
  const first = lines.findIndex((line) => line.startsWith('- **'));
  if (!lines[first].startsWith('- **2026-12-01 · ')) throw new Error('the file\'s first entry is not of 2026-12-01: the file is not as this script read it');
  lines.splice(first, 0, ...of('2026-12-02'));
  if (of('2026-11-30').length + of('2026-12-02').length !== ENTRIES.length) throw new Error('an entry has a date this script does not place');
  if (JSON.stringify([...before, ...made].sort()) !== JSON.stringify([...lines].sort())) throw new Error('a line was changed or lost');
  writeFileSync(DECISIONS, lines.join('\n'));
  console.log(`${ENTRIES.length} entries written to ${DECISIONS}: ${ENTRIES.map(({ code }) => code).join(', ')}`);
} else if (mode === 'check') {
  for (const [index, item] of ENTRIES.entries()) {
    if (file.split('\n').filter((have) => have === made[index]).length !== 1) throw new Error(`${item.code}: its entry is not in ${DECISIONS} once, byte for byte`);
  }
  const dates = file.split('\n').flatMap((line) => line.match(/^- \*\*(\d{4}-\d{2}-\d{2}) · /)?.[1] ?? []);
  for (let at = 1; at < dates.length; at += 1) if (dates[at] > dates[at - 1]) throw new Error(`an entry of ${dates[at]} stands under one of ${dates[at - 1]}: the file is newest first`);
  console.log(`${ENTRIES.length} entries stand in ${DECISIONS}, each quote byte for byte a piece of its saved message: ${ENTRIES.map(({ code }) => code).join(', ')}`);
} else {
  throw new Error('say show, write or check');
}
