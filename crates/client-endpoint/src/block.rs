//! The block writer: the bytes the simulation hands the page each tick (ADR 0002 part 5). One buffer, allocated once
//! and never moved, so the Worker reads its place once; every value is written field by field at the place the
//! layout table gives, at a fixed width and little-endian, with no `unsafe`. The block is its header, the server's
//! echo of the player's input, the link's counts, the player's own part, the soldiers' rows and the shots.

use protocol::messages::{
    AimPoint, OtherSoldier, OwnSoldier, OwnWeapon, SOLDIER_AIMING, SOLDIER_ALIVE, SOLDIER_GROUNDED,
    SOLDIER_OCCUPIED, SOLDIER_SPRINT_LOCKED, SOLDIER_SPRINTING, ShotEvent, WEAPON_RELOAD_TRIED,
};
use sim::ids::SoldierId;
use sim::weapon::{self, Weapon};

use crate::endpoint::Readout;
use crate::layout::{self, BLOCK_BYTES, ElementType, LAYOUT_HASH, SHOT_ROWS, SOLDIER_ROWS};

/// Where a field lies in the block: its section's start plus its place in the row (for a section of several rows,
/// in its first row). Taken by name, in constants: a name the table does not hold, or a field of another type than
/// `ty`, stops the build here.
const fn at(section: &str, field: &str, ty: ElementType) -> usize {
    let (Some(start), Some(field)) = (
        layout::section_offset(section),
        layout::field(section, field),
    ) else {
        panic!("the block's layout lacks a section or a field its writer names");
    };
    assert!(field.ty as u8 == ty as u8);
    (start + field.offset) as usize
}

const fn word(section: &str, field: &str) -> usize {
    at(section, field, ElementType::U32)
}

const fn byte(section: &str, field: &str) -> usize {
    at(section, field, ElementType::U8)
}

const fn float(section: &str, field: &str) -> usize {
    at(section, field, ElementType::F32)
}

const TICK: usize = word("header", "tick");
const HASH: usize = word("header", "layout_hash");
const SOLDIER_COUNT: usize = word("header", "soldier_count");
const HELD: usize = word("echo", "held");
const PRESSES: [usize; 4] = [
    word("echo", "presses_0_3"),
    word("echo", "presses_4_7"),
    word("echo", "presses_8_11"),
    word("echo", "presses_12_15"),
];
const SENT: usize = word("link", "sent");
const RECEIVED: usize = word("link", "received");
const REFUSED: usize = word("link", "refused");
const POST_USED: usize = word("link", "post_used");
const OWN_SOLDIER: usize = word("own", "soldier");
const OWN_TEAM: usize = byte("own", "team");
const OWN_STAMINA: usize = byte("own", "stamina");
const OWN_FLAGS: usize = byte("own", "own_flags");
const OWN_GUN: usize = byte("own", "gun");
const OWN_AIM: [usize; 3] = [
    float("own", "aim_x"),
    float("own", "aim_y"),
    float("own", "aim_z"),
];
const OWN_ROUNDS: usize = word("own", "rounds");
const OWN_RELOAD: usize = word("own", "reload");
/// The fields of the soldiers' first row; row `slot` lies `slot` strides further on.
const ROW_ID: usize = word("soldiers", "id");
const ROW_POSITION: [usize; 3] = [
    float("soldiers", "pos_x"),
    float("soldiers", "pos_y"),
    float("soldiers", "pos_z"),
];
const ROW_VELOCITY: [usize; 3] = [
    float("soldiers", "vel_x"),
    float("soldiers", "vel_y"),
    float("soldiers", "vel_z"),
];
const ROW_FACING: [usize; 2] = [float("soldiers", "facing_x"), float("soldiers", "facing_z")];
const ROW_FLAGS: usize = byte("soldiers", "flags");
const ROW_TEAM: usize = byte("soldiers", "team");
const ROW_READY: usize = byte("soldiers", "ready");
const ROW_HEALTH: usize = word("soldiers", "health");
const ROW_STRIDE: usize = match layout::section("soldiers") {
    Some(section) => section.stride as usize,
    None => panic!("the block's layout lacks the soldiers' section"),
};
const SHOT_COUNT: usize = word("header", "shot_count");
/// The fields of the shots' first row; shot `n` lies `n` strides further on.
const SHOT_SHOOTER: usize = word("shots", "shooter");
const SHOT_START: [usize; 3] = [
    float("shots", "start_x"),
    float("shots", "start_y"),
    float("shots", "start_z"),
];
const SHOT_END: [usize; 3] = [
    float("shots", "end_x"),
    float("shots", "end_y"),
    float("shots", "end_z"),
];
const SHOT_GUN: usize = byte("shots", "gun");
const SHOT_STOP: usize = byte("shots", "stop");
const SHOT_HIT: usize = word("shots", "hit");
const SHOT_DAMAGE: usize = word("shots", "damage");
const SHOT_STRIDE: usize = match layout::section("shots") {
    Some(section) => section.stride as usize,
    None => panic!("the block's layout lacks the shots' section"),
};
// Each row's place is a bit of one word (`BlockWriter::rows`).
const _: () = assert!(SOLDIER_ROWS <= u64::BITS);

/// The five flag bits a row shows, each at the wire's own bit: a soldier holds it, he is alive, he stands on
/// something, he sprints, he aims down the sights. The row's other three stay 0, whatever else his state's flags
/// hold: bit 4 is the wire's lock of his sprint, which is the owner's alone to see and never set in a row.
const ROW_FLAG_BITS: u8 =
    SOLDIER_OCCUPIED | SOLDIER_ALIVE | SOLDIER_GROUNDED | SOLDIER_SPRINTING | SOLDIER_AIMING;
