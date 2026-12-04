# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-04 14:40 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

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

## Next
1. HELD: `check.mjs` whole failed both runs at fee05e8b on the netcode lane's crash test (`tick_loop::tests::s1_a_
   tick_thread_panic_sends_room_ended_crash_and_writes_the_crash_record_and_footer`, U6a; check 1 measured, check 2
   bites; ops on the pin, as planned). The advisor agent's condition 2: no green hand-off, the test untouched, the
   base fb89b68c compared under the same load, the logs to it. Notes: `.gate/notes/netcode-judge/flake-*` (ignored).
2. Then the hand-off, its first line WALLCLOCK-COPIES (best reading NOT-RUN), with what goes beyond the netcode chat's
   first answer (its yes of 2 Dec), `TickRow` at clippy's size limit, 12 of 13 until the netcode chat changes
   `ops/tests/r1sh.test.mjs:253` (40; Settings has 47 fields). The counted go WAITS for WALLCLOCK-COPIES.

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

## Open questions for Mustafa (asked 4 Dec)
- **WALLCLOCK-COPIES:** under `all-ran` as worded the wall-clock fault run is INVALID: the fault changes the aim again
  on each redundant copy, so the room refuses the copies (part A counts that kind; part E's logs: about 1,000 refused
  against 178 accepted, 0 in its twin), and an Invalid fault makes the whole mark INVALID. My miss in the 2 Dec plan.
  (a) The netcode chat changes the fault's site in `crates/server/src/pump.rs` (its file): one wall-clock read per
  sequence, the ring keyed by the full sequence spanning at least the redundancy cap plus L, the bitten aim kept in
  the map, with a kind-3 test (about 6 lines: his word for the room); `all-ran` word for word [my recommendation].
  (b) No wall-clock fault run here: the mark reads INVALID until (a). Dropping that kind from the count: a loosening.
- **FAULT-ID-HOME:** the netcode chat's to decide (his word of 4 Dec); until then no late-command run.
