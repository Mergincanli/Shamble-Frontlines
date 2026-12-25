# VISION V2: north star and targets

Written by Mustafa and the Advisor, 17 October 2026: step 1 of the v2 planning. It guides every trade-off in the
rebuild. Status tags as in LOOP_V2.md: `[DECIDED]` Mustafa decided it · `[DEFAULT]` stands unless vetoed ·
`[OPEN]` needs a decision · `[LATER]` not now.
Updated on 2026-11-06 with Mustafa's words: his community-servers note of 2026-11-03 (§5) and his design walk of
2026-11-04 (pillar 5, and the pointers in §5 and §7); on 2026-11-07, his private-match XP item of 2026-11-06 (§5).
On 2026-11-19, his answer BROWSER-SET, as a dated note (§4).
On 2026-12-06, his block of 2026-12-01 for the docs (§5: COMMUNITY-XP and XP-MERGE as dated lines, the trust rule's and the private-match rule's lines kept under dated notes, and his open points) and his walk of 2026-12-02 (§3: LEVEL-C12 and LEVEL-B1), each line naming its code in DECISIONS.md or the block of his that it quotes.

## 1. North star
**Matches that turn into stories players retell:** a last-second steal, a saved-up rush that flips the game, a combo
nobody saw coming. All of it inside factions people feel loyal to.

What players should say after a match, in Mustafa's words:

| What a player says | Pillar |
|---|---|
| "That steal in the last ten seconds was insane." | Thrilling swings |
| "Wow, the tank rush from that team was crazy. They saved up and turned the whole game around at the end." | Thrilling swings |
| "We really dominated that team last game." | Power that feels earned |
| "The combo of that unit with that vehicle is actually pretty crazy." | Depth through combos and counters |
| "Good that you went for the tech box, but we can't do much without harvester money. Can we focus on that too?" | Every choice costs something |
| "Faction X for the win!" | Faction pride |
| "I had a great angle on that map: I sat in a building and kept harassing them." | Places worth fighting over |
| "Finally unlocked that weapon. Can't wait to use it against them." | Progression worth chasing |
| "Holy moly, what even is that?" (a new player meeting a Juggernaut or a heavy tank) | Spectacle |

## 2. The pillars
1. **Thrilling swings.** Big objectives can flip late: tech box steals, saved-up rushes. A lead is never fully safe.
2. **Power that feels earned.** Winning teams feel strong and can see it (tiers, vehicles): a healthy snowball that
   players want to come back for.
   - `[OPEN]` Pillars 1 and 2 pull against each other on purpose. Leaders must feel dominant *and* trailing teams
     must keep a real way back. The mechanics need their own design session.
3. **Depth through combos and counters.** Units, vehicles and abilities interact. Experimenting is rewarded, and every
   strong thing has an answer.
4. **Every choice costs something.** Money (harvesters), tech (the tech box) and fighting all compete for the same
   players. Teams must split up and talk.
5. **Faction pride.** Each faction has its own identity, look, units and character, so players pick a side and stay.
   - `[DECIDED]` Factions: the counter triangle and tier one stay shared; the differences grow with tech (tier-two
     specialists and vehicles are unique). (Mustafa, 2026-11-04, LOOP_V2 §5. Shared or per faction: decided unit
     by unit in the unit list, with two fixed rules, B3-Q1 (c).)
6. **Places worth fighting over.** Verticality, buildings you can enter, angles, and maps that suit different playstyles.
7. **Progression worth chasing.** Unlocks players look forward to: the WARDOGS-style three gates (LOOP_V2 §8).
8. **Spectacle.** Big, readable, awe-inspiring units that new players remember.

## 3. Modes and scale
- `[DECIDED]` **Start small:** two teams with 2–8 players, and three teams with 6–18 players (in total: 1v1 to 4v4,
  and 2v2v2 to 6v6v6; MODES-3 (a), Mustafa, 2026-10-31).
- `[DECIDED]` **The goal:** 12v12v12 or 24v24. Two-team and three-team battles are both tested, and maps are designed
  per mode.
  - _Dated note, 2026-12-02 (LEVEL-C12; the rules builder carries it here, CARRY-WHO): his block of 2 December, item 3: "One map carries 48 players and then 24 against 24 after a knock-out." The line he gave the rules builder to carry: "one map carries 48 players, then 24 against 24". His walk record of that day, in his Advisor's wording (LEVEL-C12): "One map for 48 players, then 24 against 24; the fallen base becomes free land (C12)." In the rules builder's reading, it refines the line above, where maps are designed per mode: one map carries the three teams and, after a knock-out, the two teams left (LOOP_V2 §8). The line above stands as decided._
  - See also (2026-12-02): his walk record of 2 December, in his Advisor's wording (LEVEL-B1): "Three teams by default, two as an option." His own words in his block of that day: "default should be three... but it should be tweakable". It bears on the goal line, maps per mode; the match's half: LOOP_V2 §2.
- `[DECIDED]` **Faction choice for organized play:** a clan or guild can deliberately fight another faction in a
  private match.
- `[DEFAULT]` Team count, team size, the faction of each team and the mode rules are all data. Bots fill empty slots.

## 4. Platforms and performance
- `[DECIDED]` Desktop browsers first: Chrome, Edge, Firefox and Safari. Mobile comes later but is not designed out.
  - _Dated note, 2026-11-19 (Mustafa's answer BROWSER-SET (a), order only; his words in `docs/DECISIONS.md`, the
    entry of 2026-11-19, 14:28:25 UTC): "Safari stays a target of v2. Chrome, the Chromium-based browsers and Firefox
    come first; Safari and Mac come later." The line above stands as decided._