/// `own_flags`: his sprint is locked; he holds an aim; the try of the reload under way is used up.
const OWN_SPRINT_LOCKED: u8 = 1;
const OWN_AIM_HELD: u8 = 2;
const OWN_RELOAD_TRIED: u8 = 4;

/// The player's own soldier as the block shows him: his record from the newest snapshot that carried one, and the
/// slot and the team the join gave the player. The slot is his row.
#[derive(Debug, Clone, Copy)]
pub struct Own<'a> {
    pub soldier: &'a OwnSoldier,
    pub slot: u8,
    pub team: u8,
}

/// A stamina as a share of the full bar, 0 to 255: the whole part of 255 times the stamina over the full bar, the
/// stamina held to the full bar first. So 255 only when the bar is full, and 0 when there is no bar to fill.
///
/// Worked out by the eight bits of 255, the highest first, in 64-bit steps: at each bit the share so far doubles,
/// and what is left over doubles and gains the stamina, a whole bar leaving it (and one joining the share) each time
/// it holds one. What is left over stays below the bar and the stamina is at most the bar, so no step overflows,
/// whatever the bar's size; and the product's 128 bits are never made, which keeps the 128-bit routines of the
/// toolchain out of the players' file. A test holds it to the plain 128-bit quotient.
#[must_use]
pub fn stamina_share(stamina: u64, full: u64) -> u8 {
    if full == 0 {
        return 0;
    }
    let held = stamina.min(full);
    let (mut share, mut left) = (0_u8, 0_u64);
    for _ in 0..8 {
        share = share.wrapping_mul(2);
        for gain in [left, held] {
            // `left + gain`, less a whole bar when it holds one: asked as "does `left` reach what the bar lacks".
            let lacks = full.wrapping_sub(gain);
            if left >= lacks {
                left = left.wrapping_sub(lacks);
                share = share.wrapping_add(1);
            } else {
                left = left.wrapping_add(gain);
            }
        }
    }
    share
}

/// Whether his gun is up, for his row's `ready` byte: the simulation's own answer (`sim::weapon::ready`) on his
/// weapon's state as the snapshot brought it and his row's sprint flag. Nothing is worked out here.
fn gun_up(soldier: &OwnSoldier) -> bool {
    let OwnWeapon {
        gun,
        flags,
        cooldown,
        raise,
        ammo,
        reload,
        stowed,
    } = soldier.weapon;
    let state = Weapon {
        gun,
        flags,
        cooldown,
        raise,
        ammo,
        reload,
        stowed,
    };
    weapon::ready(&state, soldier.flags & SOLDIER_SPRINTING != 0)
}

/// The most bytes of padding a writer takes: 1 MiB, sixteen times the largest hand-off reading (64 KiB).
pub const MAX_PAD_BYTES: u32 = 1 << 20;

/// Writes the block into its own buffer.
pub struct BlockWriter {
    bytes: Box<[u8]>,
    byte_len: u32,
    /// The rows the block before held a soldier in, a bit a slot: those this block does not hold are made zero again.
    rows: u64,
    /// How many shot rows the block before held: those past this block's count are made zero again.
    shot_rows: usize,
}

impl BlockWriter {
    /// A writer whose buffer holds the block's sections and `pad_bytes` more bytes, all zero. The padding is for
    /// the hand-off readings, which need blocks of the sizes later sections will have; the game itself passes 0.
    /// `None` when `pad_bytes` is above `MAX_PAD_BYTES`: the number comes from outside, and the buffer is
    /// allocated here.
    #[must_use]
    pub fn new(pad_bytes: u32) -> Option<Self> {
        if pad_bytes > MAX_PAD_BYTES {
            return None;
        }
        let byte_len = BLOCK_BYTES + pad_bytes;
        Some(Self {
            bytes: vec![0; byte_len as usize].into_boxed_slice(),
            byte_len,
            rows: 0,
            shot_rows: 0,
        })
    }

    /// The shots' part of the block: the header's count and one row a shot, in the order given, at most the
    /// section's rows (a caller hands no more; past them none is written). The rows the block before held past this
    /// count are zero again, so a row past the count is always all zero.
    fn write_shots(&mut self, shots: &[ShotEvent]) {
        let shown = shots.len().min(SHOT_ROWS as usize);
        let bytes = &mut self.bytes;
        let put = |bytes: &mut [u8], at: usize, value: u32| {
            bytes[at..at + 4].copy_from_slice(&value.to_le_bytes());
        };
        put(bytes, SHOT_COUNT, u32::try_from(shown).unwrap_or(0));
        for (row, shot) in (0..).step_by(SHOT_STRIDE).zip(&shots[..shown]) {
            let shooter = SoldierId {
                slot: shot.slot,
                generation: shot.generation,
            };
            put(bytes, SHOT_SHOOTER + row, shooter.to_bits());
            let floats =
                (SHOT_START.into_iter().zip(shot.start)).chain(SHOT_END.into_iter().zip(shot.end));
            for (at, bits) in floats {
                put(bytes, at + row, bits);
            }
            bytes[SHOT_GUN + row] = shot.gun;
            bytes[SHOT_STOP + row] = shot.stop;
            let hit = SoldierId {
                slot: shot.hit_slot,
                generation: shot.hit_generation,
            };
            put(bytes, SHOT_HIT + row, hit.to_bits());
            put(bytes, SHOT_DAMAGE + row, u32::from(shot.damage));
        }
        if self.shot_rows > shown {
            let first = SHOT_SHOOTER + shown * SHOT_STRIDE;
            let end = SHOT_SHOOTER + self.shot_rows * SHOT_STRIDE;
            bytes[first..end].fill(0);
        }
        self.shot_rows = shown;
    }

