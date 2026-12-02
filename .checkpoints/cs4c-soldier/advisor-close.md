# The advisor agent's look at 4c-2's close (2 December 2026): ca8dade0, 13748e27, the docs part 1, seven rulings

Copied by script from the agent's transcript (agent ac860e14b7d6f1b4b); each report whole, byte for byte.

## 2026-12-02T02:36:18.656Z · 9795 bytes, sha256 f4ca484cf99f8cc9735b43cccce7b39da8f54c27aebc8452c8eecb622b1098e7

**Advisor agent: look at ca8dade0 and 13748e27, the docs part 1, and the close's seven questions (2 Dec 2026, second run)**
Notes, saved as I went: /home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4c-soldier/advisor-close-look.md

**1. The two commits: both APPROVE, as a look.** I ran the gate once (`node tools/gate.mjs`, log /tmp/claude-0/-home-user-Shamble-Frontlines/44cdd3b5-415c-5ce9-86f1-d2111034f31b/scratchpad/advisor-gate.log). 7 of 8 checks passed. Smoke failed because this container has no Playwright Chromium (`/opt/pw-browsers/chromium_headless_shell-1194` is missing). I installed nothing and did not retry. CI's gate and smoke are green on 13748e27 and f2572e6. My gate run is still owed at the final head, so the container needs `cd tools && npm ci && npx --no -- playwright install chromium` first.
- **ca8dade0 (the fix): APPROVE, no finding above Low.**
  - The symbols match condition 2 exactly: keyboard.ts:32 and :62-69, `#changes += 1` at :112 beside `#changedAt`; worker-link.ts:51 `KeySource.changes`, :100 `#keyChanges`, :505-509 the count compared first and `changedAt` read only in the branch.
  - `changedAt` is read elsewhere only on the report path (boot.ts:209). No other `KeySource` exists outside the tests.
  - Tests 3a to 3e are present. 289 client tests are green in CI on 13748e27 (my own copy of the log, line 2670).
  - On the base, tests 3d and 3e are by reading only: the old code compared time stamps, so a second change with the same stamp was never seen, and the late path is the same in both.
  - My own run of the two test files was REFUSED by the auto-mode classifier. Not retried.
- **13748e27 (row A8): APPROVE.**
  - The limits are unchanged: allocation.spec.ts:141-146, and :117 (`< 420`).
  - The tap matches condition 4 (:60-64), and the walking asserts are at :110-112.
  - The commit message carries (a) to (d), the unfixed readings, CI's T2-16 pace and Firefox's counts. The sheet holds its 5 lines (reread-sheet.md:704-708).
  - (b) recomputed from `.gate/notes/cs4c-soldier/a8-probe-fixed-ca8dade0f.log`, the "tap, then no key" case: 253, 276, 291 bytes a frame, `frame`'s own 204, 233, 252, getter 0, 0, 0. It matches. (a), (c) and (d) are not in that log: taken from the commit message, not reproduced.
  - **Runner readings, both re-pulled by me with `gh run view --job`:**
    - 13748e27 (job 143139890557, line 3068): 336 bytes a frame at 39 frames, blocks 142 to 395, limit 373.9, room 37.9.
    - f2572e6 (job 143160834765, line 3063; finished, I had it): 272 at 62 frames, blocks 128 to 375, limit 353.9, room 81.9, 723 a block.
- **Reading 1: (a), leave both as they are.**
  - With two readings, the last block sits 25 to 45 under 420, so the margin is a Low.
  - Mustafa's budget makes a Medium outside the Rust core, netcode and security one STATUS line, not a fix.
  - What flips it: a red run on either assert after one re-run, or a last block over about 410. Then shortening the tap's waits is mine to approve (test timing, no limit moved), in the next change-set that touches the spec.
  - Moving 420 or the per-frame limit would be Mustafa's ("never cut or thin a test"; the per-frame limit is in his "must not move" list).
- **Reading 2: a Low wording note, no push.** The header (:39-42) gives a once-a-page cost as the tap's reason, and the fixed page no longer shows it.

