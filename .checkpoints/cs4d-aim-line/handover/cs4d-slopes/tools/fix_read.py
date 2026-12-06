# Scratch: corrects four line citations in the read after checking them against today's files.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/rust-reviewer-read-slopes.md"
s = open(p).read()
fixes = [
    ("`Near::shapes`' `filter_map` (`body.rs:229-234`) and `Near::indices`' `unwrap_or` (`:219-221`)",
     "`Near::shapes`' `filter_map` (`body.rs:233-238`) and `Near::indices`' `unwrap_or` (`:223-225`)"),
    ("`sweep_footprint`'s centre-inside `None` (`body.rs:333-334`)",
     "`sweep_footprint`'s centre-inside `None` (`body.rs:336`)"),
    ("By construction: `rise > run * inf` is false for any shape with thickness (`collision.rs:296-298` refuses none).",
     "By construction: `build` refuses a shape with no thickness (`collision.rs:297-299`), so run > 0, run * inf is\n    +inf and `rise > run * inf` is false."),
    ("`advisor-c5-2.md:258-259` at 94055a8", "`advisor-c5-2.md:258` at 94055a8"),
]
for old, new in fixes:
    assert s.count(old) == 1, old
    s = s.replace(old, new)
open(p, "w").write(s)
print("ok")
