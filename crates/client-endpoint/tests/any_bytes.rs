//! The client endpoint takes whatever the link and the page hand it (ADR 0001 part 5): it is fed valid, changed
//! and random snapshots and join answers between its commands, from a fixed seed, and must not panic, must keep
//! its own rules, and must go on writing valid inputs. The decoders have their own, larger test
//! (`protocol/tests/decoder_inputs.rs`); this one is for what lies behind them: the join, the echo check, the
//! repeats, the press pacer and the cast of the cursor's ray. The room has the same kind of test against a client
//! that lies (`room/tests/any_bytes.rs`).

use client_endpoint::endpoint::{Endpoint, EndpointState};
use client_endpoint::layout::{LAYOUT_HASH, Section, field, section, section_offset};
use client_endpoint::post::{Post, PostRay, clamp_move};
use content::map::{Bounds, Form, MapDocument, Shape};
use protocol::codec::{
    Control, KIND_SNAPSHOT, OWN_WEAPON_BYTES, decode_control, decode_input, encode_control,
    encode_snapshot,
};
use protocol::messages::{
    AimPoint, Command, Input, JoinAccepted, JoinRejected, MAX_OTHERS, MAX_SHOTS, NO_HIT,
    OtherSoldier, OwnSoldier, OwnState, OwnWeapon, REDUNDANCY_CAP, RejectReason, SHOT_STOP_MOST,
    SOLDIER_FLAGS, SOLDIER_OCCUPIED, SOLDIER_SPRINT_LOCKED, ShotEvent, Snapshot, WEAPON_FLAGS,
    shot_stop_is_soldier,
};
use protocol::wrap::press_edges;
use sim::aim::AimCm;
use sim::collision::StaticWorld;
use sim::{BUTTONS, move_in_reach};

const HASH: [u8; 32] = [0xC4; 32];
/// Each test runs this many matches of this many calls, about a second in a debug build: a match that a lie has
/// spoilt (a sequence far ahead that ran, a rejected join) ends with its match, and the next one starts clean.
const MATCHES: u32 = 100;
const CALLS: u32 = 3_000;

/// The block's shots, where the layout puts them: the header's count, the section and its start, and in a row the
/// stop kind and the first of its six floats (the start's three, then the end's, four bytes apart).
const SHOT_COUNT: usize = field("header", "shot_count")
    .expect("the header counts the shots")
    .offset as usize;
const SHOTS: Section = section("shots").expect("the block has its shots");
const SHOTS_AT: usize = section_offset("shots").expect("the block has its shots") as usize;
const SHOT_STOP: usize = field("shots", "stop").expect("a shot has its stop").offset as usize;
const SHOT_FLOATS: usize = field("shots", "start_x")
    .expect("a shot has its start")
    .offset as usize;
/// The block's soldiers (the dummy and the hit): the header's count, the section and its start, and in a row the
/// flags and the first of its eight floats (the feet's three, the speed's three, the facing's two, four bytes apart).
const SOLDIER_COUNT: usize = field("header", "soldier_count")
    .expect("the header counts the soldiers")
    .offset as usize;
const SOLDIERS: Section = section("soldiers").expect("the block has its soldiers");
const SOLDIERS_AT: usize = section_offset("soldiers").expect("the block has its soldiers") as usize;
const SOLDIER_FLAGS_AT: usize = field("soldiers", "flags")
    .expect("a soldier has his flags")
    .offset as usize;
const SOLDIER_FLOATS: usize = field("soldiers", "pos_x")
    .expect("a soldier has his feet")
    .offset as usize;

/// splitmix64: a fixed stream, so a failure names its call and comes again.
struct Random(u64);

