# Scratch: gives the prototype (proto22.rs) the slope limit as a switch, SLOPE_LIMIT (tangent 1.0, 45 degrees): a ramp
# whose rise is above its run is no top to stand on, land on or step onto, a wall wherever its height near him is
# above his feet, and its set-back lifts him by nothing. The same six rules as the C5 prototype patch, written into
# the prototype's own sites. Writes proto-slope.rs beside the source.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/proto/"
s = open(p + "proto22.rs").read()


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old, s.count(old))
    s = s.replace(old, new)


rep("static RIDGE_FIX: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);",
    "static RIDGE_FIX: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);\n"
    "static SLOPE_LIMIT: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);\n"
    "fn too_steep(b: &Block) -> bool { SLOPE_LIMIT.load(std::sync::atomic::Ordering::Relaxed) && match b.ramp { Some((a, _)) => (b.max[1] - b.min[1]) > (b.max[a] - b.min[a]) * 1.0, None => false } }")
rep('("RIDGE_FIX", &RIDGE_FIX),', '("RIDGE_FIX", &RIDGE_FIX), ("SLOPE_LIMIT", &SLOPE_LIMIT),')
# The wall test, in the wall pass and in the sweep: a steep ramp's step is nothing.
# (two sites: walls_k at :382 and sweep_walk at :650, the same text)
rep("let no_wall = h <= test_feet + STEP + 0.005 && headroom(world, h, s.x, s.z) && b.min[1] <= test_feet + TINY;",
    "let no_wall = h <= test_feet + if too_steep(b) { TINY } else { STEP + 0.005 } && headroom(world, h, s.x, s.z) && b.min[1] <= test_feet + TINY;", 2)
# The set-back: to where the steep ramp's height is his feet.
rep("let t = clampf((test_feet + STEP - b.min[1]) / (b.max[1] - b.min[1]), 0.0, 1.0);",
    "let t = clampf((test_feet + if too_steep(b) { 0.0 } else { STEP } - b.min[1]) / (b.max[1] - b.min[1]), 0.0, 1.0);")
# The landing crossing.
rep("if overlaps(b, s.x, s.z, FOOT) && h <= y0 + 1e-4 && h > s.y && h > hit { hit = h; near_chk(b); }",
    "if !too_steep(b) && overlaps(b, s.x, s.z, FOOT) && h <= y0 + 1e-4 && h > s.y && h > hit { hit = h; near_chk(b); }")
# The step-up target.
rep("        if h > s.y + TINY && (!on(&SBX_STEPFEET) || h > test_feet + TINY) && h <= test_feet + STEP + 0.005",
    "        if !too_steep(b) && h > s.y + TINY && (!on(&SBX_STEPFEET) || h > test_feet + TINY) && h <= test_feet + STEP + 0.005")
# Standing.
rep("""    for b in world {
        if !overlaps(b, s.x, s.z, rad) { continue; }""", """    for b in world {
        if too_steep(b) || !overlaps(b, s.x, s.z, rad) { continue; }""")
# The snap's steepest ramp under the foot.
rep("world.iter().filter(|b| b.ramp.is_some() && overlaps(b, x, z, FOOT))",
    "world.iter().filter(|b| b.ramp.is_some() && !too_steep(b) && overlaps(b, x, z, FOOT))")
open(p + "proto-slope.rs", "w").write(s)
print("ok")
