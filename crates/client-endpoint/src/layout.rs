//! The layout table of the output block and its hash (ADR 0002 part 5). The block is the bytes the simulation writes
//! for the page each tick: a header, then sections of fixed-size rows. This table is its one description: the block
//! writer takes its offsets from it, a test prints it as TypeScript into `packages/types` (`layout_ts`), and the
//! page refuses a block whose header carries another `LAYOUT_HASH`.

/// The element type of a field. A variant enters with its first use.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ElementType {
    /// One byte, unsigned.
    U8,
    /// Four bytes, unsigned, little-endian.
    U32,
    /// Four bytes: a single-precision float, little-endian.
    F32,
}

impl ElementType {
    /// The name in the generated TypeScript and in the hash's byte stream.
    #[must_use]
    pub const fn name(self) -> &'static str {
        match self {
            Self::U8 => "u8",
            Self::U32 => "u32",
            Self::F32 => "f32",
        }
    }

    /// The size in bytes. A field's offset is a multiple of it.
    #[must_use]
    pub const fn size(self) -> u32 {
        match self {
            Self::U8 => 1,
            Self::U32 | Self::F32 => 4,
        }
    }
}

/// One value of a row: its name, its type and its offset in bytes from the row's start.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Field {
    /// The field's name, unique in its section: lower-case letters, digits and `_`, a letter first.
    pub name: &'static str,
    /// Its element type.
    pub ty: ElementType,
    /// Its offset in bytes from the row's start, a multiple of its type's size.
    pub offset: u32,
}

/// One section of the block: `rows` rows of `stride` bytes, each holding `fields`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Section {
    /// The section's name, unique in the table, formed like a field's name.
    pub name: &'static str,
    /// The size of one row in bytes, a multiple of the section's largest field.
    pub stride: u32,
    /// How many rows the section holds, one or more: the block always holds them all, used or not.
    pub rows: u32,
    /// The row's fields; none overlaps another.
    pub fields: &'static [Field],
}

impl Section {
    /// The alignment of the section's rows in bytes: the size of its largest field, or 1 when it has none. A
    /// section starts at a multiple of it and its stride is a multiple of it, so the page's typed-array views bind
    /// with no copy (ADR 0002 part 5).
    #[must_use]
    pub const fn align(self) -> u32 {
        let mut align = 1;
        let mut f = 0;
        while f < self.fields.len() {
            let size = self.fields[f].ty.size();
            if size > align {
                align = size;
            }
            f += 1;
        }
        align
    }
}

