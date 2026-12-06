# Scratch: one more grepped cite (counts_text starts at replay.rs:229).
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/rust-reviewer-read-slopes.md"
s = open(p).read()
old = "`counts_text` (`:228-233`)"
assert s.count(old) == 1
s = s.replace(old, "`counts_text` (`:229-234`)")
open(p, "w").write(s)
print("ok")
