//! The first message types (ADR 0001, the message table and parts 5 and 6): what each message holds, as plain Rust
//! types. Their first wire form is `codec`'s: whole bytes, every command sent whole; the narrower widths and the
//! delta coding come before online play. A test writes their TypeScript form into `packages/types` (`ts_export`).
//!
//! A field marked "provisional" is open in the decision drafts. What may still move it: how commands are timed at
//! the server (OQ-0001-6), which Slice 3 picks; the netcode proof test's results (OQ-0001-7, R2-XU-OQ4); the
//! definition of the mode hash and the join token's format. A counter (a sequence, a press counter) wraps at its
//! wire width: two values are compared only with `wrap`'s compares, never with `<`.

/// The protocol's version, which a `Join` carries and the room checks. 2: the own soldier's record holds his weapon
/// (70 bytes where version 1 had 60). 3: a snapshot carries the tick's shots. 4 (the dummy and the hit): a shot carries
/// the soldier it hit and the damage it did, the own soldier his health, and a snapshot the other soldiers. 5 (the
/// reload): his weapon's rounds and reload are in use, and a flag bit says that the reload's one try is used up. 6 (the
/// rifle): his weapon holds the rounds of the gun he put away, and a flag bit that its reload's try is used up. 7 (head,
/// body and legs): two more stop kinds, a soldier's head and his legs.
pub const PROTOCOL_VERSION: u16 = 7;

/// The most soldiers a match holds, one a slot (the room ties it to the simulation's table): every slot the wire
/// names lies below it.
pub const MAX_SOLDIERS: usize = 48;

/// The buttons a command has room for: one held bit and one press counter each.
pub const BUTTONS: usize = 16;

/// The most commands one `Input` carries: the newest and its repeats (ADR 0001 part 5: "data, proposed 8"; a
/// constant here until the content data exists).
pub const REDUNDANCY_CAP: usize = 8;

/// The most snapshot acknowledgements one `Input` carries: one per entity group, and there is one group so far.
pub const MAX_ACKS: usize = 4;

/// The longest join token, in bytes. Provisional with the token's format.
pub const MAX_TOKEN_BYTES: usize = 1024;

/// The longest mode id, in bytes of UTF-8.
pub const MAX_MODE_ID_BYTES: usize = 64;

/// Client to room, the first message on the control stream.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Join {
    /// The join token's bytes. Provisional: its format comes with the lobby.
    pub token: Vec<u8>,
    /// Provisional: its width.
    pub protocol_version: u16,
    /// SHA-256 of the content the client loaded (ADR 0005).
    pub content_hash: [u8; 32],
}

/// Room to client, the answer to a `Join` it accepts.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct JoinAccepted {
    /// The player's slot in the room, which is the soldier's index in the simulation (ADR 0004 part 2). Provisional:
    /// its width follows the wire's entity index.
    pub slot: u8,
    /// Provisional: its width.
    pub team: u8,
    /// Provisional: its width, and whether squads are numbered per team or across the room.
    pub squad: u8,
    /// The mode's id; content ids are strings (ADR 0005).
    pub mode_id: String,
    /// Provisional: only ADR 0001's message table names it, and what it hashes is not set.
    pub mode_hash: [u8; 32],
    /// SHA-256 of the content the room runs (ADR 0005).
    pub content_hash: [u8; 32],
    /// The room's tick when it accepted the client.
    pub server_tick: u32,
    /// Ticks per second. The rate is fixed when the game is built (ADR 0004 part 4): the client checks this against
    /// its own and never sets its clock from it. Provisional: its width.
    pub tick_rate_hz: u8,
    /// Snapshots per second, a nominal rate: under pressure the room sends fewer (ADR 0001 part 10), so the client
    /// takes the time between snapshots from their ticks. Provisional: its width.
    pub snapshot_rate_hz: u8,
}

/// Room to client, the answer to a `Join` it refuses.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct JoinRejected {
    pub reason: RejectReason,
}

/// Why a room refused a `Join`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub enum RejectReason {
    /// The client speaks another version of the protocol.
    ProtocolVersion,
    /// The client loaded other content than the room runs.
    ContentHash,
    /// Every slot is taken.
    RoomFull,
}

/// Client to room, every tick: the newest snapshot the client decoded per entity group, and every command the room
/// has not acknowledged yet, up to `REDUNDANCY_CAP` (ADR 0001 part 5).
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Input {
    /// One per entity group the client has decoded a snapshot of.
    pub acks: Vec<SnapshotAck>,
    /// The commands not acknowledged yet, the newest first: each one's sequence number is one below the command
    /// before it (wrapping), and its tick 1 to 255 ticks earlier.
    pub commands: Vec<Command>,
}