/// The block's sections, in the order they are written. The header is first and has one row; `tick` at 0 and
/// `layout_hash` at 4 never move, because the page reads the hash before it trusts any other offset. Each entity
/// section adds its row count to the header when it enters: `soldier_count` is how many rows of `soldiers` hold a
/// soldier (0 until the first snapshot that carries one).
///
/// `echo` is the input the local server last applied for this player, as its snapshot carried it back: the held
/// buttons, and the 16 press counters packed four to a word (button `k` in byte `k % 4` of word `k / 4`), as the
/// page posts them. `link` is the endpoint's count of messages sent, received and refused (by either side, in
/// local play), and the number of the page's post from which the last command the server ran was built.
///
/// `own` is the receiving player's own part. `soldier` is his soldier's id (as a row's `id`), all ones until the
/// first snapshot that carries him; `team` the team the join gave him; `stamina` his share of a full bar, 0 to 255,
/// 255 only when it is full; `own_flags` bit 0 says his sprint is locked (his stamina ran out and is not back at its
/// share), bit 1 that he holds an aim: only then are `aim_x`, `aim_y` and `aim_z` that point, in metres; while he
/// holds none they are 0; bit 2 that the one try to end the reload under way early is used up. `rounds` is how many
/// rounds his gun holds, and `reload` what is left of the reload under way in the simulation's time units, 3,000 a
/// second: 0 when none is. `gun` is the rank of the gun he holds among the match's guns, 0 the one he starts with.
///
/// `soldiers` has one row per slot of the match, the row's number the slot; a row with no soldier is all zero. Every
/// soldier the newest snapshot brought has his row: the player's own and the others (the dummy and the hit closes
/// lane 1's D2). `id` is the soldier's id as one number, the slot in the high 16 bits and the generation in the low 16
/// (a new generation in a row means he was placed there, never moved there). `pos` is his feet and `vel` his speed, in
/// metres and metres a second (another soldier's speed is not sent: 0); `facing_x` and `facing_z` are the direction he
/// faces across the map, of length 1, as the simulation holds it bit for bit: a direction, not an angle (whoever draws
/// him turns it into one). `flags`: bit 0 a soldier holds the row, bit 1 he is alive, bit 2 he stands on something,
/// bit 3 he sprints, bit 5 he aims down the sights (the wire's own bits; bit 4, the wire's lock of his sprint, is
/// never set here); the other three are 0. `ready` is 1 while his gun is up, else 0: he does not sprint and the wait
/// after a sprint or a swap is over. The gap between two shots does not count: a gun that fires stays ready between its shots
/// (`sim::weapon::ready`). Another soldier's gun is his own to know: 0. `health` is his health in hundredths of a
/// point; 0 when he is down. The byte at 39 is spare and 0.
///
/// `shots` holds the shots of the snapshots taken since the block before, in the order they came, `shot_count` of
/// them (the header's); a row past the count is all zero. `shooter` is the soldier who fired, as a row's `id`;
/// `start_x` to `start_z` where the shot started and `end_x` to `end_z` where it stopped, in metres, the bits the
/// snapshot brought; `gun` the gun's rank in the match; `stop` what stopped it: 0 nothing (a cast with no number), 1
/// its reach, 2 the floor, 3 a shape, 4 a soldier's body, 5 his head, 6 his legs. The bytes at 30 and 31 are spare and 0. `hit` is the soldier
/// it hit, as a row's `id`, and `damage` the damage it did him, in hundredths of a point; a shot that hit nobody has a
/// `hit` of all ones and a `damage` of 0. Each block's shots are new ones: the page takes them once, from the block
/// they came in.
#[rustfmt::skip]
pub const BLOCK_LAYOUT: &[Section] = &[
    Section { name: "header", stride: 16, rows: 1, fields: &[
        Field { name: "tick",          ty: ElementType::U32, offset: 0 },
        Field { name: "layout_hash",   ty: ElementType::U32, offset: 4 },
        Field { name: "soldier_count", ty: ElementType::U32, offset: 8 },
        Field { name: "shot_count",    ty: ElementType::U32, offset: 12 },
    ] },
    Section { name: "echo", stride: 20, rows: 1, fields: &[
        Field { name: "held",          ty: ElementType::U32, offset: 0 },
        Field { name: "presses_0_3",   ty: ElementType::U32, offset: 4 },
        Field { name: "presses_4_7",   ty: ElementType::U32, offset: 8 },
        Field { name: "presses_8_11",  ty: ElementType::U32, offset: 12 },
        Field { name: "presses_12_15", ty: ElementType::U32, offset: 16 },
    ] },
    Section { name: "link", stride: 16, rows: 1, fields: &[
        Field { name: "sent",      ty: ElementType::U32, offset: 0 },
        Field { name: "received",  ty: ElementType::U32, offset: 4 },
        Field { name: "refused",   ty: ElementType::U32, offset: 8 },
        Field { name: "post_used", ty: ElementType::U32, offset: 12 },
    ] },
    Section { name: "own", stride: 28, rows: 1, fields: &[
        Field { name: "soldier",   ty: ElementType::U32, offset: 0 },
        Field { name: "team",      ty: ElementType::U8,  offset: 4 },
        Field { name: "stamina",   ty: ElementType::U8,  offset: 5 },
        Field { name: "own_flags", ty: ElementType::U8,  offset: 6 },
        Field { name: "gun",       ty: ElementType::U8,  offset: 7 },
        Field { name: "aim_x",     ty: ElementType::F32, offset: 8 },
        Field { name: "aim_y",     ty: ElementType::F32, offset: 12 },
        Field { name: "aim_z",     ty: ElementType::F32, offset: 16 },
        Field { name: "rounds",    ty: ElementType::U32, offset: 20 },
        Field { name: "reload",    ty: ElementType::U32, offset: 24 },
    ] },
    Section { name: "soldiers", stride: 44, rows: SOLDIER_ROWS, fields: &[
        Field { name: "id",       ty: ElementType::U32, offset: 0 },
        Field { name: "pos_x",    ty: ElementType::F32, offset: 4 },
        Field { name: "pos_y",    ty: ElementType::F32, offset: 8 },
        Field { name: "pos_z",    ty: ElementType::F32, offset: 12 },
        Field { name: "vel_x",    ty: ElementType::F32, offset: 16 },
        Field { name: "vel_y",    ty: ElementType::F32, offset: 20 },
        Field { name: "vel_z",    ty: ElementType::F32, offset: 24 },
        Field { name: "facing_x", ty: ElementType::F32, offset: 28 },
        Field { name: "facing_z", ty: ElementType::F32, offset: 32 },
        Field { name: "flags",    ty: ElementType::U8,  offset: 36 },
        Field { name: "team",     ty: ElementType::U8,  offset: 37 },
        Field { name: "ready",    ty: ElementType::U8,  offset: 38 },
        Field { name: "health",   ty: ElementType::U32, offset: 40 },
    ] },
    Section { name: "shots", stride: 40, rows: SHOT_ROWS, fields: &[
        Field { name: "shooter", ty: ElementType::U32, offset: 0 },
        Field { name: "start_x", ty: ElementType::F32, offset: 4 },
        Field { name: "start_y", ty: ElementType::F32, offset: 8 },
        Field { name: "start_z", ty: ElementType::F32, offset: 12 },
        Field { name: "end_x",   ty: ElementType::F32, offset: 16 },
        Field { name: "end_y",   ty: ElementType::F32, offset: 20 },
        Field { name: "end_z",   ty: ElementType::F32, offset: 24 },
        Field { name: "gun",     ty: ElementType::U8,  offset: 28 },
        Field { name: "stop",    ty: ElementType::U8,  offset: 29 },
        Field { name: "hit",     ty: ElementType::U32, offset: 32 },
        Field { name: "damage",  ty: ElementType::U32, offset: 36 },
    ] },
];

