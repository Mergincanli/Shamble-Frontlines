# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and one run script)
Updated 2026-12-01 20:22 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` (`spikes/netcode-proof/crates/judge/`, `marks/`) right for the netcode proof test's runs, and build
B3, the container runner for PM-0001-30 (both real transports), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: f6beb0d45a47e77bb6abaf0ea2897cf17057c39d (the follow-ups), on the netcode head fb89b68c.

## Done
- Part a 0e0f6547, part b 72651a3c, the one-way delay read c56afd07: all merged by the netcode chat (26 and 27 Nov).
- The follow-ups of the two merge reviews (M1, L1-L4, T-6 to T-9), f6beb0d4, closed and handed off on 1 Dec: 36 added
  lines; 136 judge tests; five planted defects each fail a named test (the commit message pairs them: the lasting
  record; the output file is under `.gate/notes/`, not in git); `check.mjs` whole: all 13 steps pass (after
  `npm ci` in `ops/browser`, as its ops step asks); GitHub's gate, smoke and toolchain green; the test-engineer's
  one read APPROVE WITH FINDINGS (four Lows); the advisor agent's APPROVE of the head. marks.json untouched.
- Left by the rule that a Low causes no push (for the netcode lane, or this lane's next change):
  1. `tests/engine.rs:1847-1852`: `|| c > a` in place of `|| left` passes every test. Add the case
     `session_run(&[5,6,7,8,9,10], &[7,8], &[("admit",5,"room")])`, whose reason must end "(no session_end records
     that it left)" (text traced by the reviewer, not run).
  2. `tests/engine.rs:1841-1846`: a stop taken over hashed room ticks passes. In that case, also remove the hashes
     of ticks 11 and 12, so the stop rests on bare tick records.
  3. The plant runner prints test names only: let it print each failure's `panicked at file:line`.
  4. Nit: the late-start case sits in a test named for the stop guard; give it its own test function.
- Older items left with their homes: the name of the marks.json part "L2 P0 (the real path, recorded)" (his: the
  readings change before R5); the tail rule's two open edges (the room log writer's brief, U6d).

## Next
1. B3: stopped on B3-SCOPE below. No plan and no file before his answer. Facts: `.checkpoints/netcode-judge/b3-facts.md`.
2. The notes folder `.checkpoints/netcode-judge/` gets nothing new; it leaves the tree at PR 40's close at the latest.

## Rules that bind every step
- Fence: `spikes/netcode-proof/crates/judge/`, `spikes/netcode-proof/marks/`, one new `ops/runs/c-*.mjs` (B3), notes.
  No number in marks.json changes, no new dependency, nothing under `.github/`, `.claude/`, `tools/`, no CLAUDE.md.
- Agents: Opus 5.5 at xhigh, at most 2 at a time; their notes under `.gate/notes/netcode-judge/` (git-ignored).
- Shell writes name every written file by its full literal path, or use Write and Edit (his rule of 27 Nov). git
  starts its own command (no `git -C`, no `git checkout`). `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- Checks from `spikes/netcode-proof/`: `cargo test -p npt-judge --locked --no-fail-fast`, clippy with `-D warnings`,
  `cargo fmt --check`, `--check-marks`; from the root `node spikes/netcode-proof/check.mjs`.
- When waiting on him: the full question in this card, pushed, and named with its commit where he reads it.

## Open questions for Mustafa
**B3-SCOPE (asked 1 Dec): who builds what PM-0001-30's container run needs before a run script can exist?**
- Found (b3-facts.md, main claims checked by hand): the hand-over says B3 is one new `ops/runs/c-*.mjs` that "waits
  for nothing". But no program can replay a recording over the real WebTransport or WebSocket today: `npt-bots` is a
  stub (`crates/bots/src/bin/npt-bots.rs:3-6`), `npt-load` plays live clients only, `npt-lab`'s pre-check replays
  in-process on simulated time (`crates/lab/src/precheck.rs:1-4`). The real server's room log writes no state hash
  per tick and no late-command counter, which the mark's check and validity rule read, and it stops on wall time.
- The netcode lane's own ruling planned that replay as Rust in npt-lab (`advisor-u6-brief.md:47-49`, `:339-341`).
- Size: about 950-1,150 lines of Rust in `crates/server/` and `crates/lab/` (outside my fence), then a script of
  about 230-280 lines. Why it matters: R3 on Sun 13 Dec counts on this run.
- Options: (a) the netcode lane builds the Rust parts after R1, I write the script after them; (b) he widens my fence
  to those Rust parts (files named by the netcode chat), I plan and build them now on my branch with the script;
  (c) the mark's container run moves past R3. My recommendation: (b): the netcode lane is on R1 this week.
**NOTES-FOLDER:** when the old notes folder leaves git: (a) at PR 40's close [recommended; the advisor agent's lean
too]; (b) now, in one commit.
