#!/usr/bin/env python3
"""Change-set 4c-2's planted defects (the soldier, steps 1 to 7): each new check is shown red on the defect it exists
to catch, then green again. 4c-1's script (`plants-4c.py`) in its form. The plants grow commit by commit (step 1's
build order, `step1-build-order.md`): each commit's plants are run before that commit is made (the advisor tool's
check of 2026-11-28), and the whole set at step 1's end.

From the worktree's root, with no other run in it (the script edits source files, one plant at a time, and puts each
back whatever happens; it says at its end whether every file is byte for byte as at the start):
    python3 -I -B .checkpoints/cs4c-soldier/plants-4c2.py <commit id> [names, e.g. R1 R2]
    python3 -I -B .checkpoints/cs4c-soldier/plants-4c2.py --anchors
It writes one line per check to .checkpoints/cs4c-soldier/plants-4c2.txt (a whole run only) and the commands' output
to /home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/plants-4c2.log. The commit id is the caller's `git rev-parse
HEAD` (the tree it ran on, which may hold the commit-to-be's files); the caller also shows `git status --porcelain --
crates packages content` before and after (this script runs no git). A plant counts as caught only when the command
fails AND its output holds the check's own words for that defect. Not part of the product: notes.
"""
import hashlib, os, re, signal, subprocess, sys

ROOT = "/home/user/Shamble-Frontlines/.gate/cs4b-2"
os.chdir(ROOT)
LOG = open("/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/plants-4c2.log", "a")
OUT = []
ENV = dict(os.environ, SHAMBLE_WASM_BINDGEN=f"{ROOT}/.gate/wb-tool/wasm-bindgen")
SOLDIERS = "crates/sim/src/soldiers.rs"

def run(*command, env=None, cwd=None, timeout=None):
    # Its own process group, so that a timeout ends every child too (4c-1's test-engineer note). A run stopped by its
    # timeout reads as exit 124 with a note.
    process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env=env or ENV, cwd=cwd or ROOT, start_new_session=True)
    try:
        text, _ = process.communicate(timeout=timeout)
        code = process.returncode
    except subprocess.TimeoutExpired:
        os.killpg(process.pid, signal.SIGKILL)
        text, _ = process.communicate()
        code, text = 124, (text or "") + f"\nTIMED OUT after {timeout} s: the run's whole process group was ended\n"
    LOG.write(f"\n$ {' '.join(command)}\n{text}\n[exit {code}]\n"); LOG.flush()
    return code, text

def cargo_test(package, *filters, lib=True):
    return ("cargo", "test", "-p", package, "--locked", *(["--lib"] if lib else []), *filters)

SOLDIER_TESTS = cargo_test("sim", "soldiers::tests")
SOLDIER_TESTS_ALL = cargo_test("sim")
# C2's files and commands.
READ = "crates/content/src/read.rs"
MOVEMENT = "crates/content/src/movement.rs"
SCHEMA = "crates/content/src/schema.rs"
PAGE_CONTENT = "packages/client/src/app/content.ts"
CONVERTER = "packages/client/scripts/testlines.mjs"
TABLE = "content/source/testlines-table.json"
SOLDIER_FILE = "content/movement/soldier.json"
MOVEMENT_TESTS = cargo_test("content", "movement::tests")
SCHEMA_TESTS = cargo_test("content", "schema::tests")
CONTENT_TESTS = cargo_test("content")
VITEST = ("node", f"{ROOT}/node_modules/vitest/vitest.mjs", "run", "--root", f"{ROOT}/packages/client")
PAGE_TESTS = (*VITEST, "src/app/content.test.ts")
CONVERTER_TESTS = (*VITEST, "scripts/testlines.test.mjs")
CONVERTER_CHECK = ("node", f"{ROOT}/packages/client/scripts/testlines.mjs", "--check")
SANDBOX_RULE = "a row with no place in his Export fills a field with its own value and names its place in his sandbox"
# C3's files and commands.
RULES = "crates/sim/src/rules.rs"
FMATH = "crates/sim/src/fmath.rs"
SCAN = "crates/sim/tests/rules_scan.rs"
MARKING = "crates/sim/tests/support/marking.rs"
LAYERING = "crates/devtools/tests/layering.rs"
ROOT_MANIFEST = "Cargo.toml"
RULES_TESTS = cargo_test("sim", "rules::tests")
FMATH_TESTS = cargo_test("sim", "fmath::tests")
SCAN_TESTS = ("cargo", "test", "-p", "sim", "--locked", "--test", "rules_scan")
LAYERING_TESTS = ("cargo", "test", "-p", "devtools", "--locked", "--test", "layering")
DEPENDENCY_TESTS = ("cargo", "test", "-p", "devtools", "--locked", "--test", "dependency_rules")
LIBM_OPS = "crates/devtools/src/rules/libm_ops.rs"
LIBM_EXPECTED = "crates/devtools/vectors/libm-expected.txt"
LIBM_GENERATOR = "crates/devtools/vectors/make_libm_vectors.py"
LIBM_TESTS = ("cargo", "test", "-p", "devtools", "--locked", "--test", "libm_vectors")
LIBM_CHECK = ("python3", "-I", "-B", f"{ROOT}/{LIBM_GENERATOR}", "--check")
# C4's files and commands.
COLLISION = "crates/sim/src/collision.rs"
WORLD = "crates/sim/src/world.rs"
ROOM = "crates/room/src/lib.rs"
ANY_BYTES = "crates/room/tests/any_bytes.rs"
SIM_WASM = "crates/sim-wasm/src/lib.rs"
PROTOCOL = "crates/protocol/src/messages.rs"
COLLISION_TESTS = cargo_test("sim", "collision::tests")
WORLD_TESTS = cargo_test("sim", "world::tests")
STATE_RULE = ("cargo", "test", "-p", "sim", "--locked", "--test", "state_rule")
ROOM_TESTS = cargo_test("room")
ANY_BYTES_TESTS = ("cargo", "test", "-p", "room", "--locked", "--test", "any_bytes")
SIM_WASM_TESTS = cargo_test("sim-wasm")
STEP_ALLOC = ("cargo", "test", "-p", "sim-wasm", "--locked", "--test", "step_alloc")
AIM_REACH = ("cargo", "test", "-p", "devtools", "--locked", "--test", "aim_reach")
# C5's files and commands.
BODY = "crates/sim/src/body.rs"
# Test 21 in its two halves (the advisor agent's second ruling, 2): both run by one filter; a plant's line names each
# half that went red and each rule it broke on each shape, from the halves' own failure messages.
ORACLE = cargo_test("sim", "collision::tests::test_21_")
EXACT_RED = "test collision::tests::test_21_our_sweep_meets_the_exact_geometry ... FAILED"
LIBRARY_RED = "test collision::tests::test_21_the_librarys_cylinder_checks_our_sweep ... FAILED"
ORACLE_FAILED = "test 21 failed, the "
# C5's movement: its files and commands (the yard's tests run with the tree and with every shape each tick).
MOVE = "crates/sim/src/movement.rs"
WORLD_RS = "crates/sim/src/world.rs"
WASM_LIB = "crates/sim-wasm/src/lib.rs"
YARD = cargo_test("sim", "movement_yard::")
WORLD_TESTS = cargo_test("sim", "world::tests::")
STEP_ALLOC = ("cargo", "test", "-p", "sim", "--locked", "--test", "step_alloc")
RECORDINGS_TESTS = ("cargo", "test", "-p", "devtools", "--locked", "--test", "recordings")
def red(test):
    return f"test {test} ... FAILED"
Y = "movement_yard::"
W = "world::tests::"

# The test-only module built again from the tree as it stands, then the rule tests under Node (local-checks.sh's lines).
NODE_RULES = ("bash", "-c", f"node {ROOT}/packages/client/scripts/build.mjs --wasm-only && node {ROOT}/node_modules/vitest/vitest.mjs run --root {ROOT}/packages/sim-worker --dir {ROOT}/packages/sim-worker/boundary")
WASM_FLIP = ("        exp_bytes.extend_from_slice(&exp_of(*x).to_bits().to_le_bytes());",
             "        exp_bytes.extend_from_slice(&(exp_of(*x).to_bits() ^ u64::from(cfg!(target_arch = \"wasm32\"))).to_le_bytes());")

