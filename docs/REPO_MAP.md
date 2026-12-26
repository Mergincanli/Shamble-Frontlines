# REPO_MAP: where everything is

One row per path, sorted by path in byte order: what is there and when to read it. A folder row covers the files below it.
`node .claude/scripts/repo-map-check.mjs` must pass: every row's path exists, and every path down to the check's depths has a row.
Each change keeps its own rows true. `.checkpoints/` (a task's handoff card) is transient and not listed.

| Path | What it is and when to read it |
|---|---|
| `.claude/` | Claude Code's kit: agents, skills, path rules, hooks, scripts and settings; edited only as CLAUDE.md's loop allows |
| `.claude/CHECKPOINTS.md` | Handoff card rules: the card and its push, the dependency hold, agents at a time, resuming, finishing, disk hygiene, logs |
| `.claude/NIGHT_SHIFT.md` | The night shift's rules and steps; read before a night run |
| `.claude/agents/` | The crew: one file per reviewer, process agent or helper, with its model, effort and scope |
| `.claude/agents/advisor.md` | Plan and pull request reviews, risk tiers and checklists, revert steps, the PR Advisor's merges, escalations |
| `.claude/agents/art-director.md` | Visuals, UI, animation: the legacy look, and v2 work against LOOK_V2.md without choosing the look |
| `.claude/agents/docs-keeper.md` | Docs upkeep: STATUS, DECISIONS, ROADMAP, this map, doc drift |
| `.claude/agents/engine-architect.md` | Module boundaries and the Rust and TypeScript boundary |
| `.claude/agents/game-designer.md` | Rules and balance against LOOP_V2.md and VISION_V2.md; tuning tables |
| `.claude/agents/graphics-engineer.md` | WebGPU and TSL, the render pipeline, the GPU budget, techniques toward LOOK_V2.md |
| `.claude/agents/helper.md` | Clerk work for a calling model (MODEL-MAP point 4): search, CI log summaries, drafts of status and map lines |
| `.claude/agents/infra-engineer.md` | CI, preview links, hosting, monitoring, telemetry, costs |
| `.claude/agents/netcode-architect.md` | Authority, tick, prediction, lag compensation, the protocol |
| `.claude/agents/perf-auditor.md` | Hot paths and rendering cost: frame time, allocation, draw calls, budgets |
| `.claude/agents/rust-reviewer.md` | Rust code: safety, speed, identical results in Wasm and native, Wasm size |
| `.claude/agents/security-auditor.md` | Security and anti-cheat: network, server, storage, dynamic DOM, dependencies, CI, risk tier 2 |
| `.claude/agents/test-engineer.md` | Whether it is proven: test strategy, golden tests, network and load tests |
| `.claude/agents/verifier.md` | Milestone verification: the gate plus change-type evidence; spot checks of research claims |
| `.claude/claude-security-guidance.md` | Security guidance for the security plugin |
| `.claude/hooks/` | Hooks: the syntax check after each edit and the guard on tool calls, with their tests |
| `.claude/hooks/guard.mjs` | The guard's launcher: loads the rules, answers deny or ask, fails closed for routines |
| `.claude/hooks/routine-guard.mjs` | The guard's rules: git and gh forms, the merge check, the routines' limits, the day session's asks |
| `.claude/hooks/routine-guard.test.mjs` | Tests for the guard's rules: the case table, real git on a scratch repository, mutation runs |
| `.claude/hooks/settings.test.mjs` | Tests for settings.json: permissions, effort, the guard on its events, a missing or broken guard file |
| `.claude/hooks/syntax-gate.mjs` | After every edit: node --check on JavaScript and on each page's inline scripts |
| `.claude/rules/` | Path-scoped rules that load with the files they name |
| `.claude/rules/engine-core.md` | Rules for legacy/shamble-core.js |
| `.claude/rules/engine-editor.md` | Rules for legacy/shamble-editor.js |
| `.claude/rules/engine-game.md` | Rules for legacy/shamble-game.js |
| `.claude/rules/netcode.md` | Rules for multiplayer code in server, shared and net folders: server authority, inputs only |
| `.claude/rules/pages.md` | Rules for the two legacy pages |
| `.claude/rules/tools.md` | Rules for tools/ |
| `.claude/scripts/` | Kit scripts, run with node from the repository root, each with its tests |
| `.claude/scripts/checkpoint.mjs` | Commits and pushes the handoff card (.checkpoints/) alone; holds a push that changes a manifest or lockfile |
| `.claude/scripts/checkpoint.test.mjs` | Its tests (node --test) |
| `.claude/scripts/kept-logs.mjs` | Packs a closed run set's raw logs, removes them only when every hash reads back; clears the old build cache |
| `.claude/scripts/kept-logs.test.mjs` | Its tests (node --test), with an optional dry run on a copy of a real run set |
| `.claude/scripts/repo-map-check.mjs` | Checks this map against the repository; run it after adding, moving or removing a path |
| `.claude/security-patterns.json` | The security plugin's patterns (server, shared simulation, HTML sinks) |
| `.claude/settings.json` | Permissions, effort, the syntax hook and the guard's registration, the allowed documentation domains |
| `.claude/skills/` | Slash commands, one folder each with its SKILL.md |
| `.claude/skills/advisor-report/` | /advisor-report: the short pull request summary that closes a change-set |
| `.claude/skills/changeset/` | /changeset: one change-set end to end, from branch and plan to the pull request |
| `.claude/skills/gate/` | /gate: the legacy verification gate (node tools/gate.mjs) |
| `.claude/skills/render-ab/` | /render-ab: before and after renders of the 3D view and of the real page |
| `.gitattributes` | LF line endings everywhere |
| `.github/` | GitHub Actions: CI and the preview links |
| `.github/workflows/` | The workflows, one file each below |
| `.github/workflows/gate.yml` | Jobs gate (checks 1-4, 5b-5d) and smoke (5a: the legacy pages in headless Chromium), on each pull request and push to main |
| `.github/workflows/preview-close.yml` | Marks a pull request's close, so that preview.yml's reconcile runs on main; no secret, no checkout |
| `.github/workflows/preview.yml` | The preview links: tests, check, deploy, the link comment, reconcile; when it fails, docs/runbooks/previews.md |
| `.github/workflows/toolchain.yml` | Job parts on four machines (units; chromium_1 to 3, each a share of the browser tests), each in its network cut; job toolchain, the required check, green only when all four are; a pull request of docs and cards only skips them |
| `.gitignore` | What git leaves out: node_modules, .gate/, build output (dist, target, pkg), logs, .env files, local settings |
| `CLAUDE.md` | The rules for Claude Code: the stack, whose word counts, the change-set loop, reviewers, merges, models, never-list |
| `Cargo.lock` | The Rust lockfile; every CI cargo command runs with --locked |
| `Cargo.toml` | The Rust workspace: members crates/*, shared pinned dependencies, workspace lints, overflow checks in every profile |
| `FIRST_PROMPTS.md` | The first prompts that started the project (history) |
| `README.md` | The project in one page, for people |
| `content/` | The game's content: one folder per kind, one file per id, canonical form only, read by the content crate's loader |
| `content/camera/` | The follow camera's table (follow.json), tuned in the game |
| `content/maps/` | The maps; test-scene.json is the scene the page and the tests load |
| `content/movement/` | The soldier's movement table (soldier.json), written from the Testlines export by testlines.mjs, never by hand |
| `content/source/` | What content is made from: the Testlines export, its manifest and table; a change here needs Mustafa's go |
| `content/weapons/` | The weapons' tables (smg.json, rifle.json), written from the Testlines export by testlines.mjs, never by hand |
| `crates/` | The v2 Rust crates, one folder each below; the workspace is the root Cargo.toml |
| `crates/client-endpoint/` | The client's side of the exchange: commands, presses, the aim cast, the block for the page and its layout |
| `crates/content/` | The content reader and writer: canonical JSON, the kinds (map, movement, camera, weapon), bundles, the time unit |
| `crates/devtools/` | Test-only tools: rule runners (also a Wasm module built into .gate/), recordings and replay, content and world proofs, sights' cases |
| `crates/devtools/recordings/` | The committed recorded matches, their hashes and frozen content; the make_recordings binary rewrites them |
| `crates/devtools/vectors/` | Committed test vectors and reports, with their generators; read by the rule and proof tests |
| `crates/economy-bridge/` | The economy scene's bridge: the core loop's rules for the scene's Worker, in development builds only |
| `crates/protocol/` | The messages, their wire codec (decoders that never panic), the transport interface, the loopback, the decoder test |
| `crates/room/` | The room's match logic, no I/O and no clock: the join, command checks and queue, the world's step, snapshots |
| `crates/sim-wasm/` | The bindings the Worker loads: local play's step (endpoint and room over the loopback) and the panic hook |
| `crates/sim/` | The simulation: world state, step and hash, soldiers, movement, the walking dummies, the weapon, collision, aim and shots, random streams, and its rule tests |
| `crates/sim/src/loop_rules/` | Core loop rules (economy, income, match, respawn, view, tuning), not in the match: called by tests and the economy bridge |
| `docs/` | Status, decisions, vision, design, research, the decision drafts, reports and the archive (rows below) |
| `docs/ANIMATION_PLAN.md` | The legacy animation system and its metrics |
| `docs/ART_DIRECTION.md` | The legacy build's look; for v2 work LOOK_V2.md wins |
| `docs/AUDIT_BUGS_PERF.md` | The legacy bug and performance audit: its methods and what was kept on purpose |
| `docs/DECISIONS.md` | Mustafa's decisions, newest first, each with its code and what it changes; the older ones in docs/archive/ |
| `docs/DESIGN_NOTES.md` | Mustafa's design notes: decisions, open questions, art lessons |
| `docs/EDITOR_V1_INVENTORY.md` | Every legacy map-editor feature, marked keep, drop or improve |
| `docs/EDITOR_V2.md` | The level tool (the map editor rebuilt): Mustafa's decisions, the spec and lane 3's build plan (§8) |
| `docs/ENGINE_OVERVIEW.md` | The v2 engine on one page: its parts, the Rust and TypeScript boundary, the data flow, where each §6 need lives |
| `docs/GAME_DESIGN.md` | The legacy game design and vision (its §5-6 replaced by LOOP_V2.md) |
| `docs/LEGACY_INVENTORY.md` | Every legacy system: where it lives and a port, rewrite, redesign or drop mark |
| `docs/LEGACY_TUNING.md` | Every legacy tuning table and constant, rendered from legacy-tuning.json |
| `docs/LOOK_V2.md` | The v2 look brief, which wins for v2 work; its last section lists Mustafa's open calls |
| `docs/LOOP_V2.md` | The v2 core loop, a living spec with a status tag per item; read for rules and balance work |
| `docs/MODULE_MAP.md` | Who owns what inside the legacy engine files, the load order, the layering |
| `docs/REPO_MAP.md` | This map: where everything is |
| `docs/ROADMAP.md` | What is ahead: the rest of Slice 1 in order, the slices, the work beside them, the milestones |
| `docs/SPIKE_PLAN.md` | Every v2 spike the drafts ask for: what it proves, its pass marks, who judges, its order and size |
| `docs/START_HERE.md` | The legacy architecture, the hard constraints and why, the do-not list, lessons |
| `docs/STATUS.md` | Where things stand: the phase, the lanes, what is next, what waits on Mustafa, the routines; read first |
| `docs/TECHNICAL.md` | How the legacy engine works, in depth |
| `docs/UNITS.md` | The planned unit roster (not built), with Mustafa's v2 roster decisions and ideas in §0 |
| `docs/V2_PHASE0_BRIEF.md` | v2 phase 0: the order of work, the routines, research topics R1 to R7, the decision drafts |
| `docs/VISION_V2.md` | The v2 north star: pillars, modes and scale, targets, and what the engine must support (§6) |
| `docs/adr/` | Decision records: the template, the v2 drafts 0001 to 0006, and README.md (their index and register) |
| `docs/archive/` | History kept byte for byte: old reports and older versions of the records; README.md says what came from where |
| `docs/art/` | The Art lead's records: the look record and the unit style sheet; LOOK_V2.md wins over them |
| `docs/design/` | Design records; ws-reconnect.md: the WebSocket fallback's fast-reconnect requirement |
| `docs/legacy-tuning.json` | The legacy tuning numbers as data, dumped from the live build: v2's starting values |
| `docs/reference/` | Reference for inspiration, not what is built: Renegade X's arsenal and economy |
| `docs/reports/` | The reports that code, a test, an ADR, research or a rule file names by path; no new report is written here |
| `docs/reports/2026-11-17-build-plan-slice-1.md` | The build plan for Slice 1 and the foundation's last steps; its appendix lies beside it |
| `docs/research/` | Phase 0 research: r1 to r6 by topic, the glossary, unread sources, the asset export rules, the soldier's joints |
| `docs/runbooks/` | What to do when something runs or breaks; previews.md: the preview links and their deploy token |
| `docs/status/` | One status file per lane (lanes 1-3, rules, picture, netcode test, kit) and drafts.md, each read by its own chat; STATUS.md lists them |
| `docs/ui_theme_mockup.html` | The war-room UI mockup, the legacy UI's source of truth |
| `hosting/` | The preview links' files: preview.mjs (the workflow's script) and its tests, the preview _headers, Wrangler's pin |
| `legacy/` | Legacy build, frozen: index.html (player), editor.html (authoring), shamble-core.js, shamble-game.js, shamble-editor.js |
| `legacy/CLAUDE.md` | The legacy game's rules (critical fixes only): hard constraints, layout, commands, code rules |
| `package-lock.json` | The npm lockfile; CI runs npm ci |
| `package.json` | The v2 npm workspaces (packages/*): exact dev dependency versions, Node 22 |
| `packages/` | The v2 TypeScript packages, one folder each below; npm test --workspaces runs their tests |
| `packages/client/` | The player's page: index.html, the Vite settings, serve.mjs (the zip's local server), src/main.ts, styles |
| `packages/client/scripts/` | The build (build.mjs, its checks, the wasm-bindgen pin), tools that write content and vectors, the docs-only step's test |
| `packages/client/src/app/` | The app shell: boot, the Worker link, content, flags; the level tool's doors (start.ts, map-door.ts, verdict.ts) |
| `packages/client/src/assets/` | The model checker: the GLB reader, the export rules' checks, the budget rows (tools/model-check.mjs runs it) |
| `packages/client/src/camera/` | The follow camera, the sights and the camera panel: where the camera stands each frame, from the camera table |
| `packages/client/src/cast/` | The page's copy of the simulation's cast, aim and shot, for the aim line: presentation only, numbers only, no three and no DOM |
| `packages/client/src/gun/` | The live gun tuning panel, development builds only: five numbers of the running match's guns, the one in his hand shown, Reset and Copy values |
| `packages/client/src/harness/` | Measuring helpers: frame times and what names a run |
| `packages/client/src/hud/` | The page's own HUD, in every build: the stamina bar, the rounds and the reload's bar |
| `packages/client/src/input/` | Keyboard and mouse: the actions table, buttons by physical key, press counts, the move, the cursor and the camera turn |
| `packages/client/src/look-page/` | The look test page (the picture track's, PAINT-TEST): a stand-in in the game's camera, engine hatching beside painted hatching; its line search stays here (the game's lines are `render/ink.ts`); development builds only, no Worker, no WebAssembly |
| `packages/client/src/overlay/` | The development readout, its Copy report button and the key diagram; cut from production builds |
| `packages/client/src/picture.ts` | The interface between the app shell and the picture; engine-architect reviews every change to it |
| `packages/client/src/render/` | The picture on three.js's WebGPU renderer with the WebGL 2 fallback: scene, floor, soldiers, health bars, plain lines, counts; the comic look: `look.ts` (tones, sun, lifted greys), `ink.ts` (the edges of blocks and figures, drawn as strips) |
| `packages/client/src/shot/` | The shots on the page: the blocks' shots pooled, their stand-in tracers and flashes, each gun's stand-in sound, the click-to-flash time; numbers in feel.json |
| `packages/client/src/soldier/` | The soldiers as the page reads them from the blocks: rows, blending between ticks, the stand-in and its gun bar, his own gun's rounds and reload |
| `packages/e2e/` | Playwright tests: playwright.config.ts (projects node, chromium, firefox) and the specs in tests/ |
| `packages/e2e/shards/` | Which Chromium specs CI's machines chromium_1 and chromium_2 run (1.txt, 2.txt); chromium_3 runs every other spec |
| `packages/e2e/tests/` | The specs, one folder per area: skeleton, rules, replay, paced, node, and the two below |
| `packages/e2e/tests/economy-scene/` | The economy scene's specs (bridge, page, walls) on the development build |
| `packages/e2e/tests/editor/` | The level tool's specs: page, Play, the plan view, the verdict |
| `packages/economy-scene/` | A development page showing the core loop's economy through its bridge's Worker; the bridge builds into pkg/ |
| `packages/editor/` | The level tool: editor.html and src/ (document, page, play and view below) |
| `packages/editor/src/document/` | The level document: the game's own map file, every edit with undo and redo, the history the page opens |
| `packages/editor/src/page/` | The tool's page: the bar, inspector and status line, New, Open and Copy, the game check, the snap step |
| `packages/editor/src/play/` | Play: opens a tab that plays the level and hands it over, and ends with that tab |
| `packages/editor/src/view/` | The plan view and the 3D view: drawing and dragging boxes, ramps and spawns, the snap, their measure runs |
| `packages/net/` | The browser's transport backends (WebTransport, WebSocket); a stub so far |
| `packages/sim-worker/` | The Worker hosting sim-wasm (built into pkg/, not in git): paces the tick, runs local play, hands blocks to the page |
| `packages/sim-worker/boundary/` | Tests on the built Wasm under Node (rules, replay, content, static world, sights); they need a build first |
| `packages/types/` | Types shared with Rust: the generated ones, the layout hash check, number limits read from the schemas |
| `packages/types/src/generated/` | Generated from Rust by the export tests and committed; never edit by hand |
| `rust-toolchain.toml` | The pinned Rust toolchain: channel, components, the wasm32 target; each bump is its own change-set |
| `tools/` | The legacy verification toolkit, never shipped; setup and commands in tools/README.md |
| `tools/README.md` | The toolkit's setup, every command, what check 5 covers |
| `tools/aabbs.js` | Legacy map layout export |
| `tools/battery.js` | Gate checks 3-4 (symbols, editor references) as JSON |
| `tools/gate-globals.json` | The browser globals that gate check 5b accepts |
| `tools/gate.mjs` | The gate: checks 1-4 and 5a-5d against a base ref; /gate runs it |
| `tools/model-check.mjs` | v2's model checker as a command: one GLB file against the export rules and a budget row |
| `tools/package-lock.json` | The toolkit's lockfile |
| `tools/package.json` | The toolkit's pinned dependencies |
| `tools/pageshot.js` | Real-page renders (DOM, HUD, CSS) in Chromium |
| `tools/perfbots.js` | Legacy bot scaling cost at 12, 24 and 48 soldiers |
| `tools/preview.js` | Headless 3D renders and eval of snippets on the legacy build |
| `tools/reach.js` | Spawn-to-goal reachability on the legacy bot navigation grid |
| `tools/sim.js` | A headless 90 s legacy match (random AI: run it three times or more) |
| `tools/smoke.mjs` | Gate check 5a: both legacy pages in headless Chromium |
| `tools/tuning-dump.js` | Dumps every legacy tuning table as JSON through preview.js eval |
| `tools/village.py` | Legacy map layout design and validation |
