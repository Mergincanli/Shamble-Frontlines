//! The room's match logic, with no I/O, no async runtime and no clock (ADR 0002 part 3; ADR 0001 parts 5 and 6).
//! So far: one player's slot, the join exchange, the checks on that player's commands, their queue, the world's
//! step and the snapshot the player gets back. Whoever holds the transport hands the room what arrived and sends
//! what it wrote; nothing here has a duration yet, so there is no timer.
//!
//! The room never panics on bytes from the link and allocates nothing per tick. A check that fails drops the
//! command or the message and counts it; the counters are what a test, and later a metric, reads.
#![cfg_attr(
    not(test),
    deny(
        clippy::unwrap_used,
        clippy::expect_used,
        clippy::indexing_slicing,
        clippy::arithmetic_side_effects
    )
)]

pub mod queue;

use protocol::codec::{Control, decode_control, decode_input, encode_control, encode_snapshot};
use protocol::messages::{
    AimPoint, Input, JoinAccepted, JoinRejected, MAX_OTHERS, MAX_SHOTS, OtherSoldier, OwnSoldier,
    OwnState, OwnWeapon, PROTOCOL_VERSION, RejectReason, ShotEvent, Snapshot,
};
use protocol::wrap::{press_edges, seq_ahead, seq_newer, ticks_after};
use queue::{CommandQueue, Inserted, Queued};
use sim::aim::{self, AimCm};
use sim::body::QueryCounts;
use sim::collision::StaticWorld;
use sim::ids::SoldierId;
use sim::rules::Rules;
use sim::shot::{self, Bodies, Shot};
use sim::soldiers::{self, Soldier};
use sim::weapon::{self, Gun, Weapon};
use sim::{
    BUTTONS, MatchSetup, PLAYER_SLOT, PLAYER_TEAM, PlayerCommand, SpawnPoint, TICK_HZ, World,
    move_in_reach,
};

const _: () = assert!(protocol::messages::BUTTONS == BUTTONS);
// "No aim yet" has one form, on the wire and in the simulation.
const _: () = assert!(
    AimPoint::NONE.x == AimCm::NONE.x
        && AimPoint::NONE.y == AimCm::NONE.y
        && AimPoint::NONE.z == AimCm::NONE.z
);

// A soldier's flag bits are the same on the wire and in the simulation, and the wire's mask is every flag the
// simulation has: a row that held a flag the mask lacks would have no wire form, and no snapshot would leave.
const _: () = {
    use protocol::messages as wire;
    assert!(
        wire::SOLDIER_OCCUPIED == soldiers::OCCUPIED
            && wire::SOLDIER_ALIVE == soldiers::ALIVE
            && wire::SOLDIER_GROUNDED == soldiers::GROUNDED
            && wire::SOLDIER_SPRINTING == soldiers::SPRINTING
            && wire::SOLDIER_SPRINT_LOCKED == soldiers::SPRINT_LOCKED
            && wire::SOLDIER_AIMING == soldiers::AIMING
    );
    assert!(wire::SOLDIER_FLAGS == soldiers::ALL_FLAGS);
    // His weapon's flags the same way: the kept click and the two used tries are the same bits on both sides, and the wire's
    // mask is every flag the weapon's state has.
    assert!(
        wire::WEAPON_CLICK_KEPT == weapon::CLICK_KEPT
            && wire::WEAPON_RELOAD_TRIED == weapon::RELOAD_TRIED
            && wire::WEAPON_STOWED_TRIED == weapon::STOWED_TRIED
            && wire::WEAPON_FLAGS == weapon::ALL_FLAGS
    );
    // A shot's stop kinds are the simulation's on the wire, and the wire's list holds every shot a tick can have:
    // one a soldier.
    assert!(
        wire::SHOT_STOP_NONE == shot::STOP_NONE
            && wire::SHOT_STOP_REACH == shot::STOP_REACH
            && wire::SHOT_STOP_FLOOR == shot::STOP_FLOOR
            && wire::SHOT_STOP_SHAPE == shot::STOP_SHAPE
            && wire::SHOT_STOP_SOLDIER == shot::STOP_SOLDIER
            && wire::SHOT_STOP_HEAD == shot::STOP_HEAD
            && wire::SHOT_STOP_LEGS == shot::STOP_LEGS
            && wire::SHOT_STOP_MOST == shot::STOP_LEGS
    );
    // And both sides call the same kinds a soldier's, whatever the byte.
    let mut stop = u8::MAX;
    while wire::shot_stop_is_soldier(stop) == shot::stop_is_soldier(stop) && stop > 0 {
        stop -= 1;
    }
    assert!(stop == 0 && !wire::shot_stop_is_soldier(0) && !shot::stop_is_soldier(0));
    // The wire's match is the simulation's: every slot of its table is one the wire names, so each shot, each hit
    // and every soldier but the receiver fits its list; and "no hit" is the simulation's id that names no soldier.
    assert!(wire::MAX_SOLDIERS == soldiers::MAX_SOLDIERS);
    assert!(wire::MAX_SHOTS >= soldiers::MAX_SOLDIERS);
    assert!(wire::MAX_OTHERS + 1 >= soldiers::MAX_SOLDIERS);
    assert!(wire::NO_HIT == SoldierId::NONE.slot && wire::NO_HIT == SoldierId::NONE.generation);
};

/// A shot of the tick as a snapshot carries it: field for field, each `f32` as its bits (unquantised). The pattern
/// names every field of the shot, so one added later does not compile until it is handed over here.
fn shot_event(row: &Shot) -> ShotEvent {
    let Shot {
        slot,
        generation,
        gun,
        stop,
        start,
        end,
        hit,
        damage,
    } = *row;
    ShotEvent {
        slot,
        generation,
        gun,
        stop,
        start: start.to_array().map(f32::to_bits),
        end: end.to_array().map(f32::to_bits),
        hit_slot: hit.slot,
        hit_generation: hit.generation,
        damage,
    }
}

/// Another soldier's row as a snapshot carries it to the player in `PLAYER_SLOT`: what a client draws him from, each
/// `f32` as its bits (unquantised), his flags with the sprint lock taken out (his own to know: the advisor agent's
/// condition 21; the encoder refuses a record that holds it, so one sprinting soldier would leave no snapshot). The
/// pattern names every field of the row, so one added later does not compile until it is decided here whether it is
/// sent; those set aside are his own to know, or the room's.
fn other_soldier(slot: u16, row: &Soldier) -> OtherSoldier {
    let Soldier {
        generation,
        flags,
        team,
        position,
        velocity: _,
        stamina: _,
        facing,
        held_move: _,
        aim_cm: _,
        pull: _,
        weapon: _,
        health,
    } = *row;
    OtherSoldier {
        slot,
        generation,
        flags: flags & !soldiers::SPRINT_LOCKED,
        team,
        position: position.to_array().map(f32::to_bits),
        facing: facing.map(f32::to_bits),
        health,
    }
}

/// A soldier's row as a snapshot carries it: field for field, each `f32` as its bits (ADR 0001 part 4: "sent
/// unquantised"). Both patterns name every field, the row's and his weapon's, so one added to either later does not
/// compile until it is handed over here.
fn own_soldier(row: &Soldier) -> OwnSoldier {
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
        weapon:
            Weapon {
                gun,
                flags: weapon_flags,
                cooldown,
                raise,
                ammo,
                reload,
                stowed,
            },
        health,
    } = *row;
    OwnSoldier {
        generation,
        flags,
        team,
        position: position.to_array().map(f32::to_bits),
        velocity: velocity.to_array().map(f32::to_bits),
        stamina,
        facing: facing.map(f32::to_bits),
        held_move,
        aim: AimPoint {
            x: aim_cm.x,
            y: aim_cm.y,
            z: aim_cm.z,
        },
        pull: pull.map(f32::to_bits),
        weapon: OwnWeapon {
            gun,
            flags: weapon_flags,
            cooldown,
            raise,
            ammo,
            reload,
            stowed,
        },
        health,
    }
}

/// The tick rate as the join answer carries it.
const TICK_RATE: u8 = {
    assert!(TICK_HZ <= 255);
    TICK_HZ as u8
};

/// The one player's slot as the join answer carries it: the world's own (`sim::PLAYER_SLOT`), which must fit a byte.
const JOIN_SLOT: u8 = {
    let [low, high] = PLAYER_SLOT.to_le_bytes();
    assert!(high == 0, "the join answer carries a slot in one byte");
    low
};

/// How far ahead of the tick being run a command's tick may lie; one further ahead is dropped.
pub const LEAD_MAX_TICKS: u32 = 8;

/// The most commands of one player the room runs in one tick, when several are due at once. A command that swaps his
/// guns is the last of its tick: what is due after it waits for the next.
pub const CATCH_UP_CAP: usize = 2;

/// The one mode so far. Provisional, as the mode hash is: both come with the content data.
pub const MODE_ID: &str = "skeleton";

/// What the room counted. Each wraps.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct RoomCounters {
    pub joins: u32,
    pub rejections: u32,
    /// Bytes that were no message of their channel.
    pub decode_errors: u32,
    /// Inputs dropped whole: an ack of a snapshot the room never sent.
    pub refused_ack: u32,
    /// Commands dropped: for a tick too far ahead; not for a later tick than the command run before; a press
    /// counter that moved by more than one press per tick since the command run before; a move longer than the
    /// wire's reach (`sim::MOVE_REACH`); an aim that is not "no aim yet" and lies outside the map's bounds.
    pub refused_ahead: u32,
    pub refused_not_newer: u32,
    pub refused_presses: u32,
    pub refused_move: u32,
    pub refused_aim: u32,
    /// Aims taken as no aim (NC-6: the advisor agent's condition 20 for the dummy and the hit): inside the map's bounds
    /// but on no floor, no face of a shape and no body that counts, as the room's newest world holds them. The command
    /// still runs, its move and presses with it, and his row keeps the aim accepted before. Honest play meets this
    /// only in a race (a body that fell between the snapshot the aim was made on and the command's arrival), so it
    /// stands apart from `refused` and from the hostile counters.
    pub aims_dropped: u32,
    /// Commands that came again, came after a newer one had run, or found the queue full: dropped, not refused.
    pub duplicates: u32,
    pub stale: u32,
    pub queue_full: u32,
    /// Commands run after their tick, and sequences that never ran.
    pub late: u32,
    pub missing: u32,
    pub commands_run: u32,
    pub snapshots_sent: u32,
    /// Snapshots the room could not write: the state had no wire form (a number of his row that is none). No honest
    /// match counts one. It is no refusal of anything a client sent, so `refused` leaves it out.
    pub snapshots_unwritten: u32,
}