/// The rows of the `soldiers` section: the soldiers one match holds (`sim::soldiers::MAX_SOLDIERS`).
pub const SOLDIER_ROWS: u32 = {
    assert!(sim::soldiers::MAX_SOLDIERS <= u32::MAX as usize);
    sim::soldiers::MAX_SOLDIERS as u32
};

/// The rows of the `shots` section: the most shots one snapshot carries (`protocol::messages::MAX_SHOTS`).
pub const SHOT_ROWS: u32 = {
    assert!(protocol::messages::MAX_SHOTS <= u32::MAX as usize);
    protocol::messages::MAX_SHOTS as u32
};

/// The hash of `BLOCK_LAYOUT`, written into every block's header and printed into the generated TypeScript.
pub const LAYOUT_HASH: u32 = layout_hash(BLOCK_LAYOUT);

// A block of zero bytes must never pass the page's check.
const _: () = assert!(LAYOUT_HASH != 0);

/// Where a section that starts at `start` ends, which is where the next one starts: its rows times its stride
/// further on. The one place that knows it: the block writer's offsets and the generated TypeScript both come from
/// here.
#[must_use]
pub const fn end_of(section: Section, start: u32) -> u32 {
    // A section starts at a multiple of its alignment, so the page's typed-array views bind with no copy.
    assert!(start.is_multiple_of(section.align()));
    start + section.rows * section.stride
}

/// Where each section of a table starts, in bytes from the block's start, and where the last one ends.
#[must_use]
pub const fn offsets<const N: usize>(sections: &[Section]) -> ([u32; N], u32) {
    assert!(sections.len() == N);
    let (mut starts, mut at, mut s) = ([0; N], 0, 0);
    while s < N {
        starts[s] = at;
        at = end_of(sections[s], at);
        s += 1;
    }
    (starts, at)
}

const OFFSETS: ([u32; BLOCK_LAYOUT.len()], u32) = offsets(BLOCK_LAYOUT);

/// The length of the block's sections together: the block without its padding.
pub const BLOCK_BYTES: u32 = OFFSETS.1;