    /// Writes the block for this tick from what the endpoint knows: the tick, then the layout's hash, which the
    /// page checks before it trusts any other offset, the server's echo, the link's counts with `refused` as the
    /// count of refused messages (the caller adds what the other side refused), and the player's own soldier: his
    /// row at his slot and the owner's part, with his stamina as a share of `stamina_full`. A float is written as the
    /// bits the snapshot brought, never worked on; the aim alone is made here, his held aim's whole centimetres over
    /// 100. Before the first snapshot that carries him, and for a slot the block has no row for, there is no row and
    /// the owner's soldier is all ones. Then `others`, the other soldiers the newest snapshot brought, each in the row
    /// of his slot (one of his own slot, or past the block's rows, has none), and the header's count of rows that hold
    /// a soldier; a row no soldier holds any more is zero again. Then `shots`, the shots of the snapshots taken since
    /// the block before (`write_shots`). The padding is never written.
    pub fn write(
        &mut self,
        readout: &Readout,
        refused: u32,
        own: Option<Own>,
        others: &[OtherSoldier],
        stamina_full: u64,
        shots: &[ShotEvent],
    ) {
        let mut put = |at: usize, value: u32| {
            self.bytes[at..at + 4].copy_from_slice(&value.to_le_bytes());
        };
        put(TICK, readout.tick);
        put(HASH, LAYOUT_HASH);
        put(HELD, u32::from(readout.echo_buttons));
        for (at, four) in PRESSES.into_iter().zip(readout.echo_presses.as_chunks().0) {
            put(at, u32::from_le_bytes(*four));
        }
        put(SENT, readout.sent);
        put(RECEIVED, readout.received);
        put(REFUSED, refused);
        put(POST_USED, readout.post_used);
        self.write_shots(shots);

        let own = own.filter(|own| u32::from(own.slot) < SOLDIER_ROWS);
        let own_slot = own.map(|own| u16::from(own.slot));
        let shown = |other: &&OtherSoldier| {
            u32::from(other.slot) < SOLDIER_ROWS && Some(other.slot) != own_slot
        };
        // The rows this block holds, a bit a slot: his and every other soldier's.
        let mut rows = own_slot.map_or(0, |slot| 1_u64 << slot);
        for other in others.iter().filter(shown) {
            rows |= 1 << other.slot;
        }
        // A row the block before held and this one does not holds no soldier any more.
        let gone = self.rows & !rows;
        for slot in (0..SOLDIER_ROWS as usize).filter(|slot| gone >> slot & 1 != 0) {
            let row = slot * ROW_STRIDE;
            self.bytes[ROW_ID + row..ROW_ID + row + ROW_STRIDE].fill(0);
        }
        self.rows = rows;
        for other in others.iter().filter(shown) {
            self.write_other(other);
        }
        let row = own.map(|own| usize::from(own.slot) * ROW_STRIDE);
        let mut put = |at: usize, value: u32| {
            self.bytes[at..at + 4].copy_from_slice(&value.to_le_bytes());
        };
        put(SOLDIER_COUNT, rows.count_ones());
        let (Some(own), Some(row)) = (own, row) else {
            put(OWN_SOLDIER, SoldierId::NONE.to_bits());
            for at in OWN_AIM.into_iter().chain([OWN_ROUNDS, OWN_RELOAD]) {
                put(at, 0);
            }
            for at in [OWN_TEAM, OWN_STAMINA, OWN_FLAGS, OWN_GUN] {
                self.bytes[at] = 0;
            }
            return;
        };
        let soldier = own.soldier;
        let id = SoldierId {
            slot: u16::from(own.slot),
            generation: soldier.generation,
        };
        put(OWN_SOLDIER, id.to_bits());
        put(ROW_ID + row, id.to_bits());
        let floats = (ROW_POSITION.into_iter().zip(soldier.position))
            .chain(ROW_VELOCITY.into_iter().zip(soldier.velocity))
            .chain(ROW_FACING.into_iter().zip(soldier.facing));
        for (at, bits) in floats {
            put(at + row, bits);
        }
        // "No aim yet" never crosses as a number: the bit is clear and the point is zero.
        let held = soldier.aim != AimPoint::NONE;
        let aim = [
            f32::from(soldier.aim.x),
            f32::from(soldier.aim.y),
            f32::from(soldier.aim.z),
        ];
        for (at, cm) in OWN_AIM.into_iter().zip(aim) {
            put(at, if held { (cm / 100.0).to_bits() } else { 0 });
        }
        put(OWN_ROUNDS, u32::from(soldier.weapon.ammo));
        put(OWN_RELOAD, u32::from(soldier.weapon.reload));
        let locked = soldier.flags & SOLDIER_SPRINT_LOCKED != 0;
        let tried = soldier.weapon.flags & WEAPON_RELOAD_TRIED != 0;
        let own_flags = [
            (locked, OWN_SPRINT_LOCKED),
            (held, OWN_AIM_HELD),
            (tried, OWN_RELOAD_TRIED),
        ]
        .into_iter()
        .fold(0, |flags, (set, bit)| if set { flags | bit } else { flags });
        self.bytes[OWN_TEAM] = own.team;
        self.bytes[OWN_STAMINA] = stamina_share(soldier.stamina, stamina_full);
        self.bytes[OWN_FLAGS] = own_flags;
        self.bytes[OWN_GUN] = soldier.weapon.gun;
        self.bytes[ROW_FLAGS + row] = soldier.flags & ROW_FLAG_BITS;
        self.bytes[ROW_TEAM + row] = soldier.team;
        self.bytes[ROW_READY + row] = u8::from(gun_up(soldier));
        let health = u32::from(soldier.health);
        self.bytes[ROW_HEALTH + row..ROW_HEALTH + row + 4].copy_from_slice(&health.to_le_bytes());
    }