/// The newest snapshot the client decoded for one entity group.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct SnapshotAck {
    /// The entity group's index. Provisional: its width.
    pub group: u8,
    /// That snapshot's server tick.
    pub tick: u32,
}

/// One tick of one player's input (ADR 0001 part 5).
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Command {
    /// The tick the command is for.
    pub tick: u32,
    /// Moves forward only and wraps. Provisional: its width (the drafts say 16 bits or narrower).
    pub sequence: u16,
    /// The move vector's x: the move on the map's ground plane, in the map's own axes, `move_x` along +x and `move_y`
    /// along +z (the page turns its keys into them from its camera); the vector's length is at most 1, and a room
    /// refuses a longer one. Provisional: its scale and width.
    pub move_x: i8,
    /// The move vector's y, along the map's +z. Provisional: its scale and width.
    pub move_y: i8,
    /// One bit per button held. Provisional: 16 is a capacity, and the buttons enter with the systems that read them.
    pub buttons: u16,
    /// A press counter per button, so a resent command neither loses nor doubles a press; each wraps. Provisional:
    /// its width.
    pub presses: [u8; BUTTONS],
    /// The world point the player aims at.
    pub aim: AimPoint,
    /// The time the player's view showed when the command was made.
    pub view_time: ViewTime,
}

/// The world point the player aims at (ADR 0001 part 5: "at most 80 bits"). Provisional as a whole: the step of
/// 1 cm and the widths are borrowed from the snapshot encoding of entity positions (part 6, E3); the codec sets them
/// under PM-0001-51. The encoder clamps to the map: E3's height is 12 bits (0 to 40.95 m), and `y` here holds more.
/// x -32,768 with y 0 and z 0 means "no aim in this command" ([`AimPoint::NONE`]): a room takes it without asking the
/// map's bounds, and refuses any other aim outside them.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct AimPoint {
    /// In centimetres. Provisional, as the type says.
    pub x: i16,
    /// Height, in centimetres. Provisional, as the type says; that y is up is fixed by no decision draft yet either.
    pub y: u16,
    /// In centimetres. Provisional, as the type says.
    pub z: i16,
}

impl AimPoint {
    /// No aim in this command: x is its type's least, outside every map's bounds, so no real aim is ever this point.
    pub const NONE: Self = Self {
        x: i16::MIN,
        y: 0,
        z: 0,
    };
}

/// The time the player's view showed: the interpolation tick plus a fraction of a tick.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct ViewTime {
    /// The interpolation tick.
    pub tick: u32,
    /// In 1/65,536 of a tick. Provisional: the simulation's time unit is set with the skeleton.
    pub fraction: u16,
}

/// The receiving player's own part of a snapshot (ADR 0001 part 6's owner-only section). Provisional: so far it is
/// the input the room last applied for the player, which is what the page's key diagram shows and what the client
/// checks its sent presses against; the soldier's own state joins with the soldier.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct OwnState {
    /// One bit per button the room holds as held.
    pub buttons: u16,
    /// The press counter per button, as the room last applied it; each wraps.
    pub presses: [u8; BUTTONS],
}

/// The flag bits of a soldier's row, as the wire carries them: the simulation's own (the room ties the two lists).
pub const SOLDIER_OCCUPIED: u8 = 1;
pub const SOLDIER_ALIVE: u8 = 2;
pub const SOLDIER_GROUNDED: u8 = 4;
pub const SOLDIER_SPRINTING: u8 = 8;
pub const SOLDIER_SPRINT_LOCKED: u8 = 16;
/// He aims down the sights this tick: not whether he holds an aim point (`OwnSoldier::aim`).
pub const SOLDIER_AIMING: u8 = 32;
/// Every flag bit a soldier's row has.
pub const SOLDIER_FLAGS: u8 = 63;

/// The flag bits of a weapon's state, as the wire carries them: the simulation's own (the room ties the two lists).
/// A click made while the gun could not fire waits for it.
pub const WEAPON_CLICK_KEPT: u8 = 1;
/// The one try to end the reload under way early is used up.
pub const WEAPON_RELOAD_TRIED: u8 = 2;
/// The gun he put away went in a reload whose one try was used up.
pub const WEAPON_STOWED_TRIED: u8 = 4;
/// Every flag bit a weapon's state has.
pub const WEAPON_FLAGS: u8 = 7;

