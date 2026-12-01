"""The early look's zip of change-set 4c-2, the first soldier (his SIZE-4C (b) and his walk results' item 3: movement
first, then camera and aim as one package, and for each number of his Export where he sees it in the game). The
built development page with the small server, a README with his Brave steps and the commit, and SHA256SUMS.txt.
4c-1's make-zip in its structure; it calls no git: the commit's ids come in as arguments. Every number of his in the
README is read from the game's own content files (which the Testlines tool wrote from his Export), never typed.
Never committed; sent through the chat's file tool. Run from the worktree's root, after `build.mjs` wrote the
development build from a clean tree at the head:

    python3 -I <this file> <built folder> <stage parent> <commit, 9 characters> <commit, 40 characters>

every path in full. Kept on the branch in the notes folder until the close (his answer of 2026-11-29, item 11),
as .checkpoints/cs4c-soldier/make-zip-4c2.py: no part of the build, nothing imports it, the gate and CI never
run it. It refuses a build whose scripts do not name the commit, or name it with "+changes"; a small
server that is not the committed one; a content file in the build that is not the tree's; and a stage folder that
exists already. The zip's root is flat: index.html, serve.mjs, assets/, content.json, README.txt, SHA256SUMS.txt.

His rule for the README's list, from his message of 2026-11-30 after zip 3 (in the builder chat's words, not his):
it holds only what is new in this zip and needs his eyes, each step marked; nothing he has checked before; nothing
that needs a stopwatch (a time or a speed to two decimals is a test's to hold, and the tests hold them on every
push). The earlier zips' long lists (movement, camera and aim, the panel, the camera's numbers) left with that word:
they are in this file's history. The numbers `fills` still works out for them are no longer printed.
"""

import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import zipfile

# The worktree's root, from this file's own place (`.checkpoints/cs4c-soldier/`): it runs in any builder's worktree.
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
NAME = "shamble-v2-04c2-early-look"
SERVE = ROOT + "packages/client/serve.mjs"
# His slope sentence is read from the handoff card, which is in git (his saved message is a scratch file and a new
# container has none). The card is overwritten at every step, so the sentence is held to this sha256, taken from his
# saved message of 2026-11-29 when this script was written: a card whose copy is missing or differs builds no zip.
CARD = ROOT + ".checkpoints/cs4c-soldier.md"
SLOPE_SHA256 = "956a6662cdfeaa56f9a26ae56a1eafde4f8ff6c7958e11a07b50968f590afa91"
EXPORT = ROOT + "content/source/testlines-export.json"
# The paced replay's recording (step 6b): the build copies its three files into replay/, and the README's two
# numbers of it are read from the tree's own hashes file. The simulation's ticks a second: crates/sim, TICK_HZ.
RECORDINGS = ROOT + "crates/devtools/recordings/"
LANE_HASHES = RECORDINGS + "lane-walk.hashes"
REPLAY = ("lane-walk.rec", "lane-walk.hashes", "lane-walk.content.json")
TICK_HZ = 30
OLD_TUNING = ROOT + "docs/legacy-tuning.json"
OLD_GAME = ROOT + "legacy/shamble-game.js"

