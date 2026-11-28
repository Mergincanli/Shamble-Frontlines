# rust-reviewer block 22 scratch: proto22.rs = rr21's proto21b.rs plus WISH_CAP, PULL_KEEP, STALL_FIX, EASE_K14, the
# P markers (a println! shadow), Q lines after each push, the C22 counter line and the b22k corner group. Every new
# switch is off by default. Usage: python3 -I patch22.py <proto21b.rs> <proto22.rs>
import sys

src = open(sys.argv[1]).read()


def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, (n, old[:80])
    src = src.replace(old, new)


# 1. The P markers: a println! shadow (textual scope: defined before every use), counting stdout lines.
rep("""static WALL_DISC: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
""", """static WALL_DISC: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
// Block 22: every printed line is followed on stderr (with TRACE_BITS) by `P <group> <its line number in stdout>`.
static OUT_LINE: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);
static GROUP_NAME: std::sync::OnceLock<String> = std::sync::OnceLock::new();
macro_rules! println {
    ($($t:tt)*) => {{
        std::println!($($t)*);
        let n = OUT_LINE.fetch_add(1, std::sync::atomic::Ordering::Relaxed) + 1;
        if TRACE_BITS.load(std::sync::atomic::Ordering::Relaxed) { eprintln!("P {} {}", GROUP_NAME.get().map_or("", |g| g.as_str()), n); }
    }};
}
""")

# 2. Switches and counters.
rep("""static SW_HELD: AtomicU64 = AtomicU64::new(0);
""", """static SW_HELD: AtomicU64 = AtomicU64::new(0);
// Block 22's switches and counters.
static WISH_CAP: AtomicBool = AtomicBool::new(false);
static PULL_KEEP: AtomicBool = AtomicBool::new(false);
static STALL_FIX: AtomicBool = AtomicBool::new(false);
static EASE_K14: AtomicBool = AtomicBool::new(false);
static CAP_ACTED: AtomicU64 = AtomicU64::new(0);
static KEPT_OVER: AtomicU64 = AtomicU64::new(0);
static KEPT_TOWARD: AtomicU64 = AtomicU64::new(0);
static KEEP_NONE_IDLE: AtomicU64 = AtomicU64::new(0);
// The sweep's caller: 0 the walk, 1 the pull, 2 the push.
static CALLER: AtomicU64 = AtomicU64::new(0);
static FIX_SKIP: [AtomicU64; 3] = [AtomicU64::new(0), AtomicU64::new(0), AtomicU64::new(0)];
static FIX_SWEEPS: [AtomicU64; 3] = [AtomicU64::new(0), AtomicU64::new(0), AtomicU64::new(0)];
// Overlap measures (bits of the worst f32, counts above 1e-6 m): right after a sweep in which the fix passed a contact
// over (per caller); at tick end (every tick, and ticks in which the fix acted); after each push's wall pass.
static PEN_AFTER_FIX: [AtomicU64; 3] = [AtomicU64::new(0), AtomicU64::new(0), AtomicU64::new(0)];
static PEN_AFTER_FIX_N: [AtomicU64; 3] = [AtomicU64::new(0), AtomicU64::new(0), AtomicU64::new(0)];
static PEN_END: AtomicU64 = AtomicU64::new(0);
static PEN_END_N: AtomicU64 = AtomicU64::new(0);
static PEN_END_FIX: AtomicU64 = AtomicU64::new(0);
static PEN_END_FIX_N: AtomicU64 = AtomicU64::new(0);
static PEN_PUSH: AtomicU64 = AtomicU64::new(0);
static PEN_PUSH_N: AtomicU64 = AtomicU64::new(0);
thread_local! {
    static FIX_THIS_TICK: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
    static WALK_HIT: std::cell::Cell<bool> = const { std::cell::Cell::new(false) };
}
fn pen_max(slot: &AtomicU64, n: &AtomicU64, p: f32) {
    if p > 1e-6 { cnt(n); }
    if p > f32::from_bits(slot.load(Relaxed) as u32) { slot.store(u64::from(p.to_bits()), Relaxed); }
}
/// The deepest overlap of his circle into a non-ramp shape that is a wall for him at `feet` (walls_k's own test).
fn wall_pen(world: &[Block], x: f32, z: f32, feet: f32) -> f32 {
    let mut worst = 0.0_f32;
    for b in world {
        if b.ramp.is_some() || b.min[1] >= feet + BODY_H - TINY { continue; }
        if !overlaps(b, x, z, R) { continue; }
        let h = height_near(b, x, z);
        if h <= feet + TINY && !OWN_TOP.load(Relaxed) { continue; }
        let no_wall = h <= feet + STEP + 0.005 && headroom(world, h, x, z) && b.min[1] <= feet + TINY;
        if no_wall || at_slope_head(world, b, x, z, feet) { continue; }
        let p = R - dist2(b, x, z).sqrt();
        if p > worst { worst = p; }
    }
    worst
}
/// C5's `capped` (56867884 movement.rs:70-79): a wish longer than 1 over its own length.
fn capped(w: (f32, f32)) -> (f32, f32) {
    let (x, z) = w;
    let length_sq = x * x + z * z;
    if length_sq > 1.0 { cnt(&CAP_ACTED); let length = length_sq.sqrt(); (x / length, z / length) } else { (x, z) }
}
""")

