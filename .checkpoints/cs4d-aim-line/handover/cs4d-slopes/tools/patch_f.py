# Scratch: ws-f = ws-b (the slope rule's six sites) with a seventh: a too-steep ramp makes no slope's head
# (at_slope_head skips it), to see whether the box at a short steep ramp's head was waved through.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/ws-f/crates/sim/src/body.rs"
s = open(p).read()
old = "if ramp_of(ramp).is_none() || !overlaps(ramp, x, z, rules.radius) {"
assert s.count(old) == 1
s = s.replace(old, "if ramp_of(ramp).is_none() || too_steep(ramp) || !overlaps(ramp, x, z, rules.radius) {")
open(p, "w").write(s)
print("ok")
