# Card: the economy scene's page, 2b (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December); this pull request is the page (2b), built by
plan-2b's steps on main 1df65f7e with plan changes A2 and A3 (BENCH-FREEZE, his paste of 7 December: the page, his
three bugs with their tests, the carried ids sorted once by his paragraphs A and B).
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`), worktree `.gate/step-2-6`.
Last pushed code commit: 96dbd639 (the fix pass f8dbced1, then STATUS row 22).

## Done
- The page and plan changes A2 and A3: bug (a) a7c7f500, bug (c) 7f8bcd68, bug (b) inside the page (7f1fd670),
  the carried fixes A3-1 e0b70e0a, STATUS and REPO_MAP 96d2c7e3.
- The one review pass: engine-architect APPROVE; art-director REVISE (its Medium, the joined money line read as a
  share's amount, fixed); test-engineer REVISE (four Lows that are real defects, fixed). No Critical or High.
- The one fix pass, f8dbced1, by his paragraph A: 40 changed lines (+31 -9), each red first on the real files,
  every break target restored and its sha256 checked; 33 unit tests, both type checks, the spec type check, a fresh
  build, the 20 scene specs, the gate PASS, held files equal to 306697a5, the repo map.
- Renders refreshed on that build: 13 shots, with after-12-joined-line-901 (at 901 px the joined line wraps after
  "share", as the building rows beside it do; at 1280 px it holds one line).
- Count by parts against main: the page 2,287 (A3-1 70, the fix pass 40, the STATUS commits 12, all in it), the
  bugs 233 apart (line 240), the branch 2,490 net.

## Lows, not carried (his paragraph B; they go in the pull request's text and nowhere else)
- engine-architect: a place's list position is used as its code (holds today); the host restates "a hold is sent
  only at a core" (display only); lib.rs's doc line leaves out Infinity and strings.
- art-director: the money lines sit below the fold at 1280x800 with the menu open; a bought harvester's grey 100
  beside a point's 115; the Y and T tags about 3 px from their markers; the list's 20 px indent.
- test-engineer: `damage` with 2^32 + 1 cannot fail (a fraction would); the host case's second hold checks the
  wallet at the release; (c)'s native hold pair needs a hold time over one tick, unnamed; the stop-asking test has
  no positive control; nothing tests a hold's refusal on the page.
- The A3 sort's no-defect Lows, as listed in the A3 plan's paragraph B list.

## Next
1. CI green on 96dbd639.
2. Builds comparison against main on a clean checkout of 96dbd639 (its tree is the final head's).
3. The card with the pull request text (10 to 15 lines: the Lows above, the look picks as defaults with the money
   line's words among them, renders Linux Chromium at ratio 2 only; not verified: Windows fonts, ratio 1, Brave),
   then the commit that takes the card out, naming it.
4. CI green on that head; the advisor agent's final look (a general agent reading main's advisor.md, his
   paragraphs A and B word for word in its prompt; it runs the gate).
5. The zip and its sha256 from a clean checkout of the final head; READY only after the rules lane's 8b-2 merges;
   the renders to Mustafa; the 10 to 15 line summary.
6. After the merge: one line and the state idle, as his check-in rule says.

Open questions for Mustafa: none.
