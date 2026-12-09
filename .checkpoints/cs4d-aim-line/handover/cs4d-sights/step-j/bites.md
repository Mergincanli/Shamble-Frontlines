# Step j: the bites (the advisor agent's condition 7), 2026-12-07, 11:43 to 11:50 UTC

Where: the scratch worktree `.gate/j-tree`, detached at 333bdb79666dac6a920fb0b4e666c117881d9879 (step j's second
commit). Never committed. Each bite was one edit with the Edit tool, a development build of the bitten tree into
`.gate/dist-j-bite` (bite (e) needs none: the rule spec reads the source), one run of the named test in the
container's Chromium (one worker, no retry; `j-bite-specs.sh`), and the edit taken back. The scratch tree got its own
`node_modules/@shamble/` links to its own packages (outside git), so the build bundles the scratch tree's files.

Control, unbitten (`bite-control.log`): the five step-j tests pass (24.4 s): the replay case, the rule spec's two
sides, the line test (2 segments, 162 → 164 lines), the page's-turn test (1.514 rad, the facing stayed through 8 reads).

| bite | the edit | the test | result | log |
|---|---|---|---|---|
| (a) | `three-picture.ts`: `turnOwn(poses, own, frame.ownTurn);` removed | the page's-turn test | FAILS: "the figure turns to the cursor on his other side", expected > 1, received 0 | `bite-a.log` |
| (b) | that call moved after `soldiers.place(poses)` | the page's-turn test | FAILS: `expect(start).toBeLessThan(-0.3)`, received -0.00768 (the figure stands at the server's turn, so the first agreement is trivially true before the server has heard the cursor) | `bite-b.log` |
| (c) | `boot.ts`: `sights.update(…, link.replayState === "none")` → `true` | the replay case (paced, first test) | FAILS: `["running", 1, 0]` expected, received 2 segments drawn over the recording | `bite-c.log` |
| (d) | `cast/line.ts:152`: `if (!aiming \|\| Number.isNaN(turn)) return;` → `if (Number.isNaN(turn)) return;` | the line test | FAILS at rest: 13 draw calls, 13 geometries, 164 lines, 8 programs against the baseline's 12, 12, 162, 6 | `bite-d.log` |
| (e) | `cast/cast.ts:305`: the distance's sum of squares not narrowed (one `Math.fround` out) | the rule spec's copy side | FAILS: names `facing - odd-angle … -> turned bf3a1052 bf2fd48b` against the file's `bf3a1053 bf2fd48c` | `bite-e.log` |

Bite (e) ran in Chromium only (no Firefox on this machine). Firefox's proof is CI's run of the committed spec, both
sides, with the spec's own changed-line checks: on 90b5921c, toolchain green, `[firefox] rules/sights.spec.ts` 487 ms
(the module) and 416 ms (the copy), counts `[18,1080,5,24,1071]`, `same: ""` (`ci-toolchain-90b5921.log:3894-3897`).
In bite-e.log the module side also fails, for a reason that is not the bite: the scratch tree had no built module yet
(ENOENT); after the scratch build the control run passes both sides.

The tree compared after: `diff -rq packages .gate/j-tree/packages` (less node_modules, dist, test-results, pkg) and
`diff -rq crates .gate/j-tree/crates`: no difference. `.gate/dist-j-bite` still holds bite (d)'s build: never served
as a real page.

## The guard on the page's-turn test's first agreement (12:00 UTC, after the bites; the advisor tool's point)

Bites (a) and (b) draw the same picture (the figure at the server's turn in every frame), yet (a) failed at the swing
and (b) at `start`: where the first agreement was read was a matter of timing. In the real tree the same read could
land before a frame drawn from the moved cursor: the figure then still stands at the turn it had, which is the
server's facing too, the two agree about the OLD cursor, and `start < -0.3` fails for no fault of the page (a
spurious failure, never a wrong pass). It did not happen in the runs so far (Chromium hands a mouse move to the page
right before the frame's callbacks), but nothing in the test held it.

The guard (tightens only; `sights.spec.ts`, before the first `agreed`): the camera's turn is read before the move; after
the move the page must post a ray that leans more than 5 degrees to the camera's left of straight ahead (the cursor
stood in the middle across until then), and draw two frames after it; and the camera's turn at the agreement is
the one read before. Nothing else in the test changed.

- The real tree with the guard, 8 runs one after another (`turn-guard-8.log`): 8 passed (26.8 s), each 1.514 rad,
  the facing -1.2676 held through 8 or 9 reads, then -2.7817.
- Bite (a) again, the guarded test 3 times (`bite-a2.log`): 3 failed, each at the swing (expected > 1, received 0).
- Bite (b) again, 3 times (`bite-b2.log`): 3 failed, each at the swing (expected > 1, received 0): with the guard
  both bites fail at the same place, as two builds that draw the same picture should.
- The scratch tree after: `diff -rq` against the worktree (which holds the guard), packages and crates: no difference.

The six files the 360 runs stand on, re-hashed at 333bdb79: all six unchanged (line-heap.loops.mjs 84af2b37…,
line-heap.test.mjs 20720aec…, cast.ts d29d92be…, f32.ts 985dca4f…, line.ts 5c35970a…, soldier/rows.ts 714e7ebf…).
