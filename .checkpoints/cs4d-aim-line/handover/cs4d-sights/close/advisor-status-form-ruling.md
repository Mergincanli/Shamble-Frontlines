**The aim line's close: the advisor agent's ruling on STATUS's form, the take-in's time and DECISIONS' order (from main's `advisor.md`), 8 December 2026**

Read on c3185bc108c0d6545584225703baaf537935650c (the docs lines; the head 27d7044a adds the card only). Main at the remote, read now: 11c1077fa7ebf55f836ecd2f9c8190883c9eddb7. His word of 7 December read at `his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48` (and his answer's own lines at `:14-18`), his word of 8 December at `his-words/mustafa-2026-12-08-for-builder-v9.md` (items 4, 6, 7, 11, 13), both as you relay them; I cannot see his chat or the board. Paths are relative to the notes folder `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/` or to the worktree `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/`. These are rulings, not an approval of a head.

**In short**
1. The seven lines stay as committed: option (1), no push. The count over 100 needs no word of his: one line in the pull request's text and the same fact in your notice to his Advisor.
2. The take-in is not made now. It comes last, as you picked.
3. By date, as you picked.

**1. STATUS's form: option (1). Nothing changes in c3185bc1's STATUS.**
- What I missed: neither of my two rulings weighed `docs/STATUS.md:2`. It is weighed here.
- The form holds; only the cap is over.
  - His sentence of 29 November, as main quotes it: "Carry every open finding and every open mark, one line each." (main's `.claude/agents/docs-keeper.md:13-14`; the same quote in main's `docs/DECISIONS.md:4`). CLAUDE.md step 5 and his paragraph A say the same of a Medium and of a Low that is a real defect: "one line".
  - "One line per source" is the header's wording of his STATUS-LINES answer, for a source's list of open ids (main's `docs/DECISIONS.md:296`, in the recording chat's words, not his).
  - The file holds both forms. Lists of ids, one line per source: `docs/STATUS.md:73`, `:77`. Findings with their own text, one line each: `:69`, `:70` and `:71` are F1, F2 and F3 of one ruling. So the brief's "every other source is one line" does not hold. The seven are of the second kind.
- The cap is over under both options. Counted by me (`git show <commit>:docs/STATUS.md`, lines): base ddf117cf 100, c3185bc1 107, main 11c1077f 101; so 108 after the take-in, or 101 and 102 folded. Main went to 101 at #112 (6bf2b80c adds one row and removes none; 411d6007 has 100). That is a fact, not a licence.
- Why not the fold:
  - It writes one line of 1,125 characters the day after his "normal line lengths — never stuff paragraphs onto single lines again" (`his-words/mustafa-2026-12-07-four-decisions-after-audit.md:16`), to count six lines fewer. In bytes it is the larger form: 1,126 against 1,084, newlines counted.
  - The seven lines already have the form his paragraph C asks for in lane 1's status file, "one line each and none over 160 characters": 160, 152, 145, 157, 151, 159 and 153 characters (`docs/STATUS.md:80-86`). In git, whoever moves them moves them whole. Folded, that form would live only in a script outside git.
  - C also says "keep your own changes to those two files as small as you can". The fold is one more change to STATUS and to its line 3, and a 20-minute run, for form alone.
- Severity of the count over 100: Low. No rule's text changes, no reader is misled, and nothing counts the lines (my grep of `tools/`, `.claude/scripts/`, `.claude/hooks/`, `.github/` and the packages' scripts finds STATUS only as a path, in `.claude/hooks/routine-guard.test.mjs:788`, `:864`, `:2022`). By step 5 a Low causes no push.
- Do the lines over 100 need his word: no. Not ESCALATE. Inside his words this lane cannot bring the count to 100: the header's "no id dropped", his A ("one line in your lane's status") and his B ("A security finding stays listed at every severity": NC-6) put lines in, and his C ("do not prune them yourself") lets none out. No rule changes and no decision of his is set. What it needs:
  - One line in the pull request's text, in its docs part and not among the Lows: `docs/STATUS.md` has 108 lines against its header's 100: main's own 101st (#112) and this pull request's seven open lines, one each; nothing is pruned (his paragraph C of 7 December). Count it again at the take-in's own main.
  - The same fact in your notice to his Advisor (my fix ruling's condition 12): a fact, not a question and not a hold.
  - If his Advisor answers that it wants one line, the brief's folded line is the form, by script in one commit, and line 3 then says "one line". I checked it by script: all seven texts stand in it unchanged, every id is kept, NC-6 is named security (the heap line's label takes a capital).
- Unchanged: line 2 is not touched. Line 3's "seven lines" stays true. My fix ruling's condition 10 stands as written. If the docs diet is on main at the take-in, C rules instead: main's version of both files, and the seven lines go into lane 1's status file as they are.

