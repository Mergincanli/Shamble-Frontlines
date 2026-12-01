# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and one run script)
Updated 2026-12-01 19:45 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). The board add-on is active.

## Goal
Keep `npt-judge` (`spikes/netcode-proof/crates/judge/`, `marks/`) right for the netcode proof test's runs, and build
B3, the container runner for PM-0001-30 (both real transports), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: f6beb0d45a47e77bb6abaf0ea2897cf17057c39d (the follow-ups), on the netcode head fb89b68c.

## Done
- Part a 0e0f6547, part b 72651a3c, the one-way delay read c56afd07: all merged by the netcode chat (26 and 27 Nov).
- The follow-ups of the two merge reviews (M1, L1-L4, T-6 to T-9), f6beb0d4: 36 added lines, 136 tests pass, five
  planted defects each fail a named test (output `.gate/notes/netcode-judge/plants-followups.txt`, not in git),
  marks.json untouched (sha256 a41ee583...ea24f2). Plan: `.checkpoints/netcode-judge/plan-followups.md`.
- B3's facts sheet: `.checkpoints/netcode-judge/b3-facts.md` (every claim with file:line).

## Next
1. The follow-ups: the test-engineer's one read (notes `.gate/notes/netcode-judge/review-followups-test.md`), a fix
   pass only for a Critical or High, `node spikes/netcode-proof/check.mjs` whole, GitHub's gate, smoke and toolchain
   on the code commit, the advisor agent's read of the head, then a hand-off of 10-15 lines.
2. B3: stopped on B3-SCOPE below. No plan and no file before his answer.
3. Left with their homes (not mine now): the name of the marks.json part "L2 P0 (the real path, recorded)" (his: the
   readings change before R5); the tail rule's two open edges (the room log writer's brief, U6d).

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
- What I found (b3-facts.md, its main claims checked by hand): the hand-over says B3 is one new `ops/runs/c-*.mjs`
  that "waits for nothing". But no program can replay a recording over the real WebTransport or WebSocket today:
  `npt-bots` is a stub that exits 2 (`crates/bots/src/bin/npt-bots.rs:3-6`), `npt-load` plays live clients only, and
  `npt-lab`'s pre-check replays in-process on simulated time (`crates/lab/src/precheck.rs:1-4`). The real server's
  room log writes no state hash per tick and no late-command counter (`crates/server/src/tick_loop.rs`), which the
  mark's check and its validity rule read, and it stops on wall time, so two twin runs would hash different ticks.
- The netcode lane's own ruling planned that replay as Rust in npt-lab (`advisor-u6-brief.md:47-49`, `:339-341`).
- Size: about 950-1,150 lines of Rust in `crates/server/` and `crates/lab/` (outside my fence), then a run script of
  about 230-280 lines (inside it).
- Why it matters: R3 on Sun 13 Dec counts on this run, and a script alone would have nothing to start.
- Options: (a) the netcode lane builds the Rust parts after R1 and I write the script after them; (b) he widens my
  fence to those Rust parts (the files named by the netcode chat), I plan and build them on my branch now, with the
  script, and the netcode lane takes it in after R1; (c) the mark's container run moves past R3.
- My recommendation: (b), because the netcode lane is on R1 this week and my lane is empty after the follow-ups. It
  needs the netcode chat's yes on the file list, so that two lanes never edit one file.

**NOTES-FOLDER:** main's rule of 29 Nov says no notes folders in git; `.checkpoints/netcode-judge/` holds his two saved
messages, plans and the facts sheet. (a) leave it until PR 40's close removes all checkpoint files, adding nothing new
[my recommendation]; (b) delete it now in one commit.