**2. STATUS part 1.** Each fact was checked at its source, and the sources are listed in the notes file. No High: no hand-typed quote of him, no decision recorded as decided while open. The map's rows are lightly read; three numbers checked: `Sim::input` has 13 parameters, `MAX_SOLDIERS` is 48, `AIM_REACH_M` is 400. The uncommitted rest is not judged. Changes for part 2, line by line:
- **Waiting on Mustafa (Medium):** "MOVE-RULES (its row 9 … recorded there as open)" → his walk results of 2026-11-29, item 4, "decides the open half of MOVE-RULES row 9". That message is the Rules Builder's to record (his item 9) and is not in main's DECISIONS.md. Say so, and point at it in the notes' last commit.
- **Marks at the close (Medium):** "have a new wording (his DEPART-4C (a) …)" → "a drafted new wording, on DEPART-4C (a) item 12 a's terms, for his reading at this pull request". Also: the counter was planned for 4c-2 (`pm-wording-4c2.md`, "In 4c-2"), is not built, and moves to 4d (Q1).
- **Notes pointer (Medium):** 38c2ac65 goes stale once part 2 changes notes (plan-4d.md, Q2). Point at the last commit that holds the notes, the removal commit's parent. Name `handover/his-words/` and the two plans there.
  - **The pull request must merge by merge commit, never squash.** Otherwise every pointer in STATUS and in five Rust comments dangles.
- **F2 line:** add the second runner reading above. "allows up to 420" → "under 420" (Low).
- **EASED (a) (Low):** the source is `advisor-c5-2.md`, ruling 3, condition 6, not "third ruling": c5-3's ruling 3 is a different ruling. Add its placement (Q3).
- **Ridge:** keep my quote verbatim and add "(the first trigger has fired; in 4d's slopes step)".
- **The count:** 946fef73 equals main's merge-base for crates, packages and content (the diff between them is empty), so 31,958 holds under condition 8.

**3. The seven rulings (all mine; none goes to him now)**
1. **The counter:** open by name, not built in 4c-2. Past SIZE-4C's stop line nothing new starts without his word, and the fix pass is for review findings only. It goes into 4d's "slopes and the end of Walk" step with its size. That pull request has about 106 designed lines of room under his 3,300 (plan-4d.md:76). If its sum passes 3,300, it is his, at 4d's plan.
2. **The ridge:** agree. One line in plan-4d.md's slopes step (about 15 + 20 lines; it fits). It brings back his sandbox's behaviour under MOVE-RULES (a). My earlier information line about the one-tick hold never reached him (no "ridge" in any zip README or in his words). Put it in the pull request's differences from his sandbox.
3. **EASED (a):** placed in 4d's slopes step with its size, under the same 3,300 rule; otherwise open by name.
4. **DECISIONS: write all three, plus BUILT-LAST.**
   - Quotes checked: zip3:392 (cut at "?)"), :393; yellow:6; zip4:241; head-branch:8. The words outside the quotes are right, and commits 868d472, c52d54d and ae9d5fd are right.
   - **Add BUILT-LAST (b)** (eight-answers.md:15, his reload flag :16) as a fourth entry. STATUS cites it now, and its message leaves the tree.
   - Low: mark PANEL-WISHES and TOOLTIP as the builder chat's names, as SCENE-FIT's entry does.
   - Low: the file says newest first. Put all of 4c-2's entries (the nine appended ones too) in date order in part 2, words byte for byte.
   - MODEL-NOW, CI-LIMIT-4C2 (already CHROME-16 on main), MAIN-CHECK and the take-in go into the pull request's summary. His walk results stay the Rules Builder's.
5. **What must outlive the notes:**
   - a: the STATUS pointer is enough; no comment edit for this alone.
   - b: agree. The plans stay readable at that commit; 4d's session restores them, checked by sha256. Tell him in one clause (this seat cannot push another branch).
   - c: agree, with the his-words folder named.
   - d: security-auditor's answer stands. The diff holds exactly the five manifests, all five digests match at HEAD, and the diff holds no kit, CI or gate files and no symlinks. The hold compares with the remote branch, so the release file may leave (CHECKPOINTS §3). My final look re-checks the digests; any change sends them to security-auditor again.
