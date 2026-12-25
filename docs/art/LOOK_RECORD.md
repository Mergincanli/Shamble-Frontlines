# The Art lead's look record: 11 November to 2 December 2026

What Mustafa settled about the look in his Art lead chat (the claude.ai Project "Shamble Frontlines - Art"), written
down on 2026-12-02 because that chat moves to a new one. It exists so that nothing is lost in the move.

- **`LOOK_V2.md` is the look brief and wins.** Nothing in this file is in force for a builder chat until the look brief
  or `DECISIONS.md` carries it. His words of 2026-12-02: "All of it goes into the look brief with its next update,
  written by lane 2's builder on my go."
- **Text in quotation marks is Mustafa's own,** copied from the chat, with its date (or, where the line says so, read
  from a note on his board). A line without quotation marks is the Art lead's summary of what he said that day: check
  it with him before it is written anywhere as his word.
- **"Proposal"** marks the Art lead's own lean. It is not decided.
- The lines of 11 to 13 November are also on his Miro board as light green notes. Later lines are in his chats only.
- The Art lead's sheets named here (Sheet 6, Sheet 27 and so on) are pictures kept in the Art project, not in this
  repository. The unit style sheet he approved on 2026-11-25 is beside this file: `UNIT_STYLE_SHEET.md`.

## 1. The camera the look is judged in

- `content/camera/follow.json` on main since 2026-12-02: height 24.5 m, distance 34.7 m, 13° lens, look height 1.2 m.
  The Art lead's arithmetic from those numbers: the camera looks down at about 33.9°, a 1080p screen shows about
  113 px per metre at the soldier, and a 1.80 m soldier stands about 169 px tall.
- The camera is not top-down (his correction of 2026-11-12). `LOOK_V2.md` §6.3 still says "a top-down camera".
- CAM-TURN (`DECISIONS.md`, 2026-11-30): the camera turns while the middle mouse button is held. So a unit's back is
  seen. Only undersides are never seen.
- Sizes against the screen are parked. 2026-12-01: "we can talk about these things once the game is playable with the
  models in it."
- 2026-11-14: the character's size in the world is not decided. The 1.80 m soldier is a placeholder.

## 2. Colour

- 2026-11-12: Soviet red and Allied blue carry over from the legacy game.
- 2026-11-13: the Empire colour is the purple #890089. "Its fine, i'm okay with it"
- The shared tier 1 uniform, coat / top / trim, as `docs/reports/2026-11-17-build-plan-slice-1-appendix.md` already
  has it: Soviets #A72123 / #D41414 / #8F6F30, Allies #235DBD / #1F6FF0 / #FFFD82, Empire #F5F3EA / #890089 / #8F6F30.
  What he said behind those values:
  - 2026-11-13: trims are per faction, as the unit drawings show, with a darker brass. The Soviet coat is lifted to a
    lighter red than drawn (#A72123).
  - 2026-11-14: the Empire coat is the white one, with the purple kept on the top parts. The purple coat is dropped.
  - 2026-11-14: the Allied trim is yellow, based on #FFFD82. It also goes on the insignia on the front of the Allied
    headgear.
  - The Empire trim #8F6F30 is the Art lead's value. He has not picked it.
- 2026-11-13, closed as a rule: on a soldier the faction colour sits on the top of the headgear and on the shoulder
  plates, where the game's camera looks. The body carries the faction look as the unit drawings show it.
- 2026-11-12: on a vehicle the faction colour sits on top and sides.
- 2026-11-12: the world palette of map one is option A of the Art lead's palette study. B is the fallback, C is kept
  for a later map. Base values of A: ground and street #B8AD98, stone #D0C2A2, plaster #E6DDC8, timber #4A3A2E,
  roof tile #A98470, foliage #7A9A62.
- 2026-11-12: the world is the calmest thing on screen, units are the strongest in colour and contrast, glows and
  effects are the brightest. World reds, blues and violets stay weak and light.
- 2026-11-12: no large unit area is darker than about lightness 30.
- 2026-11-12: fire is never red. 2026-11-19: red is allowed in an explosion; the red rule was mainly for costumes and
  vehicles, and an explosion is a temporary effect.
- 2026-11-12: one marking shape per faction. 2026-11-13: a star for the Soviets, a chevron for the Allies, a flower for
  the Empire. 2026-11-25, on the Allied marking: "The eagle is work in progress, I am going to update and upload an
  improved version of it soon". On his board on 2026-12-01 the Allied banner carries an eagle on a yellow disc and the
  Empire's flower is red.
- Open: one glow colour per faction.
- Open: the colours a knocked-out team's units wear once its players have joined another team (the match rules of
  2026-11-30).
