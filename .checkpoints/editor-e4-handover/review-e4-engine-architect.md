# engine-architect, E4 final-diff review (working notes; 2026-12-09)
Diff 4265005a..b7ec36d9 -- packages/ docs/ (worktree .gate/e4). Ran: tsc page 0, tsc test 0, vitest 33 files 299 passed.

## Checked, holds
- Door: map-door.ts:7 adds readMovement (value) and :10 Movement (type); door.test 11 values, identity, NOT_THE_MOVEMENT out.
  package.json exports unchanged (./map entry, :13). No client file imports the door; player page unaffected.
- No table number in editor source (grep 0.4/1.8/0.55/1.36/3.071/0.005 in gym/table/pawn/scene3d/plan/tool: none).
  readMovement named only in document/table.ts.
- table.ts pick == readContent's: startsWith("movement/") equals slice(0, indexOf("/"))==="movement" with slash>0.
  Tie test: 0, 1, 1 renamed, 1 unreadable, 2 tables; ok-ness compared + body/gun/dead-zone equal.
  Not tied (by scope, not a defect): readContent refuses a bundle with any other broken file; tableOf ignores others.
- Direction: document/table.ts, gym.ts name only @shamble/client/map, canonical-text, ./rules.ts. view/pawn.ts names
  ../document/level.ts (type), ../document/play-copy.ts (surfaceAt), ./drag.ts (type), ./plan-math.ts: no page file.
  spawn-drag.ts is the precedent (same surfaceAt import). imports.test green.
- State owner: page (tool.ts:100-101 pawnPoint, pawnShown). Plan pulls via PlanHost.pawn(); 3D pushed in standPawn
  (tool.ts:158-161), the 3D group position the one derived copy. Every mutation of pawnShown/pawnPoint/history goes
  through standPawn (togglePawn :164, carryPawn :174, changed :239, replace :275). table set only in take (:490),
  once (main.ts:46-51 fetch once), while pawnShown is necessarily false (togglePawn guard :165).
- History: no run() in the pawn path; plan.ts:363 returns before any command; case P proves Ctrl+Z skips the carry
  and New/Gym ask nothing after drags.
- Press order plan.ts:305-308 (aim tip, handles, pawn, dot, shape); hover :408-415 same; draw :540-561.
- 3D group made once (scene3d.ts:204-213), never disposed, reset leaves it (Level3D.reset :227-240 touches batches only).
- Docs: EDITOR_V2:379 row note, REPO_MAP :155/:166-169, STATUS :26 match the code.

## Candidate notes
- Cross-lane pin: gym.test.ts:47 pins today's table [0.55, 0.005, 3.071]; tool.spec case G "0.56", case P 3.071 literal.
  A table tune by lane 1 turns lane 3's tests red with no message naming why (rerun the probe). Per plan §4; Low.
- map-door.ts:6 comment names the pawn only, not the gym. Low wording.
- pawnWords "0.8 m wide" vs plan §1 "0.80 m": test pins code's form. Low wording.

## After the advisor tool's look
- git diff --stat 3367d5df b7ec36d9: docs (EDITOR_V2, REPO_MAP, STATUS) and the card only, so step-3 code evidence covers the head.
- Cross-lane pin: the first assertion (gym.test.ts:47) names the table's three numbers, so a tune fails there by name. By plan §4; Low, no id.
- take() with bundle+table read, scene not opened: Gym/Pawn on, Check/Play off. Matches ToolPage.take's doc (tool.ts:69-70); unreachable with a build's content. Intended.
- Redraw paths for the plan view after a pawn change: togglePawn->showBar->plan.redraw; #release->#drop before carryPawn; changed->plan.show; replace->plan.reset. All schedule. standPawn tells the 3D view only.
- Not checked at source: his Advisor's four answers as EDITOR_V2:379 and STATUS:26 record them (plan header and card only).
- Verdict: APPROVE, no real defect in my focus.
