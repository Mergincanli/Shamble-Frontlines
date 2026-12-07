# Card: the economy scene, the page (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December), pull request 4 of 4 (2b): the page that drives the
rules through the bridge in a Worker. Stand at a place, buy a harvester, hold at a core for a repair bot, damage a
building; the money, its moves, the map and the refusals drawn in greys, words only by textContent.
His paste of 7 December: BENCH-FREEZE (finish the page; the separate Lows pull request is dropped; no bench work
after it). Three bugs ride in this pull request, each with its test: (a) bench.rs's repair loop paid a bot that healed
nothing; (b) runHost's timer after a throw (fixed in P2, 7f1fd670, with its test); (c) lib.rs's u8/u16 parameters
wrapped (stand(257) acted as place 1). Their size counts apart from the page's; his Advisor's line for them: 240.
The Mediums and Lows the page was to carry (STATUS's row for the page) are sorted once by his paragraphs A
(SMALL-FIX) and B (LOW IDS); the two determinism-milestone ids stay; #104's N4 stays listed. After the merge: one line
to his Advisor and the state idle.

Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Last pushed commit: this card's; the
last code commit is 7f8bcd68 (A3-3). Main 1df65f7e. Plan: approved by the advisor agent on 12 conditions; plan changes
A1 (2 conditions), A2 (10) and A3 (10) approved too (notes outside git).
Size: his Advisor's PAGE-SIZE (b): 1,800 planned, checkpoint 2,250, stop line 2,700. Count at 7f8bcd68 against main
1df65f7e (locks and cards left out): 2,464 = the page 2,235 (2,165 at 37b2b11a, then A3-1's carried fixes 70, its
named sub-part) + the bugs 233 by their own commits ((a) 16, (c) 217: code 65, tests 152), less 4 spec lines counted
in both. Still to come for the page: STATUS and REPO_MAP lines and the fix pass; they cross 2,250 (said first).

## Done
- STATUS commit 1 (a7157f9f); test-engineer's Medium 1 (6ee36d51), red first on a local table only.
- P2 (7f1fd670) protocol, host, Worker, the host case; P3 (6a70492f) words, money, buy menu, plan view, action key;
  P4 (0cf178b0) main.ts, economy.html, economy.css, style test; P5 (5df4b85f) four page cases. Each red first.
- A2 (37b2b11a): refusal words after 3 s of the rules' ticks; money runs joined; the map's tags, numbered buildings,
  legend, one column below 901 px; a layout test at six widths; bench-map.ts held equal to the glue's map.
- A3-1 (e0b70e0a) the carried A fixes (1a, 1b, 3a, 4a, 4b, 5, 10a, 11), each red by a local red-first break on the
  real files, restored at once. A3-2 (a7c7f500) bug (a): a bot that finds its building whole heals and earns nothing;
  red first on the old loop.
- A3-3 (7f8bcd68) bug (c): the ten members take u32; 256 + a valid number names nothing; condition 6's doc line and
  pins. Red: the spec on the old bridge (2 of 11 cases; all nine reads wrapped, 257 refused for money, the hold at
  259 at 11); two red-first breaks on the fixed bridge, restored (sha256 checked). Green: crate 27 + 2, workspace 53
  suites, clippy native and wasm32, fmt, 20 specs on a fresh build, 33 unit tests, both tsc, 30 specs type-checked,
  gate PASS, held files equal 306697a5's, repo map OK.

## Next, in order
1. P6: the final renders (scale 2, before = main's stub page) and the development zip with its sha256.
2. P7: STATUS row 22 by A3's condition 8 and REPO_MAP (bench-map.ts) as small as can be (paragraph C: no pruning
   before the docs rewrite merges); one review pass (engine-architect with every Rust hunk by file:line,
   art-director, test-engineer; rust-reviewer not seated, its stand-ins run), paragraphs A and B word for word in
   each brief; one fix pass by A (a fix to the bugs past 7 lines would cross 240: ask first); the card's pull request
   text with "Lows, not carried"; CI; the advisor agent's final look; the card out; READY only once his paste's work
   is done (the rules lane's 8b-2 merges first); the renders to Mustafa.

## Open questions for Mustafa
none
