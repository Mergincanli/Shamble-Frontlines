// The aim line's a1 for STATUS (outside git; builder V7; plan-delta-aim.md revision 7, section 8, point 5, with the
// advisor agent's conditions 4 and 5): l2-scan-gaps' row rewritten as merged (#95) with its closures and the wording
// Low; SEC-L2-1's remainder and SEC-L2G-1 closed in the line "From L2's one review pass", with that look's three Lows
// and how a1 meets them; the aim line's row after #95's; lane 1's line under "Next"; the sights' close's `camera.rs`
// Low in the sights' review line; the "Last updated" line; L2's merged row (#94) moved byte for byte to the top of the
// archive's five-column "In flight" table (newest first), its words unchanged ("his veto open" stays until PLAY-TAB's
// entry is on main: condition 4), so that STATUS stays at 100 lines.
// Each old text must occur exactly once; both files are written only when every step holds.
// Run from the worktree root: node .gate/notes/cs4d-sights/a1/status-a1.mjs
import { readFileSync, writeFileSync } from "node:fs";

const STATUS = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/docs/STATUS.md";
const ARCHIVE = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/docs/archive/STATUS_ARCHIVE.md";
let text = readFileSync(STATUS, "utf8");
let archive = readFileSync(ARCHIVE, "utf8");

function once(where, old, neu) {
  const source = where === "archive" ? archive : text;
  const first = source.indexOf(old);
  if (first < 0) throw new Error(`${where}: not found: ${old.slice(0, 90)}`);
  if (source.indexOf(old, first + 1) >= 0) throw new Error(`${where}: more than once: ${old.slice(0, 90)}`);
  const out = source.slice(0, first) + neu + source.slice(first + old.length);
  if (where === "archive") archive = out;
  else text = out;
}

const linesBefore = text.split("\n").length;

// 1. L2's merged row (#94): taken out of STATUS whole, kept byte for byte for the archive.
const rows94 = text.split("\n").filter((line) => line.startsWith("| #94 | L2, the game's start on a handed bundle"));
if (rows94.length !== 1) throw new Error(`#94's row: ${rows94.length} lines match`);
const ROW_94 = rows94[0];
if (!ROW_94.includes("| merged as #94: 2026-12-05, 11:45 Amsterdam") || !ROW_94.endsWith("| nothing |")) {
  throw new Error("#94's row is not the merged row with nothing waiting");
}
if (!ROW_94.includes("his veto open")) throw new Error("#94's row no longer says his veto open");
once("status", `${ROW_94}\n`, "");

// 2. l2-scan-gaps' row: the pull request's cell.
once(
  "status",
  "| (not yet opened) | l2-scan-gaps, SEC-L2-1's remainder in the game's source scan, by lane 1 (Builder V7)",
  "| #95 | l2-scan-gaps, SEC-L2-1's remainder in the game's source scan, by lane 1 (Builder V7)",
);

// 3. l2-scan-gaps' row: the wording Low (the advisor agent's Low 2 at #95's head).
once(
  "status",
  "a planted case for each form its header names: the four that passed the scan at #94's merge",
  "a planted case for each form its header names but `||=` and `&&=` (refused, planted only in the aim line's a1): the four that passed the scan at #94's merge",
);

// 4. l2-scan-gaps' row: the merge and the closures in front of its state.
once(
  "status",
  "| risk tier 1; plan revision 2 (the advisor agent approved revision 1 on nine conditions, each written in; the approval held",
  "| merged as #95: 2026-12-05, 14:14 Amsterdam, squashed (67a3669b) at head 0092e80d, the same tree, by his Advisor after its own look and merge check (BOARD-LOOP, points 4 and 5); SEC-L2-1's remainder and SEC-L2G-1 closed by the advisor agent's look at the final head 0092e80d (APPROVE, class ready; its three Lows: the line \"From L2's one review pass\") and by his Advisor's look at #95; risk tier 1; plan revision 2 (the advisor agent approved revision 1 on nine conditions, each written in; the approval held",
);

// 5. l2-scan-gaps' row: the closures are judged, and nothing waits.
once(
  "status",
  "; SEC-L2-1's and SEC-L2G-1's closures are the advisor agent's to judge at its look at the final head | CI green on the final head and the advisor agent's look at it (the two closures and the merge class are its to set); then his Advisor's merge check, or his go if the pull request is needs-mustafa |",
  " | nothing |",
);

