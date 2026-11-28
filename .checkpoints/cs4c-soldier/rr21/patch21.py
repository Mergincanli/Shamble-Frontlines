# rust-reviewer block 21: proto21.rs from proto20.rs. Each switch off by default; with all off the outputs equal proto20's.
import sys
src = open(sys.argv[1]).read()
def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, (n, old[:80])
    src = src.replace(old, new)

# 1. switches and counters
rep("static INSIDE_EXITS: AtomicU64 = AtomicU64::new(0);\n",
    "static INSIDE_EXITS: AtomicU64 = AtomicU64::new(0);\n"
    "// Block 21's switches and counters.\n"
    "static REPEAT_BITS: AtomicBool = AtomicBool::new(false);\n"
    "static PUSH_FINAL: AtomicBool = AtomicBool::new(false);\n"
    "static REST_ALWAYS: AtomicBool = AtomicBool::new(false);\n"
    "static ROW17_NEW: AtomicBool = AtomicBool::new(false);\n"
    "static M11: AtomicBool = AtomicBool::new(false);\n"
    "static M11_PULL: AtomicBool = AtomicBool::new(false);\n"
    "static OVER_STEPS: AtomicU64 = AtomicU64::new(0);\n"
    "static OVER_STEPS_PULL: AtomicU64 = AtomicU64::new(0);\n"
    "static WP_PASSES: [AtomicU64; 3] = [AtomicU64::new(0), AtomicU64::new(0), AtomicU64::new(0)];\n"
    "static WP_CAP: AtomicU64 = AtomicU64::new(0);\n"
    "static PP_PASSES: [AtomicU64; 3] = [AtomicU64::new(0), AtomicU64::new(0), AtomicU64::new(0)];\n"
    "static PP_CAP: AtomicU64 = AtomicU64::new(0);\n"
    "static PP_MOVED: AtomicU64 = AtomicU64::new(0);\n"
    "static PP_SETBACK: AtomicU64 = AtomicU64::new(0);\n"
    "static PUSH_VEL: AtomicU64 = AtomicU64::new(0);\n"
    "fn repeat_cap() -> usize { std::env::var(\"REPEAT_CAP\").ok().and_then(|v| v.parse().ok()).unwrap_or(3) }\n")

# 2. the wall pass: a `rep` argument (the walk's or the push's pass under REPEAT_BITS)
rep("fn walls(world: &[Block], s: &mut S, test_feet: f32, _e: f32) -> u32 { walls_k(world, s, test_feet, _e, false) }\n"
    "fn walls_k(world: &[Block], s: &mut S, test_feet: f32, _e: f32, walk: bool) -> u32 {\n"
    "    let mut n = 0;\n"
    "    let passes = if walk && on(&REPEAT3) { 3 } else { 1 };\n",
    "fn walls(world: &[Block], s: &mut S, test_feet: f32, _e: f32) -> u32 { walls_k(world, s, test_feet, _e, false, false) }\n"
    "fn walls_k(world: &[Block], s: &mut S, test_feet: f32, _e: f32, walk: bool, rep: bool) -> u32 {\n"
    "    let mut n = 0;\n"
    "    let rb = rep && on(&REPEAT_BITS);\n"
    "    let passes = if rb { repeat_cap() } else if walk && on(&REPEAT3) { 3 } else { 1 };\n")
rep("    if pass == 1 { cnt(&PASS2); }\n",
    "    if pass == 1 { cnt(&PASS2); }\n"
    "    if rb && pass < 3 { cnt(if walk { &WP_PASSES[pass] } else { &PP_PASSES[pass] }); }\n")
rep("                    s.setbacks += 1;\n",
    "                    s.setbacks += 1; if rep && !walk { cnt(&PP_SETBACK); }\n")