    /// Another soldier's row, in the row of his slot (the caller hands only a slot the block has a row for): every
    /// field written, so nothing of the soldier the row held before is left. His speed and his gun are not sent: 0.
    fn write_other(&mut self, other: &OtherSoldier) {
        let row = usize::from(other.slot) * ROW_STRIDE;
        let id = SoldierId {
            slot: other.slot,
            generation: other.generation,
        };
        let mut put = |at: usize, value: u32| {
            self.bytes[at + row..at + row + 4].copy_from_slice(&value.to_le_bytes());
        };
        put(ROW_ID, id.to_bits());
        let floats = (ROW_POSITION.into_iter().zip(other.position))
            .chain(ROW_VELOCITY.into_iter().zip([0; 3]))
            .chain(ROW_FACING.into_iter().zip(other.facing));
        for (at, bits) in floats {
            put(at, bits);
        }
        put(ROW_HEALTH, u32::from(other.health));
        self.bytes[ROW_FLAGS + row] = other.flags & ROW_FLAG_BITS;
        self.bytes[ROW_TEAM + row] = other.team;
        self.bytes[ROW_READY + row] = 0;
    }

    /// The block's bytes. Their address does not change for the life of the writer.
    #[must_use]
    pub fn bytes(&self) -> &[u8] {
        &self.bytes
    }

    /// The block's length in bytes, as a fixed-width number for the Worker.
    #[must_use]
    pub const fn byte_len(&self) -> u32 {
        self.byte_len
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use protocol::messages::SOLDIER_FLAGS;

    /// The game's full stamina bar today, in its units.
    const FULL: u64 = 288_000_000;
    const BYTES: usize = BLOCK_BYTES as usize;

    fn word(writer: &BlockWriter, at: usize) -> u32 {
        let bytes = writer.bytes();
        u32::from_le_bytes([bytes[at], bytes[at + 1], bytes[at + 2], bytes[at + 3]])
    }

    /// A soldier's record, every field its own number: walking, with an aim on the map.
    fn soldier() -> OwnSoldier {
        OwnSoldier {
            generation: 0x0203,
            flags: SOLDIER_OCCUPIED | SOLDIER_ALIVE | SOLDIER_GROUNDED,
            team: 5,
            position: [12.5_f32, 0.55, -7.25].map(f32::to_bits),
            velocity: [-6.3_f32, -0.0, 9.576].map(f32::to_bits),
            stamina: FULL / 2,
            facing: [0.6_f32, -0.8].map(f32::to_bits),
            held_move: [-100, 37],
            aim: AimPoint {
                x: -3_201,
                y: 55,
                z: 2_400,
            },
            pull: [0.125_f32, -0.25].map(f32::to_bits),
            weapon: OwnWeapon {
                gun: 1,
                ammo: 23,
                reload: 4_100,
                ..REST
            },
            health: 4_321,
        }
    }

    /// A weapon at rest: nothing owed, the gun up.
    const REST: OwnWeapon = OwnWeapon {
        gun: 0,
        flags: 0,
        cooldown: 0,
        raise: 0,
        ammo: 0,
        reload: 0,
        stowed: 0,
    };

    fn own(soldier: &OwnSoldier, slot: u8) -> Option<Own<'_>> {
        Some(Own {
            soldier,
            slot,
            team: 2,
        })
    }

    #[test]
    fn every_value_is_written_at_the_table_s_place() {
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        assert_eq!(writer.byte_len(), 4_112);
        assert_eq!(writer.bytes(), [0; BYTES]);
        let mut echo_presses = [0; 16];
        for (counter, value) in echo_presses.iter_mut().zip(1..) {
            *counter = value;
        }
        let readout = Readout {
            tick: 0x0403_0201,
            echo_buttons: 0x8001,
            echo_presses,
            post_used: 77,
            sent: 5,
            received: 6,
            ..Readout::default()
        };
        writer.write(&readout, 9, None, &[], FULL, &[]);
        assert_eq!(writer.bytes()[..4], [0x01, 0x02, 0x03, 0x04]);
        let words: Vec<u32> = (4..56).step_by(4).map(|at| word(&writer, at)).collect();
        // The hash, the count of soldiers and the count of shots; the held buttons and the counters four to a word,
        // button 0 in the lowest byte; sent, received, refused and the post used; then the owner's soldier, all
        // ones while there is none.
        let presses = [0x0403_0201, 0x0807_0605, 0x0C0B_0A09, 0x100F_0E0D];
        let (head, link) = ([LAYOUT_HASH, 0, 0, 0x8001], [5, 6, 9, 77, u32::MAX]);
        assert_eq!(words, [&head[..], &presses, &link].concat());
        // The next tick replaces the last one; with no soldier everything behind the owner's id is zero.
        writer.write(&Readout::default(), 0, None, &[], FULL, &[]);
        assert_eq!(word(&writer, 4), LAYOUT_HASH);
        assert!(writer.bytes()[8..52].iter().all(|byte| *byte == 0));
        assert!(writer.bytes()[56..].iter().all(|byte| *byte == 0));
    }

