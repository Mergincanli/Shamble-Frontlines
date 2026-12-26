# LOOK V2: the look brief

Written by Mustafa and the Advisor on 31 October 2026, from Mustafa's voice notes. It is the input for the rendering
decision (ADR 0003) and the asset pipeline (ADR 0005). Status tags as in LOOP_V2.md: `[DECIDED]` Mustafa decided it ·
`[DEFAULT]` stands unless vetoed · `[OPEN]` needs a decision.

**Updated on 6 December 2026 (the carry)** by lane 2's picture track, on his words of 2026-12-02 in the header of the
Art lead's look record: "All of it goes into the look brief with its next update, written by lane 2's builder on my go."
The update carries that record (`docs/art/LOOK_RECORD.md`, 11 November to 2 December), the unit style sheet
(`docs/art/UNIT_STYLE_SHEET.md`, version 1.1: §18), his look decisions of 2 and 3 December (`docs/DECISIONS.md`: ROOF,
ROOF-BEHIND, LEVEL-A6, LEVEL-A6-HIDE, LEVEL-C3-PAYS) and his answer of 2026-12-05 to LOOK-LINES, his Advisor's question
on the six differences between the record and this brief: "all six confirmed. The camera: as it is set by default now."
§1 to §9 keep their numbers, and a line the update changed says what stood there before. §10 to §19 are new.

**How to read a line of this update.**
- Text in quotation marks, or in a quote block, is copied by script from the source its line names, and belongs to the
  speaker that source gives it. With only a date before it, it is Mustafa's own. Where the line says so, it is his
  Advisor's or the Art lead's wording of a decision of his, a note read from his board, his mesh budget cheat sheet's
  words, or the unit style sheet's words. His walk's notes of 2026-12-03 are as he pasted them; they speak of him in the
  third person. Quotation marks in the lines older than this update (§1, §5, §7, §8) are not covered by this rule.
- A line marked *summary* is copied by script from the look record. It is the Art lead's summary of what he said that
  day: not his wording, and never quoted as his word. In a line marked *summary, with his words*, the quoted words are
  his and the words around them are the Art lead's; *with notes read from his board* and *with his cheat sheet's words*
  name the quoted words' source in the same way. The record's header says of such a summary: "check it with him before
  it is written anywhere as his word". His go for this update is that check.
- What his go confirms follows the tags. A *summary* line tagged `[DECIDED]` becomes his decision, together with the
  record's sub-lines under it that carry no tag and name no other speaker. A *summary* line tagged `[OPEN]` or `[IDEA]`,
  or with no tag, is confirmed only as what he said that day: nothing in it is decided by this update. A line with no
  tag and no *summary* mark is this update's own pointer or note, and decides nothing.
