# Scratch: from proto-slope.rs, a switch EASE_REST: every run eases from rest (the step's own easing from tick 0, no
# seed of the speed), the game's own tick from rest, for EASED (a)'s size. Writes proto-rest.rs beside the source.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/proto/"
s = open(p + "proto-slope.rs").read()


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old, s.count(old))
    s = s.replace(old, new)


rep("static EASE_FULL: AtomicBool = AtomicBool::new(false);",
    "static EASE_FULL: AtomicBool = AtomicBool::new(false);\nstatic EASE_REST: AtomicBool = AtomicBool::new(false);")
rep('("EASE_FULL", &EASE_FULL),', '("EASE_FULL", &EASE_FULL), ("EASE_REST", &EASE_REST),')
rep("    let ease_now = s.cfg.ease || on(&EASE_FULL);", "    let ease_now = s.cfg.ease || on(&EASE_FULL) || on(&EASE_REST);")
open(p + "proto-rest.rs", "w").write(s)
print("ok")
