// Writes Mustafa's words that change-set 4d's second pull request ("the aim line") rests on into docs/DECISIONS.md,
// in that file's form (one line an entry: the date, a code, his deciding words quoted, what it changes): the delta's
// section 4, point 12 (five answers of 30 November) and section 7, point 6 (his aim reference of 4 December), with
// his answers of 4 December typed in this chat that the aim line builds on (AIM-CLOSE-WHERE, A2-REACH) and his items
// 2 and 3 of that message. No word of his is typed here: every quote is a line of a saved message (each copied by
// script from its chat's transcript, with its bytes and sha256 in its header), named by the file and its line number,
// whole or cut at Markdown's signs, which are named here. The saved messages stand outside git, in WORDS below. This
// script calls no git. The words outside the quotes are the builder chat's. Pattern: ../decisions-4d.mjs.
// Scope: the advisor agent's ruling of 5 December (option 3, `advisor-a2-scope.md` beside this file): all ten, its
// two Mediums (A2-REACH's second half; EASED-FOLLOWS's "only on his word" and the prototype's pointer) and two Lows
// met; SIZE-84 and EASED-FOLLOWS are his queued words for Slice 1's end and slopes, built nowhere in this pull request;
// his item 4 (UPRIGHT-MARK, line 14 of the same message) is entered at step g, with what g builds.
// From the worktree's root:
//   node .gate/notes/cs4d-sights/a2/decisions-aim.mjs show
//   node .gate/notes/cs4d-sights/a2/decisions-aim.mjs write
//   node .gate/notes/cs4d-sights/a2/decisions-aim.mjs check
// `write` refuses a code the file already holds, puts the entries of 4 December under BOARD-LOOP's (of 4 December,
// 19:15 Amsterdam, later than all of them) and its quoted block, before the first entry of 3 December, and those of
// 30 November right under SIGHTS-CUT's (CAST-COPY is the second answer of the same message), and proves that no line
// the file held was changed or lost.
// `check` reads the file back: every entry stands once, byte for byte, each quote a piece of the saved message it
// names, that message the bytes and the sha256 its own header gives, and no entry above a newer one.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const WORDS = '/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-sights/his-words/';
const DECISIONS = '/home/user/Shamble-Frontlines/.gate/cs4c-soldier/docs/DECISIONS.md';
const THREE = 'mustafa-2026-11-30-three-answers.md';
const ALL = 'mustafa-2026-11-30-all-as-recommended.md';
const EIGHT = 'mustafa-2026-11-30-eight-answers.md';
const AIMREF = 'mustafa-2026-12-04-aim-height-and-collision.md';
const AFTER84 = 'mustafa-2026-12-04-after-the-84-answer.md';
const REACH = 'mustafa-2026-12-04-a2-reach.md';
const NOTES = '94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier';

// A quote: [file, line of the file (1-based), cut]. `cut` null takes the line whole. { between: [mark, mark] } takes
// what stands between the first mark and the next place the second stands. A mark is Markdown's signs, never a word.
const BOLD = { between: ['- **', '**'] };
const ITALIC = { between: ['*', '*'] };

