# Card: ci-diet (then docs-diet)

**Goal.** Mustafa's two clean-ups of 7 December, one after the other.
1. cs/ci-diet: `push` runs only for main in `.github/workflows/toolchain.yml` and `gate.yml`; a docs-only change
   skips toolchain's long work inside the job, failing closed; his answer of 7 December recorded in
   `docs/DECISIONS.md` by script; one dated line with his CI-DIET words in the build plan's CI row.
2. cs/docs-diet: STATUS at most 6,000 bytes, one status file per lane under `docs/status/`, REPO_MAP under
   25,000 bytes, DECISIONS' entries of 29 November to 2 December moved whole to `docs/archive/`.

**Branch.** `claude/wizardly-allen-r3jknt` (the only branch this session may push), standing in for `cs/ci-diet`,
then `cs/docs-diet`. Started from main `1df65f7e`; main `3601476d` (8b-2, #108) merged in as be080c2.

**Last pushed commit.** 5a331e45 (part 1 of the code); this card's commit follows it.

**The exact text, beside this card** (his go names them): `.checkpoints/ci-diet-github.diff` (toolchain.yml 45
changed lines, gate.yml 1; gate.yml's comment lines 1-3 go stale and stay), `ci-diet-hosting.diff` (preview.mjs 35,
preview.test.mjs 108, the runbook 4) and `ci-diet-test.diff` (the docs-only test, 220 lines, committed with the
workflow edit, never before: without the step it fails). All three leave the tree before READY.

**Done.** Plan revision 1: the advisor agent's APPROVE, 12 conditions; its preview addendum: APPROVE, 6 conditions,
written in. Preview tests 193 of 193 (red first 191). The docs-only test 9 of 9; 5 broken copies of the step each
fail it. The DECISIONS script ready (`--main` has no default). No routine step reads a branch's push run.

**His go (typed in this chat, 7 December, 18:58 Amsterdam).** The three diffs beside this card at 50379c5, the
hosting script, CI-MAIN (a): the skip on pull requests only, main running everything on every push (its runs cancel
each other, toolchain.yml:23-25), and READY-GAP (a): his Advisor marks the draft ready before the builder's last
push, with (b), a re-run of that head's `toolchain` run, when it was marked ready after the last push. His go is
quoted whole, by script, in the CI-DIET entry. PREVIEW-FIX (b) inside this change-set; MEDIUM-REF (a).

**Size.** CI-DIET counts 449 changed lines: toolchain.yml 45, gate.yml 1, the hosting files and runbook 147, the
docs-only test 220, DECISIONS 25, the build plan 2, STATUS 2, REPO_MAP 7. Stop line 480 (his Advisor's CI-SIZE (a),
the preview fix inside); ask before passing it. CUTOVER (a) is in the docs diet's plan.

**Part 1 pushed, 5a331e45** (the stop hook asked for a commit and push; the test waits out of the tree for its
step): the hosting files and runbook (each hunk at its line), DECISIONS (+25, verify OK), the plan line, STATUS line
12, three REPO_MAP rows. Gate PASS (smoke on Chromium 1243 aliased as 1194 in scratch), hosting tests 193 of 193,
map check OK. Its push runs, on the old workflow, green: toolchain 47887635562, gate 47887635408 (before-runs).

**Next, part 2.** Main in first (9f03a931, #109; his Advisor's trial merge clean), while the branch changes no
protected file; the two workflow edits in Accept edits or Manual mode, the guard asking him (asked of him; the
session is in auto mode); the test copied back (equal to its diff at 50379c5; red without the step) with its map
row; the client suite and the gate; commit and push; E1 on part 2, no skip marker (no push runs; before: c9d6175's
runs 47850084855 and 47850084787, and part 1's); the draft (E2: "not docs-only", every step runs; its preview run
uses main's old script). After the merge a push run reads the pushed commit's workflow (GitHub docs, Workflows,
"Workflow triggers"), so other lanes keep push runs until they take the new main in: told to his Advisor.

**Docs diet (planning; its own card once the CI diet merges).** Real counts at 3601476d, old lines 5-100 but line 3
and rows 17-24: 921 ledger rows (1,073 tokenizer rows, 125 added), each once; 373 open items kept: lane 1 109,
kit 191, lane 2 21, rules 10, lane 3 6, netcode 5, picture 2, STATUS 8, and 21 for the decision drafts (old line 50).
Lane 1 and kit cannot fit 10,000 bytes at one line each (measured 11,929 and 19,837 before a header): his Advisor's
LANE-FIT (a) caps them at 15,000 and 25,000; DRAFTS-HOME (a) adds docs/status/drafts.md (10,000). Security and guard
drops re-read at their lines; SEC-L2-1 closed (67a3669b, #95). The compact map drafted: 18,334 bytes, 161 rows; an
offline copy of the map check passes. Size about 2,000 changed lines (archives 732, status files about 430, the
STATUS, REPO_MAP and DECISIONS rewrites 847); stop line asked (DOCS-SIZE), 2,600 proposed. Plan revision 1: the
advisor agent's APPROVE, 13 conditions written in (High: no-id items into the ledger, all that waits on him in
STATUS, four ledger rows, file 3's header, tier 1 on his go); condition 4 done. Its head: docs only (E3).

Board add-on: active.
