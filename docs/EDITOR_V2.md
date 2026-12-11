# EDITOR V2: the map editor, rebuilt (draft spec)

Written by Mustafa and the Advisor, October 2026. Status tags as in LOOP_V2.md: `[DECIDED]`, `[DEFAULT]` (stands
unless Mustafa vetoes), `[OPEN]`, `[LATER]`. Scope: the **map editor only**. The Character Lab and Anim Lab stay as
they are.
Updated on 2026-11-05 with Mustafa's editor decisions: §3's block dated 2026-11-05, and the pointers to it.
Updated on 2026-11-07 with Mustafa's VFX editor item of 2026-11-06, a future tool after the map features: §7.
Updated on 2026-12-02 with Mustafa's walk on the level tool and his answers of that day, and on 2026-12-03 with his
answers to the five points the walk left open: §0 (version 1, what comes later, what changed since October, and what
is listed for him) and §8 (lane 3's plan for the first build), with dated pointers in §3 to §6. The tool is lane 3's
(his LANE-3, `docs/DECISIONS.md`).

Principle (Mustafa, 2026-11-05), a lean editor: §3, Decided 2026-11-05.

## 0. Since 2 December: version 1, what comes later, and what changed
His walk on the level tool of 2 December, his answers of that day and ROOF, and his answers of 3 December to the five
points the walk left open, stand in `docs/DECISIONS.md` (the LEVEL entries, PLAY-ROUTE, L1-ORDER, CARRY-WHO, ROOF). A
`[DECIDED]` line here quotes, copied by script, either his walk record with its LEVEL codes (his decision, in his
Advisor's wording) or, where it names PLAY-ROUTE, LEVEL-B1-THREE or LEVEL-B5-ROADS, his own messages of 2 and 3
December, or, where it names ROADS-ROOM, VERSION-1 or HELPERS-WHEN, his answer of 4 December (18:06 Amsterdam).
`[OPEN]` is his to answer. Where a line below meets an older one in §1 to §7, 2 December wins (his block of
2 December, item 3); his decisions of 3 and 5 November stand.

**Version 1.**
- `[DECIDED]` (LEVEL-A3, LEVEL-B7) "Editor first: no Blender blockout (A3), no Testlines loader (B7)." "Version 1 is a simple box placer inside the game with "play from here". Blender is for art only, exported as glTF; plants are drawn as copies of one mesh."
- `[DECIDED]` (LEVEL-A10) "First version: building plus "play from here" (A10)." "His own right-click menu ("Play from here"). Sightlines reuse the game's vision check; the balance view comes later."
- `[DECIDED]` (LEVEL-B8, LEVEL-B9) "Mouse first, for him alone, plain but solid (B8). The first level made in it: the tutorial firing range (B9)."
- `[DECIDED]` (PLAY-ROUTE) "The tool gets its own page that starts the real game. No editor code in the game's package, and no copied start-up code."
- How it is built: §8.

**In or near version 1.**
- `[DECIDED]` (LEVEL-A7, LEVEL-B2, LEVEL-B4, LEVEL-B6, LEVEL-C1) "Helpers in or near version 1." "Radial symmetry with 2 to about 6 slices and a draggable, lockable centre (A7). A sightline toggle with a binoculars icon, plus a draggable test pawn (B2). A metrics gym built from live values (B4). A sketch image as see-through underlay; the Blender ghost later (B6). Invisible blocking volumes on a toggle, with an optional automatic edge along water (C1)."
- When each can come: (iii) below, and §8's table.
- The map tools of his record: "Any PNG export can go into the editor's image underlay."

**Decided, with no stage named.**
- `[DECIDED]` (LEVEL-A9) "Buildings are built in the editor (A9)." "Floors, stairs, window and door openings, empty rooms. A Blender art kit swaps in later with one switch; landmarks can be modelled whole."
- `[DECIDED]` (LEVEL-B1) "Base slots rotate at random between allowed spots (B1)." "Three teams by default, two as an option."
- `[DECIDED]` (LEVEL-B1-THREE) "B1: one map carries at most three base setups." "Yeah, it's just three. It's good."
- `[DECIDED]` (LEVEL-A8) "Terrain in steps (A8)."

**Later.**
- `[DECIDED]` (LEVEL-B3, LEVEL-B5) "Later: the travel-time tool (B3), the foliage brush and road splines (B5)." "Travel time: clickable waypoints at real movement speed, one-click delete. A brush like Unreal's foliage painter, each setting with a min and max. Roads switch between smooth curves and 90° corners, like Miro."
- `[DECIDED]` (LEVEL-B5-ROADS) "B5: roads store their type and width in the map file from the start; a road's type can be switched, and a saved type stays editable." "Make sure that they are like toggleable ... options." "When you store ... [a] certain type, that you can just edit them too... that's important."
- An idea, not final (LEVEL-IDEAS-3DEC): "B3: if the balance view later shows high ground and route exposure, keep them as separate views." "Let them be separate though."
- Later too, by the lines above: the balance view (LEVEL-A10), the Blender ghost (LEVEL-B6), the Blender art kit
  (LEVEL-A9).

**What changed since October** (his block's item 4b, each against the line it changes):
- The mirror is optional, and a radial symmetry tool comes beside it (LEVEL-A7): §3 had "mirrored live to the other two
  at 120°", and his plan view and fairness panel of 5 November work under 120° mirroring.
- Sightlines come from the soldier's eyes and reuse the game's vision check (LEVEL-A10, LEVEL-B2): his tool order (5)
  had "sightline checks from the game camera, last, as a balancing tool"; the toggle is now in or near version 1, and
  the balance view comes later.
- Terrain in steps (LEVEL-A8), beside §3's plateaus, ramps, cliff edges and drop-downs.
- Base slots rotate at random between allowed spots (LEVEL-B1), at most three setups a map (LEVEL-B1-THREE): §3 had
  "Bases are assigned per team".
- The image underlay (LEVEL-B6): his trace sketches of 5 November, as a see-through image in the editor.
- Invisible blocking volumes (LEVEL-C1): new.
- The metrics gym from live values (LEVEL-B4): new; his travel-time ruler of 5 November is now the travel-time tool,
  later (LEVEL-B3).
- Version 1 is a box placer with "play from here" (LEVEL-A3, LEVEL-A10): §6's seven build slices give way to §8's cut,
  and §3's Test to version 1's right-click "Play from here".

**(i) `[OPEN]` October lines that no longer fit and that he has not spoken to: listed for him, not decided.**
- §3's snaps to 15° and 45° (the Advisor's `[DEFAULT]`): the game's map file holds boxes and ramps lined up with the
  axes (§8).
- §3's parity and the 107-row inventory (`docs/EDITOR_V1_INVENTORY.md`): written for the legacy editor's retirement;
  version 1 is now a box placer.
- §4's "Smooth with the full Cabana map loaded", and §4's and ADR 0005 CD-4's migration of every v1 map: Cabana and
  the v1 maps are the legacy game's.
- §5's "It still runs by double-clicking editor.html": the v2 game's page does not run from a file
  (`packages/client/index.html:11-14`); OQ-0002-1 is open; §8 assumes the tool is served like the game, and a
  production build without the tool also leaves out OQ-0002-1 (b)'s preview link.
- §5's "Written so it ports cleanly if ADR-002 moves the project to modules": overtaken (ADR 0002 part 11,
  `docs/adr/0002-code-structure-build-toolchain.md:719-721`).
- §1, and §6's steps 0 and 1: the legacy editor's rebuild, its three bugs and its inventory; the legacy game is frozen.
- Beside them, STATUS's questions for the editor's architecture plan, open and none closed here: B1-MODES (LEVEL-A7 and
  LEVEL-B1 bear on it), B1-LEAP (LEVEL-B3 bears on it), the objectives list, the fairness panel's pass rule (on hold by
  his word of 3 December, until the tool works and the first maps exist: LEVEL-OPEN-3DEC), heatmaps and sightlines, and
  quality bars.