    /// Netcode-architect's S3 and engine-architect's 6.1, the writer's half: his row lies at his slot and holds his
    /// record's numbers at the layout's places, each float the very bits the snapshot brought (a minus zero keeps
    /// its sign); the header counts him; the owner's part names him by the id his row has, with the join's team,
    /// his stamina's share and his aim in metres, each the centimetres over 100 as an `f32`, bit for bit.
    #[test]
    fn his_row_and_the_owner_s_part_hold_his_record_at_the_layout_s_places() {
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        let soldier = soldier();
        writer.write(&Readout::default(), 0, own(&soldier, 3), &[], FULL, &[]);
        assert_eq!(word(&writer, 8), 1);
        // His id: the slot in the high 16 bits, the generation in the low 16 (`SoldierId::to_bits`).
        let id = 3 << 16 | 0x0203;
        let row = 80 + 3 * 44;
        let floats = |writer: &BlockWriter, at: usize, count: usize| -> Vec<u32> {
            (0..count).map(|part| word(writer, at + 4 * part)).collect()
        };
        assert_eq!((word(&writer, 52), word(&writer, row)), (id, id));
        assert_eq!(floats(&writer, row + 4, 3), soldier.position);
        assert_eq!(floats(&writer, row + 16, 3), soldier.velocity);
        assert_eq!(floats(&writer, row + 28, 2), soldier.facing);
        assert_eq!(word(&writer, row + 20), 0x8000_0000);
        // Flags, his own team, `ready` (he walks with his gun up) and the spare byte; then his health.
        assert_eq!(writer.bytes()[row + 36..row + 40], [0b0111, 5, 1, 0]);
        assert_eq!(word(&writer, row + 40), 4_321);
        // The owner's part: the join's team, half a bar (127 of 255), an aim held and no lock, his gun's rank.
        assert_eq!(writer.bytes()[56..60], [2, 127, 2, 1]);
        let metres = [-32.01_f32, 0.55, 24.0];
        assert_eq!(floats(&writer, 60, 3), metres.map(f32::to_bits));
        assert_eq!(floats(&writer, 60, 3)[0], (-3_201.0_f32 / 100.0).to_bits());
        // His rounds and what is left of his reload.
        assert_eq!([word(&writer, 72), word(&writer, 76)], [23, 4_100]);
        // Every other row is zero, before his and after it.
        assert!(writer.bytes()[80..row].iter().all(|byte| *byte == 0));
        assert!(writer.bytes()[row + 44..].iter().all(|byte| *byte == 0));

        // "No aim yet" never crosses as a number: the bit is clear and the point is zero, never -327.68.
        let unaimed = OwnSoldier {
            aim: AimPoint::NONE,
            ..soldier.clone()
        };
        writer.write(&Readout::default(), 0, own(&unaimed, 3), &[], FULL, &[]);
        assert_eq!(
            (writer.bytes()[58], floats(&writer, 60, 3)),
            (0, vec![0; 3])
        );
        // An aim at the map's origin is an aim: the bit is set and the point is zero.
        let origin = OwnSoldier {
            aim: AimPoint { x: 0, y: 0, z: 0 },
            ..soldier.clone()
        };
        writer.write(&Readout::default(), 0, own(&origin, 3), &[], FULL, &[]);
        assert_eq!(
            (writer.bytes()[58], floats(&writer, 60, 3)),
            (2, vec![0; 3])
        );
    }

    /// The row shows five flag bits and the owner two of them, whatever his state's flags hold, each of the row's at the
    /// wire's own bit: with every set of his state's bits, his sprint's lock among them, the row's bits 4, 6 and 7
    /// are 0, so a locked soldier's row never shows 16, and the lock is the owner's bit 0; the owner's bit 2 is
    /// his reload's used try, 0 here, and bits 3 to 7 are 0. An aiming soldier's row shows 32, locked or not, and the owner's byte does not move with it.
    #[test]
    fn the_row_s_flags_are_the_five_it_names_and_the_lock_is_the_owner_s() {
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        let (mut aiming, mut locked_rows) = (0, 0);
        for flags in (0..=SOLDIER_FLAGS).filter(|flags| flags & SOLDIER_OCCUPIED != 0) {
            let soldier = OwnSoldier { flags, ..soldier() };
            writer.write(&Readout::default(), 0, own(&soldier, 0), &[], FULL, &[]);
            let (row, owner) = (writer.bytes()[80 + 36], writer.bytes()[58]);
            assert_eq!(row, flags & 0b10_1111, "{flags}");
            assert_eq!(row & 0b1101_0000, 0, "{flags}");
            assert_eq!(row & 32 != 0, flags & SOLDIER_AIMING != 0, "{flags}");
            let locked = u8::from(flags & SOLDIER_SPRINT_LOCKED != 0);
            assert_eq!(owner, 2 | locked, "{flags}");
            assert_eq!(owner & 0b1111_1100, 0, "{flags}");
            aiming += u32::from(row & 32 != 0);
            locked_rows += u32::from(locked);
        }
        // Half of the 32 sets of flags aim and half are locked: both cases were met.
        assert_eq!((SOLDIER_AIMING, aiming, locked_rows), (32, 16, 16));
    }

    /// The owner's weapon: his gun's rank, his rounds and the reload's rest at their places over their whole width, and the
    /// used try as the owner's bit 2, which neither the kept click nor the put-away gun's try beside it sets; the put-away
    /// gun's rounds show nowhere; and all four are 0 again with no soldier.
    #[test]
    fn the_owner_s_part_holds_his_gun_his_rounds_his_reload_and_the_used_try() {
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        for (gun, ammo, reload, flags, shown) in [
            (0, 36, 0, 0, 2),
            (1, 0, 5_700, 1, 2),
            (1, 7, 100, 2, 6),
            (0, 7, 100, 5, 2),
            (u8::MAX, u16::MAX, u16::MAX, 7, 6),
        ] {
            let weapon = OwnWeapon {
                gun,
                ammo,
                reload,
                flags,
                stowed: 0x5A5A,
                ..REST
            };
            let soldier = OwnSoldier {
                weapon,
                ..soldier()
            };
            writer.write(&Readout::default(), 0, own(&soldier, 3), &[], FULL, &[]);
            let words = [word(&writer, 72), word(&writer, 76)];
            assert_eq!(words, [ammo, reload].map(u32::from));
            assert_eq!(writer.bytes()[58..60], [shown, gun]);
        }
        writer.write(&Readout::default(), 0, None, &[], FULL, &[]);
        assert!(writer.bytes()[56..].iter().all(|byte| *byte == 0));
    }

