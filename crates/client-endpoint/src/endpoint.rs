//! The client endpoint's side of the message exchange (ADR 0001 parts 5 and 6; ADR 0002 part 6): it asks to join,
//! holds the page's newest post, builds each tick's command from it (the move as posted, and the aim: the post's
//! cursor ray cast against the endpoint's own copy of the map's static world), sends every command the room has not
//! confirmed, reads the room's snapshots and writes the block for the page. It moves no bytes itself: whoever holds
//! the transport hands it what arrived and sends what it wrote. It never panics on bytes from the link or numbers
//! from the page, allocates nothing per tick, and reads no clock.
#![cfg_attr(
    not(test),
    deny(
        clippy::unwrap_used,
        clippy::expect_used,
        clippy::indexing_slicing,
        clippy::arithmetic_side_effects
    )
)]

use protocol::codec::{
    Control, DecodeError, decode_control, decode_snapshot, encode_control, encode_input,
};
use protocol::messages::{
    AimPoint, Command, Input, Join, MAX_OTHERS, MAX_SHOTS, OtherSoldier, OwnSoldier,
    PROTOCOL_VERSION, REDUNDANCY_CAP, RejectReason, ShotEvent, Snapshot, SnapshotAck, ViewTime,
};
use protocol::wrap::{press_edges, seq_newer, ticks_after};
use sim::aim::{AimCm, aim_seen};
use sim::collision::StaticWorld;
use sim::shot::{Bodies, Stood, drawn_between, stood};
use sim::soldiers::{MAX_SOLDIERS, Soldier};
use sim::vec::V3;
use sim::{BUTTONS, TICK_HZ};

use crate::block::{BlockWriter, Own};
use crate::post::{Post, PostRay, VIEW_PARTS};
use crate::press::PressPacer;

/// How many sent commands the endpoint remembers, to check the room's echo against: a power of two, and more than
/// the room can lag behind.
pub const SENT_RING: usize = 64;
const RING_MASK: u16 = 63;
const _: () = assert!(SENT_RING == RING_MASK as usize + 1 && SENT_RING > 2 * REDUNDANCY_CAP);

/// How many ticks of the other soldiers' places the endpoint keeps, for the aim's cast at a post's view time: a power
/// of two. A page draws a tick or two in the past, posts once a frame the view of the frame before, and a post is held
/// until the next: half a second covers a page that draws five frames a second (and every shot the page still plays:
/// `EVENT_AGE_TICKS`, 10, shot/events.ts).
pub const VIEW_RING: usize = 16;
const VIEW_MASK: u32 = 15;
const _: () = assert!(VIEW_RING == VIEW_MASK as usize + 1);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EndpointState {
    /// The join is asked and not answered.
    Joining,
    Joined,
    Rejected(RejectReason),
}

/// Why a control message was not taken.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EndpointError {
    Decode(DecodeError),
    /// A control message that is not the answer to a join that waits for one.
    Unexpected,
    /// The room ticks at another rate than this build.
    TickRate(u8),
    /// The room runs other content than this client loaded.
    ContentHash,
}

/// What the endpoint knows as of the newest snapshot, for the block and for tests. Each count wraps.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct Readout {
    /// The newest snapshot's tick.
    pub tick: u32,
    /// The input the room last applied for this player: the buttons it holds as held and its press counters.
    pub echo_buttons: u16,
    pub echo_presses: [u8; BUTTONS],
    /// The number of the post from which the last command the room ran was built.
    pub post_used: u32,
    /// `Input` messages written, and snapshots taken.
    pub sent: u32,
    pub received: u32,
    /// Datagrams that were no snapshot: refused.
    pub refused: u32,
    /// Snapshots that were well formed and not taken: not newer than the newest taken (a link may deliver one
    /// late or twice), or before the join was answered. Not a refusal: an honest room over a lossy link causes it.
    pub late: u32,
    /// Inputs the endpoint could not write. None can occur: every command it sends fits the wire form.
    pub unwritten: u32,
    /// Presses the room's echo lacks, or has too many of, against the command it says it ran.
    pub presses_lost: u32,
    pub presses_doubled: u32,
    /// Commands built from a post whose six ray numbers were no ray (one of them not finite), and commands built
    /// from a ray that met neither a shape within the aim's reach nor the map's floor. Each such command carries "no
    /// aim". A post with no ray at all counts in neither.
    pub rays_refused: u32,
    pub rays_missed: u32,
}

/// A command as it was sent.
#[derive(Clone, Copy)]
struct Sent {
    sequence: u16,
    tick: u32,
    view_tick: u32,
    post: Post,
    /// The aim, cast when the command was built: a repeat carries the aim its command first carried.
    aim: AimCm,
}

/// One client's side of a match: the join, the commands, the snapshots, and the block the page reads.
pub struct Endpoint {
    content_hash: [u8; 32],
    state: EndpointState,
    /// The page's newest post, as the host handed it over.
    post: Post,
    pacer: PressPacer,
    next_sequence: u16,
    /// The tick of the next command: one after the first snapshot's, then one more per command.
    next_tick: Option<u32>,
    newest_snapshot: Option<u32>,
    /// The newest command the room said it received, and the last one whose echo was checked.
    confirmed: Option<u16>,
    checked: Option<u16>,
    /// The sent commands by sequence; none in a place before its first command.
    sent: [Option<Sent>; SENT_RING],
    /// The message under construction, reused every tick.
    input: Input,
    readout: Readout,
    writer: BlockWriter,
    /// The endpoint's own copy of the map's static world, as a client far from its room holds one: the cursor's ray
    /// is cast against it.
    world: StaticWorld,
    /// The player's own soldier as the newest snapshot that carried one brought him; none before the first.
    soldier: Option<OwnSoldier>,
    /// The slot and the team the join's answer gave the player; none until it is accepted.
    seat: Option<(u8, u8)>,
    /// A full stamina bar, in the simulation's units: what the block's share of his stamina is taken of.
    stamina_full: u64,
    /// The shots of the snapshots taken since the last block, in the order they came, the first `shot_count`: the
    /// next block holds them, and then they are gone. Past the list's room a shot is dropped and counted.
    shots: [ShotEvent; MAX_SHOTS],
    shot_count: usize,
    shots_dropped: u32,
    /// The other soldiers the newest snapshot taken brought, the first `other_count`: the block's rows show them.
    others: [OtherSoldier; MAX_OTHERS],
    other_count: usize,
    /// The same soldiers as rows of a soldier table, each at his slot: where the aim's point on a body goes, and the
    /// bodies the aim is cast among when a post brings no view time that is kept.
    bodies: [Soldier; MAX_SOLDIERS],
    /// Where the other soldiers stood at each of the newest snapshots taken, by their ticks (`VIEW_RING`): what a frame
    /// was drawn from.
    stood: [Option<(u32, Stood)>; VIEW_RING],
    /// The match's hit cylinder, its radius and height (the rules' `hit_radius` and `hit_height`).
    hit_size: [f32; 2],
}

impl Endpoint {
    /// An endpoint for the content with this hash, whose first command has this sequence (0 in play; near the
    /// 16-bit wrap in the tests of the wraps), with a block padded by `pad_bytes` (0 in play), on the map whose
    /// static world this is, for a soldier whose full stamina bar is `stamina_full` units, in a match whose hit
    /// cylinder is `hit_size` (its radius and height: the match's rules give both, and a client takes them from the
    /// same content as its world). The block is whole from the start. It holds no aim of its own: until a post brings
    /// a ray that meets the world or a body, every command carries "no aim". `None` when `pad_bytes` is more padding
    /// than the block writer takes.
    #[must_use]
    pub fn new(
        content_hash: [u8; 32],
        first_sequence: u16,
        pad_bytes: u32,
        world: StaticWorld,
        stamina_full: u64,
        hit_size: [f32; 2],
    ) -> Option<Self> {
        let readout = Readout::default();
        let mut writer = BlockWriter::new(pad_bytes)?;
        writer.write(&readout, 0, None, &[], stamina_full, &[]);
        Some(Self {
            content_hash,
            state: EndpointState::Joining,
            post: Post::NONE,
            pacer: PressPacer::default(),
            next_sequence: first_sequence,
            next_tick: None,
            newest_snapshot: None,
            confirmed: None,
            checked: None,
            sent: [None; SENT_RING],
            input: Input {
                acks: Vec::with_capacity(1),
                commands: Vec::with_capacity(REDUNDANCY_CAP),
            },
            readout,
            writer,
            world,
            soldier: None,
            seat: None,
            stamina_full,
            shots: [ShotEvent::NONE; MAX_SHOTS],
            shot_count: 0,
            shots_dropped: 0,
            others: [OtherSoldier::NONE; MAX_OTHERS],
            other_count: 0,
            bodies: [Soldier::EMPTY; MAX_SOLDIERS],
            stood: [None; VIEW_RING],
            hit_size,
        })
    }