# 3. Easing share override (his sandbox's start value: accelTime = stopTime = ln10 / 14, so k = 1 - exp(-14 dt)).
rep("""fn ek() -> f32 { if on(&RULES_NUMS) { f32::from_bits(0x3ebf_5c1e) } else { EASE_K } }""",
    """fn ek() -> f32 {
    if on(&EASE_K14) { return (1.0 - (-14.0_f64 / 30.0).exp()) as f32; }
    if cfg!(tb) { return (1.0 - (-(10.0_f64.ln()) / 30.0 / 0.25).exp()) as f32; }
    if on(&RULES_NUMS) { f32::from_bits(0x3ebf_5c1e) } else { EASE_K }
}""")

# 4. The test bundle's radius and foot (cfg tb, the corner group only).
rep("""const R: f32 = 0.4; // body radius (his Export)
const FOOT: f32 = 0.15; // movement.ts:59-60
""", """#[cfg(not(tb))]
const R: f32 = 0.4; // body radius (his Export)
#[cfg(not(tb))]
const FOOT: f32 = 0.15; // movement.ts:59-60
#[cfg(tb)]
const R: f32 = 0.5; // the test bundle (movement::TEST_TEXT)
#[cfg(tb)]
const FOOT: f32 = 0.2;
""")

# 5. The wish cap at the top of the tick (before the easing's seed and the easing, as C5's step_soldier_by:152).
rep("""fn tick(world: &[Block], s: &mut S, _body: Body, wish: (f32, f32), speed: f32, jump: bool, v0: f32) {
    let (x0, z0, y_start) = (s.x, s.z, s.y);
""", """fn tick(world: &[Block], s: &mut S, _body: Body, wish: (f32, f32), speed: f32, jump: bool, v0: f32) {
    // The full-speed seed (drive b) takes the wish as fed, as C5's replay harness seeds the row's speed with the raw
    // wish times the speed (c5-trace-probes.rs.txt:60-61, 140-141); the step then caps the wish it eases toward.
    let raw_wish = wish;
    let wish = if on(&WISH_CAP) { capped(wish) } else { wish };
    FIX_THIS_TICK.with(|f| f.set(false));
    WALK_HIT.with(|f| f.set(false));
    let (x0, z0, y_start) = (s.x, s.z, s.y);
""")

rep("""    if on(&EASE_FULL) && !s.cfg.ease && s.tk == 0 { s.vx = wish.0 * speed; s.vz = wish.1 * speed; }""",
    """    if on(&EASE_FULL) && !s.cfg.ease && s.tk == 0 { s.vx = raw_wish.0 * speed; s.vz = raw_wish.1 * speed; }""")