- A line that is the Art lead's own (a value, a reading, a conversion) says so and carries no `[DECIDED]`.
- `[OPEN]` items and every *Proposal* (the Art lead's lean) are his calls. Nobody fills them in: a missing look rule is
  a question for him. §19 lists them.
- `[IDEA]`: Mustafa's idea, a sketch to iterate, not decided (the tag as LOOP_V2.md has it).
- The Art lead's sheets named here (Sheet 6, Sheet 27 and so on) are pictures kept in the Art project, not in this
  repository.

**The sources of the look** are his artwork (the pictures in the upper rows of the unit frame on his board), the unit
style sheet and the look record. His rule of 2026-12-05 (EXPORT-NEW in `docs/DECISIONS.md`, where it stands whole):
"Testlines gives numbers only (vision groups, camera values, movement). It is never a reference for the look, the models
or the code." By that rule the look starts fresh from those three sources.

## 1. In one line
`[DECIDED]` **"XIII meets Red Alert 3, lit like Planetary Annihilation":**
- cel-shaded comic rendering with bold ink;
- iconic, RA-style unit silhouettes;
- clean, well-lit scenes with emissive accents;
- lush environments, made for an adult audience.

## 2. Keep: what already works in the legacy game
- `[DECIDED]` **Colour and light:** vibrant, beautiful colours, soft shadows, and geometry that reads clearly.
- `[DECIDED]` **Ink:** thick black outlines; units are outlined thicker than buildings (LOOK-LINES, 2026-12-05). The
  final call on the two widths is his, in Brave: §12 has his words of 2026-11-17, his Advisor's reading that the thicker
  units are the start (a default for his veto), where the black line goes and the start widths. Until 2026-12-06 this
  line read "thick black outlines, especially strong on buildings".
- `[DECIDED]` **Props:** logs and trees with variety, as a base to build on.
- `[DECIDED]` **Uniform details** as the seed of faction identity: the conscript's shoulder pieces, centre stripe and
  long trench-coat jacket. The shoulder pieces are not round (LOOK-LINES, 2026-12-05). (*summary, with his words*)
  2026-11-13, the Soviet uniform: "The shoulder pieces for the soviets isnt going to be round". The Conscript artwork is
  the direction. Until 2026-12-06 this line read "the conscript's round shoulder pieces".
- `[DECIDED]` **Small movement touches,** like the body reacting to strafing.
- `[DECIDED]` **The architecture direction:** the half-timbered house with the brick-tile roof, and the plastered house
  with the silo tower.
- `[DECIDED]` **The grenade concussion feel:** a screen shake that tilts away from the blast and grows stronger closer
  in (Tarkov-inspired).

## 3. Change
- `[DECIDED]` **The audience is adults.** It must not look like a children's game.
- `[DECIDED]` **Characters:** no chunky bodies or round, goofy heads. Slimmer, serious proportions; the references are
  XIII and Valiant Hearts.
- `[DECIDED]` **Weapons:** real silhouettes. Until 2026-12-06 this line went on with the words "no plain tubes or
  cylinders". LOOK-LINES (2026-12-05) confirmed this difference, and his words of 2026-11-17, in his block of that day
  (`docs/archive/DECISIONS-to-2026-11-28.md`), gave the words' removal to this update; the date inside them is his own:
  > The words "no plain tubes or cylinders" in docs/LOOK_V2.md line 30 and in the rendering draft are not mine. My words
  > of 2026-11-15: "I never said those words." Treat them as not decided; the carry of my look decisions removes them.
- `[DECIDED]` **The thatched roof** goes in its current form.
- `[DECIDED]` **Buildings sized for play:** interiors, upper floors, verticality.
- `[DECIDED]` **Fragmentation comes back:** grenades show fragments flying, not just smoke and fire.

## 4. Places
- `[DECIDED]` **Lush countryside** (fields, forests, villages) **plus contested urban centres** in the spirit of Foxhole:
  - ruined buildings you can enter, collapsed roofs, planks up to upper floors;
  - corners to hold, and street-to-street fights, as in Band of Brothers and Company of Heroes.
- `[DEFAULT]` **Damage stages:** buildings go from intact to damaged to a ruin with the interior exposed. Debris and
  planks become routes.
- `[DECIDED]` **The cut, not a roof fade** (LOOK-LINES, 2026-12-05): buildings never fade, and the building his own
  soldier is inside is cut open. His decisions are ROOF and LEVEL-A6 (2026-12-02) and ROOF-BEHIND (2026-12-03) in
  `docs/DECISIONS.md`; §13 has the words, what is a starting point and what is still open. Until 2026-12-06 this line
  was a `[DEFAULT]` and read "**Roofs fade** when the player is inside, because the camera looks down from above."
- `[DECIDED]` (*summary*) Map one, from the Art chat in November: a ruined town fought over by three teams from three
  sides: half-timbered houses with tile roofs, plastered houses with towers, some destroyed. Buildings can be entered
  and have more than one floor.
- `[DECIDED]` (*summary*) 2026-12-02: version 1 buildings are plain: floors, stairs, window and door openings, empty
  rooms, built and scaled by him in the level tool. Blender later makes a matching art kit (wall panels, curved roofs,
  window frames, trims) that is swapped in with one switch. Landmark buildings can be modelled whole. Blender models
  reach the game as glTF.
- `[DECIDED]` (*summary, with his words*) 2026-12-02: one landmark per district. The first map stays symmetrical in its
  numbers, with equal cover, but assets are placed less symmetrically, so a map has "some kind of soul and vibe".
- (*summary*; the tree style itself stays `[OPEN]`, §8.) 2026-11-13: trees, rocks and small flowers are drawn like the
  inked comic landscape pictures he shared, keeping the tree shapes of the test sheet (Sheet 10). A note on his board:
  trees, two kinds at most. The line of 2026-11-11 in §12, no black line on vegetation and trees, stands beside it.

## 5. Units and shape language
- `[DECIDED]` **Iconic silhouettes** you could draw from memory, like RA3's Stingray, Kirov, Apocalypse, Guardian and
  Mirage, and the unit designs of C&C 4.
- `[DECIDED]` **Planetary Annihilation's principle:** simple and readable from a distance, with real depth up close. Never
  "a block on wheels with a tube".
- `[DECIDED]` **The unit style sheet** (`docs/art/UNIT_STYLE_SHEET.md`) is part of this brief: §18.
- `[DECIDED]` (*summary, with his words*) 2026-12-01, the pictures in the upper rows of the unit frame on his board:
  "upper row is filled with the art style (they are similar and consistent), the examples below are 'sources of
  inspiration', the art styles you see are pretty much what I want to see in the game, or atleast very close to it."
- `[DECIDED]` (*summary, with his words*) 2026-12-01, the board is the target: "Whatever you see there change wise (the
  deviation you mentioned) are all mine and that's the target and the goal that we're going for. idc about set rules
  from the past, if you see differences, ask for clarification, otherwise: just update the old settings. (this also
  includes the recent name changes)"
