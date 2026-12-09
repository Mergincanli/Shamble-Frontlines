// The fix pass's lines in docs/STATUS.md (the aim line's close, step 2), by paragraph C: as little as can be.
// Reads the committed file as saved from c83d2b87 (scratch/STATUS-base-c83d2b87.md), makes each replacement in
// row 21 where its old text stands exactly once, adds the close's open lines (each at most 160 characters) after
// the line it names, and writes docs/STATUS.md. Run again, it writes the same bytes.
// Usage: node .gate/notes/cs4d-sights/close/docs-fix-status.mjs
import { readFileSync, writeFileSync } from "node:fs";

const base = readFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/scratch/STATUS-base-c83d2b87.md", "utf8");

/** Row 21, the aim line's row: the old text, the new text. */
const ROW = 21;
const CHANGES = [
  // Who builds, and where.
  ["and from the seat move of 2026-12-06 Builder V8; his SIGHTS-CUT", "and from the seat move of 2026-12-06 Builder V8, from that of 2026-12-08 Builder V9; his SIGHTS-CUT"],
  [
    "`claude/brave-cray-s4ba3l` (stands in for `cs/aim-line`; it starts at c1e67fda,",
    "`claude/relaxed-meitner-r5qapn` (stands in for `cs/aim-line`; it starts at e2dbd17a, Builder V8's last commit on `claude/brave-cray-s4ba3l`, which starts at c1e67fda,",
  ],
  // NC-1's fix (the keep): the rule in one clause. Its story is the pull request's; NC-5 is one open line below.
  [
    "the close aim's keep with it) and draws his own figure at that turn between ticks;",
    "the close aim's keep with it) and draws his own figure at that turn between ticks (since the close's fix pass, after a keep the page takes the server's facing once the server holds the page's aim and has run a post made at the page's last turn or later);",
  ],
  // The heap test: 12 kinds, and whose bytes each set of runs read (the fix ruling's condition 7).
  ["runs the update in 11 kinds of frame", "runs the update in 12 kinds of frame (11 until the close's fix pass: the twelfth is his rest after a keep, the server caught up)"],
  [
    "in 6 of the 360 runs of the committed test (952 to 2,704 bytes a window of 20,000 calls, named `step` four times and its callee `nothing` twice), never two windows and never a kind of frame;",
    "in 6 of the 360 runs of the test as step h committed it (952 to 2,704 bytes a window of 20,000 calls, named `step` four times and its callee `nothing` twice), in those runs never two windows and never a kind of frame;",
  ],
  [
    "and in 360 runs one after another on the committed bytes (35,640 windows of the 11 kinds; no run failed; no byte outside `run` under a file of the page; the rest's medians 592 to 1,104 bytes a window);",
    "and in 360 runs one after another on step h's bytes (35,640 windows of the 11 kinds; no run failed; no byte outside `run` under a file of the page; the rest's medians 592 to 1,104 bytes a window); the close's fix pass changed four of the six files the test reads (sha256 now: `line.ts` b2acde6cea3ca2ff4a72e775716646d995c0183dd780b0ef4efba82d71b26b6d, `rows.ts` 489c1fbc76282d036dd962135bd67838d86cee5752ba3c7d06259b0f56978d01, `line-heap.loops.mjs` a27f472226abd151e3ac02da5886fd29363a2bd5449304c69b1b0eb9d8ebbc78, `line-heap.test.mjs` 23f5f2d8b93bb8fa51aa147b7ed6f8f8b4e655afa289c8609c0b0263dcb74373; `cast.ts` and `f32.ts` are step h's), and on those bytes the test ran 60 times alone on the machine: no run failed, and 6,478 of the 6,480 windows of the 12 kinds read 0; the other 2 are one kind's in one run, next to each other (528 and 696 bytes; its median 0, so it passed), and what left them is not shown (the pull request's text tells it);",
  ],
  // EA-H1: the six were a sample; the sweep's N.
  [
    "(the hold's last bit); the one-off proof above sees each of the six, and 4d's third pull request (slopes) closes them with a world whose floor is odd and with searched ties;",
    "(the hold's last bit); the six were found among 19 changes tried and are not the whole: at the close a sweep of all 78 narrowings of `cast.ts`, each taken out alone, left 38 unseen by the committed text (the engine seat's count: 53 by its script, less 15 it set aside by reading: one in a comment, 13 that change no bit and one a hand-built case holds), four of them in the turn rule at an ordinary centre, a High (EA-H1); the fix pass's 1,000 seeded facings see those four, and 34 stay unseen (49 by the script), the six among them; the one-off proof above sees each of the six, and 4d's third pull request (slopes) closes them with a world whose floor is odd and with searched ties; how often any of the 34 changes an answer is not measured, and slopes closes the others too;",
  ],
  // The case count where the row says what the spec reads today.
  ["the committed text's 2,198 cases, answered line for line by the simulation", "the committed text's cases (2,198 at step j; 3,201 since the close's fix pass), answered line for line by the simulation"],
  // The count.
  ["k is docs;", "k is docs; counted after the close's fix pass, at f3d66f43: 6,701 lines against main ddf117cf (the fix pass is 236 lines);"],
];