/// The receiving player's own weapon, as his row holds it: the row's twelve bytes before his health, field for field. Whole numbers
/// only. The three timers are in the simulation's time units; what they mean is the simulation's to say
/// (`sim::weapon::Weapon`). A record has a wire form only when no flag bit beyond `WEAPON_FLAGS` is set.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct OwnWeapon {
    /// The gun he holds: its rank among the match's guns.
    pub gun: u8,
    /// The weapon's flag bits (`WEAPON_CLICK_KEPT` and the two beside it).
    pub flags: u8,
    /// Units until his next shot is due; 0 when none is owed.
    pub cooldown: u16,
    /// Units until the gun is up after a sprint; 0 when it is up.
    pub raise: u16,
    /// The rounds in the magazine.
    pub ammo: u16,
    /// Units until the reload under way is over; 0 when none is.
    pub reload: u16,
    /// The rounds in the magazine of the gun he put away; 0 in a match with one gun.
    pub stowed: u16,
}

/// The receiving player's own soldier, as the room's simulation holds his row (ADR 0001 part 4: "sent unquantised"):
/// every field of the row, in the row's own order, so that a client starts from exactly the server's state. A number
/// the simulation holds as an `f32` travels as that number's bits, which keeps this crate to whole numbers. A record
/// has a wire form only when each of those is finite, no flag bit beyond `SOLDIER_FLAGS` is set, the occupied bit is
/// (a soldier that is sent holds a slot) and his weapon has one; the decoder takes no other. When he is down and comes
/// back is the room's alone, and not sent.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct OwnSoldier {
    /// The slot's generation: another one in the same slot means he was placed there, not moved.
    pub generation: u16,
    /// The row's flag bits (`SOLDIER_OCCUPIED` and the five beside it).
    pub flags: u8,
    pub team: u8,
    /// The feet in metres, x, y, z: the bits of three `f32`.
    pub position: [u32; 3],
    /// In metres a second, x, y, z: the bits of three `f32`.
    pub velocity: [u32; 3],
    /// In whole units of the simulation's stamina.
    pub stamina: u64,
    /// The direction he faces across the map, x then z: the bits of two `f32`.
    pub facing: [u32; 2],
    /// The move the last command held, x then y.
    pub held_move: [i8; 2],
    /// The aim the last command with a real aim held: "no aim" ([`AimPoint::NONE`]) until one does.
    pub aim: AimPoint,
    /// What is left of the pull onto a step, x then z: the bits of two `f32`.
    pub pull: [u32; 2],
    /// His weapon's state.
    pub weapon: OwnWeapon,
    /// In hundredths of a point (the simulation's `health::hundredths`): a hit takes its damage from it, and at 0 he
    /// falls.
    pub health: u16,
}

/// The most shots one snapshot carries: a soldier fires at most one a tick.
pub const MAX_SHOTS: usize = MAX_SOLDIERS;

/// What stopped a shot, as the wire carries it: the simulation's own (the room ties the two lists). Nothing (a cast
/// with no number: the shot ends where it starts), the end of its reach, the map's floor, a shape, a soldier: his body,
/// his head or his legs. Whoever asks "a soldier?" asks `shot_stop_is_soldier`.
pub const SHOT_STOP_NONE: u8 = 0;
pub const SHOT_STOP_REACH: u8 = 1;
pub const SHOT_STOP_FLOOR: u8 = 2;
pub const SHOT_STOP_SHAPE: u8 = 3;
pub const SHOT_STOP_SOLDIER: u8 = 4;
pub const SHOT_STOP_HEAD: u8 = 5;
pub const SHOT_STOP_LEGS: u8 = 6;
/// The last stop kind: a decoder refuses any above it.
pub const SHOT_STOP_MOST: u8 = 6;

/// Whether a stop kind is a soldier's, whatever part of him the shot hit: such a shot names him and its damage.
#[must_use]
pub const fn shot_stop_is_soldier(stop: u8) -> bool {
    matches!(stop, SHOT_STOP_SOLDIER | SHOT_STOP_HEAD | SHOT_STOP_LEGS)
}

/// The slot and the generation of the soldier a shot hit when it hit none (the simulation's `SoldierId::NONE`).
pub const NO_HIT: u16 = u16::MAX;