// 6. The aim line's row, right after #95's.
const AIM_ROW =
  "| (not yet opened) | 4d's second pull request, the aim line, by lane 1 (Builder V7; his SIGHTS-CUT (a) and his queue of 2026-12-04, 19:14): his aim line from the gun's tip while he aims, cast every frame on the page by a TypeScript copy of the simulation's cast that a committed vector holds bit for bit; his figure turned by the page; `shot.rs`; the window wall and his must-fix; ADR 0004's two sentences; the close aim, 0.3 m; the upright mark (his height line) and red where the shot stops short (his aim reference of 2026-12-04); his answers behind these (CAST-COPY, AIM-THROUGH, AIM-CLOSE-WHERE, his aim reference) are entered in `docs/DECISIONS.md` in step a2 | `claude/hopeful-darwin-bjki28` (stands in for `cs/aim-line`; main 67a3669b taken in by a merge, c38f9458, no file changed) | step a1 (these lines, and #95's three Lows in the scan's spec); risk tier 1, needs his go (ADR 0004's and ADR 0001's sentences, the DECISIONS entries, a row under `content/source/`, and what a player sees, with his Brave check); the plan: `plan-4d.md` revision 11 and the aim line's delta, revision 7, outside git, approved by the advisor agent at its re-check (H1 to H3 fixed; its conditions written in); about 2,564 designed lines, about 8,461 counted at the soldier's 3.3, against his stop line of 8,400: by his Advisor's AIM-FIT (b) the stop line binds the build, so at 8,400 counted lines, or a count projected past it before the upright mark's step, the build stops and asks; 21 designed lines moved to slopes, where they join its size question (the pull share's lower end and `camera.rs`'s comments); the steps rated first wait for the Fable switch | his Advisor's word if the count reaches 8,400; at the close, CI green, the advisor agent's look, his Advisor's merge check and his go with his Brave check |";
const scanRows = text.split("\n").filter((line) => line.startsWith("| #95 | l2-scan-gaps"));
if (scanRows.length !== 1 || !scanRows[0].endsWith("| nothing |")) throw new Error("#95's merged row is not one line ending in nothing");
once("status", `${scanRows[0]}\n`, `${scanRows[0]}\n${AIM_ROW}\n`);

// 7. The line "From L2's one review pass": the closures, and the look's three Lows with how a1 meets them.
once(
  "status",
  "fixed in l2-scan-gaps (\"In flight\"), as that pull request's claim: its closure is the advisor agent's to judge at its look at the final head.",
  "fixed in l2-scan-gaps, merged as #95 (67a3669b): closed, with that pull request's own SEC-L2G-1 (Medium, security, fixed in its one fix pass), by the advisor agent's look at its final head 0092e80d (APPROVE, class ready) and by his Advisor's look at #95. That look's three Lows, met in the aim line's a1: `||=` and `&&=` were refused but not planted (now planted, each shown refused); #95's row said \"a planted case for each form its header names\" (it now names that exception); a member's key in parentheses (`window[(\"name\")]`) passes main and head alike, an observation within the scan's stated limit (now named under \"Not read\" with a key under `as`, each probed passing on main and on the head, and pinned by a control).",
);

// 8. The sights' review line: the advisor agent's `camera.rs` Low at the sights' close, after the review's Lows.
once(
  "status",
  "the doc comment of `link.refused` (`crates/client-endpoint/src/layout.rs:88`) does not name the unsent and unwritten snapshots.",
  "the doc comment of `link.refused` (`crates/client-endpoint/src/layout.rs:88`) does not name the unsent and unwritten snapshots; and the advisor agent's at the close: `crates/content/src/camera.rs:10-12` and `:46-48` name his drag alone as SIGHT-ENDS' answer (fix at that file's next change: his Advisor's read, then his drag, the same ends; out of the aim line by its fit).",
);

// 9. "Next", item 2: lane 1's line.
once(
  "status",
  "by loop rule 1, not as part of his queue, the scan's fix first (l2-scan-gaps, \"In flight\": SEC-L2-1's remainder); then 4d's aim line, slopes and the end of Walk,",
  "by loop rule 1, not as part of his queue, the scan's fix first, merged as #95 (l2-scan-gaps: SEC-L2-1's remainder); now 4d's aim line (\"In flight\"), then slopes and the end of Walk,",
);

// 10. "Last updated".
once(
  "status",
  "_Last updated: 2026-12-05 (l2-scan-gaps, its close:",
  "_Last updated: 2026-12-05 (the aim line, its start, a1: l2-scan-gaps' row rewritten as merged (#95), with SEC-L2-1's remainder and SEC-L2G-1 closed there and in the line \"From L2's one review pass\", with that look's three Lows met in the scan's spec (two plants, the \"Not read\" key forms and a control); the aim line's row after it; lane 1's line under \"Next\"; the sights' close's `camera.rs` Low in the sights' review line; L2's merged row (#94) moved by script, byte for byte, to the archive's \"In flight\", to keep 100 lines). Before it: 2026-12-05 (l2-scan-gaps, its close:",
);

// 11. The archive: #94's row at the top of the five-column table (newest first).
once(
  "archive",
  "| PR | Work | Branch | State | Waiting on |\n|---|---|---|---|---|\n| #87 | change-set 4d's first pull request",
  `| PR | Work | Branch | State | Waiting on |\n|---|---|---|---|---|\n${ROW_94}\n| #87 | change-set 4d's first pull request`,
);

const linesAfter = text.split("\n").length;
if (linesAfter !== linesBefore) throw new Error(`STATUS's lines: ${linesBefore - 1} before, ${linesAfter - 1} after`);
if (text.includes(ROW_94)) throw new Error("#94's row is still in STATUS");
if (archive.split(ROW_94).length !== 2) throw new Error("#94's row does not stand once in the archive");
writeFileSync(STATUS, text);
writeFileSync(ARCHIVE, archive);
console.log(`ok: STATUS ${linesAfter - 1} lines; #94's row moved (${ROW_94.length} characters)`);