/** The close's open lines, added after the line that starts with `AFTER`. One line each, none over 160 characters. */
const AFTER = "- **A reading for 4d's plan, for Mustafa to see at 4d's Brave check**";
const OPEN = [
  "- **Aim line, RR-AL-5:** aimed from almost a ramp's own plane, a shot can meet that ramp before the aim with no red: about 0.3 % of sampled shots, up to 6.22 m.",
  "- **Aim line, NC-5:** while he moves, the line stands where the page draws him, up to 0.35 m from the server's place in the local build; the lag stop's.",
  "- **Aim line, Safari:** ADR 0004 part 7 says \"on every target\"; no Safari runs the sights' cases yet. It waits with the other Safari rows (NC-3).",
  "- **Aim line, EA-H1's rest:** 34 of the copy's 78 narrowings can each be taken out unseen by the committed text (49 by the script alone); slopes closes them.",
  "- **Aim line, `postUsed`:** a snapshot without his soldier keeps his row while the post moves on; once a slot can empty, the keep's rule is read again.",
  "- **Aim line, the heap test:** in 1 of 60 runs one kind held bytes in 2 of 9 windows (median 0, passed); cause not shown; 3 in one run go to the advisor agent.",
  "- **NC-6 (security, for Shoot's plan):** a made-up command can name any point as a shape aim; Shoot's server step checks it lies on a shape or on a body.",
  // The art-director's one Medium at the close, after NC-6's line so that lines 80 to 86 keep their numbers (the advisor agent's ruling, close/advisor-art-ruling.md).
  "- **Aim line, AD-M1 (Medium):** the stand-in line has no lightness contrast on light tops: its end on a roof is hard to find (the red on grey tops too); Look's.",
];

/** Line 3, "Last updated": this update first, the older ones after it as they stand. */
const DATED = [
  "_Last updated: 2026-12-07 (the aim line's steps h, j and k, by lane 1's Builder V8:",
  "_Last updated: 2026-12-08 (the aim line's close, its one fix pass, by lane 1's Builder V9: its row under \"In flight\" set right in place, and eight lines under \"Open findings and marks\"). Before it: 2026-12-07 (the aim line's steps h, j and k, by lane 1's Builder V8:",
];

const lines = base.split("\n");
if (base.split(DATED[0]).length - 1 !== 1 || !lines[2].startsWith(DATED[0])) throw new Error("line 3 does not start as it did");
lines[2] = lines[2].replace(DATED[0], () => DATED[1]);
for (const [old, now] of CHANGES) {
  const whole = base.split(old).length - 1;
  const inRow = lines[ROW - 1].split(old).length - 1;
  if (whole !== 1 || inRow !== 1) throw new Error(`the old text stands ${whole} times in the file and ${inRow} times in row ${ROW}: ${old.slice(0, 60)}`);
  lines[ROW - 1] = lines[ROW - 1].replace(old, () => now);
}
for (const line of OPEN) if (line.length > 160) throw new Error(`${line.length} characters: ${line}`);
const at = lines.findIndex((line) => line.startsWith(AFTER));
if (at < 0 || lines.filter((line) => line.startsWith(AFTER)).length !== 1) throw new Error("the line the open lines follow is not there exactly once");
lines.splice(at + 1, 0, ...OPEN);
const made = lines.join("\n");
writeFileSync("/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md", made);
console.log(`docs/STATUS.md: ${CHANGES.length} replacements in row ${ROW}, ${OPEN.length} open lines after line ${at + 1} (${OPEN.map((line) => line.length).join(", ")} characters); ${base.length} to ${made.length} characters`);
