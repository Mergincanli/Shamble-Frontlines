# The second take-in of main: where it stands

Written 2026-12-07 about 12:42 UTC, its first two points written again at 13:05. Outside git.

- **The merge:** 08a241bcffbc01d7c869d13b32d29a3ab6505604, parents 73c834d5 (step j's head) and main ddf117cf
  (#102 to #106). Three docs conflicts (DECISIONS, STATUS, REPO_MAP), resolved by `resolve.mjs` with every line of
  both sides kept; the merged tree differs from main in exactly this branch's 86 files; the count against ddf117cf is
  6,465 (`numstat-main-in-08a241bc.txt`).
- **How it went:** I made it at about 12:16 UTC from a main fetched at 11:53, without reading the board first; main
  had moved again by then. I held it back unpushed, asked his Advisor (the board add-on is active), and pushed it at
  12:47 UTC once it had answered. Step k is built on it (4be2b41a). My plan from here: one more take-in of main, and
  only once the next merge on main is there and his Advisor has said so; the READY line names every merge commit.
- **The local checks on the merged tree** (`local-checks-all.log`, ended about 12:38 UTC, exit 0 of the script's last
  line): Rust, the packages' tests, both builds and the type checks pass. Browser tests in Chromium: 98 passed, 1
  failed in 8.9 minutes. The one failure is `skeleton/allocation.spec.ts:146`, "the page draws faster than the
  per-block limit was measured for" (104 frames in 8,126 ms, 2.34 blocks a frame, the floor is 2.5): this container
  draws faster than the spec was measured for and the spec refuses by name. It is the same refusal as in every
  earlier local run on this machine (`.gate/local-checks-all.log:3016`, `.gate/d-tree-checks-g.log:2892`: 149 to
  159 frames), with main's page files and with this branch's; CI's runner is where the spec runs (green on
  73c834d5: 300 bytes a frame against 354.3). Its reading here: 271 bytes a frame, 683 a block.
- **Not covered locally:** main's `economy-scene` package's own checks (CI runs them), and Firefox (none here).
- **CI on the merge 08a241bc** (written 13:12 UTC): `gate`, `smoke` and `toolchain` green; `toolchain` ran 12:47:30
  to 13:06:30 (19 minutes). Its log: `ci-toolchain-08a241bc.log`. Read raw: Chromium 99 tests passed in 10.1 minutes
  (step j's head alone: 80 in 9.4); Firefox 8 passed in 26.8 s. By `step-j/ci-seconds.mjs` against step j's log: the
  79 tests both runs hold took 547.6 s then and 548.0 s now (pace 1.001); main's 20 newer tests are 47.2 s (one of
  them, the level tool's leak check, 23.7 s); every test summed 595.2 s. The allocation spec (line 3981): 305 bytes
  a frame, 686 a block (653 in the link's own work), 64 frames in 8,261 ms, blocks 130 to 376, 0 drops; the limit
  `322 + 8 * blocksPerFrame` is 352.75 there.
- **Step k** (docs and the card) went out on it at 13:07 UTC: 4be2b41ae530473d976a614f4cb28bd730c30751.
