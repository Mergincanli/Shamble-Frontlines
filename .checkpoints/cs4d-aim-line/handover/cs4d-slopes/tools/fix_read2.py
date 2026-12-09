# Scratch: the advisor's four fixes and five sharpenings to the read, each replacement checked to occur once.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/rust-reviewer-read-slopes.md"
s = open(p).read()
fixes = [
    # Line cites, grepped.
    ("(`collision.rs:21-23`,\n  `:313-314`, `:355`, `:445`)", "(`collision.rs:21-23`,\n  `:311-312`, `:355`, `:446`)"),
    ("`replay_counts` (`crates/devtools/src/replay.rs:220-224`)", "`replay_counts` (`crates/devtools/src/replay.rs:221-225`)"),
    ("the manifest line (`files.rs:61-62`, `:96-97`)", "the manifest line (`files.rs:61-62`, `:94-96`)"),
    ("with `COUNTS_AT_LEAST [u32; 3]` at `:29-33`", "with `COUNTS_AT_LEAST [u32; 3]` at `:30-34`"),
    # Q2: claims held to what was measured.
    ("- If they replaced the full-speed pins instead (which condition 2 asked for), the change is 316 added / 314 deleted.",
     "- If they replaced the full-speed pins instead, the change is 316 added / 314 deleted. Condition 2 asked for the\n"
     "  full-speed pins, so replacing them would need a ruling.\n"
     "- These tables were made without the slope rule (`B21_EASED` has 159 entries there, against 291 under the limit).\n"
     "  With both switches on, the size moves. Not regenerated here.\n"
     "- Form (ii) exists only if eased stays (way 1)."),
    ("- (i): unknown. Each failing row needs re-measuring.\n- **0 / 90 does not hold either way.**",
     "- (i): not sized. At least 8 tests' pins move, and each failing row needs re-measuring.\n"
     "- **0 / 90 does not hold for (ii).** (i) has no size to compare."),
    # Q4: the :592 pin is a lower bound.
    ("| Tests: the `:592` pin | about 6 |",
     "| Tests: the `:592` pin | about 6, a lower bound: the test stopped at `:592`, and `:600-601` and later asserts were not reached. The float asserts at `:545-553` come before it and held |"),
    # Q5: the 93 not counted twice.
    ("- **Tests:** about 280 plus way 1's 93.",
     "- **Tests:** about 280 without eased. Eased's share depends on the route: 93 (way 1, measured), 0 (way 2), or a\n"
     "  few lines (point 10 applied to eased)."),
    ("- **Total:** about 60 / 375 against the plan's 115 / 410 plus 25 / 30. **It holds.**",
     "- **Total:** about 60 / 280 without eased (with way 1, about 60 / 375) against the plan's 115 / 410 plus 25 / 30.\n"
     "  **It holds.**"),
    # Q5: the foot sentence.
    ("- In every form measured, his centre stops on the face's low edge:",
     "- In every form measured, his centre stops on the face's low edge, unless a box at the head stops him first (the\n"
     "  0.2 and 0.3 m runs with the seventh site end at the box face, x 59.6):"),
    # Q5: the tangent at 90 is pinned.
    ("- `facing_of(90.0)` gives `[1, 0]`, a tangent of +infinity: the \"no limit\" of point 10.",
     "- `facing_of(90.0)` gives `[1.0, 0.0]` (pinned at `fmath.rs:123`), a tangent of +infinity: the \"no limit\" of\n"
     "  point 10."),
    # Scratch note.
    ("`ws-f` is `ws-b` plus a seventh site.",
     "`ws-f` is `ws-b` plus a seventh site. `ws-b` now also carries the printing probe (`tools/probe_head.py`), so a\n"
     "  rerun there gives 216 passed."),
    # Breach list.
    ("- Six `git diff --no-index` calls behind `cd` (the tables numstat).",
     "- Six `git diff --no-index` calls behind `cd` (the tables numstat).\n"
     "- One `git rev-parse HEAD` behind `cd` and `grep`."),
]
for old, new in fixes:
    assert s.count(old) == 1, old[:80]
    s = s.replace(old, new)
open(p, "w").write(s)
print("ok")
