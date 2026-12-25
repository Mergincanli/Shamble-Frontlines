# Shamble Frontlines — Phase 5 Unit & Weapon Reference

Source rosters for rebuilding the arsenal from scratch. Order of build: **infantry + their guns first**, then ground vehicles, then aircraft. Each entry notes the **weapon/role** so it can feed a gun directly. Verified against the C&C wikis (cnc.fandom, cncnz, strategywiki) and Gears references, Jun 2026.

> **Status (migration):** The **faction lens is decided** — three RA3-style factions (Soviet / Allies / Empire) exist as a **visual identity layer** (uniform palettes via a material-role system; see GAME_DESIGN §7.5 + TECHNICAL §5). The **art direction is locked** — "Living Comic" (see `ART_DIRECTION.md`). The **implemented roster** is the four classes in GAME_DESIGN §7 (Conscript, Peacekeeper, Imperial Warrior, Officer), the **Empire elite** enemy and the **Juggernaut** vehicle — all faction-dressed on the gameplay spawns (`buildSoldier` + `SOLDIER_KIT` / `ELITE_KIT`). This file remains the **planned** expansion source.
>
> **v2 (2026-11-04):** Mustafa's roster decisions and ideas for v2 are in §0. Where they differ from this block (here:
> factions as a visual identity layer only), §0 holds.
>
> **Empire elite — the "villain" (IMPLEMENTED):** a separate spawnable elite enemy with the Wolfenstein-menace material — near-black lacquered armour, a single specular glint band, a **purple** silhouette outline (`0x7B2FD6`, so it reads against the dark armour) and a glowing **violet** visor (`0xc24bff`); 200 HP. Its weapon/role can still grow from the Empire archetypes below. See `ART_DIRECTION.md` §7.

---

## 0) v2: Mustafa's roster decisions and ideas (2026-11-04)

From Mustafa's design walk of 2026-11-04, in his words. Status tags as in [`LOOP_V2.md`](LOOP_V2.md): `[DECIDED]`
Mustafa decided it · `[IDEA]` Mustafa's idea, a sketch to iterate: not decided. The rules these units play by are in
LOOP_V2 (§5 units, §7 combat feel, §13 amps, loot and ammo). The reference rosters in §1-§5 below are unchanged.

### Factions
- `[DECIDED]` Factions: the counter triangle and tier one stay shared; the differences grow with tech (tier-two
  specialists and vehicles are unique). Personalities: Soviets heavy and brutal, Allies precise and technical, Empire
  fast and tricky. (2026-11-04)
  - Shared or per faction: decided unit by unit in the unit list, with two fixed rules: LOOP_V2 §5 (Mustafa,
    2026-11-04).

### Tier-one weapons and their amp ladders
- `[DECIDED]` Tier-one weapon ladders (first sketch, to iterate): (2026-11-04)
  - Conscript AMK (bolt action): L1 faster reload; L2 incendiary rounds (a small fire on hit). Suppression parked; if
    ever, a small screen-edge effect that doesn't stack.
  - Peacekeeper shotgun (shells load one by one): L1 faster reload (two shells at a time); L2 a choice of buckshot or
    slugs (slugs hit hard and fire slowly, and still lose a long-range duel to the rifle); L3 fork: buckshot leads to a
    sawed-off (lighter, faster), slugs to a longer barrel (steadier aim).
  - Imperial Warrior SMG (high recoil, strong close, falls off at mid range): L1 faster sprint-to-fire; L2 hollow
    points (harder close, even faster falloff); L3 drum mag. Dual-wield parked for a tier-two SMG or a variant. Its amps
    never add range.
  - Whether amps may add raw power is OQ-0005-AB7 in docs/adr/README.md (Mustafa's); these ladders bear on it: faster
    reloads, a drum mag, and hollow points and slugs, whose damage gain comes with a cost.
  - How many cards each level offers: see LOOP_V2 §13's pointer to OQ-0005-AB8.

### Infiltrators (tier two)
- `[DECIDED]` Infiltrators (tier two, every faction): one shared core, where entering an enemy building does the same
  for every faction (power plant: cuts their power; refinery: steals money; tech building: steals tech), plus a faction
  verb: the Allies' Spy disguises; the Empire's Shinobi is stealthy and fast, and sabotages; the Soviets' KGB agent
  interrogates a downed enemy to briefly reveal the enemy team on the map. (2026-11-04)
  - The tech building is the HQ, and "downed" is a short window on a fresh body: LOOP_V2 §5 (Mustafa, 2026-11-04).

### Faction ideas (sketches to iterate)
- `[IDEA]` Soviets: a crewed walker; the pilot's leap stuns infantry and the gunners finish them (every seat has a
  verb). (2026-11-04)
