**The aim line's close, step 1: the advisor agent's ruling (from main's `advisor.md`), 8 December 2026**

_Saved by Builder V9 from the agent's answer, word for word (the agent has no tool that writes). Brief: this session's call of about 20:52 UTC; the two readings' notes are `reading-a-sweep.md` and `reading-b-heap.md`._

Read on f3d66f439d10edde345eae3d83dc518a24ec9d33 (the fix pass) and on 6914c6736dd733ae6ad9f3ecddab4ffa797aa1c2, which you pushed while I read: the docs lines, `[skip ci]`, marked work in progress. Its docs diff is, word for word, the working-tree diff I had read. Notes folder: `/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/notes/cs4d-sights/` (paths below are relative to it or to the worktree). His word of 7 December, A to E, read at `his-words/mustafa-2026-12-07-four-decisions-after-audit.md:40-48`, as you relay it; I cannot see his chat. These are rulings, not an approval of a head.

**In short:** neither reading is a finding. The fence repair stands and CI is green on it. The docs lines are approved with three small changes of words, all Low. Nothing new is Mustafa's except the board add-on's paste, which now blocks READY.

**1. The sweep (reading a): not a finding. N = 34 is right.**
- 53 and 38 are one run: `close/engine-architect-close.md:64-69` prints 53 and sets 15 aside by reading.
- Checked: your two logs equal Builder V8's byte for byte (`cmp`); the new log lists 49 unseen (`close/sweep2-v9-new-text.log:3-51`); all 15 set-aside entries are among them; the only entries that moved are the four EA-H1 named (`diff` of the two logs); `packages/client/src/cast/cast.test.mjs:130-137` does hold `:413`.
- STATUS takes "34 by the engine seat's count (49 by the script alone)". The seat confirms its own count in its one look.
- For slopes' plan: its acceptance is this sweep, same script and same count, each of the 34 seen or set aside with a written reason.

**2. The heap test's run 36 (reading b)**
- (i) Not a finding, so no severity: no defect is shown and no recorded claim fails. It is an open mark.
  - It is not steady: every window repeats the same 20,000 calls (`packages/client/src/cast/line-heap.loops.mjs:202-204`), so bytes left on every call would stand in all 9 windows of every run. They stood in 2 windows of 1 run.
  - The cause is not shown, and one sample is named under a page function (`close/heap-60.log:2626`). Your traced copy shows such an event exists in the idle (run 173; 200 runs, all exit 0, no kind with a byte: counted in `close/heap-diag-200.log`). It does not explain run 36. Write no more than that.
  - The thresholds were set before the reading: 3 windows comes back, 5 fails (`step-h/advisor-ruling-h-flake.md:117`, `:121`). 2 is under both. My "lands in one window" (`:169`) was a description, not a rule, and is now shown wrong for a kind.
  - As of this ruling, today's bytes were read by the committed test 63 times: your 60, your suite run (`close/client-suite-v9-1.log`) and CI on c83d2b87 and on f3d66f43 (0 in all 108 kind windows each; the second read by me from CI's log).
- (ii) The close goes on with the mark as it is. The six files and their hashes do not change: the test's header (`packages/client/src/cast/line-heap.test.mjs:15-23`) is still true. Condition 12's notice to his Advisor carries run 36 and the rule below: a notice, not a hold; his reply rules if he answers otherwise.
- (iii) No batch more. From here to READY every run of the committed test (local checks, each CI run) is read window by window, and the pull request's text gives the tally.
  - Standing rule, set here, which changes neither the mark nor a hash: a kind of frame with bytes under its calls in 3 or more of its 9 windows in one run comes back to the advisor agent before that change-set closes. A failed run is traced, never re-run to pass.
- (iv) See 4 (i).

**3. The fence plant (f3d66f43): within EA-M1's fix under paragraph A; no review.**
- The plant is the proof, which A does not count (5 changed lines if it were).
- Condition 9 holds: the two planned imports stay (`packages/client/src/cast/fence.test.mjs:220-223`), the call with a quoted address stays (`:227`), and the new plant still holds the backtick arm of `reaches` (`:95`, `:228`).
- A real call with a template address is stopped twice: by the build's scan (`packages/client/scripts/build-checks.mjs:172`) and by the fence.
- CI on f3d66f43, read by me with `gh`: `gate` (run 48156789610) and `toolchain` (run 48156789501), both success.