/// One shot of the tick a snapshot is of (ADR 0004 part 19's event list, the shots' part): who fired it (his slot
/// and the slot's generation), the gun, what stopped it (`SHOT_STOP_*`), where it started and stopped, x, y, z in
/// metres, each the bits of an `f32`, unquantised (Slice 3 codes the event section for the network), and the soldier
/// it hit with the damage it did, in hundredths of a point. A shot has a wire form only when its stop kind is one of
/// the seven, its six numbers are finite, and it names a hit exactly when a soldier stopped it: then a slot within the
/// match, and otherwise `NO_HIT` twice and no damage.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct ShotEvent {
    pub slot: u16,
    pub generation: u16,
    pub gun: u8,
    pub stop: u8,
    pub start: [u32; 3],
    pub end: [u32; 3],
    pub hit_slot: u16,
    pub hit_generation: u16,
    pub damage: u16,
}

impl ShotEvent {
    /// No shot: no hit, and every other field zero; the rows of a snapshot's list past its count.
    pub const NONE: Self = Self {
        slot: 0,
        generation: 0,
        gun: 0,
        stop: SHOT_STOP_NONE,
        start: [0; 3],
        end: [0; 3],
        hit_slot: NO_HIT,
        hit_generation: NO_HIT,
        damage: 0,
    };
}

/// The most other soldiers one snapshot carries: every soldier of a match but the one it is sent to.
pub const MAX_OTHERS: usize = MAX_SOLDIERS - 1;

/// Another soldier than the receiving player's own, as the room's simulation holds his row: what a client draws him
/// from and no more (the advisor agent's condition 21 on the dummy's plan). His slot and its generation, his flags but
/// the sprint lock (his own to know), his team, his feet and his facing (the bits of `f32`, unquantised: Slice 3 codes
/// the section for the network) and his health. A record has a wire form only when its slot lies within the match,
/// its flags hold the occupied bit and no bit beyond `SOLDIER_FLAGS` nor the sprint lock, and its five numbers are
/// finite; the decoder takes no other.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct OtherSoldier {
    pub slot: u16,
    pub generation: u16,
    pub flags: u8,
    pub team: u8,
    pub position: [u32; 3],
    pub facing: [u32; 2],
    pub health: u16,
}

impl OtherSoldier {
    /// No soldier: every field zero; the rows of a snapshot's list past its count.
    pub const NONE: Self = Self {
        slot: 0,
        generation: 0,
        flags: 0,
        team: 0,
        position: [0; 3],
        facing: [0; 2],
        health: 0,
    };
}

/// Room to client, every tick: the snapshot's header (ADR 0001 part 6), the receiving player's own part, his own
/// soldier, the tick's shots and the other soldiers. Its other sections enter with the data they hold.
#[derive(Debug, Clone, PartialEq, Eq)]
#[cfg_attr(test, derive(ts_rs::TS))]
pub struct Snapshot {
    /// The full 32-bit server tick; the wire's other ticks are 16-bit offsets from it.
    pub server_tick: u32,
    /// The tick of the snapshot this one is a delta against; none when it is coded against the defaults.
    pub baseline_tick: Option<u32>,
    /// The sequence of the newest command the room received, which ends its repeats; none before the first.
    /// Provisional: its form (a sequence or a tick) and its width.
    pub newest_command_received: Option<u16>,
    /// The sequence of the last command the room ran, where the client's replay starts; none before the first.
    /// Provisional: its form (a sequence or a tick) and its width.
    pub last_processed_command: Option<u16>,
    /// The entity group this datagram holds. Provisional: its width.
    pub group: u8,
    /// The receiving player's own part; none before the room has a player in that slot.
    pub own: Option<OwnState>,
    /// The receiving player's own soldier; none when the snapshot brings none.
    pub soldier: Option<OwnSoldier>,
    /// The tick's shots, the first `shot_count` of them, in slot order (the event section's shots), and
    /// `ShotEvent::NONE` past them. A fixed array, so a snapshot is made and read with no allocation.
    #[cfg_attr(test, ts(as = "Vec<ShotEvent>"))]
    pub shots: [ShotEvent; MAX_SHOTS],
    pub shot_count: u8,
    /// The other soldiers, the first `other_count` of them, their slots rising, and `OtherSoldier::NONE` past them;
    /// never the receiving player's own, whose part is `soldier`. A fixed array, as the shots are.
    #[cfg_attr(test, ts(as = "Vec<OtherSoldier>"))]
    pub others: [OtherSoldier; MAX_OTHERS],
    pub other_count: u8,
}
