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

ROOT = "/home/user/Shamble-Frontlines/.gate/cs4b-2/"
NAME = "shamble-v2-04c2-early-look"
SERVE = ROOT + "packages/client/serve.mjs"
# His slope sentence is read from the handoff card, which is in git (his saved message is a scratch file and a new
# container has none). The card is overwritten at every step, so the sentence is held to this sha256, taken from his
# saved message of 2026-11-29 when this script was written: a card whose copy is missing or differs builds no zip.
CARD = ROOT + ".checkpoints/cs4c-soldier.md"
SLOPE_SHA256 = "956a6662cdfeaa56f9a26ae56a1eafde4f8ff6c7958e11a07b50968f590afa91"
EXPORT = ROOT + "content/source/testlines-export.json"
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

What this is: your soldier in the grey test scene, as a grey stand-in with a dark bar where his gun points. He
moves by the numbers of your Testlines Export and the camera is your Export's camera, so you can hold this page
beside Testlines. It is an early look from the middle of the change-set, a development build. Not in it yet: the
sights and the close aim (4d), shooting and other soldiers. Nothing in this folder installs anything or goes
online: the small server answers this computer only.

New since the second early look (commit f17bd8198): the camera's turn, which you missed in it. Four things to check
(about 3 minutes):
 1. Hold the middle mouse button on the picture and move the mouse sideways: the camera turns about him, eased, as
    in Testlines. No scroll icon appears and the page does not scroll. Let go: the camera stays where you turned it.
 2. At any turn, W walks him away from the camera, and A, S and D follow it.
 3. Press backquote and click a preset ("default" is your file's own): the turn you made is taken back, as in
    Testlines. "Reset" takes it back too, and so does dragging turn_deg.
 4. The panel has two sliders more ({sliders} now), at your Export's values: camera_turn_rad_per_px {turn_px:g}
    (a drag of 100 pixels turns the camera {turn_100:.1f} degrees) and turn_follow_rate_per_s {turn_follow:g}.
The camera file is now of version 2. A text you copied with "Copy values" from the first or the second early look
still works: paste it into the chat and it is brought up to date, every value in it kept.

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

A. MOVEMENT FIRST (about 15 minutes, with Testlines beside it)
Each number of your Export, and where you see it here. If one feels different from Testlines, say which.
 1. walk_speed_m_per_s {walk:g}. Hold W: the readout's speed settles at {walk:.2f} m/s. Along the lane, post to
    post (10 m) takes {post_walk:.2f} s.
 2. sprint_multiplier {mult:g}. Hold Shift with W: {sprint:.2f} m/s, and the readout says "sprinting". Post to
    post takes {post_sprint:.2f} s.
 3. speed_up_time_to_90pct_s {up:g} and stop_time_to_10pct_s {stop:g}. Tap W: he is at nearly full speed after
    about a sixth of a second, and stands again as fast once you let go. This is the one to feel beside Testlines.
 4. air_control_pct {air:g}. Jump and press A or D in the air: he steers as he does on the ground.
 5. body_radius_m {radius:g}. Walk at the thin wall in the yard (x 30, z 4 to 10) from the street's side: he
    stops with the readout's x at {wall_x:.2f}, his radius short of the wall, also at a sprint. He fits through
    the alley between the two houses ({alley:g} m wide).
 6. step_up_m {step:g}. The two low dark squares in the yard (x 30 to 32 and x 34 to 36, z -10 to -8). Walk at
    them squarely, along z -9: he walks onto the first ({step_low:g} m) without a jump; the second
    ({step_high:g} m) stops him with the readout's x at {step_stop:.2f}. (At a corner he slides round it.)
 7. jump_reach_m {reach:g} and gravity_m_per_s2 {gravity:g}. Press Space on flat ground: his feet rise about
    {apex:.1f} m (the readout's y reaches {apex:.2f} at the top) and he is down again after about {air_time:.1f} s.
    The three ledges in the yard (x 30, 35 and 40, z -4 to -1; {ledges}): run at each
    along z -2.5 and jump about a metre before it: he lands on the first two and not on the third. (The
    reach is the jump's height plus the step-up. Your Export's own sums say the same: jump_rise_m
    {export_rise:g}, jump_airtime_s {export_airtime:g}, sprint_speed_m_per_s {export_sprint:g}.)
 8. sprint_time_from_full_s {sprint_time:g}. Sprint from a full bar: it is empty after {sprint_time:g} s, and he walks.
 9. refill_time_from_empty_s {refill:g}. Let Shift go: the bar is full again {refill:g} s after it was empty.
10. sprint_returns_at_pct {returns:g}. After running the bar dry, Shift does nothing until the bar is back at
    {returns:g} % (about {lock:.1f} s). Until then the bar is dimmer and the readout says "(sprint locked)".
11. soldier_height_m {height:g} (your Export's "measured" part). The stand-in is that tall: the cover wall on the
    street ({cover:g} m) reaches about his waist, a lane post ({post:g} m) his shoulders.
Not to be seen in this build: push_strength_per_s and push_radius_m (they need a second soldier) and
ads_speed_multiplier (the sights come in 4d). The rest of your Export is not in this build either: the other
pushing numbers, the SMG, the rifle, the shotgun, the grenade, the Hornet, the sights, the measuring grid and
the metrics room. Its step_rate_hz {step_rate:g} is the readout's "ticks ... at {step_rate:g} a second".
From your sandbox's code and not from the Export: he holds a little past an edge (a foot circle of {foot:g} m),
he is carried onto a step after stepping up, and he walks down a drop of up to {snap:g} m instead of falling.
12. The slopes. The two ramps in the yard (x {gentle_x} at z 4 to 8, {ramp_gentle:.1f} degrees; x {steep_x} at
    z 10 to 14, {ramp_steep:.1f} degrees): he walks up and down both without hopping. The roofs: jump at a house's long
    side to land on the roof's edge ({eave:g} m) and walk up to the ridge (the roofs slope at {roof_a:.1f} and
    {roof_b:.1f} degrees). Your slope limit ({slope_words}) is not
    built yet; every slope here lies under it.

B. CAMERA AND AIM (second, as one package)
 1. The first picture is your soldier under your camera: no overview first, and no cut.
 2. Move the mouse toward the screen's edges: past the dead zone ({dead_x:g} of the half width, {dead_y:g} of
    the half height) the view is pushed that way, as in Testlines.
 3. The mouse turns the camera while its middle button is held, by two numbers of your Export:
    camera_turn_rad_per_px {turn_px:g} and turn_follow_rate_per_s {turn_follow:g}. The turn is on top of the
    file's own turn_deg; a preset, "Reset" and a new turn_deg take it back. Close to how it feels in Testlines?
 4. At your values the look-ahead stays between {ahead_min:g} and {ahead_max:g} m: its base ({ahead_base:g} m)
    lies under its minimum.
 5. Two camera numbers are not your Export's: look_follow_rate_per_s {look_follow:g}, your word of 29 November, and
    look_height_m {look_height:g}, from your sandbox's code (it is not your eye height).
 6. The aim follows the cursor over the ground, and the line's far end trails the mouse. What you see there is
    the server's aim: it changes 30 times a second and arrives one to three ticks after the mouse, while the
    soldier and the camera move at your screen's rate. (That is our reading of the code, not measured at 180
    frames a second.) The sights' own line comes in 4d: drawn every frame from the mouse, from the gun's tip,
    and only while the sights are up. Close to his body nothing special happens yet: your close-aim distance
    comes with the sights too.
 7. Smoothness. Your screen ran 180 frames a second in the scene's check: walk and sprint for a while and
    watch for stutter. Say what the readout's "frames" line shows.

