# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-02 12:20 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: 54ddb5e2b1e5af778e28453f69ff9802e1a68c85 (the judge's `all-ran`; before it b9619329:
  B3 parts A, B, E, C, S), on netcode head fb89b68c
  (its branch has only notes commits since: no code under spikes/netcode-proof/ changed, checked 2 Dec).
- The plan, one notes file by his PLAN-HOME (b): `.checkpoints/netcode-judge/plan-b3.md` (sections 1-13).

## Done
- The judge's follow-ups, f6beb0d4: handed off on 1 Dec; his Advisor checks that exact commit after R1's run.
- B3 step 2, each part its own commit: A 545dab98 (221 lines), B 0ec0d0ef (380), E 55fb531f (69), C ea41cbca (130),
  S b9619329 (5): 805 lines. Approved by him on 2 Dec, with the plan's 1,215 lines of Rust and the run script's plan.
- The whole check on b9619329: 12 of 13 steps. `ops` fails on one test by design: the netcode lane's
  `ops/tests/r1sh.test.mjs:253` pins the room's `Settings` at 40 fields (now 46). His SETTINGS-PIN (a): the netcode
  chat changes the number at the take-in; the hand-off says 12 of 13 and names that test.

## His decisions of 2 Dec (his words are in the chat; never retyped at length)
- RUN-COUNTS (a): the validity rule `all-ran` beside `late-zero`, as worded in plan-b3.md section 12; `late-zero`'s
  line word for word; no number changed. FIFTH-FIELD (a): `recording_commands_count`; he asks the netcode chat.
- RERUN (a): fixed before the first counted go; every go's logs kept. RESULTS-HOME (b): the folder once the netcode
  chat names it; no counted go before its answer. The run script: go after part D, stop 300. Build stop 1,500.

## Next
1. Done 2 Dec: the judge's `all-ran` rule, one commit, 54ddb5e2 (229 lines, 48 of them fixture lines; 137 judge
   tests; marks.json sha256 f657b8ca...67264, its validity list only). It comes out whole (a revert of that commit)
   if the netcode chat refuses the two extra counts or the fifth header field; RUN-COUNTS then goes back to him.
   Size, counted both ways until he answers ALL-RAN-SIZE: B3 alone 805; with the rule inside 1,034 (then part D
   takes it to about 1,440 and the 1,500 stop falls inside the run script: stop there and tell him).
2. Waits for his paste of the netcode chat's answer: part D (`crates/lab/src/precheck.rs`), the extra fault id for
   the late-command bite run's header, the fifth header field in the server, the results folder's name.
3. Part D (plan 405, stop 527): `npt-lab netreplay`; one Input a snapshot tick; wait for an Open link before the
   first step; its tests take the late and the refused case cut from B. Then the run script, then one review pass
   (netcode-architect with the Rust points, security-auditor, test-engineer), one fix pass, the checks, the advisor
   agent's read, and a hand-off naming what goes beyond the netcode chat's answer and that `TickRow` sits at
   clippy's size limit.

## Rules that bind every step
- Files: only those the netcode chat's answer names, `crates/judge/`, `marks/`, one `ops/runs/c-*.mjs`. No Cargo
  file, no kit file, no number in marks.json. A part past 1.3 times its plan stops. Nothing loosened to fit.
- Agents: Opus 5.5 at xhigh, at most 2 at a time; notes under `.gate/notes/netcode-judge/` (git-ignored).
- Shell writes name every written file by its full literal path, or use Write and Edit. git and gh start their own
  command. To him: at most 15 lines a message. `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- Checks from `spikes/netcode-proof/`: `cargo test -p <crate> --locked` (npt-server also with `--features bites`),
  clippy with `-D warnings` on both builds, `cargo fmt --check`; from the root `node spikes/netcode-proof/check.mjs`.
- Scratch left in place: the worktree `.gate/b3-base` (fb89b68c, one throwaway test) and `.gate/b3-base-target`:
  the guard refused their removal on 2 Dec; not worked around.

## Open questions for Mustafa
- None blocking. With the netcode chat (he asks it): precheck.rs's visibility; the two extra counts per tick; the
  decoder site of the wallclock bite and the settings' way into the core in tick_loop.rs; the extra fault id; the
  fifth header field; the results folder; the pinned field count.
