# Card: the economy scene, the page (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December), pull request 4 of 4 (2b): the page that drives the
rules through the bridge in a Worker. Stand at a place, buy a harvester, hold at a core for a repair bot, damage a
building; the money, its moves, the map and the refusals drawn in greys, words only by textContent.
His paste of 7 December: BENCH-FREEZE (finish the page; the separate Lows pull request is dropped; no bench work
after it). Three bugs ride in this pull request, each with its test: (a) bench.rs's repair loop pays a bot that heals
nothing; (b) runHost's timer after a throw (already fixed in P2, 7f1fd670, with its test); (c) lib.rs's u8/u16
parameters wrap (stand(257) acts as place 1): take them wide, out of range acts as no place or as nothing. Their size
counts apart from the page's (my estimate, given to his Advisor: about 158, (c) the most); his Advisor sets their
line. The Mediums and Lows the page was to carry (STATUS's row for the page) are sorted once by his paragraphs A
(SMALL-FIX) and B (LOW IDS); the two determinism-milestone ids stay; #104's N4 stays listed. After the merge: one line
to his Advisor and the state idle.

Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Last pushed commit: this card's; the
last code commit is 37b2b11a (A2). Main 1df65f7e. Plan: approved by the advisor agent on 12 conditions; plan changes
A1 (2 conditions) and A2 (10 conditions) approved too (notes outside git).
Size: his Advisor's PAGE-SIZE (b): 1,800 planned, checkpoint 2,250, stop line 2,700. Count at 37b2b11a against main
1df65f7e (locks and cards left out): 2,165 = 1,815 at 5df4b85f (docs 5, test (d) 6, protocol 246, host and Worker
196, P2's unit tests 350, the host case 94, P3's modules 246, P3's tests 271, P4 297, P5 104) + A2 350 (the refusal
words' time 146, money runs 28, the map's tags, legend and layout 176). Still to come for the page: STATUS and
REPO_MAP lines, the fix pass, and fixes from the sort of the carried ids.

## Done
- STATUS commit 1 (a7157f9f); test-engineer's Medium 1 (6ee36d51), red first on a local table only.
- P2 (7f1fd670) protocol, host, Worker, the host case; P3 (6a70492f) words, money, buy menu, plan view, action key;
  P4 (0cf178b0) main.ts, economy.html, economy.css, style test; P5 (5df4b85f) four page cases. Each red first.
- P6's first renders at scale 2 (before: main's stub page) showed three faults, which became plan change A2.
- A2 (37b2b11a): a refusal's words go after 3 s of the rules' ticks (REFUSAL_MS; a hold's only once no hold runs);
  money runs join into one line with a count; the map's tags Y/T/S, numbered buildings with bot squares, a legend, one
  column below 901 px with a portrait canvas; a layout test at six widths; bench-map.ts held equal to the glue's map.
  Red first for every new test, three breaks red and restored. 33 unit tests in 8 files, both type checks, the spec
  type check, a fresh build, 19 specs, gate PASS, repo map OK, the five held files equal 306697a5's. Renders seen at
  1280, 901, 390 and 320 px; the refused buy case takes 3.6 s, the hold case 5.4 s.

- A3, a plan addendum (notes outside git: plan-2b-A3.md, its research sort-a3.md, its verdict plan-2b-A3-review.md):
  approved by the advisor agent on 10 conditions, written in. His Advisor's line for the bugs: stop line 240, apart
  from the page. The carried fixes (~59) count inside the page as a named sub-part.

## Next, in order
1. A3's build, one commit per part: A3-1 the carried fixes (1a, 1b, 3a, 4a, 4b, 5, 10a, 11), each red by a local
   red-first break on the real files, restored at once; A3-2 bug (a); A3-3 bug (c) with condition 6 (red through the
   spec on the old build; each of the ten members called at 256 + a valid index, after its valid value is shown non-0).
2. P6: the final renders and the development zip with its sha256.
3. P7: STATUS row 22 by A3's condition 8 and REPO_MAP as small as can be (paragraph C: no pruning before the docs
   rewrite merges); one review pass after the bugs (engine-architect, art-director, test-engineer; rust-reviewer not
   seated, its stand-ins run), paragraphs A and B word for word in each brief; one fix pass by A; CI; the advisor
   agent's final look; the card out; READY only once his paste's work is done (the rules lane's 8b-2 merges first);
   the renders to Mustafa. The word to his Advisor at 2,250 before the lines that would cross it exist.

## Open questions for Mustafa
none
