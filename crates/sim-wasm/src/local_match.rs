//! Local play's one step (ADR 0002 part 6): the client endpoint and the local server in one place, talking through
//! the real messages over a transport. Plain Rust with no bindings, so it runs natively in tests exactly as it
//! runs in the Worker, and over any backend of the transport interface.
//!
//! One step is one tick, in the draft's order: the endpoint builds the tick's command from the page's newest post
//! and sends it; the server takes what arrived, runs the tick and sends its snapshot; the endpoint takes the
//! snapshot; the block is written. So the command for a tick reaches the server before the server runs that tick,
//! and a press the page posted before a step is in the server's state, and in the block, after that step.

use client_endpoint::endpoint::{Endpoint, EndpointState};
use client_endpoint::post::Post;
use client_endpoint::schedule::LocalSchedule;
use protocol::codec::MAX_MESSAGE_BYTES;
use protocol::loopback::Loopback;
use protocol::transport::{Channel, Delivery, SendError, Side, Transport, TransportPair};
use room::Room;
use sim::collision::StaticWorld;
use sim::rules::Rules;
use sim::weapon::Gun;
use sim::{MatchSetup, SpawnPoint, TICK_HZ};

/// The content hash the join names on both sides: zeros, until change-set 8 brings the bundle's sha256 into the join
/// (ADR 0005, CD-8). The match itself is made on a bundle from change-set 4b on; this hash does not name it yet.
pub const NO_CONTENT: [u8; 32] = [0; 32];

/// The loopback of a local match: each slot takes the longest message there is (`MAX_MESSAGE_BYTES`, a snapshot
/// with every shot), and one step moves at most two messages each way.
#[must_use]
pub fn loopback() -> Loopback {
    const SLOT_BYTES: u16 = {
        assert!(MAX_MESSAGE_BYTES <= u16::MAX as usize);
        MAX_MESSAGE_BYTES as u16
    };
    Loopback::new(SLOT_BYTES, 8)
}

/// One local match: the local server, the client endpoint and the link between them. It owns no state of the exchange
/// itself: the endpoint holds the page's post and writes the block, the room holds the world's state and the match's
/// static collision world, and the endpoint holds a copy of that world of its own, as a client far from its room
/// does, to cast the cursor's ray against.
pub struct LocalMatch<P: TransportPair = Loopback> {
    room: Room,
    endpoint: Endpoint,
    link: P,
    schedule: LocalSchedule,
    /// The bytes that arrived and the bytes to send, each reused for every message.
    incoming: Vec<u8>,
    outgoing: Vec<u8>,
    /// Messages the link did not take; wraps.
    unsent: u32,
}

impl<P: TransportPair> LocalMatch<P> {
    /// A match over `link` with the match's rules and its static world (the room keeps both for every tick, and the
    /// endpoint takes a copy of the world for the aim's cast) and its spawn table (the world's start reads it and the
    /// rules), with the join already on its way; the endpoint's first command has `first_sequence` (0 in play). The
    /// block is whole from the start, and no tick is due before the first `rebase`. `None` when `pad_bytes` is more
    /// padding than the block writer takes.
    #[must_use]
    pub fn new(
        setup: &MatchSetup,
        first_sequence: u16,
        pad_bytes: u32,
        link: P,
        rules: Rules,
        statics: StaticWorld,
        spawns: &[SpawnPoint],
    ) -> Option<Self> {
        let mut local = Self {
            endpoint: Endpoint::new(
                NO_CONTENT,
                first_sequence,
                pad_bytes,
                statics.clone(),
                rules.stamina_full,
                [rules.hit_radius, rules.hit_height],
            )?,
            room: Room::new(setup, NO_CONTENT, rules, statics, spawns),
            link,
            schedule: LocalSchedule::new(0.0, TICK_HZ),
            incoming: Vec::with_capacity(MAX_MESSAGE_BYTES),
            outgoing: Vec::with_capacity(MAX_MESSAGE_BYTES),
            unsent: 0,
        };
        let joined = local.endpoint.join(&mut local.outgoing);
        let mut client = local.link.end(Side::Client);
        let sent = joined
            && client
                .send_reliable(Channel::Control, &local.outgoing)
                .is_ok();
        drop(client);
        local.unsent = u32::from(!sent);
        Some(local)
    }