    /// The row's `ready` byte: 0 while he sprints and in the wait after a sprint, 1 once the wait is over, and 1 in
    /// the gap between two shots, whatever his weapon's other fields hold. It is the simulation's own answer on the
    /// same state, and no other byte of the block moves with it.
    #[test]
    fn the_ready_byte_is_0_while_he_sprints_and_in_the_wait_and_1_in_the_gap_between_two_shots() {
        const READY: usize = 80 + 3 * 44 + 38;
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        let mut block = |sprinting: bool, weapon: OwnWeapon| {
            let sprint = if sprinting { SOLDIER_SPRINTING } else { 0 };
            let soldier = OwnSoldier {
                flags: soldier().flags | sprint,
                weapon,
                ..soldier()
            };
            writer.write(&Readout::default(), 0, own(&soldier, 3), &[], FULL, &[]);
            let state = Weapon {
                gun: weapon.gun,
                flags: weapon.flags,
                cooldown: weapon.cooldown,
                raise: weapon.raise,
                ammo: weapon.ammo,
                reload: weapon.reload,
                stowed: weapon.stowed,
            };
            let ready = writer.bytes()[READY];
            assert_eq!(ready, u8::from(weapon::ready(&state, sprinting)));
            (ready, writer.bytes().to_vec())
        };
        let waiting = |raise: u16| OwnWeapon { raise, ..REST };
        let in_gap = |cooldown: u16| OwnWeapon { cooldown, ..REST };
        let busy = OwnWeapon {
            gun: 255,
            flags: 1,
            cooldown: 65_535,
            raise: 0,
            ammo: 65_535,
            reload: 65_535,
            stowed: 65_535,
        };
        // He walks with his gun up; he sprints (the sprinting tick has set the wait, or a made state has not).
        let (up, walking) = block(false, REST);
        assert_eq!(
            (up, block(true, REST).0, block(true, waiting(700)).0),
            (1, 0, 0)
        );
        // The wait after a sprint, to its last unit; then it is over.
        let waits = [700, 600, 101, 100, 1].map(|raise| block(false, waiting(raise)).0);
        assert_eq!((waits, block(false, waiting(0)).0), ([0; 5], 1));
        // The gap between two shots, a kept click, rounds and a reload: the gun stays ready; sprinting, it is down.
        let gaps = [270, 170, 1, 65_535].map(|cooldown| block(false, in_gap(cooldown)).0);
        assert_eq!(
            (gaps, block(false, busy).0, block(true, busy).0),
            ([1; 4], 1, 0)
        );
        // Only the one byte moved between a gun that is up and one in its wait.
        let (down, mut waited) = block(false, waiting(300));
        assert_eq!(down, 0);
        waited[READY] = 1;
        assert_eq!(waited, walking);
    }

    /// The stamina's share: the whole part of 255 times the stamina over the full bar. 0 when it is empty and when
    /// there is no bar, 255 only when it is full, never above, and no number is too large for it.
    #[test]
    fn the_stamina_s_share_is_255_only_at_a_full_bar() {
        assert_eq!(stamina_share(0, FULL), 0);
        assert_eq!(stamina_share(FULL, FULL), 255);
        assert_eq!(stamina_share(FULL - 1, FULL), 254);
        assert_eq!(stamina_share(FULL / 2, FULL), 127);
        // One unit short of the next share, and the unit that reaches it: 288,000,000 / 255 is 1,129,411.76.
        assert_eq!(
            (
                stamina_share(1_129_411, FULL),
                stamina_share(1_129_412, FULL)
            ),
            (0, 1)
        );
        // Past the full bar counts as full; with no bar there is no share.
        assert_eq!(stamina_share(FULL + 1, FULL), 255);
        assert_eq!(stamina_share(u64::MAX, FULL), 255);
        assert_eq!((stamina_share(0, 0), stamina_share(7, 0)), (0, 0));
        // The largest numbers there are: 255 times the stamina does not fit a `u64`.
        assert_eq!(stamina_share(u64::MAX, u64::MAX), 255);
        assert_eq!(stamina_share(u64::MAX - 1, u64::MAX), 254);
        assert_eq!(stamina_share(u64::MAX / 2, u64::MAX), 127);
        assert_eq!(stamina_share(1, u64::MAX), 0);
        // It never goes down as the stamina goes up.
        let mut last = 0;
        for stamina in (0..=FULL).step_by(99_991) {
            let share = stamina_share(stamina, FULL);
            assert!(share >= last, "{stamina}");
            last = share;
        }
        // It is the plain quotient, made here with the 128 bits the function itself never makes: on bars of every
        // size (a bar of 1, bars around each power of two, the largest) with staminas at their ends, at each
        // share's edge and anywhere, 2 million pairs from a fixed stream.
        let plain = |stamina: u64, full: u64| -> u8 {
            let held = u128::from(stamina.min(full));
            let share = (held * 255).checked_div(u128::from(full)).unwrap_or(0);
            u8::try_from(share).expect("at most 255")
        };
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = || {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            state
        };
        let mut seen = [false; 256];
        for round in 0..2_000_000_u32 {
            let bar = match round % 4 {
                0 => next(),
                1 => (1_u64 << (next() % 64))
                    .wrapping_add(next() % 5)
                    .wrapping_sub(2),
                2 => next() >> (next() % 64),
                _ => [1, 2, 254, 255, 256, FULL, u64::MAX, u64::MAX - 1][next() as usize % 8],
            };
            let stamina = match round % 3 {
                0 => next(),
                1 => next() % bar.max(1),
                _ => {
                    // Around the edge of a share: the bar times a share over 255, give or take a unit.
                    let edge = u128::from(bar) * u128::from(next() % 256) / 255;
                    (edge as u64).wrapping_add(next() % 3).wrapping_sub(1)
                }
            };
            let share = stamina_share(stamina, bar);
            assert_eq!(share, plain(stamina, bar), "{stamina} of {bar}");
            seen[usize::from(share)] = true;
        }
        assert!(
            seen.iter().all(|seen| *seen),
            "every share from 0 to 255 came by"
        );
    }

