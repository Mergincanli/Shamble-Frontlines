# Scratch: appends a printing probe to ws-b's movement_yard.rs (ws-b = today's crates with the slope rule's prototype
# patch): a steep ramp of several runs with a level box at its head (the plan's piece among them), walked into from
# below at the three case speeds; prints where he ends, whether he ever stood above 0.01 m, and the highest feet.
p = "/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/ws-b/crates/sim/src/movement_yard.rs"
s = open(p).read()
assert "fn probe_steep_head" not in s
s += r'''
#[test]
fn probe_steep_head() {
    // (ramp low x, ramp high x, rise, box to x): the head ramps, shorter ones, and the plan's piece.
    let shapes: [(f32, f32, f32, f32); 6] = [
        (59.8, 60.0, 1.5, 63.0),
        (59.7, 60.0, 1.5, 63.0),
        (59.5, 60.0, 1.5, 63.0),
        (59.2, 60.0, 1.5, 63.0),
        (59.0, 60.0, 1.5, 63.0),
        (57.0, 58.0, 1.5, 61.0),
    ];
    for (low, high, rise, end) in shapes {
        let statics = world_of(&[
            ramp([low, 0.0, 8.0], [high, rise, 12.0], 0, true),
            block([high, 0.0, 8.0], [end, rise, 12.0]),
        ]);
        for speed in SPEEDS {
            let rules = at_walk(speed);
            let mut s = Walker::standing(&rules, low - 3.0, 10.0, 0.0);
            let (mut highest, mut stood_high) = (0.0_f32, false);
            for _ in 0..90 {
                s.tick(&statics, &rules, (1.0, 0.0), false);
                highest = max_f32(highest, s.y());
                stood_high |= s.grounded() && s.y() > 0.01;
            }
            println!(
                "PROBE ramp x {low}..{high} rise {rise} box to {end} at {speed}: ends x {} y {} grounded {} highest {highest} stood above floor {stood_high}",
                s.x(),
                s.y(),
                s.grounded()
            );
        }
    }
}
'''
open(p, "w").write(s)
print("ok")
