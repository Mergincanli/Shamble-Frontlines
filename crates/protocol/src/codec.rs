//! The first wire form of the five messages (ADR 0001 parts 5 and 6): whole bytes, little-endian, a kind byte first.
//! Every decoder returns an error for bytes it does not take and never panics on any bytes: it reads through
//! `wire::Reader`, checks a count or a length against its cap and against the bytes left before anything is
//! allocated, and does arithmetic on a decoded value only with checked or wrapping operations. A message is taken
//! whole or not at all, and a message that decodes encodes back to the same bytes: nothing has two wire forms.
//!
//! | Message | Bytes after the kind |
//! |---|---|
//! | `Join` 0x01 | protocol version `u16` (first, so no later token format can hide it), token length `u16`, the token, content hash 32 |
//! | `JoinAccepted` 0x02 | slot, team, squad `u8`; mode id length `u8`, the id (UTF-8); mode hash 32; content hash 32; server tick `u32`; tick rate, snapshot rate `u8` |
//! | `JoinRejected` 0x03 | reason `u8` (1 protocol version, 2 content hash, 3 room full) |
//! | `Input` 0x10 | ack count `u8`, per ack: group `u8`, tick `u32`; command count `u8`; the newest command: tick `u32`, sequence `u16`, its fields; each older one: how many ticks earlier `u8` (1 to 255), its fields |
//! | `Snapshot` 0x11 | server tick `u32`; flags `u8`; group `u8`; then, each only with its flag: bit 0 the baseline, as ticks back `u16` (1 or more); bit 1 the newest command received `u16`; bit 2 the last command processed `u16`; bit 3 the own part: buttons `u16`, 16 press counters; bit 4 the own soldier, 74 bytes; bit 5 the tick's shots: their count `u8` (1 to 48), then 36 bytes each; bit 6 the other soldiers: their count `u8` (1 to 47), then 28 bytes each |
//!
//! A command's fields are 32 bytes: move x, y `i8`; buttons `u16`; 16 press counters; aim x `i16`, y `u16`, z `i16`;
//! view tick `u32`, fraction `u16`. An older command's sequence is one below the command before it, so it is not
//! sent. Commands are sent whole: the delta coding and the narrower widths the network draft plans come before
//! online play (an `Input` at the cap is 292 bytes here, above the draft's 200 per datagram).
//!
//! The own soldier is his row as the simulation holds it, 74 bytes: generation `u16`; flags, team `u8`; position
//! x, y, z and velocity x, y, z, each the bits of an `f32` as a `u32`; stamina `u64`; facing x, z as two `u32`; the
//! held move x, y `i8`; the held aim x `i16`, y `u16`, z `i16`; the pull x, z as two `u32`; his weapon, 12 bytes:
//! gun, flags `u8`; cooldown, raise, ammo, reload, stowed `u16`; then his health `u16`. A float whose bits are not a finite
//! number, a flag bit that means nothing (the soldier's or his weapon's), or a soldier that holds no slot refuses
//! the whole snapshot.
//!
//! A shot is 36 bytes: slot, generation `u16`; gun, stop `u8`; start x, y, z and end x, y, z, each the bits of an
//! `f32` as a `u32`; the hit's slot and generation and the damage `u16`. A stop kind past `SHOT_STOP_MOST`, a float
//! that is no finite number, a hit that is not the stop's (a soldier's stop names a slot below 48; any other names
//! `NO_HIT` twice and no damage), or the shots' flag with no shot after it refuses the whole snapshot; the encoder
//! refuses the same, and a count past `MAX_SHOTS`.
//!
//! Another soldier is 28 bytes: slot, generation `u16`; flags, team `u8`; position x, y, z and facing x, z, each the
//! bits of an `f32` as a `u32`; health `u16`. Their slots rise and lie below 48. A flag bit that means nothing, the
//! occupied bit clear or the sprint lock set (his own to know), a slot not above the one before it or past the last,
//! a float that is no finite number, or the others' flag with none after it refuses the whole snapshot; the encoder
//! refuses the same, and a count past `MAX_OTHERS`. That no record is the receiver's own is the receiver's to check:
//! a snapshot does not name him.

use crate::messages::{
    AimPoint, BUTTONS, Command, Input, Join, JoinAccepted, JoinRejected, MAX_ACKS,
    MAX_MODE_ID_BYTES, MAX_OTHERS, MAX_SHOTS, MAX_SOLDIERS, MAX_TOKEN_BYTES, NO_HIT, OtherSoldier,
    OwnSoldier, OwnState, OwnWeapon, REDUNDANCY_CAP, RejectReason, SHOT_STOP_MOST, SOLDIER_FLAGS,
    SOLDIER_OCCUPIED, SOLDIER_SPRINT_LOCKED, ShotEvent, Snapshot, SnapshotAck, ViewTime,
    WEAPON_FLAGS, shot_stop_is_soldier,
};
use crate::wire::{Reader, put_i8, put_i16, put_u8, put_u16, put_u32, put_u64};

pub const KIND_JOIN: u8 = 0x01;
pub const KIND_JOIN_ACCEPTED: u8 = 0x02;
pub const KIND_JOIN_REJECTED: u8 = 0x03;
pub const KIND_INPUT: u8 = 0x10;
pub const KIND_SNAPSHOT: u8 = 0x11;

/// The snapshot's flag bits: which of its optional parts follow.
pub const FLAG_BASELINE: u8 = 1;
pub const FLAG_RECEIVED: u8 = 2;
pub const FLAG_PROCESSED: u8 = 4;
pub const FLAG_OWN: u8 = 8;
pub const FLAG_SOLDIER: u8 = 16;
pub const FLAG_SHOTS: u8 = 32;
pub const FLAG_OTHERS: u8 = 64;

/// The own weapon's bytes: twelve of his row, before his health.
pub const OWN_WEAPON_BYTES: usize = 1 + 1 + 2 + 2 + 2 + 2 + 2;

/// The own soldier's bytes: his row as the simulation holds it.
pub const OWN_SOLDIER_BYTES: usize = 2 + 1 + 1 + 12 + 12 + 8 + 8 + 2 + 6 + 8 + OWN_WEAPON_BYTES + 2;

/// One shot's bytes.
pub const SHOT_BYTES: usize = 2 + 2 + 1 + 1 + 12 + 12 + 2 + 2 + 2;

/// Another soldier's bytes.
pub const OTHER_BYTES: usize = 2 + 2 + 1 + 1 + 12 + 8 + 2;

/// The longest encodings, for whoever sizes a buffer: a `Join` with the longest token, an `Input` at both caps, a
/// `Snapshot` with every part, every shot and every other soldier.
pub const MAX_JOIN_BYTES: usize = 1 + 2 + MAX_TOKEN_BYTES + 2 + 32;
pub const MAX_INPUT_BYTES: usize = 1 + 1 + MAX_ACKS * 5 + 1 + 6 + 32 + (REDUNDANCY_CAP - 1) * 33;
pub const MAX_SNAPSHOT_BYTES: usize = 1
    + 4
    + 1
    + 1
    + 2
    + 2
    + 2
    + 2
    + BUTTONS
    + OWN_SOLDIER_BYTES
    + 1
    + MAX_SHOTS * SHOT_BYTES
    + 1
    + MAX_OTHERS * OTHER_BYTES;
/// The longest message of any kind (since the shot, a snapshot with every shot): what a link's slot or a buffer that
/// carries every kind must take, as local play's loopback does.
pub const MAX_MESSAGE_BYTES: usize =
    longer(longer(MAX_JOIN_BYTES, MAX_INPUT_BYTES), MAX_SNAPSHOT_BYTES);

/// The longer of two lengths, in a constant.
const fn longer(a: usize, b: usize) -> usize {
    if a > b { a } else { b }
}

// Each count and length has a fixed width on the wire.
const _: () = assert!(MAX_ACKS <= 255 && REDUNDANCY_CAP >= 1 && REDUNDANCY_CAP <= 255);
const _: () = assert!(MAX_SHOTS <= 255 && MAX_OTHERS <= 255);
// A slot below `MAX_SOLDIERS` is never `NO_HIT`, so "no hit" has one form.
const _: () = assert!(MAX_SOLDIERS <= NO_HIT as usize);
const _: () = assert!(MAX_TOKEN_BYTES <= 65_535 && MAX_MODE_ID_BYTES <= 255);

/// Why bytes were not taken as a message.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DecodeError {
    /// The bytes end before the message does.
    Truncated,
    /// Bytes are left after the message's end.
    Trailing,
    /// A kind byte this decoder does not take.
    Kind(u8),
    /// A flag bit that means nothing.
    Flags(u8),
    /// A reject reason that does not exist.
    Reason(u8),
    /// More acks or commands than the cap allows.
    TooMany,
    /// A longer token or mode id than the cap allows.
    TooLong,
    /// A mode id that is not UTF-8.
    Utf8,
    /// A distance of 0 ticks, or a tick that would lie before tick 0.
    Gap,
    /// A float of the own soldier, of a shot or of another soldier whose bits are no finite number: a room must not
    /// put one into a client.
    NotFinite,
    /// A shot's stop kind past the last one there is.
    Stop(u8),
    /// A shot's hit that is not its stop's: a soldier's stop that names no slot of the match, or another stop that
    /// names a hit or a damage.
    Hit,
    /// Another soldier's slot past the match's last, or not above the slot of the record before it.
    Slot(u16),
}