# Where he sees each number of the camera file, in the file's own names (the values come from the file).
CAMERA_WHERE = [
    (["height_m"], "how high the camera stands above his feet"),
    (["distance_m"], "how far behind him it stands, along the ground"),
    (["turn_deg"], "from which side it looks: at 0 toward -z, a growing turn swings toward -x"),
    (["lens_vertical_fov_deg"], "the lens: a small number is a long, narrow lens"),
    (["angle_override_deg"], "the view's angle below level; auto lets it follow from the numbers above and the look-ahead"),
    (["camera_follow_rate_per_s"], "how fast the camera catches up with him: walk, then stop"),
    (["look_follow_rate_per_s"], "how fast the point it looks at catches up (your word of 29 November, not the Export's)"),
    (["dead_zone_x", "dead_zone_y"], "the part round the screen's middle where the cursor does not move the view"),
    (["edge_push_rate_per_s"], "how fast the push builds once the cursor is past the dead zone"),
    (["look_ahead_base_m", "look_ahead_min_m", "look_ahead_max_m"], "how far ahead of him it looks: the base, held between the two ends"),
    (["look_ahead_gain"], "how much of the cursor's reach is added to the look-ahead"),
    (["look_forward_range_m", "look_back_range_m"], "the cursor's reach at the screen's top edge and at its bottom edge"),
    (["look_side_max_m"], "how far the look point moves sideways with the cursor at a side edge"),
    (["camera_shift_forward_m", "camera_shift_back_m", "camera_shift_side_m"], "how far the camera itself moves with the cursor at the top, bottom and side edge"),
    (["look_height_m"], "how high above the ground the look point lies (your sandbox's code, not the Export)"),
    (["camera_turn_rad_per_px"], "how far the camera turns for each pixel the mouse moves sideways while its middle button is held"),
    (["turn_follow_rate_per_s"], "how fast the camera's turn catches up with the turn the mouse asked for"),
]
MOVEMENT = ROOT + "content/movement/soldier.json"
CAMERA = ROOT + "content/camera/follow.json"
SCENE = ROOT + "content/maps/test-scene.json"


def sha256(path):
    with open(path, "rb") as handle:
        return hashlib.sha256(handle.read()).hexdigest()


def files_of(folder):
    out = []
    for base, _dirs, names in os.walk(folder):
        for name in names:
            out.append(os.path.relpath(os.path.join(base, name), folder).replace(os.sep, "/"))
    return sorted(out)


README = """Shamble Frontlines v2, change-set 4c-2: the first soldier (the early look)
Built from commit {commit} ({full}).

What this is: your soldier in the grey test scene, by the numbers of your Testlines Export, under your Export's
camera. An early look from the middle of the change-set, a development build. Not in it yet: the sights and the
close aim (4d), shooting and other soldiers. Nothing in this folder installs anything or goes online: the small
server answers this computer only.

NEW IN THIS ZIP, AND ALL THERE IS TO CHECK (about 3 minutes): the replay button.
 1. Under the readout (the text box at the top left) there is a new button, "Replay lane-walk". Click it once. Your
    soldier is put back at his start and walks a set route by himself for {replay_seconds:g} seconds, at a steady walk: a
    walk that was recorded earlier, played again inside the real game. While he walks, do as you like: move the
    mouse, press keys, hold the middle mouse button and turn the camera.
 2. He stops at once, mid-stride: the recording ends there, so the readout still shows his walking speed. Read the
    readout's last line. Expected: it starts "replay: hashes equal", then says {replay_steps} steps and how many posts
    were ignored. It means that nothing you or the picture did changed the game's own course. Any other words in
    that line we would want word for word. Expected too: the "presses" line counts every key you pressed during
    the replay as lost; the replay never uses your keys.
 3. Press "Copy report" and paste it into the chat. To play yourself again, reload the page.
 4. Steps 1 to 3 once more in Firefox.
 5. Only if it is no bother: set your screen to 60 Hz in Windows' display settings, do steps 1 to 3 once more in
    Brave, and set it back. The same result at your screen's own rate and at 60 Hz closes one part of a test mark;
    skip it if your screen already runs at 60 Hz, or if it is a bother.
Still open from the last zip, if you have not looked yet: the plain words on the camera panel's names. Press
backquote and hold the mouse still on a name, for example dead_zone_x, for 5 seconds; say which texts are unclear or
wrong (they are the builder's, and any word of yours changes them).
Everything else is as you checked it (the walk, the camera, its turn by the middle mouse button, the typed values,
the yellow names); tests hold those on every change, so they are not asked of you again.

You need Node 18 or newer. To check: in PowerShell, type  node --version  and press Enter.

Open it
 1. Unzip this zip into a folder of its own, for example C:\\shamble\\04c2-early-look. In that folder, click the
    address bar of the File Explorer window, type  powershell  and press Enter. In the window that opens, type
    node serve.mjs  and press Enter. It should print:
      Shamble Frontlines: serving this folder at http://127.0.0.1:4173
 2. Open http://127.0.0.1:4173 in Brave and maximise the window. A double-click on index.html does not run the
    game: the page says so. The readout's first line names the backend; one of its lines ends with
    "commit: {commit}"; and "errors: 0".

The keys
   W A S D     walk. W is away from the camera, whatever its turn.
   Shift       sprint, while a move key is held.
   Space       jump.
   the mouse   aims. The thin line from the tip of his gun ends at the point the game's server holds as his aim
               (a development line, no part of the look).
   the middle mouse button, held: the mouse turns the camera while it moves sideways.
   `           the backquote key, left of the 1 key: shows and hides the camera panel.
The readout at the top left has two lines for him:
   soldier: at x, y, z · his speed in m/s · on the ground / in the air · sprinting · stamina in %
   aim: x, y, z · soldiers: 1 · blend
The stamina bar is at the bottom's middle. It shows only while the bar is not full.

Where things are (the readout's first number is x, its third is z)
   He starts on the street at x {start_x:g}. The two houses stand at x -12 to 0.2, the cover wall at x -6 to -2.9.
   The training yard lies from x 30 to 49, and the lane with its six posts along z 20, a post every 10 m.
   With your camera's turn of {turn:g} degrees the view looks away from all of them. To look along the street
   toward the houses and the yard: hold the middle mouse button and drag the mouse to the right, about
   {to_street:.0f} pixels, until the street runs away from you (or press backquote and drag turn_deg to about -90).
   W then walks him to the yard in about {to_yard:.0f} seconds. "Reset" in the panel gives your Export's camera back.

THE REPORT
 1. Press "Copy report" (top left) and paste the result into the chat. Expected: "errors: 0".
 2. Back in PowerShell, press Ctrl+C to stop the server.

If something else shows: a line of text over the picture, an error count above 0, a blank page, a soldier that
jitters or sinks: that is exactly what this look is for. Paste what you see. A line that starts "The match
stopped:" we would want word for word.

If the port is taken, the server says so; then type  node serve.mjs 4174  and use that number in the address.

SHA256SUMS.txt lists the sha256 of every file here. To compare one in PowerShell:
  Get-FileHash index.html -Algorithm SHA256
"""