- `[DECIDED]` **Minimum:** a laptop with integrated graphics runs the largest mode at 30+ fps on Low.
- `[DECIDED]` **Recommended:** a mid-range graphics card runs it at 60 fps on High.
- `[DEFAULT]` Matches feel fair up to about 100 ms of ping. Servers start in one EU region.

## 5. Accounts and business
- `[DECIDED]` Guest play first; a simple login arrives with account progression (Service points).
- `[DECIDED]` `[LATER]` Cosmetics and account progression get designed when their time comes. (What account
  progression gives, since 2026-11-04: "Account progression gives class variants and cosmetics only. New classes
  come through the team's tech in the match, so nobody is ever missing a counter." Mustafa, LOOP_V2 §8, B3-Q2 (a).
  The unlock catalogue itself is still for later: LOOP_V2 §8.)
- `[DECIDED]` Never paid loot boxes, and team colours never change (DESIGN_NOTES).
- `[LATER]` **Community servers (later).** Mustafa, 2026-11-03:
  - Why: bigger or longer matches, community growth, a safety net if the game grows faster than our funds,
    possible revenue such as renting out official private servers.
  - `[DECIDED]` The trust rule: progression counts on official servers only.
    - _Dated note, 2026-12-01 (COMMUNITY-XP): "The trust rule of 3 November stops being the rule." What replaced it: his rule of 30 November, the next line._
  - `[DECIDED]` (2026-12-01, COMMUNITY-XP) His rule of 30 November, in his walk summary of 1 December (his block of that evening for the docs, item 2): "Community server XP: his 30 Nov rule replaces the 3 Nov trust rule ("progression counts on official servers only")." "Official, unmodified server program with standard rules: full XP, even when players host it. Modded servers: 30%, only with a minimum number of real players and a minimum match length." And from 30 November: "Players can host their own servers, e.g. for Asia, Oceania and the Americas." The two minimums stay open (the `[OPEN]` line of 2026-12-01 below).
  - `[DECIDED]` (2026-12-01, XP-MERGE) On his Advisor's card of 1 December (the XP for a bot match on a server a player hosts), his answer at 12:24 Amsterdam: "Full XP, bots or not". His block of that evening: "So every server that runs the official, unmodified program with standard rules gives 100 %, with bots or without, whoever hosts it: an official server, a rented private match or a player's own server."
  - On progression in private (rented) matches (Mustafa, 2026-11-06):
    - `[DECIDED]` With bots in the match: 25 % of normal XP; humans only: 100 %. (Which progression "XP" means,
      since 2026-11-07: "all account progression (the account level and Service points), never the in-match weapon
      XP: amps reset every match, so there's nothing to farm, and cutting them would only make practice with bots
      feel worse." Mustafa, 2026-11-07, XP-TERM (a).)
      - _Dated note, 2026-12-01 (XP-MERGE): "With that, my rule of 6 November for private rented matches (with bots 25 %, humans only 100 %) no longer holds." What replaced it: XP-MERGE, above. What XP means there (his answer of 7 November, XP-TERM, in the line above) stays, by his item 2c._
    - `[OPEN]` Open, Advisor's suggestions: (1) weigh XP per action (kills on bots give little), so public matches with
      bot fillers aren't punished; (2) against friends trading easy wins: full XP only with a minimum number of humans
      per team, plus a daily XP cap on private matches.
  - `[OPEN]` (2026-12-01) Open, not decided, by his block of that day for the docs (item 2d): "both minimums; how the game knows that a server a player hosts runs the unmodified program; where "standard rules" ends for a rented match with changed settings." The two suggestions above stay open as they stand.
  - Precedents: Counter-Strike and Rust community servers, Battlefield's rented servers, Minecraft Realms.
  - Its open question in the drafts: ADR 0006, OQ-0006-21 (COMMUNITY-SERVERS, his words of 2026-11-03: "keep the
    door open, don't design it").

## 6. What this asks of the engine
This is the input for the architecture decisions:
1. **Modes as data:** 2 or 3 teams of any size, one faction per team, plus rooms and private matches.
2. **A true 3D simulation:**
   - floors and building interiors, ledges, and line of sight across heights;
   - bots that move between levels;
   - aiming at height.
3. **A data-driven ability and effect system,** like UE's Gameplay Ability System. Units, vehicles, weapons and
   abilities are built from data, so combos and counters can emerge and tuning needs no code changes.
4. **Vehicles as first-class:**
   - big and multi-part, with their own weapons and abilities (leech, marking);
   - `[OPEN]` seats for several players.
5. **Economy and objectives:** money, tech, steals, saving up and team-funded actions. All server-side and tunable.
6. **Balance telemetry:** every match records the numbers that matter: who led, the swings, steals, and unit pick and
   win rates. Snowball and counters get tuned on evidence.
7. **A faction content pipeline:** per-faction units, uniforms and variants, as data.
8. **Moments:** the server recognizes the big moments, like a last-second steal or a comeback.
   - `[LATER]` These feed kill-cams, replays and highlights.
9. **A spectacle budget:** the renderer handles a few very large units and their effects without dropping frames.
10. `[LATER]` **Accounts:** server-side ownership of unlocks and cosmetics.

## 7. Open design questions (for later sessions)
- **The healthy snowball:** what makes leaders feel dominant while trailing teams keep a real path back?
  (Pillars 1 and 2.)
- **Faction asymmetry:** shared core infantry plus faction specialists and vehicles, or more? (Pillar 5.)
  (Since 2026-11-04: Mustafa's Factions line, pillar 5 above. Which units are shared or per faction waits on his
  unit list.)
- **Balance across modes:** two-team vs three-team balance, and map design for each.
- **Clan and guild features.**