impl RoomCounters {
    /// Everything the room refused: what an honest client over a clean link never causes.
    #[must_use]
    pub const fn refused(&self) -> u32 {
        let commands = self.refused_ahead.wrapping_add(self.refused_not_newer);
        let wishes = self.refused_move.wrapping_add(self.refused_aim);
        let messages = self.decode_errors.wrapping_add(self.refused_ack);
        commands
            .wrapping_add(self.refused_presses)
            .wrapping_add(wishes)
            .wrapping_add(messages)
    }
}

fn count(counter: &mut u32) {
    *counter = counter.wrapping_add(1);
}

/// One match's server side: the world, the one player's slot and that player's commands.
pub struct Room {
    world: World,
    /// The match's rules and static world, built once from its content: the step reads both, and the aim check reads
    /// the static world's bounds. Neither is state: the room lends them to each tick (engine-architect's block 7). Only
    /// the guns may be replaced later, in local play (`set_gun`).
    rules: Rules,
    statics: StaticWorld,
    /// The tally of the step's queries, lent to each tick; it only rises, and nothing in the step reads it.
    query_counts: QueryCounts,
    content_hash: [u8; 32],
    /// The world's tick when the one slot was taken.
    joined_at: Option<u32>,
    queue: CommandQueue,
    /// The message being read, reused for every datagram.
    input: Input,
    /// The last command that ran, the newest sequence that arrived, and the newest snapshot's tick.
    last_run: Option<Queued>,
    newest_received: Option<u16>,
    newest_sent: Option<u32>,
    counters: RoomCounters,
    /// How many commands the last tick handed the world, for the room's own tests: a tick whose queue gives nothing
    /// due hands none, and no older command is fed again.
    #[cfg(test)]
    handed: usize,
}

impl Room {
    /// A room for one match on the content with this hash, with the match's rules, its static world and its spawn
    /// table. The world's start reads the rules and the table (his soldier at the first spawn); the room keeps the
    /// rules and the static world for every tick, and not the table.
    #[must_use]
    pub fn new(
        setup: &MatchSetup,
        content_hash: [u8; 32],
        rules: Rules,
        statics: StaticWorld,
        spawns: &[SpawnPoint],
    ) -> Self {
        let (acks, commands) = (Vec::new(), Vec::new());
        Self {
            world: World::new(setup, &rules, spawns),
            rules,
            statics,
            query_counts: QueryCounts::default(),
            content_hash,
            joined_at: None,
            queue: CommandQueue::default(),
            input: Input { acks, commands },
            last_run: None,
            newest_received: None,
            newest_sent: None,
            counters: RoomCounters::default(),
            #[cfg(test)]
            handed: 0,
        }
    }

    #[must_use]
    pub const fn world(&self) -> &World {
        &self.world
    }

    /// The match's gun of this rank (`Rules::gun_of`) as the next tick reads it, when the match has one.
    #[must_use]
    pub const fn gun(&self, rank: u8) -> Option<&Gun> {
        self.rules.gun_of(rank)
    }

    /// Gives the match another gun of this rank from the next tick on: local play's own call, for a development build's gun
    /// panel (GUN-LIVE (a), a default for his veto). No message a client sends leads here. It must come between two steps,
    /// which `&mut` holds: no tick sees two guns. His weapon's own timers run on as they stand. A match with one gun gets
    /// no second one by it, and a rank past the second is none.
    pub const fn set_gun(&mut self, rank: u8, gun: Gun) {
        match rank {
            0 => self.rules.gun = Some(gun),
            1 if self.rules.second.is_some() => self.rules.second = Some(gun),
            _ => {}
        }
    }

    /// The match's static world: the map's shapes, and its bounds in whole centimetres.
    #[must_use]
    pub const fn statics(&self) -> &StaticWorld {
        &self.statics
    }

    /// The tally of the step's queries so far (tree queries, the shapes they found, sweeps), for a run's readout.
    #[must_use]
    pub const fn query_counts(&self) -> QueryCounts {
        self.query_counts
    }

    /// The hash of the world's shared state as it stands: the one number a replay compares tick by tick, the same
    /// on every target. It covers no seed byte, changes nothing and takes no memory.
    #[must_use]
    pub fn shared_hash(&self) -> u64 {
        self.world.shared_hash()
    }

    #[must_use]
    pub const fn counters(&self) -> &RoomCounters {
        &self.counters
    }

    /// Takes a message from the control channel and, when it is a `Join`, writes the answer into `reply` and
    /// returns true: accepted, or rejected for another protocol version, other content, or a slot already
    /// taken. Local play needs no token; the token's check comes with online play. When it returns false,
    /// `reply` holds nothing to send.
    #[must_use]
    pub fn on_control(&mut self, bytes: &[u8], reply: &mut Vec<u8>) -> bool {
        let Ok(Control::Join(join)) = decode_control(bytes) else {
            count(&mut self.counters.decode_errors);
            return false;
        };
        let refusal = if join.protocol_version != PROTOCOL_VERSION {
            Some(RejectReason::ProtocolVersion)
        } else if join.content_hash != self.content_hash {
            Some(RejectReason::ContentHash)
        } else {
            self.joined_at.map(|_| RejectReason::RoomFull)
        };
        let answer = if let Some(reason) = refusal {
            count(&mut self.counters.rejections);
            Control::JoinRejected(JoinRejected { reason })
        } else {
            count(&mut self.counters.joins);
            self.joined_at = Some(self.world.tick());
            Control::JoinAccepted(JoinAccepted {
                slot: JOIN_SLOT,
                team: PLAYER_TEAM,
                squad: 0,
                mode_id: MODE_ID.to_owned(),
                mode_hash: [0; 32],
                content_hash: self.content_hash,
                server_tick: self.world.tick(),
                tick_rate_hz: TICK_RATE,
                snapshot_rate_hz: TICK_RATE,
            })
        };
        encode_control(&answer, reply).is_ok()
    }

    /// Takes a datagram: an `Input`. Its commands go to the queue, the oldest first.
    ///
    /// Checked here and in `admit`: the acks, the lead, the move's length (at most `sim::MOVE_REACH`), the aim
    /// inside the map's bounds in whole centimetres or "no aim yet", a strictly later tick and the press pace. Not
    /// checked yet, each with what brings it: the aim's reach against a weapon (change-set 8); the view time (lag
    /// compensation); presses against cooldowns and ammunition (weapons); how many messages a client may send, the
    /// join's deadline and its token (the connection, Slice 3); a lower bound on an ack's tick; and how late a
    /// command may still run, so that a client cannot save ticks up and spend them two a tick (decided with the
    /// command timing, ADR 0001's open question 6, before online play).
    pub fn on_datagram(&mut self, bytes: &[u8]) {
        if self.joined_at.is_none() || decode_input(bytes, &mut self.input).is_err() {
            count(&mut self.counters.decode_errors);
            return;
        }
        // An ack names a snapshot the client decoded. One for a group that does not exist, or for a later tick
        // than the newest snapshot sent, is not true, and the message is dropped whole.
        let sent = |tick| {
            self.newest_sent
                .is_some_and(|sent| ticks_after(tick, sent).is_some())
        };
        if !self
            .input
            .acks
            .iter()
            .all(|ack| ack.group == 0 && sent(ack.tick))
        {
            count(&mut self.counters.refused_ack);
            return;
        }
        let running = self.world.tick().saturating_add(1);
        for command in self.input.commands.iter().rev() {
            let sequence = command.sequence;
            if self
                .newest_received
                .is_none_or(|newest| seq_newer(sequence, newest))
            {
                self.newest_received = Some(sequence);
            }
            if ticks_after(running, command.tick).is_some_and(|lead| lead > LEAD_MAX_TICKS) {
                count(&mut self.counters.refused_ahead);
                continue;
            }
            if !move_in_reach(command.move_x, command.move_y) {
                count(&mut self.counters.refused_move);
                continue;
            }
            let mut aim = AimCm {
                x: command.aim.x,
                y: command.aim.y,
                z: command.aim.z,
            };
            // "No aim yet" asks no bounds; any other aim lies inside the map's, the faces included.
            if aim != AimCm::NONE && !self.statics.holds_cm(aim) {
                count(&mut self.counters.refused_aim);
                continue;
            }
            // NC-6: an aim inside the bounds lies on something a cursor's ray meets, as the newest world holds it (the
            // floor, a shape's face, a living body but his own); else it is taken as no aim, and the rest runs.
            let bodies = Bodies::aimed_at(self.world.soldiers().rows(), PLAYER_SLOT, &self.rules);
            let blanked = aim != AimCm::NONE && !aim::lies_on(&self.statics, &bodies, aim);
            if blanked {
                aim = AimCm::NONE;
            }
            let queued = Queued {
                sequence,
                tick: command.tick,
                command: PlayerCommand {
                    buttons: command.buttons,
                    presses: command.presses,
                    move_x: command.move_x,
                    move_y: command.move_y,
                    aim,
                },
            };
            match self.queue.insert(queued) {
                // Counted for the copy the queue takes, the one that runs: a repeat it already holds, or a command
                // it ran already, blanks nothing (the review's SA-1, NC-2 and RR-2).
                Inserted::Queued if blanked => count(&mut self.counters.aims_dropped),
                Inserted::Queued => {}
                Inserted::Duplicate => count(&mut self.counters.duplicates),
                Inserted::Stale => count(&mut self.counters.stale),
                Inserted::Full => count(&mut self.counters.queue_full),
            }
        }
    }