rep("    if walk && moves >= 2 { cnt(&R2_TICKS); }\n    if !moved_any { break; }\n",
    "    if walk && moves >= 2 { cnt(&R2_TICKS); }\n"
    "    if rb {\n"
    "        let changed = s.x.to_bits() != sx0.to_bits() || s.z.to_bits() != sz0.to_bits();\n"
    "        if changed && !walk { cnt(&PP_MOVED); }\n"
    "        if changed && pass == 2 { cnt(if walk { &WP_CAP } else { &PP_CAP }); }\n"
    "        if std::env::var(\"TRACE_PASS\").is_ok() { eprintln!(\"P pass {pass} walk {walk} start {:08x} {:08x} end {:08x} {:08x} changed {changed}\", sx0.to_bits(), sz0.to_bits(), s.x.to_bits(), s.z.to_bits()); }\n"
    "        if !changed { break; }\n"
    "    } else if !moved_any { break; }\n")
rep("    s.wall_hits += walls_k(world, s, test_feet, 0.005, true);\n",
    "    s.wall_hits += walls_k(world, s, test_feet, 0.005, true, true);\n")

# 3. the rest rule on every eased tick
rep("        if on(&EASE_FULL) && s.vx * s.vx + s.vz * s.vz < 1e-4_f32 * 1e-4_f32 { s.vx = 0.0; s.vz = 0.0; }\n",
    "        if (on(&EASE_FULL) || on(&REST_ALWAYS)) && s.vx * s.vx + s.vz * s.vz < 1e-4_f32 * 1e-4_f32 { s.vx = 0.0; s.vz = 0.0; }\n")

# 4. plant M11 (toward without "or already over it")
rep("        let toward = (nx - s.x) * s.vx + (nz - s.z) * s.vz > 0.0 || over;\n",
    "        let toward = (nx - s.x) * s.vx + (nz - s.z) * s.vz > 0.0 || (over && !on(&M11));\n")

rep("        s.pullv = if need > 0.0 && d > 0.0 { Some((dx / d * need, dz / d * need)) } else { None };\n",
    "        let over_only = { let b = &world[i]; let ov = s.x >= b.min[0] && s.x <= b.max[0] && s.z >= b.min[2] && s.z <= b.max[2]; ov && (nx - s.x) * s.vx + (nz - s.z) * s.vz <= 0.0 };\n"
    "        if over_only { cnt(&OVER_STEPS); if s.pullv.is_some() { cnt(&OVER_STEPS_PULL); } }\n"
    "        s.pullv = if need > 0.0 && d > 0.0 { Some((dx / d * need, dz / d * need)) } else if on(&M11_PULL) && over_only { s.pullv } else { None };\n")

# 5. the push: Sweep2W in the final form (the walk's sweep with the speed untouched, then the wall pass with the
#    repeat, on a scratch speed)
rep("            WallRule::Sweep2W => { let y = s.y; sweep_walk(world, s, px, pz, y, false); walls(world, s, y, eps(body)); }\n",
    "            WallRule::Sweep2W => { let y = s.y; sweep_walk(world, s, px, pz, y, false);\n"
    "                if on(&PUSH_FINAL) { let (vx, vz) = (s.vx, s.vz); walls_k(world, s, y, eps(body), false, true); if (s.vx.to_bits(), s.vz.to_bits()) != (vx.to_bits(), vz.to_bits()) { cnt(&PUSH_VEL); } s.vx = vx; s.vz = vz; } else { let vb = (s.vx.to_bits(), s.vz.to_bits()); walls(world, s, y, eps(body)); if (s.vx.to_bits(), s.vz.to_bits()) != vb { cnt(&PUSH_VEL); } } }\n")

# 6. row 17 restated (printed only under ROW17_NEW)
rep("        let (mut landed_at, mut emb, mut bounce) = (None, 0u32, 0u32);\n",
    "        let (mut landed_at, mut emb, mut bounce) = (None, 0u32, 0u32);\n"
    "        let mut bounce2 = 0u32; let mut why2 = String::new();\n")
rep("            let y_before = s.y;\n            tick(world, &mut s, body, if still { (0.0, 0.0) } else { dir }, sp, jump && t == 0, v0);\n",
    "            let y_before = s.y;\n            let (steps_before, xb, zb) = (s.steps, s.x, s.z);\n"
    "            tick(world, &mut s, body, if still { (0.0, 0.0) } else { dir }, sp, jump && t == 0, v0);\n")