**(ii) His decided lines of 3 and 5 November, which stand, and what each waits on.**
- "with bots" (his tool order (2)): bots come with Slice 2.
- "you can keep editing while the match runs" (his tool order (2)): OQ-0005-CD4 is open; even its option (b) applies
  map geometry at the next match (`docs/adr/0005-content-abilities-assets.md:675-676`), so his line is not contradicted.
- "all the basic primitives (cube, sphere, cylinder, plane and the like)", and his plan view's "hexagons, octagons,
  free polygons" (3 November): spheres, cylinders, turned and many-sided shapes wait on a new version of lane 1's map
  kind with changes to the simulation's collision and movement (§8).
- "(3) bot test runs with heatmaps" and "(4) a fairness panel": bots (Slice 2), and objectives in the map file (§8).
- "a travel-time ruler": now the travel-time tool, later (LEVEL-B3).

**(iii) `[DECIDED]` HELPERS-WHEN, listed for him, not asked.** His answer of 4 December (18:06 Amsterdam): "HELPERS-WHEN: (a). As you recommend." (`docs/DECISIONS.md`, HELPERS-WHEN.) Three helpers his record puts in or near version 1 need a
piece the game lacks: the sightline toggle (the game's sight check, with Slice 2's bots), blocking volumes (a new
version of lane 1's map kind), and three, five or six radial slices (turned shapes). (a) Each comes when its piece
does, which orders lane 1's queue: his to order. (b) For three teams, the arms are built by hand, with a check that
keeps their numbers equal: boxes lined up with the axes give no exact 120° copy.

**(iv) `[DECIDED]` ROADS-ROOM, put to him at his go on this plan's pull request.** His answer of 4 December (18:06 Amsterdam): "ROADS-ROOM: (a)." (`docs/DECISIONS.md`, ROADS-ROOM.) His LEVEL-B5-ROADS keeps a road's type
and width in the map file from the start, as his walk brief's lean on B5 had it ("later, but the map file keeps room for
the data from the start"), and today's map file holds no roads (§8). The (a) he took, in its words as #88's text put
it to him and `docs/DECISIONS.md` records them:
"Lane 1 adds the room in the map file's next version, before the tool saves its first real level. Blocking volumes, base slots and objectives need that version anyway."

**(v) `[DECIDED]` VERSION-1, listed for him, not asked.** His answer of 4 December (18:06 Amsterdam): "VERSION-1: (a)." (`docs/DECISIONS.md`, VERSION-1.) His walk brief's A9 asked "what does "draw to build" give in version 1?",
and his record answers with LEVEL-A9's parts (floors, stairs, window and door openings, empty rooms) without the words
"version 1"; its A10 asked "which two of his four must-haves come first?", and the record's "building" is none of the
four. The question, as #88's text put it to him and `docs/DECISIONS.md` records it:
"(whether version 1's building parts are built from boxes and ramps, with drawn outlines later)". The (a) he took, in its words there:
"Yes; drawn outlines come after the fourth tool pull request."

## 1. Why rebuild
- Today, every edit and every undo rebuilds the whole map. That is slow, it leaks, and objects lose their identity
  between rebuilds. It caused the lost shading and doubled trees fixed this week, and likely today's bugs: placed trees
  can't be deleted, rotation does nothing, and the editor lags after a few placements.
- Map data and scene objects are tangled together, and static merging (built for the game's performance) runs while
  editing, where objects need to stay individually selectable.
- The new loop needs tools the old editor never had: three teams, verticality, objectives as data, validation.

## 2. The five architecture rules `[DEFAULT]`
1. **The document is the truth.** A map is plain, versioned JSON. Every entity has a stable ID. Edits change the
   document; nothing else is saved. (Mustafa's stamps, trace sketches, sticky notes and snapshots bear on it: §3,
   Decided 2026-11-05.)
2. **Every edit is a command** with do and undo: add, delete, transform, set a property, or a batch of these. Undo
   reverts one command; it never rebuilds the map. The history has a fixed size limit.
3. **The scene mirrors the document, one entity at a time.** Adding, changing or removing an entity touches only its
   own 3D object, and whatever is removed is disposed. Shared materials and textures are cached and reused, never
   rebuilt per edit.
4. **Edit mode shows real, unmerged objects.** Static merging happens only when you press Test, and in the game.
   Repeated objects (trees, props) may use instancing to stay fast. (Mustafa's tool order (2) bears on it: §3, Decided
   2026-11-05.)
5. **The document layer knows nothing about THREE or the page**, so it can be tested in Node: commands, undo/redo,
   save/load, validation.

## 3. Features
- `[DECIDED]` **Parity:** everything the current map editor does that Mustafa marks "keep" in the inventory (§6, step 1).
  (2026-12-02: listed for him: §0 (i).)
- `[DEFAULT]` New:
  - **Select and transform:** click to select, multi-select, a move/rotate gizmo plus a numeric inspector. Snapping to
    the grid and to 15° / 45° / 90°. Copy, paste, duplicate, delete. (Mustafa decided each object's width, length and
    height, set with drag handles or typed numbers, plus how high it sits, and primitives that snap to gameplay sizes:
    §3, Decided 2026-11-05.) (2026-12-02: the 15° and 45° snaps are listed for him: §0 (i).)
  - **Verticality:** plateaus, ramps, cliff edges and drop-downs. Height is read through brightness, as in the greybox
    rule. Layers can be shown and hidden. (2026-12-02: terrain in steps, LEVEL-A8: §0.)
  - **Three-team symmetry:** build one third of the map and it is mirrored live to the other two at 120°. Bases are
    assigned per team. (Mustafa's plan view and fairness panel work under 120° mirroring: §3, Decided 2026-11-05.)
    (2026-12-02: the mirror is optional and a radial symmetry tool comes beside it, LEVEL-A7; base slots rotate at
    random between allowed spots, LEVEL-B1: §0.)
  - **Objectives as data:** spawns, barracks and terminals, harvest fields (the centre and the safe ones), uplink sites,
    cache spawn points. (Mustafa's tool order (3) and (4), the heatmaps and the fairness panel, read the objectives:
    §3, Decided 2026-11-05.) (2026-11-27: see §14)
  - **Validation panel:** bot reachability (every spawn to every goal), the 6 m gap rule, a symmetry check, and budgets
    (object count, draw calls when merged). (Mustafa's tool order (3) to (5), heatmaps, the fairness panel and
    sightline checks, bear on it: §3, Decided 2026-11-05.)
  - **Test:** play the map with bots instantly, then return to the editor exactly where you were. (Mustafa's tool order
    (2) bears on it: one key drops you in at the cursor with bots, and you can keep editing while the match runs: §3,
    Decided 2026-11-05.) (2026-12-02: version 1's right-click "Play from here", LEVEL-A10; bots come with Slice 2:
    §0.)
- `[LATER]` Enterable structures (interiors), terrain sculpting beyond plateaus and ramps, a prefab library v2.
  (On the prefab library: Mustafa decided instances (stamps), which bear on it: §3, Decided 2026-11-05.)
- **Decided 2026-11-05 (Mustafa, after his talk with the Advisor).** His editor decisions, in his order and in his own
  words, with his marks; the plan view (his B.1 of 2026-11-03) sits after the views line, with its own date:
  - `[DECIDED]` Decided, the tool order: (1) greybox now, art later: you build with blocks, and the same layout swaps to
    real art with one switch, like modular kits; (2) play instantly: one key drops you in at the cursor with bots, and
    you can keep editing while the match runs; (3) bot test runs with heatmaps (where fights and deaths happen, how long
    each team needs to reach each objective); (4) a fairness panel (each team's distance and time to every objective
    under 120° mirroring); (5) sightline checks from the game camera, last, as a balancing tool.
    (2026-12-02: sightlines from the soldier's eyes with the game's vision check, the balance view later, LEVEL-A10 and
    LEVEL-B2; bots with Slice 2: §0.)
  - `[DECIDED]` Decided: all the basic primitives (cube, sphere, cylinder, plane and the like), with one consistent
    scale across the engine. Principles: 1 unit = 1 metre; textures tile in world space (they repeat per metre and never
    stretch); primitives snap to gameplay sizes (exact numbers later, once they can be tested in the editor).
    (2026-12-02: spheres and cylinders wait on a new version of lane 1's map kind with changes to the simulation's
    collision and movement: §0 (ii), §8; worded as §0 (ii) on 2026-12-06, E2.)
  - `[DECIDED]` Decided: every object has width, length and height, set with drag handles or typed numbers, plus how
    high it sits. The old editor lacked this.
  - `[DECIDED]` Decided: the plan view looks straight down, flat (orthographic, like a blueprint); the 3D view flies
    freely; one key shows the real game camera angle.
  - `[DECIDED]` **Mustafa, 2026-11-03 (his B.1):** "Plan view: draw to build". Two views of the same map document side
    by side: a top-down plan where you draw outlines on a grid (lines, rectangles, hexagons, octagons, free polygons),
    and the 3D scene, which builds itself live from the drawing. A drawn outline is a footprint with a height and a kind
    (wall, building, floor, cover, ramp, zone); the kind decides what it becomes, e.g. a building footprint becomes a
    building-kit house with floors and a roof. Anything can be moved, rescaled and reshaped in either view; both stay in
    sync because both read the same document. Works with three-team mirroring (draw in one third; the others follow at
    120°) and with floors. Precedents: Hammer's 2D views, Doom-style sector editors, SketchUp's push-pull. Built with
    Editor v2 (slice 5); no code now. (2026-12-02: the radial tool, LEVEL-A7; its hexagons, octagons and free polygons
    wait on a new version of lane 1's map kind with changes to the simulation's collision and movement: §0 (ii);
    worded as §0 (ii) on 2026-12-06, E2.)
  - `[DECIDED]` Decided: trace sketches (a photo of a paper sketch under the plan view, to draw over); sticky notes on
    the map; snapshots, kept lightweight (they store only what changed). (2026-12-02: the sketch underlay, LEVEL-B6:
    §0.)
  - `[DECIDED]` Decided, lower priority: a travel-time ruler showing metres and seconds, using the game's own movement
    data for soldiers, vehicles and leapers. (2026-12-02: the travel-time tool, later, LEVEL-B3: §0.)
  - `[DECIDED]` Decided: instances (stamps) are an optional, top-level feature with three edit levels: all copies; a
    tagged group (e.g. "room A") for variations and art passes; one copy as an override (like Unity's prefab variants
    and overrides). A stamp can also be a plain, unlinked copy.
  - `[DECIDED]` Principle: a lean, solid editor, planned and built with the same care as the game; no bloat.

## 4. Quality bars `[DEFAULT]`
- Smooth with the full Cabana map loaded, on Mustafa's laptop. (2026-12-02: listed for him: §0 (i).)
- Memory flat across 1,000 edits and undos (a soak test).
- 1,000 random commands undone and redone return a byte-identical document.
- Every v1 map loads through a migration; saving and loading round-trips exactly. (2026-12-02: the migration of the
  v1 maps is listed for him: §0 (i).)

## 5. Constraints
- It still runs by double-clicking editor.html. The player build (index.html) must never load editor code.
  (2026-12-02: the double-click rule is listed for him: §0 (i).)
- Written so it ports cleanly if ADR-002 moves the project to modules. The editor is a natural first module.
  (2026-12-02: listed for him: §0 (i).)

## 6. Order of work (for Claude Code)
(2026-12-02: version 1's build is §8's cut; steps 0 and 1 are listed for him: §0 (i).)
(2026-12-05: version 1 is built now, ahead of SLICE-ORDER's slice 5, by his LANE-3 and L1-ORDER, `docs/DECISIONS.md`.)
0. **Diagnose today's three bugs** (read-only): the root cause of each, with a reproduction, and whether this week's
   PRs caused it. Hotfix only if the fix is small and safe, so the current editor works in the meantime.
1. **Inventory** the current map editor's features. Mustafa marks each one keep, drop or improve.
2. **Architecture plan:** the document schema v2, commands, scene sync, the migration from v1, and the test plan.
3. **Build in slices**, one change-set each, while the old editor stays available until v2 reaches parity:
   1. The document and commands, tested in Node.
   2. Scene sync, selection and transform.
   3. Placement tools: place, delete, rotate, snap.
   4. Save, load and migration.
   5. Verticality.
   6. Symmetry and objectives.
   7. Validation and Test.

Mustafa's tool order and his other editor decisions (§3, Decided 2026-11-05): the architecture plan (step 2) maps them
onto these slices, for his approval. His "slice 5" in the plan view (2026-11-03) is the v2 playable slice 5, "Octopon-3
and Editor v2" (SLICE-ORDER, ADR 0002:34-35), not build slice 5 here.

## 7. A future tool: the VFX editor (after the map features)
(2026-12-07: Shamble VFX, his effects editor, lives in its own repository, github.com/Mergincanli/ShambleVFX (his CHANGE 4 of 2026-11-17, `docs/archive/DECISIONS-to-2026-11-28.md`), by his EDITOR-POINTER (`docs/DECISIONS.md`), with his intent: "The VFX editor is the game's own effects tool: effects are made, tweaked and exported there, then imported into the game, and it makes things easier for VFX people who join later.")
`[LATER]` **A VFX editor**, as a future tool, after Editor v2's map features (Mustafa, 2026-11-06). Decided principles,
design later:
- `[DECIDED]` Essential: the game's punch depends on it. Inspired by Unreal's Niagara (emitters with a stack of modules:
  spawn, velocity, colour over life, size over life, gravity, collision), but without its clutter.
- `[DECIDED]` What you see is what you get: the editor uses the game's own renderer and lighting, and saves the same
  effect data the game loads, triggered by the game's events (hits, blasts, deaths).
- `[DECIDED]` Test in context: trigger a shot or blast in a live preview, from the real game camera, and keep editing
  while it plays.
- `[DECIDED]` Easy to pick up: each effect opens with a few big sliders (size, intensity, colour, duration); the full
  emitter and module stack folds open on request. One clean panel; curves edited inline. Presets to start from (muzzle
  flash, explosion, smoke, sparks).
- `[DECIDED]` Whole impact moments: one asset can bundle particles, sound, camera shake and hit-stop, timed together, so
  punch is authored in one place.
- `[DECIDED]` Faction colours: effects use the same role colour slots as units, so one explosion recolours per faction.
- `[DECIDED]` Cost and quality: each effect shows its cost against a budget, and has quality tiers (Low drops extras but
  stays readable).
- `[DECIDED]` Comic flavour: ink-outlined smoke, impact frames, halftone flashes, onomatopoeia.
- `[DECIDED]` A VFX style guide comes first, from a separate reference study, so the tool fits our look.
- `[DECIDED]` Built to iterate; no bloat.

## 8. The first build's plan (lane 3's)
Lane 3's plan for building version 1 (§0), written on 2 December. No line of it is his decision: his go on the pull
request that brought it approves it as a plan, and with that go he names who builds the tool's first code (his message
of 2 December, evening, item 6). Each piece names the file or test it rests on, read at main f3ffcc73.

**Assumed.** The tool is its own page, served by the zip's small server like the game (OQ-0002-1 (b)). If he keeps the
double-click rule, the first box waits for the boundary spike's mark PM-0002-32
(`docs/adr/0002-code-structure-build-toolchain.md:1305`; the spike decides, then he).

**The tool's folder.** `packages/editor/` (ADR 0002 part 3's `editor` package, with its own page: part 11), and one
test folder, `packages/e2e/tests/editor/`, by the e2e package's rule of one folder per owner
(`packages/e2e/playwright.config.ts:3-5`, `:26-36`; CI type-checks every spec, `.github/workflows/toolchain.yml:194`).
In the package: the page; `src/document/`, the level document and its commands, with no three.js, tested in Node (§2
rule 5); `src/view/`, the plan view and the 3D view; `src/play/`, play from here; the tests. Its `test` script
type-checks the package before its tests, because CI runs every package's `test` (`toolchain.yml:171`) and type-checks
only named folders (`:174-200`); else one CI line, the CI lane's, on his go.

**What lane 1 builds for it, at its first boundary** (his L1-ORDER: right after "Sights", 4d's first pull request, is
merged, and before "The aim line"):
- **L1, the build files:** the new workspace with a stub `packages/editor/package.json`, an empty page and the lockfile
  (the dependency hold: security-auditor); the tool's HTML entry beside the player's (today one Vite build rooted at
  `packages/client`, `packages/client/scripts/build.mjs:256-281`) and the dev server's `fs.allow`
  (`packages/client/vite.config.mjs:111`); a development build writes `editor.html` beside `index.html`, a production
  build none (as the replay files, `build.mjs:283-292`); the build's checks: the tool's sources join the scan for markup
  sinks (`build.mjs:257-259`), no editor chunk is reachable from the player's entry, and no editor file sits in a
  production build (no such check exists today: G8 is the gate v2's). And the one canonical writer
  (`packages/client/src/camera/canonical-text.mjs`) and the grey rule (`greyOf`, `packages/client/src/render/scene.ts`)
  made importable by the tool, never copied. How the entry is built is lane 1's to plan.
- **L2, the game's start-up change:** the game's start-up split so that the tool's page starts the same game on a bundle
  it hands over. The player's page keeps its rule that the bundle is "Never taken from the address, a flag, storage or a
  message" (`packages/client/src/app/content.ts:14`); the hand-over lives in the tool's entry alone. Reviewers:
  engine-architect and security-auditor.
- The sizes below for L1 and L2 are lane 3's estimates, for lane 1 to confirm.

**How a level is saved, never in a second format.** The document is the game's own map file, `shamble-map` version 1
(`crates/content/src/map.rs:24-32`), in canonical form from that one writer. The tool keeps the file's rules as it edits
(the millimetre and centimetre grids, at least 1 cm thick, inside the bounds, 16 spawns, 512 shapes, 64 regions, the id
rule: `map.rs:1-18`, `crates/content/src/json.rs:73-93`). That is a convenience: the game's own loader judges a level
when the game starts on it, never at save or open (Tests, below; ADR 0005 CD-11,
`docs/adr/0005-content-abilities-assets.md:478-489`). (2026-12-06, E1, what is proven: a test ties the tool's limits to
the Rust constants, `packages/editor/src/document/rules.test.ts`, and the seeded run's levels are each taken by the
players' own start, Tests below. The collision tree's depth, `crates/sim/src/collision.rs:38-42`, is the one refusal
the tool's rules do not hold: only the game's start judges it.)
The page runs under a strict policy: the build refuses `createObjectURL` and `blob:` in any script
(`packages/client/scripts/build-checks.mjs:122-127`), and the zip's server sends one policy with every file, `img-src
'self'` among it (`packages/client/serve.mjs:49-51`). So save copies the level's text to the clipboard, else into a box
to select from, as the camera panel's "Copy values" does (`packages/client/src/camera/panel.ts:201-213`); until a
download route is proven, keeping a level means pasting its text into a file of his own. A download by a `data:` link
(the check refuses `data:` only for scripts and the Wasm, `build-checks.mjs:119-121`) is a candidate, untested in Brave.
An underlay image read from a chosen file with `createImageBitmap` and drawn with no URL is proven in Chromium under that
policy (2026-12-10, E4b: the cases "the sketch underlay (E4b)" and "the sketch's file and its rows (E4b)" in
`packages/e2e/tests/editor/tool.spec.ts`) and untested in Brave until he runs it. A route that needs a looser policy is
a lane-1 security change inside L1, read by security-auditor. Open reads a level's text back. No browser storage in
version 1.
A saved level does not enter the game's content in version 1: a test holds `content/` to exactly its four files, the
camera, the test scene, the movement table and the gun (`crates/devtools/tests/content_files.rs:359-386`; three when
this line was first written), and the game plays only the map "test-scene"
(`crates/sim-wasm/src/lib.rs:25-27`: "A mode that names its map comes with a later change-set"). A level, the firing
range of LEVEL-B9 first, enters `content/maps/` with that lane-1 change, sized by lane 1.

**What the map file holds today, against §0 (lane 3's reading).**

| §0's item | Today's map file | What it needs |
|---|---|---|
| boxes; steps (LEVEL-A8); floors, stairs and openings made of boxes (LEVEL-A9); ramps a harvester takes (LEVEL-C3) | fits: boxes and ramps lined up with the axes | nothing |
| spawns; play from here and spawn from here | fits: at most 16 spawns | nothing (the play copy, below) |
| blocking volumes (LEVEL-C1), base slots with at most three setups a map (LEVEL-B1, LEVEL-B1-THREE), roads with their type and width from the start (LEVEL-B5-ROADS; when lane 1 gives them room: ROADS-ROOM, §0 (iv)), water (LEVEL-C1's edge; the map's grounds are street and grass, `map.rs:73`), objectives | none | a new version of lane 1's map kind, as the movement and camera kinds went to version 2 |
| radial copies at 3, 5 or 6 slices (LEVEL-A7); §3's 15° and 45°; spheres, cylinders, many-sided outlines | none: "all axis-aligned: no angle enters the static world" (`map.rs:5`) | a new version of lane 1's map kind, with changes to the simulation's collision and movement in the Rust core (`crates/sim/src/collision.rs:6-13`: our own ray arithmetic on a box's stored corners); no size yet, lane 1's to give. 2 and 4 slices fit today |
| one map for 48 players (LEVEL-C12) with buildings made of boxes | 512 shapes, 16 spawns, a map file of at most 1 MiB; a bundle of at most 16 files and 8 MiB, bounds within the aim's reach of 327.67 m either way (`map.rs:28-32`, `:34-42`, `crates/content/src/bundle.rs:22-25`) | lane 1's look at the caps when a map nears them |

**Play from here and spawn from here.** The Worker takes any bundle in its `start` message
(`packages/sim-worker/src/messages.ts:29`); the local match plays "test-scene" and stands the soldier at the first spawn
by id in byte order (`crates/sim/src/soldiers.rs:198-215`); an id may begin with a digit (`json.rs:73-93`). So the play
copy is the build's own `content.json` with its map replaced by the document under the id "test-scene" and, for spawn
from here, one spawn at the cursor whose id sorts first. The simulation and the Wasm need no change, and L2 gives the
tool's page the game's start. For E3's own plan: a level that holds 16 spawns already, an id clash, and a spawn inside a
box (the map check holds a spawn to the bounds only, `docs/STATUS.md:68` at f3ffcc73). (2026-12-07, E3: "Play from
here" moves the level's first spawn by the game's byte order to the point, in the play copy only, and adds no spawn: no
new id, no clash, and a level of 16 spawns still plays; a clarification of "one spawn at the cursor whose id sorts
first" above, which stays as written.)

**The sightline toggle and the test pawn.** The game has no sight check yet. His VISION-4D (a) of 30 November builds it
"when shooting first uses it", and lane 1's plan for Shoot's first half, answered "all as recommended" that day, puts it
with Slice 2's bots (lane 1's notes, commit 94055a82: `plan-4d.md:330`, `plan-shoot-1.md:169-172`); his numbers for it,
eye height 1.65 m and "head or chest", stand in his walk results of 29 November, item 6. LEVEL-A10 has the toggle reuse
that check, so it comes after it, and reaches it through the game's own code by a route lane 1's plan sets; nothing
imitates it before. The test pawn needs only the movement table's sizes, which the bundle carries
(`content/movement/soldier.json`); the walking pawn is play from here.

**The metrics gym.** A level the tool makes from the movement table's live numbers (steps and ledges at and just past
each limit; ramps at the slope limit once 4d brings it), an ordinary map file. The test scene's yard is today's
hand-made one (`content/maps/test-scene.json`: the 0.55 m and 0.56 m steps, the 2.90 m to 3.10 m ledges).

**The shooting range.** (2026-12-11, E5, by his Advisor's line of that day: a shooting range level in the tool for his
aim and shooting tests at high ground and ledges, then lane 3 parks.) A level the tool makes, as it makes the gym,
opened by Range beside Gym (`packages/editor/src/document/range.ts`): three lanes along -x, the axis nearest the top
of his screen under the default camera's 64-degree turn, with targets at 10, 20, 30 and 45 m; high ground 4 m up by
stairs whose rises are under the movement table's snap-down, so he walks down them on the ground (stairs rather than a
ramp: their walk rests only on the step-up and snap-down the table holds today, where a ramp's would rest on the slope
rule of lane 1's slopes change); shelves at 1, 2, 3 and 4.5 m; cover walls of 1 m and 2.2 m; a window from 1 m to 2 m
up; its targets as spawns after his start. Its layout and numbers are lane 3's, defaults for his veto. It plays
through the play copy like any level and never enters `content/`; it is a built-in like the gym, not LEVEL-B9's
tutorial firing range.

**Tests.** In Node (`packages/editor`, run by CI's workspace tests at `toolchain.yml:171`): each command's do and undo;
1,000 random commands undone and redone give a byte-identical document (§4); save and open give the same bytes back;
`content/maps/test-scene.json` opens and saves to its own bytes; a payload with a `__proto__` key is refused, and
`Object.prototype` and every content object's prototype are unchanged after loading it (ADR 0005, `:756-757`).
**The game's own loader judges the seeded run's levels** (not every edit: 2026-12-06, E1, as the paragraph on save
above says): in Chromium, in `packages/e2e/tests/editor/` (E1: `verdict.spec.ts`), after the build
(`toolchain.yml:204`), a seeded run of 1,000 random commands hands each result to the players' WebAssembly in a Worker
made for the test, as `packages/e2e/tests/replay/determinism.spec.ts` does, and every result must be taken; a planted
rule-breaking level must be refused, with the loader's own sentence. Its time against Chromium's 20-minute stop is
measured when it is built (`docs/STATUS.md:51` at f3ffcc73). Also in Chromium: place, move, resize, undo, copy; play
from here reaches the Worker's `ready` with the soldier at the clicked spawn. L1: its build checks. Planted defects run
at the milestones only.

**His browser checks (Brave).** Unzip the build, run `node serve.mjs` in its folder, open
`http://127.0.0.1:4173/editor.html`. E2: place a box on the grid, drag it, type its width, undo and redo, copy the
level's text, open it again; the box and its numbers come back. E3: right-click, "Play from here", walk; Escape brings
him back to where he was. (2026-12-07, E3: his start block for lane 3, item 6, word for word: "Section 8's Brave line
for E3 ("Escape brings him back to where he was") was written before PLAY-TAB. Plan E3 on PLAY-TAB as I kept it today
(item 7)." So closing the play tab is the way back (his PLAY-TAB keep, in `docs/DECISIONS.md`); that no key ends play,
with Escape the other choice, is lane 3's default for his veto, not decided.)

**The cut into pull requests and their sizes.** Counted lines, code and tests. Sizes here have run 1.5 to 2 times over
plan (his block of 2 December), so each is given as planned → expected. (2026-12-06, E2: measured against its
plan, not its stop line, lane 1's first soldier, 4c-2, came to 3.3 times its designed lines, the ratio
`docs/DECISIONS.md` cites at SIGHTS-CUT; its stop line was 18,700 counted lines and it closed at 31,958, part of
that on his own added asks, `docs/STATUS.md:18` at f3ffcc73. The date below uses the 3.3.)

| Pull request | Lane | What | Lines |
|---|---|---|---|
| L1 | 1 | the build files, with the writer and the grey rule made importable (above) | 250 → 375-500 |
| L2 | 1 | the game's start on a handed bundle | 250 → 375-500 |
| E1 | 3 | the document, its commands, save and open, in Node, and the game's own start on the seeded run's levels, in Chromium (2026-12-06: #98) | 1,200 → 1,800-2,400 |
| E2 | 3 | the page: plan and 3D views, place, select, move and resize boxes and ramps, typed numbers, copy and open: **the first box** (2026-12-06: split by his Advisor's E2-SIZE (b) and E2-SPLIT (a), E2's stop line kept and nothing cut: E2 is the page and the plan view, the first box in it; the 3D view, the frame loop and its readout, the measure levels and the leak check are E2b, after E2 and before E3, where his performance target is measured on both views) | 1,600 → 2,400-3,200 |
| E3 | 3 | play from here and spawn from here, back to where he was | 600 → 900-1,200 |
| E3b | 3 | spawns by mouse: placed, moved, turned and removed (2026-12-07, his SPAWN-EDIT (a), word for word: "Placing, moving, turning and removing spawns by mouse becomes its own step after E3, as you proposed (about 550 planned, stop line about 935). Plan it after E3's READY and add its row to EDITOR_V2 section 8 in that step." The 550 and the stop line are his; the expected 810 to 880 is lane 3's estimate, its plan's 537 at the snap step's and E3's measured ratios) | about 550 → about 810-880 |
| E4 | 3 | the test pawn, the metrics gym, the underlay, radial copies at 2 and 4 slices (2026-12-09: cut in two by his Advisor's E4-SPLIT (a), no scope added: E4 is the test pawn and the metrics gym, the movement table read through the tool's door; the underlay and radial copies are E4b, after E4, with security-auditor in its review for the file he chooses. E4's stop line, 1,290 counted lines, is his Advisor's; the 760 planned and the 1,155 to 1,225 expected are lane 3's estimate, at E3b's and the snap step's measured ratios) | 1,500 → 2,250-3,000 |
| E4b | 3 | the sketch underlay: a PNG or a JPEG he chooses, under the plan view, fitted into the bounds, see-through, placed by typed numbers, never saved (2026-12-11: E4's second half cut in two by his Advisor's E4B-CUT (b), no scope added: E4b is the underlay alone, with security-auditor in its review; the radial copies are E4c. E4b's stop line, 1,150 counted lines, is his Advisor's; the 480 planned is lane 3's; 923 were counted at 548dd99 and 1,103 at its last code commit, 530fdfd) | about 480 → 1,103 counted |
| E4c | 3 | radial copies at 2 and 4 slices (2026-12-11, E4B-CUT (b); not started, by his Advisor's line of the same day: after E4b a shooting range level, then lane 3 parks; when taken up, from main, plan first, its stop line set when its plan is sized; the 620 planned is lane 3's, the 730 to 1,430 expected at E4's and E3b's ratios and at E4b's final 2.30) | about 620 → 730-1,430 |
| E5 | 3 | the shooting range: a level the tool makes, opened by Range beside Gym, for his aim and shooting tests at high ground and ledges (flat lanes, high ground by stairs, shelves, cover walls and a window, its targets as spawns; 2026-12-11, by his Advisor's line of that day: after E4b, then lane 3 parks; E4c waits; the 350 planned is lane 3's; 496 were counted at its last code commit, 5e48ee7; the stop line his Advisor's) | about 350 → 496 counted |

Then, each when its trigger comes (§0 (iii) and the table above): the sightline toggle (the game's sight check);
blocking volumes, base slots, water, turned shapes and a map the game plays by name (lane 1's); roads' room (lane 1's),
which he answered (a) on 4 December (§0 (iv); `docs/DECISIONS.md`, ROADS-ROOM): its (a), which keeps his "from the start", puts it before the tool
saves its first real level; drawn outlines that build a house (after E4; VERSION-1 in §0);
the travel-time tool, the foliage brush, road splines, the Blender ghost, the balance view.

**When he can place the first box.** E2 merged, which rests on: this plan's pull request merged on his go, once his
walk brief is in (about 3 to 4 December); "Sights" merged (lane 1's next work, its stop line 7,200, with his Brave
check: about 4 to 6 December); L1 and L2 next, about a day of lane 1's time (merged about 5 to 7 December); then E1 and
E2, three to four days with their reviews and his Brave check. So **about 8 to 11 December**, counting calendar days
(the lanes have worked weekends); each day a go waits moves it a day. These are lane 3's estimates. (2026-12-06, lane 3's builder, at lane 1's measured 3.3 times: E1 3,960 and E2 5,280
counted lines, about 3.2 days of work at lane 1's pace on L1 and L2, 2,031 counted lines in 16 hours 40 minutes; with
his go on E1 and his Brave check on E2, **about 10 to 12 December**.) (2026-12-06, at E2's close: the first box
comes with E2's merge, in the plan view, the 3D view following in E2b by E2-SPLIT (a), above.) The risks: the
sizes and the dates rest on lane 1's queue and his goes, and the tool's browser tests add time to Chromium's 20-minute
stop.