- `[IDEA]` Allies: at tier two, a cryo unit (working name: cryo legionnaire), brought up to date on 2026-12-06 with his words of 2026-12-01 (his block of that day for the docs, item 3): "A cryo beam builds up, slows more and more, then freezes for 2 s. A leap onto the frozen enemy shatters them with a big comic "KRSSH" and ice VFX. The build-up lets the victim see it coming." It gets a name of its own before it reaches art or content (his item 3b). From 2026-11-04: it's exposed while it channels. An IFV whose turret weapon depends on the passenger's class (Red Alert 3's Multigunner as the reference). (2026-11-04)
- `[IDEA]` Empire: a hover skimmer as its first vehicle (fast, crosses water, sideways dash, rides just above the
  ground; no true flight under the top-down camera), and a disguise transport at tier two. (2026-11-04)
- `[DECIDED]` Empire: the Hornet. In his words: "The Hornet is a tier-one unit of the Empire: a vehicle on one wheel
  that leans forward or backward with the direction it moves, and leans back in a flinch when it fires a full shot.
  Its blockout and first handling numbers are in my Testlines sandbox; those numbers are a sketch to tune." The unit
  is decided; its numbers are a sketch to tune, not decided. It is not part of Slice 1 and nothing of it is built
  there. (2026-11-25, 16:59:52 UTC; whole in `docs/DECISIONS.md`, his answer ORDER-3C, point 6)
  - Open, for his unit walk (listed, never settled here: his words of 2026-11-25, "The two lines of docs/UNITS.md stay
    as they are, listed as open, for my unit walk"): this entry meets two lines of this section. Under Factions,
    decided: "the counter triangle and tier one stay shared; the differences grow with tech (tier-two specialists and
    vehicles are unique)", while the Hornet is a tier-one unit of the Empire alone. And the idea just above: "Empire:
    a hover skimmer as its first vehicle", while the Hornet is a vehicle at tier one. Both lines stay as they are.
- `[IDEA]` (2026-12-01) His ideas from his walk summary of 1 December, which his block of that evening for the docs (item 3) gives "as ideas and not final"; "nothing becomes decided by this." His words: "Tiers: Tier 1 the Leaper (name check: the Reaper?), Tier 2 the Hammer tank, Tier 3 artillery and the Empire's former big unit, Tier 4 the giants." The name check is answered: "the Tier 1 unit is the Leaper, my final name of 25 and 26 November."
  - "Empire Tier 4: a hovering Japanese castle, fitting the castle insignia, with a shrink ray." "Shrunk enemies turn tiny and squeaky, fast but weak, and can be run over; it lasts a few seconds on players. The twist: when the late game fills with giants, the Empire shrinks them." "Crew like the Soviet giant: a pilot, a main gunner on the shrink ray, and two side slots where the unit type you bring adds a perk (e.g. an engineer repairs). It still works with just a pilot, but weaker." "Sketched as a Himeji-style keep on a floating rock with hover engines. Open: this castle or a lower hover-tank shape."
  - "Empire mechs so far: a lighter mech with a long-barrelled 40 mm gun, and a heavier one with two cannons."
  - "Faction names are only examples."

---

## 1) Red Alert 3 (2008) + Uprising — infantry

Each faction has a dog/scout, a basic rifleman, an anti-armor trooper, an anti-air or AT trooper, an engineer, and a hero **commando** (Tanya / Natasha / Yuriko).

### Allied
| Unit | Weapon / role |
|---|---|
| Attack Dog | melee, one-shot vs infantry; sonar paralyze |
| **Peacekeeper** | riot-shield + heavy **shotgun** (shield blocks frontal fire) |
| **Javelin Soldier** | lock-on **rocket** launcher, anti-tank **and** anti-air |
| Allied Engineer | unarmed; capture/repair; deploys a heal tent |
| Spy | disguise, bribe, infiltrate |
| **Tanya Adams** (commando) | dual pistols, C4 on tanks/buildings, time-belt dodge |
| Cryo Legionnaire *(Uprising)* | freeze beam that shatters frozen targets |

### Soviet
| Unit | Weapon / role |
|---|---|
| War Bear | melee + paralyzing roar; scout |
| **Conscript** | cheap rifle + **Molotov** cocktail (anti-garrison) |
| **Flak Trooper** | flak gun, anti-air + anti-armor |
| Combat Engineer | pistol; capture/repair; builds 5-man bunker |
| **Tesla Trooper** | electric melee walker-armor, EMP, too big to crush |
| **Natasha Volkova** (commando) | piercing **sniper** (line kill), calls airstrike, snipes pilots |

### Empire of the Rising Sun
| Unit | Weapon / role |
|---|---|
| Burst Drone | flying scout, latches/EMPs vehicles, self-destruct |
| **Imperial Warrior** | kinetic carbine **+ beam-katana Banzai charge** (one-hit melee) |
| **Tankbuster** | wave-force anti-armor beam; **burrows** to tank fire; no AA |
| Imperial Engineer | sprint; capture/repair |
| **Shinobi** | stealth assassin, sword, smoke bomb, walks on water |
| **Rocket Angel** | flying; photon rockets + **paralysis whip** (freezes a unit) |
| **Yuriko Omega** (commando) | telekinesis — crushes infantry/vehicles psychically |
| Archer Maiden *(Uprising)* | laser longbow, anti-air, splitting arrows vs infantry |

---

## 2) Kane's Wrath (2008) — infantry by faction + subfaction

### GDI — core
Rifleman Squad · Missile Squad (AT/AA) · **Grenadier Squad** · **Sniper Team** (sniper + spotter, marks Juggernaut targets) · Engineer · **Zone Trooper** (power-armor railgun, AT, Tib-immune, drop-pods) · **Zone Raider** *(KW; female jump-jet, dual sonic, can hit air)* · **Commando** (burst rail-carbine + C4, jetpack).
- **Steel Talons** (mech focus): swaps Engineer → **Combat Engineer**; keeps Riflemen/Missile/Zone Troopers; identity is in walkers (Titan, Wolverine, Mammoth Mk II), not infantry.
- **ZOCOM** (sonic/Red-Zone): **Zone Raiders** are the signature infantry; **sonic** weapons throughout; infantry get **Tiberium field suits**; no railguns/Juggernaut.

### Nod — core
**Militant Squad** (cheap chainguns) · **Militant Rocket Squad** (AT/AA) · **Fanatics** (suicide explosives) · **Black Hand** (elite flamethrower troopers, clear garrisons) · **Shadow Team** (stealth, fusion rifle + demo charges, glide) · **Saboteur** (capture, hijack downed mechs) · **Commando** (twin lasers + satchels).
- **Black Hand** (infantry subfaction): **Confessor Cabal** replaces Militants as backbone (machine guns → particle beams, morale aura, psycho grenades) · Black Hand Troopers (flame) · Fanatics · **Commando** (not stealthed, trained Heroic). Flame-heavy.
- **Marked of Kane** (cyborgs): **Awakened** replace Militants (arm cannon + **EMP**, toughest tier-1 armor) · **Enlightened** (heavier cyborgs) · **Tiberium Troopers** replace Black Hand (liquid-Tiberium sprayer + Tib resistance). Expensive.

### Scrin — core
**Buzzers** (swarm of flying blades, shred infantry) · **Disintegrators** (anti-armor beam, no AA) · **Assimilator** (capture/repair) · **Shock Trooper** (plasma-disc launcher, AT/AA, blink) · **Mastermind** (mind-control, no normal attack) · **Ravager** *(KW; Tiberium shard launcher, anti-infantry)*.
- **Reaper-17** (heavy/shock): **Ravagers** prominent; tougher ground units + shields.
- **Traveler-59** (speed/teleport/psionic): **Cultists** (mass mind-control, no build limit, no normal attack) · **Prodigy** (upgraded Mastermind — AoE mind-control + personal blink).

---

## 3) Renegade (2002) + Renegade X — infantry classes

This is the closest model to **our** game: a base-assault FPS where you **buy character classes at a terminal**, prices rise when your **power plant** dies (we already have that!). Renegade X is the free modern remake — same class structure, better feel/balance, good to reference for moment-to-moment gunplay.

### GDI classes
| Class | Weapon | Tier |
|---|---|---|
| Soldier | assault rifle | free |
| Shotgun Trooper | combat shotgun | free |
| Grenadier | grenade launcher (indirect) | free |
| Engineer | repair gun + timed/remote C4 | free |
| Officer | chaingun | cheap |
| Rocket Soldier Officer | rocket launcher (AT) | cheap |
| Deadeye / Marksman | sniper rifle | mid |
| Gunner | rapid rockets | mid |
| Patch | "staple gun" rapid Tiberium | mid |
| **Hotwire** | adv. engineer — 2× C4, **landmines**, fast repair | mid |
| Sydney Mobius | Tiberium auto-rifle (+ smoke) | mid |
| Mobius | Volt auto-rifle (anti-armor) | mid |
| **Sydney (PIC)** | **Personal Ion Cannon** — 1 shot/clip, huge | high |
| **Havoc** (commando) | ramjet rifle + C4 | high |

### Nod classes
| Class | Weapon | Tier |
|---|---|---|
| Soldier / Shotgun / Grenadier / Technician | same basics (Technician = engineer) | free |
| Officer | chaingun | cheap |
| Rocket Soldier Officer | rocket launcher | cheap |
| **Chem Warrior** | Tiberium **chem sprayer** (immune to Tib fields) | mid |
| **Laser Chaingunner** | laser chaingun (long-range anti-armor) | mid |
| **Black Hand Stealth Soldier** | laser rifle + **cloak** | mid |
| Black Hand Sniper | sniper rifle | mid |
| Mendoza | Volt auto-rifle | high |
| Sakura | ramjet sniper rifle | high |
| **Raveshaw** | **Railgun** (pinpoint, fast reload vs PIC) | high |
*(Renegade X also adds a dedicated **Flame Trooper** to Nod.)*

---

## 4) Gears of War 5 — weapon *feel* to steal

GoW's signature is **weight + a mechanic per gun**, not realism. The two systems worth lifting:
- **Active Reload** — a timed bar on reload; nail the sweet spot for a faster reload + briefly boosted damage, miss it and you jam. Turns reloading into a skill beat.
- **Chainsaw / bayonet melee** built onto rifles (Lancer chainsaw, Retro Lancer bayonet charge) — melee is *part of* the gun, not a separate slot.

Iconic guns & their hook:
| Weapon | Hook |
|---|---|
| **Lancer** | AR with a **chainsaw bayonet** (close-range execute) |
| **Retro Lancer** | heavier AR + **bayonet charge** (sprint impale) |
| **Gnasher** | the duel **shotgun** — whole close game revolves around it |
| **Hammerburst** | semi-auto **burst** marksman rifle, manual fire = accuracy |
| **Longshot** | bolt-action sniper, one-shot headshot |
| **Embar** | **charge** railgun-marksman (hold to power up the shot) |
| **Torque Bow** | charge an arrow that **sticks then explodes** |
| **Boomshot** | grenade launcher (arcing, AoE) |
| **Dropshot** | fires a hovering **drill** that drops & detonates |
| **Buzzkill** | launches **ricocheting saw blades** off walls |
| **Scorcher** | flamethrower |
| **Mulcher / Tri-Shot** | heavy chainguns (overheat, mounted feel) |
| **Boltok** | hand-cannon revolver (slow, hits hard) |

---

## 5) Synthesis → our gun/unit archetypes

Across all four games the same **infantry archetypes** recur. These should become our era-gated classes/weapons:

1. **Rifleman / basic** — Conscript, Imperial Warrior, Rifleman, GDI Soldier → AR (Lancer feel, active reload, melee built in). *(v2, 2026-11-04: the Conscript's gun is the AMK, bolt action, and the Imperial Warrior's an SMG; see §0.)*
2. **Anti-armor** — Javelin, Tankbuster, Missile Squad, Rocket Officer, Mobius → rockets / charge-beam (Torque Bow / Embar feel).
3. **Anti-air** — Flak Trooper, Archer Maiden, Missile Squad → flak / lock-on.
4. **Shotgun / breach** — Peacekeeper (+ shield!), Shotgun Trooper, Gnasher → close shotgun; pairs with our existing **Round Shield**.
5. **Flame / chem** — Black Hand, Chem Warrior, Scorcher → flamethrower / sprayer (anti-garrison, DoT).
6. **Stealth** — Shinobi, Shadow Team, Stealth Black Hand → cloak + burst.
7. **Sniper / marksman** — Deadeye, Black Hand Sniper, Sniper Team, Natasha, Longshot, Hammerburst → one-shot precision / charge rail (Raveshaw/PIC/Embar).
8. **Heavy-armor shock** — Tesla Trooper, Zone Trooper, Shock Trooper → slow, tanky, EMP/plasma.
9. **Engineer** — every faction → repair/capture + C4 + mines (Hotwire). Ties into our base-assault economy.
10. **Commando / hero** — Tanya, Natasha, Yuriko, Havoc, Raveshaw → premium single-purchase, ramjet/PIC/railgun, building-deleting C4.
11. **Exotic / mind-control / swarm** — Yuriko, Mastermind, Cultists, Buzzers, Dropshot, Buzzkill → the "weird tier" for flavor.

**Era mapping idea (4 tiers):** T1 basics (rifle/shotgun/engineer) → T2 specialists (AT, flame, sniper) → T3 shock/stealth (Tesla/Zone, cloak) → T4 commandos + exotics (PIC/railgun/mind-control). Slots map onto the existing `WEAPONS` array with `era` + `minLevel` gates already in place. *(v2, 2026-11-04: the infiltrators, the Empire's stealthy Shinobi among them, are tier two; see §0.)*

> Next step: the wardrobe is already on the gameplay spawns (done). Infantry guns go **tier by tier** (T1 basics → T4 commandos/exotics), replacing the placeholder AMK/Bagpipe/Shabzon/etc. — **held until the progression design is decided** (see ROADMAP). Slots map onto the existing `WEAPONS` array with `era` + `minLevel` gates. *(v2, 2026-11-04: the tier-one guns, the AMK still the Conscript's, and their first amp ladders are in §0.)*
