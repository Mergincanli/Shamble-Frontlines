# Scratch: ws-g = ws-f (seven sites) with an eighth: the sweep meets a too-steep ramp's low end and sides as a wall
# (first_contact no longer leaves a too-steep ramp within its width to the set-back), so that "stopped at its foot"
# stops his circle at the face's foot rather than his centre.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/ws-g/crates/sim/src/body.rs"
s = open(p).read()
old = """            if within_width && !beyond_high {
                continue;
            }"""
assert s.count(old) == 1
s = s.replace(old, """            if within_width && !beyond_high && !too_steep(solid) {
                continue;
            }""")
open(p, "w").write(s)
print("ok")
