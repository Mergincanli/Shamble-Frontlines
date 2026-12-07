# The advisor agent's ruling on step e's design note (2026-12-06, about 21:50 UTC; saved by builder V8 as given)

**Ruling on step e's design note** (advisor agent. I worked from main's advisor.md, which is unchanged since a07158db. Read-only: worktree HEAD 03f7d67d, with d and c2 in the working tree.)

**(d) Overall: APPROVE (build), with the 9 conditions below.** Nothing goes to Mustafa. No point touches a decision of his, the look, a hard constraint, `content/source/` or a kit or gate file. Risk tier 1 (devtools plus a boundary test). No Brave step.

- **E1 APPROVE** (conditions 1, 2). engine-architect-read-4d.md:89-90 asks that "each case's map travels as its document (in the file or a map file beside it)". Putting the scene in the file meets that more directly than the read's sha256 (rust-reviewer-read-4d.md:202). `include_str!` has a precedent at shot.rs:785, and layering.rs:18-25 and :113 watch only room, client-endpoint and sim-wasm. It is the first `include_str!` in devtools/src. The content-worlds writer reads the scene at run time, natively only (tests/static_world.rs:347-348), and the Wasm export can't do that, so keeping one argument justifies it. `.gitattributes` (`eol=lf`) keeps the embedded bytes the same on every checkout.
- **E2 APPROVE** (condition 3). Only `shot_start` (shot.rs:68-70) and `turn` (aim.rs:171) read the rules. At a 0.3 zone `FACING_NEAR` never decides (aim.rs:171), so cases at zone 0 are needed. My f32 emulation, centre (0, 0): 30 cm and (18, 24) cm both give 0x3e99999a, the zone's own bits; 29 cm gives 0x3e947ae1 and 31 cm 0x3e9eb852. So the named keep lines hold. It differs knowingly from engine-architect-read:86-88, which puts the gun height in the header. That difference is correct: the page reads both values from content (:63-64).
- **E3 APPROVE** (condition 4). Confirmed: `ray` draws origins within ±4,600 cm, and the scene runs x -32 to 80. Passing the same numbers keeps `Rng::between`'s stream, and static_world.rs:100-110 proves the file byte for byte.
- **E4 APPROVE.** The writer turns -0.0 into "0" (number.rs:263), a non-canonical text is refused (bundle.rs:109-118), and corners lie on the millimetre grid (map.rs:10, :56; `on_grid` at :378, :394). So no loadable corner narrows to -0. The case moves, it is not cut: step f's world.test lists minus zero (engine-architect-read:112). Minus zero still reaches the vector where it can arrive: the seeded Axis rays carry -0.0 in their directions (world_proofs.rs, `ray`).
- **E5 APPROVE** (condition 5). The read doesn't say where the shadows live (:216-218). One model with one fault per shadow makes each difference traceable to that fault, and assertion (1) proves the no-tree scan before f. This adds a test.
- **E6 APPROVE**, but only with conditions 6 and 7. With them it gives what the read's last line asks (:215-216).
- **E7 APPROVE** (condition 8).

**Conditions**
1. Every `document` world goes through content's loader inside `made()`, loaded from the exact text the file holds. The made map's text comes from `content_proofs::map_file` (content_proofs.rs:453-456). The native test rebuilds each document from its n lines, byte for byte with the final newline, and loads it again.
2. Pin each case kind's fields:
   - ray: 6 input bits; answer none, or cm x y z with hit or ground.
   - shot: feet (3), facing (2), aim cm or none, reach, zone, gun height; answer none, or all eight `ShotPath` fields (shot.rs:48-64).
   - facing: centre (2), facing (2), aim, zone; answer 2 bits.
   - cast: origin, direction, limit; answer none, or shape index and t.
   - Every case line names its world and a unique case name.
   - No answer word may be a NaN's bits: NaN bit patterns are not portable between JS and Wasm, and the writer marks such a line broken. NaN inputs are fine, since each one answers none.