    /// A row he no longer holds is zero again: in another slot his old row is cleared, and with no soldier, or with a
    /// slot the block has no row for (a room that lies about the slot), there is no row, the count is 0 and the
    /// owner's soldier is all ones. The last row is a row like the others.
    #[test]
    fn a_row_he_left_is_zero_again_and_a_slot_past_the_rows_writes_none() {
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        let soldier = soldier();
        let rows = |writer: &BlockWriter| -> Vec<usize> {
            let held = |row: &usize| writer.bytes()[80 + 44 * row..124 + 44 * row] != [0; 44];
            (0..48).filter(held).collect()
        };
        writer.write(&Readout::default(), 0, own(&soldier, 3), &[], FULL, &[]);
        assert_eq!(rows(&writer), [3]);
        writer.write(&Readout::default(), 0, own(&soldier, 47), &[], FULL, &[]);
        assert_eq!((rows(&writer), word(&writer, 8)), (vec![47], 1));
        assert_eq!(word(&writer, 52), 47 << 16 | 0x0203);
        for slot in [48, 49, 255] {
            writer.write(&Readout::default(), 0, own(&soldier, 3), &[], FULL, &[]);
            writer.write(&Readout::default(), 0, own(&soldier, slot), &[], FULL, &[]);
            assert_eq!((rows(&writer), word(&writer, 8)), (vec![], 0), "{slot}");
            assert_eq!(word(&writer, 52), u32::MAX);
            assert!(writer.bytes()[56..].iter().all(|byte| *byte == 0));
        }
        writer.write(&Readout::default(), 0, own(&soldier, 0), &[], FULL, &[]);
        writer.write(&Readout::default(), 0, None, &[], FULL, &[]);
        assert_eq!((rows(&writer), word(&writer, 8)), (vec![], 0));
        assert!(writer.bytes()[56..].iter().all(|byte| *byte == 0));
    }

    /// Every soldier the snapshot brought has his row (the dummy and the hit closes lane 1's D2): another soldier's
    /// row at his slot holds his id, feet, facing, flags (never the sprint's lock) and team as the record brought
    /// them, his health, and 0 for his speed and his `ready`; the header counts every row. A record in the player's
    /// own slot, or past the block's rows, has none. A row no soldier holds any more is zero again.
    #[test]
    fn every_soldier_the_snapshot_brought_has_his_row() {
        let mut writer = BlockWriter::new(0).expect("no padding is allowed");
        let other = |slot: u16| OtherSoldier {
            slot,
            generation: 0x0100 + slot,
            flags: SOLDIER_OCCUPIED | SOLDIER_ALIVE | SOLDIER_GROUNDED | SOLDIER_SPRINT_LOCKED,
            team: 1,
            position: [10.5_f32 + f32::from(slot), 0.0, -2.25].map(f32::to_bits),
            facing: [-1.0_f32, -0.0].map(f32::to_bits),
            health: 10_000 - slot,
        };
        let soldier = soldier();
        let row = |slot: usize| 80 + slot * 44;
        let held = |writer: &BlockWriter| -> Vec<usize> {
            let held = |slot: &usize| writer.bytes()[row(*slot)..row(*slot) + 44] != [0; 44];
            (0..48).filter(held).collect()
        };
        let all = [other(1), other(3), other(5), other(47), other(48)];
        writer.write(&Readout::default(), 0, own(&soldier, 3), &all, FULL, &[]);
        assert_eq!((held(&writer), word(&writer, 8)), (vec![1, 3, 5, 47], 4));
        // His own row is his: the record in his slot has none.
        assert_eq!(word(&writer, row(3)), 3 << 16 | 0x0203);
        for slot in [1_u16, 5, 47] {
            let at = row(usize::from(slot));
            let sent = other(slot);
            let words: Vec<u32> = (0..11).map(|k| word(&writer, at + 4 * k)).collect();
            let id = u32::from(slot) << 16 | u32::from(sent.generation);
            let floats = [&sent.position[..], &[0; 3], &sent.facing].concat();
            assert_eq!(words[..9], [&[id][..], &floats].concat()[..], "{slot}");
            assert_eq!(
                writer.bytes()[at + 36..at + 40],
                [0b0111, 1, 0, 0],
                "{slot}"
            );
            assert_eq!(words[10], u32::from(sent.health), "{slot}");
        }
        // Two leave and one stays: their rows are zero again, his is kept.
        writer.write(
            &Readout::default(),
            0,
            own(&soldier, 3),
            &[other(5)],
            FULL,
            &[],
        );
        assert_eq!((held(&writer), word(&writer, 8)), (vec![3, 5], 2));
        // With no soldier of his, the others' rows stand alone.
        writer.write(&Readout::default(), 0, None, &[other(0)], FULL, &[]);
        assert_eq!((held(&writer), word(&writer, 8)), (vec![0], 1));
        assert_eq!(word(&writer, 52), u32::MAX);
    }

