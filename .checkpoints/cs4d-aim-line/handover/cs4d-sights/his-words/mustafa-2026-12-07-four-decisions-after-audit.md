# Mustafa, 7 December 2026: his four decisions after an outside audit (SMALL-FIX, LOW IDS, STATUS and REPO_MAP, CI), for Builder V8

_Copied by script from the chat's transcript (session_01WLuqnstfUgdTnmPzWo9F4y), never retyped: the message typed by him during a running turn, of 2026-12-07T13:41:50.837Z (uuid fe119116-e4e9-4733-b913-714950462ee4, its command f610f177-8430-4128-bf49-de9c78649763), its text whole (7179 bytes, sha256 b4082690c3572d849e87afc95070ffd2f816e9be75df1c2260e4d6e9e83efc51), the same bytes as the queue's own copy; it came with 0 image(s), which are not in this file._

---
FROM MUSTAFA: MY FOUR DECISIONS OF 7 DECEMBER AFTER AN OUTSIDE AUDIT

Written with my Advisor. Once I paste it, it is my instruction.

An outside audit of the last five merged pull requests (#102 to #107) reached me today. My Advisor checked its facts against main (1df65f7e) and put four decisions to me. My answer, typed in my Advisor's chat on 7 December 2026, 14:13 Amsterdam, unchanged between the two rows of equals signs:

====================
Answer to the prompt before this one:
Yes to all four recommendations (DOCS-DIET, SMALL-FIX, BENCH-FREEZE, CI-DIET), plus the 5 bug fixes riding in each lane's next PR (include readout.ts:82's throttle timestamp drift alongside #106's loop fix in lane 3), with three tightenings:

1. DOCS-DIET: Put an explicit byte cap on STATUS.md (at most 6 KB, normal line lengths — never stuff paragraphs onto single lines again). Also slim REPO_MAP.md in the same PR back to a compact path + one-line description index (target under 25 KB, no PR history in rows) so startup tokens actually drop from 120k and REPO_MAP stops conflicting across lanes. Each builder reads STATUS.md and its own lane's status file, not every other lane's.
2. SMALL-FIX: Approved (real defects <= 15 changed lines fixed in the one fix pass, no second round). Also stop carrying cosmetic/wording Low IDs across PRs in status files: if a Low is not a real defect, leave it in the PR review comment and drop its ID.
3. CI-DIET: Include changing `on: push:` to `branches: [main]` in `toolchain.yml` and `gate.yml` so PR pushes stop running two 20-minute runs per push (keep `pull_request` as-is, and keep no-cache and the network cut). Do CI-DIET right after respawn merges alongside DOCS-DIET, rather than waiting for the first server run — unless a hard hold currently blocks `.github/` edits (if so, tell me why in one line).
====================

What it answers, word for word from my Advisor's message of 14:06 Amsterdam:

====================
- Five bugs are real. All sit in development-only code and none reaches a player: extra repair bots get paid for healing nothing (#107), the model checker passes a bad matrix (#103), a crashed scene keeps its timer running (#104), a place number over 255 wraps around and a test expects that (#105), and the level tool's 3D view never goes quiet (#106, already recorded but not fixed, by rule).

**Decisions needed**
1. **DOCS-DIET**, stop the STATUS collisions. Recommended: STATUS becomes a short dashboard, its line 3 history goes (git has it), each lane gets its own status file, and LOOP_V2 is cleaned in place while DECISIONS keeps your words. One docs pull request after respawn merges. Other options: after the first server run, or leave it.
2. **SMALL-FIX**, fix instead of track. Recommended: a real defect of at most 15 changed lines is fixed in the one fix pass, whatever its severity. Still one pass and no second round. This changes your Medium rule of 28 November. Other option: keep it.
3. **BENCH-FREEZE**, the economy bench. Recommended: finish the page, since it is the only visible payoff of what is merged. Drop the separate leftovers pull request and fix the two real bugs inside the page. Then no new bench work: the next economy work wires the rules into the real game. Other options: stop now without a page, or go on as planned.
4. **CI-DIET**. Recommended: after the first server run, docs-only changes skip the 20 minute run and the v2 tests become a required check. Cache and network cut stay. Other options: now, or leave it.

The five bugs ride in each lane's next pull request once you answer.
====================

WHAT THIS MEANS FOR YOU

1. None of the five bugs is in lane 1. Nothing changes in the aim line's plan, its order or its stop line.
2. Paragraphs A to E below hold from now on, in the aim line's close too.

A. SMALL-FIX, from now on, in every step's one fix pass. A real defect that takes at most 15 changed lines is fixed in that pass, whatever its severity. The 15 lines count the fix itself, added plus removed; the test that proves it comes with it and is not counted. Still one pass and never a second round: such a fix gets no new review, and the fix of a High still gets the one look by the reviewer who found it. A real defect that needs more than 15 lines goes as before: Critical and High are fixed; in the Rust core, the netcode and security a Medium rides along; everywhere else a Medium, and a Low that is a real defect, is one line in your lane's status. This changes my Medium rule of 28 November (MEDIUM-RULE (a)) and CLAUDE.md's step 5. The rule files follow after the first server run. Until then, give your reviewers and your advisor agent this paragraph in their prompts as my word of 7 December.

B. LOW IDS. A Low that is not a real defect (wording, polish, a nit) gets no id and no line in any status file. It stays in the review's own text: put it in your card's pull request text under "Lows, not carried", which my Advisor posts with the pull request. That is its last mention. A security finding stays listed at every severity, as before.

C. STATUS AND REPO_MAP. A separate chat rewrites both right after the rules lane's respawn step (8b-2) merges: docs/STATUS.md becomes a dashboard of at most 6 KB, each lane gets its own status file under docs/status/, and docs/REPO_MAP.md becomes a short index. Until my Advisor posts MAIN MOVED for that change, keep your own changes to those two files as small as you can, and do not prune them yourself. At your first main-in after it: take main's version of both; put your branch's own open lines into your lane's status file, one line each and none over 160 characters; add a row to REPO_MAP only where the new map's header asks for one. From then on you read STATUS.md and your own lane's status file at a start, after a compaction and at a main-in, not the other lanes' files. Your pull requests change your lane's file, and STATUS only where its header says so. Where CLAUDE.md or an agent file says STATUS holds a change-set's lines, your lane's file stands for it: say so in your reviewers' and your advisor agent's prompts.

D. CI. A change to CI follows, also right after 8b-2: runs start on pull requests and on main only, and a docs-only change skips the 20-minute run. Once it is on main and you have taken main in, a push to your branch starts a run only while a pull request is open. My Advisor then opens a draft pull request for your step when you post your first pushed commit on the board, and it posts that rule on the board the day the change merges. Nothing changes for you before that post.

E. You record none of this in docs/DECISIONS.md. The chat that makes the CI and docs changes records it once.

Standing lines: git and gh always start their own command, with no other program in front of them. In a shell command, spell out every file you write with its full path. No variable, substitution or wildcard in the name of a file that is written, moved, copied or deleted, or use the Write and Edit tools. Change a file with the Edit or Write tool, never with sed -i; one written file per shell command. Messages to me: at most 15 lines, only what I must do or decide.
