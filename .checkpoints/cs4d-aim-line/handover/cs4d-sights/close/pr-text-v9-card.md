# The pull request's text in the form the card carries (at most 55 lines; the long account is `pr-text-v9.md`)

**Superseded 2026-12-09: the final text is the card at 693241ebe7943687f418066259b4b2843c835b2a (58 lines; the
advisor agent's three wordings and the numbers of CI's run on d5a1e3f7). What follows is the draft before it.**
Written 2026-12-08 about 21:55 UTC by Builder V9; the art part by `close/advisor-art-ruling.md` at 22:02. Fill-ins:
[DATE], [HEAD], [COUNT] (6,740 at 4f5fca67), [UNIT] (448), [FINAL-CI], [LAST-MERGE], [TALLY] (68 with CI's run on
4f5fca67), [STATUS-LINES] (108; 109 after main's take-in), [ADVISOR-LOOK]. Everything under the rule below goes into
the card as it stands; the card's own fields then take its other 5 lines.

---
# cs4d-aim-line: DONE ([DATE], branch `claude/relaxed-meitner-r5qapn`, head [HEAD])
- **What changed and why:** while he aims, a line runs from his gun's tip to where the shot would go (his SIGHTS-CUT (a);
  4d's second of three): level at the gun's height with an upright mark under its end, straight to a higher point, red
  past a wall that stops it; inside 0.3 m of his feet he keeps his facing. New: the shot's geometry (`crates/sim/src/shot.rs`),
  the close aim (movement table 4; one `content/source/` row), a window wall, the page's TypeScript copy of the cast. [COUNT]
  counted lines of his 8,400 (steps h and j are 540 and 436 where the plan had 50 and 80: the copy written again, its tests).
- **Plan and approval:** `plan-delta-aim.md` revision 8 and the fix pass's plan, each the advisor agent's APPROVE (the
  second with conditions 1 to 14); its rulings of 8 December; its look at [HEAD]: [ADVISOR-LOOK].
- **Evidence:** gate PASS; CI green on [HEAD] ([FINAL-CI]): [UNIT] page unit tests, Chromium 99, Firefox 8; 3,201
  committed cases the same natively, in WebAssembly, in Node and in both browsers' engines; the close-aim fix red first in
  4 tests, 85.62 degrees apart on the real page before, the same to the bit after; the heap test: [TALLY] runs read window
  by window, 0 failed, one event (run 36: one kind, 2 of 9 windows, 528 and 696 bytes, passed, cause not shown); 12 render
  pairs, the art-director's PASS; main in by three merges, both sides whole (455954f2, 08a241bc, [LAST-MERGE]).
- **Review:** rust-reviewer APPROVE, netcode-architect and engine-architect REVISE; the Highs fixed in the one pass (NC-1 =
  EA-H2, the keep; EA-H1, the vector); each finder's one look HOLDS. Open, one STATUS line each: RR-AL-5, NC-5, Safari,
  EA-H1's rest (34 of 78 narrowings unseen by the text: 49 by the script, 15 set aside by reading), `postUsed`, the heap
  mark, AD-M1, and **NC-6 (security, for Shoot's plan: a made-up command can name any point as a shape aim)**.
- **Risks and not verified:** software renderer only; no Safari run; all 11 aiming stills aim straight up the picture,
  away from the camera (none across the screen or toward it; there the page is held by numbers, not pictures); no latency
  or loss test on the keep; `postUsed`'s rule is read again once a slot can empty; the post's hand-over is held by text
  only; the line's allocation is held in Node only (ALLOC-BROWSER follows); STATUS has [STATUS-LINES] lines (cap 100).
- **No review, by his paragraph A** (at most 15 changed lines each, tests not counted): EA-M1, the fence's rule (9; a plant
  failed CI on c83d2b87 at the build's source scan, repaired in f3d66f43); RR-AL-1 and RR-AL-2, three named shots (7); ADR
  0004 parts 7 and 10 (13); RR-AL-3 and RR-AL-4 (two REPO_MAP rows); the hand-over's text test (823d16bc: a test only, found
  by the netcode look after the pass's commits; that A reaches it is the advisor agent's reading, his Advisor's word rules).
- **Lows, not carried:** engine-architect: the scan and the dev readers' names; "inlining off" rests on Node 22's Maglev
  default; loose sentences in five places; nothing holds no-allocation on the picture's path; "no DOM" is imports only; two
  notes for ADR 0004's open questions; `AimLine`'s three positional numbers; no run through the minified bundle; the spec's
  `COPY` lists repeat the fence; `cast.ts:47` closes by reading; `sights_cases.rs:818`'s comment; no kept facing without the
  close aim in the seeded block; nothing committed re-runs the sweep. netcode-architect: the page-held aim through a ray at
  nothing; a take after the match's end. art-director: the tick's second arm; the line's run off-map; its brief's cross.
## Decisions needed
- **ADR-WORDS** (at the merge): does ADR 0004's draft take the new part 7 and part 10 words, "on every target" kept? As it
  stood, part 7 was false of the page's own inputs. (a) yes, Safari an open line (built); (b) "on every target CI runs",
  which loosens it; (c) as it was. Recommendation: (a).
- His defaults for his veto, built as recommended: where the line ends; the upright mark (also under a stop at a tall
  wall); the line's length; the mark's width, drawn opaque; the line over the scene; the red, the tick and the cross as
  stand-ins; the close aim at 0.3 m; AIM-RAISED as built (the dive); the settle near his feet. The art-director leans
  against two: AIM-RAISED (b), a level line on the top he stands on (`after-raised-dive-far.png`: the dive seen end-on,
  15 CSS px for a line 2.8 m long), and the red cross tied to the aimed spot (`after-thin-wall.png`: 74 CSS px above it).
  Its other points: the mark's colour; the line over walls and his figure; light and dark (AD-M1). All Look's; none built.
## For Mustafa
1. His go for the exact head: a player sees it, a `content/source/` row changes (`aim_dead_zone_m`), ADR 0004's words change.
2. His Brave check (the preview), the plan's eight steps: swing the aim (no trailing); the window's hole; the floor beyond
   it (level line, upright mark); the cover wall's top and a roof; the dive on the gentle platform and the level shot
   from the steep one; the gun bar a hand higher; his feet (he keeps his facing; after a quick sweep onto his feet his
   figure may turn once: 0.00 to 0.04 degrees measured, no bound, 85.2 in a model); the thin wall (red past it, the cross
   at the gun's height above the spot) and the steep platform's top (red).
3. The art-director's six checks there, for what no still shows: (1) street spawn: aim 6 m up the street, then sweep the
   aim across the screen and toward the camera: does the mark part from the line, is one pixel of line enough? (2) South
   of house b, aim at its roof: is the line's end seen on the light roof (AD-M1)? (3) 4 m west of the thin wall, aim at
   the floor beyond: the red cross stands above his cursor's spot, not on it; right, or not? (4) On the gentle platform's
   top, looking west, camera behind him: aim at the top 1.5, 3 and 4 m ahead (the dive); then turn the camera a quarter
   (middle button) and aim the same. (5) 4 m south of the window wall, aim through the hole: the line is drawn over the
   wall above it. (6) Walk while aiming and move the cursor fast: the line's trailing and his figure's turn.