C. THE CAMERA PANEL (backquote)
 1. It has a slider for each of the camera's {sliders} numbers, under the names of the game's camera file
    (the list at the end of this text says where you see each). Each stands at your Export's value, but for
    three: look_follow_rate_per_s is your word of 29 November, look_height_m is your sandbox's, and
    angle_override_deg is the word auto, the box beside its slider.
 2. Drag a slider: the camera follows. Let it go and the keys are the game's again, with no click needed.
 3. The buttons. "default" brings back your file's own four preset numbers (height_m, distance_m, turn_deg,
    lens_vertical_fov_deg). The other five are the old game's presets (classic, tactical, iso, iso-plus,
    foxhole): each sets those four numbers to the old game's, and they mean what they meant there. One press
    puts the camera there at once. An old preset gives the old numbers, not exactly the old
    picture: the other numbers stay your Export's, and the old game's were different (its look-ahead rested
    at {old_ahead:g} m, yours at {ahead_min:g} m). The resting view's angle below level, in degrees, here against
    the old game:
{preset_angles}
    The old game's two sights values join in 4d.
 4. "auto" beside angle_override_deg: untick it and the slider starts at the angle the view has
    ({rest_angle:.1f} degrees with your file), so nothing jumps; then drag it.
 5. "Copy values" puts the camera file's text, with the panel's values in it, on the clipboard: paste it into
    the chat and it becomes the game's camera file (a text from an earlier early look too: it is brought up
    to date with its values kept). If the browser refuses the clipboard, the text appears in a
    box, selected: copy it there, then click the picture.
 6. While the cursor is over the panel the view is pushed as at any screen edge, and the aim follows the
    cursor: move back to the picture's middle to judge the resting view.
 7. "Reset" brings back all {sliders} of the file's values. The panel saves nothing: a reload starts from the
    file again.
 8. Press Tab until a slider has the focus, press backquote, hold W: the panel hides and he walks.

D. THE REPORT
 1. Press "Copy report" (top left) and paste the result into the chat. Expected: "errors: 0".
 2. Back in PowerShell, press Ctrl+C to stop the server.

If something else shows: a line of text over the picture, an error count above 0, a blank page, a soldier that
jitters or sinks: that is exactly what this look is for. Paste what you see. A line that starts "The match
stopped:" we would want word for word.

If the port is taken, the server says so; then type  node serve.mjs 4174  and use that number in the address.

The camera's numbers (content/camera/follow.json, written from your Export by the Testlines tool), and where
you see each. The panel has a slider for each.
{camera_lines}

SHA256SUMS.txt lists the sha256 of every file here. To compare one in PowerShell:
  Get-FileHash index.html -Algorithm SHA256
"""


def degrees(rise, run):
    return math.degrees(math.atan2(rise, run))


def fills():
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
