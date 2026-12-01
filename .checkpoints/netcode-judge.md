# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-01 22:30 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: b961932919314a19318e92d6b54131d9cbbbf6ba (B3 parts A, B, E, C, S), on netcode head fb89b68c.
- The plan (his PLAN-HOME (b)): `.checkpoints/netcode-judge/plan-b3.md`, committed at 01a1dbde. Approved by him.

## Done
- The judge's follow-ups, f6beb0d4: handed off on 1 Dec; his Advisor checks that exact commit after R1's run.
- B3 step 2 (his word of 1 Dec evening; the netcode chat's answer names the files), each part its own commit:
  A 545dab98 the hash and three command counts per tick, off by default (221 lines; plan 180).
  B 0ec0d0ef the settings, four header params, the fixed last tick, the twin test at the binary (380; plan 300).
  E 55fb531f the wallclock bite in the binary's bites build (69; plan 80).
  C ea41cbca `crates/bots/src/links.rs`: `NetLinks::wt`/`ws`, `pin_from_hex`, `read_tokens` (130; plan 100).
  S b9619329 the SERIES.md rows (5). Total 805 of the plan's 668 for these parts.
- Proven: with the settings absent the tick record is byte for byte the build at fb89b68c's; over the real
  transports the binary's twins log the same hash on all 180 ticks (178 commands sent, 178 accepted, 0 late, 0
  refused); with the bite the WebTransport run differs from its WebSocket twin on all 90 measured ticks.
- Found: the room's I/O step passes 2 Inputs a tick per connection and drops the rest uncounted by the room
  (pump.rs's Input bucket): a replay client sends one Input a snapshot tick and waits for an Open link before its
  first step (the endpoint sends its Join once).

## Next
1. Part D (`npt-lab netreplay`, plan 405, stop 527) waits: `crates/lab/src/precheck.rs` is not named by the netcode
   chat; Mustafa asks it on Wednesday. No D code before his paste of its yes. D takes the two cases cut from B's
   twin test at its stop: a late command and a refused one, counted over the replay (seen once at the binary: 4, 1).
2. Meanwhile, no code: the run script's plan (`ops/runs/c-b3-pm-0001-30.mjs`, about 250), which brings him the
   exact marks.json check and wording for RUN-COUNTS (b) before anything is written, and the RERUN rule.
3. Then: one review pass (netcode-architect with the Rust points, security-auditor, test-engineer), one fix pass,
   `check.mjs` whole, GitHub's checks, the advisor agent's read, a hand-off naming what goes beyond the netcode
   chat's answer (the two extra counts; the decoder site and the settings' way into the core in tick_loop.rs).
4. Size watch: D at its plan gives about 1,215 of his 1,150-line plan, and 1,465 with the script against his build
   stop of 1,500. Tell him in the next report.

## Rules that bind every step
- Files: only those the netcode chat's answer names (his paste of 1 Dec evening), `crates/judge/`, `marks/`, one
  `ops/runs/c-*.mjs`. No Cargo file, no kit file, no number in marks.json. A part past 1.3 times its plan stops.
- No pass mark, test or measuring check is loosened or reworded to fit. Fable 5.2 at extra high builds step 2.
- Agents: Opus 5.5 at xhigh, at most 2 at a time; notes under `.gate/notes/netcode-judge/` (git-ignored).
- Shell writes name every written file by its full literal path, or use Write and Edit. git and gh start their own
  command. To him: at most 15 lines a message. `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- Checks from `spikes/netcode-proof/`: `cargo test -p <crate> --locked` (npt-server also with `--features bites`),
  clippy with `-D warnings` on both builds, `cargo fmt --check`; from the root `node spikes/netcode-proof/check.mjs`.
- Scratch: a base worktree `.gate/b3-base` at fb89b68c (holds one uncommitted throwaway test): remove at the end.

## Open questions for Mustafa
- **RECORDINGS, his condition:** each of the three is 9,000 ticks at 30 a second: 5 minutes (10 s warm-up + 290 s);
  SS-P0-s4 and SS-P2-s1 are scene SS, ES-P3-s2 scene ES; 48 clients each. Say it in the next report.
- **With the netcode chat (he asks on Wednesday):** the two extra counts per tick; precheck.rs's visibility change;
  the decoder site of the bite and the settings' way into the core, outside the lines it named in tick_loop.rs.