/// Why a message has no wire form.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum EncodeError {
    /// More acks or commands than the cap allows.
    TooMany,
    /// A longer token or mode id than the cap allows.
    TooLong,
    /// An older command that is not 1 to 255 ticks before the command ahead of it.
    TickGap,
    /// An older command whose sequence is not one below the command ahead of it.
    Sequence,
    /// A baseline that is not 1 to 65,535 ticks before the snapshot's own tick.
    Baseline,
    /// An own soldier no decoder takes: a float that is not finite, a flag bit that means nothing (his or his
    /// weapon's), or no slot held.
    Soldier,
    /// A shot no decoder takes (a stop kind past the last one, a float that is not finite, a hit that is not its
    /// stop's), or more shots than `MAX_SHOTS`.
    Shot,
    /// Another soldier no decoder takes (a flag bit that means nothing, the occupied bit clear or the sprint lock set,
    /// a slot past the last or not above the one before, a float that is not finite), or more than `MAX_OTHERS`.
    Others,
}

/// The three messages of the control channel.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Control {
    Join(Join),
    JoinAccepted(JoinAccepted),
    JoinRejected(JoinRejected),
}

/// `value` as the wire's narrower type when it is within `max`, for an encoder.
fn fits<T: TryFrom<usize>>(value: usize, max: usize, error: EncodeError) -> Result<T, EncodeError> {
    T::try_from(value)
        .ok()
        .filter(|_| value <= max)
        .ok_or(error)
}

/// A decoded count or length when it is within `max`.
fn within(value: impl Into<usize>, max: usize, error: DecodeError) -> Result<usize, DecodeError> {
    Some(value.into())
        .filter(|value| *value <= max)
        .ok_or(error)
}

/// The kind byte, when it is the one this decoder takes.
fn kind(reader: &mut Reader<'_>, taken: u8) -> Result<(), DecodeError> {
    match reader.u8()? {
        kind if kind == taken => Ok(()),
        other => Err(DecodeError::Kind(other)),
    }
}

/// Writes a control message into `out`, replacing what it held; `TooLong` for a token or a mode id above its cap,
/// and `out` is then empty.
pub fn encode_control(control: &Control, out: &mut Vec<u8>) -> Result<(), EncodeError> {
    out.clear();
    match control {
        Control::Join(join) => {
            let len = fits::<u16>(join.token.len(), MAX_TOKEN_BYTES, EncodeError::TooLong)?;
            put_u8(out, KIND_JOIN);
            put_u16(out, join.protocol_version);
            put_u16(out, len);
            out.extend_from_slice(&join.token);
            out.extend_from_slice(&join.content_hash);
        }
        Control::JoinAccepted(accepted) => {
            let len = accepted.mode_id.len();
            let len = fits::<u8>(len, MAX_MODE_ID_BYTES, EncodeError::TooLong)?;
            out.extend_from_slice(&[KIND_JOIN_ACCEPTED, accepted.slot, accepted.team]);
            out.extend_from_slice(&[accepted.squad, len]);
            out.extend_from_slice(accepted.mode_id.as_bytes());
            out.extend_from_slice(&accepted.mode_hash);
            out.extend_from_slice(&accepted.content_hash);
            put_u32(out, accepted.server_tick);
            out.extend_from_slice(&[accepted.tick_rate_hz, accepted.snapshot_rate_hz]);
        }
        Control::JoinRejected(rejected) => {
            let reason = match rejected.reason {
                RejectReason::ProtocolVersion => 1,
                RejectReason::ContentHash => 2,
                RejectReason::RoomFull => 3,
            };
            out.extend_from_slice(&[KIND_JOIN_REJECTED, reason]);
        }
    }
    Ok(())
}

/// Reads a control message; an error for any bytes that are not exactly one within its caps. A message that is
/// refused allocates nothing: the token and the mode id are copied only once the whole message has been read.
pub fn decode_control(bytes: &[u8]) -> Result<Control, DecodeError> {
    let mut reader = Reader::new(bytes);
    match reader.u8()? {
        KIND_JOIN => {
            let protocol_version = reader.u16()?;
            let len = within(reader.u16()?, MAX_TOKEN_BYTES, DecodeError::TooLong)?;
            let token = reader.bytes(len)?;
            let content_hash = reader.array()?;
            reader.finish()?;
            Ok(Control::Join(Join {
                token: token.to_vec(),
                protocol_version,
                content_hash,
            }))
        }
        KIND_JOIN_ACCEPTED => {
            let (slot, team, squad) = (reader.u8()?, reader.u8()?, reader.u8()?);
            let len = within(reader.u8()?, MAX_MODE_ID_BYTES, DecodeError::TooLong)?;
            let mode_id =
                core::str::from_utf8(reader.bytes(len)?).map_err(|_| DecodeError::Utf8)?;
            let (mode_hash, content_hash) = (reader.array()?, reader.array()?);
            let server_tick = reader.u32()?;
            let (tick_rate_hz, snapshot_rate_hz) = (reader.u8()?, reader.u8()?);
            reader.finish()?;
            Ok(Control::JoinAccepted(JoinAccepted {
                slot,
                team,
                squad,
                mode_id: mode_id.to_owned(),
                mode_hash,
                content_hash,
                server_tick,
                tick_rate_hz,
                snapshot_rate_hz,
            }))
        }
        KIND_JOIN_REJECTED => {
            let reason = match reader.u8()? {
                1 => RejectReason::ProtocolVersion,
                2 => RejectReason::ContentHash,
                3 => RejectReason::RoomFull,
                other => return Err(DecodeError::Reason(other)),
            };
            reader.finish()?;
            Ok(Control::JoinRejected(JoinRejected { reason }))
        }
        other => Err(DecodeError::Kind(other)),
    }
}

fn put_fields(out: &mut Vec<u8>, command: &Command) {
    put_i8(out, command.move_x);
    put_i8(out, command.move_y);
    put_u16(out, command.buttons);
    out.extend_from_slice(&command.presses);
    put_i16(out, command.aim.x);
    put_u16(out, command.aim.y);
    put_i16(out, command.aim.z);
    put_u32(out, command.view_time.tick);
    put_u16(out, command.view_time.fraction);
}

fn read_fields(reader: &mut Reader<'_>, tick: u32, sequence: u16) -> Result<Command, DecodeError> {
    let (move_x, move_y) = (reader.i8()?, reader.i8()?);
    let (buttons, presses) = (reader.u16()?, reader.array()?);
    let (x, y, z) = (reader.i16()?, reader.u16()?, reader.i16()?);
    let view_time = ViewTime {
        tick: reader.u32()?,
        fraction: reader.u16()?,
    };
    let aim = AimPoint { x, y, z };
    Ok(Command {
        tick,
        sequence,
        move_x,
        move_y,
        buttons,
        presses,
        aim,
        view_time,
    })
}

/// Writes an `Input` into `out`, replacing what it held. An error, and `out` empty, for more acks or commands than
/// their caps, or commands that are not the newest first with consecutive sequences, each 1 to 255 ticks before
/// the one ahead of it.
pub fn encode_input(input: &Input, out: &mut Vec<u8>) -> Result<(), EncodeError> {
    out.clear();
    let written = write_input(input, out);
    if written.is_err() {
        out.clear();
    }
    written
}

fn write_input(input: &Input, out: &mut Vec<u8>) -> Result<(), EncodeError> {
    put_u8(out, KIND_INPUT);
    put_u8(out, fits(input.acks.len(), MAX_ACKS, EncodeError::TooMany)?);
    for ack in &input.acks {
        put_u8(out, ack.group);
        put_u32(out, ack.tick);
    }
    let commands = input.commands.len();
    put_u8(out, fits(commands, REDUNDANCY_CAP, EncodeError::TooMany)?);
    let mut ahead: Option<&Command> = None;
    for command in &input.commands {
        if let Some(ahead) = ahead {
            if command.sequence != ahead.sequence.wrapping_sub(1) {
                return Err(EncodeError::Sequence);
            }
            let gap = ahead.tick.checked_sub(command.tick);
            let gap = gap.and_then(|gap| u8::try_from(gap).ok());
            put_u8(
                out,
                gap.filter(|gap| *gap != 0).ok_or(EncodeError::TickGap)?,
            );
        } else {
            put_u32(out, command.tick);
            put_u16(out, command.sequence);
        }
        put_fields(out, command);
        ahead = Some(command);
    }
    Ok(())
}

/// Reads an `Input` into `into`, replacing what it held; an error, and `into` empty, for any bytes that are not
/// exactly one `Input` within its caps. `into`'s two lists are sized once, to their caps and never to a count a
/// peer sent, so a reused `into` takes memory on its first calls and never again.
pub fn decode_input(bytes: &[u8], into: &mut Input) -> Result<(), DecodeError> {
    into.acks.clear();
    into.commands.clear();
    let read = read_input(bytes, into);
    if read.is_err() {
        into.acks.clear();
        into.commands.clear();
    }
    read
}

fn read_input(bytes: &[u8], into: &mut Input) -> Result<(), DecodeError> {
    let mut reader = Reader::new(bytes);
    kind(&mut reader, KIND_INPUT)?;
    let acks = within(reader.u8()?, MAX_ACKS, DecodeError::TooMany)?;
    into.acks.reserve_exact(MAX_ACKS);
    for _ in 0..acks {
        let (group, tick) = (reader.u8()?, reader.u32()?);
        into.acks.push(SnapshotAck { group, tick });
    }
    let commands = within(reader.u8()?, REDUNDANCY_CAP, DecodeError::TooMany)?;
    into.commands.reserve_exact(REDUNDANCY_CAP);
    let mut ahead: Option<(u32, u16)> = None;
    for _ in 0..commands {
        let (tick, sequence) = match ahead {
            None => (reader.u32()?, reader.u16()?),
            Some((tick, sequence)) => {
                let gap = Some(reader.u8()?).filter(|gap| *gap != 0);
                let tick = gap.and_then(|gap| tick.checked_sub(u32::from(gap)));
                (tick.ok_or(DecodeError::Gap)?, sequence.wrapping_sub(1))
            }
        };
        let command = read_fields(&mut reader, tick, sequence)?;
        into.commands.push(command);
        ahead = Some((tick, sequence));
    }
    reader.finish()
}