- `[DECIDED]` (*summary*) 2026-11-12: headgear, shoulders and weapon come first in a design. The Conscript is the first
  unit to model.
- `[DECIDED]` (*summary, with his words*) 2026-11-25, the Leaper's size: "yes, lets adjust its scale and change it to 2,
  we don't want a tier 1 vehicle to be gigantic. (simply adjust the proportions)". It stands 2 soldiers tall.
- `[DECIDED]` (*summary*) 2026-12-01: the Hurricane keeps its hover, as its picture shows.
- `[OPEN]` (*summary, with his words*) 2026-12-01, the Empire's last-tier unit: "I don't know about the castle unit for
  now, let me brainstorm a bit more about the last tier unit for the empire". Not decided.
- `[IDEA]` (*summary*) 2026-12-01, ideas from his walk, not final: the tiers as a size ladder; an Allied cryo unit whose
  beam builds up, slows and then freezes, with a comic "KRSSH" when the frozen enemy shatters; two Empire mechs, a
  lighter and a heavier one.
- (*summary*) Unit names are settled with the Advisor and are not the Art lead's work (he said so on 2026-12-01). The
  unit style sheet uses his final names.
- `[OPEN]` From the record's open list: Whether the pictures in the upper rows are modelled as they are; asked on
  2026-12-01.

## 6. The Advisor's additions `[DEFAULT]`
1. **A value hierarchy:** the ground and environment sit one step calmer, so units, faction colours and effects are the
   brightest things on screen.
2. **Line weight:** thick ink on silhouettes, thinner lines inside.
3. **Weapons and headgear first:** they're what the game's camera sees most. That camera is not straight top-down
   (LOOK-LINES, 2026-12-05; §10). Until 2026-12-06 this line read "a top-down camera".
4. **A glow language:** objectives, faction tech and muzzle flashes are emissive.
5. **Lighting:**
   - warm sun with cool shadows;
   - soft ambient occlusion in corners, so interiors read from above;
   - different moods per map, for example dusk.

## 7. Juice
- `[DECIDED]` **Punchy weapons** through VFX, sound and feedback: the feel kit in LOOP_V2 §7.
- `[DECIDED]` **Grenades:** fragmentation first, with the concussion screen effect.
- `[DEFAULT]` **Comic impact touches for big moments,** used sparingly: halftone flashes, ink "line boil".

## 8. The asset pipeline
- `[DECIDED]` **v2 may use authored 3D models.** The legacy rule "no external assets" ends with the legacy engine.
- `[DEFAULT]` **The flow:**
  1. a concept sketch;
  2. a 3D model in Spline or Blender: AI-generated for drafts, or a clean model built by Claude ("Spline or Blender":
     Mustafa's words of 2026-11-03, written here on 2026-11-17, when the asset research's export part reported:
     `docs/SPIKE_PLAN.md`, "The asset-pipeline research"; `docs/research/asset-export-rules.md`);
  3. a glTF/GLB export;
  4. an automated step that compresses it, builds LODs and renames materials into the faction colour slots;
  5. the engine applies the comic look.
- `[DEFAULT]` **Budgets per unit:** triangles, materials and textures. The game never runs Spline's own runtime.
- `[DECIDED]` **His starting numbers for the budgets** (LOOK-LINES, 2026-12-05) stand under this list. They are starting
  numbers.
- `[OPEN]` **Textures.** His words of 2026-11-25 (§12) have hatching, dots and dirt painted onto the models, which needs
  textures, and no texture limit per unit exists; hatching is painted, his PAINT-TEST pick of 2026-12-25 (relayed,
  §12). The draft model rules allow no images or textures (AX-R16, `docs/research/asset-export-rules.md`). Whether
  textures pass that rule, and their limit, are his call.
- `[DECIDED]` (*summary*) 2026-11-14: models are built in Blender where possible, with an open mind on other routes.
- `[OPEN]` **The tree style.**