rep("                if !s.grounded || s.y != ly || s.y != y_before { bounce += 1; }\n",
    "                if !s.grounded || s.y != ly || s.y != y_before { bounce += 1; }\n"
    "                let ramp = slope_under_foot(world, xb, zb) > 0.0 || slope_under_foot(world, s.x, s.z) > 0.0;\n"
    "                let by_step = s.steps > steps_before;\n"
    "                if s.vy > 0.0 || (s.y > y_before && !by_step && !ramp) { bounce2 += 1; why2 += &format!(\" t{t} vy {:.3} dy {:.4}\", s.vy, s.y - y_before); }\n"
    "                else if s.y != y_before || !s.grounded { why2 += &format!(\" t{t}:{}\", if !s.grounded { \"air\" } else if by_step { \"step\" } else if ramp { \"ramp\" } else { \"down\" }); }\n")
rep("        count(\"B landings\", pass, &mut tally);\n",
    "        count(\"B landings\", pass, &mut tally);\n"
    "        if on(&ROW17_NEW) {\n"
    "            let pass2 = (landed_at.is_some() || walked_down) && bounce2 == 0 && emb == 0 && s.flickers == 0;\n"
    "            count(\"B landings, row 17 restated\", pass2, &mut tally);\n"
    "            if !pass || !pass2 { println!(\"land17 {name} jump {jump} speed {sp} dir {dir:?}: old {} restated {} landed {landed_at:?} bounce-old {bounce} bounce-new {bounce2} embedded {emb} flickers {} after-landing:{why2}\", pf(pass), pf(pass2), s.flickers); }\n"
    "        }\n")

# 7. switches read, counters printed
rep("(\"NEAR_CHECK\", &NEAR_CHECK), (\"NEAR_STALE\", &NEAR_STALE)] {",
    "(\"NEAR_CHECK\", &NEAR_CHECK), (\"NEAR_STALE\", &NEAR_STALE), (\"REPEAT_BITS\", &REPEAT_BITS), (\"PUSH_FINAL\", &PUSH_FINAL), (\"REST_ALWAYS\", &REST_ALWAYS), (\"ROW17_NEW\", &ROW17_NEW), (\"M11\", &M11), (\"M11_PULL\", &M11_PULL)] {")
rep("        c(&CORNER_REACHED), c(&CORNER_HIT), c(&CORNER_P_REACHED), c(&CORNER_P_HIT), c(&NEAR_VIOL), c(&NEAR_REASK), c(&R2_TICKS), c(&R3_HEADS), c(&R3_WIDTH), c(&R4_COUNT), c(&PASS2), c(&PASS2_MOVED), c(&INSIDE_EXITS));\n",
    "        c(&CORNER_REACHED), c(&CORNER_HIT), c(&CORNER_P_REACHED), c(&CORNER_P_HIT), c(&NEAR_VIOL), c(&NEAR_REASK), c(&R2_TICKS), c(&R3_HEADS), c(&R3_WIDTH), c(&R4_COUNT), c(&PASS2), c(&PASS2_MOVED), c(&INSIDE_EXITS));\n"
    "    eprintln!(\"C21 walk passes {} / {} / {} cap-bound {} push passes {} / {} / {} push passes that moved {} cap-bound {} push set-backs {} push wall passes that wrote a speed {} step-ups by over alone {} of them with a pull running {}\",\n"
    "        c(&WP_PASSES[0]), c(&WP_PASSES[1]), c(&WP_PASSES[2]), c(&WP_CAP), c(&PP_PASSES[0]), c(&PP_PASSES[1]), c(&PP_PASSES[2]), c(&PP_MOVED), c(&PP_CAP), c(&PP_SETBACK), c(&PUSH_VEL), c(&OVER_STEPS), c(&OVER_STEPS_PULL));\n")
rep("Some(\"b20\") => block20(&world, body, v0), _ => block6(&world, body, v0) }",
    "Some(\"b20\") => block20(&world, body, v0), Some(\"b21\") => block21(body, v0), Some(\"b21w\") => block21w(body, v0), _ => block6(&world, body, v0) }")
src += open(sys.argv[3]).read()
open(sys.argv[2], "w").write(src)