# 6. The walk's sweep and the pull's sweep name their caller.
rep("""        sweep_walk(world, s, mx, mz, test_feet, true);
""", """        CALLER.store(0, Relaxed);
        sweep_walk(world, s, mx, mz, test_feet, true);
""")
rep("""            if PULL_CLIP.load(std::sync::atomic::Ordering::Relaxed) { sweep_walk(world, s, sx, sz, pf, false); } else { s.x += sx; s.z += sz; }""",
    """            if PULL_CLIP.load(std::sync::atomic::Ordering::Relaxed) { CALLER.store(1, Relaxed); sweep_walk(world, s, sx, sz, pf, false); } else { s.x += sx; s.z += sz; }""")

# 7. PULL_KEEP: the step-up sets the pull only when its own need > 0 (be608cad movement.ts:172-176); else a running
# pull stays. Counted: step-ups that kept a running pull, over-only (centre over the footprint) and toward.
rep("""        s.pullv = if need > 0.0 && d > 0.0 { Some((dx / d * need, dz / d * need)) } else if on(&M11_PULL) && over_only { s.pullv } else { None };""",
    """        s.pullv = if need > 0.0 && d > 0.0 { Some((dx / d * need, dz / d * need)) } else if on(&PULL_KEEP) {
            if s.pullv.is_some() { cnt(if over_only { &KEPT_OVER } else { &KEPT_TOWARD }); } else { cnt(&KEEP_NONE_IDLE); }
            s.pullv
        } else if on(&M11_PULL) && over_only { s.pullv } else { None };""")

# 8. Tick-end overlap measure, then the T line.
rep("""    if TRACE_BITS.load(std::sync::atomic::Ordering::Relaxed) { eprintln!("T {speed} {:08x} {:08x} {:08x}", s.x.to_bits(), s.z.to_bits(), s.y.to_bits()); }""",
    """    { let p = wall_pen(world, s.x, s.z, s.y); pen_max(&PEN_END, &PEN_END_N, p); if FIX_THIS_TICK.with(|f| f.get()) { pen_max(&PEN_END_FIX, &PEN_END_FIX_N, p); } }
    if TRACE_BITS.load(std::sync::atomic::Ordering::Relaxed) { eprintln!("T {speed} {:08x} {:08x} {:08x}", s.x.to_bits(), s.z.to_bits(), s.y.to_bits()); }""")

# 9. STALL_FIX in the sweep: pass 2 passes over a t = 0 contact on the shape pass 1 slid on, its normal equal by bits.
rep("""    let mut first_hit: Option<(f32, usize)> = None;
    for pass_k in 0..2 {""", """    let mut first_hit: Option<(f32, usize)> = None;
    let caller = CALLER.load(Relaxed) as usize;
    let mut slid_on: Option<(usize, u32, u32)> = None;
    let mut skipped = false;
    cnt(&FIX_SWEEPS[caller]);
    for pass_k in 0..2 {""")
rep("""            if let Some((t, nx, nz)) = sweep_rect0(b, s.x, s.z, mx, mz) { near_chk(b); if best.is_none_or(|bb| t < bb.0) { best = Some((t, nx, nz, i)); } }""",
    """            if let Some((t, nx, nz)) = sweep_rect0(b, s.x, s.z, mx, mz) {
                if on(&STALL_FIX) && pass_k == 1 && t == 0.0 && slid_on == Some((i, nx.to_bits(), nz.to_bits())) { cnt(&FIX_SKIP[caller]); skipped = true; if std::env::var("TRACE_SKIP").is_ok() { eprintln!("K22 skip caller {caller} shape {i} at ({:08x}, {:08x}) move ({:e}, {:e}) normal ({nx}, {nz})", s.x.to_bits(), s.z.to_bits(), mx, mz); } continue; }
                near_chk(b); if best.is_none_or(|bb| t < bb.0) { best = Some((t, nx, nz, i)); }
            }""")
rep("""                if pass_k == 0 { first_hit = Some((t, i)); }""",
    """                if pass_k == 0 { first_hit = Some((t, i)); if slide_speed { WALK_HIT.with(|f| f.set(true)); } }
                slid_on = Some((i, nx.to_bits(), nz.to_bits()));""")
