// The aim line's a2 for STATUS (outside git; builder V7): the aim line's row brought to steps a1 and a2 (his ten
// answers in DECISIONS by script, on the advisor agent's ruling, option 3, `advisor-a2-scope.md`; ADR 0004's and
// ADR 0001's sentences in engine-architect's wording), and the "Last updated" line. The row's words "his answers
// behind these (...) are entered in `docs/DECISIONS.md` in step a2" stay (the ruling: they name four built here, and
// that is true). Each old text must occur exactly once; STATUS keeps its 100 lines; the file is written only when
// every step holds.
// Run from the worktree root: node .gate/notes/cs4d-sights/a2/status-a2.mjs
import { readFileSync, writeFileSync } from "node:fs";

const STATUS = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/docs/STATUS.md";
let text = readFileSync(STATUS, "utf8");

function once(old, neu) {
  const first = text.indexOf(old);
  if (first < 0) throw new Error(`not found: ${old.slice(0, 90)}`);
  if (text.indexOf(old, first + 1) >= 0) throw new Error(`more than once: ${old.slice(0, 90)}`);
  text = text.slice(0, first) + neu + text.slice(first + old.length);
}

const linesBefore = text.split("\n").length;

// 1. The aim line's row: its state, steps a1 and a2.
once(
  "| step a1 (these lines, and #95's three Lows in the scan's spec); risk tier 1, needs his go",
  "| steps a1 (these lines, and #95's three Lows in the scan's spec) and a2: his ten answers in `docs/DECISIONS.md` by script, each quote a line of his saved message checked by its sha256 (CAST-COPY, AIM-THROUGH, AIM-LINE-4, WINDOW-MUST-FIX and VISION-4D of 30 November; AIM-REFERENCE, AIM-CLOSE-WHERE and A2-REACH of 4 December; and his queued SIZE-84 and EASED-FOLLOWS of that day, for Slice 1's end and slopes, built nowhere here: the advisor agent's ruling, which also sets his UPRIGHT-MARK for step g's commit), and ADR 0004's parts 7 and 10 and two reasons in ADR 0001's rejected options (Q4, Q7) in engine-architect's wording from its read of 4d's plan, his to change at merge; risk tier 1, needs his go",
);

// 2. "Last updated".
once(
  "_Last updated: 2026-12-05 (the aim line, its start, a1:",
  "_Last updated: 2026-12-05 (the aim line, a2: its row under \"In flight\" brought to steps a1 and a2, his ten answers entered in `docs/DECISIONS.md` and ADR 0004's and ADR 0001's sentences in engine-architect's wording). Before it: 2026-12-05 (the aim line, its start, a1:",
);

const linesAfter = text.split("\n").length;
if (linesAfter !== linesBefore) throw new Error(`STATUS's lines: ${linesBefore - 1} before, ${linesAfter - 1} after`);
writeFileSync(STATUS, text);
console.log(`ok: STATUS ${linesAfter - 1} lines; the aim line's row and the last-updated line`);