**2. The take-in's time: your reading is right. Do not merge now.**
- His item 6 gives the go and the place: "Take main in once, at the close, where the card's step 6 puts it" and "Let CI run on that head." (`his-words/mustafa-2026-12-08-for-builder-v9.md:30`). His item 7 says to finish "in the card's order" (`:32`), and the card puts steps 3, 4 and 5 before step 6 (`.checkpoints/cs4d-aim-line.md:38-45`). All three are still running. The merge needs no new go; it needs a live board.
- Why not now:
  - After the take-in a push to this branch starts no run. Main's workflows run on `push` for main only (`origin/main:.github/workflows/gate.yml:9-10`, `toolchain.yml:17-18`); this branch's still run on every push (`gate.yml:9`, `toolchain.yml:17` at c3185bc1). A High from a look or from art-director, fixed after the take-in, would have no CI until a pull request is open, and his paragraph D and item 11 give that opening to his Advisor, by the board (`his-words/mustafa-2026-12-07-four-decisions-after-audit.md:46`; `his-words/mustafa-2026-12-08-for-builder-v9.md:40`). This seat cannot post there yet.
  - Main has moved by six merges since ddf117cf and the docs diet is announced. A merge made now may need a second, which breaks "once". The earlier seat's note says what a take-in made before reading the board cost (`main-in-2/result.md:9-12`).
- Until then: dry runs and the resolving script only, in the notes. I ran the dry run myself (`git merge-tree --write-tree`, c3185bc1 against 11c1077f): conflicts in `docs/DECISIONS.md`, `docs/REPO_MAP.md` and `docs/STATUS.md`, and no other. Make no local merge commit to hold back: work is never unpushed for more than about an hour.
- When: steps 3 to 5 closed; everything that needs this branch's own push CI pushed and green; the board live, and the draft pull request open or his Advisor's word that it opens on that push. Then, in this order: read the board's newest MAIN MOVED; fetch; tell his Advisor which main is coming in; merge; the local checks; push; post the pushed head. After it, as my step-1 ruling's 5.6 has it: the six hashes, the card out, CI green on the exact head, my look at the final head, READY.
- If his Advisor says the docs diet merges first, wait for it and take main in once, after it. That order is a question for his Advisor on the board, not a guess of this seat (his items 4 and 11).
- `postUsed`'s exception still cannot occur at 11c1077f: since ddf117cf main changes nothing under `crates/room` or `crates/client-endpoint` (my `git diff --stat`: only `crates/sim/src/loop_rules/` and `packages/client/scripts/docs-only-skip.test.mjs` under the sim, the room, the endpoint and the client). Read it again at the take-in's own main (my step-1 ruling's 5.3).

**3. DECISIONS at the take-in: by date.**
- `docs/DECISIONS.md:1` says "newest first". Main orders a take-in the same way: `origin/main:docs/STATUS.md:3`, "DECISIONS keeps E3's two entries of 2026-12-07 above main's nine of 2026-12-05, newest first".
- The order in the hunk:
  1. main's lines 4 to 34: its seven entries of 2026-12-07, DOCS-DIET to EDITOR-POINTER, each with its indented lines. The cut is after EDITOR-POINTER's indented line (main's `:34`);
  2. this branch's one line, 2026-12-06 · SLOPES-350 (`docs/DECISIONS.md:4` here);
  3. main's lines 35 to 43: its nine entries of 2026-12-05, TIER-SEEN to UNIT-LINES;
  4. then LOOK-LINES, as both sides have it.
- This branch's entry first would put a 6 December entry above seven of 7 December, against line 1. The last take-in is no precedent: both sides' entries had one date then.
- The script checks: every line of both sides kept byte for byte; each side's lines in that side's order; no entry cut from its indented lines; no date rises going down the hunk. Main's entries come in whole and this branch adds nothing of A to E (his paragraph E).
- Not his to decide: no word of his changes, and the file's own first line gives the order.

**Findings** (none Critical, High or Medium; no security finding, and NC-6 stays listed by its id at `docs/STATUS.md:86`)
- Low: `docs/STATUS.md` is over its header's 100 lines (107; 108 after the take-in). No push; the pull request's line above.
- Low: the brief and the card (`.checkpoints/cs4d-aim-line.md:18`) say main moved by #108 to #112 since ddf117cf. It is six merges, #107 to #112: ddf117cf is #106, and 1df65f7e (#107) comes after it (`git log --first-parent ddf117cf..origin/main`). Set it right at the card's next write; the pull request's text and READY name what comes in from git, not from the card.
- Low, on the brief only: "every other source is one line" (`docs/STATUS.md:69-71` are three lines of one ruling). Nothing to do.

**Not checked**
- His chat and the board. #112's own review.
- CI on c3185bc1: `gate` (48162898839) ended in success; `toolchain` (48162898857) was still running when I read it, so its heap windows are not read.
- The resolving script does not exist yet. I ran no gate and no test; the one program of yours I ran is `main-in-3/inspect-2.mjs`, whose counts (100, 107, 101; three docs, six hunks) match mine.
- `main-in-2/result.md` is the earlier seat's own account; I took it as such.
- Whether his STATUS-LINES question offered another form: main's `docs/DECISIONS.md:296` gives only the recording chat's summary.

**Decisions needed**
None.

**For Mustafa**
1. Paste the board add-on into Builder V9's chat. As before, nothing else waits on him: without it there is no notice to his Advisor, no draft pull request (so no CI after main's take-in) and no READY.

**Files read for this ruling**
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/advisor-status-form-brief.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/advisor-fix-ruling.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/close/advisor-step1-ruling.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/his-words/mustafa-2026-12-07-four-decisions-after-audit.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/his-words/mustafa-2026-12-08-for-builder-v9.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-2/result.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/main-in-3/inspect-2.mjs`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/STATUS.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/docs/DECISIONS.md`
- `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.checkpoints/cs4d-aim-line.md`