/// Where the section of `BLOCK_LAYOUT` with this name starts in the block, or `None`.
#[must_use]
pub const fn section_offset(name: &str) -> Option<u32> {
    let mut s = 0;
    while s < BLOCK_LAYOUT.len() {
        if same(BLOCK_LAYOUT[s].name, name) {
            return Some(OFFSETS.0[s]);
        }
        s += 1;
    }
    None
}

/// The section of `BLOCK_LAYOUT` with this name, or `None`. The block writer takes every section through it with
/// `expect` in a `const`, where a name the table does not hold stops the build instead of the match; nothing here
/// can panic at run time.
#[must_use]
pub const fn section(name: &str) -> Option<Section> {
    let mut s = 0;
    while s < BLOCK_LAYOUT.len() {
        if same(BLOCK_LAYOUT[s].name, name) {
            return Some(BLOCK_LAYOUT[s]);
        }
        s += 1;
    }
    None
}

/// The field of that name in that section of `BLOCK_LAYOUT`, or `None`; for the block writer's offsets, as `section`.
#[must_use]
pub const fn field(section_name: &str, field_name: &str) -> Option<Field> {
    let Some(section) = section(section_name) else {
        return None;
    };
    let mut f = 0;
    while f < section.fields.len() {
        if same(section.fields[f].name, field_name) {
            return Some(section.fields[f]);
        }
        f += 1;
    }
    None
}

/// Whether two names are equal, byte for byte; `==` on `str` is not usable in a `const fn`.
const fn same(a: &str, b: &str) -> bool {
    let (a, b) = (a.as_bytes(), b.as_bytes());
    if a.len() != b.len() {
        return false;
    }
    let mut i = 0;
    while i < a.len() {
        if a[i] != b[i] {
            return false;
        }
        i += 1;
    }
    true
}

const FNV_OFFSET_BASIS: u32 = 0x811C_9DC5;
const FNV_PRIME: u32 = 0x0100_0193;
/// The byte in front of each section's bytes in the hashed stream. With it and `FIELD_TAG` the stream reads one way
/// only, so two tables that keep the layout rules (no 0x00 in a name) never give one stream.
const SECTION_TAG: u8 = 0x02;
/// The byte in front of each field's bytes in the hashed stream.
const FIELD_TAG: u8 = 0x01;

/// FNV-1a, 32 bits (RFC 9923), over one byte stream that states every value of the table. Per section: the section
/// tag, its name, 0x00, its stride, its rows; per field: the field tag, its name, 0x00, its type's name, 0x00, its
/// offset. Numbers are `u32`, little-endian. It detects drift between the writer and the page; it is not a security
/// check.
#[must_use]
pub const fn layout_hash(sections: &[Section]) -> u32 {
    let mut hash = FNV_OFFSET_BASIS;
    let mut s = 0;
    while s < sections.len() {
        // Every member is named in these two patterns: one added to the table later does not compile until it is
        // hashed here, or left out here in plain sight.
        let Section {
            name,
            stride,
            rows,
            fields,
        } = sections[s];
        hash = fnv1a(hash, &[SECTION_TAG]);
        hash = fnv1a(hash, name.as_bytes());
        hash = fnv1a(hash, &[0]);
        hash = fnv1a(hash, &stride.to_le_bytes());
        hash = fnv1a(hash, &rows.to_le_bytes());
        let mut f = 0;
        while f < fields.len() {
            let Field { name, ty, offset } = fields[f];
            hash = fnv1a(hash, &[FIELD_TAG]);
            hash = fnv1a(hash, name.as_bytes());
            hash = fnv1a(hash, &[0]);
            hash = fnv1a(hash, ty.name().as_bytes());
            hash = fnv1a(hash, &[0]);
            hash = fnv1a(hash, &offset.to_le_bytes());
            f += 1;
        }
        s += 1;
    }
    hash
}

const fn fnv1a(mut hash: u32, bytes: &[u8]) -> u32 {
    let mut i = 0;
    while i < bytes.len() {
        hash = (hash ^ bytes[i] as u32).wrapping_mul(FNV_PRIME);
        i += 1;
    }
    hash
}

