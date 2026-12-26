# Change-set 6.1, the look in the game (ink, tones, sun), and the 6.2 plan (lane 2): STARTED (2026-12-26)
- **Goal:** step 1, the plan of 6.1 and 6.2 in EARLY-LOOK's shape (one owner a file, what changes in Part 15,
  engine-architect reads the split, the advisor agent approves; V11's live branch read first, every shared file named;
  lane 1's files as requests in this chat). Step 2, build 6.1 in the players' build (stop line 1,600, the leftover line
  dots mended on real renders). Step 3, plan 6.2 while 6.1 is in review.
- **Source:** his Advisor's message of 26 December, 11:50 UTC (information); his tap as relayed, 26 December 11:49:35
  UTC: "Start the look now" (option (b) of the change-set 6 plan: 6.1 and 6.2 early). MACHINES: "rough checks first".
- **Branch:** `claude/look-6-1-179828588132419` (stands in for `cs/look-6-1`), from main 2da2ed4f (#140 merged).
- **Last pushed commit:** this card's.
- **Done:** the approved change-set 6 plan (`.gate/notes/look-lines/cs6-plan.md`, outside git); assignment saved
  (`.gate/notes/look-6-1/assignment.md`); the 6.1/6.2 plan (`.gate/notes/look-6-1/plan.md`): render/ files to lane 2
  now (three-picture, scene whole, soldiers, inventory, index, ray, their tests, new ink.ts and look.ts); lane 1 keeps
  picture.ts, health-bars, soldier/, camera/, boot, overlay, harness, content, the e2e counts baseline (request R1).
  V11's damage branch was not on the remote at 11:55 UTC.
- **Plan revision 2** (after the advisor agent's REVISE, 11 conditions, and engine-architect's H1, M1-M6): the look
  page's frame reads about 767 ms headless against about 230 ms of headroom in lane 1's allocation spec, so the game's
  line pass becomes two steps (edges between neighbouring pixels, then a separable width pass, about 25 reads a pixel);
  it is also the dot mend's first candidate, N8 the second. Single-sampled scene pass; overlay as the pass's default
  mark; the look inside buildSoldiers; tones keep their order; widths scale from 1080p; R1 and R2 reworded.
  V11's branch: `origin/claude/body-parts-179827483311` (1410b0ef), nothing in render/.
- **Re-look:** the advisor agent APPROVE with conditions A to G, written into plan.md §7; it takes effect when the
  graphics-engineer's read raises no Critical or High and his Advisor has §8's line (riding the V11 hand-over, with R3).
- **Next:** the graphics-engineer's read (running); post the hand-over message; then A.1 (the two-step rule on the
  replica), A.2 (the pipeline skeleton and lane 1's allocation spec at 1280 x 720; over 115 ms added: stop), A.3.
- **Open questions for Mustafa:** none.
