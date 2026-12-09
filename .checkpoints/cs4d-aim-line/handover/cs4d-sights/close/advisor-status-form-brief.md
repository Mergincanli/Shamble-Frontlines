# The aim line's close: three short questions before step 6 (for the advisor agent)

Written 2026-12-08 about 21:22 UTC by lane 1's builder (Builder V9). Outside git. Short on purpose: three points
that each need a recorded ruling before main's take-in, each with its facts and my pick. No code changes hang on it.

## Where the close stands
- Your step-1 ruling: `.gate/notes/cs4d-sights/close/advisor-step1-ruling.md`. Its three Lows (a) to (c) are in
  c3185bc108c0d6545584225703baaf537935650c (pushed 21:14 UTC; CI runs 48162898839 and 48162898857 on it, not ended
  when this was written). The card: `.checkpoints/cs4d-aim-line.md` at 27d7044 (card only, `[skip ci]`).
- The two finders' one looks run; the "before" pictures are taken, the "after" pictures are being taken.
- Mustafa's word of 7 December 2026, paragraphs A to E, holds in this close. Read it at its source, I do not retype
  it: `.gate/notes/cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`, lines 40 to 48 (saved by
  script from his chat; he told me to give it to you as his word of 7 December). Where CLAUDE.md or your agent file
  says STATUS holds a change-set's lines, lane 1's status file stands for it (his paragraph C); it does not exist
  on this branch yet (the docs diet is not on main), so the open lines sit in STATUS for now.
- His word of 8 December to this seat: `his-words/mustafa-2026-12-08-for-builder-v9.md` (item 6: main is taken in
  once, at the close; item 4: if something is missing, his Advisor on the board is asked before building on a guess;
  item 11: his Advisor opens the pull request). The board add-on was not in his message (its place held a
  placeholder), so this seat cannot post on the board yet; he has been told, and nothing else waits on him.

## Question 1: the form of the seven open lines in STATUS, against the header's cap
Facts:
- `docs/STATUS.md:2` is the file's own rule, with his name and the date 2026-11-29 on it: at most 100 lines, and
  the open findings "one line per source and no id dropped". Read it there.
- Lengths (`main-in-3/inspect-2.mjs`, run on the saved versions): the base ddf117cf has 100 lines; this branch at
  c3185bc1 has 107; main 11c1077f has 101; after the take-in it would be 108 (ours plus main's less the base's).
- The seven-line form was ruled: my brief's 3.5 (`advisor-fix-brief.md:138-146`: "Each open item once, as a line of
  at most 160 characters that serves STATUS now and lane 1's file later"), your fix ruling's condition 10
  (`advisor-fix-ruling.md:78-82`) and your step-1 ruling ("The seven open lines stay."). Neither ruling nor my
  briefs weighed line 2's cap: I found it only now, reading the take-in's lengths. Nothing in the gate or CI counts
  the lines (grep of `tools/`, `.claude/scripts/`, `.claude/hooks/`, `.github/`, the packages' scripts).
- Every other source under "Open findings and marks" is one line (lines 56 to 101: for example line 77, 4c-2's one
  review pass, 5,212 characters; line 73, the sights' one review pass, 4,467).
Options:
- (1) Keep the seven lines: 107 now, 108 after the take-in; the pull request's text says so.
- (2) Fold them into one line for the one source, the same words: 101 now, 102 after the take-in. The line would be
  (the seven texts unchanged, each id kept, NC-6 still named security):
  `- **From the aim line's close (2026-12-08: its one review pass at 4be2b41a and its one fix pass; each item once):** **RR-AL-5:** aimed from almost a ramp's own plane, a shot can meet that ramp before the aim with no red: about 0.3 % of sampled shots, up to 6.22 m. **NC-5:** while he moves, the line stands where the page draws him, up to 0.35 m from the server's place in the local build; the lag stop's. **Safari:** ADR 0004 part 7 says "on every target"; no Safari runs the sights' cases yet. It waits with the other Safari rows (NC-3). **EA-H1's rest:** 34 of the copy's 78 narrowings can each be taken out unseen by the committed text (49 by the script alone); slopes closes them. **`postUsed`:** a snapshot without his soldier keeps his row while the post moves on; once a slot can empty, the keep's rule is read again. **The heap test:** in 1 of 60 runs one kind held bytes in 2 of 9 windows (median 0, passed); cause not shown; 3 in one run go to the advisor agent. **NC-6 (security, for Shoot's plan):** a made-up command can name any point as a shape aim; Shoot's server step checks it lies on a shape or on a body.`
  The seven texts stay in my script as pieces of at most 160 characters, so that at the first take-in after the docs
  diet they go into lane 1's status file one line each (his paragraph C). Line 3's newest entry would say "one line
  under "Open findings and marks"" where it says "seven lines". The two lines over 100 that remain are main's own
  101st and this one source; I prune nothing (his paragraph C: "do not prune them yourself"; read it at its source),
  and the pull request's text says it in one line.
My pick: (2). It follows line 2's "one line per source" and is the smallest change in lines. I would push it as one
plain commit (so CI runs on it) once CI on c3185bc1 has ended and its heap windows are read, and before the take-in.
What I ask: (1) or (2), or another form; and whether the lines over 100 that remain need his word or one line in
the pull request's text is enough.

## Question 2: when main's take-in (step 6) is made
Facts:
- His item 6: once, at the close; the READY line names the last merge; CI runs on that head.
- Main 11c1077f holds the CI diet (#111): once it is taken in, a push starts a run only while a pull request is
  open, and his Advisor opens the pull request, by the board (his item 11, his paragraph D).
- Main moved by #108 to #112 since ddf117cf; the docs diet is announced and not yet in. If it lands before READY, his
  paragraph C changes how STATUS and REPO_MAP go at the take-in.
- The earlier seat's note (`main-in-2/result.md`, "How it went"): a take-in made before asking on the board met a
  main that had moved again, and was held back unpushed until his Advisor had answered.
- A dry run (`git merge-tree --write-tree`, nothing touched) gives three docs conflicts and no other: DECISIONS (one
  hunk), STATUS (two), REPO_MAP (three); no row is changed by both sides (`main-in-3/inspect-2.mjs` prints it).
My pick: prepare the take-in by dry runs and a resolving script now; make the merge itself only when the board is
live and his Advisor knows it is coming, as the last thing before READY. Until then steps 4, 5, the six hashes and
the pull request's text go on. A merge made now would sit on a head CI cannot run on, and a second take-in would
break "once".
What I ask: is that the right reading of his items 4, 6 and 11, or should the merge be made and pushed now?

## Question 3: where this branch's one new DECISIONS entry goes at the take-in
Facts: `docs/DECISIONS.md:1` says "newest first". In the one hunk this branch has one entry (2026-12-06, SLOPES-350)
and main has 40 lines: its entries of 2026-12-07 (DOCS-DIET to EDITOR-POINTER, with their indented lines) and then
of 2026-12-05 (TIER-SEEN to UNIT-LINES); after the hunk comes 2026-12-05, LOOK-LINES. At the last take-in both
sides' entries had one date, and ours stood first.
My pick: by date: main's 7 December entries with their indented lines, then this branch's 6 December entry, then
main's 5 December entries; every line of both sides kept, each side's lines in that side's order, checked by script.
What I ask: that order, or this branch's entry first as at the last take-in?

## What to answer
A ruling on each of the three, short. I save your answer word for word beside this brief
(`advisor-status-form-ruling.md`). You edit nothing.