**4. The docs lines (6914c67): APPROVE, with conditions (a) to (c) in the one commit that follows.** All three are Low; they ride in the commit 6914c67's own message already promises.
- (i) The heap sentence meets condition 7 and says only what was read. Checked: the four sha256 against the tree; `close/heap-60.log` has 60 passed runs and one line with a byte (`:2622`); step h's log has 360 runs and six idle one-offs, none in a kind.
- (ii) N's wording is right but for one clause. **(a)** "the rest of the 34 are not measured, and slopes closes them too;" becomes "how often any of the 34 changes an answer is not measured, and slopes closes the others too;". Why: the six are named by lines that hold 16 of the script's entries, so "the rest" invites wrong arithmetic; the seat's words are that none of the 34 is measured (`close/engine-architect-close.md:119-120`).
- (iii) Paragraph C: nothing moves to the pull request's text.
  - Row 21 and line 3: each change sets a false statement right or is my condition 7 or 8. "seven" stays seven.
  - The seven open lines stay. `postUsed` is a latent real defect (A: one line). The heap line is a mark with the rule of 2 (iii), which a later session must find. It stays as committed (159 characters).
  - REPO_MAP rows 161 and 162 stay: a new exported reader, the kinds' count and list, two rules the row's files now hold.
  - **(b)** Smaller, as C asks: drop REPO_MAP's five asides of history, which correct nothing. Row 83: "three since the close's fix pass:" becomes "three of them:", and "(since the close's fix pass, on a stream of their own after every older line)" loses its first five words. Row 161: "and, since the aim line's close, `postUsed`" becomes "and `postUsed`". Row 162: "(since the close's fix pass)" goes from the list, and the last sentence starts "After a keep".
- (iv) Checked at source and right: 503,627 bytes (`git cat-file -s`); 4,080 lines; 3,201 = 18 + 1,080 + 5 + 1,024 + 1,074 (`crates/devtools/vectors/sights-cases.txt:4080` and the three test literals); 74 shots; 3 x 1,000 seeded; 5 and 1 (`crates/devtools/tests/sights_cases.rs:76-81`); 6,701 and 236 (my own numstat, your script); 19 changes (`step-h/bites-after-c.txt:21`); 78; 0.35 m (`docs/DECISIONS.md:207`); "on every target" (`docs/adr/0004-simulation-core.md:292`).
  - **(c)** One is off: RR-AL-5's "up to 6 m." The largest sampled was 6.22 m (`plan-delta-aim.md:414`, two seeds, at plan time). It becomes "up to 6.22 m." (exactly 160 characters).
  - No stale 2,198, 3,077, 391,754, "71 shots" or "eleven kinds" is left at the head outside row 21's own history and `docs/archive`.

**5. What stands between here and READY**
1. The follow-up commit is a new commit on 6914c67 and runs CI (no `[skip ci]`): no run has yet seen a head with the docs lines. CI on f3d66f43 has ended, so the push cancels nothing.
2. Everything that needs CI comes before main's take-in. The take-in brings the CI diet (#111); after it a push runs CI only with an open pull request, which his Advisor opens, and that needs the board.
3. `postUsed`'s exception stays unreachable on main 11c1077f: since ddf117cf main changes neither `crates/room` nor `crates/client-endpoint`, and only `crates/economy-bridge` (a development page) calls `loop_rules`. Read it again at the take-in's own main.
4. The one looks: netcode-architect on NC-1's fix; engine-architect on EA-H1's, with STATUS's clause, the open line and `close/reading-a-sweep.md` in what it gets. Model and effort by his item 7.
5. STATUS now says "the pull request's text tells it", and `close/pr-text-draft.md` is stale (2,198 cases, 6,465 lines, the old branch, "360 runs, 0 failed"). The text carries: run 36 with the tally; N with its method and the 15; the fence plant's CI failure and repair under A; and condition 14's list.
6. After the take-in: the six hashes again, the card out of the tree, then my look at the final head.

**Findings** (none Critical, High or Medium; no security finding, and NC-6 stays listed by its id at `docs/STATUS.md:86`)
- Low: `docs/STATUS.md:80`, "up to 6 m" against 6.22 m sampled. Condition (c).
- Low: `docs/STATUS.md:21`, "the rest of the 34". Condition (a).
- Low: `docs/REPO_MAP.md:83`, `:161`, `:162`, five asides of history. Condition (b).

**Not checked**
- I ran no gate, test, sweep or heap run, as asked: the gate and 447 of 447 are read from `close/gate-v9-1.log` and `close/client-suite-v9-1.log`.
- The 13 stores were matched by line number against the unseen list, not each read in `cast.ts`.
- The traced copy's maker and runner were not read; only its log.
- `local-checks-v9.sh all` was still running.
- The ADR hunk was not read again beyond line 292. I cannot see his chat or the board.

**Decisions needed**
None from this ruling. The ADR's words stay his at the merge, as my fix ruling gave them whole (`close/advisor-fix-ruling.md:105-113`).

**For Mustafa**
1. Paste the board add-on into Builder V9's chat. Without it there is no notice to his Advisor, no draft pull request (so no CI after main's take-in) and no READY.