    /// Whether a command that is due may run: its tick lies after the tick of the command run before it (before
    /// the first, after the tick of the join), and no press counter moved by more than one press per tick in
    /// between. Counts what it refuses. (That its sequence is newer than the last command's is the queue's rule.)
    fn admit(&mut self, next: &Queued) -> bool {
        let (base_tick, base) = match &self.last_run {
            Some(last) => (last.tick, last.command.presses),
            None => (self.joined_at.unwrap_or(0), [0; BUTTONS]),
        };
        let Some(covered) = ticks_after(base_tick, next.tick).filter(|covered| *covered > 0) else {
            count(&mut self.counters.refused_not_newer);
            return false;
        };
        let mut moved = base.iter().zip(next.command.presses);
        let slow = |(old, new): (&u8, u8)| u32::from(press_edges(*old, new)) <= covered;
        if !moved.all(slow) {
            count(&mut self.counters.refused_presses);
            return false;
        }
        true
    }

    /// Runs one tick: up to `CATCH_UP_CAP` due commands that pass the checks, then the world's step. With a player
    /// in the slot it writes that player's snapshot of the new tick into `snapshot` and returns true; when it
    /// returns false, `snapshot` holds nothing to send: nobody has joined, or the state has no wire form, which is
    /// counted (`snapshots_unwritten`) and leaves the newest snapshot sent where it was.
    #[must_use]
    pub fn step(&mut self, snapshot: &mut Vec<u8>) -> bool {
        let running = self.world.tick().saturating_add(1);
        let mut run = [PlayerCommand::NONE; CATCH_UP_CAP];
        let mut ran = 0;
        while let Some(place) = run.get_mut(ran)
            && let Some(next) = self.queue.take_due(running)
        {
            if !self.admit(&next) {
                continue;
            }
            let skipped = self
                .last_run
                .and_then(|last| seq_ahead(last.sequence, next.sequence));
            let skipped = u32::from(skipped.unwrap_or(1)).saturating_sub(1);
            self.counters.missing = self.counters.missing.wrapping_add(skipped);
            if ticks_after(next.tick, running).is_some_and(|late| late > 0) {
                count(&mut self.counters.late);
            }
            count(&mut self.counters.commands_run);
            self.queue.ran();
            *place = next.command;
            self.last_run = Some(next);
            ran = ran.saturating_add(1);
            // What he pressed after a swap is for the gun he took up: it runs in the next tick, as on time.
            let swaps = |presses: [u8; BUTTONS]| presses[sim::BUTTON_SWAP];
            if swaps(next.command.presses) != swaps(self.world.player().presses) {
                break;
            }
        }
        let handed = run.get(..ran).unwrap_or(&[]);
        #[cfg(test)]
        {
            self.handed = handed.len();
        }
        self.world
            .authority_step(&self.rules, &self.statics, &mut self.query_counts, handed);
        if self.joined_at.is_none() {
            return false;
        }
        let player = self.world.player();
        // The player's own soldier, when his slot holds one (it does from the match's start).
        let rows = self.world.soldiers().rows();
        let soldier = rows
            .get(usize::from(PLAYER_SLOT))
            .filter(|row| row.flags & soldiers::OCCUPIED != 0)
            .map(own_soldier);
        // The tick's shots, every one, his own among them. Until Lag his own shots' events come back to him from
        // the server, and his page draws and plays them from here (his SHOOT answer of 29 November 2026: "Until Lag
        // the flash, the tracer, the kick and the sound follow the server's shot event",
        // docs/archive/DECISIONS-to-2026-12-02.md:221). That departs from ADR 0001 part 6 (Proposed; its line 303:
        // cosmetic events "never to the client whose own shots they are"), which Lag takes up again here, once his
        // page predicts his own shots. And the list is unquantised: 48 shots are 1,440 bytes, past part 6's 1,150-byte
        // datagram, which Slice 3's coding of the event section answers; local play's loopback takes it whole.
        let mut shots = [ShotEvent::NONE; MAX_SHOTS];
        let mut shot_count = 0_u8;
        for (place, row) in shots.iter_mut().zip(self.world.shots()) {
            *place = shot_event(row);
            shot_count = shot_count.saturating_add(1);
        }
        // The other soldiers: every row that holds one but his own, their slots rising, the felled among them (their
        // flags say so). Every soldier goes to the player as the room holds him, unfiltered: what a client may be
        // shown of whom is a later change-set's (lane-1.md's line on unfiltered data).
        let mut others = [OtherSoldier::NONE; MAX_OTHERS];
        let mut other_count = 0_u8;
        let mut places = others.iter_mut();
        for (slot, row) in (0..=u16::MAX).zip(rows) {
            if slot == PLAYER_SLOT || row.flags & soldiers::OCCUPIED == 0 {
                continue;
            }
            if let Some(place) = places.next() {
                *place = other_soldier(slot, row);
                other_count = other_count.saturating_add(1);
            }
        }
        let message = Snapshot {
            server_tick: self.world.tick(),
            baseline_tick: None,
            newest_command_received: self.newest_received,
            last_processed_command: self.last_run.map(|last| last.sequence),
            group: 0,
            own: Some(OwnState {
                buttons: player.buttons,
                presses: player.presses,
            }),
            soldier,
            shots,
            shot_count,
            others,
            other_count,
        };
        // A snapshot counts as sent only once it is written: an ack names a tick the player could have decoded, and a
        // state with no wire form is counted, never passed over in silence (RULES-FINITE, its room half).
        if encode_snapshot(&message, snapshot).is_ok() {
            self.newest_sent = Some(self.world.tick());
            count(&mut self.counters.snapshots_sent);
            true
        } else {
            count(&mut self.counters.snapshots_unwritten);
            false
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use content::map::{Bounds, MapDocument, Spawn};
    use protocol::codec::{decode_snapshot, encode_input};
    use protocol::messages::{Command, Join, REDUNDANCY_CAP, SnapshotAck, ViewTime};
    use sim::soldiers::{OCCUPIED, Soldier, spawn_points};

    const HASH: [u8; 32] = [0xC4; 32];

    /// The test bundle's rules and its map (content's made-up test texts: bounds -50 to 50 m on x and z and 0 to 20 m
    /// up, one spawn "a" at (0, 0, -5) facing 90).
    fn test_bundle() -> (Rules, MapDocument) {
        let set = content::load(content::bundle::test_bundle().as_bytes())
            .expect("the test bundle loads");
        let rules = Rules::take(&set.movements()[0]).expect("its movement table plays");
        (rules, set.map("test-scene").expect("its map").clone())
    }

    /// A room for one match on this map, with the test bundle's rules.
    fn room_on(setup: &MatchSetup, map: &MapDocument) -> Room {
        let (rules, _) = test_bundle();
        let statics = StaticWorld::build(map).expect("the map builds");
        Room::new(setup, HASH, rules, statics, &spawn_points(map))
    }

    fn room(start_tick: u32) -> Room {
        let seed = [7; sim::SEED_BYTES];
        room_on(&MatchSetup { seed, start_tick }, &test_bundle().1)
    }

    /// A room at tick 0 on the test bundle's map, its player joined, whose rules carry the gun of the bundle's
    /// weapon document (0.09 s between two shots, 0.2 s after a sprint, a click kept within 0.1 s): a match with a
    /// trigger, as a local match is made.
    fn armed() -> Room {
        armed_with(|_| None)
    }

    /// That room, his second gun made from the first.
    fn armed_with(second: impl Fn(sim::weapon::Gun) -> Option<sim::weapon::Gun>) -> Room {
        let set = content::load(content::bundle::test_bundle().as_bytes())
            .expect("the test bundle loads");
        let (rules, map) = test_bundle();
        let gun = sim::weapon::Gun::take(&set.weapons()[0]).expect("its weapon plays");
        let rules = Rules {
            gun: Some(gun),
            second: second(gun),
            ..rules
        };
        let statics = StaticWorld::build(&map).expect("the map builds");
        let setup = MatchSetup {
            seed: [7; sim::SEED_BYTES],
            start_tick: 0,
        };
        with_player(Room::new(&setup, HASH, rules, statics, &spawn_points(&map)))
    }

    /// A map built in code with these bounds and one spawn "a" at `spawn`, facing 0, and no shape.
    fn bounded(min: [f64; 3], max: [f64; 3], spawn: [f64; 3]) -> MapDocument {
        MapDocument {
            id: "bounded".to_owned(),
            bounds: Bounds { min, max },
            spawns: vec![Spawn {
                id: "a".to_owned(),
                at: spawn,
                facing_deg: 0.0,
            }],
            shapes: Vec::new(),
            regions: Vec::new(),
        }
    }

    /// The player's soldier's row.
    fn row(room: &Room) -> Soldier {
        room.world().soldiers().rows()[usize::from(PLAYER_SLOT)]
    }

    /// The same command with this move and this aim.
    fn wishing(mut command: Command, move_x: i8, move_y: i8, aim: AimPoint) -> Command {
        (command.move_x, command.move_y, command.aim) = (move_x, move_y, aim);
        command
    }

    fn join(protocol_version: u16, content_hash: [u8; 32]) -> Vec<u8> {
        let join = Join {
            token: Vec::new(),
            protocol_version,
            content_hash,
        };
        let mut bytes = Vec::new();
        encode_control(&Control::Join(join), &mut bytes).expect("it has a wire form");
        bytes
    }

    /// The room's answer to these control bytes, decoded; none when it wrote none.
    fn answer(room: &mut Room, bytes: &[u8]) -> Option<Control> {
        let mut reply = Vec::new();
        let replied = room.on_control(bytes, &mut reply);
        replied.then(|| decode_control(&reply).expect("the room writes a valid answer"))
    }

    /// The room with its player joined.
    fn with_player(mut room: Room) -> Room {
        assert!(matches!(
            answer(&mut room, &join(PROTOCOL_VERSION, HASH)),
            Some(Control::JoinAccepted(_))
        ));
        room
    }

    /// A room at `start_tick` with its player joined.
    fn joined(start_tick: u32) -> Room {
        with_player(room(start_tick))
    }

    /// A room on this map at tick 0 with its player joined.
    fn joined_on(map: &MapDocument) -> Room {
        let seed = [7; sim::SEED_BYTES];
        with_player(room_on(
            &MatchSetup {
                seed,
                start_tick: 0,
            },
            map,
        ))
    }

    /// A command whose buttons are its sequence and whose every press counter is `presses`.
    fn command(sequence: u16, tick: u32, presses: u8) -> Command {
        Command {
            tick,
            sequence,
            move_x: 0,
            move_y: 0,
            buttons: sequence,
            presses: [presses; BUTTONS],
            aim: AimPoint { x: 0, y: 0, z: 0 },
            view_time: ViewTime {
                tick: 0,
                fraction: 0,
            },
        }
    }

    /// Hands the room an `Input` with these commands (the newest first) and this ack, if any.
    fn offer(room: &mut Room, commands: &[Command], acked: Option<u32>) {
        let ack = |tick| SnapshotAck { group: 0, tick };
        let input = Input {
            acks: acked.into_iter().map(ack).collect(),
            commands: commands.to_vec(),
        };
        let mut bytes = Vec::new();
        encode_input(&input, &mut bytes).expect("it has a wire form");
        room.on_datagram(&bytes);
    }

    /// Runs one tick and returns the snapshot it wrote.
    fn step(room: &mut Room) -> Snapshot {
        let mut bytes = Vec::new();
        assert!(room.step(&mut bytes));
        decode_snapshot(&bytes).expect("the room writes a valid snapshot")
    }

    #[test]
    fn a_join_is_accepted_once_and_refused_by_name_otherwise() {
        let mut room = room(40);
        let mut bytes = Vec::new();
        assert!(
            !room.step(&mut bytes),
            "no snapshot while nobody has joined"
        );
        let rejected = |reason| Some(Control::JoinRejected(JoinRejected { reason }));
        // The version before this one (no head and no legs among the stops) and the one after are both refused, and the
        // first.
        assert_eq!(PROTOCOL_VERSION, 7);
        for other in [1, 6, 8] {
            assert_eq!(
                answer(&mut room, &join(other, HASH)),
                rejected(RejectReason::ProtocolVersion)
            );
        }
        assert_eq!(
            answer(&mut room, &join(PROTOCOL_VERSION, [0; 32])),
            rejected(RejectReason::ContentHash)
        );
        let Some(Control::JoinAccepted(accepted)) =
            answer(&mut room, &join(PROTOCOL_VERSION, HASH))
        else {
            panic!("the join is accepted");
        };
        assert_eq!(
            (
                accepted.slot,
                accepted.mode_id.as_str(),
                accepted.server_tick
            ),
            (0, MODE_ID, 41)
        );
        assert_eq!((accepted.tick_rate_hz, accepted.content_hash), (30, HASH));
        assert_eq!(
            answer(&mut room, &join(PROTOCOL_VERSION, HASH)),
            rejected(RejectReason::RoomFull)
        );
        // Bytes that are no join get no answer.
        assert_eq!(answer(&mut room, &[0xFF, 1]), None);
        let mut reply = Vec::new();
        encode_control(&rejected(RejectReason::RoomFull).expect("some"), &mut reply).expect("ok");
        assert_eq!(answer(&mut room, &reply), None);
        let counters = *room.counters();
        assert_eq!(
            (counters.joins, counters.rejections, counters.decode_errors),
            (1, 5, 2)
        );
    }

    #[test]
    fn a_command_runs_at_its_tick_and_the_snapshot_echoes_what_was_applied() {
        let mut room = joined(40);
        let first = step(&mut room);
        assert_eq!(
            (first.server_tick, first.group, first.baseline_tick),
            (41, 0, None)
        );
        assert_eq!(
            (first.newest_command_received, first.last_processed_command),
            (None, None)
        );
        let none = OwnState {
            buttons: 0,
            presses: [0; BUTTONS],
        };
        assert_eq!(first.own, Some(none));
        // The command for tick 42 arrives before the room runs tick 42, acking the snapshot of tick 41.
        offer(&mut room, &[command(9, 42, 1)], Some(41));
        let second = step(&mut room);
        assert_eq!(second.server_tick, 42);
        assert_eq!(
            (
                second.newest_command_received,
                second.last_processed_command
            ),
            (Some(9), Some(9))
        );
        let applied = OwnState {
            buttons: 9,
            presses: [1; BUTTONS],
        };
        assert_eq!(second.own, Some(applied.clone()));
        assert_eq!(room.world().player().buttons, 9);
        // No command for tick 43: the record holds, and the snapshot says so.
        assert_eq!(step(&mut room).own, Some(applied));
        let counters = *room.counters();
        assert_eq!(
            (
                counters.commands_run,
                counters.snapshots_sent,
                counters.late
            ),
            (1, 3, 0)
        );
        assert_eq!(counters.refused(), 0);
    }

    #[test]
    fn repeats_reordering_and_gaps_never_run_a_command_twice_or_out_of_order() {
        let mut room = joined(0);
        step(&mut room);
        // Commands 0 and 1 arrive together, the newest first as the wire has them; 1 is for the next tick.
        offer(&mut room, &[command(1, 3, 0), command(0, 2, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(0));
        // The same input again, late: 0 is stale, 1 already waits.
        offer(&mut room, &[command(1, 3, 0), command(0, 2, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(1));
        // 2 and 3 never arrive, and 4 and 5 arrive late, 5 before 4: both run in one tick, in order.
        for _ in 4..=7 {
            assert_eq!(step(&mut room).last_processed_command, Some(1));
        }
        offer(&mut room, &[command(5, 7, 0)], None);
        offer(&mut room, &[command(4, 6, 0)], None);
        let caught_up = step(&mut room);
        let ran = (caught_up.server_tick, caught_up.last_processed_command);
        assert_eq!(ran, (8, Some(5)));
        assert_eq!(caught_up.newest_command_received, Some(5));
        assert_eq!(room.world().player().buttons, 5);
        let counters = *room.counters();
        assert_eq!(
            (counters.commands_run, counters.duplicates, counters.stale),
            (4, 1, 1)
        );
        let gaps = (counters.missing, counters.late, counters.refused());
        assert_eq!(gaps, (2, 2, 0));
    }

    /// A refused command does not shut out the honest ones behind it, and no sequence comes round the circle
    /// behind it. The room runs sequence 10; a command 30,000 ahead is taken out and refused (its tick is not
    /// later). Sequence 11 still runs. A command 40,000 ahead of the last one that ran is stale. The refused one
    /// again is refused again.
    #[test]
    fn a_command_that_runs_is_newer_than_the_last_one_that_ran_whatever_was_refused() {
        let mut room = joined(100);
        offer(&mut room, &[command(10, 101, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(10));
        offer(&mut room, &[command(30_010, 101, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(10));
        offer(&mut room, &[command(11, 103, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(11));
        offer(&mut room, &[command(40_011, 104, 0)], None);
        offer(&mut room, &[command(30_010, 103, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(11));
        let counters = *room.counters();
        let dropped = (counters.refused_not_newer, counters.stale);
        assert_eq!(
            (dropped, counters.commands_run, counters.missing),
            ((2, 1), 2, 0)
        );
        // A command inside the window runs, and the count of missing sequences is the distance it skipped.
        offer(&mut room, &[command(30_011, 105, 0)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(30_011));
        assert_eq!(room.counters().missing, 29_999);
    }

    #[test]
    fn at_most_two_commands_run_in_one_tick_and_the_rest_the_next() {
        let mut room = joined(0);
        let ticks = [5, 4, 3, 2, 1].map(|tick| command(tick, u32::from(tick), 0));
        for _ in 0..5 {
            step(&mut room);
        }
        offer(&mut room, &ticks, None);
        assert_eq!(step(&mut room).last_processed_command, Some(2));
        assert_eq!(step(&mut room).last_processed_command, Some(4));
        assert_eq!(step(&mut room).last_processed_command, Some(5));
        assert_eq!((room.counters().commands_run, room.counters().late), (5, 5));
    }

    /// RULES-FINITE's room half (netcode-architect's F-B at 4c-2's close): a state with no wire form is counted, is
    /// never reported as sent, and no ack of its tick is taken. `Rules::take` refuses a table that would give such a
    /// rule, so the rule is planted here, past it.
    #[test]
    fn a_snapshot_that_cannot_be_written_is_counted_and_never_counts_as_sent() {
        let mut room = joined(100);
        let first = step(&mut room);
        let sent = |room: &Room| {
            let counters = room.counters();
            (counters.snapshots_sent, counters.snapshots_unwritten)
        };
        assert_eq!((first.server_tick, sent(&room)), (101, (1, 0)));
        // A walking speed that is no number: his speed is none from the first tick that walks.
        room.rules.walk = f32::NAN;
        let walk = wishing(command(1, 102, 0), 127, 0, AimPoint::NONE);
        offer(&mut room, &[walk], Some(101));
        let mut bytes = vec![0xAA];
        assert!(!room.step(&mut bytes), "his row has no wire form");
        assert!(bytes.is_empty(), "nothing is left to send");
        let after = row(&room);
        assert!(!(after.velocity.x.is_finite() && after.position.x.is_finite()));
        assert_eq!((room.world().tick(), sent(&room)), (102, (1, 1)));
        // Tick 102 ran and no snapshot of it exists: an ack that names it is not true, and the input is dropped.
        offer(&mut room, &[command(2, 103, 0)], Some(102));
        assert_eq!(room.counters().refused_ack, 1);
        // An ack of the snapshot that was written still stands. What was not written is no refusal of a message.
        offer(&mut room, &[command(2, 103, 0)], Some(101));
        assert_eq!(room.counters().refused_ack, 1);
        assert_eq!(room.counters().refused(), 1);
    }

    #[test]
    fn each_check_drops_its_command_or_message_and_counts_it() {
        let mut room = joined(100);
        step(&mut room);
        // The room runs tick 102 next: a command for tick 110 is 8 ahead and waits; one for 111 is dropped.
        offer(&mut room, &[command(0, 111, 0)], None);
        assert_eq!(room.counters().refused_ahead, 1);
        // An ack for a later tick than the newest snapshot (101), or for another group, drops the whole input.
        offer(&mut room, &[command(1, 102, 0)], Some(102));
        let mut bytes = Vec::new();
        let other_group = Input {
            acks: vec![SnapshotAck {
                group: 1,
                tick: 101,
            }],
            commands: vec![command(1, 102, 0)],
        };
        encode_input(&other_group, &mut bytes).expect("it has a wire form");
        room.on_datagram(&bytes);
        assert_eq!(room.counters().refused_ack, 2);
        room.on_datagram(&[0x10, 9]);
        assert_eq!(room.counters().decode_errors, 1);
        assert_eq!(step(&mut room).last_processed_command, None);
        // One press per tick since the join at tick 100: by tick 103, three presses are honest and four are not.
        offer(&mut room, &[command(1, 103, 4)], Some(102));
        assert_eq!(step(&mut room).last_processed_command, None);
        assert_eq!(room.counters().refused_presses, 1);
        offer(&mut room, &[command(2, 104, 4)], Some(103));
        assert_eq!(step(&mut room).last_processed_command, Some(2));
        // A newer sequence for a tick that is not later than the last run command's: dropped. A counter that
        // moves back reads as 255 presses: dropped.
        offer(&mut room, &[command(3, 104, 4)], None);
        offer(&mut room, &[command(4, 105, 3)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(2));
        let counters = *room.counters();
        assert_eq!(
            (counters.refused_not_newer, counters.refused_presses),
            (1, 2)
        );
        assert_eq!((counters.refused(), counters.commands_run), (7, 1));
        // What was refused is still received: the client stops sending it again.
        assert_eq!(step(&mut room).newest_command_received, Some(4));
        // Before the join no datagram is taken.
        let mut empty = super::tests::room(0);
        offer(&mut empty, &[command(0, 1, 0)], None);
        assert_eq!(empty.counters().decode_errors, 1);
    }

    #[test]
    fn the_sequence_wraps_and_the_tick_starts_anywhere() {
        let mut room = joined(131_069);
        let mut tick = step(&mut room).server_tick;
        for sequence in [65_534, 65_535, 0, 1] {
            tick += 1;
            offer(&mut room, &[command(sequence, tick, 0)], Some(tick - 1));
            let snapshot = step(&mut room);
            assert_eq!(
                (snapshot.server_tick, snapshot.last_processed_command),
                (tick, Some(sequence))
            );
        }
        assert_eq!(tick, 131_074);
        assert_eq!(
            (room.counters().commands_run, room.counters().refused()),
            (4, 0)
        );
    }

    /// A thousand ticks with a command each: the room's reused buffers and the caller's stay where they are.
    #[test]
    fn a_thousand_ticks_move_no_buffer() {
        let mut room = joined(0);
        let (mut datagram, mut snapshot) = (Vec::with_capacity(512), Vec::with_capacity(64));
        let mut input = Input {
            acks: Vec::with_capacity(1),
            commands: Vec::with_capacity(1),
        };
        assert!(room.step(&mut snapshot));
        let warm = |room: &Room| (room.input.acks.as_ptr(), room.input.commands.as_ptr());
        let mut places = None;
        for tick in 2..1002u16 {
            input.commands.clear();
            input.commands.push(command(tick, u32::from(tick), 0));
            encode_input(&input, &mut datagram).expect("it has a wire form");
            room.on_datagram(&datagram);
            assert!(room.step(&mut snapshot));
            let now = (
                warm(&room),
                datagram.as_ptr(),
                snapshot.as_ptr(),
                snapshot.capacity(),
            );
            assert_eq!(*places.get_or_insert(now), now);
        }
        assert_eq!(room.counters().commands_run, 1000);
    }

    /// The room's shared hash is the world's own, read through a shared borrow: two rooms whose seeds differ in every
    /// byte agree on it tick by tick, and differ on the whole state's hash.
    #[test]
    fn the_shared_hash_is_the_world_s_and_covers_no_seed_byte() {
        let seeds = [[0x5A; sim::SEED_BYTES], [0xA5; sim::SEED_BYTES]];
        let map = test_bundle().1;
        let [mut a, mut b] = seeds.map(|seed| {
            let setup = MatchSetup {
                seed,
                start_tick: 3,
            };
            room_on(&setup, &map)
        });
        let mut snapshot = Vec::new();
        for _ in 0..40 {
            let (shared, read_only): (u64, &Room) = (a.shared_hash(), &a);
            assert_eq!(shared, read_only.shared_hash());
            assert_eq!(shared, b.shared_hash());
            assert_eq!(shared, a.world().shared_hash());
            assert_ne!(a.world().state_hash(), b.world().state_hash());
            assert!(!a.step(&mut snapshot));
            assert!(!b.step(&mut snapshot));
        }
        assert_eq!(a.world().tick(), 43);
    }

    /// The move's length and the aim inside the map (netcode-architect's T2-6): a move up to the wire's reach is
    /// taken and a longer one refused; an aim on a face of the map's bounds is taken and one 1 cm past it refused;
    /// each refusal is counted by its own counter and in `refused()`. A refused command never runs, and its sequence
    /// counts as missing when the next command runs.
    #[test]
    fn a_move_past_the_reach_and_an_aim_outside_the_map_are_refused_and_counted() {
        let mut room = joined(0);
        step(&mut room);
        let aim = |x, y, z| AimPoint { x, y, z };
        let none = AimPoint::NONE;
        // The test bundle's bounds in whole centimetres: -5,000 to 5,000 on x and z, 0 to 2,000 up.
        #[rustfmt::skip]
        let cases = [
            (127, 0, none.clone(), true), (90, 90, none.clone(), false), (0, -127, none.clone(), true),
            (-128, 0, none.clone(), false), (89, 89, none.clone(), true), (127, 127, none.clone(), false),
            (-89, -89, none.clone(), true),
            (0, 0, aim(-5_000, 0, 0), true), (0, 0, aim(-5_001, 0, 0), false),
            (0, 0, aim(5_000, 2_000, 5_000), true), (0, 0, aim(5_001, 0, 0), false), (0, 0, aim(0, 2_001, 0), false),
            (0, 0, aim(0, 0, -5_000), true), (0, 0, aim(0, 0, -5_001), false), (0, 0, aim(0, 0, 5_001), false),
            (0, 0, aim(i16::MIN, 1, 0), false), (0, 0, none, true),
        ];
        let (mut moves, mut aims, mut held, mut dropped) = (0, 0, AimCm::NONE, 0);
        for (at, (move_x, move_y, aim, taken)) in cases.into_iter().enumerate() {
            let (sequence, tick) = (at as u16, 2 + at as u32);
            let sent = wishing(command(sequence, tick, 0), move_x, move_y, aim.clone());
            offer(&mut room, &[sent], None);
            let ran = step(&mut room).last_processed_command == Some(sequence);
            assert_eq!(ran, taken, "{move_x} {move_y} {aim:?}");
            let real = AimCm {
                x: aim.x,
                y: aim.y,
                z: aim.z,
            };
            if !taken && sim::move_in_reach(move_x, move_y) {
                aims += 1;
            } else if !taken {
                moves += 1;
            } else {
                assert_eq!(row(&room).held_move, [move_x, move_y]);
                // NC-6: an aim inside the bounds on nothing a ray meets (the box's top corner) runs as no aim.
                if real != AimCm::NONE && aim::lies_on(room.statics(), &Bodies::NONE, real) {
                    held = real;
                } else if real != AimCm::NONE {
                    dropped += 1;
                }
            }
            assert_eq!(row(&room).aim_cm, held);
        }
        let counters = *room.counters();
        assert_eq!((counters.refused_move, counters.refused_aim), (3, 6));
        assert_eq!((moves, aims), (3, 6));
        assert_eq!((counters.aims_dropped, dropped), (1, 1));
        assert_eq!(counters.refused(), 9);
        // Each refused command's sequence was skipped by the next one that ran.
        assert_eq!((counters.missing, counters.commands_run), (9, 8));
        assert_eq!(row(&room).held_move, [0, 0]);
    }

    /// "No aim yet" (netcode-architect's N-1): on a map whose bounds leave the origin out, a command that carries it
    /// is never refused, and an aim with x -32,768 and any other y or z is refused and counted. A tick that runs an
    /// aim A and then "no aim yet" leaves the row on A, and a later "no aim yet" alone keeps it.
    #[test]
    fn no_aim_yet_is_taken_on_any_map_and_keeps_the_aim_the_row_holds() {
        let map = bounded([10.0, 0.0, 10.0], [20.0, 5.0, 20.0], [15.0, 0.0, 15.0]);
        let mut room = joined_on(&map);
        assert!(!room.statics().holds_cm(AimCm { x: 0, y: 0, z: 0 }));
        for _ in 0..4 {
            step(&mut room);
        }
        // Tick 5 runs two commands: 0 (late, for tick 4) aims at A, a spot on the floor, then 1 carries no aim.
        let (a, held) = (
            AimPoint {
                x: 1_500,
                y: 0,
                z: 1_600,
            },
            AimCm {
                x: 1_500,
                y: 0,
                z: 1_600,
            },
        );
        let none = |sequence, tick| wishing(command(sequence, tick, 0), 0, 0, AimPoint::NONE);
        offer(
            &mut room,
            &[none(1, 5), wishing(command(0, 4, 0), 0, 0, a)],
            None,
        );
        assert_eq!(step(&mut room).last_processed_command, Some(1));
        assert_eq!(row(&room).aim_cm, held);
        offer(&mut room, &[none(2, 6)], None);
        assert_eq!(step(&mut room).last_processed_command, Some(2));
        assert_eq!(row(&room).aim_cm, held);
        // Two aims with the least x that are not "no aim yet": refused, counted, never run.
        for (sequence, tick, y, z) in [(3, 7, 1, 0), (4, 8, 0, 5)] {
            let malformed = AimPoint { x: i16::MIN, y, z };
            let sent = wishing(command(sequence, tick, 0), 0, 0, malformed);
            offer(&mut room, &[sent], None);
            assert_eq!(step(&mut room).last_processed_command, Some(2));
        }
        let counters = *room.counters();
        let counted = (counters.refused_aim, counters.refused());
        assert_eq!((counted, counters.commands_run), ((2, 2), 3));
        assert_eq!(row(&room).aim_cm, held);
    }

    /// Every snapshot carries the player's own soldier as his row holds him after that tick, field for field and each
    /// float bit for bit (ADR 0001 part 4: "sent unquantised"): standing, then walking with an aim, a jump and a held
    /// sprint, so that his place, his speed, his stamina, his flags, his held move and his aim all change on the way.
    #[test]
    fn every_snapshot_carries_his_soldier_as_his_row_holds_him() {
        let mut room = joined(0);
        let bits = |parts: &[f32]| {
            parts
                .iter()
                .map(|part| part.to_bits())
                .collect::<Vec<u32>>()
        };
        let (mut flags_seen, mut places) = (Vec::new(), Vec::new());
        for at in 0..90u16 {
            let tick = 1 + u32::from(at);
            // Ten ticks still; then walking along +x with an aim on the map, sprint held; one jump at command 40.
            let mut sent = command(at, tick, u8::from(at >= 40));
            sent.buttons = if at >= 10 { 1 << sim::BUTTON_SPRINT } else { 0 };
            let aim = AimPoint {
                x: 1_000 + i16::try_from(at).expect("small"),
                y: 0,
                z: -200,
            };
            if at >= 10 {
                sent = wishing(sent, 127, 0, aim);
            } else {
                sent = wishing(sent, 0, 0, AimPoint::NONE);
            }
            offer(&mut room, &[sent], None);
            let soldier = step(&mut room).soldier.expect("his soldier");
            let now = row(&room);
            assert_eq!(
                (soldier.generation, soldier.flags, soldier.team),
                (now.generation, now.flags, now.team),
                "tick {tick}"
            );
            assert_eq!(soldier.position.to_vec(), bits(&now.position.to_array()));
            assert_eq!(soldier.velocity.to_vec(), bits(&now.velocity.to_array()));
            assert_eq!(soldier.stamina, now.stamina, "tick {tick}");
            assert_eq!(soldier.facing.to_vec(), bits(&now.facing));
            assert_eq!(soldier.held_move, now.held_move, "tick {tick}");
            let held = (soldier.aim.x, soldier.aim.y, soldier.aim.z);
            assert_eq!(held, (now.aim_cm.x, now.aim_cm.y, now.aim_cm.z));
            assert_eq!(soldier.pull.to_vec(), bits(&now.pull));
            flags_seen.push(soldier.flags);
            places.push((soldier.position[0], soldier.stamina));
        }
        assert_eq!(room.counters().refused(), 0);
        // The run did its work: he stood, walked and sprinted, left the ground and came back, and his stamina fell.
        flags_seen.dedup();
        assert!(flags_seen.len() >= 4, "{flags_seen:?}");
        let sprinting = flags_seen
            .iter()
            .any(|flags| flags & sim::soldiers::SPRINTING != 0);
        let airborne = flags_seen
            .iter()
            .any(|flags| flags & sim::soldiers::GROUNDED == 0);
        assert!(sprinting && airborne, "{flags_seen:?}");
        let (first, last) = (places[0], places[89]);
        assert!(f32::from_bits(last.0) > f32::from_bits(first.0) + 5.0);
        assert!(last.1 < first.1);
        assert_eq!(row(&room).aim_cm.x, 1_089);
    }

    /// The shot's pull request: each snapshot carries the tick's shots, his own among them, field for field from the
    /// world's list (floats by their bits, the made gun's spread turning them), its rows past the count none; a tick
    /// with no shot carries none. A second of fire held with the test gun (0.09 s a shot) fires 11 times, on ticks 0,
    /// 3, 6, 9, 11, 14, 17, 19, 22, 25 and 27 of the 30.
    #[test]
    fn each_snapshot_carries_the_tick_s_shots_field_for_field() {
        let mut room = armed();
        let mut carried = 0;
        for at in 0..30u16 {
            let mut held = command(at, 1 + u32::from(at), 0);
            held.buttons = 1 << sim::BUTTON_FIRE;
            offer(&mut room, &[held], None);
            let snapshot = step(&mut room);
            let listed = room.world().shots();
            assert_eq!(usize::from(snapshot.shot_count), listed.len(), "{at}");
            for (sent, shot) in snapshot.shots.iter().zip(listed) {
                assert_eq!(
                    (sent.slot, sent.generation, sent.gun, sent.stop),
                    (shot.slot, shot.generation, shot.gun, shot.stop)
                );
                assert_eq!(
                    (sent.start, sent.end),
                    (
                        shot.start.to_array().map(f32::to_bits),
                        shot.end.to_array().map(f32::to_bits)
                    )
                );
                assert_eq!(sent.slot, sim::PLAYER_SLOT);
            }
            let past = &snapshot.shots[listed.len()..];
            assert!(past.iter().all(|row| *row == ShotEvent::NONE));
            carried += listed.len();
        }
        assert_eq!(carried, 11);
    }

    /// The fire button through the real messages, on three clients with the same moves. One holds the button. One
    /// never holds it and presses once every tick. One moves the counter by two a tick. Fire runs on commands 5 to
    /// 39 and from 90 on (there with the sprint key held too); 40 to 59 he stands; 60 to 89 he sprints along +x.
    ///
    /// Held: every snapshot carries each one's weapon as his row holds it, field for field. While both fire, the
    /// presser's two timers are the holder's on every tick, so a press every tick fires at a hold's rate and no
    /// faster; his record differs from the holder's only by the kept click's bit, which the holder never has. His
    /// last click before he stops is kept (his own click, the sandbox's rule): one shot more than the holder, and
    /// never more than one. The one whose counter jumps has each such command refused at the door and counted: his
    /// gun rests while the others fire, and a jump he has stood out counts as one press, so he ends with fewer
    /// shots than the holder.
    #[test]
    fn a_press_every_tick_fires_at_a_hold_s_rate_and_a_jumping_counter_is_refused() {
        use protocol::messages::WEAPON_CLICK_KEPT;
        const FIRE: usize = sim::BUTTON_FIRE;
        const REST: OwnWeapon = OwnWeapon {
            gun: 0,
            flags: 0,
            cooldown: 0,
            raise: 0,
            // The test gun's full magazine.
            ammo: 60,
            reload: 0,
            stowed: 0,
        };
        let (mut holds, mut presses, mut jumps) = (armed(), armed(), armed());
        let (mut counter, mut jumped) = (0u8, 0u8);
        let (mut shots, mut cooldowns) = ([0u32; 3], [0u16; 3]);
        let (mut kept, mut both_fired, mut waits) = (0u32, 0u32, 0u32);
        // A soldier less the kept click's bit, his rounds and the shots he fired made one: the whole magazine.
        let unkept = |soldier: &OwnSoldier, shots: u32| {
            let mut soldier = soldier.clone();
            soldier.weapon.flags &= !WEAPON_CLICK_KEPT;
            soldier.weapon.ammo += u16::try_from(shots).expect("a few shots");
            soldier
        };
        for at in 0..150u16 {
            let tick = 1 + u32::from(at);
            let firing = (5..40).contains(&at) || at >= 90;
            let sprint = if at >= 60 { 1 << sim::BUTTON_SPRINT } else { 0 };
            let mut still = command(at, tick, 0);
            still.buttons = sprint;
            let moving = if at >= 60 { 127 } else { 0 };
            let plain = wishing(still, moving, 0, AimPoint::NONE);
            if firing {
                (counter, jumped) = (counter.wrapping_add(1), jumped.wrapping_add(2));
            }
            let (mut held, mut pressed, mut jumping) = (plain.clone(), plain.clone(), plain);
            held.buttons |= u16::from(firing) << FIRE;
            pressed.presses[FIRE] = counter;
            jumping.presses[FIRE] = jumped;
            let mut sent = Vec::new();
            for (room, command) in [
                (&mut holds, held),
                (&mut presses, pressed),
                (&mut jumps, jumping),
            ] {
                offer(room, &[command], None);
                let soldier = step(room).soldier.expect("his soldier");
                let (wire, now) = (soldier.weapon, row(room).weapon);
                let wire = (
                    (wire.gun, wire.flags, wire.cooldown),
                    (wire.raise, wire.ammo, wire.reload, wire.stowed),
                );
                let state = (
                    (now.gun, now.flags, now.cooldown),
                    (now.raise, now.ammo, now.reload, now.stowed),
                );
                assert_eq!(wire, state, "tick {tick}");
                sent.push(soldier);
            }
            for ((shots, before), soldier) in shots.iter_mut().zip(&mut cooldowns).zip(&sent) {
                *shots += u32::from(soldier.weapon.cooldown > *before);
                *before = soldier.weapon.cooldown;
            }
            let [holder, presser, jumper] = [&sent[0], &sent[1], &sent[2]];
            assert_eq!(holder.weapon.flags, 0, "tick {tick}");
            kept += u32::from(presser.weapon.flags & WEAPON_CLICK_KEPT != 0);
            waits += u32::from(holder.weapon.raise != 0);
            if firing {
                let whole = unkept(holder, shots[0]);
                assert_eq!(whole.weapon.ammo, 60, "tick {tick}");
                assert_eq!(unkept(presser, shots[1]), whole, "tick {tick}");
                both_fired += 1;
            }
            // The jumper's first stretch: none of his commands runs, so his gun rests while the other two fire.
            if (5..40).contains(&at) {
                assert_eq!(jumper.weapon, REST, "tick {tick}");
            }
        }
        assert_eq!(both_fired, 95);
        // The test gun's gap is 2.7 ticks: 35 ticks of fire are 13 shots, and 60 ticks less the wait of 6 after
        // the sprint are 20. The presser's last click of the first stretch was kept and left one shot more. The
        // jumper's counter stood 70 ahead after his first stretch: the room took no command of his until 70 ticks
        // had passed (command 74), then counted the jump as one press, one shot; his second stretch is refused
        // like his first.
        assert_eq!(shots, [33, 34, 1]);
        assert!(kept > 40 && waits > 30, "{kept} {waits}");
        let refused = [&holds, &presses, &jumps].map(|room| room.counters().refused_presses);
        assert_eq!(refused, [0, 0, 129]);
        assert_eq!(jumps.counters().commands_run, 21);
    }

    /// The armed room over 24 ticks, command `n` for tick `n + 1`: the sprint key held with a move in the commands
    /// before `sprints`, and two presses, in commands `at` and `at + 1`. On time each command comes before its own
    /// tick; caught up the room runs command `at`'s tick with none and gets both before the next. Returns the shots
    /// (each a gap that rises), the wait left after command `at`'s tick, and the room's late and refused commands.
    fn pair_in_the_room(sprints: u16, at: u16, caught_up: bool) -> (u32, u16, u32, u32) {
        let made = |n: u16| {
            let mut sent = command(n, 1 + u32::from(n), 0);
            sent.buttons = u16::from(n < sprints) << sim::BUTTON_SPRINT;
            sent.presses[sim::BUTTON_FIRE] = u8::from(n >= at) + u8::from(n > at);
            wishing(sent, if n < sprints { 127 } else { 0 }, 0, AimPoint::NONE)
        };
        let mut room = armed();
        let (mut shots, mut gap, mut wait) = (0, 0, 0);
        for n in 0..24u16 {
            match (caught_up, n == at, n == at + 1) {
                (true, true, _) => {}
                (true, _, true) => offer(&mut room, &[made(n), made(at)], None),
                _ => offer(&mut room, &[made(n)], None),
            }
            let weapon = step(&mut room).soldier.expect("his soldier").weapon;
            (shots, gap) = (shots + u32::from(weapon.cooldown > gap), weapon.cooldown);
            if n == at {
                wait = weapon.raise;
            }
        }
        let counters = room.counters();
        (shots, wait, counters.late, counters.refused())
    }

    /// Two honest presses a tick apart that the room runs in one tick, the catch-up after a late datagram, fire as
    /// many shots as on time (NA-T2, netcode-architect's review of the trigger). From rest the second press is a
    /// click a tick into the gap of the first one's shot, kept as the test gun keeps it; across the end of the wait
    /// after a sprint, or sprinting into the pair with the sprint key held, it goes with the one shot.
    #[test]
    fn two_presses_run_in_one_tick_fire_as_many_shots_as_on_time() {
        assert_eq!(pair_in_the_room(0, 5, false), (2, 0, 0, 0));
        assert_eq!(pair_in_the_room(0, 5, true), (2, 0, 1, 0));
        // His wait after the sprint, after command 5's tick: 600 left, then 100 a tick: 100 after command 10's.
        assert_eq!(pair_in_the_room(5, 10, false), (1, 100, 0, 0));
        assert_eq!(pair_in_the_room(5, 10, true), (1, 100, 1, 0));
        // Caught up, the tick with no command still sprints: the wait starts over on it.
        assert_eq!(pair_in_the_room(24, 5, false), (1, 600, 0, 0));
        assert_eq!(pair_in_the_room(24, 5, true), (1, 700, 1, 0));
    }

    /// The gun panel's call: a gun of either rank is replaced alone, and a room with one gun gets no second by it.
    #[test]
    fn a_gun_is_replaced_by_its_rank_and_a_room_with_one_gets_no_second() {
        let intervals = |room: &Room| [0, 1, 2].map(|rank| room.gun(rank).map(|gun| gun.interval));
        let (mut one, mut two) = (armed(), armed_with(Some));
        let own = *one.gun(0).expect("the test gun");
        let [slow, slower] = [900, 1_200].map(|interval| Gun { interval, ..own });
        for rank in [1, 2, 255] {
            one.set_gun(rank, slow);
            assert_eq!(intervals(&one), [Some(own.interval), None, None]);
        }
        two.set_gun(1, slow);
        assert_eq!(intervals(&two), [Some(own.interval), Some(900), None]);
        two.set_gun(0, slower);
        two.set_gun(2, own);
        assert_eq!(intervals(&two), [Some(1_200), Some(900), None]);
    }

    /// Q in one command and a click, or a second Q, in the next, both a datagram late: each is for the gun it was pressed
    /// on, as on time and a tick later (netcode-architect's review of the rifle). The click is the second gun's shot,
    /// once its wait is over, and two swaps are two.
    #[test]
    fn what_he_pressed_after_a_swap_is_for_the_new_gun_though_both_come_late() {
        let run = |second: usize, late: bool| {
            let mut room = armed_with(Some);
            let made = |n: u16| {
                let mut sent = command(n, 1 + u32::from(n), 0);
                sent.buttons = 0;
                sent.presses = [0; BUTTONS];
                sent.presses[sim::BUTTON_SWAP] = u8::from(n >= 5);
                sent.presses[second] += u8::from(n >= 6);
                wishing(sent, 0, 0, AimPoint::NONE)
            };
            let (mut shots, mut swaps, mut hand) = (Vec::new(), Vec::new(), 0);
            for n in 0..24u16 {
                match (late, n) {
                    (true, 5) => {}
                    (true, 6) => offer(&mut room, &[made(6), made(5)], None),
                    _ => offer(&mut room, &[made(n)], None),
                }
                let gun = step(&mut room).soldier.expect("his soldier").weapon.gun;
                if gun != hand {
                    swaps.push(n);
                }
                hand = gun;
                shots.extend(room.world().shots().iter().map(|shot| (n, shot.gun)));
            }
            assert_eq!(room.counters().refused(), 0);
            (swaps, shots)
        };
        // The second gun's wait is the test gun's, 0.2 s and the tick that sets it.
        assert_eq!(run(sim::BUTTON_FIRE, false), (vec![5], vec![(12, 1)]));
        assert_eq!(run(sim::BUTTON_FIRE, true), (vec![6], vec![(13, 1)]));
        assert_eq!(run(sim::BUTTON_SWAP, false), (vec![5, 6], vec![]));
        assert_eq!(run(sim::BUTTON_SWAP, true), (vec![6, 7], vec![]));
    }

    /// The sights through the real messages (4d; netcode-architect's count, A1 and A2): the aiming button is bit 6 of
    /// a command's buttons, which nothing on the way masks. While it is held every snapshot still leaves (a flag the
    /// wire's mask lacked would stop each one, counted as unwritten), his record's flags hold the wire's
    /// `SOLDIER_AIMING` on exactly those ticks and never the sprint beside it, though Shift is held throughout, and
    /// the room echoes the button to its owner. He slows to the aimed walk and sprints again after.
    #[test]
    fn an_aiming_soldier_s_snapshot_leaves_and_carries_the_flag() {
        use protocol::messages::{SOLDIER_AIMING, SOLDIER_SPRINTING};
        let mut room = joined(0);
        let aim = 1 << sim::BUTTON_AIM;
        let mut speeds = Vec::new();
        for at in 0..90u16 {
            let tick = 1 + u32::from(at);
            // Walking along +x with Shift held throughout; the aiming button held in commands 30 to 59.
            let held = (30..60).contains(&at);
            let mut sent = wishing(command(at, tick, 0), 127, 0, AimPoint::NONE);
            sent.buttons = 1 << sim::BUTTON_SPRINT | if held { aim } else { 0 };
            offer(&mut room, &[sent], None);
            let snapshot = step(&mut room);
            let soldier = snapshot.soldier.expect("his soldier");
            assert_eq!(soldier.flags, row(&room).flags, "tick {tick}");
            assert_eq!(soldier.flags & SOLDIER_AIMING != 0, held, "tick {tick}");
            assert_eq!(soldier.flags & SOLDIER_SPRINTING != 0, !held, "tick {tick}");
            let own = snapshot.own.expect("his own part");
            assert_eq!(own.buttons & aim != 0, held, "tick {tick}");
            speeds.push(f32::from_bits(soldier.velocity[0]));
        }
        let counters = room.counters();
        let counted = (
            counters.refused(),
            counters.snapshots_unwritten,
            counters.snapshots_sent,
        );
        assert_eq!(counted, (0, 0, 90));
        // A second of each: faster than a walk, then down toward the aimed walk and never under it, then up again.
        let rules = test_bundle().0;
        let (sprinted, aimed, again) = (speeds[29], speeds[59], speeds[89]);
        assert!(sprinted > rules.walk && again > rules.walk, "{speeds:?}");
        assert!(rules.ads <= aimed && aimed < rules.walk, "{speeds:?}");
    }

    /// His soldier exists from the room's start, before anyone joins, and stands (netcode-architect's W-3): ten ticks
    /// with no join leave his row as the start made it, the join's slot and team are that row's, and thirty inputs
    /// with the move (127, 0) and no aim reach the row's held move, leave its aim and his facing as they were, and
    /// move him as the movement's own step does (11.7 row 36's moving half): his row and the shared hash equal those
    /// of a world stepped directly with the same commands, one a tick, and he has walked along +x.
    #[test]
    fn his_soldier_stands_before_the_join_and_the_wire_s_move_reaches_his_row() {
        let mut room = room(0);
        let start = row(&room);
        assert_ne!(start.flags & OCCUPIED, 0);
        let mut bytes = Vec::new();
        for _ in 0..10 {
            assert!(!room.step(&mut bytes));
        }
        assert_eq!(row(&room), start);
        let Some(Control::JoinAccepted(accepted)) =
            answer(&mut room, &join(PROTOCOL_VERSION, HASH))
        else {
            panic!("the join is accepted");
        };
        let occupied = |soldier: &Soldier| soldier.flags & OCCUPIED != 0;
        let rows = room.world().soldiers().rows();
        assert_eq!(
            rows.iter().position(occupied),
            Some(usize::from(accepted.slot))
        );
        assert_eq!(rows.iter().filter(|soldier| occupied(soldier)).count(), 1);
        assert_eq!(
            (u16::from(accepted.slot), accepted.team),
            (PLAYER_SLOT, PLAYER_TEAM)
        );
        for at in 0..30u16 {
            let tick = 11 + u32::from(at);
            let sent = wishing(command(at, tick, 0), 127, 0, AimPoint::NONE);
            offer(&mut room, &[sent], None);
            step(&mut room);
            assert_eq!(room.handed, 1, "tick {tick}");
        }
        let now = row(&room);
        assert_eq!((now.held_move, now.aim_cm), ([127, 0], AimCm::NONE));
        assert_eq!(room.counters().commands_run, 30);
        assert_eq!(now.facing, start.facing);
        let (rules, map) = test_bundle();
        let statics = StaticWorld::build(&map).expect("the map builds");
        let seed = [7; sim::SEED_BYTES];
        let setup = MatchSetup {
            seed,
            start_tick: 0,
        };
        let mut direct = World::new(&setup, &rules, &spawn_points(&map));
        let mut counts = QueryCounts::default();
        for _ in 0..10 {
            direct.authority_step(&rules, &statics, &mut counts, &[]);
        }
        for at in 0..30u16 {
            let handed = PlayerCommand {
                buttons: at,
                presses: [0; BUTTONS],
                move_x: 127,
                move_y: 0,
                aim: AimCm::NONE,
            };
            direct.authority_step(&rules, &statics, &mut counts, &[handed]);
        }
        assert_eq!(now, direct.soldiers().rows()[usize::from(PLAYER_SLOT)]);
        assert_eq!(room.shared_hash(), direct.shared_hash());
        assert!(
            now.position.x > start.position.x + 5.0,
            "{:?}",
            now.position
        );
        assert_eq!(now.position.z, start.position.z);
    }

    /// The room's pin (netcode-architect's 7.2): commands for ticks 1 to 30 with the move (127, 0), then the
    /// datagrams for ticks 31 to 33 lost, so nothing is due at those ticks, and tick 34's datagram repeats them late.
    /// At the starved ticks the world is handed no command at all (no older command fed again) and his row keeps
    /// its held move; when the late ones run, `late` counts them and the newest's move is taken.
    #[test]
    fn a_starved_tick_hands_the_world_no_command_and_the_row_keeps_the_held_move() {
        let mut room = joined(0);
        let mut sent: Vec<Command> = Vec::new();
        for tick in 1..=34u32 {
            let move_x = if tick == 34 { -127 } else { 127 };
            let sequence = tick as u16;
            sent.insert(
                0,
                wishing(command(sequence, tick, 0), move_x, 0, AimPoint::NONE),
            );
            sent.truncate(REDUNDANCY_CAP);
            if !(31..=33).contains(&tick) {
                offer(&mut room, &sent, None);
            }
            let ran_before = room.counters().commands_run;
            step(&mut room);
            let ran = room.counters().commands_run - ran_before;
            let expected = match tick {
                31..=33 => 0,
                34 => 2,
                _ => 1,
            };
            assert_eq!(
                (room.handed, ran as usize),
                (expected, expected),
                "tick {tick}"
            );
            assert_eq!(row(&room).held_move, [127, 0], "tick {tick}");
        }
        // Tick 35 runs the two left, 33 and then 34: the newest's move is the row's.
        step(&mut room);
        assert_eq!(room.handed, 2);
        assert_eq!(row(&room).held_move, [-127, 0]);
        let counters = *room.counters();
        assert_eq!(
            (counters.late, counters.missing, counters.refused()),
            (4, 0, 0)
        );
        assert_eq!(counters.commands_run, 34);
    }

    /// A world built in code wholly past the aim's reach on x (engine-architect's 6.2): the room still starts, its
    /// static world holds no box for the aim, every real aim is refused and counted, and "no aim yet" runs.
    #[test]
    fn on_a_world_past_the_aim_s_reach_every_real_aim_is_refused_and_no_aim_yet_runs() {
        let map = bounded([400.0, 0.0, 0.0], [500.0, 10.0, 10.0], [450.0, 0.0, 5.0]);
        let mut room = joined_on(&map);
        assert_eq!(room.statics().bounds_cm(), None);
        assert_ne!(row(&room).flags & OCCUPIED, 0);
        step(&mut room);
        let aims = [
            AimPoint {
                x: 32_767,
                y: 0,
                z: 5,
            },
            AimPoint { x: 0, y: 0, z: 0 },
            AimPoint {
                x: -32_767,
                y: 65_535,
                z: 32_767,
            },
        ];
        for (at, aim) in aims.into_iter().enumerate() {
            let sent = wishing(command(at as u16, 2 + at as u32, 0), 0, 0, aim);
            offer(&mut room, &[sent], None);
            assert_eq!(step(&mut room).last_processed_command, None);
        }
        let none = wishing(command(3, 5, 0), 0, 0, AimPoint::NONE);
        offer(&mut room, &[none], None);
        assert_eq!(step(&mut room).last_processed_command, Some(3));
        let counters = *room.counters();
        assert_eq!((counters.refused_aim, counters.commands_run), (3, 1));
    }

    /// NC-6 at the room (the advisor agent's condition 20), the race: his aim on a dummy's body is taken while it
    /// stands, and his shot at it fells it (a dummy of 8 points, his SMG's one hit). One more command, made on the
    /// snapshot from before the fall and aimed at the same point, arrives after it: the room takes that aim as none
    /// and counts it on its own counter, refuses nothing, runs the command's move, and his row keeps the aim taken
    /// before.
    #[test]
    fn an_aim_on_a_body_that_fell_before_it_arrived_runs_as_no_aim_and_is_counted() {
        let spawn = |id: &str, at, facing_deg| Spawn {
            id: id.to_owned(),
            at,
            facing_deg,
        };
        let map = MapDocument {
            id: "yard".to_owned(),
            bounds: Bounds {
                min: [-50.0, 0.0, -50.0],
                max: [50.0, 20.0, 50.0],
            },
            spawns: vec![
                spawn("a", [0.0, 0.0, 0.0], 90.0),
                spawn("target_one", [5.0, 0.0, 0.0], 270.0),
            ],
            shapes: Vec::new(),
            regions: Vec::new(),
        };
        let table = include_bytes!("../../../content/weapons/smg.json");
        let Ok(content::Document::Weapon(table)) = content::load_file("weapons/smg.json", table)
        else {
            panic!("his SMG's table loads");
        };
        let (rules, _) = test_bundle();
        let rules = Rules {
            gun: Some(sim::weapon::Gun::take(&table).expect("his SMG plays")),
            targets: soldiers::target_spawns(&map),
            dummy_health: 800,
            ..rules
        };
        let statics = StaticWorld::build(&map).expect("the yard builds");
        let setup = MatchSetup {
            seed: [7; sim::SEED_BYTES],
            start_tick: 0,
        };
        let mut room = with_player(Room::new(&setup, HASH, rules, statics, &spawn_points(&map)));
        step(&mut room);
        // The test table's dummy: a 0.35 m round, so its near side is at x 4.65; 1 m up.
        let body = AimPoint {
            x: 465,
            y: 100,
            z: 0,
        };
        let mut presses = [0; BUTTONS];
        presses[sim::BUTTON_FIRE] = 1;
        let fire = Command {
            presses,
            buttons: 0,
            ..wishing(command(0, 2, 0), 0, 0, body.clone())
        };
        offer(&mut room, std::slice::from_ref(&fire), None);
        assert_eq!(room.counters().aims_dropped, 0);
        // The tick of the hit: its snapshot carries the shot stopped by the dummy, the dummy's slot and generation and
        // the damage, and the dummy itself, felled.
        let hit = step(&mut room);
        assert_eq!(room.counters().snapshots_unwritten, 0);
        let dummy = room.world().soldiers().rows()[1];
        assert_eq!(dummy.flags & soldiers::ALIVE, 0, "one hit fells it");
        assert_eq!(hit.shot_count, 1);
        let shot = hit.shots[0];
        assert_eq!(shot.stop, protocol::messages::SHOT_STOP_SOLDIER);
        assert_eq!((shot.hit_slot, shot.hit_generation), (1, dummy.generation));
        assert!(shot.damage >= 800, "{}", shot.damage);
        assert_eq!(hit.other_count, 1);
        let other = hit.others[0];
        assert_eq!(
            (other.slot, other.generation, other.health),
            (1, dummy.generation, 0)
        );
        assert_eq!(other.flags & protocol::messages::SOLDIER_ALIVE, 0);
        let late = Command {
            presses,
            buttons: 0,
            ..wishing(command(1, 3, 0), 127, 0, body)
        };
        offer(&mut room, std::slice::from_ref(&late), None);
        assert_eq!(room.counters().aims_dropped, 1);
        // Online the endpoint sends every unconfirmed command again with the next (the review's SA-1, NC-2 and RR-2):
        // the late one again, and the fire command after the fall, are copies the queue drops. They blank nothing, so
        // the count stays at the one command that runs without its aim; the copies are counted as copies.
        offer(&mut room, &[late.clone(), fire.clone()], None);
        offer(&mut room, &[late, fire], None);
        let copies = *room.counters();
        assert_eq!(
            (copies.aims_dropped, copies.duplicates, copies.stale),
            (1, 2, 2)
        );
        assert_eq!(step(&mut room).last_processed_command, Some(1));
        assert_eq!(row(&room).held_move, [127, 0]);
        assert_eq!(
            row(&room).aim_cm,
            AimCm {
                x: 465,
                y: 100,
                z: 0
            }
        );
        assert_eq!(room.counters().refused(), 0);
    }

    /// Another soldier's sprint lock is his own to know (the advisor agent's condition 21): his record leaves it out,
    /// so a sprinting soldier's snapshot is written, with every other flag of his as the row holds it.
    #[test]
    fn another_soldier_s_record_leaves_his_sprint_lock_out_and_is_written() {
        let all = soldiers::ALL_FLAGS;
        let row = Soldier {
            flags: all,
            position: sim::vec::V3::new(1.5, 0.25, -3.0),
            facing: [0.6, 0.8],
            health: 4_000,
            ..Soldier::EMPTY
        };
        let other = other_soldier(9, &row);
        assert_eq!(other.flags, all & !soldiers::SPRINT_LOCKED);
        assert_eq!((other.slot, other.health), (9, 4_000));
        let mut message = step(&mut with_player(room(40)));
        (message.others[0], message.other_count) = (other, 1);
        let mut bytes = Vec::new();
        assert_eq!(encode_snapshot(&message, &mut bytes), Ok(()));
        assert_eq!(
            decode_snapshot(&bytes).map(|taken| taken.others[0]),
            Ok(other)
        );
    }
}