rep("""    if slide_speed && wm && s.x == wx0 && s.z == wz0 && first_hit.is_some_and(|f| f.0 == 0.0) { cnt(&SW_HELD); }
}""", """    if slide_speed && wm && s.x == wx0 && s.z == wz0 && first_hit.is_some_and(|f| f.0 == 0.0) { cnt(&SW_HELD); }
    if skipped {
        if std::env::var("TRACE_SKIP").is_ok() { eprintln!("K22 after the sweep ({:08x}, {:08x}) from ({:08x}, {:08x})", s.x.to_bits(), s.z.to_bits(), wx0.to_bits(), wz0.to_bits()); }
        FIX_THIS_TICK.with(|f| f.set(true));
        let p = wall_pen(world, s.x, s.z, test_feet);
        pen_max(&PEN_AFTER_FIX[caller], &PEN_AFTER_FIX_N[caller], p);
    }
}""")

# 10. The push's sweeps name their caller; the overlap after the push's wall pass; Q lines after each push.
rep("""            WallRule::Sweep2 => { let y = s.y; sweep_walk(world, s, px, pz, y, false); }
            WallRule::Sweep2W => { let y = s.y; sweep_walk(world, s, px, pz, y, false);""",
    """            WallRule::Sweep2 => { let y = s.y; CALLER.store(2, Relaxed); sweep_walk(world, s, px, pz, y, false); }
            WallRule::Sweep2W => { let y = s.y; CALLER.store(2, Relaxed); sweep_walk(world, s, px, pz, y, false);""")
rep("""if (s.vx.to_bits(), s.vz.to_bits()) != vb { cnt(&PUSH_VEL); } } }
        }
    }
}""", """if (s.vx.to_bits(), s.vz.to_bits()) != vb { cnt(&PUSH_VEL); } }
                let p = wall_pen(world, s.x, s.z, y); pen_max(&PEN_PUSH, &PEN_PUSH_N, p); }
        }
    }
    if TRACE_BITS.load(Relaxed) { for (k, s) in ss.iter().enumerate() { eprintln!("Q {k} {:08x} {:08x} {:08x}", s.x.to_bits(), s.z.to_bits(), s.y.to_bits()); } }
}""")

# 10b. Three closer-port switches for item 3 (each off by default; his sandbox's form when on):
# SBX_VREMOVE: the speed into the walls removed once, from the wall pass's whole displacement (movement.ts:147-157),
# not per push-out; SBX_STEPFEET: the step-up's lower bound from the test feet too (yard.ts:245, `top <= feet + 1e-6`
# with feet the test feet); SBX_STAND: standing on the body circle on any tick a pull ran, its last included
# (movement.ts:183, 194: `pulling` is taken before the pull is applied).
rep("""    s.wall_hits += walls_k(world, s, test_feet, 0.005, true, true);""",
    """    let (want_x, want_z, v_in) = (s.x, s.z, (s.vx, s.vz));
    s.wall_hits += walls_k(world, s, test_feet, 0.005, true, true);
    if on(&SBX_VREMOVE) {
        (s.vx, s.vz) = v_in;
        let (px, pz) = (s.x - want_x, s.z - want_z);
        let pl = (px * px + pz * pz).sqrt();
        if pl > 1e-9 { let vn = (s.vx * px + s.vz * pz) / pl; if vn < 0.0 { s.vx -= px / pl * vn; s.vz -= pz / pl * vn; } }
    }""")
rep("""        if h > s.y + TINY && h <= test_feet + STEP + 0.005 && headroom""",
    """        if h > s.y + TINY && (!on(&SBX_STEPFEET) || h > test_feet + TINY) && h <= test_feet + STEP + 0.005 && headroom""")
rep("""    if let Some((px, pz)) = s.pullv {
        if px * s.vx + pz * s.vz < 0.0 { s.pullv = None; } else {""",
    """    let mut pull_ran = false;
    if let Some((px, pz)) = s.pullv {
        if px * s.vx + pz * s.vz < 0.0 { s.pullv = None; } else {
            pull_ran = true;""")