    #[must_use]
    pub const fn state(&self) -> EndpointState {
        self.state
    }

    #[must_use]
    pub const fn readout(&self) -> &Readout {
        &self.readout
    }

    #[must_use]
    pub const fn pacer(&self) -> &PressPacer {
        &self.pacer
    }

    /// The shots dropped because more came between two blocks than a block holds (48): never in local play, where
    /// one snapshot comes to each block and carries at most one shot a soldier.
    #[must_use]
    pub const fn shots_dropped(&self) -> u32 {
        self.shots_dropped
    }

    /// The player's own soldier, field for field as the room's simulation holds his row, from the newest snapshot
    /// taken that carried one: none before the first. A snapshot that is refused, or that comes late, changes
    /// nothing here.
    #[must_use]
    pub const fn soldier(&self) -> Option<&OwnSoldier> {
        self.soldier.as_ref()
    }

    /// The page's newest post, from the host. The host keeps the newest post by its number and hands that one
    /// over once per tick; the endpoint takes what it is given.
    pub const fn set_post(&mut self, post: Post) {
        self.post = post;
    }

    /// The block's bytes. Their address does not change for the life of the endpoint.
    #[must_use]
    pub fn block(&self) -> &[u8] {
        self.writer.bytes()
    }

    #[must_use]
    pub const fn block_len(&self) -> u32 {
        self.writer.byte_len()
    }

    /// Writes the block for the page from what the endpoint knows now: the readout, the player's own soldier once a
    /// snapshot has carried him, in the row of the slot the join gave, the other soldiers of the newest snapshot
    /// taken, each in the row of his slot, and the shots of the snapshots taken since the last block, which leave
    /// with it. `refused_elsewhere` is added to the block's count of refused messages: in local play, what the local
    /// server and the link refused.
    pub fn write_block(&mut self, refused_elsewhere: u32) {
        let refused = self.readout.refused.wrapping_add(refused_elsewhere);
        let own = self.soldier.as_ref().zip(self.seat);
        let own = own.map(|(soldier, (slot, team))| Own {
            soldier,
            slot,
            team,
        });
        let others = self.others.get(..self.other_count).unwrap_or(&[]);
        let shots = self.shots.get(..self.shot_count).unwrap_or(&[]);
        self.writer.write(
            &self.readout,
            refused,
            own,
            others,
            self.stamina_full,
            shots,
        );
        self.shot_count = 0;
    }

    /// Writes the `Join` into `out`, for the control channel, and says whether it did. Local play has no token.
    #[must_use]
    pub fn join(&self, out: &mut Vec<u8>) -> bool {
        let join = Join {
            token: Vec::new(),
            protocol_version: PROTOCOL_VERSION,
            content_hash: self.content_hash,
        };
        encode_control(&Control::Join(join), out).is_ok()
    }

    /// Takes the room's answer to the join.
    ///
    /// # Errors
    /// Bytes that are no control message, a message that is not the answer waited for, or an acceptance by a room
    /// of another tick rate or other content; the endpoint then stays as it was.
    pub fn on_control(&mut self, bytes: &[u8]) -> Result<(), EndpointError> {
        let control = decode_control(bytes).map_err(EndpointError::Decode)?;
        self.state = match (self.state, control) {
            (EndpointState::Joining, Control::JoinAccepted(accepted)) => {
                if u32::from(accepted.tick_rate_hz) != TICK_HZ {
                    return Err(EndpointError::TickRate(accepted.tick_rate_hz));
                }
                if accepted.content_hash != self.content_hash {
                    return Err(EndpointError::ContentHash);
                }
                self.seat = Some((accepted.slot, accepted.team));
                EndpointState::Joined
            }
            (EndpointState::Joining, Control::JoinRejected(rejected)) => {
                EndpointState::Rejected(rejected.reason)
            }
            _ => return Err(EndpointError::Unexpected),
        };
        Ok(())
    }

    /// Keeps the other soldiers `snapshot` brought, in place of those before: their records for the block, and each
    /// as a row of the aim's soldier table at his slot (his generation, flags, team, feet, facing and health; the rest
    /// of the row empty). Every other row of the table is empty again. Where they stand is kept by the snapshot's tick.
    fn take_others(&mut self, snapshot: &Snapshot) {
        let listed = snapshot.others.get(..usize::from(snapshot.other_count));
        let listed = listed.unwrap_or(&[]);
        self.others = snapshot.others;
        self.other_count = listed.len();
        self.bodies = [Soldier::EMPTY; MAX_SOLDIERS];
        for other in listed {
            if let Some(row) = self.bodies.get_mut(usize::from(other.slot)) {
                let [x, y, z] = other.position.map(f32::from_bits);
                *row = Soldier {
                    generation: other.generation,
                    flags: other.flags,
                    team: other.team,
                    position: V3::new(x, y, z),
                    facing: other.facing.map(f32::from_bits),
                    health: other.health,
                    ..Soldier::EMPTY
                };
            }
        }
        let tick = snapshot.server_tick;
        if let Some(place) = self.stood.get_mut((tick & VIEW_MASK) as usize) {
            *place = Some((tick, stood(&self.bodies)));
        }
    }

    /// Where the other soldiers stood at the snapshot of `tick`, while that is one of the newest `VIEW_RING` ticks: an
    /// older one can lie in its place still, where the snapshot that would have taken it was lost.
    fn stood_at(&self, tick: u32) -> Option<&Stood> {
        let place = self.stood.get((tick & VIEW_MASK) as usize)?.as_ref();
        let recent = self.newest_snapshot?.wrapping_sub(tick) <= VIEW_MASK;
        place
            .filter(|(kept, _)| recent && *kept == tick)
            .map(|(_, stood)| stood)
    }

    /// The other soldiers as the frame the post's ray was made from drew them (its view time), for the aim's cast: the
    /// newest snapshot's rows, each at the place the page's blend gives him between the view's two ticks
    /// (`sim::shot::drawn_between`; one table of cases holds it equal to the page's, `seen_cases.txt`). None for a post
    /// with no view time, and for one that is no time, or that this endpoint does not keep (too old, not come yet, or
    /// never come): the aim is then cast among them as they stand.
    fn seen(&self) -> Option<[Soldier; MAX_SOLDIERS]> {
        let [tick, fraction] = self.post.view;
        if self.post.view == [0, 0] || fraction >= VIEW_PARTS {
            return None;
        }
        let older = self.stood_at(tick)?;
        let newer = if fraction == 0 {
            older
        } else {
            self.stood_at(tick.checked_add(1)?)?
        };
        let share = fraction as f32 / VIEW_PARTS as f32;
        Some(drawn_between(&self.bodies, older, newer, share))
    }

    fn sent(&self, sequence: u16) -> Option<&Sent> {
        let place = self.sent.get(usize::from(sequence & RING_MASK))?;
        place.as_ref().filter(|sent| sent.sequence == sequence)
    }

    /// The aim of a command built from the post held now: the post's ray cast against the endpoint's world and the
    /// other soldiers' bodies as the frame it was made from drew them (`seen`; the first shape or body within the aim's
    /// reach, else the map's floor), a point on a body taken along to where the newest snapshot has that body
    /// (`sim::aim::aim_seen`), and "no aim" for a post with no ray, for six numbers that are no ray, and for a ray that
    /// meets nothing; the last two are counted. A post held over several ticks is cast anew in each, so its point goes
    /// on with the body.
    fn cast_aim(&mut self) -> AimCm {
        let aimer = self.seat.map_or(u16::MAX, |(slot, _)| u16::from(slot));
        let seen = self.seen();
        let drawn = seen.as_ref().unwrap_or(&self.bodies);
        let bodies = Bodies::standing(drawn, aimer, self.hit_size);
        let (world, now) = (&self.world, &self.bodies);
        let count = match self.post.ray {
            PostRay::None => return AimCm::NONE,
            PostRay::Refused => &mut self.readout.rays_refused,
            PostRay::Ray(ray) => match aim_seen(world, &bodies, now, ray.origin, ray.direction) {
                Some((aim, _)) => return aim,
                None => &mut self.readout.rays_missed,
            },
        };
        *count = count.wrapping_add(1);
        AimCm::NONE
    }

