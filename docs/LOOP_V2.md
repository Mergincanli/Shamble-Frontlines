# LOOP V2: the core loop (living spec)

Written by Mustafa and the Advisor, October 2026. This replaces the loop in GAME_DESIGN.md §5–6 and parts of
DESIGN_NOTES.md (listed in §12). It is written for readers with no other context, including Claude Code.
Updated on 2026-11-04 with Mustafa's design walk: the lines dated 2026-11-04, and §13. Updated on 2026-11-27 with Mustafa's design notes on resource points and repair bots: §14, and the pointers dated 2026-11-27 that lead to it.
Updated on 2026-12-06 with Mustafa's rules of 2026-11-29 to 2026-12-03 and the defaults built since: the lines and pointers dated 2026-11-29 to 2026-12-06, in the note under the status tags, §1 to §4, §8, §9, §11, §13 and §14; the older lines stay as they were. A line of his names its code in DECISIONS.md, where his words stand whole, or the block of his that it quotes: his start block of 29 November, his block for 8b of 30 November, or his block of 2 December. The word relayed marks an answer that his walk chat relayed in the third person and that he pasted whole in the rules builder's chat. A line drawn from his walk record of 2 December says that it is in his Advisor's wording (the LEVEL entries in DECISIONS.md).

**Status tags.** `[DECIDED]` Mustafa decided it. `[DEFAULT]` the Advisor proposed it and it stands unless Mustafa
vetoes it. `[OPEN]` needs a decision before it gets built. `[LATER]` not in the greybox prototype. `[IDEA]` Mustafa's
idea, a sketch to iterate: not decided (tag added 2026-11-04).
Since his BOARD-LOOP of 2026-12-04 (point 3; DECISIONS.md), a builder chat's pick on a choice of his is also a `[DEFAULT]`, for his veto, once it is built: in code, or in these docs when the pick is about them or no code holds its rule yet. Its line names the chat. A builder's proposal that is not built yet stays `[OPEN]`, named as the builder's. (2026-12-06: the rules builder's reading of that point, not his words.)
**Every number here is a starting value.** Keep them all in one data table so they can be tuned without code changes.

---

