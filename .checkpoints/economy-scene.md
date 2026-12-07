# Card: the economy scene, the page (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December), pull request 4 of 4 (2b): the page that drives the
rules through the bridge in a Worker. Stand at a place, buy a harvester, hold at a core for a repair bot, damage a
building; the money, its moves, the map and the refusals drawn in greys, words only by textContent. First his
Advisor's three points: test-engineer's Medium 1 fixed first, PAGE-SIZE (b) recorded as his Advisor's, READY's builds
comparison against the main inside the head.

Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Last pushed commit: this card's; the
last code and docs commit is 5df4b85f. Main 1df65f7e (#107 merged, squashed at 3deae175), taken in by the merge
63f3e4cf (no file changed). Plan: approved by the advisor agent on 12 conditions, and its plan change A1 on 2 (notes
outside git). Size: his Advisor's PAGE-SIZE (b): 1,800 planned, stop line 2,700; at 2,250 with tests still to come,
tell his Advisor where I stand and name the part that could move to a follow-up, before those lines exist. Count at
5df4b85f against main 1df65f7e: 1,815 (docs 5, test (d) 6, protocol 246, host and Worker 196, P2's unit tests 350,
the host case 94, P3's modules 246, P3's tests 271, P4 297, P5 104); the docs and fixes still to come. The Lows get
their own pull request after this one (450,
stop line 675; seats rust-reviewer, test-engineer, engine-architect; each Low by its id).

## Done
- STATUS commit 1 (a7157f9f): the buildings row to the archive as merged, the page's row in its place, every id.
- Test-engineer's Medium 1 (6ee36d51): test (d)'s named precondition adds the paid bot back. Red first on a local
  table only (start credits 600; restored, the file's sha256 as before, never committed): before the fix :692 failed,
  (0, 2) against (1, 1); after it, its own message at :690. The crate 26 + 2, the workspace 553 in 53 suites, clippy
  native and wasm32, fmt clean; the five held files equal 306697a5's.
- Gate PASS and the repository map check OK at 6ee36d51.
- P2 (7f1fd670): the protocol both ways (view.ts), the host's map, views and commands with the guard (R1, R5, R6),
  the Worker's wiring; view.test.ts new, bridge-host.test.ts grown (each of 30 members throwing in turn), the bridge
  spec's host case (R7's progress pin). Red first: 18 breaks (scratchpad red-first-p2.py), all red, each restored.
  11 unit tests, the scene's 15 specs on a fresh build, both type checks and CI's spec type check: green. Gate PASS.
  Local runs: tsc and vitest through node (the kit refuses npm test and npx).

- P3 (6a70492f): words, money (with `moveLine`, a small addition to the plan's symbols), the buy menu, the plan view
  (`fit` takes a margin; `paint` leaves the line width to the page), the action key; their tests. Red first: 17
  breaks; the blur break was not caught at first, so the blur test now checks right after the blur; then all red.
  24 unit tests in 7 files, both type checks, gate PASS.

- P4 (0cf178b0): main.ts, economy.html, economy.css, style.test.ts, and a three-line vitest.config.mjs (vitest
  empties a stylesheet unless its CSS switch takes it in; an addition to the plan's files). Red first: 6 breaks, all
  red; the R4 lines byte for byte. 27 unit tests in 8 files; the build accepts the page; 15 specs pass. Gate PASS.

- P5 (5df4b85f): four page cases (a refused buy at the start, a paid buy's money line, damage by a quarter worked
  out in the spec, a hold of E that builds a bot and heals to full), the two old cases byte for byte. Bounds: 75 s
  (the paid buy took 34.4 s here), 20 s twice (the hold case 5.5 s). Adds about 40.5 s; CI's browser tests took
  10.0 minutes on the buildings head against the 16-minute stop. Red first: 4 breaks against their own builds, all
  red on their assertions (the lever's first red was my spec's own mistake, caught by the green run; fixed, rerun).
  19 specs, 27 unit tests, the spec type check, gate PASS. Seen: a repair bot pays a one-credit share each healing
  tick, so the 8-line money list fills with those shares during a heal (for the summary and the review).

## Next, in order (the plan's steps P5 to P7)
5. P6: renders at scale 2 (before: main's stub page, built in its own worktree at the main inside the head); the dev
   zip and its sha256. Main's worktree is ready at .gate/econ-main-1df65f7e (packages installed, not yet built).
6. P7: STATUS evidence; one review pass (engine-architect, art-director, test-engineer); one fix pass; CI; the
   advisor agent's final look; the card out; READY with the count; the renders to Mustafa.

## Open questions for Mustafa
none
