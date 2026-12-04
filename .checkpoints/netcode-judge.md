# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-04 16:15 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: fee05e8b9f78e3fe62a93a18d20a3518fb402156 (the fix pass), on netcode head fb89b68c.
- The plan, one notes file by his PLAN-HOME (b): `.checkpoints/netcode-judge/plan-b3.md` (sections 1-14).

## Done (every part of B3 is built; each its own commit)
- A 545dab98 (221 lines), B 0ec0d0ef (380), E 55fb531f (69), C ea41cbca (130), S b9619329 (5), the fifth header
  field 31ef2cac, 1ee1c044 (the late-command id out of the server again), D 66ade630 (527): the build at 1,354.
- The judge's `all-ran` rule 54ddb5e2 (229 lines, counted apart); the follow-ups f6beb0d4 (handed off 1 Dec).
- The run script 074c79b8 (290 lines), the review pass (three reviewers, no Critical, no High) and the one fix pass
  fee05e8b (the script alone, 296 of its 300): the build at 1,650 of 1,660, the whole piece 1,879. Left, each with
  its home: plan-b3.md section 14.
- At fee05e8b: the uncounted short set (6 measured runs count, each pair's hashes equal on all 600 ticks, the C part
  PASS; the mark INVALID only by the fault run, 101,594 commands refused); GitHub's gate, smoke and toolchain green;
  the advisor agent's APPROVE on three conditions.

## His decisions of 4 Dec (block 2 of 3 Dec, pasted again)
- BUILD-STOP: the build's stop moves from 1,500 to 1,660 for the run script alone (its own stop 300); nothing else
  may use the new room. Build the script, then one review pass, one fix pass, the hand-off.
- FAULT-ID-HOME stays the netcode chat's; the script is built without the late-command run. Trailers name no model.
- WALLCLOCK-COPIES (a), his words: "go with your recommendation" (4 Dec, about 15:05 UTC; the room refused the
  fault's changed copies, so the mark read INVALID): the netcode chat moves the fault's site in its `pump.rs` (one
  wall-clock read per sequence, the ring keyed by the full sequence spanning at least the redundancy cap plus L, the
  bitten aim kept in the map); `all-ran` stays word for word. That the kind-3 test may use the room: my reading, asked.

## Next
1. Done 4 Dec: the netcode lane's crash test (`tick_loop::tests::s1_a_tick_thread_panic_sends_room_ended_crash_and_
   writes_the_crash_record_and_footer`) failed full checks 1 and 2, passed check 3 (12 of 13); 0 of 292 runs since,
   head and base: plan-b3.md section 15. The advisor agent's fresh verdict: APPROVE as a report, not a green head, on
   three conditions (section 15). The hand-off sent to him in chat, about 16:15 UTC.
2. Armed (bfp5in9v4): at the machine's next own cache drop, the crash test once per binary, base first; its first
   result to him and the netcode chat in one line before any take-in (condition 2). Nobody touches that test.
3. KIND3-ROOM asked: on his yes only, one new head: the kind-3 test (+5 lines in `b3_a_late_a_refused_and_an_accepted
   _command_each_count_in_their_tick`, the build 1,655 of 1,660) and the guard rider (the run script's line 112, the
   fault run held to refused 0, no added line), then the full cycle, every full-check run reported.

## Rules that bind every step
- Files: only those the netcode chat names (1 and 2 Dec), `crates/judge/`, `marks/`, one `ops/runs/c-*.mjs`,
  `results/c-b3-pm-0001-30/`. No Cargo file, no kit file, no number in marks.json. Nothing loosened to fit.
- Sizes: a part past 1.3 times its plan stops; the build stops at 1,660 (the new room is the script's alone); every
  report gives both numbers: the build against 1,660, and the whole piece with the rule.
- The session's model and advisor tool: as he set them on 4 Dec, until Sunday. The advisor tool is an extra whose
  advice cannot be read back: the advisor agent's recorded reads stay. Agents at xhigh, never max, 2 at a time.
- Commit trailers name no model: "Co-Authored-By: Claude <noreply@anthropic.com>" plus the Claude-Session line.
- Shell writes name every written file by its full literal path, or use Write and Edit. git and gh start their own
  command. To him: at most 15 lines a message. `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- Checks from `spikes/netcode-proof/`: `cargo test -p <crate> --locked` (npt-server, npt-lab also with `--features
  bites`), clippy with `-D warnings` on both builds, `cargo fmt --check`; from the root `check.mjs` whole.

## Open questions
- **FAULT-ID-HOME:** the netcode chat's to decide (his word of 4 Dec); until then no late-command run.