def degrees(rise, run):
    return math.degrees(math.atan2(rise, run))


def fills():
    # The replay's two numbers (step 6b's button): the lane recording's steps, from its hashes file's first line,
    # and how long they take at the game's tick rate.
    with open(LANE_HASHES, encoding="utf-8") as handle:
        first = re.fullmatch(r"shamble-hashes 1 [0-9a-f]{64} ([0-9]+)", handle.readline().rstrip("\n"))
    assert first is not None, "the lane recording's hashes file has no first line of its kind"
    replay_steps = int(first.group(1))
    with open(MOVEMENT, encoding="utf-8") as handle:
        m = json.load(handle)
    with open(CAMERA, encoding="utf-8") as handle:
        c = json.load(handle)
    with open(SCENE, encoding="utf-8") as handle:
        scene = json.load(handle)
    shape = {entry["id"]: entry for entry in scene["shapes"]}
    spawn = scene["spawns"][0]
    top = lambda name: shape[name]["max"][1]
    span = lambda name, axis: shape[name]["max"][axis] - shape[name]["min"][axis]
    walk = m["walk_speed_m_per_s"]
    sprint = walk * m["sprint_multiplier"]
    apex = m["jump_reach_m"] - m["step_up_m"]
    ahead = min(c["look_ahead_max_m"], max(c["look_ahead_min_m"], c["look_ahead_base_m"]))
    numbers = [key for key in c if key not in ("format", "id", "version", "presets")]
    assert c["angle_override_deg"] == "auto" and len(numbers) == 23, numbers
    assert c["look_ahead_base_m"] < c["look_ahead_min_m"], "the look-ahead line of the README no longer holds"
    ledges = [top("yard_ledge_290"), top("yard_ledge_305"), top("yard_ledge_310")]
    assert ledges[1] <= m["jump_reach_m"] < ledges[2], "the ledges line of the README no longer holds"
    assert top("yard_step_055") <= m["step_up_m"] + m["step_allowance_m"] < top("yard_step_056")
    roof = lambda name: degrees(span(name, 1), span(name, 2))
    roofs = [roof("street_house_a_roof_north"), roof("street_house_b_roof_north")]
    ramps = [degrees(span("yard_ramp_gentle", 1), span("yard_ramp_gentle", 0)), degrees(span("yard_ramp_steep", 1), span("yard_ramp_steep", 0))]
    # His slope limit, in his words, from the card (never typed here), held to the sha256 above.
    with open(CARD, encoding="utf-8") as handle:
        card = handle.read().replace("\n  ", " ")
    found = re.search(r"\*\*SLOPES \(row 9's open half, decided\):\*\* (\"[^\"]*\")", card)
    if found is None or hashlib.sha256(found.group(1).encode("utf-8")).hexdigest() != SLOPE_SHA256:
        sys.exit("the card's copy of his slope sentence is missing or is not his: no zip is built")
    slope_words = found.group(1)
    limit = float(re.search(r"about (\d+)°", slope_words).group(1))
    assert max(roofs + ramps) < limit, "a slope of the scene is no longer under his limit"
    with open(EXPORT, encoding="utf-8") as handle:
        export = json.load(handle)
    with open(OLD_TUNING, encoding="utf-8") as handle:
        old = json.load(handle)["tables"]["T"]["values"]
    with open(OLD_GAME, encoding="utf-8") as handle:
        old_look = re.search(r"_camLookT\.set\([^;]*player\.position\.y\+([0-9.]+),", handle.read())
    # The old game's resting view: it looked at a point above his feet and its look-ahead ahead of him too
    # (legacy/shamble-game.js, the camera's update), with its own look-ahead numbers.
    old_ahead = max(old["lookAheadFloor"], min(old["lookAheadHip"], old["lookAheadBase"]))
    old_height = float(old_look.group(1))
    assert old_height == c["look_height_m"], "the old game's look height is no longer the camera file's"
    preset_angles = "\n".join(
        f"       {preset['id']:<10}{degrees(preset['height_m'] - c['look_height_m'], preset['distance_m'] + ahead):.1f} against "
        f"{degrees(preset['height_m'] - old_height, preset['distance_m'] + old_ahead):.1f}"
        for preset in c["presets"]
    )
    assert sorted(key for keys, _ in CAMERA_WHERE for key in keys) == sorted(numbers), "a camera number has no line"
    camera_lines = []
    for keys, where in CAMERA_WHERE:
        names = ", ".join(keys)
        values = " / ".join(str(c[key]) for key in keys)
        camera_lines.append(f"   {names}  {values}\n      {where}")
    assert c["look_follow_rate_per_s"] != export["values"]["camera_framing"]["look_follow_rate_per_s"], "the look-follow lines of the README no longer hold"
    turn_numbers = (export["values"]["mouse"]["camera_turn_rad_per_px"], export["values"]["camera_framing"]["turn_follow_rate_per_s"])
    assert (c["camera_turn_rad_per_px"], c["turn_follow_rate_per_s"]) == turn_numbers, "the turn's lines say 'your Export's' and the file's two numbers are no longer his Export's"
    derived = export["derived"]
    assert abs(derived["jump_rise_m"] - apex) < 0.001 and abs(derived["sprint_speed_m_per_s"] - sprint) < 0.001
    assert abs(derived["camera_view_angle_at_rest_deg"] - degrees(c["height_m"] - c["look_height_m"], c["distance_m"] + ahead)) < 0.006
    gentle, steep = shape["yard_ramp_gentle"], shape["yard_ramp_steep"]
    return {
        "step_stop": shape["yard_step_056"]["min"][0] - m["body_radius_m"],
        "export_rise": derived["jump_rise_m"],
        "export_airtime": derived["jump_airtime_s"],
        "export_sprint": derived["sprint_speed_m_per_s"],
        "gentle_x": f"{gentle['min'][0]:g} to {gentle['max'][0]:g}",
        "steep_x": f"{steep['min'][0]:g} to {steep['max'][0]:g}",
        "step_rate": export["values"]["simulation"]["step_rate_hz"],
        "camera_height": c["height_m"],
        "turn_px": c["camera_turn_rad_per_px"],
        "turn_follow": c["turn_follow_rate_per_s"],
        "turn_100": math.degrees(100 * c["camera_turn_rad_per_px"]),
        # A drag to the right lowers the turn (follow.ts, `turnBy`): from the file's turn down to -90 degrees.
        "to_street": (c["turn_deg"] + 90) / math.degrees(c["camera_turn_rad_per_px"]),
        "old_ahead": old_ahead,
        "preset_angles": preset_angles,
        "start_x": spawn["at"][0],
        "turn": c["turn_deg"],
        "to_yard": (shape["yard_thin_wall"]["min"][0] - spawn["at"][0]) / walk,
        "walk": walk,
        "mult": m["sprint_multiplier"],
        "sprint": sprint,
        "post_walk": 10 / walk,
        "post_sprint": 10 / sprint,
        "up": m["speed_up_time_to_90pct_s"],
        "stop": m["stop_time_to_10pct_s"],
        "air": m["air_control_pct"],
        "radius": m["body_radius_m"],
        "wall_x": shape["yard_thin_wall"]["min"][0] - m["body_radius_m"],
        "alley": round(shape["street_house_b"]["min"][0] - shape["street_house_a"]["max"][0], 3),
        "step": m["step_up_m"],
        "step_low": top("yard_step_055"),
        "step_high": top("yard_step_056"),
        "reach": m["jump_reach_m"],
        "gravity": m["gravity_m_per_s2"],
        "apex": apex,
        "air_time": 2 * math.sqrt(2 * apex / m["gravity_m_per_s2"]),
        "ledges": ", ".join(f"{value:.2f}" for value in ledges[:2]) + f" and {ledges[2]:.2f} m",
        "sprint_time": m["sprint_time_from_full_s"],
        "refill": m["stamina_refill_time_s"],
        "returns": m["sprint_returns_at_pct"],
        "lock": m["stamina_refill_time_s"] * m["sprint_returns_at_pct"] / 100,
        "height": m["body_height_m"],
        "cover": top("street_cover_wall"),
        "post": top("yard_lane_post_00"),
        "foot": m["foot_radius_m"],
        "snap": m["snap_down_m"],
        "ramp_gentle": ramps[0],
        "ramp_steep": ramps[1],
        "eave": top("street_house_a"),
        "roof_a": roofs[0],
        "roof_b": roofs[1],
        "slope_words": slope_words,
        "dead_x": c["dead_zone_x"],
        "dead_y": c["dead_zone_y"],
        "ahead_min": c["look_ahead_min_m"],
        "ahead_max": c["look_ahead_max_m"],
        "ahead_base": c["look_ahead_base_m"],
        "look_height": c["look_height_m"],
        "look_follow": c["look_follow_rate_per_s"],
        "look_follow_was": export["values"]["camera_framing"]["look_follow_rate_per_s"],
        "sliders": len(numbers),
        "replay_steps": replay_steps,
        "replay_seconds": replay_steps / TICK_HZ,
        "rest_angle": degrees(c["height_m"] - c["look_height_m"], c["distance_m"] + ahead),
        "camera_lines": "\n".join(camera_lines),
    }