- Proposal (Sheet 25): purple on the top surfaces of Empire vehicles, as on its uniform. In his pictures the purple is
  edge bands only.

## 3. Line and surface

- 2026-11-11: the black line is only on units (infantry and vehicles) and on the edges of buildings, not on vegetation
  and trees.
- His board's notes of 11 and 12 November add: buildings carry the black line on edges and openings only. The note on
  cover reads: "Built things that give cover: black line. Rocks: no for now; check rocks big enough to hide behind in
  the look proof test."
- 2026-11-13: he likes the test sheet with units outlined thicker than buildings (Sheet 6). The final call is made in
  the look proof test.
- 2026-11-13: the faction-colour outline shows only on a half-hidden unit. Everywhere else the black line stays.
- 2026-11-25, line widths in the game: "we can start with a default value of what you had, and then tweak it". Those
  values in the game's camera at 1080p: outline about 5.5 px, inside lines about 2.4 px.
- 2026-11-25, hatching, dots and dirt: "Option (b): yes, painted onto the models. That needs textures, and there are no
  texture limits per unit yet."
- 2026-12-01: PAINT-TEST (engine hatching beside painted hatching on one turning unit) is decided on a test page in the
  game, not by words.

## 4. What shows through what

- 2026-11-13: his own character behind an object shows through a transparent occlusion mask.
- 2026-11-13: an enemy behind a wall shows no outline at all, so nobody gets a wallhack. Only the part that peeks out
  is shown, as the whole costume with the faction-colour outline.
- 2026-11-13: a teammate behind a wall shows as an outline only, in a bright light green that is the same for every
  team. Proposal for the tone: #8CFF6E with a thin dark edge (Sheet 8).
- 2026-12-02: "The buildings should be there at all times." A building never fades to show an enemy.
- 2026-12-02: an enemy who enters or leaves his soldier's sight fades instead of popping: "a very subtle transition
  fade, but fast", starting around 0.1 seconds.