    /// Builds the next tick's command from the page's newest post (its buttons and paced presses, its move, and
    /// the aim its ray gives, `cast_aim`) and writes the `Input` that carries it into `out`: the newest snapshot as
    /// the ack, then that command, always, and after it every earlier one the room has not confirmed, the newest
    /// first, up to the cap, each as it was first sent. False, with nothing to send, until the join is accepted and
    /// the first snapshot has said which tick the room runs next.
    #[must_use]
    pub fn build_input(&mut self, out: &mut Vec<u8>) -> bool {
        let (EndpointState::Joined, Some(tick)) = (self.state, self.next_tick) else {
            return false;
        };
        let sequence = self.next_sequence;
        let newest = Sent {
            sequence,
            tick,
            view_tick: self.newest_snapshot.unwrap_or(0),
            post: Post {
                presses: self.pacer.next(&self.post.presses),
                ..self.post
            },
            aim: self.cast_aim(),
        };
        if let Some(place) = self.sent.get_mut(usize::from(sequence & RING_MASK)) {
            *place = Some(newest);
        }
        self.input.acks.clear();
        self.input.commands.clear();
        let ack = |tick| SnapshotAck { group: 0, tick };
        self.input.acks.extend(self.newest_snapshot.map(ack));
        // The newest command goes whatever the room confirmed; a repeat goes while the room has not confirmed it
        // and it lies 1 to 255 ticks before the command ahead of it, which is what the wire can say.
        let mut ahead = newest;
        for _ in 0..REDUNDANCY_CAP {
            self.input.commands.push(Command {
                tick: ahead.tick,
                sequence: ahead.sequence,
                move_x: ahead.post.move_x,
                move_y: ahead.post.move_y,
                buttons: ahead.post.buttons,
                presses: ahead.post.presses,
                aim: AimPoint {
                    x: ahead.aim.x,
                    y: ahead.aim.y,
                    z: ahead.aim.z,
                },
                view_time: ViewTime {
                    tick: ahead.view_tick,
                    fraction: 0,
                },
            });
            let earlier = ahead.sequence.wrapping_sub(1);
            let unconfirmed = self.confirmed.is_none_or(|seen| seq_newer(earlier, seen));
            let fits = |sent: &&Sent| {
                let gap = ticks_after(sent.tick, ahead.tick);
                unconfirmed && gap.is_some_and(|gap| (1..=255).contains(&gap))
            };
            let Some(sent) = self.sent(earlier).filter(fits).copied() else {
                break;
            };
            ahead = sent;
        }
        self.next_sequence = sequence.wrapping_add(1);
        // At the last tick there is no next command: the world itself stops there.
        self.next_tick = tick.checked_add(1);
        let written = encode_input(&self.input, out).is_ok();
        let count = if written {
            &mut self.readout.sent
        } else {
            &mut self.readout.unwritten
        };
        *count = count.wrapping_add(1);
        written
    }