def main():
    if len(sys.argv) == 2 and sys.argv[1] == "--readme":
        print(README.format(commit="000000000", full="0" * 40, **fills()))
        return
    if len(sys.argv) != 5:
        sys.exit("usage: make-zip-4c2.py <built folder> <stage parent> <commit, 9 characters> <commit, 40 characters> | --readme")
    dist, parent, commit, full = sys.argv[1:5]
    for given in (dist, parent):
        if not os.path.isabs(given) or ".." in given.split("/"):
            sys.exit(f"{given}: give every path in full")
    if not re.fullmatch(r"[0-9a-f]{9}", commit) or not re.fullmatch(r"[0-9a-f]{40}", full) or not full.startswith(commit):
        sys.exit("the commit's two ids do not agree, or are not ids")
    names = files_of(dist)
    for needed in ("index.html", "serve.mjs", "content.json"):
        if needed not in names:
            sys.exit(f"{dist} has no {needed}: is it the development build?")
    scripts = [open(os.path.join(dist, n), encoding="utf-8").read() for n in names if n.endswith(".js")]
    if not any(commit in text for text in scripts):  # the minifier picks the quotes
        sys.exit(f"no script of {dist} names commit {commit}: build again at this head")
    if any("+changes" in text for text in scripts):
        sys.exit(f"a script of {dist} was built from a tree with changes: build again")
    if sha256(os.path.join(dist, "serve.mjs")) != sha256(SERVE):
        sys.exit("the build's serve.mjs is not the committed one")
    # The README's numbers are the tree's content files': the build must hold the same files.
    with open(os.path.join(dist, "content.json"), encoding="utf-8") as handle:
        built = {entry["path"]: entry["text"] for entry in json.load(handle)["files"]}
    for path, name in ((MOVEMENT, "movement/soldier.json"), (CAMERA, "camera/follow.json"), (SCENE, "maps/test-scene.json")):
        with open(path, encoding="utf-8") as handle:
            if built.get(name) != handle.read():
                sys.exit(f"the build's {name} is not the tree's: build again")

    # The replay's three files in the build are the tree's own, byte for byte, and the tick rate is the game's.
    for name in REPLAY:
        if "replay/" + name not in names or sha256(os.path.join(dist, "replay", name)) != sha256(RECORDINGS + name):
            sys.exit(f"the build's replay/{name} is missing or is not the tree's: build again")
    with open(ROOT + "crates/sim/src/world.rs", encoding="utf-8") as handle:
        if re.search(rf"^pub const TICK_HZ: u32 = {TICK_HZ};$", handle.read(), re.M) is None:
            sys.exit("the game's tick rate is no longer the README's: its replay seconds would be wrong")

    stage = os.path.join(parent, f"{NAME}-{commit}")
    if os.path.exists(stage):
        sys.exit(f"{stage} exists already: every zip gets a folder of its own")
    files = os.path.join(stage, "files")
    shutil.copytree(dist, files)
    with open(os.path.join(files, "README.txt"), "w", encoding="utf-8", newline="\r\n") as handle:
        handle.write(README.format(commit=commit, full=full, **fills()))
    listed = [n for n in files_of(files) if n != "SHA256SUMS.txt"]
    with open(os.path.join(files, "SHA256SUMS.txt"), "w", encoding="utf-8", newline="\r\n") as handle:
        for name in listed:
            handle.write(f"{sha256(os.path.join(files, name))}  {name}\n")

    out = os.path.join(stage, f"{NAME}.zip")
    top = sorted(os.listdir(files))
    subprocess.run([sys.executable, "-I", "-m", "zipfile", "-c", out, *top], check=True, cwd=files)

    # The control: unpack the zip elsewhere and compare every file with the list inside it.
    check = os.path.join(stage, "unpacked")
    with zipfile.ZipFile(out) as archive:
        members = sorted(i.filename for i in archive.infolist() if not i.is_dir())
        archive.extractall(check)
    sums = {}
    with open(os.path.join(check, "SHA256SUMS.txt"), encoding="utf-8", newline="") as handle:
        for line in handle.read().split("\r\n"):
            if line:
                digest, name = line.split("  ", 1)
                sums[name] = digest
    assert sorted(sums) == [m for m in members if m != "SHA256SUMS.txt"], (sorted(sums), members)
    for name, digest in sums.items():
        assert sha256(os.path.join(check, name)) == digest, name
    assert any(m.startswith("assets/") and m.endswith(".wasm") for m in members), "no .wasm in the zip"

    print(f"zip: {out}")
    print(f"built from commit {commit} ({full})")
    print(f"size {os.path.getsize(out)} bytes, sha256 {sha256(out)}")
    print(f"{len(members)} files, each equal to its line in SHA256SUMS.txt after unpacking:")
    for name in members:
        print(f"  {os.path.getsize(os.path.join(check, name)):>9}  {name}")
    print(f"unpacked copy for the browser tests: {check}")


main()