    #[must_use]
    pub const fn room(&self) -> &Room {
        &self.room
    }

    /// Gives the local server another gun of this rank from the next step on (`Room::set_gun`). The endpoint holds none:
    /// nothing of the gun is predicted yet.
    pub const fn set_gun(&mut self, rank: u8, gun: Gun) {
        self.room.set_gun(rank, gun);
    }

    #[must_use]
    pub const fn endpoint(&self) -> &Endpoint {
        &self.endpoint
    }

    /// Messages the link did not take; wraps. They are in the block's count of refused messages.
    #[must_use]
    pub const fn unsent(&self) -> u32 {
        self.unsent
    }

    /// The block's bytes. Their address does not change for the life of the match.
    #[must_use]
    pub fn block(&self) -> &[u8] {
        self.endpoint.block()
    }

    #[must_use]
    pub const fn block_len(&self) -> u32 {
        self.endpoint.block_len()
    }

    /// The page's newest post, as the host hands it over once per tick. The host keeps the newest by its number;
    /// the match passes on what it is given.
    pub const fn set_post(&mut self, post: Post) {
        self.endpoint.set_post(post);
    }

    /// Runs one tick, writes its block, and returns the time (the host's milliseconds) at which the next tick is
    /// due. `_now_ms` is the host's time now; nothing reads it yet (the link simulator's clock will).
    ///
    /// # Panics
    /// When the local server refuses the join or the endpoint does not take its answer: both sides are one build,
    /// so that is a bug, and the match stops with the reason.
    pub fn step(&mut self, _now_ms: f64) -> f64 {
        let Self {
            room,
            endpoint,
            link,
            incoming,
            outgoing,
            unsent,
            ..
        } = self;
        let mut sent = |result: Result<(), SendError>| {
            *unsent = unsent.wrapping_add(u32::from(result.is_err()));
        };
        if endpoint.build_input(outgoing) {
            sent(link.end(Side::Client).send_unreliable(outgoing));
        }
        {
            let mut server = link.end(Side::Server);
            while let Some(delivery) = server.receive(incoming) {
                match delivery {
                    Delivery::Datagram => room.on_datagram(incoming),
                    Delivery::Reliable(Channel::Control) => {
                        if room.on_control(incoming, outgoing) {
                            sent(server.send_reliable(Channel::Control, outgoing));
                        }
                    }
                }
            }
            if room.step(outgoing) {
                sent(server.send_unreliable(outgoing));
            }
        }
        let mut client = link.end(Side::Client);
        while let Some(delivery) = client.receive(incoming) {
            match delivery {
                Delivery::Datagram => endpoint.on_datagram(incoming),
                Delivery::Reliable(Channel::Control) => {
                    let taken = endpoint.on_control(incoming).is_ok();
                    assert!(
                        taken && endpoint.state() == EndpointState::Joined,
                        "the local server's answer to the join was not an acceptance this build takes"
                    );
                }
            }
        }
        // In local play both sides are here, so the block's count of refused messages is everybody's: with it what
        // could not be sent, and a snapshot the server could not write, so that the page's readout shows either.
        let lost = unsent.wrapping_add(room.counters().snapshots_unwritten);
        endpoint.write_block(room.counters().refused().wrapping_add(lost));
        self.schedule.ticked();
        self.schedule.next_due_ms()
    }

    /// Drops the time up to `now_ms` (at the start, after a pause, or after a stall longer than one wake may catch
    /// up) and returns when the next tick is due: one tick period later.
    pub fn rebase(&mut self, now_ms: f64) -> f64 {
        self.schedule.rebase(now_ms);
        self.schedule.next_due_ms()
    }