#[cfg(test)]
mod tests {
    use super::ElementType::{F32, U8, U32};
    use super::*;

    const fn field(name: &'static str, ty: ElementType, offset: u32) -> Field {
        Field { name, ty, offset }
    }

    /// A section of one row.
    const fn section(name: &'static str, stride: u32, fields: &'static [Field]) -> Section {
        Section {
            name,
            stride,
            rows: 1,
            fields,
        }
    }

    /// The same section with this many rows.
    const fn of_rows(section: Section, rows: u32) -> Section {
        Section { rows, ..section }
    }

    fn name_is_plain(name: &str) -> bool {
        let mut chars = name.chars();
        chars.next().is_some_and(|c| c.is_ascii_lowercase())
            && chars.all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '_')
    }

    /// The rules every table keeps, or the first one broken. Names are plain (`[a-z][a-z0-9_]*`: no 0x00 for the
    /// hash's stream, and printable as TypeScript property names) and unique; a field sits at a multiple of its size,
    /// inside the row, on no other field; a row's size is a multiple of its largest field, so typed-array views bind.
    fn broken_rule(sections: &[Section]) -> Option<String> {
        for (i, section) in sections.iter().enumerate() {
            let name = section.name;
            if !name_is_plain(name) || sections[..i].iter().any(|other| other.name == name) {
                return Some(format!("section name {name:?} is not plain or not unique"));
            }
            let (stride, align) = (section.stride, section.align());
            if stride == 0 || stride % align != 0 {
                return Some(format!("{name}: stride {stride} is no multiple of {align}"));
            }
            if section.rows == 0 {
                return Some(format!("{name}: it has no row"));
            }
            for (j, field) in section.fields.iter().enumerate() {
                let (own, at, size) = (field.name, field.offset, field.ty.size());
                let earlier = &section.fields[..j];
                if !name_is_plain(own) || earlier.iter().any(|other| other.name == own) {
                    return Some(format!(
                        "{name}: field name {own:?} is not plain or not unique"
                    ));
                }
                // An earlier field's end cannot overflow: it passed this check in its own turn.
                let Some(end) = at.checked_add(size).filter(|end| *end <= stride) else {
                    return Some(format!("{name}.{own}: it ends outside the row"));
                };
                if at % size != 0 {
                    return Some(format!(
                        "{name}.{own}: offset {at} is no multiple of {size}"
                    ));
                }
                let ends = |other: &Field| other.offset + other.ty.size();
                if earlier
                    .iter()
                    .any(|other| at < ends(other) && other.offset < end)
                {
                    return Some(format!("{name}.{own}: it overlaps another field"));
                }
            }
        }
        None
    }

    /// One good table with every element type, its second section of three rows.
    #[rustfmt::skip]
    const GOOD: &[Section] = &[
        section("row", 8, &[field("a", U32, 4), field("b", U8, 0), field("c", U8, 3)]),
        of_rows(section("rows", 8, &[field("a", F32, 0), field("b", U8, 4)]), 3),
    ];
    /// One table per rule, each breaking only that rule.
    #[rustfmt::skip]
    const BAD: &[(&str, &[Section])] = &[
        ("a name with a capital",         &[section("Row", 4, &[])]),
        ("an empty name",                 &[section("row", 4, &[field("", U8, 0)])]),
        ("a section name used twice",     &[section("row", 4, &[]), section("row", 4, &[])]),
        ("a field name used twice",       &[section("row", 4, &[field("a", U8, 0), field("a", U8, 1)])]),
        ("a stride of 0",                 &[section("row", 0, &[])]),
        ("no row",                        &[of_rows(section("row", 4, &[]), 0)]),
        ("an unaligned float",            &[section("row", 8, &[field("a", F32, 2)])]),
        ("a stride off its alignment",    &[section("row", 6, &[field("a", U32, 0)])]),
        ("an unaligned field",            &[section("row", 8, &[field("a", U32, 2)])]),
        ("a field past the row's end",    &[section("row", 4, &[field("a", U8, 4)])]),
        ("an offset past the u32 range",  &[section("row", 8, &[field("a", U32, 0xFFFF_FFFC)])]),
        ("a narrow field on a wide one",  &[section("row", 8, &[field("a", U32, 0), field("b", U8, 3)])]),
        ("a wide field on a narrow one",  &[section("row", 8, &[field("a", U8, 1), field("b", U32, 0)])]),
    ];

    #[test]
    fn layout_rules_hold() {
        assert_eq!(broken_rule(BLOCK_LAYOUT), None);
        let header = BLOCK_LAYOUT
            .first()
            .expect("the block starts with its header");
        assert_eq!(header.name, "header");
        assert_eq!(header.fields.first(), Some(&field("tick", U32, 0)));
        assert_eq!(header.fields.get(1), Some(&field("layout_hash", U32, 4)));

        // The check itself bites.
        assert_eq!(broken_rule(GOOD), None);
        for (what, table) in BAD {
            assert!(broken_rule(table).is_some(), "the rules must refuse {what}");
        }
    }

    const FIRST: Section = section("first", 8, &[field("a", U32, 0), field("b", U8, 4)]);
    const SECOND: Section = section("second", 8, &[field("c", U32, 0)]);
    const BASE: &[Section] = &[FIRST, SECOND];
    /// `BASE` with one thing changed in each table; each is still a table the rules accept.
    #[rustfmt::skip]
    const CHANGED: &[(&str, &[Section])] = &[
        ("section name", &[section("firsu", 8, &[field("a", U32, 0), field("b", U8, 4)]), SECOND]),
        ("stride",       &[section("first", 12, &[field("a", U32, 0), field("b", U8, 4)]), SECOND]),
        ("row count",    &[of_rows(FIRST, 2), SECOND]),
        ("row count of the second section", &[FIRST, of_rows(SECOND, 2)]),
        ("a float for a whole number", &[section("first", 8, &[field("a", F32, 0), field("b", U8, 4)]), SECOND]),
        ("field name",   &[section("first", 8, &[field("a", U32, 0), field("d", U8, 4)]), SECOND]),
        ("field type",   &[section("first", 8, &[field("a", U32, 0), field("b", U32, 4)]), SECOND]),
        ("field offset", &[section("first", 8, &[field("a", U32, 0), field("b", U8, 5)]), SECOND]),
        ("field order",  &[section("first", 8, &[field("b", U8, 4), field("a", U32, 0)]), SECOND]),
        ("field count",  &[section("first", 8, &[field("a", U32, 0), field("b", U8, 4), field("e", U8, 5)]), SECOND]),
        ("field's section", &[
            section("first", 8, &[field("a", U32, 0)]),
            section("second", 8, &[field("b", U8, 4), field("c", U32, 0)]),
        ]),
        ("field in the second section", &[FIRST, section("second", 8, &[field("c", U8, 0)])]),
        ("section order",               &[SECOND, FIRST]),
        ("section count, one more",     &[FIRST, SECOND, section("third", 4, &[])]),
        ("section count, one less",     &[FIRST]),
    ];
    /// Two tables that keep the rules and would give one byte stream without the tag bytes: the second one's
    /// section `b` has a stride and a row count whose eight bytes are the first one's `u8`, 0x00, the offset 0x100
    /// and the `c` of its next field's name.
    #[rustfmt::skip]
    const TAG_PAIR: [&[Section]; 2] = [
        &[section("a", 0xFFFF_FFFF, &[field("b", U8, 0x100), field("cxyz", U8, 0)])],
        &[section("a", 0xFFFF_FFFF, &[]), of_rows(section("b", 0x0000_3875, &[field("xyz", U8, 0)]), 0x6300_0001)],
    ];

    #[test]
    fn hash_covers_every_value() {
        assert_eq!(broken_rule(BASE), None);
        let mut seen = vec![layout_hash(BASE)];
        for (what, table) in CHANGED {
            assert_eq!(broken_rule(table), None, "the table with a changed {what}");
            let hash = layout_hash(table);
            assert!(
                !seen.contains(&hash),
                "a changed {what} must change the hash"
            );
            seen.push(hash);
        }

        // Known answers, from a second implementation of the byte stream this file's doc describes (a script, not
        // this code; it gave the answers of the stream without the rows before it gave these): they hold the
        // function itself still, whatever the block's own table becomes.
        assert_eq!(layout_hash(BASE), 0x5c96_8a8d);
        assert_eq!(layout_hash(&[]), FNV_OFFSET_BASIS);
        for table in TAG_PAIR {
            assert_eq!(broken_rule(table), None);
        }
        assert_eq!(layout_hash(TAG_PAIR[0]), 0xdf17_8262);
        assert_eq!(layout_hash(TAG_PAIR[1]), 0xf024_b003);
        // The block's own table, by a script of the same kind (written from this file's doc; it gives 0xce774043, the
        // reload's table, for the table before the owner's gun): the number the page checks every block against.
        assert_eq!(LAYOUT_HASH, 0xb3ee_1670);
    }

    const EMPTY: Section = section("empty", 4, &[]);
    const BYTES: Section = section("bytes", 2, &[field("a", U8, 0), field("b", U8, 1)]);
    const WIDE_LAST: Section = section("wide_last", 8, &[field("a", U8, 0), field("b", U32, 4)]);

    #[test]
    fn align_is_the_largest_field() {
        assert_eq!(EMPTY.align(), 1);
        assert_eq!(BYTES.align(), 1);
        assert_eq!(GOOD[0].align(), 4);
        assert_eq!(super::section("header").map(Section::align), Some(4));
        // The widest field is not the first one: the answer is the largest size, not the first.
        assert_eq!(WIDE_LAST.align(), 4);
    }

    /// The lookups by name find what the table holds; the tests' own `section` and `field` above build tables, so
    /// the lookups are named by their path here.
    #[test]
    fn lookups_by_name_find_the_table_s_entries() {
        assert_eq!(super::section("header"), Some(BLOCK_LAYOUT[0]));
        assert_eq!(super::field("header", "tick"), Some(field("tick", U32, 0)));
        assert_eq!(
            super::field("header", "layout_hash"),
            Some(field("layout_hash", U32, 4))
        );
        for section in BLOCK_LAYOUT {
            assert_eq!(super::section(section.name), Some(*section));
            for own in section.fields {
                assert_eq!(super::field(section.name, own.name), Some(*own));
            }
        }
        // Each section starts where the one before it ends: a section of several rows ends its rows times its
        // stride further on.
        let starts = [
            "header", "echo", "link", "own", "soldiers", "shots", "links",
        ]
        .map(section_offset);
        assert_eq!(
            starts,
            [
                Some(0),
                Some(16),
                Some(36),
                Some(52),
                Some(80),
                Some(2_192),
                None
            ]
        );
        assert_eq!(
            (SOLDIER_ROWS, SHOT_ROWS, BLOCK_BYTES),
            (48, 48, 80 + 48 * 44 + 48 * 40)
        );
        assert_eq!(BLOCK_BYTES, 4_112);
        assert_eq!(offsets::<2>(BASE), ([0, 8], 16));
        assert_eq!(offsets::<2>(GOOD), ([0, 8], 32));
        assert_eq!(end_of(of_rows(FIRST, 5), 16), 56);
        // A name the table does not hold gives nothing, at run time without a panic.
        assert_eq!(super::section("headers"), None);
        assert_eq!(super::field("header", "ticks"), None);
        assert_eq!(super::field("headers", "tick"), None);
        assert!(same("tick", "tick") && same("", ""));
        assert!(!same("tick", "tics") && !same("tick", "ticks") && !same("ticks", "tick"));
    }

    /// The test values of RFC 9923 for FNV-1a, 32 bits.
    #[test]
    fn fnv1a_matches_rfc_9923() {
        assert_eq!(fnv1a(FNV_OFFSET_BASIS, b""), 0x811c_9dc5);
        assert_eq!(fnv1a(FNV_OFFSET_BASIS, b"a"), 0xe40c_292c);
        assert_eq!(fnv1a(FNV_OFFSET_BASIS, b"foobar"), 0xbf9c_f968);
        // The RFC's fourth string is the only one with bytes above 0x7F.
        assert_eq!(fnv1a(FNV_OFFSET_BASIS, b"Hello!\x01\xFF\xED"), 0xfd9d_3881);
    }
}