    /// Takes a datagram from the room: a snapshot. Bytes that are no snapshot are refused and counted, and so is a
    /// snapshot that names the player's own slot among the other soldiers (the codec cannot ask it: a snapshot does
    /// not name its receiver). A snapshot that is not newer than the newest taken, or that comes before the join is
    /// accepted, is dropped and counted apart, as late: a link that delivers late or twice causes it, and nobody did
    /// wrong.
    pub fn on_datagram(&mut self, bytes: &[u8]) {
        let own_slot = self.seat.map(|(slot, _)| u16::from(slot));
        let snapshot = decode_snapshot(bytes).ok().filter(|snapshot| {
            let others = snapshot.others.get(..usize::from(snapshot.other_count));
            !others
                .unwrap_or(&[])
                .iter()
                .any(|other| Some(other.slot) == own_slot)
        });
        let Some(snapshot) = snapshot else {
            self.readout.refused = self.readout.refused.wrapping_add(1);
            return;
        };
        let newer = |newest| ticks_after(newest, snapshot.server_tick).is_some_and(|by| by > 0);
        if self.state != EndpointState::Joined || !self.newest_snapshot.is_none_or(newer) {
            self.readout.late = self.readout.late.wrapping_add(1);
            return;
        }
        self.newest_snapshot = Some(snapshot.server_tick);
        self.readout.tick = snapshot.server_tick;
        self.readout.received = self.readout.received.wrapping_add(1);
        if self.next_tick.is_none() && self.readout.sent == 0 {
            self.next_tick = snapshot.server_tick.checked_add(1);
        }
        if let Some(received) = snapshot.newest_command_received
            && self.confirmed.is_none_or(|seen| seq_newer(received, seen))
        {
            self.confirmed = Some(received);
        }
        // The other soldiers are the newest snapshot's, every one: for the block's rows and the aim's bodies.
        self.take_others(&snapshot);
        if snapshot.soldier.is_some() {
            self.soldier = snapshot.soldier;
        }
        // The tick's shots join those the next block holds, after any taken since the last block.
        let listed = snapshot
            .shots
            .get(..usize::from(snapshot.shot_count))
            .unwrap_or(&[]);
        for shot in listed {
            if let Some(place) = self.shots.get_mut(self.shot_count) {
                *place = *shot;
                // A place was found, so the count is below the list's 48 and this add is exact.
                self.shot_count = self.shot_count.saturating_add(1);
            } else {
                self.shots_dropped = self.shots_dropped.wrapping_add(1);
            }
        }
        let Some(own) = snapshot.own else {
            return;
        };
        (self.readout.echo_buttons, self.readout.echo_presses) = (own.buttons, own.presses);
        // The echo is the command the room last ran, as it applied it: checked once per command against what
        // that command carried.
        let processed = snapshot.last_processed_command;
        if processed == self.checked {
            return;
        }
        let Some(sent) = processed.and_then(|sequence| self.sent(sequence)).copied() else {
            return;
        };
        self.checked = processed;
        self.readout.post_used = sent.post.number;
        for (sent, echoed) in sent.post.presses.iter().zip(own.presses) {
            let more = press_edges(*sent, echoed);
            let (lost, doubled) = (
                &mut self.readout.presses_lost,
                &mut self.readout.presses_doubled,
            );
            if more >= 0x80 {
                *lost = lost.wrapping_add(u32::from(more.wrapping_neg()));
            } else {
                *doubled = doubled.wrapping_add(u32::from(more));
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::post::Ray;
    use content::map::{Bounds, Form, MapDocument, Shape};
    use protocol::codec::{decode_input, encode_snapshot};
    use protocol::messages::{
        JoinAccepted, JoinRejected, MAX_OTHERS, MAX_SHOTS, NO_HIT, OtherSoldier, OwnState,
        OwnWeapon, SOLDIER_ALIVE, SOLDIER_OCCUPIED, ShotEvent, Snapshot,
    };
    use sim::vec::V3;

    const HASH: [u8; 32] = [0xC4; 32];

    /// A world with these bounds and these boxes (each its lower and its upper corner).
    fn world_of(min: [f64; 3], max: [f64; 3], boxes: &[[[f64; 3]; 2]]) -> StaticWorld {
        let shapes = boxes.iter().enumerate().map(|(at, [min, max])| Shape {
            id: format!("s{at}"),
            min: *min,
            max: *max,
            form: Form::Box,
        });
        let map = MapDocument {
            id: "aimed".to_owned(),
            bounds: Bounds { min, max },
            spawns: Vec::new(),
            shapes: shapes.collect(),
            regions: Vec::new(),
        };
        StaticWorld::build(&map).expect("the map makes a world")
    }

    /// A map whose bounds leave the origin outside (x from 10 to 40 m), with a box 2 m high around x 22 and one
    /// 3.5 m high around x 32.
    fn world() -> StaticWorld {
        world_of(
            [10.0, 0.0, -10.0],
            [40.0, 20.0, 10.0],
            &[
                [[20.0, 0.0, -2.0], [24.0, 2.0, 2.0]],
                [[30.0, 0.0, -2.0], [34.0, 3.5, 2.0]],
            ],
        )
    }

    /// The low box's top under x 22, and the high box's under x 32, as the aim a ray straight down gives.
    const LOW_TOP: AimPoint = AimPoint {
        x: 2_200,
        y: 200,
        z: 0,
    };
    const HIGH_TOP: AimPoint = AimPoint {
        x: 3_200,
        y: 350,
        z: 0,
    };

    fn control_bytes(control: &Control) -> Vec<u8> {
        let mut bytes = Vec::new();
        encode_control(control, &mut bytes).expect("it has a wire form");
        bytes
    }

    fn accepted(tick_rate_hz: u8, content_hash: [u8; 32]) -> Vec<u8> {
        control_bytes(&Control::JoinAccepted(JoinAccepted {
            slot: 0,
            team: 0,
            squad: 0,
            mode_id: "skeleton".to_owned(),
            mode_hash: [0; 32],
            content_hash,
            server_tick: 9,
            tick_rate_hz,
            snapshot_rate_hz: 30,
        }))
    }

    /// A snapshot at `tick` that confirms and echoes the command `ran` with these press counters.
    fn snapshot(tick: u32, ran: Option<u16>, presses: [u8; BUTTONS]) -> Vec<u8> {
        let own = OwnState {
            buttons: 0x21,
            presses,
        };
        let snapshot = Snapshot {
            server_tick: tick,
            baseline_tick: None,
            newest_command_received: ran,
            last_processed_command: ran,
            group: 0,
            own: Some(own),
            soldier: None,
            shots: [ShotEvent::NONE; MAX_SHOTS],
            shot_count: 0,
            others: [OtherSoldier::NONE; MAX_OTHERS],
            other_count: 0,
        };
        let mut bytes = Vec::new();
        encode_snapshot(&snapshot, &mut bytes).expect("it has a wire form");
        bytes
    }

    /// A soldier's record standing at (x, 0, 0), every other field its own number.
    fn soldier_at(x: f32) -> OwnSoldier {
        OwnSoldier {
            generation: 1,
            flags: 0b0111,
            team: 0,
            position: [x, 0.0, 0.0].map(f32::to_bits),
            velocity: [6.3_f32, 0.0, -0.0].map(f32::to_bits),
            stamina: 288_000_000,
            facing: [1.0_f32, 0.0].map(f32::to_bits),
            held_move: [127, 0],
            aim: AimPoint::NONE,
            pull: [0.0_f32; 2].map(f32::to_bits),
            weapon: OwnWeapon {
                gun: 0,
                flags: 1,
                cooldown: 170,
                raise: 300,
                ammo: 0,
                reload: 0,
                stowed: 0,
            },
            health: 10_000,
        }
    }

    /// A snapshot at `tick` that carries this soldier, and nothing of the commands.
    fn snapshot_of(tick: u32, soldier: Option<OwnSoldier>) -> Vec<u8> {
        let snapshot = Snapshot {
            server_tick: tick,
            baseline_tick: None,
            newest_command_received: None,
            last_processed_command: None,
            group: 0,
            own: None,
            soldier,
            shots: [ShotEvent::NONE; MAX_SHOTS],
            shot_count: 0,
            others: [OtherSoldier::NONE; MAX_OTHERS],
            other_count: 0,
        };
        let mut bytes = Vec::new();
        encode_snapshot(&snapshot, &mut bytes).expect("it has a wire form");
        bytes
    }

    fn post(number: u32, first_presses: u8) -> Post {
        let mut presses = [0; BUTTONS];
        presses[0] = first_presses;
        Post {
            number,
            buttons: 0x21,
            presses,
            ..Post::NONE
        }
    }

    /// A post whose ray goes straight down from 10 m above (x, 0).
    fn down_at(number: u32, x: f32) -> Post {
        let ray = Ray {
            origin: V3::new(x, 10.0, 0.0),
            direction: V3::new(0.0, -1.0, 0.0),
        };
        Post {
            ray: PostRay::Ray(ray),
            ..post(number, 0)
        }
    }

    /// A full stamina bar in the tests here: the game's own today (288,000,000 units).
    const FULL: u64 = 288_000_000;
    /// The hit cylinder in the tests here: the test table's (a 0.35 m round, 1.7 m tall).
    const HIT: [f32; 2] = [0.35, 1.7];

    fn endpoint(first_sequence: u16) -> Endpoint {
        Endpoint::new(HASH, first_sequence, 0, world(), FULL, HIT).expect("no padding is allowed")
    }

    /// An endpoint that has joined and taken the snapshot of tick 100.
    fn joined(first_sequence: u16) -> Endpoint {
        let mut endpoint = endpoint(first_sequence);
        endpoint.on_control(&accepted(30, HASH)).expect("accepted");
        endpoint.on_datagram(&snapshot(100, None, [0; BUTTONS]));
        endpoint
    }

    /// The `Input` the endpoint writes for this post, decoded again.
    fn input(endpoint: &mut Endpoint, post: &Post) -> Input {
        let (mut bytes, mut input) = (Vec::new(), self::endpoint(0).input);
        endpoint.set_post(*post);
        assert!(endpoint.build_input(&mut bytes));
        decode_input(&bytes, &mut input).expect("the endpoint writes a valid input");
        input
    }

    #[test]
    fn the_join_exchange_ends_joined_rejected_or_refused_by_name() {
        let mut endpoint = endpoint(0);
        let mut bytes = Vec::new();
        assert!(endpoint.join(&mut bytes));
        let join = Join {
            token: Vec::new(),
            protocol_version: PROTOCOL_VERSION,
            content_hash: HASH,
        };
        assert_eq!(decode_control(&bytes), Ok(Control::Join(join)));
        // Nothing to send before the answer, and a snapshot before it is not taken: late, not refused.
        assert!(!endpoint.build_input(&mut bytes));
        endpoint.on_datagram(&snapshot(5, None, [0; BUTTONS]));
        let readout = endpoint.readout();
        assert_eq!((readout.late, readout.refused, readout.received), (1, 0, 0));
        // What is not the answer waited for leaves the endpoint joining.
        let refusals = [
            (vec![0xFF], EndpointError::Decode(DecodeError::Kind(0xFF))),
            (bytes.clone(), EndpointError::Unexpected),
            (accepted(60, HASH), EndpointError::TickRate(60)),
            (accepted(30, [0; 32]), EndpointError::ContentHash),
        ];
        for (bytes, error) in refusals {
            assert_eq!(endpoint.on_control(&bytes), Err(error));
            assert_eq!(endpoint.state(), EndpointState::Joining);
        }
        assert_eq!(endpoint.on_control(&accepted(30, HASH)), Ok(()));
        assert_eq!(endpoint.state(), EndpointState::Joined);
        // A second answer is not waited for; and still nothing to send before the first snapshot.
        assert_eq!(
            endpoint.on_control(&accepted(30, HASH)),
            Err(EndpointError::Unexpected)
        );
        assert!(!endpoint.build_input(&mut bytes));

        let mut refused = self::endpoint(0);
        let reason = RejectReason::RoomFull;
        let rejected = control_bytes(&Control::JoinRejected(JoinRejected { reason }));
        assert_eq!(refused.on_control(&rejected), Ok(()));
        assert_eq!(refused.state(), EndpointState::Rejected(reason));
        assert!(!refused.build_input(&mut bytes));
    }

    #[test]
    fn each_command_is_for_the_next_tick_and_unconfirmed_ones_are_sent_again() {
        let mut endpoint = joined(65_534);
        // The first command is for the tick after the first snapshot's, and acks that snapshot.
        let first = input(&mut endpoint, &post(1, 1));
        assert_eq!(
            first.acks,
            [SnapshotAck {
                group: 0,
                tick: 100
            }]
        );
        assert_eq!(first.commands.len(), 1);
        let command = &first.commands[0];
        assert_eq!((command.tick, command.sequence), (101, 65_534));
        assert_eq!(
            (command.buttons, command.presses[0], command.view_time.tick),
            (0x21, 1, 100)
        );
        // Nothing confirmed: each input carries every command so far, the newest first, across the wrap, up to
        // the cap of 8.
        for sent in 2..=10u16 {
            let input = input(&mut endpoint, &post(u32::from(sent), 1));
            let sequences: Vec<u16> = input
                .commands
                .iter()
                .map(|command| command.sequence)
                .collect();
            let newest = 65_533u16.wrapping_add(sent);
            let expected: Vec<u16> = (0..sent.min(8))
                .map(|back| newest.wrapping_sub(back))
                .collect();
            assert_eq!(sequences, expected);
            assert_eq!(input.commands[0].tick, 100 + u32::from(sent));
        }
        assert_eq!(endpoint.readout().sent, 10);
        // The room confirms up to sequence 6 (the ninth command): only the tenth and the new one are sent.
        endpoint.on_datagram(&snapshot(101, Some(6), [1; BUTTONS]));
        let input = input(&mut endpoint, &post(11, 1));
        let sequences: Vec<u16> = input
            .commands
            .iter()
            .map(|command| command.sequence)
            .collect();
        assert_eq!(sequences, [8, 7]);
        assert_eq!(
            input.acks,
            [SnapshotAck {
                group: 0,
                tick: 101
            }]
        );
    }

    #[test]
    fn the_echo_is_checked_once_against_the_command_the_room_ran() {
        let mut endpoint = joined(0);
        input(&mut endpoint, &post(41, 1));
        input(&mut endpoint, &post(42, 2));
        let mut echo = [0; BUTTONS];
        echo[0] = 1;
        endpoint.on_datagram(&snapshot(101, Some(0), echo));
        let readout = *endpoint.readout();
        assert_eq!(
            (readout.tick, readout.received, readout.post_used),
            (101, 2, 41)
        );
        assert_eq!((readout.echo_buttons, readout.echo_presses), (0x21, echo));
        assert_eq!((readout.presses_lost, readout.presses_doubled), (0, 0));
        // The room says it ran sequence 1 and echoes one press too few on button 0 and two too many on button 3.
        echo[3] = 2;
        endpoint.on_datagram(&snapshot(102, Some(1), echo));
        let readout = *endpoint.readout();
        assert_eq!(
            (
                readout.post_used,
                readout.presses_lost,
                readout.presses_doubled
            ),
            (42, 1, 2)
        );
        // The same command echoed again in a later snapshot is not counted twice.
        endpoint.on_datagram(&snapshot(103, Some(1), echo));
        let readout = *endpoint.readout();
        assert_eq!(
            (readout.tick, readout.presses_lost, readout.presses_doubled),
            (103, 1, 2)
        );
    }

    #[test]
    fn a_snapshot_that_is_not_newer_and_bytes_that_are_none_are_counted_and_dropped() {
        let mut endpoint = joined(0);
        let before = *endpoint.readout();
        for bytes in [
            snapshot(100, Some(7), [9; BUTTONS]),
            snapshot(99, None, [9; BUTTONS]),
            vec![1, 2],
        ] {
            endpoint.on_datagram(&bytes);
        }
        // Two honest late snapshots and one piece of nonsense: counted apart, and nothing else moves.
        let after = Readout {
            late: 2,
            refused: 1,
            ..before
        };
        assert_eq!(*endpoint.readout(), after);
        // The dropped snapshot's confirmation was not taken either: the first command is still sent again.
        input(&mut endpoint, &post(1, 0));
        assert_eq!(input(&mut endpoint, &post(2, 0)).commands.len(), 2);
    }

    /// The endpoint keeps the player's own soldier as the newest snapshot that carried one brought him
    /// (netcode-architect's S3, the endpoint's half; the block's row comes with the block). None before the first; a
    /// snapshot without one leaves him; a late snapshot leaves him and is counted as late; bytes that are no snapshot
    /// because one of his floats is no finite number leave him and are counted as refused.
    #[test]
    fn the_newest_snapshot_s_soldier_is_kept_and_a_refused_or_late_one_changes_nothing() {
        let mut endpoint = joined(0);
        assert_eq!(endpoint.soldier(), None);
        endpoint.on_datagram(&snapshot_of(101, Some(soldier_at(12.0))));
        assert_eq!(endpoint.soldier(), Some(&soldier_at(12.0)));
        endpoint.on_datagram(&snapshot_of(102, None));
        assert_eq!(endpoint.soldier(), Some(&soldier_at(12.0)));
        endpoint.on_datagram(&snapshot_of(103, Some(soldier_at(12.21))));
        assert_eq!(endpoint.soldier(), Some(&soldier_at(12.21)));
        let before = *endpoint.readout();
        // Late: an older tick's soldier does not roll him back.
        endpoint.on_datagram(&snapshot_of(102, Some(soldier_at(11.0))));
        // Refused: a newer tick whose record holds a number that is none (the position's x: the record's first
        // float, four bytes into it, behind the snapshot's seven).
        let mut bytes = snapshot_of(104, Some(soldier_at(12.42)));
        bytes[7 + 4..7 + 8].copy_from_slice(&f32::NAN.to_bits().to_le_bytes());
        endpoint.on_datagram(&bytes);
        assert_eq!(endpoint.soldier(), Some(&soldier_at(12.21)));
        let after = Readout {
            late: before.late + 1,
            refused: before.refused + 1,
            ..before
        };
        assert_eq!(*endpoint.readout(), after);
        // The refused snapshot's tick was not taken either: the same tick, whole, is taken after it.
        endpoint.on_datagram(&snapshot_of(104, Some(soldier_at(12.42))));
        assert_eq!(endpoint.soldier(), Some(&soldier_at(12.42)));
    }

    /// Netcode-architect's S3: the block's row of the player's slot is the soldier the endpoint keeps, once the block
    /// is written. The header counts no soldier before the first snapshot that carries him and one after it; a
    /// snapshot that is refused (one of his floats is no finite number) leaves the row as it was and is counted in
    /// the block's refused messages.
    #[test]
    fn the_block_s_row_is_the_kept_soldier_and_a_refused_snapshot_leaves_it() {
        use crate::layout::{field, section_offset};
        let word = |endpoint: &Endpoint, section: &str, name: &str| {
            let start = section_offset(section).expect("the layout names the section");
            let at = (start + field(section, name).expect("and the field").offset) as usize;
            let bytes: [u8; 4] = endpoint.block()[at..at + 4].try_into().expect("four bytes");
            u32::from_le_bytes(bytes)
        };
        let shown = |endpoint: &Endpoint| {
            (
                word(endpoint, "header", "soldier_count"),
                word(endpoint, "own", "soldier"),
                f32::from_bits(word(endpoint, "soldiers", "pos_x")),
            )
        };
        let mut endpoint = joined(0);
        endpoint.write_block(0);
        assert_eq!(shown(&endpoint), (0, u32::MAX, 0.0));
        endpoint.on_datagram(&snapshot_of(101, Some(soldier_at(12.0))));
        // Nothing reaches the page until the block is written.
        assert_eq!(shown(&endpoint), (0, u32::MAX, 0.0));
        endpoint.write_block(0);
        // The join gave slot 0, and his generation is 1: the id is 1.
        assert_eq!(shown(&endpoint), (1, 1, 12.0));
        let mut bytes = snapshot_of(102, Some(soldier_at(13.0)));
        bytes[7 + 4..7 + 8].copy_from_slice(&f32::INFINITY.to_bits().to_le_bytes());
        endpoint.on_datagram(&bytes);
        endpoint.write_block(0);
        assert_eq!(shown(&endpoint), (1, 1, 12.0));
        assert_eq!(word(&endpoint, "link", "refused"), 1);
        endpoint.on_datagram(&snapshot_of(102, Some(soldier_at(13.0))));
        endpoint.write_block(0);
        assert_eq!(shown(&endpoint), (1, 1, 13.0));
    }

    /// A snapshot at `tick` that carries these other soldiers, and nothing else.
    fn snapshot_among(tick: u32, others: &[OtherSoldier]) -> Vec<u8> {
        let mut listed = [OtherSoldier::NONE; MAX_OTHERS];
        for (place, other) in listed.iter_mut().zip(others) {
            *place = *other;
        }
        let snapshot = Snapshot {
            server_tick: tick,
            baseline_tick: None,
            newest_command_received: None,
            last_processed_command: None,
            group: 0,
            own: None,
            soldier: None,
            shots: [ShotEvent::NONE; MAX_SHOTS],
            shot_count: 0,
            others: listed,
            other_count: u8::try_from(others.len()).expect("at most 47"),
        };
        let mut bytes = Vec::new();
        encode_snapshot(&snapshot, &mut bytes).expect("it has a wire form");
        bytes
    }

    /// The advisor agent's conditions 18 and 21, the endpoint's half: the other soldiers of the newest snapshot taken
    /// are the block's rows and the aim's bodies. A ray straight down onto a standing dummy aims at his top (1.7 m up,
    /// the test table's cylinder), not at the floor; once he is felled it aims through him at the floor, and once a
    /// snapshot brings him no more his row is zero again. A snapshot that names the player's own slot among the
    /// others is refused and counted, and changes nothing.
    #[test]
    fn the_newest_snapshot_s_others_are_the_block_s_rows_and_the_aim_s_bodies() {
        use crate::layout::{section, section_offset};
        let row = |endpoint: &Endpoint, slot: usize, at: usize| {
            let start = section_offset("soldiers").expect("the soldiers' section") as usize;
            let stride = section("soldiers").expect("the soldiers' section").stride as usize;
            let place = start + slot * stride + at;
            let bytes: [u8; 4] = endpoint.block()[place..place + 4]
                .try_into()
                .expect("four bytes");
            u32::from_le_bytes(bytes)
        };
        let dummy = |flags: u8| OtherSoldier {
            slot: 1,
            generation: 4,
            flags,
            team: 1,
            position: [15.0_f32, 0.0, 0.0].map(f32::to_bits),
            facing: [-1.0_f32, 0.0].map(f32::to_bits),
            health: 10_000,
        };
        let standing = dummy(SOLDIER_OCCUPIED | SOLDIER_ALIVE);
        let newest =
            |endpoint: &mut Endpoint, post: &Post| input(endpoint, post).commands[0].aim.clone();
        let mut endpoint = joined(0);
        let floor = AimPoint {
            x: 1_500,
            y: 0,
            z: 0,
        };
        assert_eq!(newest(&mut endpoint, &down_at(1, 15.0)), floor);
        endpoint.on_datagram(&snapshot_among(101, &[standing]));
        endpoint.write_block(0);
        let top = AimPoint {
            x: 1_500,
            y: 170,
            z: 0,
        };
        assert_eq!(newest(&mut endpoint, &down_at(2, 15.0)), top);
        assert_eq!(row(&endpoint, 1, 0), 1 << 16 | 4);
        assert_eq!(row(&endpoint, 1, 4), 15.0_f32.to_bits());
        assert_eq!(row(&endpoint, 1, 40), 10_000);
        // A snapshot with a record in his own slot: refused, counted, and the dummy stays as he was.
        let refused = endpoint.readout().refused;
        let own_slot = OtherSoldier {
            slot: 0,
            ..standing
        };
        endpoint.on_datagram(&snapshot_among(102, &[own_slot, standing]));
        assert_eq!(endpoint.readout().refused, refused + 1);
        assert_eq!(newest(&mut endpoint, &down_at(3, 15.0)), top);
        // Felled: no body to meet, the floor under him again; his row shows him down.
        endpoint.on_datagram(&snapshot_among(102, &[dummy(SOLDIER_OCCUPIED)]));
        endpoint.write_block(0);
        assert_eq!(newest(&mut endpoint, &down_at(4, 15.0)), floor);
        assert_eq!(row(&endpoint, 1, 36) & 0xFF, u32::from(SOLDIER_OCCUPIED));
        // Gone from the snapshot: his row is zero again, and nothing stands there.
        endpoint.on_datagram(&snapshot_among(103, &[]));
        endpoint.write_block(0);
        assert_eq!((row(&endpoint, 1, 0), row(&endpoint, 1, 4)), (0, 0));
        assert_eq!(newest(&mut endpoint, &down_at(5, 15.0)), floor);
    }

    /// Another soldier in slot 1, of this generation, up or down, at this place.
    fn other(generation: u16, up: bool, at: [f32; 3]) -> OtherSoldier {
        OtherSoldier {
            slot: 1,
            generation,
            flags: SOLDIER_OCCUPIED | if up { SOLDIER_ALIVE } else { 0 },
            team: 1,
            position: at.map(f32::to_bits),
            facing: [1.0_f32, 0.0].map(f32::to_bits),
            health: 10_000,
        }
    }

    /// One list for the aim's cast and the page's picture: `seen_cases.txt`, which the page's blend reads too
    /// (`packages/client/src/soldier/seen-cases.test.mjs`). A change to either blend fails its own test on the same
    /// lines, so a player's aim is cast among the bodies he saw.
    #[test]
    fn the_aim_is_cast_among_the_bodies_the_page_drew_line_for_line_on_the_shared_list() {
        let numbers = |words: &[&str]| -> [f32; 3] {
            let read = |word: &&str| word.parse().expect("a number");
            let all: Vec<f32> = words.iter().map(read).collect();
            all.try_into().expect("a place is three numbers")
        };
        let mut read = 0;
        for line in include_str!("seen_cases.txt").lines() {
            if line.starts_with('#') {
                continue;
            }
            let parts = line.replace("->", "|");
            let parts: Vec<Vec<&str>> = parts
                .split('|')
                .map(|part| part.split_whitespace().collect())
                .collect();
            let [older, newer, part, drawn] = &parts[..] else {
                panic!("{line}: four parts");
            };
            let mut endpoint = joined(0);
            for (tick, soldier) in [(101, older), (102, newer)] {
                let listed: Vec<OtherSoldier> = match soldier[..] {
                    [generation, state, ..] => vec![other(
                        generation.parse().expect("a generation"),
                        state == "up",
                        numbers(&soldier[2..]),
                    )],
                    _ => Vec::new(),
                };
                endpoint.on_datagram(&snapshot_among(tick, &listed));
            }
            endpoint.set_post(Post {
                view: [101, part[0].parse().expect("a fraction")],
                ..post(1, 0)
            });
            let row = endpoint.seen().expect("both ticks are kept")[1];
            assert_eq!(row.flags & SOLDIER_ALIVE != 0, drawn[0] == "up", "{line}");
            if drawn[0] == "up" {
                let there = numbers(&drawn[1..]).into_iter();
                let near = |(has, is): (f32, f32)| (has - is).abs() < 1e-4;
                let mut parts = row.position.to_array().into_iter().zip(there);
                assert!(parts.all(near), "{line}: {:?}", row.position);
            }
            read += 1;
        }
        assert!(read >= 12, "{read} lines");
    }

    /// MOVING-AIM (a), the endpoint's half: a ray down onto a body as a frame drew it aims at that body where the newest
    /// snapshot has it, tick after tick while the post is held. A post with no view time, one of a tick that is no
    /// longer kept, has not come or cannot be, and one whose fraction is no part of a tick are cast among the bodies as
    /// they stand; and so is a view of a soldier who is another by now.
    #[test]
    fn an_aim_on_a_body_as_it_was_drawn_goes_along_to_where_it_stands() {
        let at = |x: i16, y: u16| AimPoint { x, y, z: 0 };
        let aim = |endpoint: &mut Endpoint, x: f32, view: [u32; 2]| {
            let post = Post {
                view,
                ..down_at(1, x)
            };
            input(endpoint, &post).commands[0].aim.clone()
        };
        // He walks along x, a quarter of a metre a tick: at 11 m at tick 101.
        let walk = |tick: u32| {
            let x = 11.0 + 0.25 * (tick - 101) as f32;
            snapshot_among(tick, &[other(1, true, [x, 0.0, 0.0])])
        };
        let mut endpoint = joined(0);
        for tick in 101..=104 {
            endpoint.on_datagram(&walk(tick));
        }
        // Drawn half way between ticks 101 and 102, at 11.125 m: the ray 20 cm behind his middle meets his top, and the
        // aim lies 20 cm behind his middle at 11.75 m. The body as it stands is not under that ray.
        let (half, behind) = ([101, 0x8000], 10.925);
        assert_eq!(aim(&mut endpoint, behind, half), at(1_155, 170));
        assert_eq!(aim(&mut endpoint, behind, [0, 0]), at(1_093, 0));
        // A block drawn whole.
        assert_eq!(aim(&mut endpoint, 11.0, [101, 0]), at(1_175, 170));
        // Beside him as he was drawn is the floor, though he stands there now.
        assert_eq!(aim(&mut endpoint, 11.75, half), at(1_175, 0));
        assert_eq!(aim(&mut endpoint, 11.75, [0, 0]), at(1_175, 170));
        // The same post, one tick on: the aim went on with him.
        endpoint.on_datagram(&walk(105));
        assert_eq!(aim(&mut endpoint, behind, half), at(1_180, 170));
        // No view times: the newest tick with a part of the next, one to come, the last number there is, a fraction
        // that is none, and once 16 newer ticks have come the first one kept.
        let most = u32::MAX;
        for view in [[105, 1], [106, 0], [most, 1], [101, 0x1_0000], [101, most]] {
            assert_eq!(aim(&mut endpoint, 12.0, view), at(1_200, 170), "{view:?}");
            assert_eq!(aim(&mut endpoint, behind, view), at(1_093, 0), "{view:?}");
        }
        for tick in 106..=117 {
            endpoint.on_datagram(&walk(tick));
        }
        assert_eq!(aim(&mut endpoint, behind, half), at(1_093, 0));
        assert_eq!(aim(&mut endpoint, 11.25, [102, 0]), at(1_500, 170));
        // He fell and came back since: the one he saw is no body now, and nothing takes the aim along.
        endpoint.on_datagram(&snapshot_among(118, &[other(2, true, [18.0, 0.0, 0.0])]));
        assert_eq!(aim(&mut endpoint, 15.0, [117, 0]), at(1_500, 0));
        // The snapshot sixteen ticks on was lost, so tick 118 lies in its place still: too old all the same.
        assert_eq!(aim(&mut endpoint, 18.0, [118, 0]), at(1_800, 170));
        endpoint.on_datagram(&snapshot_among(135, &[other(2, true, [20.0, 0.0, 0.0])]));
        assert_eq!(aim(&mut endpoint, 18.0, [118, 0]), at(1_800, 0));
    }

    /// A snapshot at `tick` that carries these shots, and nothing else.
    fn snapshot_with(tick: u32, shots: &[ShotEvent]) -> Vec<u8> {
        let mut listed = [ShotEvent::NONE; MAX_SHOTS];
        for (place, shot) in listed.iter_mut().zip(shots) {
            *place = *shot;
        }
        let snapshot = Snapshot {
            server_tick: tick,
            baseline_tick: None,
            newest_command_received: None,
            last_processed_command: None,
            group: 0,
            own: None,
            soldier: None,
            shots: listed,
            shot_count: u8::try_from(shots.len()).expect("at most 48"),
            others: [OtherSoldier::NONE; MAX_OTHERS],
            other_count: 0,
        };
        let mut bytes = Vec::new();
        encode_snapshot(&snapshot, &mut bytes).expect("it has a wire form");
        bytes
    }

    /// The shots of the snapshots taken since the last block go into the next block, in the order they came, and
    /// leave with it: the block after holds none. A late snapshot's shots are not taken; past the 48 a block holds,
    /// shots are dropped and counted.
    #[test]
    fn each_shot_reaches_one_block_and_a_late_snapshot_s_shots_none() {
        use crate::layout::section_offset;
        let shot = |slot: u16| ShotEvent {
            slot,
            generation: 1,
            gun: 0,
            stop: 1,
            start: [0; 3],
            end: [0x3F80_0000; 3],
            hit_slot: NO_HIT,
            hit_generation: NO_HIT,
            damage: 0,
        };
        let block = |endpoint: &Endpoint| {
            let bytes = endpoint.block();
            let word =
                |at: usize| u32::from_le_bytes(bytes[at..at + 4].try_into().expect("four bytes"));
            let rows = section_offset("shots").expect("the shots' section") as usize;
            let stride = crate::layout::section("shots")
                .expect("the shots' section")
                .stride as usize;
            let count = word(12) as usize;
            let slots: Vec<u32> = (0..count).map(|n| word(rows + stride * n) >> 16).collect();
            slots
        };
        let mut endpoint = joined(0);
        endpoint.write_block(0);
        assert_eq!(block(&endpoint), Vec::<u32>::new());
        endpoint.on_datagram(&snapshot_with(101, &[shot(0)]));
        endpoint.write_block(0);
        assert_eq!(block(&endpoint), [0]);
        endpoint.write_block(0);
        assert_eq!(block(&endpoint), Vec::<u32>::new());
        // Two snapshots before one block: both ticks' shots, in order.
        endpoint.on_datagram(&snapshot_with(102, &[shot(3)]));
        endpoint.on_datagram(&snapshot_with(103, &[shot(5), shot(6)]));
        endpoint.write_block(0);
        assert_eq!(block(&endpoint), [3, 5, 6]);
        // A late snapshot, and one that came twice: none of their shots.
        endpoint.on_datagram(&snapshot_with(102, &[shot(9)]));
        endpoint.on_datagram(&snapshot_with(103, &[shot(9)]));
        endpoint.write_block(0);
        assert_eq!(block(&endpoint), Vec::<u32>::new());
        // 48 and 5 more before one block: 48 go, 5 are dropped and counted.
        let many: Vec<ShotEvent> = (0..48).map(shot).collect();
        endpoint.on_datagram(&snapshot_with(104, &many));
        endpoint.on_datagram(&snapshot_with(105, &many[..5]));
        endpoint.write_block(0);
        assert_eq!(block(&endpoint), (0..48).collect::<Vec<u32>>());
        assert_eq!(endpoint.shots_dropped(), 5);
    }

    /// The room confirms a sequence the endpoint has not sent yet (a room that counts wrong, or bytes changed on
    /// the way that still decode): the newest command goes all the same, alone.
    #[test]
    fn the_newest_command_goes_whatever_the_room_confirmed() {
        let mut endpoint = joined(0);
        input(&mut endpoint, &post(1, 0));
        endpoint.on_datagram(&snapshot(101, Some(500), [0; BUTTONS]));
        for sequence in 1..=3u16 {
            let input = input(&mut endpoint, &post(u32::from(sequence) + 1, 0));
            let sequences: Vec<u16> = input
                .commands
                .iter()
                .map(|command| command.sequence)
                .collect();
            assert_eq!(sequences, [sequence]);
        }
        assert_eq!(
            (endpoint.readout().sent, endpoint.readout().unwritten),
            (4, 0)
        );
    }

    /// Netcode-architect's N-3, the endpoint's half (the room's is `sim-wasm`'s local match): the endpoint holds no
    /// aim of its own. Before any ray every command carries "no aim", never the origin held into the bounds (this
    /// map leaves the origin outside); a ray onto a box top gives that point; the posts with no ray after it carry
    /// "no aim" again, not the box top; a ray that meets nothing carries "no aim" and is counted as missed.
    #[test]
    fn a_command_carries_the_aim_its_post_s_ray_gives_and_no_aim_otherwise() {
        let mut endpoint = joined(0);
        let newest =
            |endpoint: &mut Endpoint, post: &Post| input(endpoint, post).commands[0].aim.clone();
        for number in 1..=3 {
            assert_eq!(newest(&mut endpoint, &post(number, 0)), AimPoint::NONE);
        }
        assert_eq!(newest(&mut endpoint, &down_at(4, 22.0)), LOW_TOP);
        // Twenty posts of six zeros, a minus zero in each place in turn among them: no ray, so no aim, and nothing
        // counted (a cast of them would count each as missed).
        for number in 5..25_u32 {
            let mut zeros = [0.0_f32; 6];
            if let Some(place) = zeros.get_mut(number as usize - 5) {
                *place = -0.0;
            }
            let no_ray = Post {
                ray: PostRay::from_numbers(zeros),
                ..post(number, 0)
            };
            assert_eq!(newest(&mut endpoint, &no_ray), AimPoint::NONE, "{number}");
        }
        let readout = *endpoint.readout();
        assert_eq!((readout.rays_refused, readout.rays_missed), (0, 0));
        // Past the boxes the floor is the aim; to the sky, level with the ground and with no direction there is none.
        let floor = AimPoint {
            x: 1_500,
            y: 0,
            z: 0,
        };
        assert_eq!(newest(&mut endpoint, &down_at(25, 15.0)), floor);
        // So do a ray from beyond the cast's own reach (2^21 m up, straight down onto the map) and one whose
        // direction is too short to reach 400 m (a tenth of a millimetre): each is a ray of finite numbers, gives
        // nothing, and is counted as missed like the others.
        let mut missed = 0;
        for (from, way) in [
            ([15.0, 10.0, 0.0], [0.0, 1.0, 0.0]),
            ([15.0, 10.0, 0.0], [1.0, 0.0, 0.0]),
            ([15.0, 10.0, 0.0], [0.0, 0.0, 0.0]),
            ([15.0, 2_097_152.0, 0.0], [0.0, -1.0, 0.0]),
            ([15.0, 10.0, 0.0], [0.0, -1.0e-4, 0.0]),
        ] {
            let ray = Ray {
                origin: V3::new(from[0], from[1], from[2]),
                direction: V3::new(way[0], way[1], way[2]),
            };
            let post = Post {
                ray: PostRay::Ray(ray),
                ..post(26 + missed, 0)
            };
            assert_eq!(
                newest(&mut endpoint, &post),
                AimPoint::NONE,
                "{from:?} {way:?}"
            );
            missed += 1;
            assert_eq!(endpoint.readout().rays_missed, missed);
        }
        assert_eq!(endpoint.readout().rays_refused, 0);
    }

    /// Netcode-architect's Z2, the endpoint's half: six numbers of which one is not finite are no ray. The command
    /// carries "no aim", and each such post is counted once, as refused and not as missed: 24 with one bad number
    /// among five that are fine, 6 with one among five zeros.
    #[test]
    fn six_numbers_that_are_no_ray_give_no_aim_and_are_counted_once_each() {
        let mut endpoint = joined(0);
        let (ray, mut number) = ([22.0, 10.0, 0.5, 0.25, -1.0, 0.125], 1);
        assert!(matches!(PostRay::from_numbers(ray), PostRay::Ray(_)));
        let bad = [
            f32::NAN,
            f32::from_bits(0x7FA0_0000),
            f32::INFINITY,
            f32::NEG_INFINITY,
        ];
        let cases = (0..6)
            .flat_map(|place| bad.map(|bad| (place, bad, ray)))
            .chain((0..6).map(|place| (place, f32::NAN, [0.0; 6])));
        for (place, bad, mut six) in cases {
            six[place] = bad;
            let post = Post {
                ray: PostRay::from_numbers(six),
                ..post(number, 0)
            };
            let sent = input(&mut endpoint, &post);
            assert_eq!(sent.commands[0].aim, AimPoint::NONE, "{place} {bad}");
            assert_eq!(endpoint.readout().rays_refused, number, "{place} {bad}");
            number += 1;
        }
        let readout = *endpoint.readout();
        assert_eq!((readout.rays_refused, readout.rays_missed), (30, 0));
    }

    /// Netcode-architect's T2-5: each command's aim and move are those of the post handed in for its tick (the posts'
    /// rays go onto the two box tops in turn), and a command sent again carries what it first carried, never the
    /// newest post's. The move goes as posted: its two parts in their places, each with its sign.
    #[test]
    fn a_command_sent_again_carries_the_aim_and_the_move_it_first_carried() {
        let mut endpoint = joined(0);
        let tops = [(22.0, LOW_TOP), (32.0, HIGH_TOP)];
        let moved = |of: u32| (-100 + of as i8, 37 - 2 * of as i8);
        for sent in 1..=12_u32 {
            let (move_x, move_y) = moved(sent);
            let post = Post {
                move_x,
                move_y,
                ..down_at(sent, tops[sent as usize % 2].0)
            };
            let input = input(&mut endpoint, &post);
            // Nothing is confirmed: every command so far goes again, the newest first, up to the cap.
            assert_eq!(input.commands.len(), (sent as usize).min(REDUNDANCY_CAP));
            for (back, command) in input.commands.iter().enumerate() {
                let of = sent - back as u32;
                assert_eq!(command.aim, tops[of as usize % 2].1, "{sent} {back}");
                assert_eq!((command.move_x, command.move_y), moved(of), "{sent} {back}");
            }
        }
        // The first post's move, by hand: a negative x and a positive y of another size.
        assert_eq!(moved(1), (-99, 35));
        let readout = *endpoint.readout();
        assert_eq!((readout.rays_refused, readout.rays_missed), (0, 0));
    }

    /// A world with no box holds no aim (only a map built in code beyond the aim's reach has none), so every ray
    /// there, onto a shape or onto the floor, gives "no aim" and is counted as missed.
    #[test]
    fn on_a_world_with_no_box_every_ray_is_missed() {
        let boxes = [[[440.0, 0.0, 2.0], [460.0, 5.0, 8.0]]];
        let past = world_of([400.0, 0.0, 0.0], [500.0, 10.0, 10.0], &boxes);
        assert_eq!(past.bounds_cm(), None);
        let mut endpoint =
            Endpoint::new(HASH, 0, 0, past, FULL, HIT).expect("no padding is allowed");
        endpoint.on_control(&accepted(30, HASH)).expect("accepted");
        endpoint.on_datagram(&snapshot(100, None, [0; BUTTONS]));
        for (number, x) in [(1, 450.0), (2, 420.0)] {
            let ray = Ray {
                origin: V3::new(x, 8.0, 5.0),
                direction: V3::new(0.0, -1.0, 0.0),
            };
            let post = Post {
                ray: PostRay::Ray(ray),
                ..post(number, 0)
            };
            assert_eq!(input(&mut endpoint, &post).commands[0].aim, AimPoint::NONE);
            assert_eq!(endpoint.readout().rays_missed, number);
        }
        assert_eq!(endpoint.readout().rays_refused, 0);
    }

    /// The endpoint writes the page's block itself: whole before the first snapshot, and after `write_block` it
    /// holds the newest readout, with what was refused elsewhere added to the endpoint's own count.
    #[test]
    fn the_block_is_whole_from_the_start_and_follows_the_readout() {
        use crate::layout::{BLOCK_BYTES, field, section_offset};
        let read = |endpoint: &Endpoint, section: &str, name: &str| {
            let start = section_offset(section).expect("the layout names the section");
            let at = (start + field(section, name).expect("and the field").offset) as usize;
            let bytes: [u8; 4] = endpoint.block()[at..at + 4].try_into().expect("four bytes");
            u32::from_le_bytes(bytes)
        };
        let mut endpoint = endpoint(0);
        assert_eq!(endpoint.block().len(), BLOCK_BYTES as usize);
        assert_eq!(endpoint.block_len(), BLOCK_BYTES);
        let place = endpoint.block().as_ptr();
        // Whole before anything arrived: the layout's hash is there, so the page can check its first read.
        assert_eq!(
            read(&endpoint, "header", "layout_hash"),
            crate::layout::LAYOUT_HASH
        );
        assert_eq!(read(&endpoint, "header", "tick"), 0);
        assert!(Endpoint::new(HASH, 0, u32::MAX, world(), FULL, HIT).is_none());

        endpoint.on_control(&accepted(30, HASH)).expect("accepted");
        endpoint.on_datagram(&snapshot(100, None, [0; BUTTONS]));
        endpoint.on_datagram(&[1, 2]);
        input(&mut endpoint, &post(1, 0));
        // Nothing reaches the page until the block is written.
        assert_eq!(read(&endpoint, "header", "tick"), 0);
        endpoint.write_block(40);
        assert_eq!(read(&endpoint, "header", "tick"), 100);
        assert_eq!(read(&endpoint, "link", "sent"), 1);
        assert_eq!(read(&endpoint, "link", "received"), 1);
        assert_eq!(read(&endpoint, "link", "refused"), 41);
        assert_eq!(endpoint.block().as_ptr(), place);
    }

    /// A thousand ticks of the exchange: the endpoint's two reused buffers stay where they are.
    #[test]
    fn a_thousand_ticks_move_no_buffer() {
        let mut endpoint = joined(0);
        let mut out = Vec::with_capacity(protocol::codec::MAX_INPUT_BYTES);
        let places = |endpoint: &Endpoint, out: &Vec<u8>| {
            let input = &endpoint.input;
            (
                input.acks.as_ptr(),
                input.commands.as_ptr(),
                out.as_ptr(),
                out.capacity(),
            )
        };
        let before = places(&endpoint, &out);
        for tick in 0..1000u16 {
            endpoint.set_post(post(u32::from(tick), tick.to_le_bytes()[0]));
            assert!(endpoint.build_input(&mut out));
            if tick % 3 != 0 {
                let ran = Some(tick);
                endpoint.on_datagram(&snapshot(101 + u32::from(tick), ran, [0; BUTTONS]));
            }
        }
        assert_eq!(places(&endpoint, &out), before);
        assert_eq!(endpoint.readout().sent, 1000);
    }
}
