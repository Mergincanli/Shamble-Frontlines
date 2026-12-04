# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-04 18:45 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: a9a85944333c4dcc0f32a74dd8c846b13862797a (the kind-3 test and the guard rider), on
  netcode head fb89b68c. The hand-off of 16:15 reported fee05e8b.
- The plan, one notes file by his PLAN-HOME (b): `.checkpoints/netcode-judge/plan-b3.md` (sections 1-15).

## Done (every part of B3 is built; each its own commit)
- A 545dab98 (221 lines), B 0ec0d0ef (380), E 55fb531f (69), C ea41cbca (130), S b9619329 (5), the fifth header
  field 31ef2cac, 1ee1c044 (the late-command id out of the server again), D 66ade630 (527): the build at 1,354.
- The judge's `all-ran` rule 54ddb5e2 (229 lines, counted apart); the follow-ups f6beb0d4 (handed off 1 Dec).
- The run script 074c79b8 (290 lines), the review pass (three reviewers, no Critical, no High) and the one fix pass
  fee05e8b (the script alone, 296 of its 300): the build at 1,650 of 1,660, the whole piece 1,879. Left, each with
  its home: plan-b3.md section 14.
- At fee05e8b: the short set (6 measured runs count, hashes equal pairwise on all 600 ticks, the C part PASS; the
  fault run 101,594 refused); GitHub green; the advisor agent's APPROVE as a report (section 15).

## His decisions of 4 Dec (block 2 of 3 Dec, pasted again)
- BUILD-STOP: the build's stop moves from 1,500 to 1,660 for the run script alone (its own stop 300); nothing else
  may use the new room. Build the script, then one review pass, one fix pass, the hand-off.
- FAULT-ID-HOME stays the netcode chat's; the script is built without the late-command run. Trailers name no model.
- WALLCLOCK-COPIES (a), his words: "go with your recommendation" (4 Dec, 15:03 UTC): the netcode chat moves the
  fault's site in its `pump.rs` (one wall-clock read per sequence, the ring keyed by the full sequence spanning at
  least the redundancy cap plus L, the bitten aim kept in the map); `all-ran` stays word for word.
- KIND3-ROOM (a), his words: "KIND3-ROOM a" (4 Dec, 17:21 UTC): the kind-3 test may use 5 lines of the room.

## Next
1. Done 4 Dec: the netcode lane's crash test failed full checks 1 and 2, passed 3 and 4; 0 of 292 runs between, head
   and base (section 15). The hand-off of 16:15: a report, on the advisor agent's three conditions.
2. The armed run (16:12:59, a real cache drop): base first, 4 of 4 pass. The netcode chat recorded the updated hand-off
   (his paste): pump.rs, then FAULT-ID-HOME, after R1. The servers build release programs only: no tests run there.
3. a9a85944: the kind-3 test (+5 lines; the build 1,655 of 1,660, the whole piece 1,884) and the guard rider (line
   112, 296 lines). fmt, clippy, npt-server tests, both builds: pass; the short set: 6 measured count, the fault run
   VOID by the guard; check 4: 12 of 13 (the ops pin); GitHub passing (section 16). The advisor agent: APPROVE, no
   conditions; the hand-off's update sent to him about 18:10 UTC. B3 then waits for R1, the take-in and his word.

## Rules that bind every step
- Files: only those the netcode chat names (1 and 2 Dec), `crates/judge/`, `marks/`, one `ops/runs/c-*.mjs`,
  `results/c-b3-pm-0001-30/`. No Cargo file, no kit file, no number in marks.json. Nothing loosened to fit.
- Sizes: a part past 1.3 times its plan stops; the build stops at 1,660 (the new room is the script's alone); every
  report gives both numbers: the build against 1,660, and the whole piece with the rule.
- The session's model and advisor tool: as he set them on 4 Dec, until Sunday. The advisor tool is an extra whose
  advice cannot be read back: the advisor agent's recorded reads stay. Agents at xhigh, never max, 2 at a time.
- Commit trailers name no model: "Co-Authored-By: Claude <noreply@anthropic.com>" plus the Claude-Session line.
- Shell writes: every written file by its full literal path, or Write and Edit; git and gh start their own command.
  `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- His words of 4 Dec, 19:15 (block of 19:17): questions and ready lines go to his Advisor, not to him; to him only his
  point-5 items, a model switch or a guard question, in one line. Check-ins hourly (a scheduled task, minute 42 UTC).
- Checks from `spikes/netcode-proof/`: `cargo test -p <crate> --locked` (npt-server, npt-lab also with `--features
  bites`), clippy with `-D warnings` on both builds, `cargo fmt --check`; from the root `check.mjs` whole.

## Open questions
- **FAULT-ID-HOME:** the netcode chat's to decide (his word of 4 Dec); until then no late-command run.