    #[test]
    fn the_padding_stays_zero_and_the_buffer_never_moves() {
        let mut writer = BlockWriter::new(1024).expect("1 KiB of padding is allowed");
        assert_eq!(writer.byte_len(), 4_112 + 1024);
        assert_eq!(writer.bytes().len(), BYTES + 1024);
        let place = writer.bytes().as_ptr();
        let full = Readout {
            echo_buttons: u16::MAX,
            echo_presses: [0xFF; 16],
            post_used: u32::MAX,
            sent: u32::MAX,
            received: u32::MAX,
            refused: u32::MAX,
            ..Readout::default()
        };
        let soldier = soldier();
        for tick in [0, 1, u32::MAX] {
            // His row is the last one: the bytes next to the padding.
            writer.write(
                &Readout { tick, ..full },
                u32::MAX,
                own(&soldier, 47),
                &[],
                FULL,
                &[],
            );
            assert_eq!(word(&writer, 0), tick);
            assert!(writer.bytes()[BYTES..].iter().all(|byte| *byte == 0));
            assert_eq!(writer.bytes().as_ptr(), place);
        }
    }

    #[test]
    fn padding_above_the_cap_is_refused() {
        assert!(BlockWriter::new(MAX_PAD_BYTES).is_some());
        assert!(BlockWriter::new(MAX_PAD_BYTES + 1).is_none());
        assert!(BlockWriter::new(u32::MAX).is_none());
    }

    /// A made shot: every field its own number, the floats' bits as they came (a minus zero among them).
    fn shot(at: u16) -> ShotEvent {
        ShotEvent {
            slot: at,
            generation: 0x0100 + at,
            gun: 2,
            stop: 3,
            start: [0x4120_0000 + u32::from(at), 0x3FAE_147B, 0x8000_0000],
            end: [0x4248_0000, 0x3FAE_147B, 0xC0A0_0000 - u32::from(at)],
            hit_slot: protocol::messages::NO_HIT,
            hit_generation: protocol::messages::NO_HIT,
            damage: 0,
        }
    }

    /// The shots' section: the header counts them; each row holds its shot at the layout's places, the shooter as a
    /// row's id and the floats by their bits, the two spare bytes zero; a row past the count is all zero, and a block
    /// that holds fewer shots than the one before makes the rows it no longer holds zero again. More than the section
    /// holds is never written past it.
    #[test]
    fn the_shots_are_written_at_the_layout_s_places_and_a_row_past_the_count_is_zero() {
        let section = layout::section_offset("shots").expect("the shots' section") as usize;
        let mut writer = BlockWriter::new(0).expect("no padding");
        let three = [shot(0), shot(1), shot(47)];
        writer.write(&Readout::default(), 0, None, &[], FULL, &three);
        assert_eq!(word(&writer, SHOT_COUNT), 3);
        for (n, sent) in three.iter().enumerate() {
            let row = section + n * SHOT_STRIDE;
            assert_eq!(
                word(&writer, row),
                (u32::from(sent.slot) << 16) | u32::from(sent.generation)
            );
            let floats: Vec<u32> = (0..6).map(|k| word(&writer, row + 4 + 4 * k)).collect();
            assert_eq!(floats, [sent.start, sent.end].concat());
            assert_eq!(writer.bytes()[row + 28..row + 32], [2, 3, 0, 0]);
            // No hit: all ones, and no damage.
            assert_eq!(
                (word(&writer, row + 32), word(&writer, row + 36)),
                (u32::MAX, 0)
            );
        }
        let past = section + 3 * SHOT_STRIDE;
        let end = section + 48 * SHOT_STRIDE;
        assert!(writer.bytes()[past..end].iter().all(|byte| *byte == 0));
        assert_eq!(end, BLOCK_BYTES as usize);
        // One shot, then none: the rows the block before held are zero again.
        writer.write(&Readout::default(), 0, None, &[], FULL, &three[2..]);
        assert_eq!(word(&writer, SHOT_COUNT), 1);
        assert_eq!(word(&writer, section), 47 << 16 | 0x012F);
        assert!(
            writer.bytes()[section + SHOT_STRIDE..end]
                .iter()
                .all(|byte| *byte == 0)
        );
        writer.write(&Readout::default(), 0, None, &[], FULL, &[]);
        assert_eq!(word(&writer, SHOT_COUNT), 0);
        assert!(writer.bytes()[section..end].iter().all(|byte| *byte == 0));
        // The whole section, and more than it holds: 48 written, none past the block's end.
        let many: Vec<ShotEvent> = (0..60).map(shot).collect();
        writer.write(&Readout::default(), 0, None, &[], FULL, &many);
        assert_eq!(word(&writer, SHOT_COUNT), 48);
        assert_eq!(word(&writer, end - SHOT_STRIDE), 47 << 16 | 0x012F);
        assert_eq!(writer.bytes().len(), BLOCK_BYTES as usize);
        // A shot a body stopped: the soldier it hit as a row's id, and the damage.
        let hit = ShotEvent {
            stop: 4,
            hit_slot: 5,
            hit_generation: 2,
            damage: 800,
            ..shot(3)
        };
        writer.write(&Readout::default(), 0, None, &[], FULL, &[hit]);
        assert_eq!(writer.bytes()[section + 29], 4);
        assert_eq!(
            (word(&writer, section + 32), word(&writer, section + 36)),
            (5 << 16 | 2, 800)
        );
    }
}
