# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-03 18:40 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: 66ade630ba7d1a8d3d31ec5833c9c42674a6a0c9 (B3 part D), on netcode head fb89b68c (no code
  under spikes/netcode-proof/ changed on its branch since: checked 2 Dec).
- The plan, one notes file by his PLAN-HOME (b): `.checkpoints/netcode-judge/plan-b3.md` (sections 1-13).

## Done (every Rust part of B3 is built; each its own commit)
- A 545dab98 tick hash and three command counts, off by default (221 lines). B 0ec0d0ef settings, four header
  params, the fixed last tick, the twin test at the binary (380). E 55fb531f the wallclock bite (69). C ea41cbca
  `crates/bots/src/links.rs` (130). S b9619329 SERIES rows (5). 31ef2cac the fifth header field
  `recording_commands_count`; 1ee1c044 takes the late-command id back out of the server (see FAULT-ID-HOME).
  D 66ade630 `npt-lab netreplay` (527; plan 405, at its stop). By git since f6beb0d4: 1,354 lines of his 1,500.
- The judge's `all-ran` rule, 54ddb5e2 (229 lines, counted apart by his ALL-RAN-SIZE): the whole piece 1,583.
- The follow-ups, f6beb0d4: handed off 1 Dec; his Advisor checks that commit after R1's run.

## Next
1. STOPPED: no run-script line and no review before his "go" and block 2 (BUILD-STOP), which a note he pasted on
   3 Dec says is not yet pasted. The script (`ops/runs/c-b3-pm-0001-30.mjs`, plan about 250, stop 300) does not fit
   in the 146 lines left under 1,500. R1 moved to Fri 4 Dec (board): nothing lands before R1 and his word anyway.
2. Then: the script (plan-b3.md section 12; RERUN (a) fixed; results in `results/c-b3-pm-0001-30/`, his
   RESULTS-HOME (b) and the netcode chat's item g); one review pass (netcode-architect with the Rust points,
   security-auditor, test-engineer: it reads every line of 54ddb5e2 too), one fix pass, `check.mjs` whole, GitHub's
   checks, the advisor agent's read, the hand-off.
3. The hand-off names: what goes beyond the netcode chat's first answer (the two extra counts, the decoder site, the
   settings' way into the core: its yes of 2 Dec, items a and c); `TickRow` at clippy's size limit; the whole check
   at 12 of 13 until the netcode chat changes `ops/tests/r1sh.test.mjs:253`'s pin (40; the room's Settings now
   holds 47 fields); part B's cut cases now in part D's tests; no room-log guard in netreplay (the judge reads it).

## Rules that bind every step
- Files: only those the netcode chat names (1 and 2 Dec), `crates/judge/`, `marks/`, one `ops/runs/c-*.mjs`,
  `results/c-b3-pm-0001-30/`. No Cargo file, no kit file, no number in marks.json. Nothing loosened to fit.
- Sizes: a part past 1.3 times its plan stops; the build (A to E, S, the script) stops at 1,500; in every report
  both numbers: the build against 1,500, and the whole piece with the rule.
- Main model Opus 5.5 by his /model of 3 Dec (session at max); commit trailer "Co-Authored-By: Claude Opus 5.5".
  Fable 5.2 is only the advisor tool, an extra whose advice cannot be read back: the advisor agent's reads stay.
- Agents: Opus 5.5 at xhigh, never max, at most 2 at a time; notes under `.gate/notes/netcode-judge/` (ignored).
- Shell writes name every written file by its full literal path, or use Write and Edit. git and gh start their own
  command. To him: at most 15 lines a message. `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- Checks from `spikes/netcode-proof/`: `cargo test -p <crate> --locked` (npt-server, npt-lab also with `--features
  bites`), clippy with `-D warnings` on both builds, `cargo fmt --check`; from the root `check.mjs` whole.
- Formatted Rust here is tall (one field a line): size a part by formatted lines, tests about twice the draft.
- Scratch left: worktree `.gate/b3-base` and `.gate/b3-base-target` (the guard refused their removal).

## Open questions for Mustafa (asked 2 Dec)
- **BUILD-STOP:** the build stands at 1,354 of 1,500; the run script needs about 250. (a) the stop moves to 1,700
  for the script alone, its own stop of 300 kept [my recommendation]; (b) the stop holds: I stop at 1,500 and say
  what is left; (c) he names what to cut.
- **FAULT-ID-HOME (corrected 3 Dec):** the netcode chat's item f ("listed with the server's others") collides with
  its own deps rule (`check.mjs` `biteHomeProblems`, u4-build-plan.md section 4.14: an id lives only in the crate
  that plants it, here npt-lab). My (b) of 2 Dec, an id passed as a setting, slips past that scan without meeting
  the rule and widens the server's own refusal (main.rs:358): withdrawn. The netcode chat decides which gives:
  (a) a named one-id exception in its rule, with a test; or (c) no late-command run in this container (the same
  question returns at R3). Until then the script is built without that run, and the id is listed nowhere.