const ENTRIES = [
  {
    date: '2026-12-04',
    code: 'AIM-REFERENCE',
    note: ' (the builder chat\'s name for his message of 4 December, 17:06 UTC, which came with a screenshot of another game)',
    quotes: [[AIMREF, 6, null], [AIMREF, 7, null], [AIMREF, 8, null], [AIMREF, 9, null]],
    changes:
      'In the builder chat\'s words and not his: the crosshair must tell, reliably and on moving targets too, whether it is on a player standing higher or on the ledge of a cliff or hill; for that he wants both a height line and the aim line and crosshair turning red where the shot collides, in our own style, and calls them very important. His screenshot is kept outside git; its four labels, in the builder chat\'s words: the crosshair\'s size is the accuracy; a short line under the crosshair marks the aim\'s height; the aim line fades out past the gun\'s range; the aim line and the crosshair become red when a collision occurs (the picture shows the line in its colour up to the collision and red past it). Change-set 4d\'s second pull request, the aim line, builds the height line as its upright mark and red where the shot stops short, in stand-in colours (our own style is the look\'s, still open), each on his Brave list. Open: telling a player on higher ground from a ledge needs other soldiers\' bodies (Shoot\'s dummies, with tests); the crosshair, its size and the fade past the range are Shoot\'s; and on a moving target whether the server tests what he saw (lag compensation, Slice 3\'s) goes to him at Shoot\'s re-check.',
  },
  {
    date: '2026-12-04',
    code: 'A2-REACH',
    note: ' (the question the builder chat put to him in its own chat on 4 December, 15:52 UTC, after his walk\'s rule LEVEL-A2)',
    quotes: [[REACH, 6, null]],
    changes:
      'Option (a), in the builder chat\'s words and not his: his walk\'s rule that players below can always shoot back up (LEVEL-A2, 2 December) is a rule for the maps\' heights only, not for the shot: a shot stays a straight cast from the gun that a ledge can block, and the maps keep open lines for the low side. The aim line shows that cast (change-set 4d\'s second pull request, the aim line).',
  },
  {
    date: '2026-12-04',
    code: 'AIM-CLOSE-WHERE',
    note: ' (the builder chat\'s question of 4 December, on the advisor agent\'s ESCALATE: where the close aim is built)',
    quotes: [[AFTER84, 8, null]],
    changes:
      'Option (b), in the builder chat\'s words and not his: the keep inside 0.3 m (`aim_dead_zone_m`) is built in change-set 4d\'s second pull request, the aim line, not in slopes as section 3\'s table of 4d\'s plan had it; the facing rule, the page\'s copy, its vector and the line are built once with the keep, and his Brave check near his feet shows the final rule. The movement table goes to version 4 there and to 5 in slopes, the recordings frozen again in each. SLOPES-350 is still asked when slopes comes.',
  },
  {
    date: '2026-12-04',
    code: 'SIZE-84',
    note: ' (the builder chat\'s name; his item 2 of 4 December, after the builder chat\'s answer on #84\'s size)',
    quotes: [[AFTER84, 10, null]],
    changes:
      'Nothing of #84 (change-set 4c-2, the soldier) is cut now. Queued for Slice 1\'s end, inside that milestone\'s pull request: the tests\' comments that point at notes no longer in the tree are shortened, no check lost. The headroom mode and `crates/sim/src/movement_eased.rs` stay.',
  },
  {
    date: '2026-12-04',
    code: 'EASED-FOLLOWS',
    note: ' (the builder chat\'s name; his item 3 of 4 December)',
    quotes: [[AFTER84, 12, null]],
    changes:
      'Queued for slopes, 4d\'s third pull request, and for any later movement change that touches what `crates/sim/src/movement_eased.rs` pins: its plan names which of his two ways it takes, and eased is dropped only on his word. The prototype is in main\'s history: b78254c1 holds `.checkpoints/cs4c-soldier/rr22/proto22.rs.txt`.',
  },
  {
    date: '2026-11-30',
    code: 'CAST-COPY',
    note: '',
    quotes: [[THREE, 7, null]],
    changes:
      `Option (a), in the builder chat's words and not his: the page may run its own copy of the simulation's aim cast in TypeScript, only to draw his aim line every frame from his own mouse and to turn his own figure between ticks; a committed vector, written by the simulation, holds the copy to the simulation's answers bit for bit, and CI fails if the two differ; nothing the copy gives enters a command, the state or the wire. ADR 0004 (part 7 and part 10) and two reasons in ADR 0001's tables of rejected options (Q4 and Q7) take engine-architect's wording from its read of 4d's plan, his to change at merge. Built in change-set 4d's second pull request, the aim line. The question as it was put to him: 4d's plan, section 8 (\`git show ${NOTES}/plan-4d.md\`).`,
  },
  {
    date: '2026-11-30',
    code: 'AIM-THROUGH',
    note: ' (one of the nine questions his answer took as recommended)',
    quotes: [[ALL, 6, null]],
    changes:
      `His one answer to nine questions, each put with a recommendation (AIM-THROUGH and SIZE-4D-AGAIN of 4d's plan, and Shoot's seven). For AIM-THROUGH the recommendation was (a), in the builder chat's words and not his: when the cursor's ray lands on the floor, the line leaves level at the gun's height toward that spot, through a window and over low cover, never into the ground at his feet; when it lands on a shape (a wall's face, a roof, a step's top), the line goes to that very point; the upright mark of his sandbox's line shows where the aimed spot lies below it. The line and, in Shoot, the shot follow this one rule. Built in change-set 4d's second pull request, the aim line. The question as it was put to him: 4d's plan, section 4, its part on the window (\`git show ${NOTES}/plan-4d.md\`).`,
  },
  {
    date: '2026-11-30',
    code: 'AIM-LINE-4',
    note: ' (one of his answers to the eight questions of 4d\'s plan)',
    quotes: [[EIGHT, 18, BOLD]],
    changes:
      'Option (a), in the builder chat\'s words and not his: standing still, the aim line agrees with the shot to the centimetre for every static shape; while he moves, the line is worked out from where he is drawn and the shot leaves from where the server has him, up to 0.35 m apart while aiming in the local build. Built in change-set 4d\'s second pull request, the aim line.',
  },
  {
    date: '2026-11-30',
    code: 'WINDOW-MUST-FIX',
    note: ' (the builder chat\'s name for the must-fix under his eight answers)',
    quotes: [[EIGHT, 22, BOLD], [EIGHT, 23, ITALIC], [EIGHT, 24, ITALIC], [EIGHT, 25, ITALIC]],
    changes:
      'In the builder chat\'s words and not his: his picture with these lines (E) shows his sandbox\'s helper stopping on the wall under a window hole while, by his caption, he aims exactly at the hole\'s middle. The builder chat\'s reading, from an older build of his sandbox: the shot\'s dip toward the floor point behind the wall is the cause, and a wall of one solid box would be a second one; the game\'s walls are boxes, so a hole is in the collision by construction. Answered by AIM-THROUGH (a), above, and tested in change-set 4d\'s second pull request, the aim line, against a wall with a window hole in the test scene.',
  },
  {
    date: '2026-11-30',
    code: 'VISION-4D',
    note: ' (one of his answers to the eight questions of 4d\'s plan)',
    quotes: [[EIGHT, 13, BOLD], [EIGHT, 14, ITALIC]],
    changes:
      'Option (a), in the builder chat\'s words and not his: the sight check leaves 4d and is built when shooting first uses it. His Export of 2 December, not taken in, holds `vision.eye_height_m` 1.85 where his line names 1.65 m, so which eye height holds is asked when the sight check is built; neither 1.65 m nor 1.85 m is recorded here as settled.',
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
  const [open, close] = cut.between;
  const from = whole.indexOf(open);
  const to = from < 0 ? -1 : whole.indexOf(close, from + open.length);
  if (to < 0) throw new Error(`${file}: line ${line} does not hold the marks ${open} and ${close}`);
  return whole.slice(from + open.length, to);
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
  for (const { code } of ENTRIES) if (file.includes(`· ${code}**`)) throw new Error(`${code} is already in ${DECISIONS}`);
  if (!file.endsWith('\n')) throw new Error(`${DECISIONS} does not end with a line end`);
  const before = file.split('\n');
  const lines = [...before];
  const place = (code) => {
    const found = lines.flatMap((line, index) => (isEntry(line) && line.includes(` · ${code}**`) ? [index] : []));
    if (found.length !== 1) throw new Error(`${code}: ${found.length} entries in ${DECISIONS}, not one`);
    return found[0];
  };
  const of = (date) => ENTRIES.flatMap((item, index) => (item.date === date ? [made[index]] : []));
  if (of('2026-11-30').length + of('2026-12-04').length !== ENTRIES.length) throw new Error('an entry has a date this script does not place');
  // The entries of 30 November go right under SIGHTS-CUT's, a one-line entry followed by ROWS-6-7's.
  const sightsCut = place('SIGHTS-CUT');
  if (sightsCut + 1 !== place('ROWS-6-7')) throw new Error('ROWS-6-7 does not follow SIGHTS-CUT: the file is not as this script read it');
  lines.splice(sightsCut + 1, 0, ...of('2026-11-30'));
  // The entries of 4 December go before the first entry of an earlier day; the file's first entry, BOARD-LOOP's, is
  // of 4 December and the only one of that day.
  const first = lines.findIndex(isEntry);
  if (first !== place('BOARD-LOOP') || !lines[first].startsWith('- **2026-12-04 · BOARD-LOOP**')) throw new Error('the file\'s first entry is not BOARD-LOOP\'s of 2026-12-04');
  const older = lines.findIndex((line, index) => index > first && isEntry(line));
  if (!lines[older].startsWith('- **2026-12-03 · ')) throw new Error('the entry after BOARD-LOOP\'s is not of 2026-12-03: the file is not as this script read it');
  lines.splice(older, 0, ...of('2026-12-04'));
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