## 1. The match in one paragraph
Three teams, one per faction, fight on a three-base map. Money comes from harvesters working a contested field in the
centre. (2026-11-27: resource points replace open fields, see §14) Tech comes from rotating uplinks, where a carried tech cache is cashed out, and can be stolen. Tech lifts the
whole team through tiers that unlock abilities, stronger units and vehicles. The team that reaches the points target
first (or leads when time runs out) wins. Winning converts part of the match's tech into account progression.
(2026-11-30: the points-target sentence, the second to last above, gives way to his match rules in §8: the knock-out, and the time-out with its showdown. His words: "They replace LOOP_V2 section 8's points race and the last sentence of section 1 (a default, never my decision)". The rules builder reads the sentence he names as this one, because the last sentence, on account progression, rests on a decided line of §8, and his words call what they replace a default; the last sentence stays. That reading is the rules builder's default (LAST-SENTENCE (a); his BOARD-LOOP point 3), for his veto, built in this pointer.)

## 2. Teams and spawning
- `[DECIDED]` Three teams, one per faction: Soviets, Allies, Empire. The target is 12v12v12 to 16v16v16, possibly
  more, in squads of 4. Bots fill empty slots.
  - `[DECIDED]` (2026-12-02) His walk record of 2 December, in his Advisor's wording (LEVEL-B1): "Three teams by default, two as an option." "Base slots rotate at random between allowed spots (B1)." His own words in his block of that day: "default should be three... but it should be tweakable". After a knock-out the two teams left grow (§8, TEAM-SIZE).
- `[DEFAULT]` Team count and team size are data. The prototype starts at 4 per team and scales after the scale test.
- `[DECIDED]` Everyone spawns inside their own barracks, in front of the buy terminal.
  - `[DECIDED]` (2026-11-30, RESPAWN-WHERE, relayed) "barracks fallen, team still in: players can still spawn in its ruins, or at the next standing building (order set per map)." "In the ruins the terminal is dead, so no buying there." It answers his Advisor's point 2k (§8); how ruins count: §8 (RUINS-COUNT).
  - `[DECIDED]` (2026-11-30, RESPAWN-TIME, relayed) A dead soldier comes back after "a fixed 10 s, tunable."
  - `[DECIDED]` (2026-12-02) His walk record of 2 December, in his Advisor's wording (LEVEL-C2): "The camera faces the centre at the start and after each respawn; a setting turns the reset off (C2)." Its respawn half is carried here by the rules builder, its camera half by lane 1 (CARRY-WHO).
- `[DECIDED]` Spawn protection: 3 s; firing ends it early. (Mustafa, 2026-11-04)
  - `[OPEN]` Still open (OQ-0005-AB14 in docs/adr/README.md): what it covers (damage only, or damage and every effect
    another team applies), and whether using an ability counts as firing.
  - `[DECIDED]` (2026-11-30, PROTECTION, relayed) "3 s, blocks every enemy effect; firing or any ability ends it." It answers the `[OPEN]` line above.
  - `[IDEA]` (2026-11-30, PROTECTION, relayed) "Idea for later: an outline shows who's protected."
- `[DEFAULT]` Spawn safety: enemies cannot enter a barracks interior.
  - `[DEFAULT]` (2026-12-04) The barracks opens like every base building, and the 3 s spawn protection stays the spawn's safety: the rules builder's default (BARRACKS-OPEN (a); his BOARD-LOOP point 3), for his veto, built in these docs only, since no code holds the barracks yet. It rests on his block of 2 December, "They need to be proper structures where enemies can walk into.", and his walk record of that day, in his Advisor's wording (LEVEL-C5): "Base buildings: doors, a core room with 4 repair bots, room to plant C4 (C5)." It replaces the line above.

## 3. Money (personal $)
- `[DECIDED]` Everyone starts each match with $300.
  - `[DECIDED]` (2026-12-01, RESTART-600, relayed: a new rule of his walk) "a knocked-out team's players restart with 600 each (double the normal 300) and keep their upgrades."
    - `[DEFAULT]` (2026-12-04) The 600 replaces the money the player brings; it is not added to it: the rules builder's default (RESTART-600 (a); his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired.
- `[DECIDED]` Harvesters gather from the field in the centre and deliver to their team's refinery. Every delivery pays
  every player on the team (Renegade-style). (2026-11-27: resource points replace open fields, see §14)
  - `[DECIDED]` (2026-11-29, WALK-INCOME) "Two income sources, both per player:" "The silo: a small passive trickle into every player's own wallet, like Renegade." "Harvester runs: every player gets 500 credits (placeholder) per finished run. This income is not fixed: it only ticks when a harvester successfully deposits its run. A harvester destroyed before it deposits pays nothing for that run. This matters for the game logic." Where a run goes and when it pays: §14 (RUN-30).
- `[DECIDED]` The centre field is rich but contested. A small, safe field near each base gives a trickle, so a team's
  income never drops to zero. (2026-11-27: resource points replace open fields, see §14)
- `[DECIDED]` Harvesters can be killed to deny enemy income.
- `[DECIDED]` A destroyed harvester is rebuilt with money from the whole team, split in equal shares across the
  current team. Nobody pays more than they have; the rest spreads over the others. The HUD shows each player's share
  ("Harvester rebuilt: −$X").
  - `[DEFAULT]` If the whole team can't cover it, the rebuild waits until it can. Rebuild delay about 20 s.
  - (2026-11-29, REBUILD-GONE: the rebuild rule above is replaced, and its default with it. His start block: "Today also replaces LOOP_V2 section 3's rule that a destroyed harvester is rebuilt with the whole team's money." The free first harvester comes back free (WALK-HARVESTERS, §14).)
  - `[DEFAULT]` (2026-11-29, his start block's default 9c) "A bought harvester that is destroyed is gone. Anyone may buy a new one."
- `[DEFAULT]` Kills pay a small amount, so fighting pays but harvesting matters more.
  - `[DECIDED]` (2026-11-30, KILL-PAY, relayed; it replaces the line above) "Pay for damage dealt, Renegade-style, plus 25 per kill." "Damage to soldiers, vehicles and buildings all pays. Start small; scale up later."
  - `[DECIDED]` (2026-12-01, DAMAGE-PAY, relayed: a new rule of his walk) "damage pay is 20% of the target's price, split by damage dealt." "A 1,000 tank pays 200 in total; a basic soldier counts as worth 100, so 20. Armour sorts itself out: an SMG barely hurts a tank, so earns little from it."
  - `[DECIDED]` (2026-12-01, KILL-SHARE, relayed) "the last hit gets the 25. Helpers get an assist notice, no money."
  - `[DECIDED]` (2026-12-01, REPAIR-FARM, relayed) Repair pay: "No cap." "Attackers earn by shooting, defenders by repairing: supportive teamwork, as in Renegade. Keep the cap as an idea in case playtests show abuse."
- `[DEFAULT]` Power-plant pricing stays: a destroyed power plant raises that team's prices.
  - `[DECIDED]` (2026-11-30, POWER-PRICES, relayed) "one percentage number; start around +50% as a placeholder." Its number since 2026-12-01 (POWER-BACK, relayed): "no repair or rebuild once destroyed. Prices go to 150%, so a 300 item costs 450."
- `[DECIDED]` (2026-11-29, TAGS) Who sees money: "Everyone see's their OWN money amount (on the hud), additionally your own team only can see it behind their names in the leaderboard (when pressing tab)(have a refresh cooldown of 5-10 seconds, so its doesn't cause lagg or something)." "Additionally when holding TAB (leaderboard), the player can use its mouse to hover over their money and see how much they are making each second (showing raw values on the leaderboard, showing x per second is being earned because of x repair bots)" "The enemy will not be able to look into the income nor the money. (only allied data)" The rules builder's default R5 reads it for the repair bots' hologram (§14, under HOLOGRAM-SEEN).
- `[DECIDED]` (2026-11-30, SLOT-MONEY) "I decided that an empty slot is played by a bot, and that the money it earns stays with the slot for whoever joins later."
- `[DECIDED]` (2026-11-30, AWAY-PAY, relayed) "the slot keeps earning while its player is away." "Back within the 5-minute reconnect window: they keep it all. Not back: whoever fills the slot inherits its money plus a 15% bonus for stepping in. A leaver who never returns gets nothing."
  - `[DECIDED]` (2026-12-01, AWAY-ALL, relayed) "all income keeps flowing to an away player's slot, behind one switch."
  - `[DECIDED]` (2026-12-01, WINDOW, relayed) "one 5-minute window everywhere; a bot plays the slot meanwhile." "He'll give the netcode chat a line to change its 60 s after Thursday's test." ADR 0001's grace window of 60 s meets it (a line in STATUS.md).
  - `[DECIDED]` (2026-12-01, LATE-RETURN, relayed) "Back after 5 minutes: the game recognises them and returns their own slot if no human took it; otherwise they join as a new player. No 15%."
  - `[DECIDED]` (2026-12-01, BOT-SPEND, relayed) "Bots spend the slot's money freely, and so does a dead player possessing a bot, even an away player's."
  - `[DECIDED]` (2026-12-01, JOIN-BONUS, relayed) "The 15% only goes to a new player stepping into a leaver's slot, never a bot-only slot."
  - `[DECIDED]` (2026-12-01, FILL-TWICE, relayed) "paid on each fill, but never twice to the same player in a match." "John fills a slot and gets 15%, then leaves; Bob fills it and gets 15%; if John fills it again, he doesn't."
  - `[DECIDED]` (2026-12-01, HANDOVER-STAKES, relayed) "everything the slot owned goes with it."
- `[DEFAULT]` (2026-12-04) The economy's defaults and readings, where a choice is his: the rules builder's (his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired, and listed for his veto in their pull requests' summaries; the header of `crates/sim/src/loop_rules/mod.rs` and the tuning table's notes in `crates/sim/src/loop_rules/tuning.rs` name them. The six that qualify a decided line of his stand in §14 under that line, and RESTART-600 (a) stands under the 600 line above.

## 4. Tech (team) and the uplinks
- `[DECIDED]` Tech comes from uplinks, modelled on the cashout in The Finals:
  1. A tech cache spawns somewhere on the map; everyone is told where.
  2. A player picks it up and carries it: slow, and they can't shoot while carrying.
     - `[DECIDED]` (2026-11-30, CACHE-DROP, relayed) "it drops where the carrier fell; anyone can pick it up after a short pause."
  3. They place it in an uplink and the countdown starts.
  4. Enemies steal the uplink by holding E for a few seconds. The countdown keeps running, now for the new owner.
     - `[DECIDED]` (2026-11-30, STEAL-HOLD, relayed) "7 s, like The Finals. No extra rule: a defender at the deposit doesn't pause it."
     - `[DECIDED]` (2026-12-01, STEAL-TIMER, relayed) "The countdown carries on from where it was, now for the new owner, with no reset."
  5. When the countdown ends, the owning team gets the tech. A new cache spawns somewhere else.
  - Uplink sites rotate. At full scale, two run at the same time.
  - `[DECIDED]` (2026-11-30, TECH-BOX, relayed) "The box spawns 1 minute into the match, with its own deposit. A team carries it into the deposit; after about 2 minutes there, it pays out. Times are placeholders until real maps exist." His box is the tech cache above and its deposit the uplink, by his start block's "the tech box (capture, carry, steal: LOOP_V2 section 4, where it is the tech cache and its uplink)": the rules builder's reading.
  - `[OPEN]` (2026-12-01, TIER-PACE, relayed) "Two uplinks with three teams, one with two: not discussed yet. Build your proposal for now." The count is the rules builder's proposal, to come with the tech box's plan; not built yet.
  - `[IDEA]` (2026-12-02, his block of that day; his walk record of that day, in his Advisor's wording, has it as LEVEL-IDEAS) "tech boxes spawn more often near the team that has fought least, or a small bounty for hitting the leader." His stance: "we should just play test and see how it goes."
- `[DEFAULT]` Uplinks replace silos and tech boxes: one tech source, the exciting one. (2026-11-27: §14's resource silo is a different thing, a part of the harvester building with a small passive income; see §14)
- `[DEFAULT]` Tech is a team total that climbs through tiers. Players never spend it, so no single player can drain
  the team's progress. A tier, once reached, is never lost. Tech stolen from a team slows its next tier.
  - `[DECIDED]` (2026-11-30, TECH-BOX, relayed) "The first box a team cashes in gives Tier 1 at once; 2 more give Tier 2; 3 more after that give Tier 3." (2026-12-01, TIER-PACE, relayed) Four tiers: the Tech 4 row below; the rules builder reads his Tier 1 to Tier 4 as the table's Tech 1 to Tech 4. "Tune so the team winning most boxes reaches Tier 4 around minute 25–30, with Tier 3 a bit earlier."
  - `[OPEN]` (2026-12-01, TIER-PACE, relayed) "Tier 4's box count is yours to propose (Tier 1 takes 1 box, Tier 2 2 more, Tier 3 3 more)." The rules builder's proposal comes with the tech box's plan; not built yet.
- `[DECIDED]` Class abilities are locked at the start and unlock when the team reaches Tech 1, which makes tech worth
  fighting for. Every team reaches Tech 1 by minute 5 at the latest, so a team shut out of uplinks still gets its
  abilities.
  - `[DECIDED]` (2026-11-30, TECH-1-BY-5, relayed; it replaces minute 5 above) "Automatic, but at minute 7, and only for a team without Tier 1." "The first payout lands around minute 4, so a free Tier 1 at minute 5 would make that first fight pointless."
- `[DEFAULT]` Tier ladder (thresholds to be tuned):

| Tier | Unlocks |
|---|---|
| Tech 0 | T1 units, guns only |
| Tech 1 | T1 class abilities (Molotov, Riot Shield, Banzai blade) |
| Tech 2 | T2 units (Officer, Javelin, each faction's infiltrator) and vehicles (Juggernaut; Hammer tank once built) |
| Tech 3 | T3 units and heavy options |
| Tech 4 | The giants (2026-12-01, TIER-PACE, relayed): "there are now four tiers, with the giants at Tier 4." |

## 5. Units
- `[DECIDED]` Tier 1, $100 each:
  - **Conscript:** AMK rifle; ability Molotov.
    - `[DECIDED]` The Molotov in v2 is a real fire patch that denies an area, not a grenade. (Mustafa, 2026-11-04)
  - **Peacekeeper:** shotgun; ability Riot Shield.
  - **Imperial Warrior:** SMG, strong up close; ability Banzai blade (one-hit kill while active).
  - Their guns and the guns' first amp ladders: UNITS.md §0 (Mustafa, 2026-11-04).
- `[DECIDED]` Factions: the counter triangle and tier one stay shared; the differences grow with tech (tier-two
  specialists and vehicles are unique). (Mustafa, 2026-11-04; personalities and each faction's units: UNITS.md §0.)
  The counter triangle: Warrior beats Conscript beats Peacekeeper beats Warrior.
- `[DEFAULT]` A free fallback unit: the **Recruit**, armed with a Luger pistol. Death costs the unit you bought: you
  respawn as a Recruit and buy again, keeping your money.
- `[DECIDED]` **Javelin:** a rocket unit, strong against vehicles and aircraft, weak against infantry, with a Luger
  sidearm. `[DEFAULT]` Tier 2. Its rockets knock infantry back: little damage, big impact, so it still feels good.
- `[DEFAULT]` The **Officer** moves to Tier 2.
- `[DECIDED]` Shared or per faction: decided unit by unit when Mustafa writes the unit list, with two fixed rules:
  every faction has an anti-vehicle answer from tech 1; and a role every faction has (anti-vehicle, infiltration)
  shares one core with a faction twist on top, like the infiltrators. (Mustafa, 2026-11-04, B3-Q1 (c).) This covers
  the Javelin and the Officer, shared at tier two today, and the Juggernaut (§6); their lines stay as they are until
  the unit list decides them. Today the Javelin, the only listed answer to vehicles, is a Tech 2 unit (§4 and its line
  above): which unit meets the tech-1 rule is for the unit list.
- `[DECIDED]` `[LATER]` Infiltrators (tier two, every faction): one shared core, where entering an enemy building does
  the same for every faction (power plant: cuts their power; refinery: steals money; tech building: steals tech), plus
  a faction verb: the Allies' Spy disguises; the Empire's Shinobi is stealthy and fast, and sabotages; the Soviets' KGB
  agent interrogates a downed enemy to briefly reveal the enemy team on the map. (Mustafa, 2026-11-04; each faction's
  infiltrator: UNITS.md §0.)
  - `[DECIDED]` **The Spy** (the Allies' infiltrator), inspired by the Red Alert 3 and Team Fortress 2 spies. It can
    disguise itself as the enemy. It is built for real players, who create the memorable spy moments (bots make poor
    spy-checkers).
  - `[DECIDED]` The "tech building" is the HQ: no new building: the HQ holds the team's tech, so infiltrating the HQ
    steals tech; "cuts their power" works like a destroyed power plant for a set time. (Mustafa, 2026-11-04, B3-Q3
    (i).)
  - `[DECIDED]` The KGB agent's "downed enemy": a short window on a fresh body, no downed state; the reveal shows only
    that enemy's team. (Mustafa, 2026-11-04, B3-Q3 (ii).)
  - `[OPEN]` Mustafa's idea is that it costs tech. The Advisor recommends gating it behind Tech 3 and charging money,
    so one player can't spend the team's shared tech. (2026-11-04: infiltrators are tier two, so the Tech 3 gate no
    longer fits; the cost, tech or money, stays open.)
  - Also open: what breaks the disguise, what reveals the Shinobi's stealth, what its sabotage does, how long the hack
    takes, how much it steals, and how defenders are warned.

## 6. Vehicles
- `[DECIDED]` The **Juggernaut** stays as the shared heavy walker.
  - Shared or per faction: decided unit by unit in the unit list (§5; Mustafa, 2026-11-04, B3-Q1 (c)).
- `[DECIDED]` Each faction gets a signature tank with its own trick. The Hammer (Soviet) comes first. The Guardian
  (Allies) comes later. The Empire tank is open.
- `[DECIDED]` `[LATER]` **Hammer** (our own variant): its leech steals an enemy tank's item when it lands the last
  hit or tick. Stolen items only last until the Hammer dies.
- `[DECIDED]` `[LATER]` Research memorable tanks from other games for more variety.

## 7. Combat feel
- `[DECIDED]` A per-weapon **feel kit**, kept as data: kick, muzzle flash, tracer, impact, hit marker, sound, target
  flinch, kill confirm. It is tuned live in a small **Feel Lab**, with the Imperial Warrior's SMG as the reference.
- `[DECIDED]` Split feedback: the shot feels instant; hit feedback arrives when the hit is confirmed.
- `[DECIDED]` Targets react: flinch and knockback.
- `[DECIDED]` Gears-style **active reload**: tap R at the right moment. Active reload on every gun, gentle: a perfect
  reload is faster, with little or no damage bonus; a miss is a normal reload, no jam. Amps can widen the sweet spot.
  (Mustafa, 2026-11-04)
- `[DECIDED]` Fix the AMK's rhythm (one shot, then a 3.5 s reload): a small magazine, the active reload, or both.
- `[DECIDED]` Every gun gets a short sprint-to-fire delay, longer for heavy guns. (Mustafa, 2026-11-04)
- `[IDEA]` Weapon weight could set movement speed. (Mustafa, 2026-11-04)

## 8. Winning and account progression
- `[DEFAULT]` **Points race.** Points come from uplink cashouts (the most), harvester deliveries, kills and structure
  kills. Destroying an HQ is a big points swing, not an elimination, so nobody sits out a match. First team to the
  target wins; otherwise the leader when the timer (about 20 min) ends.
  - (2026-11-30: replaced by his match rules below: "They replace LOOP_V2 section 8's points race and the last sentence of section 1 (a default, never my decision)".)
- `[DECIDED]` (2026-11-30) His match rules, from his block for 8b (written with his Advisor, pasted by him): "MY MATCH RULES, decided on my walk of 30 November." "Faction names are only examples: every rule holds for whichever teams are in play."
  - (1a, KNOCK-OUT) "A team is knocked out when its last building falls. The last team standing wins."
  - (1b, SPLIT-TEAMS) "With three teams, the knocked-out team's players are not sent home. They split across the two remaining teams, squad by squad, half to each side. Example: 16 players in 4 squads of 4, so 2 squads join each side." (2026-12-01, TEAM-SIZE, relayed) "teams grow. 48 stays 48: the 16 knocked-out players split 8 and 8, making two teams of 24."
  - (1c, SIDE-PICK) "Each squad leader picks a side on a quick pop-up ("Defeated: join X or Y") that shows the open places per side, like 1/2. No pick in time: the game fills the side that has a free place."
  - (1d, NO-LAST-HIT) "The split is never decided by who landed the last hit."
  - (1e, OWN-UNITS) "They keep their own faction's units on the new team."
  - (1f, TIME-LIMIT) "A time limit is a match option, 35 minutes by default."
  - (1g, TIME-OUT) "At time-out the team with the most buildings standing wins. Tie: the highest tech tier. Still tied: the most credits earned." What counts as earned (2026-11-30, EARNED, relayed): "everything a team received, except refunds." "Start money counts; it's equal for every team. A refund only returns money already spent: mark it so it never counts as earned."
  - (1h, SHOWDOWN) "The time-out result is shown later as a short showdown, clash by clash: buildings, tech tier, credits. You build its data only: for each clash every team's value and who is ahead, then the winner."
- `[DECIDED]` (2026-11-30, SQUAD-LEADER, relayed) "SQUAD-LEADER: the next human picks; the game picks for an all-bot squad." "New: when a leader leaves and a bot takes over, the role passes to the next human automatically, and leaders can hand it over themselves. Propose how to spot an AFK leader." (2026-12-01, AFK-LEADER, relayed) "AFK-LEADER: yes, 60 s with no movement, aim or key press." "The role goes to the next human; the old leader can ask for it back. Playing a bot you took over counts as active." His AFK-LEADER answer replied to the rules builder's proposal, which passed the role to the squad's next human, in join order, to stay there until it is handed back. What the header of `crates/sim/src/loop_rules/match_rules.rs` builds past these answers is the rules builder's defaults and readings (the pointer after the defaults 2a to 2l, below).
- `[DECIDED]` (2026-11-30, AWAY-SPLIT, relayed) "an away player goes with his squad."
- `[DECIDED]` (2026-12-01, RUINS-COUNT, relayed) "ruins never count. They're only a spawn point, e.g. for flanking."
- `[DEFAULT]` (2026-11-30) His Advisor's defaults for the match logic, from the same block: "These are my Advisor's defaults, not my decisions." Each stands until he changes it: "they stand until I change them."
  - (2a) "Which things count as buildings: a flag per building kind in the map's data. Harvesters, repair bots and placed things do not count."
  - (2b) "Squads become a thing in your rules: up to 4 players, one leader, named Alpha, Bravo, Charlie and so on per team. A player without a squad counts as a squad of one and is placed by the game."
  - (2c) "The split moves whole squads, the bots in them included. The two sides differ by at most one squad. With an odd count the extra squad goes to the side with fewer players at that moment (tie: fewer buildings). Leaders pick first come, first served until a side is full. Time to pick: 15 seconds."
  - (2d) "Money and upgrades on the new team (my own open question): they keep both." (2026-12-01: his 600 restart, §3, bears on its money half and makes its upgrades half his own rule; that the 600 replaces the money a player brings, rather than adding to it, is the rules builder's default RESTART-600 (a), for his veto.)
  - (2e) "What the knocked-out team leaves behind: its harvesters, repair bots and placeholders are gone (placeholders refunded first, by your refund rule), and its resource points are free."
    - `[DECIDED]` (2026-12-01, RESTART-600, relayed) "All their harvester spots open up, the home spot too: an enemy may bring a bought harvester there."
    - `[DECIDED]` (2026-12-02) His walk record of 2 December, in his Advisor's wording (LEVEL-C12): "One map for 48 players, then 24 against 24; the fallen base becomes free land (C12)."
  - (2f) "The tech tier is an input number per team, with a scripted stand-in until your tech box step."
  - (2g) "Credits earned: every credit is booked to the team its player was on when it was earned. All three of 1g equal: a draw."
  - (2h) "Two teams lose their last building in the same tick: neither is first. If one team is left, it wins. If none is left, 1g decides among the teams that fell in that tick."
  - (2i) "A match of two teams ends at the first knock-out."
  - (2j) "The result names every player's first team and last team, so that progression can decide later what a joiner's win counts."
  - (2k) "Where a soldier comes back when his barracks has fallen and his team is not out: say your pick in the plan." Answered on 2026-11-30 by RESPAWN-WHERE (§2).
  - (2l) "Who may see: add "squad" and "squad leaders" to your tags."
- `[DEFAULT]` (2026-12-04) The match rules' defaults and readings, where a choice is his: the rules builder's (his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired, and listed for his veto in their pull requests' summaries. The header of `crates/sim/src/loop_rules/match_rules.rs` holds them as it states them: its defaults and readings, for his veto; EARNED-CHURN, open for the leaver's slot; HEIR-CLAIM, a question for him; and, not a default, the leader picks alone, as his 1c says; whether a squad votes instead (LEADER-PICKS) is a question for him. A team's tier is its own team's to see until the end (TIER-SEEN in the pull requests' summaries).
- `[DECIDED]` After the match, the winning team keeps a share of the tech it earned as account progression; losing
  teams keep a smaller share. Nothing carries into the next match: everyone starts at 0.
- `[DEFAULT]` The account currency gets its own name (working name: **Service points**), so it can't be confused with
  in-match Tech.
- `[DECIDED]` Account progression gives breadth only (class variants, cosmetics), never power. (Mustafa, 2026-11-04)
- `[DECIDED]` Account progression gives class variants and cosmetics only. New classes come through the team's
  tech in the match, so nobody is ever missing a counter. (Mustafa, 2026-11-04, B3-Q2 (a).)
- `[DECIDED]` Unlocking works like WARDOGS, through three gates:
  1. Your account level (the existing career rank) makes an item eligible.
  2. A one-time unlock fee in Service points makes it yours for good.
  3. In a match you buy it each life with match money, at a low price. Dying loses the copy, never the unlock.
  - In a match, the team's tech tier still decides when a unit or vehicle becomes buyable.
- `[DEFAULT]` Every role that counters something (the three T1 classes, the Javelin, the Recruit) is available from
  level 1. Unlocks add variants, so new players are never short of an answer.
- `[LATER]` The unlock catalogue itself. The prototype only records and shows Service points (KVStore).
- `[OPEN]` The war around the matches, in its own design session. (Mustafa, 2026-11-04)

## 9. The map: Octopon-3 (greybox first)
(2026-12-02: see also his first map, his own sketch, below in this section: his walk record of 2 December, in his Advisor's wording, LEVEL-C8 and LEVEL-C11.)
- `[DECIDED]` A three-team map inspired by Red Alert 3's Battlebase Octopon: a contested harvest field in the centre,
  verticality, and structures players can enter `[LATER]`. (2026-11-27: resource points replace open fields, see §14)
- `[DEFAULT]` The layout:
  - Rotational symmetry at 120°, with each base on its own lobe.
  - A raised centre plateau with ramps, where the harvest field sits. (2026-11-27: resource points replace open fields, see §14)
  - Uplink sites between each pair of bases, rotating, plus one in the centre.
  - A safe, low-yield field near each base. (2026-11-27: resource points replace open fields, see §14)
  - Drop-downs from the high ground for fast rotations.
- `[DEFAULT]` **Greybox first:** plain blocks, with height read through brightness (higher is lighter). Played with
  bots before any art.
- `[DEFAULT]` Keep walkable gaps at least 6 m wide: the bots' 2 m grid can close gaps of 3 to 5.4 m (found in
  bot-poplar-wedge). Run the bot reachability check (every spawn to every goal) on this map.
- `[OPEN]` (technical) **Aiming at height.** Today the cursor aims at the ground. With ledges, aiming must ray-cast
  into the world, with gentle aim help onto bodies. Solve it in the map change-set if ledges are walkable.
- `[OPEN]` Map size. Start near Cabana's footprint and adjust with the scale test.
  - (2026-12-02: still open: "Scale (A1) and heights (A2) wait until he can walk the map." "20 s from base to centre is only the blockout's starting point." His walk record of 2 December, in his Advisor's wording (LEVEL-OPEN).)
- `[DECIDED]` (2026-12-02) His first map: "His sketch: a pinwheel island with a raised centre, six lakes and three hills, each hill facing one base." "The same lane layout turned three times: the middle lane is the vehicle street, the side lanes are infantry routes, each arm dressed differently (C8)." "One landmark per district; assets placed less symmetrically, numbers kept symmetrical (C11)." His walk record of 2 December, in his Advisor's wording (LEVEL-C8, LEVEL-C11).
- `[DECIDED]` (2026-12-03, LEVEL-B1-THREE) One map carries at most three base setups. The open point, as his walk record's add-on of 2 December gives it, in his Advisor's wording: "B1: how many setups one map carries at most." His answer: "Yeah, it's just three. It's good."
- `[DECIDED]` (2026-12-02) His block of that day: "Harvesters take ramps, never stairs. That is a level rule; nothing in your logic changes." His walk record of that day, in his Advisor's wording, has it too (LEVEL-C3).
- `[DECIDED]` (2026-12-02) "Players below can always shoot back up (A2)." His walk record of 2 December, in his Advisor's wording (LEVEL-A2); the heights stay open (LEVEL-OPEN, under the map size line above).
- `[DECIDED]` (2026-12-02) "Hedges hide but don't stop bullets (A5); fences don't block sight (C6)." His walk record of 2 December, in his Advisor's wording (LEVEL-A5 and LEVEL-C6; A5's answer made clear on 2026-12-03, LEVEL-A5-YES).
- `[DECIDED]` (2026-12-02) "Terrain in steps (A8)." His walk record of 2 December, in his Advisor's wording (LEVEL-A8).

## 10. Bots (needed for the prototype)
- `[DEFAULT]` Bots must fight across three teams, buy T1 units, escort and hunt harvesters, and carry, defend and steal
  uplinks.
- `[DECIDED]` Bots can loot weapons and pick amps. (Mustafa, 2026-11-04; §13)
- `[DEFAULT]` Each team gets a simple role mix (for example 40 % centre, 30 % uplinks, 30 % harvesters), rebalanced
  when objectives change. This is the biggest prototype risk: keep it simple and observable.
- `[DEFAULT]` Fix the known replan storm in `navSteer` (PERF-2 in the bot-poplar-wedge report) before uplinks: moving
  objectives will make bots replan constantly.

## 11. Greybox prototype v0: scope and order (for Claude Code)
One change-set each, in this order, following CLAUDE.md's protocol (plan first, evidence, Brave check for visuals):
1. **three-teams:**
   - Three teams with factions as data; bots fight across all three; HUD and scoreboard for three.
   - $300 start, the Recruit, $100 T1 purchases at the terminal, spawning inside the barracks.
2. **octopon-3-greybox:** the §9 layout as map data, plus aiming at height if ledges are walkable.
3. **harvest-economy:** centre and safe fields, deliveries paying the team, harvester kills, team-funded rebuilds. (2026-11-27: resource points replace open fields, see §14)
   - (2026-11-29 to 2026-12-01: its fields, deliveries to the refinery and team-funded rebuilds give way to his rules in §3 and §14; this pointer is the rules builder's reading.)
4. **bot-replan-storm:** the PERF-2 fix (§10), with sims before and after.
5. **uplinks:**
   - Cache, carry, place, countdown, steal, rotation.
   - Tech tiers, abilities locked until Tech 1, and the minute-5 floor.
     - (2026-11-30: the floor is minute 7, and only for a team without Tier 1, §4, TECH-1-BY-5; this pointer is the rules builder's reading.)
6. **win-and-scoring:** the points race, a simple end-of-match screen, and Service points recorded.
   - (2026-11-30: the points race gives way to his knock-out and time-out with its showdown, §8; this pointer is the rules builder's reading.)

Evidence for each: the gate; `tools/sim.js` with three teams, at least 3 runs per build; objective counters (cashouts,
steals, deliveries, harvester kills); renders; Mustafa's Brave checklist. Then run the scale test on this map
(N = 12, 24, 36, 48).
Not in v0: the Spy, the Hammer and the Guardian, the Javelin, the feel pass, the character rework, enterable
structures, multiplayer.

## 12. What this supersedes
- GAME_DESIGN.md §5 (core loop) and §6 (economy): replaced by §1–4 and §8 here.
- DESIGN_NOTES.md:
  - The death tax now respawns you as a **Recruit**, not a Conscript.
  - The Spy's hack target is no longer the terminal: since 2026-11-04, every faction's infiltrator enters an enemy
    power plant, refinery or tech building (the HQ) (§5).
  - The Momentum question is largely answered: in-match progression is the team's tech tiers, which unlock abilities,
    units and vehicles, and each player's weapon amps (§13).
- STATUS.md queue: the tutorial, ui-step-2, ui-step-3, build-spike and the ADR run are paused until the greybox loop
  is playable. The scale test moves to run on the Octopon-3 greybox.
- Mustafa's design walk of 2026-11-04 (the lines dated 2026-11-04, and §13):
  - Inside this file it replaced, word for word: in §2, "`[DEFAULT]` Spawn safety: 3 s of spawn protection, and
    enemies cannot enter a barracks interior."; in §4, "T3 units (the Spy)"; in §5, "`[DEFAULT]` All three are shared
    by every faction, because the counter triangle needs them (Warrior beats Conscript beats Peacekeeper beats
    Warrior). Factions differ through uniforms and signature vehicles.", and in the Spy line "(Tier 2 or 3)" and ", and
    hack an enemy harvester building (refinery) to steal that team's tech"; in §7, "for a faster reload and a short
    damage boost"; in §8, "`[DECIDED]` Unlocks give breadth, never raw power: more classes, sidegrade variants,
    cosmetics." and, in the role line, " and specialists"; in §12, "The Spy's hack target is now the enemy **harvester
    building**, not the terminal."
  - Outside this file, pointers only (the drafts take them up at their next revision; no ADR is edited here):
    UPGRADE-SCOPE's "Every unit and every weapon has its own roguelike upgrade track" (STATUS.md; ADR 0005's settled
    inputs and AB-4; ADR 0001 part 12's "per unit type") now holds for weapons only (§13). ADR 0005's Molotov row ("an
    area blast", no fire area) meets the fire patch (§5). ADR 0005 AB-3's "active reload's short damage boost" meets
    "little or no damage bonus" (§7). ADR 0005's OQ-0005-AB4 and AB5 (lines 1263 and 1278-1283) quote §8's "sidegrade
    variants", and AB5's options weigh unlocking classes ("the catalogue grows in classes", "as unlocking a class");
    account progression now gives class variants and cosmetics only (§8). ADR 0004 part 17's spawn protection
    (`[DEFAULT]`, line 502) and ADR 0005's spawn protection row (line 991) meet §2's `[DECIDED]` rule; ADR 0004 part
    18's "one track per unit type" (line 518) meets §13's weapons only; ADR 0005's LOOP_V2 inputs (lines 796-797: the
    counter triangle `[DEFAULT]`, the Spy alone) and its Spy row (line 994) meet §5's shared triangle and tier one and
    its three infiltrators. The register (docs/adr/README.md) points each open question his words touch.

## 13. Weapons in the match: amps, loot and ammo
Added 2026-11-04. Mustafa's rules for the weapons a player holds in a match, in his words: his frame of 2026-10-31
(UPGRADE-SCOPE) and his answers of 2026-11-03, as STATUS.md records them word for word, and his design walk of
2026-11-04. Each line carries its date. The guns and their first amp ladders: UNITS.md §0.

- `[DECIDED]` Amps (amplifications) are on weapons only. No class perks and no learn-by-doing layer. (2026-11-04)
  This narrows the frame of 2026-10-31, "Every unit and every weapon has its own roguelike upgrade track (pick one of
  three per level), owned by the player.", to weapons.
  - Name: the in-match picks are "amplifications" ("amps"). (2026-11-03)
  - `[DEFAULT]` The Advisor's reading (2026-11-04): "no learn-by-doing layer" rules out a separate layer that grows a
    class or a player from use; guns still level from XP earned while using them (the levelling line below), as the
    same walk says "when a gun levels up". Mustafa may veto it.
- `[DECIDED]` Tracks survive death and switching (switch back and the track is still there). They reset at the start of
  every match. (2026-10-31)
- `[DECIDED]` Progress belongs to the weapon type, not the physical gun: when a gun is lost, its track waits for the
  next gun of that type. (2026-10-31)
- `[DECIDED]` Rejoining keeps a player's amp tracks; bots can loot weapons and pick amps. (2026-11-04)
- `[DECIDED]` Levelling: XP from kills, assists and objective work while using that unit or weapon; fast early levels;
  a track that's behind the player's best levels faster. (2026-11-03; amps are on weapons only since 2026-11-04, so
  only the weapon half applies.)
- `[DECIDED]` Picking an amp: when a gun levels up, three cards wait at the screen's edge; pick with Alt+1/2/3.
  Rebindable, and tested early in Brave and Firefox, because Alt can steal browser focus or switch tabs; fallback:
  hold B + 1/2/3. (2026-11-04)
  - What fills the other cards when a ladder level names fewer than three amps (UNITS.md §0) is OQ-0005-AB8's
    question in docs/adr/README.md: whether the candidates always differ, and what a track with fewer candidates than
    the offer's size does.
- `[DECIDED]` (2026-11-30, RECIPES, relayed) "two picks that unlock a special third." "You still pick 1 of 3; owning a hidden pair adds a pick that changes how the weapon works. Hidden until found, then saved in the codex. Example to start from: Bigger magazine + Faster reload unlocks "Belt-fed": never reloads, overheats instead."
- `[DECIDED]` Upgrade visibility: enemies can see a player's build. (2026-11-03)
- `[DECIDED]` A class always comes with its own weapon: no weapon choice when buying. (2026-10-31) How an
  account-unlocked weapon then reaches a match (§8's third gate) is open: OQ-0005-AB5 in docs/adr/README.md.
- `[DECIDED]` Other weapons come only from killed enemies' drops; dropped weapons are world pickups. (2026-10-31)
  - `[DECIDED]` (2026-11-30, PICKUPS, relayed) "Dropped weapons stay, capped per map, oldest vanish first."
- `[DECIDED]` A looted weapon replaces the main (class) weapon; the sidearm stays as backup. (2026-11-03)
- `[DECIDED]` Looting keeps the class ability (a Conscript with a looted shotgun still throws Molotovs). Rare strong
  combos are welcome; watch for any combo that becomes a must-have. (2026-11-04; it confirms the 2026-11-03 "Assumed,
  to confirm: the class's own abilities stay.")
- `[DECIDED]` Ammo: limited but generous, refilled at the barracks and at supply points (keeps an engineer or supply
  role possible later). (2026-11-04)
- `[DECIDED]` (2026-11-30, PICKUPS, relayed) Map pickups: "tiny buffs that stack, Deadlock-style, kept until the match ends." "Start with 2–3 placeholder buffs; Musti picks the real ones later."
- `[DECIDED]` (2026-12-01, HEALTH-PICKUPS, relayed: a new rule of his walk) Health pickups: "A few at contested spots like ruins and the centre, plus a full refill at base. No lifesteal. The stacking Deadlock-style buffs stay." Where they stand on a map is open: his walk record of 2 December, in his Advisor's wording (LEVEL-OPEN).

## 14. Resource points and repair bots
Added 2026-11-27. Mustafa's design direction for the economy and base repair, from his notes of 2026-11-27 (word for
word in DECISIONS.md): "This is my design direction, not loose ideas. Numbers are placeholders until playtests." Where
a line here differs from §1, §3, §9 or §11, this section wins. Nothing here is built in Slice 1.
### Resource points
- `[DECIDED]` Resource points sit symmetrically around the map. Teams capture them for their harvesters, RTS-style,
  instead of open ore fields. (2026-11-27)
  - `[DECIDED]` (2026-11-30, CAPTURE, relayed) "capturing = placing your harvester on a free spot." "RTS-style: destroy the enemy's harvester, the spot frees up, place yours."
    - `[DEFAULT]` (2026-12-04) A bought harvester driven off its point frees the point and parks, still counted toward the map's limit: the rules builder's default (R8; his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired.
  - `[DECIDED]` (2026-11-30, HARVESTER-CAP, relayed) "the map's spots are the cap." "One harvester per spot, shared by all teams, with rising prices. 6 spots = at most 6 harvesters on the map."
    - `[DEFAULT]` (2026-12-04) A harvester driven off its point or moved keeps the run it carries and unloads it once, paid at the point it was gathered at, so two harvesters can take turns working one point: the rules builder's default (R1 with RELAY; his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired. It goes past "One harvester per spot" (one sits on the spot at a time, but two work it) and stands until his final call before the economy is wired (`docs/STATUS.md`, the rules builder's lane).
  - `[DECIDED]` (2026-12-01, CAP-PARK, relayed) "parked bought harvesters count toward the limit, but the free harvester always comes back when its spot is free."
    - `[DEFAULT]` (2026-12-04) While a destroyed free harvester is away, its place on the map is not held, so with CAP-PARK the map can hold more harvesters than spots, at most one more per team (9 on 6 with three teams, 8 on 6 with two), and no team buys until the map is under its spots again: the rules builder's default (OVERCAP with CAP-RETURN; his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired. It goes past HARVESTER-CAP's "6 spots = at most 6 harvesters on the map." and stands until his final call before the economy is wired (`docs/STATUS.md`, the rules builder's lane).
- `[DECIDED]` Each team starts with a resource silo on its harvester building: a small passive income (about 1 to 2
  credits a second, to tune). (2026-11-27)
  - (2026-11-29, WALK-INCOME: into every player's own wallet, §3.)
- `[DECIDED]` A support vehicle drives out and sets up the harvest station on a point. Players drive it and place it
  themselves. (2026-11-27)
  - `[DEFAULT]` (2026-11-29, his start block's default 9a) "The harvester itself drives to its spot, gathers there and brings each run home." Replaced by RUN-30, STATION and STATION-USE, below.
  - `[DECIDED]` (2026-11-29, WALK-HARVESTERS) "Harvesters: no chip-in for now." "The first harvester is free. It spawns by itself and drives to the spot the level marks as the first harvester spot. If destroyed, it respawns free after about a minute." "Every extra harvester is bought by one player, who pays the full price alone and drives it to its spot. It then gathers in runs (about every 30 seconds) and deposits." "Levels must clearly tell the first harvester spot (free, drives out by itself) apart from the later ones (bought, driven out by a player)." Since 2026-12-01 nobody drives the free harvester (PARK-FREE, below).
  - `[DECIDED]` (2026-11-30, RUN-30, relayed) "harvesting stays local." "Each harvester shuttles between its resource point and the station placed next to it, Red Alert 3 style, and never drives back to base. One run = that short loop, about 30 s. The 500 pays at each unload."
  - `[DECIDED]` (2026-11-30, STATION, relayed) "The deposit station is its own thing, and enemies can destroy it." "Destroying it needs damage, so that part waits for shooting." "If a harvester's station is gone, it drives itself to the nearest standing deposit station. Last resort: it unloads at its team's refinery."
  - `[DECIDED]` (2026-12-01, STATION-USE, relayed) "a harvester unloads only at its own team's stations."
    - `[DEFAULT]` (2026-12-04) The stations are the game world's: the economy keeps no list of them, and a run counts at the point it was gathered, whichever of the team's stations takes it: the rules builder's default (R7; his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired.
  - `[DECIDED]` (2026-12-01, PARK-FREE, relayed) "The free harvester is fully automated; no player can drive it or take it over." "Nobody gets a reason to grief with the free one; a player who wants control buys their own. This closes the parking loophole: its home spot stays protected until the free harvester is first destroyed." "If its spot is held when it comes back, it waits until the spot is free. FREE-DRIVE and the "leaves its spot" rule no longer apply."
- `[DECIDED]` The first station is free. Each next one costs more the further a team expands, so growing is an
  investment and snowballing isn't free. (2026-11-27)
  - `[DEFAULT]` (2026-11-29, his start block's default 9b) "The price of an extra harvester: a table by count, rising ("each next one costs more", 27 November), with marked placeholder numbers of your own." Replaced by the step of 500, below.
  - `[DECIDED]` (2026-11-29, WALK-HARVESTERS; his start block's default 9d agrees) "The buyer gets an extra 25% of each run's value on top (125 at the placeholder). Buying never costs the team anything." The free harvester never pays it (FIRST-SPOT, below).
  - `[DECIDED]` (2026-12-01, PRICE-STEP, relayed: a new rule of his walk) "each next harvester costs 500 more." "The second costs 1,000, the third 1,500, and so on. Make it a setting ("price increase per harvester"); he may go back to fixed prices."
    - `[DEFAULT]` (2026-12-04) The line's "he may go back to fixed prices" is read as a price increase of 0 (every later harvester the same price) or a hand-set price list, and the price follows the bought harvesters the team holds now, so a lost one lowers the next: the rules builder's default (R3; his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired.
- `[DECIDED]` Enemies can destroy a station and build their own on that point, which costs them too. (2026-11-27)
  - `[DECIDED]` (2026-11-30, FIRST-SPOT, relayed) "Each team's first spot is protected at the start. It opens to enemies once that team's free harvester has been destroyed for the first time." "The free harvester only respawns while its spot is free, then drives itself there. Players can take the wheel, e.g. to another free spot." "It never pays the buyer's 25% bonus, wherever it mines: nobody paid for it. The game must tell a free spawn from a bought harvester." "Why: a losing team keeps its free income early on. A dominant team can still take the spot, but it costs them: they pay for their own harvester and drive it there." Its line on taking the wheel is replaced by PARK-FREE (2026-12-01, above).
  - `[DECIDED]` (2026-11-30, FREE-DRIVE, relayed) "it returns to its first spot." Replaced by PARK-FREE (2026-12-01, above).
  - `[DECIDED]` (2026-11-30, PROTECT-OWN, relayed) "PROTECT-OWN: (a), plus a new rule: protection also ends the first time the free harvester leaves its home spot." "Otherwise a team could park it at base and keep its spot protected forever." Option (a), in the rules builder's words and not his: yes, while a team's first spot is protected, its own bought harvester may use it, and it then blocks the free one's return. Its new rule is replaced by PARK-FREE: the home spot stays protected until the free harvester is first destroyed.
  - `[DECIDED]` (2026-11-30, RESPAWN-WAIT, relayed) The free harvester's wait: "the 60 s keeps running." It comes back once its spot is free (CAP-PARK, above).
  - `[DECIDED]` (2026-11-30, COST, relayed) "only a bought harvester may take another team's opened home spot." "A takeover must cost the attacker money."
  - `[DECIDED]` (2026-12-01, STATION-REBUILD, relayed: a new rule of his walk) Rebuilding a destroyed station: "If a station dies but its harvester survives, a player gets into that harvester at the spot and deploys a new station (hold E), paying what that harvester cost, e.g. 1,000 for the second. The other way: buy a new harvester and bring it. Destroying stations still waits for shooting."
- `[DECIDED]` Points run low but never hit zero: once depleted they still pay about 10 to 20% per run. (2026-11-27)
  - `[DEFAULT]` (2026-11-29, his start block's default 9f) "How fast a point runs low: a table. Its floor is 10 to 20% of a run (27 November)." Replaced by DEPLETION and EMPTY, below.
  - `[DECIDED]` (2026-11-30, DEPLETION, relayed) "10 minutes, tunable." "Count it in runs: a point empties after 20 runs. At 500 a run that's 10,000 per player, since every player gets the 500."
  - `[DECIDED]` (2026-11-30, EMPTY, relayed) "keep the floor of 75 a run."
- `[OPEN]` Depleted points: slowly refill (longer matches) or stay low (shorter matches). A dial for playtests.
- `[OPEN]` If points or objectives move, spawn them in fair sets at equal distance from each base, so no team gets the
  close one.
- `[OPEN]` Should a station be free again when a team has none left?
  - `[OPEN]` (2026-12-01, STATION-REBUILD, relayed) A related open point: "Open: the free harvester's station, since nobody can enter the free harvester. Propose something." The rules builder's proposal comes with the station rebuild's plan; not built yet.
- `[OPEN]` Placeholder starting money: about 300. (§3's $300 stays the starting value until a playtest changes it.)
### Repair bots
- Why (Mustafa): in Renegade, a base under siege pulls half the team inside to repair, so they can't fight back.
- `[DECIDED]` Built only at a dedicated repair station inside the base: the player holds E for 5 seconds. 300 credits
  each. (2026-11-27)
  - `[DECIDED]` (2026-11-29, WALK-TEAM-BUY) "Team buy for repair bots and similar emplacements: a player buys alone at full price, or places a placeholder and teammates chip in from their own pockets. Each press of the action key chips in 50, as often as they like, so any amount works. When a player looks at a placed placeholder, the UI says "Chip in"." (Chipping in is a 3 s hold since 2026-11-30: HOLD and HOLD-REPEAT, below.)
    - `[IDEA]` "Idea, not decided: a progress bar showing who chipped in."
  - `[DECIDED]` (2026-11-30, CORE, relayed) "The repair station is now the building core (working name)." "Each building (barracks, vehicle factory; refinery undecided) has a core, separate from the buy terminal and different-looking. Repair bots attach to it." "Enemies can hit it with C4 for extra damage, like Renegade's master control terminal. That part needs damage, so it waits for shooting." The core room: his block of 2 December, at the end of this list.
  - `[DECIDED]` (2026-11-30, PLACEHOLDER, relayed) "only at a building core, one per free bot slot, full refund if it dies before it's paid off."
  - `[DECIDED]` (2026-11-30, HOLD, relayed) "3 s, not 5." "A small prompt shows only when you're right in front of the core, aiming at it: "Hold E: build repair bot (300)" and "Hold T: team buy"." "Hold E 3 s to buy alone. Hold T 3 s to place the team hologram and put in the first 50; teammates chip in the rest. At 300 it becomes a working bot." "Chipping in: he said a 3 s hold too. Keep the hold time a setting, as he may make chip-ins a quick press."
  - `[DECIDED]` (2026-11-30, HOLD-REPEAT, relayed) "one action per hold; let go and hold again." "Chip-ins stay a 3 s hold, one 50 per hold."
  - `[DECIDED]` (2026-12-01, HOLD-KEYS, relayed: a new rule of his walk) "T only starts a team buy at the core. At a hologram, chipping in is plain E (the 3 s hold)."
  - `[DECIDED]` (2026-12-01, HOLOGRAM-SEEN, relayed) "You see it once you're near or inside its building, with its progress, like "100 of 300"."
    - `[DEFAULT]` (2026-12-04) Only teammates see a hologram's numbers, a reading of his TAGS (§3): the rules builder's default (R5; his BOARD-LOOP point 3), for his veto, built as plain logic in `crates/sim/src/loop_rules/`, called by tests only, not wired.
- `[DECIDED]` Each bot repairs at half a player's speed. Max 4 per building, so a full set equals 2 players
  repairing. (2026-11-27)
  - `[DECIDED]` (2026-11-29, WALK-BOT-PAY) "Repair bot payout: a bot earns half of a player's repair payout per tick, because it repairs at half speed. That payout is split by share: what you paid divided by the price (100 of 300 = a third). No cap for now; we playtest first."
  - `[DECIDED]` (2026-11-30, BOT-CAP, relayed) "keep 4 per building; "no cap" was about earnings." "4 bots at half speed = 2 players repairing, 200% of one player."
  - `[DEFAULT]` (2026-11-29, his start block's default 9e) "Shares that do not divide evenly: propose a rule that loses no credit and creates none." Answered on 2026-11-29 by SPLIT, option (a) (DECISIONS.md), and replaced by SPLIT-SMALL, below.
  - `[DECIDED]` (2026-11-30, SPLIT-SMALL, relayed) "exact shares, kept as a running total." "Each repair tick pays out by what each player put in: 250 vs 50 = 5/6 vs 1/6."
- `[DECIDED]` They sit against the walls inside buildings. Attackers must push inside to destroy them; they can't be
  hit from outside. (2026-11-27)
  - `[DECIDED]` (2026-12-02) His block of 2 December: "Base buildings are real structures with doors and a core room that holds up to 4 repair bots. Attackers can walk in and plant C4 there:" "They need to be proper structures where enemies can walk into." "C4 is a direction and not built now: keep it behind a named event." His walk record of that day, in his Advisor's wording (LEVEL-C5): "Base buildings: doors, a core room with 4 repair bots, room to plant C4 (C5)."
- `[OPEN]` Should bots pause for a few seconds after a big hit, so a small attack can still crack a base?
- `[OPEN]` Engineer repair values for vehicles and buildings are still to design.
### Player experience goal
- Tearing down a team's station and putting up your own should feel dominant: bragging rights and banter after the
  match. (Mustafa, 2026-11-27)
### Open, noted by the Advisor (not Mustafa's words; his to answer before any of this is built)
- `[OPEN]` The silo's income: paid to every player, like a delivery (§3), or one sum for the team?
  - (2026-11-29, WALK-INCOME: answered, into every player's own wallet, §3.)
- `[OPEN]` Who pays for a station after the first, and for a repair bot: the player who places it, or the team in
  shares, like a harvester rebuild (§3)?
  - (2026-11-29: answered by his walk results, reading the station of 27 November as the harvester at its spot, as default 9a did: a bought harvester is paid by its buyer alone (WALK-HARVESTERS), and a repair bot by one player, or by teammates chipping in (WALK-TEAM-BUY), above. Who pays to rebuild a destroyed deposit station: STATION-REBUILD, above.)
- `[OPEN]` Does the raised centre (§9) keep a richer point, or are all points equal?
  - (2026-11-29, WALK-RICH, and 2026-12-03: answered. "Richer centre: yes, as a map option. Contested spots like the raised centre can hold a richer resource point (risk and reward, like StarCraft), and it runs low over time like the rest." His own answer of 3 December to the open point of his walk record of 2 December, in his Advisor's wording (LEVEL-C3-PAYS): "Yes, it should pay more. It's like ... more risky, more reward type of thing." How much more it pays stays open (LEVEL-OPEN-3DEC).)