impl Random {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mixed = (self.0 ^ (self.0 >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        let mixed = (mixed ^ (mixed >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        mixed ^ (mixed >> 31)
    }

    fn below(&mut self, bound: u64) -> u64 {
        self.next() % bound
    }

    fn chance(&mut self, per_100: u64) -> bool {
        self.below(100) < per_100
    }

    /// Within `spread` of `base` either way; one time in ten anywhere.
    fn near(&mut self, base: u32, spread: u32) -> u32 {
        let anywhere = self.next() as u32;
        let by = self.below(2 * u64::from(spread) + 1) as u32;
        if self.chance(10) {
            anywhere
        } else {
            base.wrapping_sub(spread).wrapping_add(by)
        }
    }

    /// A sequence or none, as a snapshot carries them.
    fn sequence(&mut self, near: u16) -> Option<u16> {
        let sequence = self.near(u32::from(near), 4) as u16;
        self.chance(90).then_some(sequence)
    }

    /// Changes the bytes a little: a bit, a byte, a cut, a byte more.
    fn change(&mut self, bytes: &mut Vec<u8>) {
        for _ in 0..=self.below(3) {
            let at = self.below(bytes.len().max(1) as u64) as usize;
            match (self.below(4), bytes.get_mut(at)) {
                (0, Some(byte)) => *byte ^= 1 << self.below(8),
                (1, Some(byte)) => *byte = self.next() as u8,
                (2, _) => bytes.truncate(at),
                _ => bytes.insert(at, self.next() as u8),
            }
        }
    }

    /// Up to 300 random bytes, half the time behind this kind byte.
    fn fill(&mut self, bytes: &mut Vec<u8>, kind: u8) {
        bytes.clear();
        for _ in 0..self.below(300) {
            bytes.push(self.next() as u8);
        }
        if let (true, Some(first)) = (self.chance(50), bytes.first_mut()) {
            *first = kind;
        }
    }

    /// One of a cursor ray's six numbers: a place on or near the map, a zero, any bit pattern at all (numbers that
    /// are none and the infinities among them), a number beyond the cast's reach, or one of the ends.
    fn ray_part(&mut self) -> f32 {
        const ENDS: [f32; 8] = [
            f32::NAN,
            f32::INFINITY,
            f32::NEG_INFINITY,
            f32::MAX,
            f32::MIN,
            f32::MIN_POSITIVE,
            -0.0,
            -1.0e-30,
        ];
        match self.below(100) {
            0..=54 => (self.below(8_001) as f32 - 4_000.0) / 100.0,
            55..=69 => 0.0,
            70..=84 => f32::from_bits(self.next() as u32),
            85..=92 => (self.below(2_001) as f32 - 1_000.0) * 4_194.304,
            _ => ENDS[self.below(ENDS.len() as u64) as usize],
        }
    }

    /// The bits of a float a room might send: mostly a finite number near the map, now and then any bits at all (a
    /// number that is none among them, which makes the record no record).
    fn float_bits(&mut self) -> u32 {
        if self.chance(97) {
            ((self.below(8_001) as f32 - 4_000.0) / 100.0).to_bits()
        } else {
            self.next() as u32
        }
    }

    /// A shot a decoder takes: any slot, generation and gun, a stop kind among the seven, six finite floats, and the
    /// stop's hit: a soldier's names a slot of the match with any generation and damage, any other none.
    fn shot(&mut self) -> ShotEvent {
        let finite = |random: &mut Self| loop {
            let bits = random.next() as u32;
            if f32::from_bits(bits).is_finite() {
                return bits;
            }
        };
        let stop = self.below(u64::from(SHOT_STOP_MOST) + 1) as u8;
        let (hit_slot, hit_generation, damage) = if shot_stop_is_soldier(stop) {
            (
                self.below(48) as u16,
                self.next() as u16,
                self.next() as u16,
            )
        } else {
            (NO_HIT, NO_HIT, 0)
        };
        ShotEvent {
            slot: self.next() as u16,
            generation: self.next() as u16,
            gun: self.next() as u8,
            stop,
            start: [(); 3].map(|()| finite(self)),
            end: [(); 3].map(|()| finite(self)),
            hit_slot,
            hit_generation,
            damage,
        }
    }

    /// Other soldiers as a room sends them (the dummy and the hit), each a record a decoder takes: up to 47, slots
    /// rising below 48, occupied with flags among the six but the sprint lock, feet and facing finite (most near the
    /// map, some anywhere an f32 reaches), any generation, team and health. The slot `own` is left out but in one
    /// list in twenty, where it is put in as the lie the endpoint must refuse. Gives the list, its count and whether
    /// it names `own`.
    fn others(&mut self, own: u16) -> ([OtherSoldier; MAX_OTHERS], u8, bool) {
        let finite = |random: &mut Self| loop {
            let bits = if random.chance(50) {
                random.float_bits()
            } else {
                random.next() as u32
            };
            if f32::from_bits(bits).is_finite() {
                return bits;
            }
        };
        let lie = self.chance(5);
        let (mut others, mut count, mut named) = ([OtherSoldier::NONE; MAX_OTHERS], 0_u8, false);
        for slot in 0..48_u16 {
            let wanted = if slot == own { lie } else { self.chance(40) };
            if !wanted || usize::from(count) == MAX_OTHERS {
                continue;
            }
            others[usize::from(count)] = OtherSoldier {
                slot,
                generation: self.next() as u16,
                flags: (self.next() as u8 & SOLDIER_FLAGS & !SOLDIER_SPRINT_LOCKED)
                    | SOLDIER_OCCUPIED,
                team: self.next() as u8,
                position: [(); 3].map(|()| finite(self)),
                facing: [(); 2].map(|()| finite(self)),
                health: self.next() as u16,
            };
            (count, named) = (count + 1, named || slot == own);
        }
        (others, count, named)
    }

    /// A soldier's record: mostly one a decoder takes, now and then with a flag bit that means nothing (his or his
    /// weapon's), with the occupied bit clear, or with a float that is no finite number. His weapon's other
    /// fields are any whole numbers.
    fn soldier(&mut self) -> OwnSoldier {
        let flags = if self.chance(95) {
            self.next() as u8 & SOLDIER_FLAGS | SOLDIER_OCCUPIED
        } else {
            self.next() as u8
        };
        let weapon_flags = if self.chance(95) {
            self.next() as u8 & WEAPON_FLAGS
        } else {
            self.next() as u8
        };
        let weapon = OwnWeapon {
            gun: self.next() as u8,
            flags: weapon_flags,
            cooldown: self.next() as u16,
            raise: self.next() as u16,
            ammo: self.next() as u16,
            reload: self.next() as u16,
            stowed: self.next() as u16,
        };
        OwnSoldier {
            generation: self.next() as u16,
            flags,
            team: self.next() as u8,
            position: [(); 3].map(|()| self.float_bits()),
            velocity: [(); 3].map(|()| self.float_bits()),
            stamina: self.next(),
            facing: [(); 2].map(|()| self.float_bits()),
            held_move: [self.next() as i8, self.next() as i8],
            aim: AimPoint {
                x: self.next() as i16,
                y: self.next() as u16,
                z: self.next() as i16,
            },
            pull: [(); 2].map(|()| self.float_bits()),
            weapon,
            health: self.next() as u16,
        }
    }

    /// Moves some press counts by a little, and now and then anywhere.
    fn press(&mut self, presses: &mut [u8; BUTTONS]) {
        for count in presses {
            match self.below(100) {
                0..=14 => *count = count.wrapping_add(self.below(3) as u8),
                15 => *count = self.next() as u8,
                _ => {}
            }
        }
    }
}

fn control_bytes(control: &Control) -> Vec<u8> {
    let mut bytes = Vec::new();
    encode_control(control, &mut bytes).expect("it has a wire form");
    bytes
}

/// The map the endpoint casts against: its bounds leave the origin outside (x from 10 to 40 m), with a box and a
/// tall thin wall in it.
fn world() -> StaticWorld {
    let shape = |id: &str, min, max| Shape {
        id: id.to_owned(),
        min,
        max,
        form: Form::Box,
    };
    let map = MapDocument {
        id: "aimed".to_owned(),
        bounds: Bounds {
            min: [10.0, 0.0, -10.0],
            max: [40.0, 20.0, 10.0],
        },
        spawns: Vec::new(),
        shapes: vec![
            shape("box", [20.0, 0.0, -2.0], [24.0, 2.0, 2.0]),
            shape("wall", [30.0, 0.0, -8.0], [30.2, 18.0, 8.0]),
        ],
        regions: Vec::new(),
    };
    StaticWorld::build(&map).expect("the map makes a world")
}

/// The endpoint against a room that keeps the rules and lies in one field of one snapshot in five, with bytes
/// that are seldom changed on the way, and a page that posts anything, its cursor ray included (netcode-architect's
/// T2-8: numbers that are none, infinities, numbers beyond the cast's reach, a ray with no direction). Whatever
/// arrives: every input it writes is valid, carries the next sequence for the next tick first and at most the cap,
/// moves no press counter by more than one, carries an aim inside the map's bounds or "no aim" and a move within the
/// reach, and the block stays whole.
#[test]
fn the_endpoint_keeps_its_rules_whatever_arrives() {
    let mut random = Random(0xE9);
    let world = world();
    // Commands that carried a real aim, and commands that carried none.
    let (mut aimed, mut unaimed) = (0u32, 0u32);
    // Snapshots handed in while the endpoint held a soldier, and snapshots whose one fault was a weapon flag bit
    // that means nothing.
    let (mut soldiers, mut weapon_lies) = (0u32, 0u32);
    // Shots the room put in its snapshots, and shots the blocks showed.
    let (mut shots_sent, mut shots_shown) = (0u64, 0u64);
    // Other soldiers the room put in its snapshots, rows the blocks showed, and snapshots refused for naming his own
    // slot among the others (the dummy and the hit; the review's SA-2, NC-4 and RR-4).
    let (mut others_sent, mut rows_shown, mut own_refused) = (0u64, 0u64, 0u32);
    let answers = [
        control_bytes(&Control::JoinAccepted(JoinAccepted {
            slot: 0,
            team: 0,
            squad: 0,
            mode_id: "skeleton".to_owned(),
            mode_hash: [0; 32],
            content_hash: HASH,
            server_tick: 9,
            tick_rate_hz: 30,
            snapshot_rate_hz: 30,
        })),
        control_bytes(&Control::JoinRejected(JoinRejected {
            reason: RejectReason::RoomFull,
        })),
    ];
    let (mut bytes, mut written) = (Vec::new(), Vec::new());
    let (acks, commands) = (Vec::new(), Vec::new());
    let mut input = Input { acks, commands };
    let (mut built, mut rejected, mut counts) = (0u32, 0u32, [0u64; 5]);
    // Rays refused (a number of the six not finite) and rays that met nothing, over all the matches.
    let mut rays = [0u64; 2];
    for life in 0..MATCHES {
        let first_sequence = (life * 7919) as u16;
        let mut endpoint = Endpoint::new(
            HASH,
            first_sequence,
            0,
            world.clone(),
            random.next(),
            [0.35, 1.7],
        )
        .expect("no padding is allowed");
        let (mut post, mut server_tick) = (Post::NONE, 1_000_000 * life);
        // The newest command of the input built last, and how many datagrams the endpoint was handed.
        let mut last: Option<Command> = None;
        let mut handed = 0u32;
        // His slot, from the join answer that seated the endpoint (a changed answer can seat it elsewhere).
        let mut seat: Option<u16> = None;
        for call in 0..CALLS {
            if matches!(endpoint.state(), EndpointState::Rejected(_)) {
                rejected += 1;
                break;
            }
            let at = format!("match {life}, call {call}");
            let sequence = last.as_ref().map_or(first_sequence, |last| last.sequence);
            match random.below(100) {
                0..=34 => {
                    post.number = random.near(post.number, 2);
                    post.buttons = random.next() as u16;
                    random.press(&mut post.presses);
                    // Any two whole numbers, held to the reach as the bindings hold them; any six ray numbers.
                    (post.move_x, post.move_y) =
                        clamp_move(random.next() as i8, random.next() as i8);
                    post.ray = PostRay::from_numbers([(); 6].map(|()| random.ray_part()));
                    endpoint.set_post(post);
                    if !endpoint.build_input(&mut written) {
                        continue;
                    }
                    decode_input(&written, &mut input).expect("the endpoint writes a valid input");
                    let carried = input.commands.len();
                    assert!(
                        (1..=REDUNDANCY_CAP).contains(&carried),
                        "{at}: {carried} commands"
                    );
                    let newest = input.commands.swap_remove(0);
                    assert_eq!((newest.move_x, newest.move_y), (post.move_x, post.move_y));
                    assert!(move_in_reach(newest.move_x, newest.move_y), "{at}");
                    let aim = AimCm {
                        x: newest.aim.x,
                        y: newest.aim.y,
                        z: newest.aim.z,
                    };
                    if aim == AimCm::NONE {
                        unaimed += 1;
                    } else {
                        assert!(world.holds_cm(aim), "{at}: {:?} gave {aim:?}", post.ray);
                        aimed += 1;
                    }
                    if let Some(last) = &last {
                        assert_eq!(newest.sequence, last.sequence.wrapping_add(1), "{at}");
                        assert_eq!(newest.tick, last.tick + 1, "{at}");
                        let moved = last.presses.iter().zip(newest.presses);
                        let most = moved.map(|(old, new)| press_edges(*old, new)).max();
                        assert!(most <= Some(1), "{at}: a counter moved by {most:?}");
                    }
                    (last, built) = (Some(newest), built + 1);
                }
                35..=74 => {
                    server_tick += 1;
                    let mut snapshot = Snapshot {
                        server_tick,
                        baseline_tick: None,
                        newest_command_received: Some(sequence),
                        last_processed_command: Some(sequence),
                        group: 0,
                        own: Some(OwnState {
                            buttons: random.next() as u16,
                            presses: last.as_ref().map_or([0; BUTTONS], |last| last.presses),
                        }),
                        soldier: random.chance(90).then(|| random.soldier()),
                        shots: [ShotEvent::NONE; MAX_SHOTS],
                        shot_count: 0,
                        others: [OtherSoldier::NONE; MAX_OTHERS],
                        other_count: 0,
                    };
                    match random.below(25) {
                        0 => snapshot.server_tick = random.near(server_tick, 3),
                        1 => snapshot.newest_command_received = random.sequence(sequence),
                        2 => snapshot.last_processed_command = random.sequence(sequence),
                        3 => {
                            snapshot.own = random.chance(50).then(|| OwnState {
                                buttons: 0,
                                presses: [random.next() as u8; BUTTONS],
                            })
                        }
                        4 => snapshot.group = random.next() as u8,
                        _ => {}
                    }
                    // A weapon flag bit that means nothing has no wire form, so the encoder would refuse the record
                    // and the endpoint would never meet it: the record is written without the bit, and the byte is
                    // put back in its place (the record closes the snapshot, the weapon's 12 bytes and his health's
                    // two close the record, and the weapon's flags are the second of its 12).
                    let lie = snapshot.soldier.as_mut().and_then(|soldier| {
                        let flags = soldier.weapon.flags;
                        soldier.weapon.flags &= WEAPON_FLAGS;
                        (flags & !WEAPON_FLAGS != 0).then_some(flags)
                    });
                    // The tick's shots (the shot's pull request), one snapshot in five: any count up to the list's
                    // 48, each a shot a decoder takes. Only where no weapon lie is put back: the shots follow the
                    // soldier's record, which then no longer closes the snapshot.
                    if lie.is_none() && random.chance(20) {
                        let count = random.below(49) as u8;
                        for place in snapshot.shots.iter_mut().take(usize::from(count)) {
                            *place = random.shot();
                        }
                        snapshot.shot_count = count;
                        shots_sent += u64::from(count);
                    }
                    // The other soldiers, one snapshot in five where no weapon lie is put back: a list a decoder
                    // takes, which names his own slot one time in twenty.
                    let mut names_him = false;
                    if lie.is_none() && random.chance(20) {
                        let (others, count, named) = random.others(seat.unwrap_or(u16::MAX));
                        (snapshot.others, snapshot.other_count, names_him) = (others, count, named);
                        others_sent += u64::from(count);
                    }
                    let mut lied = false;
                    if encode_snapshot(&snapshot, &mut bytes).is_err() {
                        random.fill(&mut bytes, KIND_SNAPSHOT);
                        names_him = false;
                    } else if let Some(flags) = lie {
                        let at = bytes.len() - 2 - OWN_WEAPON_BYTES + 1;
                        (bytes[at], lied) = (flags, true);
                    }
                    // Seldom: one changed bit in the tick can put it far ahead, and every snapshot after that
                    // one is late for the rest of the match.
                    if random.chance(3) {
                        random.change(&mut bytes);
                        (lied, names_him) = (false, false);
                    }
                    let (held, taken) = (endpoint.soldier().cloned(), endpoint.readout().received);
                    let refused = endpoint.readout().refused;
                    endpoint.on_datagram(&bytes);
                    handed += 1;
                    // A snapshot whose one fault is that bit is refused whole, whatever else it brought.
                    if lied {
                        assert_eq!(endpoint.readout().refused, refused + 1, "{at}");
                        weapon_lies += 1;
                    }
                    // So is one that names his own slot among the others, once he has a seat.
                    if names_him {
                        assert_eq!(endpoint.readout().refused, refused + 1, "{at}");
                        own_refused += 1;
                    }
                    // The soldier the endpoint holds is one a decoder takes (his flags among the six and occupied,
                    // his weapon's among its one, every float finite), and he changes only with a snapshot that
                    // was taken.
                    if let Some(soldier) = endpoint.soldier() {
                        let floats = (soldier.position.iter().chain(&soldier.velocity))
                            .chain(&soldier.facing)
                            .chain(&soldier.pull);
                        assert!(
                            floats.copied().all(|bits| f32::from_bits(bits).is_finite()),
                            "{at}"
                        );
                        assert_eq!(soldier.flags & !SOLDIER_FLAGS, 0, "{at}");
                        assert_ne!(soldier.flags & SOLDIER_OCCUPIED, 0, "{at}");
                        assert_eq!(soldier.weapon.flags & !WEAPON_FLAGS, 0, "{at}");
                        soldiers += 1;
                    }
                    if endpoint.readout().received == taken {
                        assert_eq!(endpoint.soldier(), held.as_ref(), "{at}");
                    }
                }
                75..=84 => {
                    random.fill(&mut bytes, KIND_SNAPSHOT);
                    endpoint.on_datagram(&bytes);
                    handed += 1;
                }
                85..=94 => {
                    bytes.clone_from(&answers[usize::from(random.chance(30))]);
                    if random.chance(60) {
                        random.change(&mut bytes);
                    }
                    let joined = endpoint.state() == EndpointState::Joined;
                    let _ = endpoint.on_control(&bytes);
                    if !joined
                        && endpoint.state() == EndpointState::Joined
                        && let Ok(Control::JoinAccepted(answer)) = decode_control(&bytes)
                    {
                        seat = Some(u16::from(answer.slot));
                    }
                }
                _ => {
                    endpoint.write_block(random.next() as u32);
                    let block = endpoint.block();
                    assert_eq!(block[4..8], LAYOUT_HASH.to_le_bytes(), "{at}");
                    // The block's shots: at most the section's rows, each with a stop kind the wire has and six
                    // finite floats, and every row past the count all zero.
                    let word = |place: usize| {
                        let bytes = [0, 1, 2, 3].map(|k| block[place + k]);
                        u32::from_le_bytes(bytes)
                    };
                    let (rows, stride) = (SHOTS.rows as usize, SHOTS.stride as usize);
                    let count = word(SHOT_COUNT) as usize;
                    assert!(count <= rows, "{at}: {count} shots in a block");
                    for row in (SHOTS_AT..).step_by(stride).take(count) {
                        assert!(block[row + SHOT_STOP] <= SHOT_STOP_MOST, "{at}");
                        let floats = (0..6).map(|k| word(row + SHOT_FLOATS + 4 * k));
                        assert!(floats.map(f32::from_bits).all(f32::is_finite), "{at}");
                    }
                    let past = &block[SHOTS_AT + stride * count..SHOTS_AT + stride * rows];
                    assert!(past.iter().all(|byte| *byte == 0), "{at}");
                    shots_shown += count as u64;
                    // The block's soldiers: the header counts its occupied rows, each with flags among the six and
                    // eight finite floats; a row not occupied is all zero.
                    let (rows, stride) = (SOLDIERS.rows as usize, SOLDIERS.stride as usize);
                    let mut occupied = 0_u32;
                    for (slot, row) in (SOLDIERS_AT..).step_by(stride).take(rows).enumerate() {
                        let flags = block[row + SOLDIER_FLAGS_AT];
                        if flags & SOLDIER_OCCUPIED == 0 {
                            assert!(
                                block[row..row + stride].iter().all(|byte| *byte == 0),
                                "{at}"
                            );
                            continue;
                        }
                        assert_eq!(flags & !SOLDIER_FLAGS, 0, "{at}");
                        let floats = (0..8).map(|k| word(row + SOLDIER_FLOATS + 4 * k));
                        assert!(floats.map(f32::from_bits).all(f32::is_finite), "{at}");
                        occupied += 1;
                        rows_shown += u64::from(seat != Some(slot as u16));
                    }
                    assert_eq!(word(SOLDIER_COUNT), occupied, "{at}");
                }
            }
        }
        let readout = endpoint.readout();
        assert_eq!(readout.unwritten, 0);
        rays[0] += u64::from(readout.rays_refused);
        rays[1] += u64::from(readout.rays_missed);
        // Every datagram handed in was taken, late or refused: none is counted twice and none is counted nowhere.
        let counted = readout.received + readout.late + readout.refused;
        assert_eq!(counted, handed, "match {life}");
        let counted = [
            readout.received,
            readout.late,
            readout.refused,
            readout.presses_lost,
            readout.presses_doubled,
        ];
        for (total, count) in counts.iter_mut().zip(counted) {
            *total += u64::from(count);
        }
    }
    // The run did its work: many inputs were built, some matches were refused at the join, and snapshots were
    // taken, came late, were refused, and echoed too few presses and too many.
    println!(
        "the endpoint: {built} inputs built, {rejected} joins rejected, snapshots and presses {counts:?}; \
         {aimed} commands with an aim and {unaimed} with none, rays refused and missed {rays:?}; \
         {weapon_lies} snapshots refused for a weapon flag bit alone; {shots_sent} shots sent and {shots_shown} \
         shown in blocks"
    );
    // Every kind of ray came by, many times: aims onto the map, rays that are none and rays that met nothing.
    assert!(aimed > 2_000 && unaimed > 2_000, "{aimed} {unaimed}");
    assert!(rays.iter().all(|count| *count > 2_000), "{rays:?}");
    assert_eq!(u64::from(aimed + unaimed), u64::from(built));
    assert!(soldiers > 10_000, "{soldiers}");
    assert!(weapon_lies > 1_000, "{weapon_lies}");
    // Shots came by many times, and blocks showed many of them: none past a block's rows, none without its stop.
    assert!(
        shots_sent > 10_000 && shots_shown > 1_000,
        "{shots_sent} {shots_shown}"
    );
    // Other soldiers came by many times, blocks showed many rows of them, and snapshots that named his own slot
    // among them were refused, each one.
    println!(
        "{others_sent} other soldiers sent, {rows_shown} rows of theirs shown, {own_refused} refused for his slot"
    );
    assert!(
        others_sent > 100_000 && rows_shown > 10_000 && own_refused > 100,
        "{others_sent} {rows_shown} {own_refused}"
    );
    assert!(
        built > 30_000 && rejected > 10,
        "{built} inputs, {rejected} rejections"
    );
    assert!(counts.iter().all(|count| *count > 1000), "{counts:?}");
}
