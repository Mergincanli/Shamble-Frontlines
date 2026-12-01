# Handoff card: netcode-judge (Netcode Builder 2: the judge of the netcode proof test, and B3)
Updated 2026-12-01 21:10 UTC. One file, at most 60 lines, overwritten (main's rule of 29 Nov). Board add-on active.

## Goal
Keep `npt-judge` right for the netcode proof test's runs, and build B3: what PM-0001-30's container run needs (the
Rust parts, then one run script), needed by R3 on Sun 13 Dec.

## Branch and last pushed commit
- Branch `claude/practical-ride-igo41n`, worked in the worktree `.gate/netcode-judge` (never the main folder, never a
  push to another branch, no pull request: the netcode chat takes this branch in on Mustafa's word, after R1's run).
- Last pushed code commit: f6beb0d45a47e77bb6abaf0ea2897cf17057c39d (the judge's follow-ups), on netcode head fb89b68c.

## Done
- Parts a and b and the one-way delay read: merged by the netcode chat (26 and 27 Nov).
- The judge's follow-ups, f6beb0d4: closed and handed off on 1 Dec (136 judge tests, check.mjs 13 of 13, GitHub
  green, one read with four Lows left by rule, the advisor agent's APPROVE). His Advisor checks it after R1.
  Lows left: (1) `tests/engine.rs:1847-1852`: `|| c > a` for `|| left` passes; add the case admit 5, room 5-10,
  client 7-8, no session_end. (2) `:1841-1846`: remove the hashes of ticks 11-12 in the stop case. (3) the plant
  runner prints test names only. (4) the late-start case wants its own test function.
- B3, his B3-SCOPE (b) of 1 Dec, step 1: the plan is written, the advisor agent's APPROVE with seven conditions is
  folded in. It is NOT in git (his NOTES-FOLDER (a): nothing new in the old folder): the file is
  `.gate/notes/netcode-judge/plan-b3.md` in this container, and sent to him as a file in the chat.
- The plan in short, should the container be lost (base fb89b68c; facts: `.checkpoints/netcode-judge/b3-facts.md`):
  A room log: `h`, `late_count`, `cmd_refused_count`, `cmd_accepted_count` per tick when on (tick_loop.rs) 180.
  B settings `suite`, `recording`, `twin`, `buffer_depth_ticks`, `tick_hash`, `end_tick`, header params, the fixed
  end, the twin test at the binary (server main.rs, tests/binary.rs) 300. C `NetLinks` in a new
  `crates/bots/src/links.rs`, the reviewed `tokens` reader 100. D `npt-lab netreplay` in a new
  `crates/lab/src/netreplay.rs`, reusing precheck.rs's `ReplayClient`; restamp by D - first tick; send T only while
  T is at most L ahead of the newest snapshot tick; refuse to count a run with a refused command or a wrong accepted
  count 405. E the wallclock bite in the binary 80. S two SERIES.md rows 8. Total about 1,070; no Cargo change;
  every server change behind an absent-by-default setting. Out by ruling: the recording's scripted spawns.
  Reviewers: netcode-architect, security-auditor, test-engineer. Then the run script, about 250.

## Next
1. Step 2 of B3: build only after he pastes the netcode chat's answer (the files I may touch, the seam). In no file
   it has not named. His stops: the plan past 1,150 lines or the build past 1,500: stop and tell him what is left.
2. No pass mark, test or measuring check is loosened or reworded to fit; where a part cannot meet PM-0001-30 as
   written, I say so and he decides. Remind him to set Fable 5.2 before the build starts (said in the plan report).

## Rules that bind every step
- Fence today: `spikes/netcode-proof/crates/judge/`, `spikes/netcode-proof/marks/`, one new `ops/runs/c-*.mjs`. The
  Rust files of B3 come only from his paste. No number in marks.json changes, no new dependency, no kit file.
- Agents: Opus 5.5 at xhigh, at most 2 at a time; notes under `.gate/notes/netcode-judge/` (git-ignored).
- Shell writes name every written file by its full literal path, or use Write and Edit. git and gh start their own
  command (no `git -C`, no `git checkout`). `.checkpoints/netcode-judge/moved-table.mjs`: never run.
- To him: at most 15 lines a message. The old notes folder leaves git at PR 40's close; nothing new goes into it.
- Checks from `spikes/netcode-proof/`: `cargo test -p npt-judge --locked --no-fail-fast`, clippy with `-D warnings`,
  `cargo fmt --check`, `--check-marks`; from the root `node spikes/netcode-proof/check.mjs` (first `npm ci
  --ignore-scripts --no-audit --no-fund --prefix` on `spikes/netcode-proof/ops/browser`, as its ops step says).

## Open questions for Mustafa (asked 1 Dec in the plan report)
- **PLAN-HOME:** the netcode chat must read the plan on Wednesday. (a) he pastes the file I sent him into its chat;
  (b) he lets me commit it as one notes file, gone at PR 40's close [my recommendation: it can then name a commit].
- **RUN-COUNTS:** the draft's row says a run counts only if every command ran at its stamped tick; the judge checks
  only that no command was late. Twins that both ran nothing would read PASS. (a) the run script's guard alone;
  (b) also a check in marks.json, his file [my recommendation: (b), worded by him or his Advisor].
- **RECORDINGS:** which three recordings the mark uses ("proposed" in its notes). My proposal: SS-P0-s4, SS-P2-s1,
  ES-P3-s2. Needed before the counted run, not before the build.