- 2026-12-02: "The only thing that you should be able to see through an outline should be your allies."
- 2026-12-02, his own soldier indoors: "we definitely need a nice occlusion mask where it shows the player, one way is:
  we can let the building go down to 15% and the rest of the 85% height becomes transparent (with a subtle show that
  shows that you're still inside), some games do this for 3rd person games and we should do that too." The 15 and 85
  percent are a starting point. "The 15 percent is of the storey my soldier stands on, not of the whole building."
- 2026-12-02, 23:17, after seeing it drawn (Sheet 27):
  - Indoors: "I like the first row (indoors)".
  - His own soldier outside, behind a building: "go B (made the value 2m instead)". B is the see-through window around
    him. In the words he changed and sent back: "As drawn: round, 2 m around his chest, dotted edge; the building stays
    whole; an enemy his soldier can see shows only inside the window."
  - The faint sign of the cut: "Faint sign: I prefer A Thin Line (more readable)". On the sheet that is the outline of
    what was removed, in the building's own darker colour.
  - Teammates: "An outline only for allies: yes (if the player is in the front of the building and the teammate is
    behind the building (then it becomes green)".
  - "If the player is behind the building also, go for a (the same cut), BUT: make sure that it doesn't show the
    information from the inside (an accidental feature, UNLESS the player has vision through the door or window),
    otherwise players would abuse the camera seeing who is inside while being outside (i'm referring specifically to an
    enemy player being inside)".
  - **Not yet clear in that last line, and asked the same evening:** which case gets "the same cut" (the whole building
    cut open, option a of the sheet), when his own soldier behind a building gets the window. Clear in it: an opened
    building never shows an enemy inside unless his soldier has sight of him through a door or a window.
- Proposals on Sheet 27, not decided: dark cut faces so the plan of the rooms reads; cut stairs keep their step lines;
  the sign stops at units; the whole building keeps its ground shadow while it is cut; the window's dotted edge. For
  the art kit: a clean cut edge on every wall piece at the cut height, and a floor in every room.
- In the repo today: `LOOK_V2.md` §4 has only "`[DEFAULT]` Roofs fade when the player is inside", and the cutaway
  between camera and player is the open item OQ-0003-15 of `docs/adr/0003-rendering.md`.

## 5. Cover

- 2026-12-02: soft cover and hard cover must look clearly different at a glance. Hedges hide but do not stop bullets;
  walls do.
- Proposal (Sheet 26, no answer yet): the black line means "this stops bullets". Hard cover has a flat lit top, soft
  cover a broken top. Built things that are soft are edged in their own darker colour. A rock big enough to hide
  behind gets the black line.

## 6. Buildings and the map

- Map one, from the Art chat in November: a ruined town fought over by three teams from three sides: half-timbered houses with tile
  roofs, plastered houses with towers, some destroyed. Buildings can be entered and have more than one floor.
- 2026-12-02: version 1 buildings are plain: floors, stairs, window and door openings, empty rooms, built and scaled by
  him in the level tool. Blender later makes a matching art kit (wall panels, curved roofs, window frames, trims) that
  is swapped in with one switch. Landmark buildings can be modelled whole. Blender models reach the game as glTF.
- 2026-12-02: one landmark per district. The first map stays symmetrical in its numbers, with equal cover, but assets
  are placed less symmetrically, so a map has "some kind of soul and vibe".
- 2026-11-13: trees, rocks and small flowers are drawn like the inked comic landscape pictures he shared, keeping the
  tree shapes of the test sheet (Sheet 10). A note on his board: trees, two kinds at most. `LOOK_V2.md` §8 still has the tree style `[OPEN]`.

## 7. Units

- 2026-11-25: he approved the unit style sheet: "Apply this information into the sheet accordingly, and you'll have my
  approval". Version 1.1 of 2026-12-01 is beside this file.
- 2026-12-01, the pictures in the upper rows of the unit frame on his board: "upper row is filled with the art style
  (they are similar and consistent), the examples below are 'sources of inspiration', the art styles you see are
  pretty much what I want to see in the game, or atleast very close to it."
- 2026-12-01, the board is the target: "Whatever you see there change wise (the deviation you mentioned) are all mine
  and that's the target and the goal that we're going for. idc about set rules from the past, if you see differences,
  ask for clarification, otherwise: just update the old settings. (this also includes the recent name changes)"
- 2026-11-12: headgear, shoulders and weapon come first in a design. The Conscript is the first unit to model.
- 2026-11-13, the Soviet uniform: "The shoulder pieces for the soviets isnt going to be round". The Conscript artwork
  is the direction. `LOOK_V2.md` §2 still says "the conscript's round shoulder pieces".
- 2026-11-15: he does not remember deciding the words "no plain tubes or cylinders" of `LOOK_V2.md` §3 and said they
  may be overruled.
- 2026-11-25, the Leaper's size: "yes, lets adjust its scale and change it to 2, we don't want a tier 1 vehicle to be
  gigantic. (simply adjust the proportions)". It stands 2 soldiers tall.
- 2026-12-01: the Hurricane keeps its hover, as its picture shows.
- 2026-12-01, the Empire's last-tier unit: "I don't know about the castle unit for now, let me brainstorm a bit more
  about the last tier unit for the empire". Not decided.
- 2026-12-01, ideas from his walk, not final: the tiers as a size ladder; an Allied cryo unit whose beam builds up,
  slows and then freezes, with a comic "KRSSH" when the frozen enemy shatters; two Empire mechs, a lighter and a
  heavier one.
- Unit names are settled with the Advisor and are not the Art lead's work (he said so on 2026-12-01).

## 8. Effects and comic sound words

- 2026-11-13: effects are comic style with some fidelity. The comic-style flame pit with an impact effect plus flames
  is the look he aims for, and other effects follow it.
- 2026-11-13: fire, smoke and dust keep their natural colours for every team. Energy and tech effects take the
  faction's glow colour. The small parts (rim, sparks, trail) always take the faction colour. Friend or foe is shown
  by shape and edge.
- 2026-11-13 and 14, comic sound words:
  - They are an own design, with variety so they do not feel repetitive.
  - A blast or a heavy hit shows its word to everyone. A gun shows its word only for the player's own weapon.
  - Each weapon type has its own word list: the AMK rifle "DANGG" and "BAM!", the submachine gun "BRRRTT".
  - Words get smaller with distance: 60 % at 5 m, a faster drop from 8 m, nothing at 11 m.
  - On a blast the explosion keeps the heat colours and gets no outline. Only the circle around it and the little
    particles take the team colour, and the word is white over the faction colour.
  - Small gun words stay white or grey, the same for every team. A heavy tank gun is more orange around its muzzle.
  - The sound word style of Sheets 13 and 14 is good; further work stays aligned to it.
- 2026-11-19: he wants the explosions to look more impressive.

## 9. Models and budgets

- 2026-11-14: models are built in Blender where possible, with an open mind on other routes.
- 2026-12-02: his mesh budget cheat sheet gives starting numbers, "rules of thumb until the game measures your own
  hardware". `LOOK_V2.md` §8 has "`[DEFAULT]` Budgets per unit" without numbers.

| Asset | Aim for (triangles) | Look out above | Textures |
|---|---|---|---|
| Soldier, with gear | 3,000–5,000 | 8,000 | 1 × 1K, or a colour palette |
| Weapon | 300–1,500 | 2,500 | Shares the soldier's |
| Light vehicle | 5,000–10,000 | 15,000 | 1K–2K |
| Tank or mech | 10,000–20,000 | 30,000 | 2K |
| Tier 4 giant | 25,000–50,000 | 80,000 | 2K |
| Building, enterable shell | 5,000–15,000 | 25,000 | Shared atlas |
| Prop (crate, sandbag) | 100–1,000 | 2,000 | Shared atlas |
| Tree | 1,000–3,000 | 5,000 | Shared atlas |
| Bush or grass tuft | 50–500 | 1,000 | Shared atlas |
| Rock | 200–1,500 | 3,000 | Shared atlas |

His floor is a laptop with integrated graphics on Low at 30+ frames a second: about 0.5 to 1 million triangles and
about 300 separate objects on screen, as estimates. One material per mesh where possible; a soldier's rig at about 30
to 50 bones. A blockout needs no budget.

## 10. Where this differs from `LOOK_V2.md` today

For the look brief's next update. Each line is his to confirm.

- §2 "thick black outlines, especially strong on buildings": he likes units thicker than buildings (section 3).
- §2 "the conscript's round shoulder pieces": not round (section 7).
- §3 "no plain tubes or cylinders": he said it may be overruled (section 7).
- §4 "Roofs fade when the player is inside": the cut of 2 December (section 4).
- §6.3 "a top-down camera": the camera is not top-down (section 1).
- §8 budgets: his starting numbers exist (section 9).
- Not in the look brief at all: the world palette, the uniform colours and markings, who shows through walls and how,
  the looks of soft and hard cover, the effect colour rules, the comic sound words, the unit style sheet.

## 11. Open on 2 December 2026

1. Which case gets "the same cut" (section 4).
2. The cover rule of Sheet 26 (section 5).
3. Purple on the top surfaces of Empire vehicles (section 2).
4. The colours of a knocked-out team's units (section 2).
5. One glow colour per faction (section 2).
6. The Empire's last-tier unit (section 7).
7. The Allied marking's improved drawing (section 2).
8. The tree style (`LOOK_V2.md` §8).
9. Whether the pictures in the upper rows are modelled as they are; asked on 2026-12-01.
10. PAINT-TEST, and whether the engine's inside lines are switched off on painted units: the look proof test.
11. Sizes against the screen: parked until the game is playable with the models in it.