# name, kind, what the defect is, the edits (file, text there once, its replacement), the command, the words its output must hold
PLANTS = [
    # C1: the soldier table (11.7 row 1, PM-0004-15).
    ("R1", "defect", "a spawn that does not raise the slot's generation: an id despawned before resolves again",
     [(SOLDIERS, "        let generation = row.generation.wrapping_add(1);\n", "        let generation = row.generation;\n")],
     SOLDIER_TESTS, ["test soldiers::tests::a_stale_id_never_resolves ... FAILED"]),
    ("R2", "defect", "a despawn that leaves the row occupied: the despawned id still resolves",
     [(SOLDIERS, "        *row = Soldier {\n            generation: row.generation,\n            ..Soldier::EMPTY\n        };\n        true",
                 "        *row = Soldier {\n            generation: row.generation,\n            flags: OCCUPIED,\n            ..Soldier::EMPTY\n        };\n        true")],
     SOLDIER_TESTS, ["test soldiers::tests::a_stale_id_never_resolves ... FAILED"]),
    ("RC1", "control", "the clean tree: the soldier table's tests",
     [], SOLDIER_TESTS, ["test result: ok. 6 passed"]),
    # C2: content's thirteen fields at version 2 (the advisor agent's VERSION-RULE conditions; the build order's C2).
    ("V1", "defect", "the typed read takes versions from 1 again: a movement file at version 1 is read as version 2",
     [(READ, "        whole_in(node, &path, newest, newest).map_err(", "        whole_in(node, &path, 1, newest).map_err(")],
     MOVEMENT_TESTS, ["test movement::tests::version_2_is_read_and_every_other_version_is_refused_as_a_version ... FAILED"]),
    ("V1b", "defect", "the same lower bound of 1, seen by the header's own test at newest 2 (the ruling's read.rs test)",
     [(READ, "        whole_in(node, &path, newest, newest).map_err(", "        whole_in(node, &path, 1, newest).map_err(")],
     cargo_test("content", "read::tests"), ["test read::tests::the_header_takes_the_newest_version_only ... FAILED"]),
    ("V2", "defect", "the page takes the old range of versions again: a movement file at version 1 is delivered",
     [(PAGE_CONTENT, "    if (format !== kind.format || version !== kind.newest) return fault;",
                     '    if (format !== kind.format || typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > kind.newest) return fault;')],
     PAGE_TESTS, ["each kind is read at its newest version only: a movement file at version 1 or 3 is refused", "1 failed"]),
    ("V3", "defect", "the converter writes version 1: its header is no longer the loader's movement version",
     [(CONVERTER, 'export const HEADER = { format: "shamble-movement", id: "soldier", version: 2 };',
                  'export const HEADER = { format: "shamble-movement", id: "soldier", version: 1 };')],
     CONVERTER_TESTS, ["the header's format and version are the movement kind's own in the loader's source", "failed"]),
    ("F1", "defect", "a member read from another field's place: two of version 2's fields swapped in the read",
     [(MOVEMENT, "        push_sideways_share,\n        push_keep_going_share,\n        push_most_m_per_step,\n        push_head_on_gate_m_per_s,\n        push_keep_going_gate_m_per_s,\n    ] = values;",
                 "        push_keep_going_share,\n        push_sideways_share,\n        push_most_m_per_step,\n        push_head_on_gate_m_per_s,\n        push_keep_going_gate_m_per_s,\n    ] = values;")],
     MOVEMENT_TESTS, ["test movement::tests::the_fields_of_version_2_each_land_in_their_own_member ... FAILED"]),
    ("F2", "defect", "a new field without its schema description",
     [(SCHEMA, '    ("movement", "push_keep_going_gate_m_per_s", "The keep-going limit applies only when he moves faster than this, in metres per second."),\n', "")],
     SCHEMA_TESTS, ["test schema::tests::every_property_has_one_description_and_the_table_no_other ... FAILED"]),
    ("S1", "defect", "the converter takes a sandbox row without its place in his sandbox",
     [(CONVERTER, 'fromSandbox && (typeof row.sandbox !== "string" || row.sandbox.trim() === "" || ', "fromSandbox && (")],
     CONVERTER_TESTS, ["a sandbox row without its value, its place or its field, and an Export row with a value of its own, are refused", "1 failed"]),
    ("S2", "defect", "the converter takes an Export row that carries a value or a sandbox line of its own",
     [(CONVERTER, '!fromSandbox && (Object.hasOwn(row, "value") || Object.hasOwn(row, "sandbox"))', "!fromSandbox && false")],
     CONVERTER_TESTS, ["a sandbox row without its value, its place or its field, and an Export row with a value of its own, are refused", "1 failed"]),
    ("S3", "defect", "a measured. place read while his Export's values hold a group of that name too (a place naming two values)",
     [(CONVERTER, '  return own(own(exp, "values"), "measured") === undefined ? own(own(exp, "measured"), steps[1]) : undefined;',
                  '  return own(own(exp, "measured"), steps[1]);')],
     CONVERTER_TESTS, ["his Export's measured block is read by a measured. place, and by none while the values hold a group of that name", "1 failed"]),
    ("S4", "defect", "the converter reads no measured block: the body height row finds nothing in his Export",
     [(CONVERTER, '  if (steps[0] !== "measured") return own(own(own(exp, "values"), steps[0]), steps[1]);',
                  '  return own(own(own(exp, "values"), steps[0]), steps[1]);')],
     CONVERTER_TESTS, ["his Export's measured block is read by a measured. place, and by none while the values hold a group of that name", "failed"]),
    ("T1", "defect", "the real table's planted row: the body height row claims a place his Export does not have",
     [(TABLE, '      "export": "measured.soldier_height_m",', '      "export": "measured.soldier_height_cm",')],
     CONVERTER_CHECK, ['("measured.soldier_height_cm"): his Export has no such value']),
    ("T2", "defect", "the real table: a sandbox row with its place in his sandbox emptied",
     [(TABLE, '      "sandbox": "src/movement.ts:59-60, used :163, :194, :199",', '      "sandbox": "",')],
     CONVERTER_CHECK, [SANDBOX_RULE]),
    ("T3", "defect", "the real content file: a sandbox value one hundredth away from his sandbox's",
     [(SOLDIER_FILE, '  "foot_radius_m": 0.15,', '  "foot_radius_m": 0.16,')],
     CONVERTER_CHECK, ["foot_radius_m is 0.16, and his sandbox has 0.15 (src/movement.ts:59-60, used :163, :194, :199)"]),
    # C3: the rules, the facings, the spawn table, the libm rule, the shared marking and layering (11.7 rows 2, 3, 5,
    # 32 and 35's order half; F1).
    ("P1", "defect", "the stop's easing taken from the speed-up time",
     [(RULES, "        let stop_rate = core::f64::consts::LN_10 / m.stop_time_to_10pct_s;",
              "        let stop_rate = core::f64::consts::LN_10 / m.speed_up_time_to_90pct_s;")],
     RULES_TESTS, ["test rules::tests::each_field_reaches_its_own_rules_and_no_other ... FAILED"]),
    ("P2", "defect", "one refusal removed: a foot wider than the body plays",
     [(RULES, "        if m.foot_radius_m > m.body_radius_m {", "        if m.foot_radius_m > m.body_radius_m && false {")],
     RULES_TESTS, ["test rules::tests::what_no_rule_can_use_is_refused_by_name ... FAILED"]),
    ("P3", "defect", "a quarter turn negated with -v: 90 degrees faces (1, -0)",
     [(FMATH, "        1 => [cos, 0.0 - sin],", "        1 => [cos, -sin],")],
     FMATH_TESTS, ["test fmath::tests::the_quarter_turns_are_exact_and_carry_no_minus_zero ... FAILED"]),
    ("P4", "defect", "no quarter turns taken out: 90 degrees gives a cosine of 6.1e-17",
     [(FMATH, "    let (quarter, turned) = if deg < 90.0 {", "    let (quarter, turned) = if deg < 1000.0 {")],
     FMATH_TESTS, ["test fmath::tests::the_quarter_turns_are_exact_and_carry_no_minus_zero ... FAILED"]),
    ("P5", "defect", "the spawn table in the file's order",
     [(SOLDIERS, "    spawns.sort_by(|a, b| a.id.as_bytes().cmp(b.id.as_bytes()));\n", "")],
     SOLDIER_TESTS_ALL, ["test soldiers::tests::the_spawn_table_is_ranked_by_id_in_byte_order ... FAILED"]),
    ("P6", "defect", "the libm rule switched to a name list: the grouped import and a routine in another function pass",
     [(SCAN, "    if text(at + 1) != \"::\" || !is_name(routine) || text(at + 3) != \"(\" {",
             "    return [\"expm1\", \"expf\", \"sincosf\", \"atan2f\", \"sin\"].contains(&routine).then(|| \"are a routine on the list\".to_owned());\n    if text(at + 1) != \"::\" || !is_name(routine) || text(at + 3) != \"(\" {")],
     SCAN_TESTS, ["test the_later_rules_find_each_planted_breach_once_and_pass_what_they_allow ... FAILED"]),
    ("P7", "defect", "the marking takes a mark at any depth: a macro's or a nested module's mark hides content",
     [(MARKING, "        let marked = depth == 0 && (0..MARK.len()).all(|k| plain(at + k, MARK[k]));",
                "        let marked = (0..MARK.len()).all(|k| plain(at + k, MARK[k]));")],
     LAYERING_TESTS, ["test each_planted_naming_of_content_is_found_and_the_allowed_ones_pass ... FAILED"]),
    ("P8", "defect", "the layering rule reads path heads only: `extern crate content as c;` passes",
     [(LAYERING, "        if name == \"content\" {", "        if name == \"content\" && next == \"::\" {")],
     LAYERING_TESTS, ["test each_planted_naming_of_content_is_found_and_the_allowed_ones_pass ... FAILED"]),
    ("P9", "defect", "the marking without the visibility allowance: content's pub(crate) tests module read as shipped",
     [(MARKING, "            if plain(item, \"pub\") {", "            if plain(item, \"pub\") && false {")],
     SCAN_TESTS, ["test the_content_crate_keeps_its_rules ... FAILED"]),
    ("P10", "defect", "the root's libm line loosened from =0.2.16 to 0.2.16 (the lockfile still holds 0.2.16)",
     [(ROOT_MANIFEST, "libm = \"=0.2.16\"", "libm = \"0.2.16\"")],
     DEPENDENCY_TESTS, ["the root Cargo.toml's libm line is the batch's"]),
    # C3's vectors (PM-0004-22; rust-reviewer's blocks 17 and 18): a one-target change, a changed record, a changed header,
    # a changed generator; the last plant here leaves the built module planted, so the control after it builds it again.
    ("PV1", "defect", "one bit of every exp output flipped on wasm32 only: Node's check goes red",
     [(LIBM_OPS, *WASM_FLIP)], NODE_RULES, ["libm's exponential and sine-and-cosine give the outputs the native build recorded", "failed"]),
    ("PV1n", "control", "the same plant natively: the native check stays green (the change is the wasm32 target's alone)",
     [(LIBM_OPS, *WASM_FLIP)], LIBM_TESTS, ["test result: ok. 2 passed"]),
    ("PV2", "defect", "the recorded exp digest moved one step: the native check goes red",
     [(LIBM_EXPECTED, "exp 33646 551ff1fa383a1f22", "exp 33646 551ff1fa383a1f23")],
     LIBM_TESTS, ["test libm_s_two_routines_give_the_recorded_outputs ... FAILED", "not the committed outputs: exp 33646 551ff1fa383a1f22 where the file has exp 33646 551ff1fa383a1f23"]),
    ("PV3", "defect", "the header names other inputs (its sha256 moved): named as such before anything is worked out",
     [(LIBM_EXPECTED, " 0ee2be59b56e571b7de333113116fce5160b7a3e0f828bb45f9d9da62ccdd052", " 1ee2be59b56e571b7de333113116fce5160b7a3e0f828bb45f9d9da62ccdd052")],
     LIBM_TESTS, ["test libm_s_two_routines_give_the_recorded_outputs ... FAILED", "the inputs are not the ones the expected file's header names"]),
    ("PV4", "defect", "the generator moved one grid step: its --check refuses the committed inputs",
     [(LIBM_GENERATOR, "    ex = [-((LN_10 / (k / 1000)) * DT) for k in range(1, 5001)]", "    ex = [-((LN_10 / (k / 1000)) * DT) for k in range(2, 5002)]")],
     LIBM_CHECK, ["libm-inputs.bin is not what this script makes"]),
    ("PVC1", "control", "the clean tree: the test-only module built again and the rule tests under Node", [], NODE_RULES, ["Test Files  6 passed (6)", "Tests  41 passed (41)"]),
    ("PVC2", "control", "the clean tree: the native vectors and the generator's check", [], LIBM_TESTS, ["test result: ok. 2 passed"]),
    # C3's fix pass (security-auditor's M1, L3 and L4 on d7e260f7).
    ("P11", "defect", "M1 put back: an escaped quote's character ends at the escaped quote, so `['\\'','{']` opens a brace (layering)",
     [(MARKING, "                let mut end = if escaped { open + 3 } else { open + 2 };", "                let mut end = open + 2;")],
     LAYERING_TESTS, ["test each_planted_naming_of_content_is_found_and_the_allowed_ones_pass ... FAILED"]),
    ("P11b", "defect", "M1 put back, seen by the content crate's panic scan",
     [(MARKING, "                let mut end = if escaped { open + 3 } else { open + 2 };", "                let mut end = open + 2;")],
     SCAN_TESTS, ["test each_breach_planted_in_content_code_is_found_once_and_by_name ... FAILED"]),
    ("P12", "defect", "L3 undone: a manifest line with an escape is read as written",
     [(LAYERING, "        if line.contains('\\\\') {", "        if line.contains('\\\\') && false {")],
     LAYERING_TESTS, ["test each_planted_naming_of_content_is_found_and_the_allowed_ones_pass ... FAILED"]),
    ("P13", "defect", "L4 undone: a pub type alias of a content type is not counted as handed on",
     [(LAYERING, "matches!(token.text.as_str(), \"use\" | \"extern\" | \"type\")", "matches!(token.text.as_str(), \"use\" | \"extern\")")],
     LAYERING_TESTS, ["test each_planted_naming_of_content_is_found_and_the_allowed_ones_pass ... FAILED"]),
    ("RC2", "control", "the clean tree: sim's unit tests (59 from C4 on: 46 at C3)", [], SOLDIER_TESTS_ALL, ["test result: ok. 59 passed"]),
    ("RC3", "control", "the clean tree: the rule scan", [], SCAN_TESTS, ["test result: ok. 9 passed"]),
    ("RC4", "control", "the clean tree: layering", [], LAYERING_TESTS, ["test result: ok. 4 passed"]),
    ("RC5", "control", "the clean tree: the dependency rules", [], DEPENDENCY_TESTS, ["test result: ok. 3 passed"]),
    ("VC1", "control", "the clean tree: the content crate's tests", [], CONTENT_TESTS, ["test result: ok. 46 passed"]),
    ("VC2", "control", "the clean tree: the page's content tests", [], PAGE_TESTS, ["Tests  ", " passed"]),
    ("VC3", "control", "the clean tree: the converter's tests", [], CONVERTER_TESTS, ["Tests  17 passed (17)"]),
    ("VC4", "control", "the clean tree: the converter's check on the real table and content file", [], CONVERTER_CHECK,
     ["content/movement/soldier.json: 28 values, 16 from his Export (sha256 a9d47785...) and 12 from his sandbox, each as the table names it"]),
    # C4: the bounds in whole centimetres (netcode-architect's 7.3, its plants P1 to P3), the aim and move checks
    # (T2-6, N-1), the start (W-1, W-2, W-4), the room's half (W-3, the pin, T-E), T2-7, T-A, T-B, row 25, B5 (c), the
    # NONE tie (9.3 f, 8.3).
    ("B1", "defect", "the bounds by plain rounding up and down, with no grid test: a lower face at 0.55 lands on 56",
     [(COLLISION, "    if let Some(steps) = on_grid(value, BOUNDS_GRID) {\n        return steps;\n    }\n    let per_metre = f64::from(BOUNDS_GRID.per_metre);\n",
                  "    let per_metre = f64::from(BOUNDS_GRID.per_metre);\n    let _ = on_grid;\n    return (if lower { (value * per_metre).ceil() } else { (value * per_metre).floor() }) as i64;\n")],
     COLLISION_TESTS, ["test collision::tests::bounds_on_the_grid_are_their_own_count_of_whole_centimetres ... FAILED"]),
    ("B2", "defect", "off the grid the lower faces rounded outward (floored): -32.004 on -3,201, 1 cm outside the map",
     [(COLLISION, "    if lower && nearest / per_metre < value {\n        steps.saturating_add(1)", "    if lower && nearest / per_metre > value {\n        steps.saturating_sub(1)")],
     COLLISION_TESTS, ["test collision::tests::bounds_off_the_grid_take_the_next_whole_centimetre_inward ... FAILED",
                       "test collision::tests::the_aims_box_lies_inside_the_bounds_and_the_reach_and_a_map_past_the_reach_still_builds ... FAILED"]),
    ("B3", "defect", "a refusal of bounds past the aim's reach in the build: the 2 km map does not build",
     [(COLLISION, "        let bounds_cm = aim_box(map.bounds.min, map.bounds.max);\n",
                  "        let bounds_cm = aim_box(map.bounds.min, map.bounds.max);\n        if map.bounds.max[0] > 327.67 || map.bounds.min[0] < -327.67 {\n            return Err(WorldError::Bounds);\n        }\n")],
     COLLISION_TESTS, ["test collision::tests::the_aims_box_lies_inside_the_bounds_and_the_reach_and_a_map_past_the_reach_still_builds ... FAILED"]),
    ("B4", "defect", "an empty box kept: bounds wholly past the reach give a box with its low corner above its high one",
     [(COLLISION, "        if low > high {\n            return None;\n        }\n", "")],
     COLLISION_TESTS, ["test collision::tests::the_aims_box_lies_inside_the_bounds_and_the_reach_and_a_map_past_the_reach_still_builds ... FAILED"]),
    ("B5", "defect", "the aim's lower faces left out of the box (`<` for `<=`)",
     [(COLLISION, "(0..3).all(|axis| low[axis] <= at[axis] && at[axis] <= high[axis])", "(0..3).all(|axis| low[axis] < at[axis] && at[axis] <= high[axis])")],
     COLLISION_TESTS, ["test collision::tests::an_aim_is_held_on_each_face_of_the_box_and_refused_one_centimetre_past_it ... FAILED"]),
    ("W1", "defect", "W-1: his aim at spawn the origin, not \"no aim yet\"",
     [(SOLDIERS, "            aim_cm: AimCm::NONE,\n            ..Soldier::EMPTY", "            aim_cm: AimCm { x: 0, y: 0, z: 0 },\n            ..Soldier::EMPTY")],
     WORLD_TESTS, ["test world::tests::a_new_world_holds_his_soldier_at_the_first_spawn_and_nothing_else ... FAILED"]),
    ("W2", "defect", "W-1: his stamina empty at spawn",
     [(WORLD, "            row.stamina = rules.stamina_full;\n", "            let _ = rules;\n")],
     WORLD_TESTS, ["test world::tests::a_new_world_holds_his_soldier_at_the_first_spawn_and_nothing_else ... FAILED"]),
    ("W3", "defect", "W-1: his soldier in slot 1",
     [(WORLD, "soldiers.spawn(PLAYER_SLOT, first.at, first.facing)", "soldiers.spawn(1, first.at, first.facing)")],
     WORLD_TESTS, ["test world::tests::a_new_world_holds_his_soldier_at_the_first_spawn_and_nothing_else ... FAILED"]),
    ("W4", "defect", "W-1: not grounded at spawn",
     [(WORLD, "            row.flags |= GROUNDED;\n", "")],
     WORLD_TESTS, ["test world::tests::a_new_world_holds_his_soldier_at_the_first_spawn_and_nothing_else ... FAILED"]),
    ("W5", "defect", "W-4: the fold makes his row on a map with no spawn",
     [(WORLD, "            if let Some(row) = self.soldiers.occupied_mut(PLAYER_SLOT) {\n                row.held_move",
                  "            let _ = self.soldiers.spawn(PLAYER_SLOT, V3::new(0.0, 0.0, 0.0), [1.0, 0.0]);\n            if let Some(row) = self.soldiers.occupied_mut(PLAYER_SLOT) {\n                row.held_move")],
     WORLD_TESTS, ["test world::tests::a_map_with_no_spawn_makes_no_soldier_and_the_fold_touches_no_row ... FAILED"]),
    ("W6", "defect", "N-1: every command's aim taken, \"no aim yet\" too: a tick of [A, no aim] loses A",
     [(WORLD, "                if command.aim != AimCm::NONE {\n                    row.aim_cm = command.aim;\n                }", "                row.aim_cm = command.aim;")],
     ROOM_TESTS, ["test tests::no_aim_yet_is_taken_on_any_map_and_keeps_the_aim_the_row_holds ... FAILED"]),
    ("W7", "defect", "row 25: a row field left out of the shared bytes (the held move)",
     [(WORLD, "    sink.bytes(\"soldier.held_move\", &[move_x as u8, move_y as u8]);\n", "    let _ = (move_x, move_y);\n")],
     WORLD_TESTS, ["test world::tests::state_bytes_have_a_fixed_order_and_width ... FAILED"]),
    ("W8", "defect", "T2-6: the move's reach with `<` for `<=`: (127, 0) refused",
     [(WORLD, "    x * x + y * y <= MOVE_REACH * MOVE_REACH", "    x * x + y * y < MOVE_REACH * MOVE_REACH")],
     ROOM_TESTS, ["test tests::a_move_past_the_reach_and_an_aim_outside_the_map_are_refused_and_counted ... FAILED"]),
    ("RM1", "defect", "T2-6: the aim held to its type's range only: an aim 1 cm past a face is taken",
     [(ROOM, "            if aim != AimCm::NONE && !self.statics.holds_cm(aim) {", "            if aim != AimCm::NONE && aim.x == i16::MIN {")],
     ROOM_TESTS, ["test tests::a_move_past_the_reach_and_an_aim_outside_the_map_are_refused_and_counted ... FAILED"]),
    ("RM2", "defect", "T2-6: `refused_aim` left out of `refused()`",
     [(ROOM, "        let wishes = self.refused_move.wrapping_add(self.refused_aim);", "        let wishes = self.refused_move;")],
     ROOM_TESTS, ["test tests::a_move_past_the_reach_and_an_aim_outside_the_map_are_refused_and_counted ... FAILED"]),
    ("RM3", "defect", "N-1: \"no aim yet\" sent through the bounds: refused on a map that leaves the origin out",
     [(ROOM, "            if aim != AimCm::NONE && !self.statics.holds_cm(aim) {", "            if !self.statics.holds_cm(aim) {")],
     ROOM_TESTS, ["test tests::no_aim_yet_is_taken_on_any_map_and_keeps_the_aim_the_row_holds ... FAILED"]),
    ("RM4", "defect", "N-1: any aim with x -32,768 read as \"no aim yet\": the two malformed aims taken",
     [(ROOM, "            if aim != AimCm::NONE && !self.statics.holds_cm(aim) {", "            if aim.x != i16::MIN && !self.statics.holds_cm(aim) {")],
     ROOM_TESTS, ["test tests::no_aim_yet_is_taken_on_any_map_and_keeps_the_aim_the_row_holds ... FAILED"]),
    ("RM5", "defect", "W-3: the fill with the move (0, 0)",
     [(ROOM, "                    move_x: command.move_x,\n                    move_y: command.move_y,", "                    move_x: 0,\n                    move_y: 0,")],
     ROOM_TESTS, ["test tests::his_soldier_stands_before_the_join_and_the_wire_s_move_reaches_his_row ... FAILED"]),
    ("RM6", "defect", "W-3: the join answer's slot 1",
     [(ROOM, "                slot: JOIN_SLOT,", "                slot: 1,")],
     ROOM_TESTS, ["test tests::his_soldier_stands_before_the_join_and_the_wire_s_move_reaches_his_row ... FAILED"]),
    ("RM7", "defect", "the pin: the last command fed again on a starved tick",
     [(ROOM, "        let handed = run.get(..ran).unwrap_or(&[]);",
             "        let refed = [self.last_run.map_or(PlayerCommand::NONE, |last| last.command)];\n        let handed = if ran == 0 && self.last_run.is_some() { &refed[..] } else { run.get(..ran).unwrap_or(&[]) };")],
     ROOM_TESTS, ["test tests::a_starved_tick_hands_the_world_no_command_and_the_row_keeps_the_held_move ... FAILED"]),
    ("RM8", "defect", "T-E: the room's static world cloned every tick",
     [(ROOM, "        let mut run = [PlayerCommand::NONE; CATCH_UP_CAP];", "        let _copy = self.statics.clone();\n        let mut run = [PlayerCommand::NONE; CATCH_UP_CAP];")],
     STEP_ALLOC, ["test a_tick_of_the_local_match_takes_no_memory_once_the_match_is_warm ... FAILED"]),
    ("AB1", "defect", "T2-7: an honest move drawn over the whole i8 range: the identity of the refused moves breaks",
     [(ANY_BYTES, "            if move_in_reach(x, y) {", "            if move_in_reach(x, y) || x == x {")],
     ANY_BYTES_TESTS, ["test the_room_keeps_its_rules_whatever_arrives ... FAILED"]),
    ("TA1", "defect", "T-A: a field of the world bound in both visit and visit_shared",
     [(WORLD, "            tick: _,\n            player: _,", "            tick,\n            player: _,")],
     STATE_RULE, ["test every_field_of_the_state_is_hashed_once_in_its_own_part ... FAILED"]),
    ("TB1", "defect", "T-B: a static count in spawn_points moving each later build's spawn by 1 mm",
     [(SOLDIERS, "            let [x, y, z] = narrow(spawn.at);\n",
                 "            static BUILDS: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0);\n            let later = BUILDS.fetch_add(1, std::sync::atomic::Ordering::Relaxed) as f32 * 0.001;\n            let [x, y, z] = narrow(spawn.at);\n            let x = x + later;\n")],
     WORLD_TESTS, ["test world::tests::one_bundle_loaded_and_built_twice_gives_the_same_match ... FAILED"]),
    ("SW1", "defect", "B5 (c): the first of several movement documents taken silently",
     [(SIM_WASM, "    let [movement] = set.movements() else {\n        let found = set.movements().len();\n        return Err(CreateError::Soldier { found });\n    };",
                 "    let Some(movement) = set.movements().first() else {\n        return Err(CreateError::Soldier { found: 0 });\n    };")],
     SIM_WASM_TESTS, ["test tests::a_bundle_without_exactly_one_movement_document_or_with_one_that_does_not_play_makes_no_match ... FAILED"]),
    ("NT1", "defect", "the two NONEs untied: the wire's at x -32,767: the room does not build",
     [(PROTOCOL, "    pub const NONE: Self = Self {\n        x: i16::MIN,", "    pub const NONE: Self = Self {\n        x: -32_767,")],
     ROOM_TESTS, ["AimPoint::NONE.x == AimCm::NONE.x"]),
    # The wire's NONE moved alone is the tie's to refuse (NT1: the room does not build, so neither does this test's
    # crate); moved with the simulation's, still tied, it lies inside the reach, and the reach test goes red.
    ("NT2", "defect", "both NONEs at x -32,767, still tied, inside the reach: the reach test goes red",
     [(PROTOCOL, "    pub const NONE: Self = Self {\n        x: i16::MIN,", "    pub const NONE: Self = Self {\n        x: -32_767,"),
      ("crates/sim/src/aim.rs", "    pub const NONE: Self = Self {\n        x: i16::MIN,", "    pub const NONE: Self = Self {\n        x: -32_767,")],
     AIM_REACH, ["test the_reach_is_what_the_aim_points_fields_hold ... FAILED"]),
    ("C4C1", "control", "the clean tree: the collision tests", [], COLLISION_TESTS, ["test result: ok. 15 passed"]),
    ("C4C2", "control", "the clean tree: the room's unit tests", [], ROOM_TESTS, ["test result: ok. 22 passed"]),
    ("C4C3", "control", "the clean tree: the room's fuzz test", [], ANY_BYTES_TESTS, ["test result: ok. 1 passed"]),
    ("C4C4", "control", "the clean tree: the state rule", [], STATE_RULE, ["test result: ok. 2 passed"]),
    ("C4C5", "control", "the clean tree: the players' module's unit tests", [], SIM_WASM_TESTS, ["test result: ok. 19 passed"]),
    ("C4C6", "control", "the clean tree: the local match's allocation count", [], STEP_ALLOC, ["test result: ok. 1 passed"]),
    ("C4C7", "control", "the clean tree: the aim's reach", [], AIM_REACH, ["test result: ok. 1 passed"]),
    # C5: test 21 in its two halves (11.7 row 21's plants, the prototype's corner miss the oracle found, and the advisor
    # agent's second ruling, 2.1 and 2.4: a plant for each half by itself; each line says which half caught it).
    ("O1", "defect", "test 21: a ramp's side judged at its high end's height (PM-0004-35's draft bite: which half catches it)",
     [(BODY, "    let top = height_near(solid, x, z);\n    if rules.headroom_feet",
             "    let top = if ramp_of(solid).is_some() { solid.max[1] } else { height_near(solid, x, z) };\n    if rules.headroom_feet")],
     ORACLE, [ORACLE_FAILED]),
    ("O1Y", "defect", "O1's defect against the yard's tests (what catches it beside test 21)",
     [(BODY, "    let top = height_near(solid, x, z);\n    if rules.headroom_feet",
             "    let top = if ramp_of(solid).is_some() { solid.max[1] } else { height_near(solid, x, z) };\n    if rules.headroom_feet")],
     YARD, ["test result: FAILED"]),
    ("O2", "defect", "test 21: the prototype's corner miss put back (a start in a corner region of the grown box finds nothing)",
     [(BODY, "        if !(outside_x && outside_z) {\n            return None;\n        }", "        if outside_x || outside_z {\n            return None;\n        }")],
     ORACLE, [EXACT_RED]),
    ("O3", "defect", "test 21: a corner reported as no contact",
     [(BODY, "    if disc < 0.0 {\n        return None;\n    }", "    if disc < 0.0 || r > 0.0 {\n        return None;\n    }")],
     ORACLE, [EXACT_RED]),
    ("O4", "defect", "test 21's exact half by itself: our sweep's footprint moved 5e-7 m on x (red on every shape; the library half's verdict reported apart)",
     [(BODY, ") -> Option<(f32, f32, f32)> {\n    let (qx, qz) = (\n        clamp_f32(px, low[0], high[0]),",
             ") -> Option<(f32, f32, f32)> {\n    let (low, high) = ([low[0] + 5e-7, low[1]], [high[0] + 5e-7, high[1]]);\n    let (qx, qz) = (\n        clamp_f32(px, low[0], high[0]),")],
     ORACLE, [EXACT_RED] + [f"{shape}: a contact more than 3e-7 m off" for shape in ("box", "beam", "ramp")]),
    ("O5", "defect", "test 21's library half by itself, above its 1 mm: our sweep's footprint grown by 2 mm (red through (ii) and (iii) on every shape; the exact half's verdict reported apart)",
     [(BODY, ") -> Option<(f32, f32, f32)> {\n    let (qx, qz) = (\n        clamp_f32(px, low[0], high[0]),",
             ") -> Option<(f32, f32, f32)> {\n    let (low, high) = ([low[0] - 2e-3, low[1] - 2e-3], [high[0] + 2e-3, high[1] + 2e-3]);\n    let (qx, qz) = (\n        clamp_f32(px, low[0], high[0]),")],
     ORACLE, [LIBRARY_RED] + [f"{shape}: {rule} failed" for shape in ("box", "beam", "ramp") for rule in ("(ii) C", "(iii)")]),
    ("OC1", "control", "the clean tree: test 21's two halves", [], ORACLE, ["test result: ok. 2 passed"]),
    # C5: the movement's rows, each defect alone (rust-reviewer's 11.7 plants and block 19's, the advisor agent's).
    ("M1", "defect", "row 41: the wall pass's push-out removed (he is left where the sweep put him)",
     [(BODY, ".unwrap_or_else(|| push_out_of(solid, rules, at_now, speed));", ".unwrap_or(at_now);")],
     YARD, [red(Y + "the_wall_pass_after_the_sweep")]),
    ("M2", "defect", "row 41: the candidates never asked again after a push-out (a stale list)",
     [(BODY, "if !self.whole && !held {", "if self.whole && !held {")],
     YARD, [red(Y + "the_wall_pass_after_the_sweep")]),
    ("M3", "defect", "row 41: another tie order (the last of the nearest faces wins)",
     [(BODY, "if face.0 < nearest_face.0 {", "if face.0 <= nearest_face.0 {")],
     YARD, [red(Y + "the_wall_pass_after_the_sweep")]),
    ("M4", "defect", "row 41: the speed into the face he is pushed out of kept",
     [(BODY, "speed.0 * ox + speed.1 * oz;\n    if into < 0.0 {", "speed.0 * ox + speed.1 * oz;\n    if into < 0.0 && into > 0.0 {")],
     YARD, [red(Y + "the_wall_pass_after_the_sweep")]),
    ("M5", "defect", "rows 6 and 8: the set-back's guard put back (within the width and over the slope, else a push-out)",
     [(BODY, "    if !within_width {\n        return None;\n    }",
             "    let over = along >= solid.min[axis] && along <= solid.max[axis];\n    if !(within_width && over) {\n        return None;\n    }")],
     YARD, [red(Y + "a_raised_ramp_s_low_end_is_gained_from_a_jump"), red(Y + "the_yard_s_steps_ledges_ramps_roofs_thin_wall_and_edges")]),
    ("M6", "defect", "row 10 (its new plant): the sweep's ramp rule removed (a ramp within its width never swept, from beyond its high end too)",
     [(BODY, "if within_width && !beyond_high {", "if within_width {")],
     YARD, [red(Y + "the_set_back_and_a_ramp_s_exposed_high_end")]),
    ("M7", "defect", "row 7: the slab test without \"a >= t0\" and a 1e-6 touch",
     [(BODY, "if gap <= r + TOUCH {", "if gap <= r + TINY {"),
      (BODY, "if near_t > enter || (axis == 2 && near_t >= enter) {", "if near_t > enter {")],
     YARD, [red(Y + "a_start_on_a_face_stays_on_it_to_the_bit")]),
    ("M8", "defect", "row 8: a ramp swept from anywhere outside its footprint, its low end included",
     [(BODY, "            if within_width && !beyond_high {\n                continue;\n            }",
             "            if x > solid.min[0] && x < solid.max[0] && z > solid.min[2] && z < solid.max[2] {\n                continue;\n            }")],
     YARD, [red(Y + "a_raised_ramp_s_low_end_is_gained_from_a_jump")]),
    ("M9", "defect", "rows 9 and 15: the walk's sweep removed (a push-out with no sweep)",
     [(MOVE, "    let swept = body::sweep_circle(\n        &near,\n        rules,\n        counts,\n        (x0, z0),\n        (mx, mz),\n        test_feet,\n        Some(&mut slide),\n    );",
             "    let swept = (x0 + mx, z0 + mz);")],
     YARD, [red(Y + "ramps_met_from_their_sides_and_walked_off_them")]),
    ("M10", "defect", "row 11: the pull moved with no sweep",
     [(MOVE, "(x, z) = body::sweep_circle(&near, rules, counts, (x, z), by, test_feet, None);", "(x, z) = (x + by.0, z + by.1);")],
     YARD, [red(Y + "the_pull_carries_him_onto_the_step_and_never_into_a_wall")]),
    ("M11", "defect", "row 12: \"toward\" without \"or already over it\"",
     [(BODY, "let toward = (nx - x) * vx + (nz - z) * vz > 0.0 || over;", "let toward = (nx - x) * vx + (nz - z) * vz > 0.0 && (over || !over);")],
     YARD, [red(Y + "a_steep_ramp_s_head_is_stood_on_from_the_stepped_feet")]),
    ("M12", "defect", "row 13: the test feet at the tick's start",
     [(MOVE, "        test_feet = if v > 0.0 && vy <= 0.0 {\n            y0 + v * v * rules.inv_two_g\n        } else {\n            y\n        };",
             "        test_feet = y0;")],
     YARD, [red(Y + "walk_off_catches_by_the_phase")]),
    ("M13", "defect", "row 14: the slope head's window without the step",
     [(BODY, "let top = feet + rules.step_up + rules.radius * grade(ramp) + rules.step_allowance;", "let top = feet + rules.radius * grade(ramp) + rules.step_allowance;")],
     YARD, [red(Y + "the_yard_s_steps_ledges_ramps_roofs_thin_wall_and_edges")]),
    ("M14", "defect", "row 15: each HEADROOM-FEET mode run with the other's rule",
     [(BODY, "if rules.headroom_feet == HeadroomFeet::OwnTopNeverWall && top <= feet + TINY {", "if rules.headroom_feet != HeadroomFeet::OwnTopNeverWall && top <= feet + TINY {")],
     YARD, [red(Y + "headroom_and_the_two_modes_on_the_made_layouts")]),
    ("M15", "defect", "row 16: the upward speed kept at the head bump",
     [(MOVE, "            if vy > 0.0 {\n                vy = 0.0;\n            }\n", "")],
     YARD, [red(Y + "the_ceilings_and_the_head_bump_and_the_ledges_from_inside")]),
    ("M16", "defect", "row 17: the landing crossing left out (the landing left to standing, after the walls)",
     [(MOVE, "        if vy <= 0.0\n            && let Some(top) = body::landing_crossed(", "        if vy < vy\n            && let Some(top) = body::landing_crossed(")],
     YARD, [red(Y + "landings_hold_and_a_high_drop_lands_on_the_top")]),
    ("M17", "defect", "row 18: the snap's slope from the ramp under his centre only",
     [(BODY, "if ramp_of(solid).is_some() && overlaps(solid, x, z, rules.foot_radius) {",
             "if ramp_of(solid).is_some() && x >= solid.min[0] && x <= solid.max[0] && z >= solid.min[2] && z <= solid.max[2] {")],
     YARD, [red(Y + "the_five_millimetre_line_and_the_snap_along_a_ramp_s_edge")]),
    ("M18", "defect", "row 19 (on the made table): the air share applied on the ground",
     [(MOVE, "(true, true) => rules.ease_up,", "(true, true) => rules.ease_up_air,")],
     YARD, [red(Y + "the_easing_takes_its_share_from_the_tick_s_start_and_from_the_wish")]),
    ("M19", "defect", "row 6: the 5 mm step allowance dropped (the wall test and the step-up)",
     [(BODY, "let walkable = top <= feet + rules.step_up + rules.step_allowance", "let walkable = top <= feet + rules.step_up"),
      (BODY, "&& top <= test_feet + rules.step_up + rules.step_allowance", "&& top <= test_feet + rules.step_up")],
     YARD, [red(Y + "the_five_millimetre_line_and_the_snap_along_a_ramp_s_edge")]),
    ("M20", "defect", "row 20: the push's share hung on the slot order",
     [(MOVE, "let each = (rules.push_reach - apart) * rules.push_share * 0.5;", "let each = (rules.push_reach - apart) * rules.push_share * if i == 0 { 0.6 } else { 0.4 };")],
     YARD, [red(Y + "the_push_gives_the_same_bits_in_every_slot_order")]),
    ("M21", "defect", "row 42: no refill while locked",
     [(MOVE, "u64::saturating_add(row.stamina, rules.refill),", "u64::saturating_add(row.stamina, if locked { 0 } else { rules.refill }),")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M22", "defect", "row 42: the lock ending at full, not at the return level",
     [(MOVE, "if locked && row.stamina >= rules.returns_at {", "if locked && row.stamina >= rules.stamina_full {")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M23", "defect", "row 42: `>` for `>=` at the return level",
     [(MOVE, "if locked && row.stamina >= rules.returns_at {", "if locked && row.stamina > rules.returns_at {")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M24", "defect", "row 42: the sprint flag worked out before the stamina",
     [(MOVE, "let mut locked = row.flags & SPRINT_LOCKED != 0;", "let mut locked = row.flags & SPRINT_LOCKED != 0;\n    let early = wants && !locked && row.stamina > 0;"),
      (MOVE, "let sprinting = wants && !locked && row.stamina > 0;", "let sprinting = early;")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M25", "defect", "row 42: the sprint drains with no move",
     [(MOVE, "let sprinting = stamina_tick(rules, row, intent.sprint && moving);", "let sprinting = stamina_tick(rules, row, intent.sprint);")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M26", "defect", "row 42: the refill not capped at full",
     [(MOVE, "        row.stamina = u64::min(\n            u64::saturating_add(row.stamina, rules.refill),\n            rules.stamina_full,\n        );",
             "        row.stamina = u64::saturating_add(row.stamina, rules.refill);")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M27", "defect", "row 42: the speed chosen by the sprint flag before the stamina's tick",
     [(MOVE, "let sprinting = stamina_tick(rules, row, intent.sprint && moving);", "let sprinting = row.flags & SPRINTING != 0;\n    stamina_tick(rules, row, intent.sprint && moving);")],
     YARD, [red(Y + "the_stamina_tick_by_tick_on_both_tables")]),
    ("M28", "defect", "row 43: the sides out of the sweep and the put-back keeping the speed into them",
     [(BODY, "for (at, by, limit, ox, oz) in sides {", "for (at, by, limit, ox, oz) in sides.into_iter().take(0) {"),
      (BODY, "if speed.0 < 0.0 {", "if speed.0 < speed.0 {"), (BODY, "if speed.0 > 0.0 {", "if speed.0 > speed.0 {"),
      (BODY, "if speed.1 < 0.0 {", "if speed.1 < speed.1 {"), (BODY, "if speed.1 > 0.0 {", "if speed.1 > speed.1 {")],
     YARD, [red(Y + "the_bounds_are_walls")]),
    ("M29", "defect", "row 43: MOVE-RULES row 8 (c)'s clamp 1 m inside the bounds",
     [(BODY, "let (x_low, x_high) = (low[0] + rules.radius, high[0] - rules.radius);", "let (x_low, x_high) = (low[0] + rules.radius + 1.0, high[0] - rules.radius - 1.0);")],
     YARD, [red(Y + "the_bounds_are_walls")]),
    ("M30", "defect", "row 43: a side swept without his radius",
     [(BODY, "(x, mx, low[0] + rules.radius, -1.0_f32, 0.0_f32),", "(x, mx, low[0], -1.0_f32, 0.0_f32),"),
      (BODY, "(x, mx, high[0] - rules.radius, 1.0, 0.0),", "(x, mx, high[0], 1.0, 0.0),")],
     YARD, [red(Y + "the_bounds_are_walls")]),
    ("M31", "defect", "row 43: the bounds' top left out of the underside search",
     [(BODY, "let top = near.bounds[1][1];\n    if top >= head {", "let top = near.bounds[1][1];\n    if top >= head && top < head {")],
     YARD, [red(Y + "the_bounds_are_walls")]),
    ("M32", "defect", "row 26: the jump's held bit read alone (no press edge)",
     [(WORLD_RS, "jump: player && (held(BUTTON_JUMP) || pressed),", "jump: player && (held(BUTTON_JUMP) || pressed && !pressed),")],
     WORLD_TESTS, [red(W + "the_jump_takes_at_most_one_press_a_tick_and_only_standing")]),
    ("M33", "defect", "row 26: the press edge read alone (the held bit ignored)",
     [(WORLD_RS, "jump: player && (held(BUTTON_JUMP) || pressed),", "jump: player && (held(BUTTON_JUMP) && !held(BUTTON_JUMP) || pressed),")],
     WORLD_TESTS, [red(W + "the_jump_takes_at_most_one_press_a_tick_and_only_standing")]),
    ("M34", "defect", "row 26 (J6): a tick with no command reading Space as not held",
     [(WORLD_RS, "jump: player && (held(BUTTON_JUMP) || pressed),", "jump: player && (held(BUTTON_JUMP) && !commands.is_empty() || pressed),")],
     WORLD_TESTS, [red(W + "the_jump_takes_at_most_one_press_a_tick_and_only_standing")]),
    ("M35", "defect", "MOVE-AXES: the wish's axes swapped",
     [(WORLD_RS, "(f32::from(x) / REACH, f32::from(y) / REACH)", "(f32::from(y) / REACH, f32::from(x) / REACH)")],
     WORLD_TESTS, [red(W + "the_held_move_is_in_the_map_s_own_axes")]),
    ("M36", "defect", "MOVE-AXES: the wish's z negated (the screen's up)",
     [(WORLD_RS, "(f32::from(x) / REACH, f32::from(y) / REACH)", "(f32::from(x) / REACH, 0.0 - f32::from(y) / REACH)")],
     WORLD_TESTS, [red(W + "the_held_move_is_in_the_map_s_own_axes")]),
    ("M37", "defect", "row 38: no cap on the wish (a fed (-128, -128) walks faster than his speed)",
     [(MOVE, "let wish = capped(intent.wish);", "let wish = intent.wish;")],
     WORLD_TESTS, [red(W + "a_move_fed_past_the_reach_is_capped_at_his_speed")]),
    ("M38", "defect", "row 23: the standing search's ground at y 0, not the bounds' bottom",
     [(BODY, "let mut surface = near.floor;", "let mut surface = 0.0_f32;")],
     WORLD_TESTS, [red(W + "the_ground_is_the_bounds_bottom_and_a_spawn_above_it_falls_onto_it")]),
    ("M39", "defect", "row 23's known edge: grounded not set at the spawn (the tick-1 jump dropped)",
     [(WORLD_RS, "            row.flags |= GROUNDED;\n", "")],
     WORLD_TESTS, [red(W + "the_ground_is_the_bounds_bottom_and_a_spawn_above_it_falls_onto_it")]),
    ("M40", "defect", "row 29: the HEADROOM-FEET mode written into his row",
     [(MOVE, "let wish = capped(intent.wish);", "let wish = capped(intent.wish);\n    if rules.headroom_feet == crate::rules::HeadroomFeet::OwnTopNeverWall {\n        row.flags |= 1 << 7;\n    }")],
     WORLD_TESTS, [red(W + "the_headroom_mode_and_the_query_tally_change_nothing_here")]),
    ("M41", "defect", "row 40: a branch on a count in the step",
     [(MOVE, "let wish = capped(intent.wish);", "let wish = if counts.queries > u32::MAX - 1_000 { (0.0, 0.0) } else { capped(intent.wish) };")],
     WORLD_TESTS, [red(W + "the_headroom_mode_and_the_query_tally_change_nothing_here")]),
    ("M42", "defect", "row 22 (S-1): NONE turning his facing",
     [(MOVE, "if row.aim_cm != AimCm::NONE {", "if row.aim_cm != AimCm::NONE || row.aim_cm == AimCm::NONE {")],
     WORLD_TESTS, [red(W + "the_facing_holds_without_an_aim_and_follows_the_held_aim_while_he_walks")]),
    ("M43", "defect", "row 24: 64 bytes allocated each step",
     [(MOVE, "let wish = capped(intent.wish);", "let _waste = std::hint::black_box(vec![0_u8; 64]);\n    let wish = capped(intent.wish);")],
     STEP_ALLOC, ["the movement took memory"]),
    ("M44", "defect", "row 24: a sweep collecting its candidates into a Vec",
     [(BODY, "let mut best: Option<(f32, f32, f32, Against)> = None;", "let _all: Vec<u32> = near.shapes().map(|(at, _)| at).collect();\n    let mut best: Option<(f32, f32, f32, Against)> = None;")],
     STEP_ALLOC, ["the movement took memory"]),
    ("M45", "defect", "row 30 (T-D): Sim::create taking its movement from TEST_TEXT, not the bundle",
     [(WASM_LIB, "let rules = Rules::take(movement).map_err(CreateError::Rules)?;",
       "let _ = movement;\n    let fixed = content::movement::read(&content::json::parse(content::movement::TEST_TEXT.as_bytes()).expect(\"parses\")).expect(\"reads\");\n    let rules = Rules::take(&fixed).map_err(CreateError::Rules)?;")],
     RECORDINGS_TESTS, ["test the_bundle_decides_the_jump ... FAILED"]),
    ("M46", "defect", "the advisor agent's ruling 4: the old multiply form of the air shares",
     [(RULES, "ease_up_air: share_per_tick(up_rate * air, DT_S),", "ease_up_air: (f64::from(share_per_tick(up_rate, DT_S)) * air) as f32,"),
      (RULES, "ease_stop_air: share_per_tick(stop_rate * air, DT_S),", "ease_stop_air: (f64::from(share_per_tick(stop_rate, DT_S)) * air) as f32,")],
     RULES_TESTS, ["test rules::tests::the_shares_are_within_one_step_of_a_decimal_reference ... FAILED"]),
    ("M47", "defect", "the advisor agent's ruling 3: the easing after the jump (the air share on the jump tick)",
     [(MOVE, "let share = match (moving, was_grounded) {", "let share = match (moving, was_grounded && !intent.jump) {")],
     YARD, [red(Y + "the_easing_takes_its_share_from_the_tick_s_start_and_from_the_wish")]),
    ("M48", "defect", "the advisor agent's ruling 3: the share chosen by whether the speed rises",
     [(MOVE, "let share = match (moving, was_grounded) {",
             "let share = match (moving && wish.0 * speed * wish.0 * speed >= row.velocity.x * row.velocity.x, was_grounded) {")],
     YARD, [red(Y + "the_easing_takes_its_share_from_the_tick_s_start_and_from_the_wish")]),
    ("M49", "defect", "the pins: the arc written as 11.1's prose has it, y + (v dt - half g dt2)",
     [(MOVE, "y = y0 + v * DT - rules.half_g_dt2;", "y = y0 + (v * DT - rules.half_g_dt2);")],
     RECORDINGS_TESTS, ["test every_recording_replays_to_its_hashes ... FAILED"]),
    # C5's second ruling (the advisor agent's advisor-c5-2.md): ruling 4's one pass and its cap, ruling 6's scratch speed.
    ("M50", "defect", "ONE-PASS: one wall pass (the wall-first case left inside the wall for a tick)",
     [(BODY, "pub const WALL_PASSES: usize = 3;", "pub const WALL_PASSES: usize = 1;")],
     YARD, [red(Y + "the_wall_pass_runs_again_while_it_moves_him_three_passes_at_most")]),
    ("M51", "defect", "ONE-PASS: four wall passes (the cap no longer binds where the third pass still moves him)",
     [(BODY, "pub const WALL_PASSES: usize = 3;", "pub const WALL_PASSES: usize = 4;")],
     YARD, [red(Y + "the_wall_pass_runs_again_while_it_moves_him_three_passes_at_most")]),
    # M52 against row 20's test alone was NOT CAUGHT (no row 20 case binds the push's wall pass: rust-reviewer's
    # B21-2c, and this script's run of 22:09): its catcher is the 300 % ramp case.
    ("M52", "defect", "the push: its wall pass's scratch speed written back (the push changes a velocity)",
     [(MOVE, "        row.position.x = x;\n        row.position.z = z;\n    }",
             "        row.position.x = x;\n        row.position.z = z;\n        (row.velocity.x, row.velocity.z) = scratch;\n    }")],
     YARD, [red(Y + "a_push_up_a_steep_ramp_s_slope_is_set_back_onto_its_spot")]),
    ("M53", "defect", "the push: its wall pass's result dropped (the push ends where its sweep leaves him)",
     [(MOVE, "        row.position.x = x;\n        row.position.z = z;\n    }",
             "        row.position.x = swept.0;\n        row.position.z = swept.1;\n        let _ = (x, z);\n    }")],
     YARD, [red(Y + "a_push_up_a_steep_ramp_s_slope_is_set_back_onto_its_spot")]),
    # The advisor agent's third ruling (advisor-c5-3.md), 8: the corner-stall fix, its row's plant.
    ("M54", "defect", "the corner-stall fix removed (the slide's pass counts the shape it slid on again)",
     [(BODY, "        if slid_on == Some(at) || !is_wall(near, rules, solid, x, z, feet) {", "        if !is_wall(near, rules, solid, x, z, feet) {")],
     YARD, [red(Y + "a_walk_past_a_box_s_corner_rounds_it_and_is_never_held")]),
    ("MC1", "control", "the clean tree: the yard's tests", [], YARD, ["test result: ok. 22 passed"]),
    ("MC2", "control", "the clean tree: the world's tests", [], WORLD_TESTS, ["test result: ok. 22 passed"]),
    ("MC3", "control", "the clean tree: the movement's allocation test", [], STEP_ALLOC, ["test result: ok. 1 passed"]),
    ("MC4", "control", "the clean tree: the recordings and T-D", [], RECORDINGS_TESTS, ["test result: ok. 6 passed"]),
    ("MC5", "control", "the clean tree: the rules' tests", [], RULES_TESTS, ["test result: ok. 4 passed"]),
]

def note(name, kind, ok, what, detail):
    words = {"defect": ("CAUGHT", "NOT CAUGHT"), "control": ("HELD", "DID NOT HOLD")}[kind]
    line = f"{name} {words[0] if ok else words[1]} ({kind}): {what}: {detail}"
    OUT.append((kind, ok, line)); print(line, flush=True)

def digest(path): return hashlib.sha256(open(path, "rb").read()).hexdigest() if os.path.exists(path) else "absent"

def execute(command):
    return run(*command)

def reds(text):
    """The tests the run turned red, and for test 21 each half's broken rules by shape with their counts."""
    failed = [line.split()[1] for line in text.splitlines() if line.startswith("test ") and line.endswith("... FAILED")]
    halves = []
    for line in text.splitlines():
        at = line.find("test 21 failed, the ")
        if at < 0: continue
        half = line[at + len("test 21 failed, the "):].split(":", 1)[0]
        rules = [f"{m.group(1)} {m.group(2)} x{m.group(3)}" for m in re.finditer(r"(box|beam|ramp): (.+?) (\d+) times, the first", line)]
        halves.append(f"{half}: " + ", ".join(rules))
    return (f"; red: {', '.join(failed)}" if failed else "") + "".join(f"; [{h}]" for h in halves)

def planted(name, kind, what, edits, command, words):
    originals = {path: open(path).read() for path, _, _ in edits}
    try:
        for path, old, new in edits:
            text = open(path).read()
            count = text.count(old)
            if count != 1: return note(name, kind, False, what, f"the text to replace stands {count} times in {path}")
            open(path, "w").write(text.replace(old, new, 1))
        code, text = execute(command)
        found = [word for word in words if word in text]
        ok = (code == 0 if kind == "control" else code != 0) and len(found) == len(words)
        note(name, kind, ok, what, f"exit {code}, found {len(found)} of {len(words)} wanted texts" + ("" if ok else f"; missing {[w for w in words if w not in found]}") + reds(text))
    finally:
        for path, original in originals.items(): open(path, "w").write(original)

def anchors():
    """Reads only: every plant's text to replace stands exactly once in its file (a plant whose anchor moved is no plant)."""
    wrong = []
    for name, _, _, edits, _, _ in PLANTS:
        texts = {}
        for path, old, new in edits:
            text = texts.get(path, open(path).read())
            if text.count(old) != 1: wrong.append((name, path, text.count(old)))
            texts[path] = text.replace(old, new, 1)
    for name, path, count in wrong: print(f"{name}: its text stands {count} times in {path}")
    print(f"ANCHORS: {sum(len(plant[3]) for plant in PLANTS)} edits of {len(PLANTS)} plants read, {len(wrong)} wrong")

def main():
    if sys.argv[1] == "--anchors": return anchors()
    commit, names = sys.argv[1], set(sys.argv[2:])
    print(f"plants on {commit}", flush=True)
    touched = sorted({path for plant in PLANTS for path, _, _ in plant[3]})
    before = {path: digest(path) for path in touched}
    for name, kind, what, edits, command, words in PLANTS:
        if names and name not in names: continue
        planted(name, kind, what, edits, command, words)
    back = {path: digest(path) for path in touched} == before
    defects = [ok for kind, ok, _ in OUT if kind == "defect"]
    controls = [ok for kind, ok, _ in OUT if kind == "control"]
    lines = [line for _, _, line in OUT]
    lines.append(f"DEFECT CHECKS: {sum(defects)} caught, {len(defects) - sum(defects)} not caught. CONTROLS: {sum(controls)} held, {len(controls) - sum(controls)} did not hold.")
    lines.append(f"EVERY FILE PUT BACK (sha256 of {len(touched)} files as at the start): {'yes' if back else 'NO'}")
    if not names:
        open(f"{ROOT}/.checkpoints/cs4c-soldier/plants-4c2.txt", "w").write(f"plants on {commit}\n" + "\n".join(lines) + "\n")
    print("\n".join(lines[-2:]))

main()