/// Whether a float's bits are a finite number: its exponent is not all ones.
const fn finite_bits(bits: u32) -> bool {
    bits & 0x7F80_0000 != 0x7F80_0000
}

/// Why a soldier's record is no record.
#[derive(Clone, Copy)]
enum SoldierFault {
    /// A flag bit that means nothing, or the occupied bit clear.
    Flags,
    /// A flag bit of his weapon that means nothing.
    WeaponFlags,
    /// A float whose bits are no finite number.
    NotFinite,
}

/// Why a soldier's record is taken by no decoder, if it is not. The encoder and the decoder ask this same question,
/// so nothing is written that is not read. The soldier's own flags are judged first, then his weapon's, then his
/// floats.
fn soldier_fault(soldier: &OwnSoldier) -> Option<SoldierFault> {
    if soldier.flags & !SOLDIER_FLAGS != 0 || soldier.flags & SOLDIER_OCCUPIED == 0 {
        return Some(SoldierFault::Flags);
    }
    if soldier.weapon.flags & !WEAPON_FLAGS != 0 {
        return Some(SoldierFault::WeaponFlags);
    }
    let mut floats = (soldier.position.iter().chain(&soldier.velocity))
        .chain(&soldier.facing)
        .chain(&soldier.pull);
    if floats.all(|bits| finite_bits(*bits)) {
        None
    } else {
        Some(SoldierFault::NotFinite)
    }
}

/// Why a shot is taken by no decoder, if it is not: its stop kind first, then its floats, then its hit. The encoder
/// and the decoder ask this same question.
fn shot_fault(shot: &ShotEvent) -> Option<DecodeError> {
    if shot.stop > SHOT_STOP_MOST {
        return Some(DecodeError::Stop(shot.stop));
    }
    let finite = shot
        .start
        .iter()
        .chain(&shot.end)
        .all(|bits| finite_bits(*bits));
    if !finite {
        return Some(DecodeError::NotFinite);
    }
    let hit = if shot_stop_is_soldier(shot.stop) {
        usize::from(shot.hit_slot) < MAX_SOLDIERS
    } else {
        (shot.hit_slot, shot.hit_generation, shot.damage) == (NO_HIT, NO_HIT, 0)
    };
    (!hit).then_some(DecodeError::Hit)
}

/// Why another soldier's record is taken by no decoder, if it is not, after a record of slot `after` (none for the
/// first): its flags first, then its slot, then its floats. The encoder and the decoder ask this same question.
fn other_fault(other: &OtherSoldier, after: Option<u16>) -> Option<DecodeError> {
    let flags = other.flags;
    if flags & !SOLDIER_FLAGS != 0
        || flags & SOLDIER_OCCUPIED == 0
        || flags & SOLDIER_SPRINT_LOCKED != 0
    {
        return Some(DecodeError::Flags(flags));
    }
    if usize::from(other.slot) >= MAX_SOLDIERS || after.is_some_and(|before| other.slot <= before) {
        return Some(DecodeError::Slot(other.slot));
    }
    let finite = other
        .position
        .iter()
        .chain(&other.facing)
        .all(|bits| finite_bits(*bits));
    (!finite).then_some(DecodeError::NotFinite)
}

/// The snapshot's listed shots: the first `shot_count`, when that many fit the list.
fn listed(snapshot: &Snapshot) -> Option<&[ShotEvent]> {
    snapshot.shots.get(..usize::from(snapshot.shot_count))
}

/// The snapshot's listed other soldiers: the first `other_count`, when that many fit the list.
fn listed_others(snapshot: &Snapshot) -> Option<&[OtherSoldier]> {
    snapshot.others.get(..usize::from(snapshot.other_count))
}

/// Whether every one of `others` is a record a decoder takes, each after the one before it.
fn others_taken(others: &[OtherSoldier]) -> bool {
    let mut after = None;
    others.iter().all(|other| {
        let taken = other_fault(other, after).is_none();
        after = Some(other.slot);
        taken
    })
}

/// Writes a `Snapshot` into `out`, replacing what it held; with `out` empty, `Baseline` for a baseline that is not
/// 1 to 65,535 ticks before the snapshot's own tick, `Soldier` for an own soldier no decoder takes, `Shot` for a
/// shot no decoder takes or more shots than the list holds, and `Others` for another soldier no decoder takes or more
/// than the list holds.
pub fn encode_snapshot(snapshot: &Snapshot, out: &mut Vec<u8>) -> Result<(), EncodeError> {
    out.clear();
    if snapshot.soldier.as_ref().and_then(soldier_fault).is_some() {
        return Err(EncodeError::Soldier);
    }
    let shots = listed(snapshot).ok_or(EncodeError::Shot)?;
    if shots.iter().any(|shot| shot_fault(shot).is_some()) {
        return Err(EncodeError::Shot);
    }
    let others = listed_others(snapshot)
        .filter(|others| others_taken(others))
        .ok_or(EncodeError::Others)?;
    let back = match snapshot.baseline_tick {
        None => None,
        Some(baseline) => {
            let back = snapshot.server_tick.checked_sub(baseline);
            let back = back.and_then(|back| u16::try_from(back).ok());
            Some(
                back.filter(|back| *back != 0)
                    .ok_or(EncodeError::Baseline)?,
            )
        }
    };
    let words = [
        (back, FLAG_BASELINE),
        (snapshot.newest_command_received, FLAG_RECEIVED),
        (snapshot.last_processed_command, FLAG_PROCESSED),
    ];
    let mut flags = if snapshot.own.is_some() { FLAG_OWN } else { 0 };
    if snapshot.soldier.is_some() {
        flags |= FLAG_SOLDIER;
    }
    if !shots.is_empty() {
        flags |= FLAG_SHOTS;
    }
    if !others.is_empty() {
        flags |= FLAG_OTHERS;
    }
    for (_, flag) in words.iter().filter(|(word, _)| word.is_some()) {
        flags |= flag;
    }
    put_u8(out, KIND_SNAPSHOT);
    put_u32(out, snapshot.server_tick);
    out.extend_from_slice(&[flags, snapshot.group]);
    for (word, _) in words {
        if let Some(word) = word {
            put_u16(out, word);
        }
    }
    if let Some(own) = &snapshot.own {
        put_u16(out, own.buttons);
        out.extend_from_slice(&own.presses);
    }
    if let Some(soldier) = &snapshot.soldier {
        put_u16(out, soldier.generation);
        out.extend_from_slice(&[soldier.flags, soldier.team]);
        for bits in soldier.position.iter().chain(&soldier.velocity) {
            put_u32(out, *bits);
        }
        put_u64(out, soldier.stamina);
        for bits in soldier.facing {
            put_u32(out, bits);
        }
        for part in soldier.held_move {
            put_i8(out, part);
        }
        put_i16(out, soldier.aim.x);
        put_u16(out, soldier.aim.y);
        put_i16(out, soldier.aim.z);
        for bits in soldier.pull {
            put_u32(out, bits);
        }
        let weapon = soldier.weapon;
        out.extend_from_slice(&[weapon.gun, weapon.flags]);
        let words = [weapon.cooldown, weapon.raise, weapon.ammo, weapon.reload];
        for word in words.into_iter().chain([weapon.stowed]) {
            put_u16(out, word);
        }
        put_u16(out, soldier.health);
    }
    if !shots.is_empty() {
        put_u8(out, snapshot.shot_count);
        for shot in shots {
            put_u16(out, shot.slot);
            put_u16(out, shot.generation);
            out.extend_from_slice(&[shot.gun, shot.stop]);
            for bits in shot.start.iter().chain(&shot.end) {
                put_u32(out, *bits);
            }
            for word in [shot.hit_slot, shot.hit_generation, shot.damage] {
                put_u16(out, word);
            }
        }
    }
    if !others.is_empty() {
        put_u8(out, snapshot.other_count);
        for other in others {
            put_u16(out, other.slot);
            put_u16(out, other.generation);
            out.extend_from_slice(&[other.flags, other.team]);
            for bits in other.position.iter().chain(&other.facing) {
                put_u32(out, *bits);
            }
            put_u16(out, other.health);
        }
    }
    Ok(())
}

/// Reads the shots' count and the shots into `shots`, the list's rows past them left as `ShotEvent::NONE`; the count
/// is 1 to `MAX_SHOTS` (the flag stands for at least one), and each shot one a decoder takes (`shot_fault`).
fn decode_shots(
    reader: &mut Reader,
    flags: u8,
    shots: &mut [ShotEvent; MAX_SHOTS],
) -> Result<u8, DecodeError> {
    let count = reader.u8()?;
    if count == 0 {
        return Err(DecodeError::Flags(flags));
    }
    let take = within(count, MAX_SHOTS, DecodeError::TooMany)?;
    for place in shots.iter_mut().take(take) {
        let shot = ShotEvent {
            slot: reader.u16()?,
            generation: reader.u16()?,
            gun: reader.u8()?,
            stop: reader.u8()?,
            start: [reader.u32()?, reader.u32()?, reader.u32()?],
            end: [reader.u32()?, reader.u32()?, reader.u32()?],
            hit_slot: reader.u16()?,
            hit_generation: reader.u16()?,
            damage: reader.u16()?,
        };
        if let Some(fault) = shot_fault(&shot) {
            return Err(fault);
        }
        *place = shot;
    }
    Ok(count)
}