rep("""    let rad = if s.pullv.is_some() { R } else { FOOT };""",
    """    let rad = if s.pullv.is_some() || (on(&SBX_STAND) && pull_ran) { R } else { FOOT };""")
rep("""static EASE_K14: AtomicBool = AtomicBool::new(false);
""", """static EASE_K14: AtomicBool = AtomicBool::new(false);
static SBX_VREMOVE: AtomicBool = AtomicBool::new(false);
static SBX_STEPFEET: AtomicBool = AtomicBool::new(false);
static SBX_STAND: AtomicBool = AtomicBool::new(false);
""")

# 11. main: the switches, the group name, the b22k group, the C22 line.
rep("""("M11_PULL", &M11_PULL), ("PUSH_ONE", &PUSH_ONE)] {""",
    """("M11_PULL", &M11_PULL), ("PUSH_ONE", &PUSH_ONE), ("WISH_CAP", &WISH_CAP), ("PULL_KEEP", &PULL_KEEP), ("STALL_FIX", &STALL_FIX), ("EASE_K14", &EASE_K14), ("SBX_VREMOVE", &SBX_VREMOVE), ("SBX_STEPFEET", &SBX_STEPFEET), ("SBX_STAND", &SBX_STAND)] {""")
rep("""    let world = scene();
    let v0 = if on(&RULES_NUMS)""", """    let _ = GROUP_NAME.set(std::env::args().nth(2).unwrap_or_default());
    let world = scene();
    let v0 = if on(&RULES_NUMS)""")
