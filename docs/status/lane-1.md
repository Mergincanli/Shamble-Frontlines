# Lane 1: walk, aim, shoot. Its state and open items; at most 20,000 bytes, no line over 160 characters
_Caps. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule" and
"If a lane cannot fit, say so in the plan and why." The plan said why lane 1 cannot fit 10,000 bytes (one line per open item). His
Advisor set this file's cap at 15,000 bytes (LANE-FIT (a), 7 December), then at 20,000 (LANE1-ROOM (a), 9 December),
size only: those numbers are his Advisor's, not his words._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by lane 1's builder chat: Builder V11 (before it Builder V10, old 22, and Builder V9, old 21).
- Its order of work (his GUN-FIRST (a) and GUN-SIZE (a) of 2026-12-09, `docs/DECISIONS.md`): Shoot's first half, the SMG at
  dummies, in four pull requests (the trigger; the shot; the dummy and the hit; the walkers and the punch); then ROADS-ROOM,
  where his Advisor put it (after Shoot's first half, before slopes); then slopes and the end of Walk (its own step, his
  SLOPE-WHERE (b)); the link simulator; change-set 7. `docs/ROADMAP.md`'s Walk lines are older: they still list 4c and 4d
  as ahead.
- Shoot's answers of 2026-11-29 and 2026-11-30 (nine entries: AMMO-HALF, SHOOT and Shoot's seven, SHOOT-CUT to VISION-USE)
  stand in `docs/archive/DECISIONS-to-2026-12-02.md`, not in `docs/DECISIONS.md` (lane 1's main-in of 2026-12-10).
- Shoot's first half, built so far: the trigger (#123: fire on the left button, the gun's state in the simulation, fire
  ends a sprint); the shot (#130, merged 16 December: each shot leaves in the simulation with its spread and is drawn and
  heard). The dummy and the hit (#131, open): a dummy on each target_ spawn loses 8 of 100 a hit (less from far off),
  falls at 0 and stands 4 s later; aim and shot meet standing bodies. It closes NC-6 for standing bodies (an aim on no
  floor, face or standing body is blanked) and D2 (the block writes every row a snapshot brings).
- Closed by the shot: N4, E2-3, C2 at spread 0 (with a hip spread, two seeds' shot rows still differ).
- Merged: Walk's 4a to 4c-2 (#70, #75, #79, #80, #84); 4d's sights (#87) and its aim line (#114, 2026-12-09); the level
  tool's L1 and L2 (#92, #94); the source scan's fix (#95); the look test page's build lines (#115, 2026-12-09).

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- ROADS-ROOM (decision): Map file's next version (room for roads) unbuilt; timing on his veto. old 19
- VISION-4D (decision): Sight check's eye height (1.65 m or 1.85 m): asked when it is built. old 21
- SIZE-84: Queued work for Slice 1's end, not built. old 21
- EASED-FOLLOWS: Queued for slopes' plan, not built. old 21
- UPRIGHT-MARK (decision): Upright mark's start values wait on his Brave check. old 21
- ALLOC-FLAKE (Medium): Per-frame allocation limit failed once in CI; cause not found. old 21
- Aim line: ADR 0001's two reasons (Q4, Q7) name part 7's copy; his ADR-WORDS (a) of 2026-12-09 answers ADR 0004 only: his to change.
- (decision) Aim line defaults for his veto (line end, length, mark, red). old 21
- (Low) Aim 0.3 to 0.9 m from him: the line runs back from the gun tip. old 21
- Aim line's allocation held in Node only; no Chromium check. old 21
- (decision) Aim line (#114): his Brave list and the art-director's six checks. old 21
- (decision) The trigger (#123): his Brave list; defaults for his veto (fire on the left button, fire ends a sprint, fire in the air).
- (decision) The dummy and the hit (#131): his Brave list; defaults for his veto (in its pull request's text).
- S2 (Low, security): A file only copied into a build (by url(), a non-script tag or new URL) is no module: no rule reads what it names. old 22
- #104 engine-architect Low 4 (Low): Optional run members for a page without a Worker. old 23
- SA-E2-1 (Low, security): the door's finish ends the Worker before it resolves. old 25
- EA-E2-1 (Medium): Check Worker cannot tell a failed WebAssembly from a refusal. old 25
- TE-E1-ID: A level's own id is judged only in the play copy. old 25
- LEVEL-C2: Walk decision LEVEL-C2's camera half: lane 1 to carry it. old 25
- LEVEL-C7: Walk decision LEVEL-C7 (the vault): lane 1 to carry it. old 25
- SA-E2-3 (Low, security): nothing automated keeps map-door out of the player's run. old 25
- SA-E2-5 (Low, security): the scan's three/webgpu allowance has no planted case. old 25
- SA-E2-7 (Low, security): check Worker's error event not passed on, no preventDefault. old 25
- #58 doc-attribute check (Low, security): A hand-written doc attribute or block doc can still put TypeScript into a generated file. old 57
- #58 write-mode doc line (Low, security): Export tests' docs say write mode never writes outside the repo; a linked crate folder can. old 57
- (Low) Export build-folder check compares path strings: a second spelling stops a run. old 57
- (security) Generated folder may hold a link or third folder; a case-folding link survives deletes. old 57
- (security) Join's Debug must redact its token once the token is a credential. old 57
- 4B-AIM-REACH: Loader refuses maps beyond the aim's reach; the change-set that widens it is not named. old 60
- 4B-CONTENT-CACHE: Hosting: content.json keeps a fixed name beside hashed files; serve uncached or hash it. old 60
- 4B-FIRST-DEFAULT: First content field with a default goes to the advisor agent first, with read.rs's rule. old 60
- 4B-FUZZ-REACH (security): Fuzz run cannot reach the caps, full lists, several maps in a bundle or long strings. old 60
- 4B-HEAPLESS (security): heapless 0.8.0 in the collision library's tree; take 0.9.4+ when rstar or parry3d move. old 60
- 4B-LICENCES (security): Hosted build must ship the licence texts (Apache-2.0 crates; parry3d has no LICENSE file). old 60
- 4B-OLD-READERS (security): Two older readers of committed vectors go around the plain-file read. old 60
- 4B-OLD-TIMERS: Old game's timers typed in functions, in no table; 4d's import and change-set 8 meet them. old 60
- 4B-PLAN-4B2: Met in part: the bundle's outer shape has no Rust struct for the type writer (assumed). old 60
- 4B-REFUSAL-TABLE (Low): Only one refusal's sentence is pinned; the others only by digests. old 60
- 4B-SCAN-CFG-TEST: Met in part: whether build lints' hashed-map and clock half cover content (assumed open). old 60
- 4B-SERVE-LINKS (Low, security): serve.test.mjs skips its two link tests wherever a link cannot be made, CI included. old 60
- 4B-SIGHT-MARK (decision): Blocks-sight map mark for Slice 2's plan (his SIGHT-FLAG of 2026-11-26). old 60
- 4B-SPAWN-SLOTS (security): Match setup must refuse a map with fewer spawns than the match has slots; not built. old 60
- 4B-UNIT-COLUMN (Low): Field tables' unit column ships in the players' file; nothing reads it at run time. old 60
- 4B-WALLCLOCK: static-world.spec.ts keeps a wall-clock bound as a backstop; a follow-up if it flakes. old 60
- PM-0001-51 (mark): ADR 0001 mark: the command codec for online play (Slice 3). old 60
- AD-4 (Medium): Readout panel lies over the picture in windows under about 600 px tall. old 61
- GE-F2 (Low): Depth range on large maps: near 0.1 m gives 0.3 to 1.4 m depth steps; thin floors fight. old 61
- GE-F3 (Low): About 579 draw calls on the largest map (2.9x ADR 0003's share; = P-2); merge floor by material. old 61
- GE-F4 (Low): Two WebGPU pipelines built on the first frame after setContent: a one-time hitch. old 61
- TE2-3 (Low): The readout's refused wiring in boot.ts is reached by no test. old 61
- TE2-4 (Low): Grid test checks the lines' count and ends, not where each line stands. old 61
- V-1 (Low): Street and grass greys tested as different, not for which is darker. old 61
- PM-0004-20 (mark): parry3d same on every target: 48-soldier run not met; query times open. old 62
- PM-0004-60 (mark): No panic from client input: the nightly count not reached (his open mark). old 62
- PM-0004-37 (mark): Projectile tunnelling half of the mark open until the weapons exist. old 68
- PM-0004-39 (mark): f32 at the far corner: tunnelling half (PM-0004-37), origin's place open. old 68
- PM-0004-28 (mark): Paced replay met in part: plant bite, 60 and 144 Hz, sound halves open. old 71
- (Medium) During a replay the readout's presses line counts every key pressed as lost. old 71
- (security) Production build keeps replay stubs no message reaches: the named list. old 71
- PM-0002-14 (mark): Aim in the message: view time, network commands' aim, Worker's kind count. old 72
- F2 (Medium): Allocation spec's per-frame room shrinks on slow runners, which its limit does not model. old 74
- F-A (Medium): Key-to-tick readout takes a hidden tab's whole pause as one sample. old 75
- F3 (Medium): Key-to-tick readout times a key change made during another timing to a later tick. old 75
- FIREFOX-GL: Aim release untested and unprobed in Firefox; sights spec runs in Chromium only. old 76
- (decision) Sights floor against the resting views of the file's camera and two presets: his look. old 76
- PULL-ZERO: Pull share under ~5e-8 never shrinks a pull in f32; lower end open. old 77
- EXPORT-NEW: New Testlines Export (2 December) not taken in; which pull request takes it in is open. old 77
- TOUCH-AIM (Medium): A touch or pen pointer's buttons release the mouse's aim. old 77
- (Low) No aimed tick in the simulation's allocation test. old 77
- (Low) Aimed walk in the air tested only with air control 100. old 77
- (Low) No test pins that first-loop and lane-walk keep every per-tick hash. old 77
- (Low) Sights camera: no test fails on a wrong view aspect or body height. old 77
- (Low) No-allocation in camera/sights.ts and follow.ts holds by reading only. old 77
- (Low) content/camera.rs comments credit SIGHT-ENDS' answer incompletely. old 77
- (security) Owner-only sprint lock rides in the shared soldier flag mask. old 77
- (security) Interest reach to come from server content and the aim flag. old 77
- Unwritten snapshots counted per room: open question at 48 players. old 77
- Shift toggled every tick: an older stamina-arithmetic question. old 77
- Ack check is a high-water mark; delta baselines need ticks written. old 77
- (decision) Tab comes back while D is still held: does the soldier stop or walk on?. old 78
- PM-0004-21 (mark): Divergence caught at its tick: the plant half, at the end of Walk. old 79
- PM-0004-31 (mark): Its 48-soldier runs not run (PM-0004-35 counts over them). old 79
- PM-0004-35 (mark): Shape pairs (with PM-0004-31): unsupported-result counter not built. old 79
- Q5: Ridge: two ramps' high ends read as a wall; a one-tick hold. old 80
- P5: Readout cannot show the endpoint's rays_refused and rays_missed. old 80
- EASED (a): Re-measure of every yard row eased from rest: not made. old 80
- ruling 11 (Low): Spawn check: a start between faces 0.7 m apart stays in a wall. old 80
- condition 4: Cursor ray's six numbers may allocate up to 192 B a frame, unmeasured. old 80
- Firefox's -1.00 ms delivery reading blamed on its clock, unmeasured. old 80
- (Low) follow.ts stores a few numbers each frame for the camera panel alone. old 80
- CLOCK-OFFSET (Low): No blend test shifts the page's clock against the Worker's (an offset over half a tick). old 81
- D1 (Low): Remote soldiers and death: no wire form for a soldier who is gone. old 81
- D3 (Low): layout.rs promises rows bit for bit, which quantised remote rows cannot keep. old 81
- D5 (Low): MAX_SOLDIERS sits in every shared hash: raising it makes every recording's hashes anew. old 81
- F-c (Low): camera/panel.ts:2 imports the camera schema by a path past @shamble/types' one export. old 81
- F-d (Low): paced.spec.ts:68-69's comment claims more than its assert checks. old 81
- REPLAY-HIDE (Low): A tab hidden between Replay's press and the Worker's post runs the replay unpaused (= F-C). old 81
- WASM-BRANCHES (Low): Pointer for the Walk plant run: branches no recording compares; where tests do not bite. old 81
- its 4 (Low, security): Source scan follows no alias of the window, nor the bare global name. old 82
- its 6 (Low): Door's runtime check cannot fail alone; only the type check pins it. old 82
- (Low, security) Source scan: a member key in parentheses passes (a stated limit). old 82
- (decision) His 0.3 m aim distance read as the Export's aim dead zone on the ground: not built. old 83
- RR-AL-5: Shot aimed from near a ramp's plane can meet it before the aim, no red. old 84
- NC-5: While he moves, the line stands up to 0.35 m from the server's place. old 85
- NC-3: No Safari runs the sights' cases; ADR 0004 part 7 says every target. old 86
- EA-H1: 34 of the copy's 78 narrowings removable unseen by the committed text; the bodies' cast adds 49, 31 of them unseen
  (30 feed only a comparison or an f32 store; 1, the squared radius, only at the round's edge). old 87
- postUsed: a snapshot without his soldier keeps his row. old 88
- Heap test: one run had two windows with bytes; cause not shown. old 89
- NC-6-WALK (security): Moving bodies (walkers, a pushed dummy): the walkers' plan settles the aim check and puts AIM-REFERENCE's moving-target point
  to him with options (view time pulled forward, or a hold grown by a body's move over the blend delay), not Lag.
- NC-6-SEEN (security): No check that the camera could see the aim's point (any face, floor point or body side passes).
  Once bodies are filtered, NC-6 must judge only those he is shown, or a kept or blanked aim tells where one stands.
- (Low, security) NC-6 costs the room 9 µs a datagram of 8 aims on nothing, 19 µs lifted 1 cm (512 boxes, 15 dummies;
  0.23 µs with no aim): Slice 3's message rate limit must budget it.
- M1: The double-click rule's two limits: a gun with no wait after a sprint, sprinted into a double click; a gap between
  keep + 1 and keep + 2 ticks. The pull request that brings such a gun picks, with netcode-architect, a refusal or a rule.
- LAG-OWN: Until Lag every snapshot carries his own shots too (his item 9), against ADR 0001 part 6; room marks the place.
- SHOT-DEPTH: Tracers and flashes draw over walls; before another soldier's shots are drawn they need a depth-tested object.
- SHOT-VIS (security): The room sends every shot, soldier and hit to every client, unfiltered (VISION-USE (a)); ADR 0001's
  visibility filter comes before a second shooter.
- AD-M1 (Medium): Stand-in aim line has no lightness contrast on light tops. old 91
- BR-GAP: Brave's first run drew nothing for about 150 s while the simulation ran: not explained (with BR-LATE). old 92
- EA-F13 (Low): Its one-writer item (the anchor), left for 3b, not shown done. old 92
- EA-N5 (Low): Why a fallback runs is worked out in the app shell, not reported by the picture. old 92
- FF-WAKES: Firefox pacing: early wakes seen, no dropped tick; unsure whether a defect. old 92
- GE-F7 (Low): Multisampling's memory cost (about 125 MB at 1920x1080) is not in three's count. old 92
- GE-N1 (Low): The lost-device and lost-context route has no test. old 92
- GE-N5 (Low): After a lost device the page says nothing outside the development readout. old 92
- GE-N6 (Low): The WebGPU-did-not-start message cannot say why (no adapter, or the device refused). old 92
- NA-N2 (Low): The hidden-tab pause to come from the mode once online play lands. old 92
- NA-N3 (Low): Who picks the blend fraction between two blocks (its events half met: the shot reads every block's). old 92
- PA-L4 (Low): The readout's frame time is the gap between frames, not the frame callback's own work. old 92
- PA-N2 (Low): On a fast machine the allocation window can fall before the browser optimises the code. old 92
- PROJ-DRAW: His PROJ-DRAW (a) of 2026-11-19, for change-set 9's plan. old 92
- TE-NT7 (Low): The listener's own body is outside the allocation sums. old 92
- 3A-FEATURE-VERSION: The feature compare matches packages by name, not name and version (fails closed). old 95
- 3A-NAME-SECTION (Low): A quarter of the players' Wasm is its name section. old 95
- 3A-NO-FMA: On a processor without FMA the native float tests fail (software fmaf path). old 95
- 3A-PART5-CLASH: The feature compare would refuse ADR 0002 part 5's dev-only feature for nested types. old 95
- 3A-PLANTS: No planted defect for six stubbed WebAssembly names or the Worker's start path. old 95
- 3A-RNG-COPY (Low): The generator copies its cached 64-byte block to the stack on every draw. old 95
- 3A-RULES-STEP: Open half: devtools' first native-only dependency must be target-gated. old 95
- 3A-SCAN-HELPERS: The scan falsely refuses part 7's helpers by path, and max or min on our ordered types. old 95
- 3A-STATS-ROWS (Low, security): The Worker statistics check lets extra keys through; the report's rows need a fixed list. old 95
- 3B-ACKS: Snapshot acknowledgement bounded from below, and one per entity group. old 96
- 3B-ALLOC-METHOD: PM-0002-7's allocation method: optimisers off, or sums under the link's own function. old 96
- 3B-HOSTILE-ALLOC: The room's allocate-nothing is counted on honest ticks only, not on hostile datagrams. old 96
- 3B-KEY-POST: Post the keys from the key handler too, before PM-0002-13 is judged. old 96
- 3B-LATE-BOUND (Medium, security): The room has no bound on how late a command may run. old 96
- 3B-ONE-PER-TICK (security): A system that acts on presses applies at most its own rule per tick (8 and 9 open; fire met, #123). old 96
- 3B-OUTAGE-256 (decision): Stated limit: presses lost in steps of 256 in a long outage; his decision when due. old 96
- 3B-PACER-255 (decision): Press pacer holds 2 presses of fire (#123; more dropped, counted; a default for his veto), 255 of others: his to set. old 96
- 3B-PLAUSIBLE: Client endpoint must refuse snapshots far ahead and confirmations newer than it sent. old 96
- 3B-REFUSED-FIELD: The block's refused needs its own field for what online play has no room count for. old 96
- 3B-SATURATED: Chrome held blocks back 2 to 4.5 s under key input on a saturated main thread. old 96
- PM-0002-13 (mark): ADR 0002 mark PM-0002-13 (key to tick) not judged; 3B-KEY-POST before it. old 96
- PM-0002-8 (mark): The block reaches the page within a display frame (3B-SATURATED). old 96
- Link simulator's change-set: 3c's link items (rows of change-set 4's plan). old 96
- 4A-EA-4B: When the players' file computes the bundle's sha256 (change-set 8), sha256.rs moves whole. old 97
- 4A-HASH-REVISIT: Revisit FNV-1a 64 when the hash runs on a live tick or the shared state passes 64 KiB. old 97
- 4A-NA-4C: Met in part: shared length still a constant (SHARED_STATE_BYTES); header mode for Slice 2. old 97
- 4A-TE-4C: Known answer's all-fields-non-zero unconfirmed; sine search, movement plants at Walk's end. old 97
- C1 (security): Once authority is elsewhere the shared hash covers only the client's own world, tested. old 97
- C3 (security): The server refuses to start a live match on a test seed. old 97
- PM-0002-31 (mark): How content files reach the Worker in development: after Shoot's first half. old 106
- PM-0003-42 (mark): Frame pacing and power for the frame-rate cap: after Shoot's first half. old 106
- PM-0004-25 (mark): Whether Wasm simd128 may be turned on: after Shoot's first half. old 106
- PM-0005-10 (mark): Development reload (checked at once, sim numbers next match): after Shoot's first half. old 106
- PM-0005-14 (mark): Legacy tuning imported once, every value accounted for: after Shoot's first half. old 106
- Players' file grew 4.7 times with the world: recorded, not gated. old 111
- (security) Dev server serves a browser that sends no Sec-Fetch-Site as it serves a tool. old 111
- (security) Tools follow a folder swapped for a link between their check and their open. old 111
- Nothing seen on WebGPU: render counts, map-time pipelines, a 0-wide canvas unmeasured. old 111