3. Build each case's `Rules` through its own constructor, from a `Movement` with the two f64 fields set (movement.rs:91-92). Don't write the public fields afterwards (rules.rs:82, :84). "Another gun height" stays at or under 1.75 (rules.rs:225); the zone stays within 0 to 2 (movement.rs:55).
4. `world_proofs.rs` is not in row e's file list (delta :196). The commit names the change (`ray`'s new parameter, the visibility of `Rng` and `HEADINGS`) and shows `static-world.txt` unchanged, with its native and boundary tests green.
5. The half-up switch must be `Math.round`'s exact rule: the nearest whole, a tie toward +infinity, the remainder compared exactly as `whole_cm` does (aim.rs:54-60). Never `floor(x + 0.5)`: in f32, 0.49999997 + 0.5 rounds to 1.0, so that shadow would also move the positive "float under a half" line, and "on no positive one" would fail. The f64 shadow uses the header's f32 constants widened to f64.
6. The write path stops with an error before writing if `made()` holds a `broken:` line, and the native test asserts the committed file holds none. Without this, static_world.rs:105-106's pattern writes `made()` as it is, so a broken line would go into the file and pass `check()`. Classes on the counts line are also refused at 0.
7. The tags are one declared list, refused at 0 from that list: each refusal, the lift, each clamp side, each keep, each stop kind, each clause of `on_shape`, and the ties. Where several branches give the same answer (the refusals at aim.rs:87-110, the keeps at :164-171), equal lines prove the model's answers but not its branch order. So for each named case tagged with a refusal or a keep, the test asserts that exactly one of the conditions sharing that answer holds.
8. Check `on_floor` directly with about 5 `floor` lines: an in-box floor aim, one 1 cm up, none, an aim outside the box at the floor's y, and the no-box world. Row f (:197) names `onFloor` among the functions the vector checks. Inside `shot_path`, a missing aim never reaches it (shot.rs:76, via aim.rs:164), and its in-the-box check (aim.rs:152) needs an aim outside the box.
9. Keep the named tables at one case per line. There is no rustfmt.toml, so rustfmt's default width of 100 applies, and a shot row will be split one field per line. Use `#[rustfmt::skip]` (precedent map.rs:53-56) or a text block the module parses; otherwise redo the size estimate.

**(a) Latitude.** Nothing goes beyond a builder's latitude. E1, E2, E4, E5 and E6 are knowing differences from the reads, and each keeps or tightens what the read guards. Record all five in step e's commit message, so f's plan and the close's reviewers (rust-reviewer wrote the spec) judge the file as built. E2 changes what f's cast.test compares to the header (no gun height there); f takes the two values per case.

**(b) What f and j would otherwise have to undo:** conditions 1, 2 and 8. Also, if the UPRIGHT-MARK reply adds a `ShotPath` field (card :53-54), the file's first line becomes `shamble-sights 2`. I found nothing else: the boundary tests run by folder (toolchain.yml:187), so there is no list to edit.

**(c) Size.** The estimate is honest against the projection: 1,120 against the read's 1,090 at 3.3. With 1,669 counted and the rest at 3.3, the whole comes to about 7,730 (card :47-48). The vector file is not counted (count-4c.mjs:25, :30). The weak number was "a line each", which condition 9 fixes. The stop at 1,300 is right as your own tripwire: at 1,300 the whole would be about 7,900, still about 500 under 8,400. The delta's rules still bind beside it:
- the count at each green boundary and the projection before g (:541-546);
- AIM-FIT (b)'s stop at 8,400 counted in the build (:527-529).

No test is cut to fit.

**Not checked:** I ran no build and no test, and the vector does not exist yet. "No answer can be NaN" comes from reading the code, not from a run. The 30 cm and (18, 24) cm equality comes from a Python emulation of f32 with the centre at (0, 0) only.

**Decisions needed:** none.
**For Mustafa:** nothing.