rep("""Some("b21k") => block21c(body, v0), _ =>""", """Some("b21k") => block21c(body, v0), Some("b22k") => block22k(body, v0), _ =>""")
rep("""        c(&WP_PASSES[0]), c(&WP_PASSES[1]), c(&WP_PASSES[2]), c(&WP_CAP), c(&PP_PASSES[0]), c(&PP_PASSES[1]), c(&PP_PASSES[2]), c(&PP_MOVED), c(&PP_CAP), c(&PP_SETBACK), c(&PUSH_VEL), c(&OVER_STEPS), c(&OVER_STEPS_PULL));
}""", """        c(&WP_PASSES[0]), c(&WP_PASSES[1]), c(&WP_PASSES[2]), c(&WP_CAP), c(&PP_PASSES[0]), c(&PP_PASSES[1]), c(&PP_PASSES[2]), c(&PP_MOVED), c(&PP_CAP), c(&PP_SETBACK), c(&PUSH_VEL), c(&OVER_STEPS), c(&OVER_STEPS_PULL));
    let pf = |a: &AtomicU64| f32::from_bits(a.load(Relaxed) as u32);
    eprintln!("C22 wish cap acted {} | step-ups with no own pull: kept a running pull over-only {} toward {}, none running {} | stall fix: contacts passed over walk {} pull {} push {} (sweeps walk {} pull {} push {}) | overlap above 1e-6 m right after a sweep the fix acted in: walk {} (worst {:.3e}) pull {} ({:.3e}) push {} ({:.3e}) | at tick end: {} soldier-ticks (worst {:.3e}), in ticks the fix acted {} ({:.3e}) | after the push's wall pass {} ({:.3e})",
        c(&CAP_ACTED), c(&KEPT_OVER), c(&KEPT_TOWARD), c(&KEEP_NONE_IDLE), c(&FIX_SKIP[0]), c(&FIX_SKIP[1]), c(&FIX_SKIP[2]), c(&FIX_SWEEPS[0]), c(&FIX_SWEEPS[1]), c(&FIX_SWEEPS[2]),
        c(&PEN_AFTER_FIX_N[0]), pf(&PEN_AFTER_FIX[0]), c(&PEN_AFTER_FIX_N[1]), pf(&PEN_AFTER_FIX[1]), c(&PEN_AFTER_FIX_N[2]), pf(&PEN_AFTER_FIX[2]),
        c(&PEN_END_N), pf(&PEN_END), c(&PEN_END_FIX_N), pf(&PEN_END_FIX), c(&PEN_PUSH_N), pf(&PEN_PUSH));
}

/// Block 22, ruling 8 condition 2: rr21_corner_stall's case in the full tick. The box x -2..0, z -2..0, 2.5 m high;
/// start (x0, 1.0) feet 0, wish (0, -1), 40 ticks; x0 = 0.0025 + k x 0.0025 (k 0..160, while x0 < R). First contact:
/// the first tick whose walk sweep met the box (pass 1 had a hit). Unmoved: a tick whose end (x, z) equals its start
/// by bits; counted from the first-contact tick on (that tick included). Held: z > -1 after 40 ticks (rr21's test).
/// Inside: his circle more than 1e-6 m into the box at a tick's end.
fn block22k(body: Body, v0: f32) {
    let corner = vec![bx([-2.0, 0.0, -2.0], [0.0, 2.5, 0.0])];
    for sp in [6.3_f32, 9.576, 13.27] {
        let (mut held, mut runs, mut worst_unmoved, mut inside_ticks, mut inside_runs, mut no_contact) = (0, 0, 0u32, 0u32, 0u32, 0u32);
        let (mut on_face, mut x_lo, mut x_hi, mut z_hi) = (0u32, f32::INFINITY, f32::NEG_INFINITY, f32::NEG_INFINITY);
        let mut worst_at = String::new();
        let mut hist = [0u32; 41];
        let mut first: Vec<String> = Vec::new();
        for k in 0..160 {
            let x0 = 0.0025 + k as f32 * 0.0025;
            if x0 >= R { break; }
            runs += 1;
            let mut s = start(x0, 1.0, 0.0);
            let (mut contact, mut unmoved, mut ins) = (None, 0u32, 0u32);
            for t in 0..40 {
                let (bx0, bz0) = (s.x.to_bits(), s.z.to_bits());
                tick(&corner, &mut s, body, (0.0, -1.0), sp, false, v0);
                if contact.is_none() && WALK_HIT.with(|f| f.get()) { contact = Some(t); }
                if contact.is_some() && s.x.to_bits() == bx0 && s.z.to_bits() == bz0 { unmoved += 1; }
                if pen_of(&corner[0], &s) > 1e-6 { ins += 1; }
            }
            if contact.is_none() { no_contact += 1; }
            hist[unmoved as usize] += 1;
            if worst_at.is_empty() || unmoved > worst_unmoved { worst_unmoved = unmoved; worst_at = format!("x0 {x0:.4} first contact tick {contact:?} end ({:.7}, {:.7})", s.x, s.z); }
            inside_ticks += ins; inside_runs += u32::from(ins > 0);
            if s.z > -1.0 { held += 1; if first.len() < 5 { first.push(format!("x0 {x0:.4}: end ({:.6}, {:.6}) {unmoved} unmoved after contact", s.x, s.z)); } }
            if s.z < 0.0 && (s.x - R).abs() <= 1e-3 { on_face += 1; }
            x_lo = x_lo.min(s.x); x_hi = x_hi.max(s.x); z_hi = z_hi.max(s.z);
        }
        let h: Vec<String> = hist.iter().enumerate().filter(|(_, n)| **n > 0).map(|(u, n)| format!("{u}:{n}")).collect();
        println!("b22K R {R} one corner, -z at {sp}: {held} of {runs} runs held (z > -1 after 40 ticks); ended on the +x face below z 0 (|x - R| <= 1e-3) {on_face}; end x {x_lo:.7} to {x_hi:.7}, highest end z {z_hi:.4}; runs with no contact {no_contact}; unmoved ticks after the first contact, worst {worst_unmoved} ({worst_at}), per run (unmoved:runs) {}; ticks inside {inside_ticks} in {inside_runs} runs; held: {}",
            h.join(" "), first.join("; "));
    }
}""")

open(sys.argv[2], "w").write(src)
print("patched", len(src))