6. **The order of the close: confirmed, and so are the three reviewers.**
   - Part 2 carries the STATUS edits above, the plan-4d.md lines and the four entries.
   - netcode-architect's brief names the hostile inputs (the room's command checks, the endpoint, the posted ray). engine-architect's names the panel's text handling and A8's fix.
   - The last commit names its parent as the pointer.
   - The pull request text carries:
     - the final head's Brave checklist: since zip 6 (cc4bb56a) only the copied report's `soldier.facing` row and the invisible fix changed;
     - PM-0004-20 and PM-0004-35, old and new side by side;
     - his measure by model;
     - the readings;
     - "merge by merge commit".
7. **Main's stale STATUS lines:** agree, leave them. One line in the summary names main's stale #83 row and its "Last merged" line.

**4. Not to miss**
- **My own slips.** Four read-only shell calls broke the one-git rule: three held two or three gits, and one ran `sha256sum; git status`. Two calls did a `cd` below the worktree root. All are named in the notes; none since.
- **Tell him plainly in the close message:**
  - the builder's three slips, the collection agent's slips and mine, all read-only;
  - his walk results are not yet in DECISIONS.md.

**Decisions needed:**
- **BRANCH-4D** (before 4d's first push, not the close). The question: where does 4d's work go while 4c-2's pull request is open? Why it matters: any push to this branch moves the pull request's head, and then needs a new review and his go again. Options:
  - (a) 4d waits until 4c-2 is merged.
  - (b) A new chat builds 4d on its own branch, started at 4c-2's final head. His BASE-4D (a) "on top of the soldier" still holds.
  - (c) His Advisor holds a branch at 4c-2's final head and opens the pull request there, as with #80. This changes his HEAD-BRANCH-4C2 word of 1 December.
  - My recommendation: (a), unless the wait runs past a day; then (b).

**For Mustafa:** nothing now. His look at zips 6 and 5, then his Brave check and his go at the pull request, are already in STATUS.

**Refused:** the vitest run of the two test files (the classifier), not retried. The gate's smoke check could not start Chromium (an environment gap, not a refusal).

## 2026-12-02T02:36:38.293Z · 1984 bytes, sha256 efe9b96f6a503dbec0cdf9301079e8e535572c62e387bfd77812220c4dac9bcd

**Addendum to my report on the close (the coordinator's two facts). Everything else in that report stands.**

1. **Question 5a, the notes pointer and how the pull request merges.**
   - I checked it myself: main's tip f3c0226 has two parents (9ac4950 and d630041), so main takes pull requests as merge commits.
   - The pointer still needs one condition on how this pull request merges. Commit 38c2ac65 (or the last commit that holds the notes, as I ruled) stays in main's history only through a merge commit. A squash or rebase merge leaves it on the pull request's ref alone, and that ref goes when the branch is deleted.
   - The pull request text carries one line for the merge check: "Merge by merge commit, never squash or rebase: STATUS and five Rust comments point at commit <full SHA> on this branch." Whoever merges confirms it before merging.
   - This is a condition of this pull request's merge, not a new rule. It is mine to set, and it asks nothing of Mustafa.
   - My earlier ruling stands: point at the removal commit's parent, not 38c2ac65, because part 2 changes notes.

2. **More git slips, to tell Mustafa plainly in one line of the close message.** All were read-only, and none did harm or was refused:
   - the builder: 4 (the fourth, just before 03:31, was a `git diff --stat` at the end of one shell call behind `node` and `grep`);
   - the collection agent: its own, as reported before;
   - the docs-keeper agent: 2 (its notes file, line 63: git behind other programs in two calls);
   - mine: 4, named in my report.
   - It needs no decision. His interim rule ("git and gh always start their own command, with no other program in front of them") has no read-only exception, so he hears of each slip.

Notes updated: /home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4c-soldier/advisor-close-look.md

**Decisions needed:** unchanged: BRANCH-4D only, as worded in my report (before 4d's first push, not the close).

**For Mustafa:** nothing now.