**His starting numbers** (*summary, with his cheat sheet's words*). 2026-12-02: his mesh budget cheat sheet gives
starting numbers, "rules of thumb until the game measures your own hardware". The Textures column is as his cheat sheet
gives it; it is not a texture limit (above).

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

(*summary*) His floor is a laptop with integrated graphics on Low at 30+ frames a second: about 0.5 to 1 million
triangles and about 300 separate objects on screen, as estimates. One material per mesh where possible; a soldier's rig
at about 30 to 50 bones. A blockout needs no budget.

## 9. What the rendering decision must show
The rendering draft (ADR 0003) shows how each `[DECIDED]` item above is achieved. Its look proof test is judged by
Mustafa in the browser, side by side with screenshots of the legacy game.

Since the update of 2026-12-06, "above" reads as every section of this brief: §10 to §19 hold `[DECIDED]` items too, and
the rendering draft was written before them.

## 10. The camera the look is judged in
- `[DECIDED]` The look is judged in the game's own camera at its default. LOOK-LINES, 2026-12-05: "The camera: as it is
  set by default now." That default is `content/camera/follow.json` as main had it that day and has it at this update
  (blob fd2e9b38 at main e5d8d321; last changed by #87, merged 2026-12-04): height 24.5 m, distance 34.7 m behind the
  soldier along the ground, a 13° lens (its vertical field of view), look height 1.2 m.
- The picture track's arithmetic on those numbers, not his words, by the camera's own geometry
  (`packages/client/src/camera/follow.ts`). At rest (the cursor inside the camera's dead zones, so nothing pushes the
  view) the camera looks at a point 4.5 m ahead of the soldier (`look_ahead_min_m`), so its view is 30.7° below level;
  the point 1.2 m up the soldier is seen at 33.9°. At 1080p, meaning a picture 1080 px tall (the lens is a vertical
  field of view), the screen shows 113.6 px per metre across at the soldier's depth, and a 1.80 m soldier stands 168.7
  px tall, foreshortened by the view. The look record's section 1 gives 33.9° as the angle the camera looks down at:
  that is the angle to the soldier. A change to the camera file changes these numbers.
- `[DECIDED]` (*summary*) The camera is not top-down (his correction of 2026-11-12). LOOK-LINES (2026-12-05) confirmed
  it.
- `[DECIDED]` (*summary*) CAM-TURN (`DECISIONS.md`, 2026-11-30): the camera turns while the middle mouse button is held.
  - The Art lead's reading of it, not his words: So a unit's back is seen. Only undersides are never seen.
- `[OPEN]`, parked by him (*summary, with his words*): Sizes against the screen are parked. 2026-12-01: "we can talk
  about these things once the game is playable with the models in it."
- `[OPEN]` (*summary*) 2026-11-14: the character's size in the world is not decided. The 1.80 m soldier is a
  placeholder.

## 11. Colour
- `[DECIDED]` (*summary*) 2026-11-12: Soviet red and Allied blue carry over from the legacy game.
- `[DECIDED]` (*summary, with his words*) 2026-11-13: the Empire colour is the purple #890089. "Its fine, i'm okay with
  it"
- `[DECIDED]` (*summary*) The shared tier 1 uniform, coat / top / trim, as
  `docs/reports/2026-11-17-build-plan-slice-1-appendix.md` already has it: Soviets #A72123 / #D41414 / #8F6F30, Allies
  #235DBD / #1F6FF0 / #FFFD82, Empire #F5F3EA / #890089 / #8F6F30. (The Empire's trim in that line is not his pick: it
  is `[OPEN]`, the last line below.) What he said behind those values:
  - (*summary*) 2026-11-13: trims are per faction, as the unit drawings show, with a darker brass. The Soviet coat is
    lifted to a lighter red than drawn (#A72123).
  - (*summary*) 2026-11-14: the Empire coat is the white one, with the purple kept on the top parts. The purple coat is
    dropped.
  - (*summary*) 2026-11-14: the Allied trim is yellow, based on #FFFD82. It also goes on the insignia on the front of
    the Allied headgear.
  - `[OPEN]` The Art lead's own line: The Empire trim #8F6F30 is the Art lead's value. He has not picked it.
- `[DECIDED]` (*summary*) 2026-11-13, closed as a rule: on a soldier the faction colour sits on the top of the headgear
  and on the shoulder plates, where the game's camera looks. The body carries the faction look as the unit drawings show
  it.
- `[DECIDED]` (*summary*) 2026-11-12: on a vehicle the faction colour sits on top and sides.
- `[DECIDED]` (*summary*) 2026-11-12: the world palette of map one is option A of the Art lead's palette study. B is the
  fallback, C is kept for a later map. Base values of A: ground and street #B8AD98, stone #D0C2A2, plaster #E6DDC8,
  timber #4A3A2E, roof tile #A98470, foliage #7A9A62.
- `[DECIDED]` (*summary*) 2026-11-12: the world is the calmest thing on screen, units are the strongest in colour and
  contrast, glows and effects are the brightest. World reds, blues and violets stay weak and light.
- `[DECIDED]` (*summary*) 2026-11-12: no large unit area is darker than about lightness 30.
- `[DECIDED]` (*summary*) 2026-11-12: fire is never red. 2026-11-19: red is allowed in an explosion; the red rule was
  mainly for costumes and vehicles, and an explosion is a temporary effect.
- `[DECIDED]` (*summary, with his words*) **Markings.** 2026-11-12: one marking shape per faction. 2026-11-13: a star
  for the Soviets, a chevron for the Allies, a flower for the Empire. 2026-11-25, on the Allied marking: "The eagle is
  work in progress, I am going to update and upload an improved version of it soon". On his board on 2026-12-01 the
  Allied banner carries an eagle on a yellow disc and the Empire's flower is red.
  - The unit style sheet follows the board, in the sheet's words (its section 5): "One marking on a big side or front
    panel, as the banners and pictures show it. Soviets: the star. Empire: the red flower. Allies: the eagle on a yellow
    disc."
  - `[OPEN]` The Allied marking's improved drawing.
- `[OPEN]` One glow colour per faction (the record's section 2; the sheet's sections 5 and 7).
- `[OPEN]` From the record's open lines: the colours a knocked-out team's units wear once its players have joined
  another team (the match rules of 2026-11-30).
- `[OPEN]` *Proposal* (the Art lead's lean, Sheet 25; not decided): purple on the top surfaces of Empire vehicles, as on
  its uniform. In his pictures the purple is edge bands only.

## 12. Line and surface
- `[DECIDED]` (*summary*) 2026-11-11: the black line is only on units (infantry and vehicles) and on the edges of
  buildings, not on vegetation and trees.
- `[DECIDED]` (*summary, with notes read from his board*) His board's notes of 11 and 12 November add: buildings carry
  the black line on edges and openings only. The note on cover reads: "Built things that give cover: black line. Rocks:
  no for now; check rocks big enough to hide behind in the look proof test."
- **Units thicker than buildings.** Three dated lines stand side by side:
  - `[DECIDED]` (*summary*) 2026-11-13: he likes the test sheet with units outlined thicker than buildings (Sheet 6).
    The final call is made in the look proof test.
  - His words of 2026-11-17, in his block of that day (`docs/archive/DECISIONS-to-2026-11-28.md`): "Line widths:
    docs/LOOK_V2.md stands until I decide otherwise. The Art sheet's widths, units thicker than buildings, are a
    proposal: make both switchable at change-set 6 so I judge them in Brave."
  - LOOK-LINES, 2026-12-05. His Advisor's question named this difference, in its wording: "units outlined thicker than
    buildings". His answer: "all six confirmed."
  - `[DEFAULT]` His Advisor's reading of those three lines (LINES-SWITCH (a), 2026-12-06), not his words and a default
    for his veto: his words of 2026-11-17 stand until he drops them, so change-set 6 builds both widths switchable and
    he judges them in Brave; units thicker than buildings is the start.
  - `[OPEN]` The final call on the two widths is his.
- (*summary*) 2026-11-13: the faction-colour outline shows only on a half-hidden unit. Everywhere else the black line
  stays. `[OPEN]` Whether a half-hidden enemy still wears that outline is his call, since his walk's note of 2026-12-03
  (§13).
- `[DECIDED]` (*summary, with his words*) 2026-11-25, line widths in the game: "we can start with a default value of
  what you had, and then tweak it".
  - The Art lead's conversion of those start values, not his words: Those values in the game's camera at 1080p: outline
    about 5.5 px, inside lines about 2.4 px.
  - `[OPEN]` Any width past this start is his to tweak.
- **Hatching, dots and dirt.** Three dated lines stand side by side:
  - `[DECIDED]` for dots and dirt, and for hatching since 2026-12-25 (below) (*summary, with his words*)
    2026-11-25, hatching, dots and dirt: "Option (b): yes, painted onto the models. That needs textures, and there are
    no texture limits per unit yet." The texture limit is `[OPEN]` (§8).
  - The unit style sheet's rule 8d, from his Advisor's block of 2026-11-25, 18:50, which he pasted (the sheet's section
    8); in the sheet's words: "**Hatching.** Painted only where light never reaches: recesses and undersides. Hatching
    that follows the shadow as the unit turns is the engine's job. The look proof test shows both ways side by side on
    one turning unit, and Mustafa picks there. Wear, dirt, scratches, dots and markings are painted."
  - (*summary*) 2026-12-01: PAINT-TEST (engine hatching beside painted hatching on one turning unit) is decided on a
    test page in the game, not by words; with it, whether the engine's inside lines are switched off on painted units
    (the unit style sheet's rule 8c).
  - `[DECIDED]` 2026-12-25, his tap on his Advisor's card (the look test page was there for him to open), as his
    Advisor's session relays it (`DECISIONS.md`, PAINT-TEST): "Painted hatching, inside lines on". Hatching is
    painted; the engine's inside lines stay on, on painted units.
  - `[DEFAULT]` His Advisor's reading, a default for his veto: the line where one part overlaps another stays on with
    the inside lines. `[OPEN]` Whether it belongs to the outline, and its width, are his call.

## 13. What shows through what
- `[DECIDED]` (*summary*) 2026-11-13: his own character behind an object shows through a transparent occlusion mask.
- `[DECIDED]` (*summary*) 2026-11-13: an enemy behind a wall shows no outline at all, so nobody gets a wallhack.
  - `[OPEN]` (*summary*, the rest of that line of 2026-11-13; open since his walk's note of 2026-12-03, below) Only the
    part that peeks out is shown, as the whole costume with the faction-colour outline.
- `[DECIDED]` (*summary*) 2026-11-13: a teammate behind a wall shows as an outline only, in a bright light green that is
  the same for every team.
  - `[OPEN]` *Proposal* for the tone (the Art lead's lean, not decided): #8CFF6E with a thin dark edge (Sheet 8).
- `[DECIDED]` (*summary, with his words*) 2026-12-02: "The buildings should be there at all times." A building never
  fades to show an enemy.
- `[DECIDED]` (*summary, with his words*) 2026-12-02: an enemy who enters or leaves his soldier's sight fades instead of
  popping: "a very subtle transition fade, but fast", starting around 0.1 seconds.
- `[DECIDED]` (*summary, with his words*) 2026-12-02: "The only thing that you should be able to see through an outline
  should be your allies."
- `[DECIDED]` LEVEL-A6 (2026-12-02, `docs/DECISIONS.md`), his decision in his Advisor's wording, from his walk record:
  "Buildings never fade; enemies fade in and out in about 0.1 s; only allies get outlines through walls (A6)."
- `[DECIDED]` (*summary, with his words*) 2026-12-02, his own soldier indoors: "we definitely need a nice occlusion mask
  where it shows the player, one way is: we can let the building go down to 15% and the rest of the 85% height becomes
  transparent (with a subtle show that shows that you're still inside), some games do this for 3rd person games and we
  should do that too." The 15 and 85 percent are a starting point. "The 15 percent is of the storey my soldier stands
  on, not of the whole building."
- `[DECIDED]` ROOF (2026-12-02, `docs/DECISIONS.md`), read as his message reads it: "buildings never fade to show an
  enemy. The building my own soldier is inside is cut open so I see him. The 15 and 85 percent are one way and a
  starting point, not fixed numbers."
- What is decided in the lines above: buildings never fade, and the building his own soldier is inside is cut open so
  that he is seen. Starting points, his to tune: the 15 and 85 percent, and the fade's time. `[OPEN]` How the "subtle
  show" and the cut's details look: the proposals of Sheet 27, below.
- `[DECIDED]` (*summary, with his words*) 2026-12-02, 23:17, after seeing it drawn (Sheet 27):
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
  - The record's own note on that last line: which case gets "the same cut" was not yet clear, and was asked the same
    evening. ROOF-BEHIND, below, closed it. The Art lead's reading of the line, not his words: an opened building never
    shows an enemy inside unless his soldier has sight of him through a door or a window.
- `[DECIDED]` ROOF-BEHIND (2026-12-03, `docs/DECISIONS.md`): he tapped a card in his Art lead's thread. On the card:
  "Pick when the same cut opens a building your soldier stands behind". He tapped: "Never: always the 2 m window". The
  Art lead's wording of that option: "A building opens only when you're inside it. Behind one you get the 2 m window; a
  teammate there shows in full inside it and as the green outline outside it."
- `[DECIDED]` LEVEL-A6-HIDE (2026-12-03, `docs/DECISIONS.md`), his words: "The outline is like [an] assist tool to see
  your ally if he's behind." "I don't want to have any advantageous thing that's also for the enemy." "The enemy should,
  if they want to hide, they should be able to hide."
  - His walk's look note of that day, as he pasted it into the Art lead's thread (whole in `docs/DECISIONS.md`,
    LOOK-LINES): "**No enemy outlines, confirmed: an enemy may hide behind a building.** Outlines only help players see
    their allies."
- `[OPEN]` **Three pairs of dated lines stand side by side; nothing here reads one against the other.**
  - The line of 2026-11-13 above, with its twin in §12, shows the part of a half-hidden enemy that peeks out with the
    faction-colour outline; his walk's note of 2026-12-03 says no enemy outlines. Whether the peeking part keeps that
    outline is his call.
  - His line of 2026-12-02, 23:17, shows an enemy his soldier can see inside the 2 m window; LEVEL-A6-HIDE of 2026-12-03
    lets an enemy hide behind a building. How the two read together is his call.
  - His words of 2026-12-02, 23:17, give the window a dotted edge; the Art lead's proposals on Sheet 27, below, list the
    window's dotted edge as not decided. Whether the dotted edge is decided is his call.
- `[OPEN]` *Proposals* on Sheet 27 (the Art lead's, not decided): dark cut faces so the plan of the rooms reads; cut
  stairs keep their step lines; the sign stops at units; the whole building keeps its ground shadow while it is cut; the
  window's dotted edge. For the art kit: a clean cut edge on every wall piece at the cut height, and a floor in every
  room.
- For the rendering draft's next revision: its part 5.i (the roof fade) and its open item OQ-0003-15 (the cutaway
  between the camera and the player) were written before these lines.

## 14. Cover
- `[DECIDED]` (*summary*) 2026-12-02: soft cover and hard cover must look clearly different at a glance. Hedges hide but
  do not stop bullets; walls do. What stops a bullet is the game's rule and is not set here: this brief holds the look.
- `[OPEN]` *Proposal* (the Art lead's lean, Sheet 26; no answer yet): the black line means "this stops bullets". Hard
  cover has a flat lit top, soft cover a broken top. Built things that are soft are edged in their own darker colour. A
  rock big enough to hide behind gets the black line.

## 15. Effects
- `[DECIDED]` (*summary*) 2026-11-13: effects are comic style with some fidelity. The comic-style flame pit with an
  impact effect plus flames is the look he aims for, and other effects follow it.
- `[DECIDED]` (*summary*) 2026-11-13: fire, smoke and dust keep their natural colours for every team. Energy and tech
  effects take the faction's glow colour. The small parts (rim, sparks, trail) always take the faction colour. Friend or
  foe is shown by shape and edge.
- `[DECIDED]` (*summary*) 2026-11-19: he wants the explosions to look more impressive.
- Fire, and red in an explosion: §11.

## 16. Comic sound words
- `[DECIDED]` (*summary*) 2026-11-13 and 14, comic sound words:
  - They are an own design, with variety so they do not feel repetitive.
  - A blast or a heavy hit shows its word to everyone. A gun shows its word only for the player's own weapon.
  - Each weapon type has its own word list: the AMK rifle "DANGG" and "BAM!", the submachine gun "BRRRTT".
  - Words get smaller with distance: 60 % at 5 m, a faster drop from 8 m, nothing at 11 m.
  - On a blast the explosion keeps the heat colours and gets no outline. Only the circle around it and the little
    particles take the team colour, and the word is white over the faction colour.
  - Small gun words stay white or grey, the same for every team. A heavy tank gun is more orange around its muzzle.
  - The sound word style of Sheets 13 and 14 is good; further work stays aligned to it.

## 17. Harvesters
From LEVEL-C3-PAYS (2026-12-03, `docs/DECISIONS.md`) and his walk's look notes of that day, as he pasted them into the
Art lead's thread (his marks kept; whole in `docs/DECISIONS.md`, LOOK-LINES). The payout is the game's rule and is not
set here.
- `[DECIDED]` **The fields.** His walk's note: "**Harvester fields need no special look, maybe a bit richer, with a
  visual cue at the deposit.**" In LEVEL-C3-PAYS: "Maybe it can look a bit richer."
- `[OPEN]` **The cue at the deposit.** His note asks for one; what it looks like is his call.
- `[DECIDED]` **The free first harvester.** His walk's note: "**The free first harvester looks slightly different from
  bought ones.** He'll tune that look himself on the model, for example with more light." In LEVEL-C3-PAYS: "But I could
  edit that myself," on the model.
- `[OPEN]` **The free harvester's look.** He tunes it himself on the model.

## 18. The unit style sheet
- `[DECIDED]` `docs/art/UNIT_STYLE_SHEET.md` is part of this brief, as version 1.1 stood on main on 2026-12-06 (commit
  e5d8d321, blob 1201f905), with one line added on 2026-12-25 under its rules 8c and 8d naming his PAINT-TEST picks
  (blob eefba661; that line's words about the test page mended on 2026-12-26). His approval of version 1,
  2026-11-25: "Apply this information into the sheet accordingly, and you'll have my approval". Version 1.1 of 2026-12-01 follows his word of that day that the board is the target
  (§5). A later version of the sheet enters this brief only through an update of the brief, on his go.
- Its section 6, lines a to i (what must never change), holds as written there.
- Its section 9 (a shape family per faction) guides new designs. In the sheet's words: "A picture Mustafa approved
  always wins over these words, and nothing here rejects an approved unit."
- Its section 8, rules a to d, are working rules for paint. In the sheet's words: "From the Advisor's block of
  2026-11-25, 18:50, pasted by Mustafa. They hold for the Art project's work from that day." Rule b sets no texture
  limit (§8). Rules c and d left two picks to him on the look test page; he made them on 2026-12-25 (§12).
- Where the sheet goes further than this brief, the sheet holds. Its section 7 names the lines: §1 (the sheet adds
  hatching, dots and dirt painted onto the models; hatching is painted, his pick of 2026-12-25, §12), §5 (small parts
  decorate only: the sheet's sections 2 and 6c), §6.2 (the starting widths: the sheet's section 4; §12 here), §6.3
  (prompts add the game's camera: the sheet's line 6i) and §8 (textures are needed, and no limit per unit exists).
- Its section 7 also sets four notes read from his board beside his pictures (§11 here holds the lines of those notes).
  In the sheet's words:
  - "**Board note 10** (no large area darker than lightness 30): tyres, tracks and deep shadows are black and large in
    the pictures. In the game the dark parts stay at #4D4843."
  - "**Board note 15** (faction colour on top and sides): in the pictures the Empire's purple is only edge bands. The
    sheet follows the pictures; purple top surfaces are a proposal (section 5)."
  - "**Board note 29** (one marking per faction): the note says chevron for the Allies. The banner and the pictures
    carry the eagle on a yellow disc, and the sheet follows them. In the pictures the Soviet star often sits in a wreath
    with hammer and sickle, and the Empire flower is red."
  - "**Board notes 7 and 35** (glow colours): the glows differ from picture to picture: cyan, orange, red, yellow.
    Open."
- The sheet's open items stay `[OPEN]` here: one glow colour per faction, purple on the Empire's top surfaces (a
  proposal), the texture limit, and the reason for legs of each legged unit its section 9 lists as not stated yet (§19).

## 19. Open: his calls
Nobody fills these in; a question goes to him through his Advisor. The list is the record's list of 2 December (its
section 11) without its first item, which ROOF-BEHIND closed (§13), and with the calls the lines above leave him:
- the cover rule of Sheet 26 (§14);
- purple on the top surfaces of Empire vehicles (§11);
- the colours of a knocked-out team's units (§11);
- one glow colour per faction (§11);
- the Empire's last-tier unit (§5);
- the Allied marking's improved drawing (§11);
- the tree style (§4, §8);
- whether the pictures in the upper rows are modelled as they are (§5);
- whether the line where one part overlaps another belongs to the outline, and its width (§12);
- sizes against the screen, parked, and the character's size in the world (§10);
- textures: the limit per unit, and whether they pass the draft model rules (§8);
- line widths past their start, and the final call on the two widths, which he judges in Brave at change-set 6 (§2,
  §12);
- whether the peeking part of a half-hidden enemy keeps the faction-colour outline, how the 2 m window reads beside
  LEVEL-A6-HIDE, and whether the window's dotted edge is decided (§13);
- the reason for legs of each legged unit the unit style sheet's section 9 lists as not stated yet (§18);
- the tone of the teammate outline (§13);
- the cut's numbers (15 and 85 percent, the fade's time), the look of the "subtle show" and the cut's details on Sheet
  27 (§13);
- the Empire trim, today the Art lead's value (§11);
- the cue at the deposit and the free harvester's look (§17).