/// Reads the others' count and the other soldiers into `others`, the list's rows past them left as
/// `OtherSoldier::NONE`; the count is 1 to `MAX_OTHERS` (the flag stands for at least one), and each record one a
/// decoder takes after the one before it (`other_fault`).
fn decode_others(
    reader: &mut Reader,
    flags: u8,
    others: &mut [OtherSoldier; MAX_OTHERS],
) -> Result<u8, DecodeError> {
    let count = reader.u8()?;
    if count == 0 {
        return Err(DecodeError::Flags(flags));
    }
    let take = within(count, MAX_OTHERS, DecodeError::TooMany)?;
    let mut after = None;
    for place in others.iter_mut().take(take) {
        let other = OtherSoldier {
            slot: reader.u16()?,
            generation: reader.u16()?,
            flags: reader.u8()?,
            team: reader.u8()?,
            position: [reader.u32()?, reader.u32()?, reader.u32()?],
            facing: [reader.u32()?, reader.u32()?],
            health: reader.u16()?,
        };
        if let Some(fault) = other_fault(&other, after) {
            return Err(fault);
        }
        after = Some(other.slot);
        *place = other;
    }
    Ok(count)
}

/// Reads an own soldier's 74 bytes; `Flags` (with the flag byte that held the bit, his or his weapon's) and
/// `NotFinite` for a record that is none.
fn decode_soldier(reader: &mut Reader) -> Result<OwnSoldier, DecodeError> {
    let (generation, flags, team) = (reader.u16()?, reader.u8()?, reader.u8()?);
    let position = [reader.u32()?, reader.u32()?, reader.u32()?];
    let velocity = [reader.u32()?, reader.u32()?, reader.u32()?];
    let stamina = reader.u64()?;
    let facing = [reader.u32()?, reader.u32()?];
    let held_move = [reader.i8()?, reader.i8()?];
    let aim = AimPoint {
        x: reader.i16()?,
        y: reader.u16()?,
        z: reader.i16()?,
    };
    let pull = [reader.u32()?, reader.u32()?];
    let weapon = OwnWeapon {
        gun: reader.u8()?,
        flags: reader.u8()?,
        cooldown: reader.u16()?,
        raise: reader.u16()?,
        ammo: reader.u16()?,
        reload: reader.u16()?,
        stowed: reader.u16()?,
    };
    let health = reader.u16()?;
    let soldier = OwnSoldier {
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
    };
    match soldier_fault(&soldier) {
        None => Ok(soldier),
        Some(SoldierFault::Flags) => Err(DecodeError::Flags(flags)),
        Some(SoldierFault::WeaponFlags) => Err(DecodeError::Flags(weapon.flags)),
        Some(SoldierFault::NotFinite) => Err(DecodeError::NotFinite),
    }
}