    /// The hash of the local server's shared state as it stands (`Room::shared_hash`). No step reads it.
    #[must_use]
    pub fn shared_hash(&self) -> u64 {
        self.room.shared_hash()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use client_endpoint::post::{PostRay, Ray};
    use content::map::{Bounds, Form, MapDocument, Shape, Spawn};
    use protocol::messages::{OwnSoldier, OwnWeapon};
    use protocol::wrap::press_edges;
    use sim::aim::AimCm;
    use sim::soldiers::{AIMING, GROUNDED, SPRINTING, Soldier};
    use sim::vec::V3;
    use sim::weapon::{CLICK_KEPT, Gun, Weapon};
    use sim::{BUTTON_AIM, BUTTON_FIRE, BUTTON_JUMP, BUTTON_SPRINT, BUTTONS, PLAYER_SLOT};

    /// The rules (with the bundle's gun, as a local match carries it), static world and spawn table of the content
    /// crate's test bundle (`bundle::test_bundle`), which every match here is made on.
    fn constants() -> (Rules, StaticWorld, Vec<SpawnPoint>) {
        let bundle = content::bundle::test_bundle();
        let set = content::load(bundle.as_bytes()).expect("the test bundle loads");
        let map = set.map("test-scene").expect("the test map");
        let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
        let gun = Gun::take(&set.weapons()[0]).expect("its weapon table plays");
        let rules = Rules {
            gun: Some(gun),
            ..rules
        };
        let statics = StaticWorld::build(map).expect("the test map builds");
        (rules, statics, sim::soldiers::spawn_points(map))
    }

    /// A match on the test bundle over this link.
    fn over<P: TransportPair>(
        setup: &MatchSetup,
        pad_bytes: u32,
        link: P,
    ) -> Option<LocalMatch<P>> {
        let (rules, statics, spawns) = constants();
        LocalMatch::new(setup, 0, pad_bytes, link, rules, statics, &spawns)
    }

    fn local(start_tick: u32, first_sequence: u16) -> LocalMatch {
        let seed = [7; sim::SEED_BYTES];
        let setup = MatchSetup { seed, start_tick };
        let (rules, statics, spawns) = constants();
        LocalMatch::new(
            &setup,
            first_sequence,
            0,
            loopback(),
            rules,
            statics,
            &spawns,
        )
        .expect("no padding is allowed")
    }

    /// A post with these buttons held and button 0 pressed this many times.
    fn post(number: u32, buttons: u16, first_presses: u8) -> Post {
        let mut presses = [0; BUTTONS];
        presses[0] = first_presses;
        Post {
            number,
            buttons,
            presses,
            ..Post::NONE
        }
    }

    /// Nothing was refused, lost, doubled, late, repeated or skipped on either side.
    fn clean(local: &LocalMatch) {
        let (room, readout) = (local.room().counters(), local.endpoint().readout());
        let room = [
            room.refused(),
            room.late,
            room.missing,
            room.duplicates,
            room.stale,
            room.queue_full,
            room.snapshots_unwritten,
        ];
        assert_eq!(room, [0; 7]);
        let endpoint = [
            readout.refused,
            readout.late,
            readout.unwritten,
            readout.presses_lost,
            readout.presses_doubled,
        ];
        assert_eq!(endpoint, [0; 5]);
        assert_eq!(local.endpoint().pacer().refused(), (0, 0));
        assert_eq!(local.unsent(), 0);
    }

    /// The loopback takes the longest message there is: since the shot a snapshot with every shot, which a slot of
    /// the join's length refused whole, his soldier and the echo with it (the shot's review, NA-1 and EA-2); since
    /// protocol 4 with every other soldier too.
    #[test]
    fn the_loopback_carries_a_snapshot_with_every_shot_whole() {
        use protocol::codec::{MAX_JOIN_BYTES, encode_snapshot};
        use protocol::messages::{
            MAX_OTHERS, MAX_SHOTS, OtherSoldier, OwnState, SHOT_STOP_MOST, SHOT_STOP_SOLDIER,
            SOLDIER_OCCUPIED, ShotEvent, Snapshot,
        };
        assert_eq!(SHOT_STOP_MOST, SHOT_STOP_SOLDIER);
        let shot = ShotEvent {
            slot: 3,
            generation: 1,
            gun: 0,
            stop: SHOT_STOP_SOLDIER,
            start: [0.5_f32.to_bits(); 3],
            end: [40.25_f32.to_bits(); 3],
            hit_slot: 5,
            hit_generation: 2,
            damage: 800,
        };
        let mut others = [OtherSoldier::NONE; MAX_OTHERS];
        for (slot, place) in (1..).zip(&mut others) {
            *place = OtherSoldier {
                slot,
                flags: SOLDIER_OCCUPIED,
                ..OtherSoldier::NONE
            };
        }
        let snapshot = Snapshot {
            server_tick: 7,
            baseline_tick: Some(6),
            newest_command_received: Some(3),
            last_processed_command: Some(3),
            group: 0,
            own: Some(OwnState {
                buttons: 1,
                presses: [2; BUTTONS],
            }),
            soldier: None,
            shots: [shot; MAX_SHOTS],
            shot_count: u8::try_from(MAX_SHOTS).expect("48 fit a byte"),
            others,
            other_count: u8::try_from(MAX_OTHERS).expect("47 fit a byte"),
        };
        let mut bytes = Vec::new();
        encode_snapshot(&snapshot, &mut bytes).expect("it has a wire form");
        assert!(bytes.len() > MAX_JOIN_BYTES && bytes.len() <= MAX_MESSAGE_BYTES);
        let mut link = loopback();
        let sent = link.end(Side::Server).send_unreliable(&bytes);
        assert_eq!(sent, Ok(()));
        let mut out = Vec::new();
        assert!(link.end(Side::Client).receive(&mut out).is_some());
        assert_eq!(out, bytes);
    }

    #[test]
    fn the_join_crosses_in_the_first_step_and_a_post_reaches_the_server_within_its_step() {
        let mut local = local(40, 0);
        assert_eq!(local.endpoint().state(), EndpointState::Joining);
        local.step(0.0);
        assert_eq!(local.endpoint().state(), EndpointState::Joined);
        let readout = *local.endpoint().readout();
        assert_eq!((readout.tick, readout.sent, readout.received), (41, 0, 1));
        // What the page posted before a step is in the server's state after that step, and in the block: the
        // command for tick 42 reached the server before it ran tick 42.
        local.set_post(post(5, 0b11, 1));
        local.step(1.0);
        let world = local.room().world();
        let server = (
            world.tick(),
            world.player().buttons,
            world.player().presses[0],
        );
        assert_eq!(server, (42, 0b11, 1));
        let readout = *local.endpoint().readout();
        assert_eq!((readout.tick, readout.sent, readout.received), (42, 1, 2));
        let echo = (
            readout.post_used,
            readout.echo_buttons,
            readout.echo_presses[0],
        );
        assert_eq!(echo, (5, 0b11, 1));
        assert_eq!(local.block()[..4], 42u32.to_le_bytes());
        let counters = local.room().counters();
        assert_eq!((counters.joins, counters.commands_run), (1, 1));
        clean(&local);
    }

    /// ADR 0003's milestone, second half: every tick runs on the last post handed over before it. A page faster
    /// than the tick posts two or three times before a step, a slower one not at all: each tick's command is
    /// built from the last one. (Which post is the newest when they arrive out of order is the host's to say:
    /// `packages/sim-worker/src/host.ts` and its test.)
    #[test]
    fn every_tick_runs_the_last_post_handed_over() {
        let mut local = local(0, 0);
        local.step(0.0);
        let mut number = 0u32;
        for tick in 0..1800u32 {
            let posts = if tick % 7 == 3 { 0 } else { 1 + tick % 3 };
            for _ in 0..posts {
                number += 1;
                local.set_post(post(number, (number % 4) as u16, 0));
            }
            local.step(f64::from(tick));
            let readout = local.endpoint().readout();
            let ran = (readout.post_used, readout.echo_buttons);
            assert_eq!(ran, (number, (number % 4) as u16), "tick {tick}");
        }
        assert_eq!(local.room().counters().commands_run, 1800);
        clean(&local);
    }

    /// Ten thousand presses on four buttons, posted twice a tick as a page at 60 frames a second does, some twice
    /// on one button inside one tick: the server applies each exactly once. Counted on the server's own state,
    /// tick by tick, while each button's 8-bit counter wraps about ten times.
    #[test]
    fn ten_thousand_presses_reach_the_server_none_lost_none_doubled() {
        let mut local = local(0, 0);
        local.step(0.0);
        let (mut made, mut applied) = ([0u32; 4], [0u32; 4]);
        let (mut counts, mut before) = ([0u8; BUTTONS], [0u8; BUTTONS]);
        let (mut random, mut number, mut steps) = (0x9E37_79B9_u32, 0u32, 0u32);
        while made.iter().sum::<u32>() < 10_000 || local.endpoint().pacer().waiting() > 0 {
            for _ in 0..2 {
                random = random.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
                let button = (random >> 30) as usize;
                if made.iter().sum::<u32>() < 10_000 && (random >> 24) & 3 != 0 {
                    made[button] += 1;
                    counts[button] = counts[button].wrapping_add(1);
                }
                number += 1;
                local.set_post(Post {
                    number,
                    buttons: (random >> 8) as u16 & 0xF,
                    presses: counts,
                    ..Post::NONE
                });
            }
            local.step(f64::from(steps));
            steps += 1;
            let now = local.room().world().player().presses;
            for (applied, (old, new)) in applied.iter_mut().zip(before.iter().zip(now)) {
                *applied += u32::from(press_edges(*old, new));
            }
            before = now;
        }
        assert_eq!(made.iter().sum::<u32>(), 10_000);
        assert_eq!(applied, made);
        assert!(made.iter().all(|made| *made > 2000), "{made:?}");
        clean(&local);
    }

    /// ADR 0001's counter wraps: 600 ticks from three ticks before a multiple of 65,536, with the first command
    /// three before the sequence's wrap, a press every tick. Nothing is refused or lost, and a second run gives
    /// the same state hash at every tick.
    #[test]
    fn the_tick_and_the_sequence_cross_their_wraps_and_two_runs_agree() {
        let run = || {
            let mut local = local(131_069, 65_533);
            let mut hashes = Vec::new();
            let mut presses = [0u8; BUTTONS];
            for step in 0..600u32 {
                let button = step as usize % BUTTONS;
                presses[button] = presses[button].wrapping_add(1);
                let (number, buttons) = (step, step as u16);
                local.set_post(Post {
                    number,
                    buttons,
                    presses,
                    ..Post::NONE
                });
                local.step(f64::from(step));
                hashes.push(local.room().world().state_hash());
            }
            let world = local.room().world();
            assert_eq!((world.tick(), world.player().presses), (131_669, presses));
            assert_eq!(local.room().counters().commands_run, 599);
            clean(&local);
            hashes
        };
        let (first, second) = (run(), run());
        assert_eq!(first, second);
        let mut distinct = first.clone();
        distinct.sort_unstable();
        distinct.dedup();
        assert_eq!(distinct.len(), 600);
    }

    /// The host's time is not read yet: a time that is no number, or one that goes back, changes no tick.
    #[test]
    fn a_step_is_one_tick_whatever_time_the_host_says_and_too_much_padding_is_refused() {
        let mut local = local(0, 0);
        for now_ms in [5.0, 4.0, f64::NAN, 5.0, f64::INFINITY] {
            local.step(now_ms);
        }
        assert_eq!(local.room().world().tick(), 5);
        assert_eq!(local.block()[..4], 5u32.to_le_bytes());
        clean(&local);
        let seed = [7; sim::SEED_BYTES];
        let setup = MatchSetup {
            seed,
            start_tick: 0,
        };
        let pad = client_endpoint::block::MAX_PAD_BYTES + 1;
        assert!(over(&setup, pad, loopback()).is_none());
    }

    /// A link that takes nothing: nothing panics, the join never arrives, so the room has no player to send to,
    /// and the one message that could not be sent is in the block's count of refused messages.
    #[test]
    fn a_link_that_takes_nothing_is_counted_in_the_block() {
        let seed = [7; sim::SEED_BYTES];
        let setup = MatchSetup {
            seed,
            start_tick: 0,
        };
        // Slots of one byte: no message fits.
        let mut local = over(&setup, 0, Loopback::new(1, 8)).expect("no padding");
        assert_eq!(local.unsent(), 1);
        for step in 0..10 {
            local.step(f64::from(step));
        }
        assert_eq!(local.endpoint().state(), EndpointState::Joining);
        assert_eq!((local.unsent(), local.room().counters().joins), (1, 0));
        // The block's count of refused messages, at the place the layout gives it.
        let (section, field) = (
            client_endpoint::layout::section_offset("link"),
            client_endpoint::layout::field("link", "refused"),
        );
        let at = (section.expect("the section") + field.expect("the field").offset) as usize;
        assert_eq!(local.block()[at..at + 4], 1u32.to_le_bytes());
    }

    /// Netcode-architect's N-3, the room's half (the endpoint's is in `client-endpoint`), and PM-0002-14's native
    /// half: the post's ray and move reach the room's soldier through the real messages. On a map that leaves the
    /// origin outside (x from 10 to 40 m): before any ray the commands carry "no aim", the room refuses none of them
    /// and his row holds no aim yet; a ray onto a box top puts that point in his row; twenty posts with no ray after
    /// it leave it there, and so do a ray to the sky and six numbers that are no ray, each counted on the endpoint's
    /// side. The move goes as posted, a negative x and a positive y of another size in their places.
    #[test]
    fn the_post_s_ray_and_move_reach_the_room_s_soldier_and_no_aim_leaves_his_aim() {
        let map = MapDocument {
            id: "aimed".to_owned(),
            bounds: Bounds {
                min: [10.0, 0.0, -10.0],
                max: [40.0, 20.0, 10.0],
            },
            spawns: vec![Spawn {
                id: "a".to_owned(),
                at: [12.0, 0.0, 0.0],
                facing_deg: 0.0,
            }],
            shapes: vec![Shape {
                id: "box".to_owned(),
                min: [20.0, 0.0, -2.0],
                max: [24.0, 2.0, 2.0],
                form: Form::Box,
            }],
            regions: Vec::new(),
        };
        let (rules, _, _) = constants();
        let setup = MatchSetup {
            seed: [7; sim::SEED_BYTES],
            start_tick: 0,
        };
        let statics = StaticWorld::build(&map).expect("the map builds");
        let spawns = sim::soldiers::spawn_points(&map);
        let mut local = LocalMatch::new(&setup, 0, 0, loopback(), rules, statics, &spawns)
            .expect("no padding is allowed");
        local.step(0.0);
        let row =
            |local: &LocalMatch| local.room().world().soldiers().rows()[usize::from(PLAYER_SLOT)];
        let ray = |origin: [f32; 3], way: [f32; 3]| {
            PostRay::Ray(Ray {
                origin: V3::new(origin[0], origin[1], origin[2]),
                direction: V3::new(way[0], way[1], way[2]),
            })
        };
        let mut number = 0;
        let mut stepped = |local: &mut LocalMatch, move_x: i8, move_y: i8, ray: PostRay| {
            number += 1;
            local.set_post(Post {
                move_x,
                move_y,
                ray,
                ..post(number, 0, 0)
            });
            local.step(f64::from(number));
        };
        for _ in 0..5 {
            stepped(&mut local, 0, 0, PostRay::None);
        }
        assert_eq!(row(&local).aim_cm, AimCm::NONE);
        assert_eq!(local.room().counters().commands_run, 5);
        let top = AimCm {
            x: 2_200,
            y: 200,
            z: 100,
        };
        stepped(
            &mut local,
            -100,
            37,
            ray([22.0, 10.0, 1.0], [0.0, -1.0, 0.0]),
        );
        assert_eq!(
            (row(&local).aim_cm, row(&local).held_move),
            (top, [-100, 37])
        );
        for _ in 0..20 {
            stepped(&mut local, 0, 0, PostRay::None);
            assert_eq!((row(&local).aim_cm, row(&local).held_move), (top, [0, 0]));
        }
        stepped(&mut local, 0, 0, ray([22.0, 10.0, 1.0], [0.0, 1.0, 0.0]));
        stepped(
            &mut local,
            0,
            0,
            PostRay::from_numbers([22.0, f32::NAN, 1.0, 0.0, -1.0, 0.0]),
        );
        assert_eq!(row(&local).aim_cm, top);
        let readout = *local.endpoint().readout();
        assert_eq!((readout.rays_missed, readout.rays_refused), (1, 1));
        // The floor past the box, under x 15: a new aim in his row.
        stepped(&mut local, 0, 0, ray([15.0, 10.0, -3.0], [0.0, -2.0, 0.0]));
        let floor = AimCm {
            x: 1_500,
            y: 0,
            z: -300,
        };
        assert_eq!(row(&local).aim_cm, floor);
        assert_eq!(local.room().counters().commands_run, 29);
        // The room refused no aim and no move, and nothing else went wrong on either side.
        clean(&local);
    }

    /// A row from a soldier's record as the wire carries it: each float from its bits. Both patterns name every
    /// field, so a field added to the row or to the record does not compile until it is handed over here.
    fn as_row(sent: &OwnSoldier) -> Soldier {
        let OwnSoldier {
            generation,
            flags,
            team,
            position,
            velocity,
            stamina,
            facing,
            held_move,
            aim,
            pull,
            weapon,
            health,
        } = sent;
        let OwnWeapon {
            gun,
            flags: weapon_flags,
            cooldown,
            raise,
            ammo,
            reload,
            stowed,
        } = *weapon;
        let point = |bits: &[u32; 3]| {
            let [x, y, z] = bits.map(f32::from_bits);
            V3::new(x, y, z)
        };
        Soldier {
            generation: *generation,
            flags: *flags,
            team: *team,
            position: point(position),
            velocity: point(velocity),
            stamina: *stamina,
            facing: facing.map(f32::from_bits),
            held_move: *held_move,
            aim_cm: AimCm {
                x: aim.x,
                y: aim.y,
                z: aim.z,
            },
            pull: pull.map(f32::from_bits),
            weapon: Weapon {
                gun,
                flags: weapon_flags,
                cooldown,
                raise,
                ammo,
                reload,
                stowed,
            },
            health: *health,
        }
    }

    /// A row's every field as whole numbers, each float as its bits (a minus zero and a zero differ).
    fn row_bits(row: &Soldier) -> Vec<u64> {
        let Soldier {
            generation,
            flags,
            team,
            position,
            velocity,
            stamina,
            facing,
            held_move,
            aim_cm,
            pull,
            weapon,
            health,
        } = *row;
        let Weapon {
            gun,
            flags: weapon_flags,
            cooldown,
            raise,
            ammo,
            reload,
            stowed,
        } = weapon;
        let floats = (position.to_array().into_iter().chain(velocity.to_array()))
            .chain(facing)
            .chain(pull);
        let whole = [
            u64::from(health),
            u64::from(generation),
            u64::from(flags),
            u64::from(team),
            stamina,
            u64::from(held_move[0].cast_unsigned()),
            u64::from(held_move[1].cast_unsigned()),
            u64::from(aim_cm.x.cast_unsigned()),
            u64::from(aim_cm.y),
            u64::from(aim_cm.z.cast_unsigned()),
            u64::from(gun),
            u64::from(weapon_flags),
            u64::from(cooldown),
            u64::from(raise),
            u64::from(ammo),
            u64::from(reload),
            u64::from(stowed),
        ];
        whole
            .into_iter()
            .chain(floats.map(|float| u64::from(float.to_bits())))
            .collect()
    }

    /// Netcode-architect's S4 (PM-0001-17's first piece): through the real messages, the endpoint holds the player's
    /// own soldier after every tick exactly as the room's simulation holds his row: every field, and every float bit
    /// for bit, so a client that starts from it starts from the server's state. Over 1,200 ticks of a script that
    /// walks him round the map with a ray in every post, sprints for a while and jumps now and then, and fires: the
    /// button held, double clicks, and the button held from the middle of a second sprint. His weapon's bytes move
    /// with the rest (a shot's gap, a kept click, the wait after a sprint, the rounds, and a reload that starts by itself
    /// and ends). (Over the `walk` recording too, once
    /// change-set 4c's step 6 has made it.)
    #[test]
    fn the_endpoint_s_soldier_is_the_room_s_row_bit_for_bit_after_every_tick() {
        const MOVES: [(i8, i8); 8] = [
            (127, 0),
            (89, 89),
            (0, 127),
            (-89, 89),
            (-127, 0),
            (-89, -89),
            (0, -127),
            (89, -89),
        ];
        let mut local = local(0, 0);
        local.step(0.0);
        let mut presses = [0u8; BUTTONS];
        let (mut flags_seen, mut aims, mut pulls) = (Vec::new(), 0u32, 0u32);
        let (mut gaps, mut kept, mut waits, mut loading) = (0u32, 0u32, 0u32, 0u32);
        for number in 1..=1_200u32 {
            let (move_x, move_y) = MOVES[number as usize / 30 % MOVES.len()];
            if number % 45 == 0 {
                presses[BUTTON_JUMP] = presses[BUTTON_JUMP].wrapping_add(1);
            }
            // Two sprints: the first ends under the aiming button, the second under the fire button.
            let sprints = (200..500).contains(&number) || (1_000..1_150).contains(&number);
            let sprint = u16::from(sprints) << BUTTON_SPRINT;
            // The aiming button over the first sprint's last 150 posts and 150 more.
            let aim = u16::from((350..650).contains(&number)) << BUTTON_AIM;
            // The fire button: held for 100 posts and again from the middle of the second sprint; between them a
            // double click every 20 posts, whose second click falls in the gap after the first one's shot.
            let holds = (700..800).contains(&number) || (1_075..1_150).contains(&number);
            let fire = u16::from(holds) << BUTTON_FIRE;
            if (800..1_000).contains(&number) && number % 20 < 2 {
                presses[BUTTON_FIRE] = presses[BUTTON_FIRE].wrapping_add(1);
            }
            let wander = (number % 97) as f32 - 48.0;
            let ray = match number % 4 {
                0 => [wander, 15.0, -wander, 0.25, -1.0, 0.125],
                1 => [0.5, 10.0, 0.25, 0.0, -1.0, 0.0],
                2 => [wander, 15.0, 0.0, 0.5, 1.0, 0.0],
                _ => [0.0; 6],
            };
            local.set_post(Post {
                number,
                buttons: sprint | aim | fire,
                presses,
                move_x,
                move_y,
                ray: PostRay::from_numbers(ray),
                view: [number.saturating_sub(3), number % 97 * 600],
            });
            local.step(f64::from(number));
            let room = local.room().world().soldiers().rows()[usize::from(PLAYER_SLOT)];
            let sent = local.endpoint().soldier().expect("his soldier");
            assert_eq!(row_bits(&as_row(sent)), row_bits(&room), "tick {number}");
            flags_seen.push(room.flags);
            aims += u32::from(room.aim_cm != AimCm::NONE);
            pulls += u32::from(room.pull != [0.0; 2]);
            gaps += u32::from(room.weapon.cooldown != 0);
            kept += u32::from(room.weapon.flags & CLICK_KEPT != 0);
            waits += u32::from(room.weapon.raise != 0);
            loading += u32::from(room.weapon.reload != 0);
            // A tick whose post holds the fire button is no sprinting tick, the sprint key held or not.
            assert!(!holds || room.flags & SPRINTING == 0, "tick {number}");
        }
        // His weapon's bytes moved under the comparison: gaps between shots, waits after a sprint, and each of the
        // ten double clicks' second click kept for two ticks (the test bundle's gun keeps a click for 0.1 s, longer
        // than its 0.09 s between shots: a click anywhere in the gap is kept, from its tick until the shot's).
        assert!(gaps > 150 && waits > 200, "{gaps} {waits}");
        // The magazine's 60 rounds ran out once, in the second hold: 45 ticks of reload, the first of them the last
        // shot's own.
        assert_eq!(loading, 45);
        assert_eq!(kept, 20);
        // The script did its work: he was in the air and on the ground, sprinted and did not, aimed down the sights
        // and did not, and held an aim.
        let any = |bit: u8, set: bool| flags_seen.iter().any(|flags| (flags & bit != 0) == set);
        for (bit, name) in [
            (GROUNDED, "grounded"),
            (SPRINTING, "sprinting"),
            (AIMING, "aiming"),
        ] {
            assert!(any(bit, true) && any(bit, false), "{name}");
        }
        // He aimed on the 300 ticks whose post held the button, and on none of them did he sprint.
        let aimed = flags_seen.iter().filter(|flags| *flags & AIMING != 0);
        assert_eq!(aimed.clone().count(), 300);
        assert!(aimed.clone().all(|flags| flags & SPRINTING == 0));
        assert!(aims > 1_000, "{aims}");
        println!(
            "the endpoint's soldier: {aims} ticks with an aim, {pulls} with a pull onto a step"
        );
        clean(&local);
    }
}