/// Reads a `Snapshot`; an error for any bytes that are not exactly one. It allocates nothing.
pub fn decode_snapshot(bytes: &[u8]) -> Result<Snapshot, DecodeError> {
    let mut reader = Reader::new(bytes);
    kind(&mut reader, KIND_SNAPSHOT)?;
    let server_tick = reader.u32()?;
    let flags = reader.u8()?;
    let known = FLAG_BASELINE
        | FLAG_RECEIVED
        | FLAG_PROCESSED
        | FLAG_OWN
        | FLAG_SOLDIER
        | FLAG_SHOTS
        | FLAG_OTHERS;
    if flags & !known != 0 {
        return Err(DecodeError::Flags(flags));
    }
    let group = reader.u8()?;
    let mut word = |flag: u8| -> Result<Option<u16>, DecodeError> {
        Ok(if flags & flag == 0 {
            None
        } else {
            Some(reader.u16()?)
        })
    };
    let baseline_tick = match word(FLAG_BASELINE)? {
        None => None,
        Some(back) => {
            let baseline = Some(back).filter(|back| *back != 0);
            let baseline = baseline.and_then(|back| server_tick.checked_sub(u32::from(back)));
            Some(baseline.ok_or(DecodeError::Gap)?)
        }
    };
    let newest_command_received = word(FLAG_RECEIVED)?;
    let last_processed_command = word(FLAG_PROCESSED)?;
    let own = if flags & FLAG_OWN == 0 {
        None
    } else {
        let (buttons, presses) = (reader.u16()?, reader.array()?);
        Some(OwnState { buttons, presses })
    };
    let soldier = if flags & FLAG_SOLDIER == 0 {
        None
    } else {
        Some(decode_soldier(&mut reader)?)
    };
    let mut shots = [ShotEvent::NONE; MAX_SHOTS];
    let shot_count = if flags & FLAG_SHOTS == 0 {
        0
    } else {
        decode_shots(&mut reader, flags, &mut shots)?
    };
    let mut others = [OtherSoldier::NONE; MAX_OTHERS];
    let other_count = if flags & FLAG_OTHERS == 0 {
        0
    } else {
        decode_others(&mut reader, flags, &mut others)?
    };
    reader.finish()?;
    Ok(Snapshot {
        server_tick,
        baseline_tick,
        newest_command_received,
        last_processed_command,
        group,
        own,
        soldier,
        shots,
        shot_count,
        others,
        other_count,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::messages::{
        SHOT_STOP_HEAD, SHOT_STOP_LEGS, SHOT_STOP_SOLDIER, SOLDIER_AIMING, SOLDIER_ALIVE,
        WEAPON_CLICK_KEPT, WEAPON_RELOAD_TRIED, WEAPON_STOWED_TRIED,
    };

    fn command(tick: u32, sequence: u16, salt: u8) -> Command {
        let mut presses = [0; BUTTONS];
        for (at, counter) in (0u8..).zip(presses.iter_mut()) {
            *counter = salt.wrapping_mul(7).wrapping_add(at);
        }
        let (x, y, z) = (-2, 0xFFFE, i16::MIN);
        Command {
            tick,
            sequence,
            move_x: -127,
            move_y: i8::from_le_bytes([salt]),
            buttons: 0x8001 | u16::from(salt) << 4,
            presses,
            aim: AimPoint { x, y, z },
            view_time: ViewTime {
                tick: tick.wrapping_sub(3),
                fraction: 0xABCD,
            },
        }
    }

    fn join(token: &[u8]) -> Control {
        Control::Join(Join {
            token: token.to_vec(),
            protocol_version: 0x0102,
            content_hash: [0xC4; 32],
        })
    }

    fn accepted(mode_id: &str) -> Control {
        Control::JoinAccepted(JoinAccepted {
            slot: 1,
            team: 2,
            squad: 3,
            mode_id: mode_id.to_owned(),
            mode_hash: [0xAA; 32],
            content_hash: [0xBB; 32],
            server_tick: 0x0403_0201,
            tick_rate_hz: 30,
            snapshot_rate_hz: 30,
        })
    }

    fn rejected(reason: RejectReason) -> Control {
        Control::JoinRejected(JoinRejected { reason })
    }

    fn input(acks: u8, commands: Vec<Command>) -> Input {
        let ack = |group| SnapshotAck {
            group,
            tick: 1000 + u32::from(group),
        };
        Input {
            acks: (0..acks).map(ack).collect(),
            commands,
        }
    }

    /// Both caps: 4 acks, and 8 commands whose sequences cross the 16-bit wrap and whose ticks lie 1, 2, ... 6
    /// and 255 apart.
    fn full_input() -> Input {
        let back = [0u32, 1, 3, 6, 10, 15, 21, 276];
        let commands = back.iter().zip(0u16..);
        let commands = commands.map(|(back, at)| command(5000 - back, 3u16.wrapping_sub(at), 9));
        input(4, commands.collect())
    }

    /// A weapon's record with every field its own number: a click kept in the gap, both timers running.
    fn weapon() -> OwnWeapon {
        OwnWeapon {
            gun: 4,
            flags: WEAPON_CLICK_KEPT,
            cooldown: 0x0A09,
            raise: 0x0C0B,
            ammo: 0x0E0D,
            reload: 0x100F,
            stowed: 0x1413,
        }
    }

    /// A soldier's record with every field its own number: a walking soldier's row, a minus zero among its floats.
    fn soldier() -> OwnSoldier {
        OwnSoldier {
            generation: 0x0102,
            flags: SOLDIER_FLAGS,
            team: 3,
            position: [12.5_f32, 0.55, -7.25].map(f32::to_bits),
            velocity: [-6.3_f32, -0.0, 9.576].map(f32::to_bits),
            stamina: 0x0807_0605_0403_0201,
            facing: [0.6_f32, -0.8].map(f32::to_bits),
            held_move: [-100, 37],
            aim: AimPoint {
                x: -3_200,
                y: 55,
                z: 2_400,
            },
            pull: [0.125_f32, -0.25].map(f32::to_bits),
            weapon: weapon(),
            health: 0x1211,
        }
    }

    /// A made shot, numbers that differ shot by shot, each finite (a minus zero and the largest finite float among
    /// them), the seven stop kinds in turn: a soldier's stop names a hit of the match and its damage, any other none.
    fn shot(at: u8) -> ShotEvent {
        let stop = at % 7;
        let (hit_slot, hit_generation, damage) = if matches!(stop, 4..=6) {
            (
                u16::from(at),
                0x2000 | u16::from(at),
                0x0300 + u16::from(at),
            )
        } else {
            (NO_HIT, NO_HIT, 0)
        };
        ShotEvent {
            slot: u16::from(at),
            generation: 0x0100 | u16::from(at),
            gun: at % 3,
            stop,
            start: [0x3F00_0000 + u32::from(at), 0x8000_0000, 0x7F7F_FFFF],
            end: [1, 0xFF7F_FFFF, 0xC144_0000],
            hit_slot,
            hit_generation,
            damage,
        }
    }

    /// Another soldier at slot `slot`: numbers that differ record by record, each finite (a minus zero and the
    /// largest finite float among them), his flags every one but the sprint lock in turn, the occupied bit always.
    fn other(slot: u16) -> OtherSoldier {
        let [low, _] = slot.to_le_bytes();
        let shown = SOLDIER_FLAGS & !SOLDIER_SPRINT_LOCKED;
        OtherSoldier {
            slot,
            generation: 0x0400 | slot,
            flags: SOLDIER_OCCUPIED | (low.wrapping_mul(7) & shown),
            team: low % 4,
            position: [0x4120_0000 + u32::from(slot), 0x8000_0000, 0xFF7F_FFFF],
            facing: [0x3F35_04F3, 0xBF35_04F3 ^ u32::from(slot)],
            health: 10_000 - 160 * slot,
        }
    }

    /// A snapshot holding the parts the flag bits name; bit 5 brings a full list of shots, bit 6 one of others.
    fn snapshot(flags: u8) -> Snapshot {
        let own = OwnState {
            buttons: 0x8421,
            presses: [0xF0; BUTTONS],
        };
        let mut shots = [ShotEvent::NONE; MAX_SHOTS];
        let mut shot_count = 0;
        if flags & 32 != 0 {
            for (at, place) in (0..).zip(&mut shots) {
                *place = shot(at);
                shot_count += 1;
            }
        }
        let mut others = [OtherSoldier::NONE; MAX_OTHERS];
        let mut other_count = 0;
        if flags & 64 != 0 {
            for (slot, place) in (1..).zip(&mut others) {
                *place = other(slot);
                other_count += 1;
            }
        }
        Snapshot {
            server_tick: 70_000,
            baseline_tick: (flags & 1 != 0).then_some(70_000 - 65_535),
            newest_command_received: (flags & 2 != 0).then_some(65_535),
            last_processed_command: (flags & 4 != 0).then_some(0),
            group: 7,
            own: (flags & 8 != 0).then_some(own),
            soldier: (flags & 16 != 0).then(soldier),
            shots,
            shot_count,
            others,
            other_count,
        }
    }

    fn control_bytes(control: &Control) -> Vec<u8> {
        let mut bytes = vec![0xEE; 3];
        encode_control(control, &mut bytes).expect("it has a wire form");
        bytes
    }

    fn input_bytes(input: &Input) -> Vec<u8> {
        let mut bytes = vec![0xEE; 3];
        encode_input(input, &mut bytes).expect("it has a wire form");
        bytes
    }

    fn snapshot_bytes(snapshot: &Snapshot) -> Vec<u8> {
        let mut bytes = vec![0xEE; 3];
        encode_snapshot(snapshot, &mut bytes).expect("it has a wire form");
        bytes
    }

    /// The bytes of a snapshot with every part, whose soldier holds this weapon.
    fn whole_with(weapon: OwnWeapon) -> Vec<u8> {
        let mut message = snapshot(31);
        message.soldier = Some(OwnSoldier {
            weapon,
            ..soldier()
        });
        snapshot_bytes(&message)
    }

    fn decoded_input(bytes: &[u8]) -> Result<Input, DecodeError> {
        let mut into = input(0, Vec::new());
        decode_input(bytes, &mut into).map(|()| into)
    }

    /// The wire form, byte for byte: these pin the table in this module's doc.
    #[test]
    fn each_message_has_the_bytes_the_table_gives() {
        let join_bytes = [&[0x01, 0x02, 0x01, 3, 0, 9, 8, 7][..], &[0xC4; 32]].concat();
        assert_eq!(control_bytes(&join(&[9, 8, 7])), join_bytes);
        let head = [0x02, 1, 2, 3, 2, b'a', b'b'];
        let tail = [1, 2, 3, 4, 30, 30];
        let accepted_bytes = [&head[..], &[0xAA; 32], &[0xBB; 32], &tail].concat();
        assert_eq!(control_bytes(&accepted("ab")), accepted_bytes);
        let reasons = [
            RejectReason::ProtocolVersion,
            RejectReason::ContentHash,
            RejectReason::RoomFull,
        ];
        for (reason, byte) in reasons.into_iter().zip(1..) {
            assert_eq!(control_bytes(&rejected(reason)), [0x03, byte]);
        }

        // Move -127 and the salt, the buttons, the counters, the aim, then the view time: three ticks before the
        // command's own, and the fraction.
        let fields = |salt: u8, view_tick: [u8; 4]| {
            let start = [0x81, salt, 0x01 | salt << 4, 0x80];
            let aim = [0xFE, 0xFF, 0xFE, 0xFF, 0x00, 0x80];
            let presses = command(0, 0, salt).presses;
            [&start[..], &presses, &aim, &view_tick, &[0xCD, 0xAB]].concat()
        };
        let commands = vec![command(0x0102_0304, 0, 1), command(0x0102_0302, 65_535, 2)];
        let mut two = input(1, commands);
        two.acks[0] = SnapshotAck {
            group: 5,
            tick: 0x0A0B_0C0D,
        };
        let head = [
            0x10, 1, 5, 0x0D, 0x0C, 0x0B, 0x0A, 2, 0x04, 0x03, 0x02, 0x01, 0, 0,
        ];
        let (newest, older) = (fields(1, [1, 3, 2, 1]), fields(2, [0xFF, 2, 2, 1]));
        assert_eq!(
            input_bytes(&two),
            [&head[..], &newest, &[2], &older].concat()
        );

        let head = [0x11, 0x70, 0x11, 0x01, 0x00, 0x0F, 7];
        let words = [0xFF, 0xFF, 0xFF, 0xFF, 0x00, 0x00, 0x21, 0x84];
        let full = [&head[..], &words, &[0xF0; 16]].concat();
        assert_eq!(snapshot_bytes(&snapshot(15)), full);
        assert_eq!(snapshot_bytes(&snapshot(0)), [0x11, 0x70, 0x11, 1, 0, 0, 7]);
        // The own soldier, alone behind the header: his row's 74 bytes in the row's order, each number
        // little-endian, a float as its bits (12.5 is 0x41480000; the minus zero keeps its sign bit); his weapon's
        // twelve bytes (the gun, the flags, then the two timers, the rounds, the reload and the rounds of the gun put
        // away), then his health, close it.
        let soldier_bytes: [&[u8]; 10] = [
            &[0x02, 0x01, 63, 3],
            &[0, 0, 0x48, 0x41, 0xCD, 0xCC, 0x0C, 0x3F, 0, 0, 0xE8, 0xC0],
            &[
                0x9A, 0x99, 0xC9, 0xC0, 0, 0, 0, 0x80, 0x4C, 0x37, 0x19, 0x41,
            ],
            &[1, 2, 3, 4, 5, 6, 7, 8],
            &[0x9A, 0x99, 0x19, 0x3F, 0xCD, 0xCC, 0x4C, 0xBF],
            &[0x9C, 37],
            &[0x80, 0xF3, 55, 0, 0x60, 0x09],
            &[0, 0, 0, 0x3E, 0, 0, 0x80, 0xBE],
            &[
                4, 1, 9, 0x0A, 0x0B, 0x0C, 0x0D, 0x0E, 0x0F, 0x10, 0x13, 0x14,
            ],
            &[0x11, 0x12],
        ];
        let with_soldier = [
            &[0x11, 0x70, 0x11, 1, 0, 16, 7][..],
            &soldier_bytes.concat(),
        ]
        .concat();
        assert_eq!(snapshot_bytes(&snapshot(16)), with_soldier);
        assert_eq!(with_soldier.len(), 7 + OWN_SOLDIER_BYTES);
        assert_eq!(
            (FLAG_SOLDIER, OWN_SOLDIER_BYTES, OWN_WEAPON_BYTES),
            (16, 74, 12)
        );
    }

    #[test]
    fn the_longest_messages_have_the_lengths_the_constants_give() {
        let longest = (MAX_JOIN_BYTES, MAX_INPUT_BYTES, MAX_SNAPSHOT_BYTES);
        // The longest snapshot holds 48 shots and 47 other soldiers: 3,151 bytes, past the 1,150 of a datagram the
        // network draft plans (ADR 0001 part 6), and the longest message of all. Local play's loopback takes it whole
        // (its slots take `MAX_MESSAGE_BYTES`); online play codes the two sections before then.
        assert_eq!(longest, (1061, 292, 105 + 1 + 48 * 36 + 1 + 47 * 28));
        assert_eq!(MAX_SNAPSHOT_BYTES, 3_151);
        assert_eq!(MAX_MESSAGE_BYTES, MAX_SNAPSHOT_BYTES);
        let join_len = control_bytes(&join(&[1; MAX_TOKEN_BYTES])).len();
        let input_len = input_bytes(&full_input()).len();
        assert_eq!(
            (join_len, input_len, snapshot_bytes(&snapshot(127)).len()),
            longest
        );
        // One byte more than the longest snapshot is no snapshot.
        let mut longer = snapshot_bytes(&snapshot(127));
        longer.push(0);
        assert_eq!(decode_snapshot(&longer), Err(DecodeError::Trailing));
    }

    /// Netcode-architect's S1: the own soldier travels field for field, whichever of his flags are set and whichever
    /// other parts the snapshot holds. A float whose bits are no finite number, in any of his ten floats, refuses the
    /// whole snapshot, and so does a flag bit that means nothing and a soldier who holds no slot; the encoder writes
    /// none of them either. A minus zero is a number like any other and keeps its sign. His weapon's twelve bytes
    /// travel whatever whole numbers they hold, but for a flag bit of its own that means nothing, which refuses the
    /// snapshot by that byte.
    #[test]
    fn the_own_soldier_travels_whole_and_a_record_that_is_none_is_refused() {
        for parts in 16..32 {
            for flags in (0..=SOLDIER_FLAGS).filter(|flags| flags & SOLDIER_OCCUPIED != 0) {
                let mut message = snapshot(parts);
                message.soldier = Some(OwnSoldier { flags, ..soldier() });
                assert_eq!(decode_snapshot(&snapshot_bytes(&message)), Ok(message));
            }
        }
        let sent = decode_snapshot(&snapshot_bytes(&snapshot(31))).expect("it decodes");
        let velocity = sent.soldier.expect("the soldier").velocity;
        assert_eq!(velocity[1], 0x8000_0000);
        // The record's first float starts 4 bytes into it; the record follows the header's 7 bytes, three words and
        // the own part's 18. Its floats: position and velocity (six), then after the stamina's 8 bytes the facing
        // (two), then after the move's 2 and the aim's 6 the pull (two).
        let record = 7 + 6 + 18;
        let floats: Vec<usize> = (0..6)
            .map(|at| 4 + 4 * at)
            .chain([36, 40, 52, 56])
            .collect();
        assert_eq!(floats.len(), 10);
        let bad = [
            0x7FC0_0000_u32,
            0x7FA0_0000,
            0xFFC0_0001,
            0x7F80_0000,
            0xFF80_0000,
            0x7FFF_FFFF,
        ];
        for at in &floats {
            for bits in bad {
                let mut bytes = snapshot_bytes(&snapshot(31));
                bytes[record + at..record + at + 4].copy_from_slice(&bits.to_le_bytes());
                assert_eq!(
                    decode_snapshot(&bytes),
                    Err(DecodeError::NotFinite),
                    "{at} {bits:#x}"
                );
            }
            // The largest finite number, either sign, and the smallest are numbers.
            for bits in [0x7F7F_FFFF_u32, 0xFF7F_FFFF, 1, 0x8000_0001] {
                let mut bytes = snapshot_bytes(&snapshot(31));
                bytes[record + at..record + at + 4].copy_from_slice(&bits.to_le_bytes());
                let taken = decode_snapshot(&bytes).expect("a finite float is taken");
                assert_eq!(snapshot_bytes(&taken), bytes, "{at} {bits:#x}");
            }
        }
        // His flags: each bit above the six, and the occupied bit clear with any of the others.
        let refused = |flags: u8| {
            let mut bytes = snapshot_bytes(&snapshot(31));
            bytes[record + 2] = flags;
            decode_snapshot(&bytes)
        };
        for flags in [64, 128, 65, 0xC1, 0xFF, 0, 2, 32, 62] {
            assert_eq!(refused(flags), Err(DecodeError::Flags(flags)), "{flags}");
        }
        assert!(refused(1).is_ok() && refused(SOLDIER_FLAGS).is_ok());
        // The sixth, "he aims down the sights", is a flag like the others: taken with the occupied bit, alone
        // beside it and with every other one.
        assert_eq!((SOLDIER_AIMING, SOLDIER_FLAGS), (32, 63));
        assert!(refused(SOLDIER_AIMING | SOLDIER_OCCUPIED).is_ok());
        // His weapon: the record's twelve bytes before his health, its flags the second of them. Every whole number
        // travels in the gun and the five words, with the kept click or without.
        let weapon_at = record + OWN_SOLDIER_BYTES - OWN_WEAPON_BYTES - 2;
        assert_eq!(whole_with(weapon()).len(), weapon_at + 12 + 2);
        for (gun, flags, word) in [(0, 0, 0), (255, 1, 65_535), (1, 0, 0x8000), (7, 1, 1)] {
            let sent = OwnWeapon {
                gun,
                flags,
                cooldown: word,
                raise: !word,
                ammo: word ^ 0x00FF,
                reload: word.rotate_left(4),
                stowed: word.rotate_left(9) ^ 0x0F0F,
            };
            let bytes = whole_with(sent);
            let taken = decode_snapshot(&bytes).expect("a weapon of whole numbers is taken");
            assert_eq!(snapshot_bytes(&taken), bytes);
            assert_eq!(taken.soldier.map(|soldier| soldier.weapon), Some(sent));
        }
        // His health, the record's last two bytes: every whole number travels, 0 (he is down) among them.
        for health in [0, 1, 10_000, u16::MAX] {
            let mut message = snapshot(31);
            message.soldier = Some(OwnSoldier {
                health,
                ..soldier()
            });
            let bytes = snapshot_bytes(&message);
            assert_eq!(bytes[bytes.len() - 2..], health.to_le_bytes());
            assert_eq!(decode_snapshot(&bytes), Ok(message), "{health}");
        }
        // A weapon flag bit that means nothing refuses the snapshot, named by the weapon's own flag byte; with a
        // soldier's flag wrong too, his is named, the first judged.
        let refused_weapon = |flags: u8, soldier_flags: u8| {
            let mut bytes = snapshot_bytes(&snapshot(31));
            (bytes[record + 2], bytes[weapon_at + 1]) = (soldier_flags, flags);
            decode_snapshot(&bytes)
        };
        for flags in [8, 9, 15, 16, 64, 128, 0xF8, 0xFF] {
            let named = Err(DecodeError::Flags(flags));
            assert_eq!(refused_weapon(flags, SOLDIER_FLAGS), named, "{flags}");
            assert_eq!(
                refused_weapon(flags, 64),
                Err(DecodeError::Flags(64)),
                "{flags}"
            );
        }
        let bits = [WEAPON_CLICK_KEPT, WEAPON_RELOAD_TRIED, WEAPON_STOWED_TRIED];
        assert_eq!((bits, WEAPON_FLAGS), ([1, 2, 4], 7));
        for flags in 0..=WEAPON_FLAGS {
            assert!(refused_weapon(flags, 1).is_ok(), "{flags}");
        }
        // A snapshot cut anywhere inside his record is cut, not taken short.
        let whole = snapshot_bytes(&snapshot(31));
        for end in record..whole.len() {
            assert_eq!(decode_snapshot(&whole[..end]), Err(DecodeError::Truncated));
        }
        // The encoder writes no record a decoder would refuse, and leaves `out` empty.
        let none = [
            OwnSoldier {
                flags: 64 | SOLDIER_OCCUPIED,
                ..soldier()
            },
            OwnSoldier {
                flags: SOLDIER_ALIVE,
                ..soldier()
            },
            OwnSoldier {
                pull: [0, f32::NAN.to_bits()],
                ..soldier()
            },
            OwnSoldier {
                position: [0, f32::INFINITY.to_bits(), 0],
                ..soldier()
            },
            OwnSoldier {
                weapon: OwnWeapon {
                    flags: 8 | WEAPON_CLICK_KEPT,
                    ..weapon()
                },
                ..soldier()
            },
        ];
        for soldier in none {
            let mut message = snapshot(15);
            message.soldier = Some(soldier);
            let mut out = vec![1, 2, 3];
            assert_eq!(
                encode_snapshot(&message, &mut out),
                Err(EncodeError::Soldier)
            );
            assert!(out.is_empty());
        }
    }

    /// `bytes` decode to the message they were made from; every proper prefix is `Truncated`, and one byte more
    /// is `Trailing`.
    fn only_whole<T: PartialEq + std::fmt::Debug>(
        bytes: &[u8],
        message: &T,
        decode: impl Fn(&[u8]) -> Result<T, DecodeError>,
    ) {
        assert_eq!(decode(bytes).as_ref(), Ok(message));
        for cut in 0..bytes.len() {
            assert_eq!(decode(&bytes[..cut]), Err(DecodeError::Truncated));
        }
        let longer = [bytes, &[0]].concat();
        assert_eq!(decode(&longer), Err(DecodeError::Trailing));
    }

    #[test]
    fn messages_at_their_extremes_round_trip_and_only_whole_messages_are_taken() {
        let long_id = "é".repeat(MAX_MODE_ID_BYTES / 2);
        let controls = [
            join(&[]),
            join(&[0xFF; MAX_TOKEN_BYTES]),
            accepted(""),
            accepted(&long_id),
            rejected(RejectReason::RoomFull),
        ];
        for control in &controls {
            only_whole(&control_bytes(control), control, decode_control);
        }
        let one = input(0, vec![command(0, 0, 0)]);
        for input in [&input(0, Vec::new()), &one, &full_input()] {
            only_whole(&input_bytes(input), input, decoded_input);
        }
        for flags in 0..128 {
            let bytes = snapshot_bytes(&snapshot(flags));
            assert_eq!(bytes[5], flags);
            only_whole(&bytes, &snapshot(flags), decode_snapshot);
        }
    }

    /// The tick's shots (the shot's pull request; the hit with protocol 4): each travels whole, 36 bytes in the
    /// shot's order; every count from 1 to 48 comes back with the list's rows past it as none. A shot whose stop kind
    /// is past the last, one of whose six floats is no finite number, or whose hit is not its stop's refuses the
    /// whole snapshot, as do more than 48 shots and the flag with no shot after it; the encoder writes none of them,
    /// and leaves `out` empty.
    #[test]
    fn the_tick_s_shots_travel_whole_and_a_shot_that_is_none_is_refused() {
        let mut one = snapshot(0);
        (one.shots[0], one.shot_count) = (shot(7), 1);
        let bytes = snapshot_bytes(&one);
        let shot_bytes: [&[u8]; 4] = [
            &[7, 0, 7, 1, 1, 0],
            &[7, 0, 0, 0x3F, 0, 0, 0, 0x80, 0xFF, 0xFF, 0x7F, 0x7F],
            &[1, 0, 0, 0, 0xFF, 0xFF, 0x7F, 0xFF, 0, 0, 0x44, 0xC1],
            &[0xFF, 0xFF, 0xFF, 0xFF, 0, 0],
        ];
        let expected = [
            &[0x11, 0x70, 0x11, 1, 0, FLAG_SHOTS, 7, 1][..],
            &shot_bytes.concat(),
        ]
        .concat();
        assert_eq!(bytes, expected);
        assert_eq!((bytes.len(), FLAG_SHOTS, SHOT_BYTES), (8 + 36, 32, 36));
        // A soldier's stop, his body, his head and his legs: the hit's slot and generation and the damage close the
        // shot's bytes.
        for (at, stop) in [
            (11, SHOT_STOP_SOLDIER),
            (12, SHOT_STOP_HEAD),
            (13, SHOT_STOP_LEGS),
        ] {
            (one.shots[0], one.shot_count) = (shot(at), 1);
            let bytes = snapshot_bytes(&one);
            assert_eq!(bytes[8 + 5], stop);
            assert_eq!(bytes[8 + 30..], [at, 0, at, 0x20, at, 0x03]);
            assert_eq!(decode_snapshot(&bytes), Ok(one.clone()));
        }
        // Every count, with every other part: what is decoded is what was sent, the rows past the count none.
        for count in 1..=48 {
            let mut message = snapshot(31 | 32);
            message.shot_count = count;
            for place in message.shots.iter_mut().skip(usize::from(count)) {
                *place = ShotEvent::NONE;
            }
            let bytes = snapshot_bytes(&message);
            assert_eq!(decode_snapshot(&bytes), Ok(message), "{count}");
        }
        // The shots follow the own soldier: the header's 7, three words, the own part's 18, his 74, then the count.
        let whole = snapshot_bytes(&snapshot(63));
        let count_at = 7 + 6 + 18 + OWN_SOLDIER_BYTES;
        assert_eq!((whole[count_at], whole.len()), (48, count_at + 1 + 48 * 36));
        let row = |shot: usize| count_at + 1 + shot * SHOT_BYTES;
        // A stop kind past the last, in any shot: refused, named by it; each of the seven is taken, with its hit.
        for (at, stop) in [(0, 7), (17, 8), (47, 0xFF)] {
            let mut bytes = whole.clone();
            bytes[row(at) + 5] = stop;
            assert_eq!(
                decode_snapshot(&bytes),
                Err(DecodeError::Stop(stop)),
                "{at}"
            );
        }
        let hit_at = |shot: usize| row(shot) + 30;
        for stop in 0..=SHOT_STOP_MOST {
            let mut bytes = whole.clone();
            bytes[row(9) + 5] = stop;
            let hit: [u8; 6] = if stop >= 4 {
                [9, 0, 9, 0x20, 0x09, 0x03]
            } else {
                [0xFF, 0xFF, 0xFF, 0xFF, 0, 0]
            };
            bytes[hit_at(9)..hit_at(9) + 6].copy_from_slice(&hit);
            assert!(decode_snapshot(&bytes).is_ok(), "{stop}");
        }
        // A hit that is not its stop's: a soldier's stop with no hit or a slot past the match's last; another stop
        // with a hit's slot, its generation or a damage. Shots 4, 5 and 6 are a soldier's (`shot`), shot 3 a shape's.
        let hit_refused = |shot: usize, hit: [u8; 6]| {
            let mut bytes = whole.clone();
            bytes[hit_at(shot)..hit_at(shot) + 6].copy_from_slice(&hit);
            decode_snapshot(&bytes)
        };
        assert_eq!([3, 4, 5, 6].map(|shot| whole[row(shot) + 5]), [3, 4, 5, 6]);
        for (shot, hit) in [
            (4, [0xFF, 0xFF, 0xFF, 0xFF, 0, 0]),
            (4, [0xFF, 0xFF, 4, 0x20, 0x07, 0x03]),
            (4, [48, 0, 4, 0x20, 0x07, 0x03]),
            (5, [0xFF, 0xFF, 0xFF, 0xFF, 0, 0]),
            (5, [48, 0, 4, 0x20, 0x07, 0x03]),
            (6, [0xFF, 0xFF, 0xFF, 0xFF, 0, 0]),
            (6, [48, 0, 4, 0x20, 0x07, 0x03]),
            (3, [3, 0, 0xFF, 0xFF, 0, 0]),
            (3, [0xFF, 0xFF, 0, 0, 0, 0]),
            (3, [0xFF, 0xFF, 0xFF, 0xFF, 1, 0]),
        ] {
            assert_eq!(
                hit_refused(shot, hit),
                Err(DecodeError::Hit),
                "{shot} {hit:?}"
            );
        }
        for shot in [4, 5, 6] {
            assert!(hit_refused(shot, [47, 0, 0, 0, 0, 0]).is_ok(), "{shot}");
        }
        // A float that is no finite number, in any of the six: refused.
        for float in 0..6 {
            for bits in [0x7FC0_0000_u32, 0xFF80_0000, 0x7F80_0000] {
                let mut bytes = whole.clone();
                let at = row(30) + 6 + 4 * float;
                bytes[at..at + 4].copy_from_slice(&bits.to_le_bytes());
                assert_eq!(
                    decode_snapshot(&bytes),
                    Err(DecodeError::NotFinite),
                    "{float} {bits:#x}"
                );
            }
        }
        // 49 claimed, with every byte there: refused for the count. The flag with a count of 0: refused by the flag.
        let mut many = whole.clone();
        many[count_at] = 49;
        many.extend_from_within(row(47)..);
        assert_eq!(decode_snapshot(&many), Err(DecodeError::TooMany));
        let empty = [0x11, 0x70, 0x11, 1, 0, FLAG_SHOTS, 7, 0];
        assert_eq!(decode_snapshot(&empty), Err(DecodeError::Flags(FLAG_SHOTS)));
        // Cut anywhere inside the shots: cut, not taken short.
        for end in count_at..whole.len() {
            assert_eq!(
                decode_snapshot(&whole[..end]),
                Err(DecodeError::Truncated),
                "{end}"
            );
        }
        // The encoder writes none of them, and leaves `out` empty.
        let mut wrong = Vec::new();
        let mut over = snapshot(32);
        over.shot_count = 49;
        wrong.push(over);
        let mut stop = snapshot(32);
        stop.shots[3].stop = SHOT_STOP_MOST + 1;
        wrong.push(stop);
        let mut nan = snapshot(32);
        nan.shots[40].end[1] = 0x7FC0_0000;
        wrong.push(nan);
        for shot in [4, 5, 6] {
            let mut no_hit = snapshot(32);
            no_hit.shots[shot].hit_slot = NO_HIT;
            wrong.push(no_hit);
        }
        let mut damage = snapshot(32);
        damage.shots[3].damage = 1;
        wrong.push(damage);
        for message in wrong {
            let mut out = vec![1, 2, 3];
            assert_eq!(encode_snapshot(&message, &mut out), Err(EncodeError::Shot));
            assert!(out.is_empty());
        }
        // Shots past the count are never read nor written: a made row there changes no byte.
        let mut hidden = one.clone();
        hidden.shots[1] = shot(9);
        assert_eq!(snapshot_bytes(&hidden), snapshot_bytes(&one));
    }

    /// The other soldiers (protocol 4, the advisor agent's condition 21): each travels whole, 28 bytes in the
    /// record's order, after the shots; every count from 1 to 47 comes back with the list's rows past it as none. A
    /// record with a flag bit that means nothing, the occupied bit clear or the sprint lock set, a slot past the
    /// match's last or not above the one before, or a float that is no finite number refuses the whole snapshot, as
    /// do more than 47 and the flag with none after it; the encoder writes none of them, and leaves `out` empty.
    #[test]
    fn the_other_soldiers_travel_whole_and_a_record_that_is_none_is_refused() {
        let mut one = snapshot(0);
        (one.others[0], one.other_count) = (other(5), 1);
        let bytes = snapshot_bytes(&one);
        let record: [&[u8]; 4] = [
            &[5, 0, 5, 4, SOLDIER_OCCUPIED | (35 & 47), 1],
            &[5, 0, 0x20, 0x41, 0, 0, 0, 0x80, 0xFF, 0xFF, 0x7F, 0xFF],
            &[0xF3, 0x04, 0x35, 0x3F, 0xF6, 0x04, 0x35, 0xBF],
            &[0xF0, 0x23],
        ];
        let expected = [
            &[0x11, 0x70, 0x11, 1, 0, FLAG_OTHERS, 7, 1][..],
            &record.concat(),
        ]
        .concat();
        assert_eq!(bytes, expected);
        assert_eq!((bytes.len(), FLAG_OTHERS, OTHER_BYTES), (8 + 28, 64, 28));
        assert_eq!(decode_snapshot(&bytes), Ok(one.clone()));
        // Every count, with every other part: what is decoded is what was sent, the rows past the count none.
        for count in 1..=47 {
            let mut message = snapshot(127);
            message.other_count = count;
            for place in message.others.iter_mut().skip(usize::from(count)) {
                *place = OtherSoldier::NONE;
            }
            let bytes = snapshot_bytes(&message);
            assert_eq!(decode_snapshot(&bytes), Ok(message), "{count}");
        }
        // The others follow the shots: then their count, then the records.
        let whole = snapshot_bytes(&snapshot(127));
        let count_at = 7 + 6 + 18 + OWN_SOLDIER_BYTES + 1 + 48 * SHOT_BYTES;
        assert_eq!((whole[count_at], whole.len()), (47, count_at + 1 + 47 * 28));
        let row = |other: usize| count_at + 1 + other * OTHER_BYTES;
        let changed = |other: usize, at: usize, new: &[u8]| {
            let mut bytes = whole.clone();
            bytes[row(other) + at..row(other) + at + new.len()].copy_from_slice(new);
            decode_snapshot(&bytes)
        };
        // His flags: each bit above the six, the occupied bit clear, the sprint lock with any others.
        for flags in [64, 128, 0xC1, 0, 2, 46, 17, 63] {
            assert_eq!(
                changed(20, 4, &[flags]),
                Err(DecodeError::Flags(flags)),
                "{flags}"
            );
        }
        assert!(
            changed(20, 4, &[1]).is_ok()
                && changed(20, 4, &[SOLDIER_FLAGS & !SOLDIER_SPRINT_LOCKED]).is_ok()
        );
        // His slot: past the match's last, equal to the one before, below it; the first may be 0, the last 47.
        for (other, slot) in [(46, 48_u16), (46, 0xFFFF), (10, 10), (10, 3), (0, 48)] {
            assert_eq!(
                changed(other, 0, &slot.to_le_bytes()),
                Err(DecodeError::Slot(slot)),
                "{other} {slot}"
            );
        }
        assert!(changed(0, 0, &[0, 0]).is_ok() && changed(46, 0, &[47, 0]).is_ok());
        // A float that is no finite number, in any of the five: refused.
        for float in 0..5 {
            for bits in [0x7FC0_0000_u32, 0xFF80_0000, 0x7F80_0000] {
                assert_eq!(
                    changed(30, 6 + 4 * float, &bits.to_le_bytes()),
                    Err(DecodeError::NotFinite),
                    "{float}"
                );
            }
        }
        // 48 claimed, with every byte there: refused for the count. The flag with a count of 0: refused by the flag.
        let mut many = whole.clone();
        many[count_at] = 48;
        many.extend_from_within(row(46)..);
        assert_eq!(decode_snapshot(&many), Err(DecodeError::TooMany));
        let empty = [0x11, 0x70, 0x11, 1, 0, FLAG_OTHERS, 7, 0];
        assert_eq!(
            decode_snapshot(&empty),
            Err(DecodeError::Flags(FLAG_OTHERS))
        );
        // Cut anywhere inside the others: cut, not taken short.
        for end in count_at..whole.len() {
            assert_eq!(
                decode_snapshot(&whole[..end]),
                Err(DecodeError::Truncated),
                "{end}"
            );
        }
        // The encoder writes none of them, and leaves `out` empty.
        let mut wrong = Vec::new();
        let mut over = snapshot(64);
        over.other_count = 48;
        wrong.push(over);
        let mut locked = snapshot(64);
        locked.others[2].flags |= SOLDIER_SPRINT_LOCKED;
        wrong.push(locked);
        let mut unoccupied = snapshot(64);
        unoccupied.others[2].flags &= !SOLDIER_OCCUPIED;
        wrong.push(unoccupied);
        let mut order = snapshot(64);
        order.others[5].slot = order.others[4].slot;
        wrong.push(order);
        let mut past = snapshot(64);
        past.others[46].slot = 48;
        wrong.push(past);
        let mut nan = snapshot(64);
        nan.others[40].facing[1] = 0x7FC0_0000;
        wrong.push(nan);
        for message in wrong {
            let mut out = vec![1, 2, 3];
            assert_eq!(
                encode_snapshot(&message, &mut out),
                Err(EncodeError::Others)
            );
            assert!(out.is_empty());
        }
        // Records past the count are never read nor written: a made row there changes no byte.
        let mut hidden = one.clone();
        hidden.others[1] = other(9);
        assert_eq!(snapshot_bytes(&hidden), snapshot_bytes(&one));
    }

    #[test]
    fn each_decoder_takes_only_its_own_kinds() {
        for kind in 0..=u8::MAX {
            let (bytes, refused) = ([kind, 1], DecodeError::Kind(kind));
            if !matches!(kind, KIND_JOIN | KIND_JOIN_ACCEPTED | KIND_JOIN_REJECTED) {
                assert_eq!(decode_control(&bytes), Err(refused));
            }
            if kind != KIND_INPUT {
                assert_eq!(decoded_input(&bytes), Err(refused));
            }
            if kind != KIND_SNAPSHOT {
                assert_eq!(decode_snapshot(&bytes), Err(refused));
            }
        }
    }

    #[test]
    fn what_lies_outside_a_cap_or_a_range_is_refused_by_name() {
        // A token one byte over the cap, with the bytes there: refused for its length. A length within the cap
        // that the message does not hold: truncated, whatever it claims.
        let long = [&[KIND_JOIN, 1, 0, 0x01, 0x04][..], &[0; 1025 + 32]].concat();
        assert_eq!(decode_control(&long), Err(DecodeError::TooLong));
        let short = [KIND_JOIN, 1, 0, 0x00, 0x04, 1, 2, 3];
        assert_eq!(decode_control(&short), Err(DecodeError::Truncated));
        let mode = [&[KIND_JOIN_ACCEPTED, 0, 0, 0, 65][..], &[b'a'; 65 + 70]].concat();
        assert_eq!(decode_control(&mode), Err(DecodeError::TooLong));
        let mut not_text = control_bytes(&accepted("ab"));
        not_text[5] = 0xFF;
        assert_eq!(decode_control(&not_text), Err(DecodeError::Utf8));
        for reason in [0, 4, 255] {
            let refused = Err(DecodeError::Reason(reason));
            assert_eq!(decode_control(&[KIND_JOIN_REJECTED, reason]), refused);
        }

        for bytes in [
            &[KIND_INPUT, 5][..],
            &[KIND_INPUT, 255],
            &[KIND_INPUT, 0, 9],
        ] {
            assert_eq!(decoded_input(bytes), Err(DecodeError::TooMany));
        }
        // The same with every byte there: five whole acks, and nine whole commands (eight, the count raised by
        // one and the last command's 33 bytes once more), are refused for their count, before one is read.
        let five = [&[KIND_INPUT, 5][..], &[0; 5 * 5 + 1]].concat();
        assert_eq!(decoded_input(&five), Err(DecodeError::TooMany));
        let eight = (0..8).map(|back| command(20 - u32::from(back), 30 - back, 1));
        let mut nine = input_bytes(&input(0, eight.collect()));
        assert_eq!(nine[2], 8);
        nine[2] = 9;
        nine.extend_from_within(nine.len() - 33..);
        assert_eq!(decoded_input(&nine), Err(DecodeError::TooMany));
        // An older command 0 ticks back, and one that would lie before tick 0.
        let mut bytes = input_bytes(&input(0, vec![command(3, 8, 1), command(1, 7, 1)]));
        let gap_at = 3 + 6 + 32;
        assert_eq!(bytes[gap_at], 2);
        let mut oldest_tick = |gap: u8| {
            bytes[gap_at] = gap;
            decoded_input(&bytes).map(|input| input.commands[1].tick)
        };
        assert_eq!(oldest_tick(0), Err(DecodeError::Gap));
        assert_eq!(oldest_tick(4), Err(DecodeError::Gap));
        assert_eq!(oldest_tick(3), Ok(0));

        for flags in 128..=u8::MAX {
            let bytes = [KIND_SNAPSHOT, 0, 0, 0, 0, flags, 0];
            assert_eq!(decode_snapshot(&bytes), Err(DecodeError::Flags(flags)));
        }
        let baseline = |tick: u8, back: u8| {
            let bytes = [KIND_SNAPSHOT, tick, 0, 0, 0, FLAG_BASELINE, 0, back, 0];
            decode_snapshot(&bytes).map(|snapshot| snapshot.baseline_tick)
        };
        assert_eq!(baseline(10, 0), Err(DecodeError::Gap));
        assert_eq!(baseline(10, 11), Err(DecodeError::Gap));
        assert_eq!(baseline(10, 10), Ok(Some(0)));
    }

    #[test]
    fn a_message_with_no_wire_form_is_refused_and_leaves_nothing_behind() {
        let mut out = vec![1, 2, 3];
        let too_long = Err(EncodeError::TooLong);
        assert_eq!(encode_control(&join(&[0; 1025]), &mut out), too_long);
        assert!(out.is_empty());
        assert_eq!(
            encode_control(&accepted(&"a".repeat(65)), &mut out),
            too_long
        );
        let refused = |input: &Input| {
            let mut out = vec![1, 2, 3];
            let result = encode_input(input, &mut out);
            assert!(out.is_empty());
            result
        };
        let mut many = full_input();
        many.acks.push(SnapshotAck { group: 0, tick: 0 });
        assert_eq!(refused(&many), Err(EncodeError::TooMany));
        let mut many = full_input();
        many.commands.push(command(1, 3u16.wrapping_sub(8), 9));
        assert_eq!(refused(&many), Err(EncodeError::TooMany));
        // The same tick, a later tick, and 256 ticks back have no one-byte distance.
        for older_tick in [1000, 1001, 744] {
            let pair = input(0, vec![command(1000, 5, 0), command(older_tick, 4, 0)]);
            assert_eq!(refused(&pair), Err(EncodeError::TickGap));
        }
        // A sequence that is not exactly one below.
        for older_sequence in [5, 6, 3] {
            let pair = input(
                0,
                vec![command(1000, 5, 0), command(999, older_sequence, 0)],
            );
            assert_eq!(refused(&pair), Err(EncodeError::Sequence));
        }
        for baseline_tick in [70_000, 70_001, 70_000 - 65_536].map(Some) {
            let snapshot = Snapshot {
                baseline_tick,
                ..snapshot(15)
            };
            let mut out = vec![1, 2, 3];
            assert_eq!(
                encode_snapshot(&snapshot, &mut out),
                Err(EncodeError::Baseline)
            );
            assert!(out.is_empty());
        }
    }

    /// A reused `Input` is sized on its first decode and its two lists never move again, whatever comes in; after
    /// a refused message it is empty.
    #[test]
    fn a_reused_input_keeps_its_buffers() {
        let mut into = input(0, Vec::new());
        decode_input(&[KIND_INPUT, 0, 0], &mut into).expect("an empty input");
        let sized = |into: &Input| (into.acks.capacity(), into.commands.capacity());
        assert_eq!(sized(&into), (MAX_ACKS, REDUNDANCY_CAP));
        let places = (into.acks.as_ptr(), into.commands.as_ptr());
        let full = input_bytes(&full_input());
        for _ in 0..100 {
            decode_input(&full, &mut into).expect("a full input");
            assert_eq!(into, full_input());
            let cut = decode_input(&full[..full.len() - 1], &mut into);
            assert_eq!(cut, Err(DecodeError::Truncated));
            assert!(into.acks.is_empty() && into.commands.is_empty());
        }
        assert_eq!((into.acks.as_ptr(), into.commands.as_ptr()), places);
        assert_eq!(sized(&into), (MAX_ACKS, REDUNDANCY_CAP));
    }
}
