//! The match rules (Mustafa's message 6 of 2026-11-30: its item 1, "MY MATCH RULES, decided on my walk of 30
//! November", and its item 2, his Advisor's defaults, "not my decisions"; his answers of 2026-11-30, evening, and of
//! 2026-12-01, relayed in the third person; his walk of 2026-12-02): who is in the match and on which team, which teams
//! are knocked out, and who wins. Here, the knock-out and a match's end by it (8b-1b), the time-out and its showdown
//! (8b-1c), squads and their leaders (8b-1d), and the split of a knocked-out team, as the game places it (8b-1e) and
//! by its leaders' picks of a side (8b-1f), shared in players (his answers of 2026-12-07). Plain data in fixed
//! tables, as in the economy: nothing reads a clock or a hashed map, and no random source but the split's coin, one
//! bit drawn from the match seed when the match is set up (`SplitCoin`); it runs on the authority only.
//!
//! - "A team is knocked out when its last building falls. The last team standing wins" (1a). Which buildings count is
//!   a flag per building of the setup, which the wiring sets from the building's kind (2a: "a flag per building kind
//!   in the map's data. Harvesters, repair bots and placed things do not count"); a fallen building's ruins never
//!   count (his RUINS-COUNT (a) of 2026-12-01, relayed: "ruins never count").
//! - Two or three teams, as the chosen setup says (his walk of 2026-12-02: "default should be three... but it should be
//!   tweakable"). "A match of two teams ends at the first knock-out" (2i). Teams that fall in one tick: "neither is
//!   first. If one team is left, it wins. If none is left, 1g decides among the teams that fell in that tick" (2h). 1g:
//!   "the team with the most buildings standing wins. Tie: the highest tech tier. Still tied: the most credits earned";
//!   "All three of 1g equal: a draw" (2g). Among the fallen no building stands, so their tier speaks first.
//! - One team of three knocked out: it is out (in the economy its harvesters, repair bots and holograms go:
//!   `Input::TeamOut`), the match goes on, and its players wait on it for the split, below.
//! - "A time limit is a match option, 35 minutes by default" (1f): `MatchTuning::time_limit`, None for no limit. The
//!   time-out comes in the first step that starts at or after the limit, a step's start being `units_at`'s, as for the
//!   economy's leaderboard (35 minutes: tick 63,000, after 63,000 steps of 1/30 s); time counts from the rules' first
//!   step, and step 0 never times out (the tuning refuses a limit of 0). The squads' AFK check keeps this rule, and so
//!   does the split's window's end; a window's opening is no timer, so the time-out stays the last of the timers. "At
//!   time-out the team with the most buildings standing wins. Tie: the highest tech tier. Still tied: the most credits
//!   earned" (1g), among the teams standing: a team knocked out before lost, and the showdown does not list it.
//! - The showdown (1h: "for each clash every team's value and who is ahead, then the winner"; "You build its data
//!   only"): `Showdown`, by team id, each listed team's three values, all three whichever clash decides; at each clash
//!   that runs, who is ahead, the teams at its best among those still level before it (a clash after the deciding one
//!   does not run and names no one); then the outcome, a winner and the clash that decided, or a draw naming the teams
//!   still level after the third. Who leads each clash among all listed teams, the other reading of "who is ahead",
//!   follows from the values, so a later display can show either with no change here.
//! - The tech tier is "an input number per team" (2f), a scripted stand-in until the tech box (8c), taken as sent:
//!   until then it can fall, which the tech box will not let it ("A tier, once reached, is never lost": LOOP_V2 §4).
//!   Credits earned: "every credit is booked to the team its player was on when it was earned" (2g), "everything a
//!   team received, except refunds" ("Start money counts": his EARNED of 2026-11-30, evening, relayed). `EarnedMeter`
//!   reads them from the economy's events and stands outside both modules' state; unlike the income measure, which is
//!   no rule, it decides 1g's third clash, so once wired it is the match's state, held beside both modules, in the
//!   state hash and in any snapshot.
//! - "The result names every player's first team and last team, so that progression can decide later what a joiner's
//!   win counts" (2j): `MatchRules::players`.
//! - Squads: his Advisor's defaults 2b and 2l of 2026-11-30 ("These are my Advisor's defaults, not my decisions"): 2b,
//!   "Squads become a thing in your rules: up to 4 players, one leader, named Alpha, Bravo, Charlie and so on per
//!   team. A player without a squad counts as a squad of one and is placed by the game"; 2l, "Who may see: add "squad"
//!   and "squad leaders" to your tags". 2b's number is the tuning's `squad_size`; the rest of 2b and 2l are rules, as
//!   2e, 2g and 2h are. A squad holds up to `squad_size` players of one team, present or away. Its record is made by
//!   the first new player's join that names it, and each team numbers its squads in the order they are made (0 is the
//!   UI's Alpha). A join that names no squad is 2b's squad of one: no record, and the game places him (8b-1e).
//! - A squad's leader, from his answers, relayed: SQUAD-LEADER of 2026-11-30, evening, "the next human picks; the game
//!   picks for an all-bot squad" and "when a leader leaves and a bot takes over, the role passes to the next human
//!   automatically, and leaders can hand it over themselves" (it answered who picks a side when the leader is away or a
//!   bot); AFK-LEADER of 2026-12-01, "yes, 60 s with no movement, aim or key press" and "The role goes to the next
//!   human; the old leader can ask for it back. Playing a bot you took over counts as active" (its "yes" answered the
//!   rules builder's proposal, which named "in join order"); and his answers of 2026-12-07: CLAIM-LIFE (b), "A
//!   returning idle leader can ask for the role back for about 60 seconds after he's back."; HEIR-CLAIM (b), "Only a
//!   leader who was active earns that right."; LEAVE-CLAIM (b), "A leader who disconnects can reclaim the role within
//!   the 5-minute reconnect window." Built: the leader is a present human member, or none while the squad has no
//!   present human: the game leads (a reading of "the game picks"). The first human to join leads (a default); a
//!   leader who leaves hands on at once to the next human, or to the game; a leader hands it over (`HandOver`); a
//!   leader idle for `afk_after` (no `Activity`, which the wiring sends for a move, aim or key press of his, whatever
//!   body he plays) loses it to the next active human. A leader who loses the role, to AFK or by leaving, holds the
//!   squad's claim to it if he was active while he led (in the step he took it, or by an activity since: CLAIM-GATE,
//!   a default), unless he leaves in the step an earlier leave handed him the role (the same-step case, a default),
//!   and may ask it back (`AskBack`): one idle since an AFK loss at any time, then for `claim_life` (60 s) from his
//!   first activity after it; one who left for `claim_life` from his rejoin (reading B, a default), if he is back
//!   within `reconnect_window` (5 minutes: his WINDOW of 2026-12-01, relayed). The next human: the squad's present
//!   humans but the one losing the role, in join order (the tick of the first join, then the lower id), the first
//!   active one, else, at a leave, the first (the AFK case's join order aside, defaults and readings).
//! - The split (his match rules 1b to 1e; his Advisor's default 2c, "not my decisions"): 1b, "With three teams, the
//!   knocked-out team's players are not sent home. They split across the two remaining teams, squad by squad, half to
//!   each side. Example: 16 players in 4 squads of 4, so 2 squads join each side"; 1c, "Each squad leader picks a side
//!   on a quick pop-up ("Defeated: join X or Y") that shows the open places per side, like 1/2. No pick in time: the
//!   game fills the side that has a free place"; 1d, "The split is never decided by who landed the last hit"; 1e,
//!   "They keep their own faction's units on the new team"; 2c, "The split moves whole squads, the bots in them
//!   included. The two sides differ by at most one squad. With an odd count the extra squad goes to the side with fewer
//!   players at that moment (tie: fewer buildings). Leaders pick first come, first served until a side is full. Time to
//!   pick: 15 seconds". His answers, relayed: AWAY-SPLIT of 2026-11-30, evening, "an away player goes with his squad";
//!   TEAM-SIZE (a) of 2026-12-01, "teams grow. 48 stays 48: the 16 knocked-out players split 8 and 8, making two teams
//!   of 24"; and of 2026-12-07 (as his walk chat relayed them, pasted by him, as the squads' above): SPLIT-ORDER (b),
//!   "Share so both sides end closest in players: yes."; SPLIT-TIE (b), "A seeded coin flip decides the odd squad:
//!   yes."; SPLIT-PICK-GAP, his two sentences the rule, "Picks may leave sides uneven: no. The equal split comes
//!   first."; LEADER-PICKS (a), "The leader picks the side: yes, but only from the open slots, so a full side can't be
//!   picked." (a full side by his Advisor's reading, his once pasted: a leader may pick a side only while "the sharing
//!   that leaves both sides closest in players can still be reached with that pick"); PICK-WAIT (b), "No leader left,
//!   place the rest at once: yes."; PICK-IDLE (a), "An idle leader keeps the pick for now: yes, as long as the game
//!   places the squad when the timer runs out."; INCOME-TAIL (b), "A moved player's scoreboard income restarts from 0
//!   for now: yes". 2c is built as rules, as 2b and 2l are, its 15 s the tuning's `pick_window`, save where these
//!   answers replace it: the sides share players, not squads, and the coin settles a tie 2c's order leaves; a leader
//!   picks only from the open slots, and with no leader left the rest is placed at once (part 2b of that step).
//! - Built here: a team of three knocked out with two standing, no result at the end of its step and a player record
//!   on it opens a window at that step's end (`KnockedOut` tells it). Its sharing is fixed then, in players: its
//!   squads, each as many players as its members, and its players with no squad, one each, present or away, moving
//!   whole, share closest to half each; a bigger share goes to the side with fewer players (its records, present or
//!   away), then fewer buildings that count standing, then the coin's (`SplitCoin`: the rules' state, so once wired in
//!   the state hash and in any snapshot). While it is open, each of its squads' leaders may pick a side (`SidePick`,
//!   8b-1f), seeing each side's players, taken and open, and whether each side can take his squad, on the pop-up
//!   (`split_view`); a pick taken reserves his squad's players as it applies, and the squad moves at that tick's
//!   placement point; a pick for a side that cannot take the squad with the sharing still reachable is refused
//!   (`SideFull`: his LEADER-PICKS (a) with his addition, part 2b; 8b-1f's redirect is gone). The window ends in the
//!   first step that starts at or after the knock-out's step's start plus `pick_window` (`units_at`, in u64; 15 s:
//!   tick K + 450), or in the first step in which no squad still on the team has a leader (his PICK-WAIT (b), part
//!   2b), at the placement point, where that tick's picks move first and then the game places what is left (1c's "No
//!   pick in time"), all in that tick: most members first (present or away), then squads before players with no
//!   squad, then the lower id; each to
//!   a side where the sharing stays reachable ("The equal split comes first."), then more players open, then fewer
//!   players at that moment, then the lower team id. It closes when nothing of the team is left to place. A move
//!   takes every member, present or away, and the squad's record, which keeps its id, leader and claim and takes the
//!   side's next free number (a team's numbers are never reused); the economy is handed `PlayerMoved` for each member,
//!   who restarts with `restart_credits` (his restart of 2026-12-01, relayed; that the 600 replaces his wallet is
//!   RESTART-600 (a), his decision of 2026-12-05); `SquadPlaced` tells everyone. 1d: nothing placed reads who destroyed
//!   a building (`BuildingDestroyed` names nobody). 1e: `SquadPlaced`'s `from` and each player's first team name the
//!   faction whose units he keeps; the units are later parts'. A second knock-out or the time-out inside the window
//!   ends the match and moves nobody more: a squad picked in a second knock-out's tick stays, a pick in the time-out's
//!   tick moves first, and the unplaced keep the out team as their last team (2j).
//! - "Away" means left, as in the economy; "idle" or "AFK" means no activity for `afk_after`. "Active" compares the
//!   step's start, `units_at(tick) < units_at(active_at) + afk_after` in u64: a tick's leaves and hand-overs read it
//!   before the tick's `Activity` applies, the AFK check after it (an ask-back reads only the claim); the AFK check,
//!   `>=`, comes in the first step that starts at or after his last activity's time plus `afk_after`, and runs again
//!   each step he stays idle.
//! - Who is in the match and on which team is these rules' alone: the wiring sends joins and leaves here only, and the
//!   rules hand the economy what it follows, through an `EconomyFeed`: a leave as it applies, `TeamOut` in the
//!   knock-out's tick, each move (`PlayerMoved`) at the placement point, and each join taken at the step's end, naming
//!   the player's team then. So both modules judge every join alike, and the economy never refuses one (the advisor
//!   agent's condition 1 of 2026-12-04): it applies a tick's moves before its joins, so a join handed on in a move's
//!   tick names the team he moved to. This file uses economy.rs's and tuning.rs's types and consts and economy.rs's
//!   `units_at`, and neither of them uses it (its condition 4).
//! - A step: its inputs sorted into one order (`MatchInput`'s kinds), so the order they arrive in changes nothing; then
//!   the end check, which reads the falls the tick marked; then the AFK check, only while no result stands; then the
//!   placement point, only while no result stands and a window is open (the squads picked in the tick move; at its
//!   end, or once no leader is left on the team, the game places what is left); then the time-out, the last of the
//!   timers; then a window's opening, after the time-out; then the joins taken handed on, naming each player's team
//!   after the moves, in the time-out's tick too.
//!   So a fall that ends the match in the time-out's tick decides, not the time-out, and in an AFK check's due tick
//!   leaves the leaders as they are; an AFK due in the time-out's tick passes the role, then the match ends; one fall
//!   of three in it leaves two teams to the showdown and opens no window; a pick in it, or a window that ends in it,
//!   places first, then the match ends; a second fall inside a window ends the match and moves nobody, its tick's
//!   picks and the window's last tick included; a leader's leave, hand-over or ask-back comes before his tick's picks,
//!   and a pick counts as his activity before the AFK check reads it; a rejoin in a move's tick names his old team, is
//!   taken, and he moves with his squad; and that tick applies its joins, tiers and falls first. The rules step before
//!   the economy, so at tick T the earned meter holds its events through T-1 (a move's 600 in T not among them).
//! - After the end every input is ignored and nothing is handed on, a leave included, which neither module records
//!   then. The economy and the meter step through the end's tick, so the economy takes what the rules handed on in it,
//!   and not after: the wiring stops them there. After an end by 1g, the end screen and every reader take the values
//!   1g compared from the showdown, never from the live earned view, which stays a tick ahead of them; an end by the
//!   last team standing has no showdown, as 1g compared nothing.
//! - Clients read a knock-out from `KnockedOut`; the economy's public `TeamOut` of the same tick is its own record.
//!   They read a squad's move from `SquadPlaced`, and each player's new team from the public `players()` view; the
//!   economy's public `PlayerMoved` is its own record. At the wiring the world's soldier row holds a third copy
//!   of each player's team and the room's join answer a fourth; both then take these rules' outcome, and the check
//!   that the copies agree grows to them.
//! - C4 planted at a building's core is a direction, named here as `C4Planted { building }` and not built (his walk of
//!   2026-12-02: "keep it behind a named event").
//! - Defaults, not his decisions (his BOARD-LOOP of 2026-12-04, point 3): the earned meter at tick T holds through T-1;
//!   the end check and the time-out run after the tick's inputs, so a tier sent in their tick counts; of two tiers for
//!   one team in a tick, the higher stands; a team's tier is its team's to see until the match ends, for now (his
//!   TIER-SEEN of 2026-12-05, everyone, waits for the next step that touches the tier view: the view classes, below);
//!   the time-out's tick and its place in the step (all above); JOIN-SQUAD: a join names a squad or none, none being
//!   2b's "player without a squad" ("counts as a squad of one and is placed by the game"), while a squad down to one
//!   member stays a squad; a known player's join names his own team or is refused, and its squad and human flag are
//!   not read (his first join fixed them). A reading of 2g and 2h, not his 1h: when none is left, the teams that fell
//!   in that tick get a showdown's record too, so a draw names the teams still level after the third clash, and a
//!   team behind them lost.
//! - His decisions of 2026-12-05 (`docs/DECISIONS.md`), kept as built: SHOWDOWN-AHEAD (who is ahead at a clash, above);
//!   OUT-BEFORE: a team knocked out before the time-out lost and is not listed in its showdown (built as a reading of
//!   1h's "every team's value", above); EARNED-CHURN and MOVED-600: each new player's start money and a moved player's
//!   600 count as earned, a refund never, and with `pay_away` on (his AWAY-PAY (a)) every record keeps its silo and run
//!   pay while away, so a team's credits earned grow with the records it held, not with its seats, in the time-out's
//!   credits clash too.
//! - The squads' defaults, not his decisions (BOARD-LOOP point 3): a leaver keeps his squad place; the number is the
//!   rules' name, the word the UI's; a squad of another team is ignored as the room's error (SquadOtherTeam), and a
//!   full one refused to the player (SquadFull); the first human to join a squad leads, and a human who joins or comes
//!   back to a squad the game leads leads it; a squad made by a bot's join has no leader and tells nothing; the role is
//!   only ever a present human's of the squad (a hand-over to a bot, a player away, another squad or himself is
//!   refused); a hand-over to an idle member is refused (Idle); a join, first, again or repeated while present, starts
//!   his clock; the AFK check's tick, its place in the step and its repeat; an AFK leader with no other active human
//!   keeps the role until another present human is active; the next human: join order (in the AFK case the order the
//!   rules builder's proposal named, which his AFK-LEADER answer of 2026-12-01, relayed, replied to; for a leader who
//!   leaves, a default), then the lower id, active first (defaults in both cases); a leader who leaves loses the role
//!   at once, within one tick too; when he leaves with no one active at the step's start, the first idle human leads,
//!   and if that tick's `Activity` makes another active, the same step's AFK check passes the role on, and the idle
//!   one, idle while he led, earns no claim (his HEIR-CLAIM (b), CLAIM-GATE); his hand-over and ask-back, when taken,
//!   count as his activity, as a refused or ignored input changes nothing; the ask-back at once, while the claim
//!   stands; the claims' clocks, in ticks through `units_at` in u64: an AFK loss's claim has none while its holder
//!   stays idle, and his first activity after it, an `Activity` or a join, starts its `claim_life` (an ask-back taken
//!   being his activity, his first one is always inside it); a `claim_life` lapses in the first step that starts at or
//!   after its start plus `claim_life`, and a leaver's claim in the first that starts at or after his leave's plus
//!   `reconnect_window` unless his rejoin came first, which starts its `claim_life` (reading B of LEAVE-CLAIM: the
//!   window bounds his return and the 60 s his ask; A, he may ask until the window's end however early he is back; C,
//!   the earlier of the window's end and his return plus 60 s); a lapsed claim cleared in the AFK check, an ask-back
//!   and the squad's view reading the lapse themselves (the view at the next step's start); CLAIM-GATE: "was active"
//!   read as active in the step he took the role or by an activity of his since, and gating every claim, a leaver's
//!   too (his HEIR-CLAIM sentence read as about every claim; the alternative: the gate on AFK losses only, every
//!   leaver earning a claim); the same-step case: an heir handed the role by a leave of the step led for no step, so
//!   his own leave in it earns no claim, and no claim hangs on the leavers' ids (a reading of "A leader who
//!   disconnects" in his LEAVE-CLAIM (b); the alternatives: his claim earned, as first built, which then depends on
//!   their ids, or every leaver of a step away before the role passes); CLAIM-LEAVE: a holder who leaves keeps his
//!   claim under the leaver's rule, an idle clock turning into a leaver's and a running `claim_life` running on, so a
//!   leave and a rejoin never restart it (the alternative: he loses it); CLAIM-ONE: one claim per squad, a newer
//!   earned one replacing the older and a loss that earns none leaving the older standing, so another leader's AFK
//!   loss or leave that earns a claim can end a leaver's right inside his window (the alternative: a claim per
//!   player, whose cost is that a second holder's ask can take the role from the first); a claim ending when its
//!   holder leads again, and a hand-over to a third member keeping it; a knocked-out team's squads keep their
//!   leaders, the AFK rule and the claims while it waits; a new leader and the squad's view are its members' to see
//!   (Squad). Readings of his words:
//!   SQUAD-LEADER, which answered who picks a side, as who leads the squad, and its "the game picks" as "the game
//!   leads"; join order beyond the AFK case.
//! - The split's defaults, not his decisions (BOARD-LOOP point 3): "players" in 2c and in his SPLIT-ORDER (b) a team's
//!   records, present or away, and "buildings" its buildings that count, standing (readings); "closest in players" the
//!   shares closest to half each (the alternative: the sides' totals closest); the shares in players, so the sides'
//!   squad counts may differ by more than 2c's one, a player with no squad counted as a squad (a reading of 2b's
//!   "counts as a squad of one"; the alternative: 2c's bound kept, the closest sharing within it): a squad of 3 and
//!   three players with no squad go 3 and 3, 4 and 2 under the alternative; his coin's "odd squad" the bigger share
//!   (a reading), false giving it to the lower team id, true to the higher (the alternative: the other way round); one
//!   sharing, fixed when the window opens, at the end of the knock-out's step, after its joins, so a newcomer to a side
//!   inside the window moves nothing, and in a tie a squad may fit one side only (the alternative: every closest
//!   sharing open, the first pick deciding); the window's end, its tick and its place in the step; everything the game
//!   places moving in that one tick; the game's order, most members first, then squads before players with no squad,
//!   then the lower id, each to a side where the sharing stays reachable (his), then more players open, then fewer
//!   players at that moment, then the lower team id (for each lower id in the split's ties, here and in the picks'
//!   order below, the alternative is the coin's), so squads of 4, 4 and 2 and two players with no squad go 6 and 6,
//!   where 8b-1e's places in squads gave 7 and 5; a move after the tick's inputs, so a rejoin in its tick names his
//!   old team and is taken, and he moves,
//!   while a new player's join naming a moved squad in its move's own tick is ignored (SquadOtherTeam, the squad then
//!   still on the out team) and taken in the next; a second knock-out or the time-out inside the window moving nobody
//!   more, the unplaced's last team the out team; a window that ends in the time-out's tick placing first; a
//!   knock-out in the time-out's tick opening no window, nor a team with no player record; a moved squad keeping its
//!   id, leader and claim and taking its new team's next free number; `SquadPlaced` public, naming `from` in place of
//!   an own-units flag, and no `by` (whether its leader picked or the game placed it), so with `players()` it shows
//!   which of the out team's players went to a side in one squad and who had none, and, before the window's last
//!   tick, that its leader picked if the squad has one (the game places early only when no leader is left: PICK-WAIT
//!   (b)). Their effects: a moved player's income window emptied at his move (his INCOME-TAIL (b), `income.rs`); each
//!   moved player's 600 counts in his new side's earned credits (his RESTART-600 (a) and MOVED-600), so an uneven
//!   split gives the bigger side more, deciding only after a tie on buildings and tier; 2c moves whole squads, so the
//!   closest sharing can still leave the sides apart: squads of 4 and of 1 go 4 and 1 (MATCH-SPLIT).
//! - The picks' defaults, not his decisions (BOARD-LOOP point 3): a pick taken reserves his squad's players as it
//!   applies, counts as his activity (as his hand-over and ask-back do; a refusal is not his activity), and moves his
//!   squad at its tick's placement point, before the game places in that tick (the window's last, or PICK-WAIT's) and
//!   before the end in the time-out's tick, while a pick in a second knock-out's tick moves nobody; a tick's picks
//!   apply by the lower leader id first, so of two for a side that can take only one of the squads the lower leader
//!   id's goes there and the other is refused SideFull, and the squads picked in a tick move in squad id order, each
//!   taking its side's next free number; of two picks by one leader in a tick, the one first in team order is judged
//!   first: taken, the other is refused (Placed); refused SideFull, the other is judged after it (reading (d)). Who may
//!   pick, as a partition: the leader of a squad still on the team that fell whose side is not reserved, naming a side
//!   in play, is judged; the leader of a squad still on it with its side reserved in the tick, or moved off it while
//!   his own first team is the team that fell, is refused Placed; every other sender is refused NotLeader: a member, a
//!   player with no squad (2b's squad of one is placed by the game), a side's player or squad leader, and a player who
//!   joined a moved squad on its side and leads it. The checks, in order: the match over (ignored); the sender, unknown
//!   or away (ignored); the team named, unknown (ignored); no window open (NoWindow); NotLeader; Placed; a team out,
//!   the team that fell or a side that fell earlier in the tick (TeamIsOut); a side that cannot take the squad with
//!   the sharing still reachable (SideFull); else taken. A refusal names the sender and his own team. A tick's leaves,
//!   hand-overs and ask-backs apply before its picks (the step's order), so a pick reads the leaders as they stand
//!   after them. The window closes once nothing of the team is left to place; once no leader is left on it (only
//!   squads the game leads and players with no squad, nothing left to pick), the game places the rest at once (his
//!   PICK-WAIT (b), part 2b). The pop-up is the present leaders' of the squads still on the team that fell
//!   (SquadLeaders); it gives each side's share in players, those taken and those open, `open` being the share less
//!   those taken (a reading of 1c's "like 1/2"), and its seconds count from the next step's start, rounded up; read
//!   for a squad, it tells whether each side can take it with the sharing still reachable (`fits`, part 2b). A player's
//!   squad is his own to read (Owner). The game designer's SPLIT-PICK-GAP probe of the runs' squads, 4, 4, a squad of
//!   two bots and two players with no squad, ends 6 and 6 whichever side both leaders pick, where 8b-1f's places in
//!   squads gave 9 and 3 when both picked the side with three places (4 and 8 when both picked the other).
//! - His PICK-IDLE (a), as built: inside the window the AFK rule and the ask-back hold as outside it, so a leader idle
//!   less than 45 s when the pop-up opens keeps the pick through the 15 s (the AFK time is 60 s) and the game places
//!   his squad when the timer runs out, although an active member could have picked; idle longer, the role passes
//!   inside the window and the next human may pick (at 45 s only in its last tick, too late to pick); a member holding
//!   a claim may ask the role back and pick. An idle leader keeps the window open (PICK-WAIT (b) reads a leader, idle
//!   or not).
//! - Part 2b's readings, not his decisions (the advisor agent's condition 1 of 2026-12-11), each with its alternative:
//!   (a) a team that falls with no leader is placed at the next step's placement point, unless a member back in that
//!   step leads (or: in the knock-out's own step); (b) a standing claim to the role keeps the window open no more than
//!   no claim does (or: until the claim lapses or the timer); (c) players with no squad never keep it open, as the
//!   game places them (or: until the timer); (d) a leader's pick refused SideFull leaves his next pick in the tick, in
//!   team order, to be judged (or: one judged pick per leader per tick); (e) the pop-up is read for a squad by its id,
//!   and both its `fits` are false for a squad not still to place (or: None). SquadLeaders stays a default (2l).
//! - Not a default: the leader picks alone, by his 1c ("Each squad leader picks a side"), his SQUAD-LEADER answer,
//!   relayed ("the next human picks; the game picks for an all-bot squad"), and his LEADER-PICKS (a) of 2026-12-07
//!   ("The leader picks the side: yes"), and the squad's members see no pop-up (SquadLeaders, a default).
//! - Who may see (`view.rs`'s classes): a knock-out, the end, the result with its showdown, who is out, a squad's move
//!   (a default) and each player's teams: everyone; a team's earned credits: that team until the match ends, then
//!   everyone (his TAGS of 2026-11-29: "The enemy will not be able to look into the income nor the money"); its tier:
//!   the same, a default until the next step that touches the tier view builds his TIER-SEEN of 2026-12-05 (everyone);
//!   a squad's new leader and its view: its members, as they stand in the change's tick or when the view is read, a
//!   default (2l's "squad" tag); the split's pop-up: the leaders of the squads still on the team that fell, as they
//!   stand when it is read, a default (2l's "squad leaders" tag); a player's squad: that player, a default; a refused
//!   input: its sender; an input that changed nothing: no player.

use core::cmp::{Ordering, Reverse};

use super::economy::{
    EconomySetup, Event, Input, MAX_BUILDINGS, MAX_PLAYER_RECORDS, MAX_TEAMS, Reason, Stamped, Way,
    units_at,
};
use super::ids::{BuildingId, PlayerId, SquadId, TeamId};
use super::tuning::{CheckedMatchTuning, MAX_SQUAD};
use super::view::{Seen, Visibility};
use crate::SEED_BYTES;
use crate::rng::{ChaCha8, SPLIT_COIN_STREAM};
use crate::time::UNITS_PER_SECOND;

/// What a match starts from: the economy's setup, which names the teams and each building's team, and for each of its
/// buildings whether its fall counts toward a knock-out. One source for both modules: the economy is made from
/// `economy`, so the two never hold different setups.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MatchSetup<'s> {
    pub economy: EconomySetup<'s>,
    /// A flag for each building of `economy`, in its order: whether its fall counts toward a knock-out (2a; the
    /// wiring sets it from the building's kind).
    pub counts: &'s [bool],
    /// The split's coin, drawn from the match seed when the match is set up (`SplitCoin::from_seed`).
    pub split_coin: SplitCoin,
}

/// The split's coin (his SPLIT-TIE (b) of 2026-12-07: "A seeded coin flip decides the odd squad: yes."), his "odd
/// squad" read for a sharing in players as the bigger share: one bit, drawn once from the match seed when the match
/// is set up, that gives the bigger share of a knocked-out team's players to one of the two sides when they are level
/// on players and on buildings standing. False gives it to the side with the lower team id, true to the higher (a
/// default; the alternative, the other way round). Its one public maker draws it from the seed, so the wiring cannot
/// fix a side, and a level tie does not go to the same team every match.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SplitCoin(bool);

impl SplitCoin {
    /// The coin of the match seed: one draw from the seed's own stream for it (`SPLIT_COIN_STREAM`, through
    /// `ChaCha8::coin`). The seed is only read, never kept.
    #[must_use]
    pub fn from_seed(seed: &[u8; SEED_BYTES]) -> Self {
        Self(ChaCha8::new(seed, SPLIT_COIN_STREAM).coin())
    }

    /// A coin set by hand, for the tests: `higher` gives the bigger share to the side with the higher team id.
    #[cfg(test)]
    pub(super) const fn fixed(higher: bool) -> Self {
        Self(higher)
    }
}

/// A setup the match rules cannot start from, by name.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MatchSetupError {
    /// Not two or three teams.
    Teams,
    /// More buildings than a match holds, or not one flag for each.
    Buildings,
    /// A building of a team not in the match.
    BuildingTeam,
    /// A team with no building that counts: it could never be knocked out.
    NothingCounts,
}

/// Something that happens to the match in a tick. The order of the kinds below is the order a tick applies them in
/// (the derived `Ord`); within a kind, the order of their fields (a lower player id first).
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum MatchInput {
    /// A player leaves; his record stays, and his squad place. First, so a player who drops and comes back within one
    /// tick is present after it, and a leader's leave passes the role on before any other input of the tick reads it.
    Left { player: PlayerId },
    /// A squad's leader hands the role to `to`, a present human of his squad who is active. After the leaves, and
    /// before the joins, so a member who comes back in this tick is still away for it. Of two by one leader in a tick
    /// the lower `to` takes it, and the other finds `from` no longer leading.
    HandOver { from: PlayerId, to: PlayerId },
    /// The member who holds his squad's claim (he lost the role to AFK, or left while he led) asks for it back: it is
    /// his again at once, while the claim stands at this step's start.
    AskBack { player: PlayerId },
    /// The main line: a building fell. Before the joins, so a new player's join to a team that falls in this tick is
    /// refused, as the economy refuses it.
    BuildingDestroyed { building: BuildingId },
    /// A team's tech tier now: the tech box (8c), until then a scripted stand-in. Of two for one team in a tick, the
    /// higher stands (it applies last).
    TechTier { team: TeamId, tier: u8 },
    /// A squad leader of the team that fell picks a side while the split's window is open (his 1c: "Each squad leader
    /// picks a side on a quick pop-up"): taken, it reserves his squad's players on `team`, it counts as his activity,
    /// and his squad moves at this tick's placement point; a side that cannot take his squad with the sharing still
    /// reachable refuses it (`SideFull`, part 2b). After the falls, so a side that falls in its tick is out for it, and
    /// before the joins, so a rejoin in its tick names his old team and he moves with his squad. By the fields' order,
    /// the lower leader id's pick applies first, so of two for a side that can take only one of the squads the lower
    /// leader id's is taken and the other refused `SideFull`; of two by one leader, the one first in team order is
    /// judged first: taken, the other is refused `Placed`; refused `SideFull`, the other is judged after it.
    SidePick { player: PlayerId, team: TeamId },
    /// A player joins his team: at the match's start, later, or again (after leaving, or repeated while present, which
    /// restarts his clock as a return does). After the falls, so it meets the tick's knock-outs, as in the economy,
    /// which sorts `TeamOut` before `Joined`. `squad` and `human` are read at his first join only: the squad he takes a
    /// place in (None: 2b's squad of one, which the game places) and whether he is a human, who may lead it.
    Joined {
        player: PlayerId,
        team: TeamId,
        squad: Option<SquadId>,
        human: bool,
    },
    /// A move, aim or key press of the player's, whatever body he plays: the wiring sends it, for a bot he took over
    /// too (his AFK-LEADER of 2026-12-01, relayed: "Playing a bot you took over counts as active"). Last, once the
    /// tick's join is applied, as the economy's `Presence` follows its `Joined`; so the leaves and hand-overs of a tick
    /// read who is active before it, and the AFK check after it.
    Activity { player: PlayerId },
}

/// Why an input changed nothing.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MatchRefusal {
    /// An input of a player the match has no record of: a leave, a hand-over's sender, an ask-back, a side's pick, an
    /// activity.
    NotInMatch,
    UnknownTeam,
    /// A known player's join naming another team than his own.
    OtherTeam,
    /// A new player's join to a knocked-out team; a side's pick naming one (the team that fell, or a side that fell
    /// earlier in its tick).
    TeamIsOut,
    /// A new player when the match holds as many records as the economy (`MAX_PLAYER_RECORDS`).
    TableFull,
    UnknownBuilding,
    /// A building that fell before.
    AlreadyDown,
    /// The match has ended.
    MatchOver,
    /// A new player's join naming a squad of another team: the room's error.
    SquadOtherTeam,
    /// A new player's join to a squad that holds its size in members, present or away.
    SquadFull,
    /// A hand-over by a player who does not lead his squad. A side's pick by every sender it neither judges nor
    /// refuses `Placed` (a pick is judged from the leader of a squad still on the team that fell whose side is not
    /// reserved, naming a side in play: taken, or refused `SideFull`): a member, a player with no squad (1c's pop-up
    /// is a leader's, and 2b's squad of one is placed by the game), a side's player or squad leader, and a player who
    /// joined a moved squad on its side and leads it.
    NotLeader,
    /// A hand-over to a player who is not a present human of the leader's squad, or to the leader himself.
    NotAMember,
    /// A hand-over to a member idle for `afk_after` or more.
    Idle,
    /// An ask-back by a player who holds no claim to the role, or one that lapsed by this step's start.
    NoClaim,
    /// A side's pick while no split window is open.
    NoWindow,
    /// A side's pick by the leader of a squad the split already has a side for: still on the team that fell with its
    /// side reserved in this tick (his second pick of the tick), or moved off it while his own first team is the team
    /// that fell (a match has one split).
    Placed,
    /// A side's pick naming a side that cannot take the squad with the sharing still reachable (his LEADER-PICKS (a)
    /// of 2026-12-07, "only from the open slots, so a full side can't be picked", a full side read through the reach
    /// check): nothing is reserved, and the leader may pick again, in the same tick (his next pick in team order is
    /// judged after) or later; if he does not, the game places his squad.
    SideFull,
    /// A hand-over, ask-back, side's pick or activity of a player away (left).
    Away,
}

/// Why a squad's leader changed.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LeaderWhy {
    /// A human took a place in, or came back to, a squad the game led: he leads.
    Joined,
    /// The leader left: the next human leads, or none (the game), and he holds a claim if he was active while he led
    /// and took the role before this step (CLAIM-GATE and the same-step case).
    Left,
    /// The leader handed it over.
    HandedOver,
    /// The leader was idle for `afk_after`: the next active human leads, and the old leader holds a claim if he was
    /// active while he led (CLAIM-GATE).
    Afk,
    /// The member who held the squad's claim asked it back.
    AskedBack,
}

/// 1g's three clashes, in his order.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Clash {
    /// The most buildings that count, standing.
    Buildings,
    /// The highest tech tier.
    Tier,
    /// The most credits earned.
    Earned,
}

impl Clash {
    pub const ALL: [Self; 3] = [Self::Buildings, Self::Tier, Self::Earned];

    /// Its place in `ALL`.
    const fn at(self) -> usize {
        match self {
            Self::Buildings => 0,
            Self::Tier => 1,
            Self::Earned => 2,
        }
    }
}

/// What 1g came to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Outcome {
    /// One team ahead at `by`, the first clash that left one: it wins.
    Won {
        /// The winner.
        team: TeamId,
        /// The clash that decided: the first that left one team ahead.
        by: Clash,
    },
    /// "All three of 1g equal: a draw" (2g), between the teams marked in `level`, by team id; a listed team not marked
    /// lost.
    Draw { level: [bool; MAX_TEAMS] },
}

/// How a match ended.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Ending {
    /// One team left standing: it wins (1a; 2h: "If one team is left, it wins").
    LastStanding { winner: TeamId },
    /// No team left: 1g among the teams that fell in the last tick (2h), with a showdown's record (a reading of 2g and
    /// 2h, not his 1h).
    NoneLeft(Showdown),
    /// The time limit (1f): 1g among the teams standing, with the showdown (1h).
    TimeOut(Showdown),
}

impl Ending {
    /// The winning team; None: a draw.
    #[must_use]
    pub const fn winner(&self) -> Option<TeamId> {
        match *self {
            Self::LastStanding { winner } => Some(winner),
            Self::NoneLeft(showdown) | Self::TimeOut(showdown) => match showdown.outcome {
                Outcome::Won { team, .. } => Some(team),
                Outcome::Draw { .. } => None,
            },
        }
    }
}

/// What the split placed on a side: a squad, every member with it, or a player with no squad (2b's squad of one, which
/// has no id). The order of the variants and their ids is the game's order at a placement (`next_to_place`): squads
/// before players with no squad, then the lower id, so reordering them changes the rule.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Placed {
    Squad(SquadId),
    Alone(PlayerId),
}

/// What the match rules tell the rest of the game.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MatchEvent {
    /// A team is knocked out: its last building that counts fell. The economy's `TeamOut` for it is handed on in the
    /// same tick. With three teams it opens the split's window at the end of its step when it fell alone, two stand, no
    /// result stands then, and it holds a player record: a client reads all of that, so no event of its own opens it.
    /// A present leader of a squad still on the team that fell who joins or resyncs inside the window reads
    /// `MatchRules::split_view`; any other client reads only `MatchRules::knocked_out`, which carries no tick.
    KnockedOut { team: TeamId },
    /// The split: a knocked-out team's squad, or its player with no squad, moved from `from`, the team that fell, whose
    /// faction's units he keeps (1e), to `to`, a side in play, by its leader's pick or by the game: every member,
    /// present or away, with it. The economy is handed `PlayerMoved` for each member in the same tick.
    SquadPlaced {
        placed: Placed,
        from: TeamId,
        to: TeamId,
    },
    /// The match is over, and how: `Ending::winner` names its winner (None: a draw).
    Ended { ending: Ending },
    /// A squad's leader changed: `leader` leads it now (None: the game leads, as no present human is in it).
    LeaderChanged {
        squad: SquadId,
        leader: Option<PlayerId>,
        why: LeaderWhy,
    },
    /// A player's input refused; it changed nothing. `player` is the sender (a join's player, a hand-over's `from`,
    /// an ask-back's or a side's pick's player) and `team` the team his input names (a join's) or his own (a
    /// hand-over's, an ask-back's, and a side's pick's, whose input names the side).
    Refused {
        player: PlayerId,
        team: TeamId,
        input: MatchInput,
        why: MatchRefusal,
    },
    /// An input naming nobody or nothing in the match, a building already down, a sender away, a join naming another
    /// team's squad (the room's error), or any input after the match ended: it changed nothing.
    Ignored {
        input: MatchInput,
        why: MatchRefusal,
    },
}

impl MatchEvent {
    /// Who may see this event: a knock-out, a squad's move (a default) and the end everyone; a squad's new leader its
    /// members (a default: 2l's "squad" tag); a refused input its sender; an input that changed nothing no player.
    #[must_use]
    pub fn visibility(&self) -> Visibility {
        match *self {
            Self::KnockedOut { .. } | Self::SquadPlaced { .. } | Self::Ended { .. } => {
                Visibility::Public
            }
            Self::LeaderChanged { squad, .. } => Visibility::Squad(squad),
            Self::Refused { player, .. } => Visibility::Owner(player),
            Self::Ignored { .. } => Visibility::AuthorityOnly,
        }
    }
}

/// An event with the tick it happened in and who may see it, as the economy's `Stamped`.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MatchStamped {
    /// The match's tick: the steps taken before the one that made the event.
    pub tick: u32,
    pub visibility: Visibility,
    pub event: MatchEvent,
}

/// Where the match rules' events go: the wiring's own list, a test's `Vec`.
pub trait MatchSink {
    fn push(&mut self, stamped: MatchStamped);
}

impl MatchSink for Vec<MatchStamped> {
    fn push(&mut self, stamped: MatchStamped) {
        Vec::push(self, stamped);
    }
}

/// Where the match rules hand the economy the inputs that follow who is in the match and on which team (`Left`,
/// `Joined`, `TeamOut`, and the split's `PlayerMoved`): the economy's inputs of the same tick, which it sorts.
pub trait EconomyFeed {
    fn push(&mut self, input: Input);
}

impl EconomyFeed for Vec<Input> {
    fn push(&mut self, input: Input) {
        Vec::push(self, input);
    }
}

/// How a match ended, read through its accessors.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MatchResult {
    tick: u32,
    ending: Ending,
}

impl MatchResult {
    /// The tick the match ended in.
    #[must_use]
    pub const fn tick(&self) -> u32 {
        self.tick
    }

    /// The winning team; None: a draw.
    #[must_use]
    pub const fn winner(&self) -> Option<TeamId> {
        self.ending.winner()
    }

    #[must_use]
    pub const fn ending(&self) -> Ending {
        self.ending
    }
}

/// A player's first team and his team now, his last once the match has ended (2j).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PlayerTeams {
    pub player: PlayerId,
    pub first: TeamId,
    pub team: TeamId,
}

/// Credits each team earned, for 1g's third clash: every credit in, booked to the team the economy's event names (the
/// player's team when he earned it), start money and a moved player's 600 included, a refund never; money out never
/// lowers it. A reading of the economy's events, kept out of both modules' state.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct EarnedMeter {
    earned: [u64; MAX_TEAMS],
}

impl EarnedMeter {
    #[must_use]
    pub const fn new() -> Self {
        Self {
            earned: [0; MAX_TEAMS],
        }
    }

    /// Counts one of the economy's events, read in the order the economy gave them.
    pub fn observe(&mut self, stamped: &Stamped) {
        let Event::MoneyMoved {
            team,
            credits,
            way: Way::In,
            reason,
            ..
        } = stamped.event
        else {
            return;
        };
        match reason {
            // "A refund only returns money already spent: mark it so it never counts as earned" (EARNED).
            Reason::Refund => return,
            // Everything else a team received counts, start money and a moved player's 600 too; spending comes only
            // with `Way::Out`. A new reason is placed here by name (8c's steals).
            Reason::Start
            | Reason::Silo
            | Reason::Run
            | Reason::BuyerShare
            | Reason::RepairShare
            | Reason::Restart
            | Reason::HarvesterBought
            | Reason::BotBought
            | Reason::ChipIn => {}
        }
        if let Some(total) = self.earned.get_mut(usize::from(team.0)) {
            *total = total.saturating_add(u64::from(credits));
        }
    }

    /// What a team earned so far; 0 for a team not in the match. Others read it through `MatchRules::earned`, with
    /// its class.
    #[must_use]
    pub(super) fn earned(&self, team: TeamId) -> u64 {
        self.earned.get(usize::from(team.0)).copied().unwrap_or(0)
    }
}

/// What 1g compares for one team, read through its accessors.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Standing {
    pub(super) buildings: u8,
    pub(super) tier: u8,
    pub(super) earned: u64,
}

impl Standing {
    /// Its buildings that count, standing.
    #[must_use]
    pub const fn buildings(&self) -> u8 {
        self.buildings
    }

    /// Its tech tier.
    #[must_use]
    pub const fn tier(&self) -> u8 {
        self.tier
    }

    /// The credits it earned, through the tick before the one 1g was asked in.
    #[must_use]
    pub const fn earned(&self) -> u64 {
        self.earned
    }

    fn of(&self, clash: Clash) -> u64 {
        match clash {
            Clash::Buildings => u64::from(self.buildings),
            Clash::Tier => u64::from(self.tier),
            Clash::Earned => self.earned,
        }
    }
}

/// A team that 1g does not compare: what fills the rest of a fixed list.
const NO_STANDING: (TeamId, Standing) = (
    TeamId(0),
    Standing {
        buildings: 0,
        tier: 0,
        earned: 0,
    },
);

/// The showdown's record (1h), read through its accessors: each team that 1g compared, by team id, with its three
/// values; who is ahead at each clash that ran; and the outcome. A copy: its values never move after the end, whatever
/// the economy does then.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Showdown {
    teams: [Option<Standing>; MAX_TEAMS],
    ahead: [Option<[bool; MAX_TEAMS]>; 3],
    outcome: Outcome,
}

impl Showdown {
    /// Whether 1g compared the team: a team knocked out before, or not in the match, is not listed.
    #[must_use]
    pub fn listed(&self, team: TeamId) -> bool {
        self.standing(team).is_some()
    }

    /// A listed team's three values, all three whichever clash decided.
    #[must_use]
    pub fn standing(&self, team: TeamId) -> Option<Standing> {
        self.teams.get(usize::from(team.0)).copied().flatten()
    }

    /// Who is ahead at `clash`, by team id: the teams at its best among those still level before it. None: the clash
    /// did not run, as one before it decided.
    #[must_use]
    pub const fn ahead(&self, clash: Clash) -> Option<[bool; MAX_TEAMS]> {
        self.ahead[clash.at()]
    }

    /// What 1g came to: a winner and the clash that decided, or a draw naming the teams still level after the third.
    #[must_use]
    pub const fn outcome(&self) -> Outcome {
        self.outcome
    }
}

/// 1g among `teams` (two or more, one entry a team): each clash in his order keeps the teams at its best among those
/// still level, and the first that leaves one team decides; all three equal among two or more, a draw between them
/// (2g). Its record is the showdown's: every team's three values, who is ahead at each clash that ran, the outcome.
pub(super) fn decide(teams: &[(TeamId, Standing)]) -> Showdown {
    debug_assert!(teams.len() >= 2, "1g compares two teams or more");
    let mut listed = [None; MAX_TEAMS];
    for (team, standing) in teams {
        if let Some(slot) = listed.get_mut(usize::from(team.0)) {
            *slot = Some(*standing);
        }
    }
    let mut level = listed.map(|standing| standing.is_some());
    let mut ahead = [None; 3];
    for clash in Clash::ALL {
        let best = level
            .into_iter()
            .zip(listed)
            .filter_map(|(still, standing)| standing.filter(|_| still))
            .map(|standing| standing.of(clash))
            .fold(0, u64::max);
        for (still, standing) in level.iter_mut().zip(listed) {
            *still = *still && standing.is_some_and(|standing| standing.of(clash) == best);
        }
        ahead[clash.at()] = Some(level);
        let mut left = level.into_iter().enumerate().filter(|(_, still)| *still);
        if let (Some((at, _)), None) = (left.next(), left.next()) {
            return Showdown {
                teams: listed,
                ahead,
                outcome: Outcome::Won {
                    team: team_id(at),
                    by: clash,
                },
            };
        }
    }
    Showdown {
        teams: listed,
        ahead,
        outcome: Outcome::Draw { level },
    }
}

/// A player as the match knows him.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct MatchPlayer {
    pub(super) player: PlayerId,
    /// His team at his first join (2j).
    pub(super) first: TeamId,
    pub(super) team: TeamId,
    /// His squad, from his first join; None: 2b's squad of one.
    pub(super) squad: Option<SquadId>,
    pub(super) human: bool,
    /// Present now: a leave clears it and a join sets it ("away": left).
    pub(super) present: bool,
    /// A join of his taken this tick, handed on to the economy at the step's end.
    pub(super) joined_now: bool,
    /// The tick of his first join, never rewritten: join order is this, then the lower id.
    pub(super) joined_at: u32,
    /// The tick of his last activity: a join (first, again or repeated), an `Activity`, or his own hand-over or
    /// ask-back taken.
    pub(super) active_at: u32,
}

/// A squad (his Advisor's default 2b of 2026-11-30, "not my decisions"): made by the first new player's join that names
/// it, and kept for the match.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct SquadRecord {
    pub(super) id: SquadId,
    pub(super) team: TeamId,
    /// Its number on its team, in the order the team's squads were made: 0 is the UI's Alpha, 1 Bravo.
    pub(super) name: u8,
    /// A present human member; None: the game leads, as no present human is in it.
    pub(super) leader: Option<PlayerId>,
    /// The tick its leader took the role, set at each change (the game's too): CLAIM-GATE and the same-step case
    /// read it.
    pub(super) led_since: u32,
    /// The squad's one claim (CLAIM-ONE): a member who lost the role, to AFK or by leaving, and may ask it back while
    /// it stands; never its leader, and present unless he left after he lost it or as he lost it.
    pub(super) claim: Option<Claim>,
    /// The side its leader's pick reserved in this tick (8b-1f), until this tick's placement point moves it there;
    /// after an end in that tick it stays as it stood, maybe a side that fell in that tick, and no rule reads it
    /// again, but it is state: a hash or a snapshot carries it as stored.
    pub(super) side: Option<TeamId>,
}

/// A claim to a squad's role (his CLAIM-LIFE (b), HEIR-CLAIM (b) and LEAVE-CLAIM (b) of 2026-12-07, with the defaults
/// CLAIM-GATE, the same-step case and reading B): its holder, who lost the role while he was active as its leader,
/// and its clock.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Claim {
    pub(super) holder: PlayerId,
    pub(super) clock: ClaimClock,
}

/// How long a claim stands, in ticks (as the split's `opened_at`), compared through `units_at` in u64.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum ClaimClock {
    /// Lost to AFK, its holder idle since: no clock runs ("for about 60 seconds after he's back").
    Idle,
    /// Its holder left in tick `left_at`, as he lost the role or after: it stands until the first step that starts at
    /// or after that tick's start plus `reconnect_window`, unless his rejoin comes before.
    Away { left_at: u32 },
    /// Its holder came back in tick `at`, his first activity after an AFK loss or his rejoin inside the window: it
    /// stands until the first step that starts at or after that tick's start plus `claim_life`.
    Back { at: u32 },
}

impl Claim {
    /// Whether it stands at the start of the step `tick`.
    fn stands(self, tick: u32, tuning: &CheckedMatchTuning) -> bool {
        let now = units_at(tick);
        match self.clock {
            ClaimClock::Idle => true,
            ClaimClock::Away { left_at } => {
                now < units_at(left_at) + u64::from(tuning.reconnect_window)
            }
            ClaimClock::Back { at } => now < units_at(at) + u64::from(tuning.claim_life),
        }
    }
}

/// Places a squad view holds: `MAX_SQUAD`, the most the tuning allows.
const SQUAD_PLACES: usize = MAX_SQUAD as usize;

/// A squad as its members see it, read through its accessors.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SquadView {
    team: TeamId,
    name: u8,
    leader: Option<PlayerId>,
    claim: Option<PlayerId>,
    members: [Option<PlayerId>; SQUAD_PLACES],
}

impl SquadView {
    /// Its team, which all its members are on.
    #[must_use]
    pub const fn team(&self) -> TeamId {
        self.team
    }

    /// Its number on its team, in the order the team's squads were made: 0 is the UI's Alpha, 1 Bravo, and on.
    #[must_use]
    pub const fn name(&self) -> u8 {
        self.name
    }

    /// Its leader; None: the game leads, as no present human is in it.
    #[must_use]
    pub const fn leader(&self) -> Option<PlayerId> {
        self.leader
    }

    /// The member who holds the squad's claim (he lost the role to AFK, or left while he led), if it stands at the
    /// next step's start: he may ask the role back then, once he is present.
    #[must_use]
    pub const fn claim(&self) -> Option<PlayerId> {
        self.claim
    }

    /// Its members, present or away, in join order.
    pub fn members(&self) -> impl Iterator<Item = PlayerId> + '_ {
        self.members.iter().filter_map(|member| *member)
    }
}

/// The split's pop-up (8b-1f), read through its accessors: the team that fell, each side's places and those taken, in
/// players, whether each side can take the squad it was read for (part 2b), and the time left.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct SplitView {
    out: TeamId,
    /// The two sides by team id, each with its places, the sharing fixed when the window opened, and those taken.
    sides: [(TeamId, u8, u8); 2],
    /// For each of `sides`, whether it can take the squad the view was read for with the sharing still reachable:
    /// false on both for a squad not still to place on the team that fell.
    fits: [bool; 2],
    /// The time left in `units_at`'s units, from the next step's start (the read's tick) to the window's end, never
    /// below 0: 0 when the next step is the window's last, where a pick still goes before the game's.
    left: u64,
}

impl SplitView {
    /// The team that fell.
    #[must_use]
    pub const fn out(&self) -> TeamId {
        self.out
    }

    /// The two sides in play, by team id.
    #[must_use]
    pub const fn sides(&self) -> [TeamId; 2] {
        [self.sides[0].0, self.sides[1].0]
    }

    /// A side's places, in players: its share of the team that fell, fixed when the window opened. None: not a side.
    #[must_use]
    pub fn places(&self, side: TeamId) -> Option<u8> {
        self.side(side).map(|(_, places, _)| places)
    }

    /// A side's places taken, in players: the squads the leaders' picks reserve as they apply, and what the game
    /// places. None: not a side.
    #[must_use]
    pub fn taken(&self, side: TeamId) -> Option<u8> {
        self.side(side).map(|(_, _, taken)| taken)
    }

    /// A side's places still open, in players: its places less those taken, a reading of 1c's "like 1/2" as open
    /// places over places (the view gives places, taken and open, so the display is the UI's). Open places alone do
    /// not tell a leader whether his squad fits there (`fits` does): of squads of 2, 2, 3 and 3, shared 5 and 5, the
    /// second squad of 2 meets 3 open on the side the first took, which leaves 1 the squads of 3 cannot fill. None:
    /// not a side.
    #[must_use]
    pub fn open(&self, side: TeamId) -> Option<u8> {
        self.side(side)
            .map(|(_, places, taken)| places.saturating_sub(taken))
    }

    /// Whether a side can take the squad the view was read for with the sharing still reachable (his LEADER-PICKS (a)
    /// of 2026-12-07, "only from the open slots, so a full side can't be picked"): a pick naming it is taken, unless
    /// another pick of the same tick takes the places first; false, it is refused `SideFull`. False on both sides for
    /// a squad not still to place on the team that fell. None: not a side.
    #[must_use]
    pub fn fits(&self, side: TeamId) -> Option<bool> {
        self.sides
            .iter()
            .zip(self.fits)
            .find(|((team, ..), _)| *team == side)
            .map(|(_, fits)| fits)
    }

    /// Whole seconds left, rounded up, from the next step's start: 15 read after the knock-out's step at 15 s, 0 when
    /// the next step is the window's last, where a pick still goes before the game's.
    #[must_use]
    pub fn seconds_left(&self) -> u64 {
        self.left.div_ceil(u64::from(UNITS_PER_SECOND))
    }

    fn side(&self, side: TeamId) -> Option<(TeamId, u8, u8)> {
        self.sides.iter().copied().find(|(team, ..)| *team == side)
    }
}

// A team's count of its buildings that count is a `u8`: every building of a match fits in it.
const _: () = assert!(MAX_BUILDINGS <= u8::MAX as usize);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct TeamRecord {
    /// Its buildings that count, standing.
    pub(super) standing: u8,
    pub(super) tier: u8,
    /// The tick its last building that counts fell in; from then on it is out.
    pub(super) fell_at: Option<u32>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct BuildingRecord {
    pub(super) team: TeamId,
    pub(super) counts: bool,
    pub(super) down: bool,
}

/// The split's window (8b-1e): open from the end of a knock-out's step until nothing of the team is left to place, by
/// its leaders' picks (8b-1f) or, when the window ends, by the game.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct SplitRecord {
    /// The team that fell.
    pub(super) out: TeamId,
    /// The knock-out's tick, never units: the timer ends the window in the first step that starts at or after its
    /// start plus `pick_window`; it ends sooner once nothing is left to place or no leader is left (his PICK-WAIT (b)).
    pub(super) opened_at: u32,
    /// The sharing: the players each side takes, by team id, fixed when the window opened; the out team's is 0.
    pub(super) places: [u8; MAX_TEAMS],
    /// The players each side has taken, by team id: a pick's squad as it applies, the game's as it places.
    pub(super) placed: [u8; MAX_TEAMS],
}

// A match's records, so any sum of a team's squads and players, fit below a u128's top bit and in a u8.
const _: () = assert!(MAX_PLAYER_RECORDS < 128);

/// The players some of `units` hold together, each unit whole (a squad's members, or a player with no squad): bit x
/// is set when some of them sum to x, so bit 0 always is (none of them).
pub(super) fn reach(units: impl IntoIterator<Item = u8>) -> u128 {
    units
        .into_iter()
        .fold(1, |reach, size| reach | reach << size)
}

/// Whether a reach holds `players`.
const fn makes(reach: u128, players: u8) -> bool {
    reach >> players & 1 == 1
}

const NO_PLAYER: MatchPlayer = MatchPlayer {
    player: PlayerId(0),
    first: TeamId(0),
    team: TeamId(0),
    squad: None,
    human: false,
    present: false,
    joined_now: false,
    joined_at: 0,
    active_at: 0,
};

const NO_SQUAD: SquadRecord = SquadRecord {
    id: SquadId(0),
    team: TeamId(0),
    name: 0,
    leader: None,
    led_since: 0,
    claim: None,
    side: None,
};

/// A match's rules: who is in it, its teams, squads and buildings, and its result once it has ended.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MatchRules {
    /// The records in use are the first `player_count`, in the order of their ids (as the economy's).
    pub(super) players: [MatchPlayer; MAX_PLAYER_RECORDS],
    pub(super) player_count: usize,
    /// The records in use are the first `squad_count`, in the order of their ids, found by a search: a record is made
    /// only with a new player's, so there are never more than players.
    pub(super) squads: [SquadRecord; MAX_PLAYER_RECORDS],
    pub(super) squad_count: usize,
    pub(super) teams: [TeamRecord; MAX_TEAMS],
    pub(super) team_count: usize,
    pub(super) buildings: [BuildingRecord; MAX_BUILDINGS],
    pub(super) building_count: usize,
    /// The split's window while one is open; a result inside it leaves it as it stood, and nobody moves after.
    pub(super) split: Option<SplitRecord>,
    /// The split's coin, from the setup: the rules' state, so once wired in the state hash and in any snapshot.
    pub(super) split_coin: SplitCoin,
    pub(super) result: Option<MatchResult>,
    /// Steps taken since the match started: equal to the economy's when both step each tick.
    pub(super) tick: u32,
}

impl MatchRules {
    /// The match at its start: every building standing, no player yet. The economy is made from `setup.economy`.
    pub fn new(setup: &MatchSetup<'_>) -> Result<Self, MatchSetupError> {
        let team_count = usize::from(setup.economy.teams);
        if !(2..=MAX_TEAMS).contains(&team_count) {
            return Err(MatchSetupError::Teams);
        }
        let buildings = setup.economy.buildings;
        if buildings.len() > MAX_BUILDINGS || setup.counts.len() != buildings.len() {
            return Err(MatchSetupError::Buildings);
        }
        let mut rules = Self {
            players: [NO_PLAYER; MAX_PLAYER_RECORDS],
            player_count: 0,
            squads: [NO_SQUAD; MAX_PLAYER_RECORDS],
            squad_count: 0,
            teams: [TeamRecord {
                standing: 0,
                tier: 0,
                fell_at: None,
            }; MAX_TEAMS],
            team_count,
            buildings: [BuildingRecord {
                team: TeamId(0),
                counts: false,
                down: false,
            }; MAX_BUILDINGS],
            building_count: buildings.len(),
            split: None,
            split_coin: setup.split_coin,
            result: None,
            tick: 0,
        };
        for (record, (building, counts)) in rules
            .buildings
            .iter_mut()
            .zip(buildings.iter().zip(setup.counts))
        {
            let team = usize::from(building.team.0);
            if team >= team_count {
                return Err(MatchSetupError::BuildingTeam);
            }
            *record = BuildingRecord {
                team: building.team,
                counts: *counts,
                down: false,
            };
            if *counts {
                rules.teams[team].standing += 1;
            }
        }
        if rules.teams[..team_count]
            .iter()
            .any(|team| team.standing == 0)
        {
            return Err(MatchSetupError::NothingCounts);
        }
        Ok(rules)
    }

    /// One tick passed: the inputs are sorted into one order and applied, then the end check reads the tick's falls,
    /// then the AFK check reads the squads' leaders while no result stands, then the placement point, while no result
    /// stands and a window is open, moves the squads picked in the tick and, at the window's end or once no leader is
    /// left on the team that fell (PICK-WAIT (b)), what is left, then the time limit is read, then a window opens if a
    /// team of three fell, no result stands then and the team holds a player record, then each join taken is handed to
    /// the economy naming the player's team now, after the moves. `earned` holds the economy's events through the tick
    /// before; `economy` takes this tick's inputs for the economy.
    pub fn step(
        &mut self,
        tuning: &CheckedMatchTuning,
        earned: &EarnedMeter,
        inputs: &mut [MatchInput],
        events: &mut impl MatchSink,
        economy: &mut impl EconomyFeed,
    ) {
        inputs.sort_unstable();
        for input in inputs.iter() {
            self.apply(tuning, *input, events, economy);
        }
        self.end_check(earned, events);
        self.afk(tuning, events);
        self.place(tuning, events, economy);
        self.time_out(tuning, earned, events);
        self.open_split();
        for record in &mut self.players[..self.player_count] {
            if record.joined_now {
                record.joined_now = false;
                economy.push(Input::Joined {
                    player: record.player,
                    team: record.team,
                });
            }
        }
        self.tick = self.tick.saturating_add(1);
    }

    /// The steps taken since the match started.
    #[must_use]
    pub const fn tick(&self) -> u32 {
        self.tick
    }

    // ---- views ----------------------------------------------------------------------------------------------------

    /// The result, once the match has ended: everyone's to see.
    #[must_use]
    pub fn result(&self) -> Option<Seen<MatchResult>> {
        self.result.map(|value| Seen {
            visibility: Visibility::Public,
            value,
        })
    }

    /// Whether a team is knocked out, everyone's to see: a client that joins or resyncs after a knock-out never gets
    /// its event, and reads it here. None: a team not in the match.
    #[must_use]
    pub fn knocked_out(&self, team: TeamId) -> Option<Seen<bool>> {
        let record = self.teams[..self.team_count].get(usize::from(team.0))?;
        Some(Seen {
            visibility: Visibility::Public,
            value: record.fell_at.is_some(),
        })
    }

    /// Each player's first team and his team now (his last once the match has ended), in the order of their ids:
    /// everyone's to see.
    pub fn players(&self) -> impl Iterator<Item = Seen<PlayerTeams>> + '_ {
        self.players[..self.player_count].iter().map(|record| Seen {
            visibility: Visibility::Public,
            value: PlayerTeams {
                player: record.player,
                first: record.first,
                team: record.team,
            },
        })
    }

    /// A team's tech tier: its team's to see until the match ends, then everyone's.
    #[must_use]
    pub fn tier(&self, team: TeamId) -> Option<Seen<u8>> {
        let record = self.teams[..self.team_count].get(usize::from(team.0))?;
        Some(Seen {
            visibility: self.team_until_the_end(team),
            value: record.tier,
        })
    }

    /// What a team earned, read from `meter`: its team's to see until the match ends, then everyone's. A live reading,
    /// a tick ahead of what the rules read: after an end by 1g, the values 1g compared are the showdown's, in the
    /// result, which never move; an end by the last team standing has none.
    #[must_use]
    pub fn earned(&self, meter: &EarnedMeter, team: TeamId) -> Option<Seen<u64>> {
        self.teams[..self.team_count].get(usize::from(team.0))?;
        Some(Seen {
            visibility: self.team_until_the_end(team),
            value: meter.earned(team),
        })
    }

    const fn team_until_the_end(&self, team: TeamId) -> Visibility {
        if self.result.is_some() {
            Visibility::Public
        } else {
            Visibility::Team(team)
        }
    }

    /// A squad: its team, its number, its leader, who may ask the role back (a claim that stands at the next step's
    /// start, read with `tuning`'s `claim_life` and `reconnect_window`), and its members in join order, present or
    /// away. Its members' to see, as they stand when it is read (a default: 2l's "squad" tag). None: no such squad.
    #[must_use]
    pub fn squad(&self, tuning: &CheckedMatchTuning, id: SquadId) -> Option<Seen<SquadView>> {
        let record = self.squads[self.squad_index(id).ok()?];
        let mut order = [(0, PlayerId(0)); SQUAD_PLACES];
        let mut count = 0;
        for member in self.players[..self.player_count]
            .iter()
            .filter(|member| member.squad == Some(id))
        {
            if let Some(place) = order.get_mut(count) {
                *place = (member.joined_at, member.player);
                count += 1;
            }
        }
        order[..count].sort_unstable();
        let mut members = [None; SQUAD_PLACES];
        for (place, (_, member)) in members.iter_mut().zip(&order[..count]) {
            *place = Some(*member);
        }
        Some(Seen {
            visibility: Visibility::Squad(id),
            value: SquadView {
                team: record.team,
                name: record.name,
                leader: record.leader,
                claim: record
                    .claim
                    .filter(|claim| claim.stands(self.tick, tuning))
                    .map(|claim| claim.holder),
                members,
            },
        })
    }

    /// A player's squad (None: 2b's squad of one), his own to read (a default; 8b-1d's engine review, EA-1: no other
    /// read gives it), so his client finds his squad's view, and whether he leads it. None: no such player.
    #[must_use]
    pub fn squad_of(&self, player: PlayerId) -> Option<Seen<Option<SquadId>>> {
        let at = self.record_index(player)?;
        Some(Seen {
            visibility: Visibility::Owner(player),
            value: self.players[at].squad,
        })
    }

    /// The split's pop-up (his 1c: "a quick pop-up ("Defeated: join X or Y") that shows the open places per side, like
    /// 1/2") while a window is open, read for `squad` (part 2b's per-squad view; the squad's id as the parameter, a
    /// default): the team that fell, each side's places and those taken, whether each side can take `squad` with the
    /// sharing still reachable (both false for a squad not still to place on the team that fell, a default; the
    /// alternative, None), and the time left until the game places what is left, read with `tuning`'s
    /// `pick_window`. The present human leaders' of the team's squads still on it to see, as they stand when it is
    /// read (`SquadLeaders`, a default: 2l's "squad leaders" tag), each for his own squad, so the wiring reads it once
    /// per leader, never once for all (EA-1): a leader who took over inside the window reads it, and a client that
    /// joins or resyncs then reads it here, as no event carries it. None: no window open, or a result stands.
    #[must_use]
    pub fn split_view(
        &self,
        tuning: &CheckedMatchTuning,
        squad: SquadId,
    ) -> Option<Seen<SplitView>> {
        if self.result.is_some() {
            return None;
        }
        let split = self.split?;
        let mut sides = (0..self.team_count).filter(|at| *at != usize::from(split.out.0));
        let (Some(first), Some(second)) = (sides.next(), sides.next()) else {
            return None;
        };
        let to_place = self
            .squad_index(squad)
            .ok()
            .filter(|at| self.squads[*at].team == split.out && self.squads[*at].side.is_none());
        let fits = |side: usize| {
            to_place.is_some_and(|_| {
                let placed = Placed::Squad(squad);
                self.keeps(&split, placed, self.players_in(placed), side)
            })
        };
        let ends = units_at(split.opened_at) + u64::from(tuning.pick_window);
        Some(Seen {
            visibility: Visibility::SquadLeaders(split.out),
            value: SplitView {
                out: split.out,
                sides: [first, second].map(|at| (team_id(at), split.places[at], split.placed[at])),
                fits: [fits(first), fits(second)],
                left: ends.saturating_sub(units_at(self.tick)),
            },
        })
    }

    // ---- inputs ---------------------------------------------------------------------------------------------------

    fn apply(
        &mut self,
        tuning: &CheckedMatchTuning,
        input: MatchInput,
        events: &mut impl MatchSink,
        economy: &mut impl EconomyFeed,
    ) {
        if self.result.is_some() {
            self.emit(events, ignored(input, MatchRefusal::MatchOver));
            return;
        }
        match input {
            MatchInput::Left { player } => match self.record_index(player) {
                Some(at) => {
                    self.players[at].present = false;
                    economy.push(Input::Left { player });
                    self.leave_squad(tuning, at, events);
                }
                None => self.emit(events, ignored(input, MatchRefusal::NotInMatch)),
            },
            MatchInput::HandOver { from, to } => {
                if let Some(at) = self.sender(from, input, events) {
                    self.hand_over(tuning, at, to, input, events);
                }
            }
            MatchInput::AskBack { player } => {
                if let Some(at) = self.sender(player, input, events) {
                    self.ask_back(tuning, at, input, events);
                }
            }
            MatchInput::Activity { player } => {
                if let Some(at) = self.sender(player, input, events) {
                    self.players[at].active_at = self.tick;
                    self.back(tuning, at);
                }
            }
            MatchInput::BuildingDestroyed { building } => {
                self.fall(building, input, events, economy);
            }
            MatchInput::TechTier { team, tier } => {
                let at = usize::from(team.0);
                if at < self.team_count {
                    self.teams[at].tier = tier;
                } else {
                    self.emit(events, ignored(input, MatchRefusal::UnknownTeam));
                }
            }
            MatchInput::SidePick { player, team } => {
                if let Some(at) = self.sender(player, input, events) {
                    self.side_pick(at, team, input, events);
                }
            }
            MatchInput::Joined {
                player,
                team,
                squad,
                human,
            } => self.join(tuning, player, team, squad, human, input, events),
        }
    }

    /// The record of a hand-over's, an ask-back's, a side's pick's or an activity's sender, if he is in the match and
    /// present; else the input is ignored.
    fn sender(
        &self,
        player: PlayerId,
        input: MatchInput,
        events: &mut impl MatchSink,
    ) -> Option<usize> {
        let Some(at) = self.record_index(player) else {
            self.emit(events, ignored(input, MatchRefusal::NotInMatch));
            return None;
        };
        if !self.players[at].present {
            self.emit(events, ignored(input, MatchRefusal::Away));
            return None;
        }
        Some(at)
    }

    /// A player left (his record at `at`): if he led his squad, the role passes at once to the next human, active
    /// first, or to the game, and he holds the squad's claim, away, if he was active while he led (LEAVE-CLAIM,
    /// HEIR-CLAIM, CLAIM-GATE), unless an earlier leave of this step handed him the role (the same-step case: he led
    /// for no step); if he held the claim, he keeps it, an idle clock turning into a leaver's and a running one
    /// running on (CLAIM-LEAVE).
    fn leave_squad(&mut self, tuning: &CheckedMatchTuning, at: usize, events: &mut impl MatchSink) {
        let MatchPlayer { player, squad, .. } = self.players[at];
        let Some(place) = squad.and_then(|squad| self.squad_index(squad).ok()) else {
            return;
        };
        let away = ClaimClock::Away { left_at: self.tick };
        if let Some(claim) = self.squads[place]
            .claim
            .as_mut()
            .filter(|claim| claim.holder == player && claim.clock == ClaimClock::Idle)
        {
            claim.clock = away;
        }
        if self.squads[place].leader == Some(player) {
            let earned =
                self.squads[place].led_since != self.tick && self.earns_claim(place, at, tuning);
            let next = self.next_human(tuning, place, player, false);
            self.set_leader(place, next, LeaderWhy::Left, events);
            if earned {
                self.squads[place].claim = Some(Claim {
                    holder: player,
                    clock: away,
                });
            }
        }
    }

    /// A leader hands the role to `to`: a present human of his squad, not himself, and active. Taken, it counts as the
    /// leader's activity, and a claim stands unless `to` holds it.
    fn hand_over(
        &mut self,
        tuning: &CheckedMatchTuning,
        at: usize,
        to: PlayerId,
        input: MatchInput,
        events: &mut impl MatchSink,
    ) {
        let MatchPlayer {
            player: from,
            team,
            squad,
            ..
        } = self.players[at];
        let Some(place) = squad
            .and_then(|squad| self.squad_index(squad).ok())
            .filter(|place| self.squads[*place].leader == Some(from))
        else {
            self.emit(events, refused(from, team, input, MatchRefusal::NotLeader));
            return;
        };
        let member = self
            .record_index(to)
            .map(|index| self.players[index])
            .filter(|member| member.squad == squad && member.present && member.human && to != from);
        let why = match member {
            None => MatchRefusal::NotAMember,
            Some(member) if !self.active(&member, tuning) => MatchRefusal::Idle,
            Some(_) => {
                self.players[at].active_at = self.tick;
                self.set_leader(place, Some(to), LeaderWhy::HandedOver, events);
                return;
            }
        };
        self.emit(events, refused(from, team, input, why));
    }

    /// The member who holds his squad's claim asks the role back: if the claim stands at this step's start, it is his
    /// at once, and the ask counts as his activity.
    fn ask_back(
        &mut self,
        tuning: &CheckedMatchTuning,
        at: usize,
        input: MatchInput,
        events: &mut impl MatchSink,
    ) {
        let MatchPlayer {
            player,
            team,
            squad,
            ..
        } = self.players[at];
        let Some(place) = squad
            .and_then(|squad| self.squad_index(squad).ok())
            .filter(|place| {
                self.squads[*place]
                    .claim
                    .is_some_and(|claim| claim.holder == player && claim.stands(self.tick, tuning))
            })
        else {
            self.emit(events, refused(player, team, input, MatchRefusal::NoClaim));
            return;
        };
        self.players[at].active_at = self.tick;
        self.set_leader(place, Some(player), LeaderWhy::AskedBack, events);
    }

    /// A side's pick (8b-1f: his 1c, and 2c's "Leaders pick first come, first served until a side is full") from a
    /// present sender, judged in this order: a team the match does not have, ignored; no window open, NoWindow; then
    /// the partition: NotLeader, Placed, else taken (TeamIsOut if it names a team that is out; SideFull if the side
    /// cannot take the squad with the sharing still reachable, his LEADER-PICKS (a) with "only from the open slots").
    /// Judged from the leader of a squad still on the team that fell whose side is not reserved; Placed for the leader
    /// of a squad still on it with its side reserved in this tick, or moved off it while his first team is the team
    /// that fell; NotLeader for every other sender. Taken, it reserves the squad's players on the side and counts as
    /// his activity; the placement point moves the squad. A refusal is not his activity.
    fn side_pick(
        &mut self,
        at: usize,
        team: TeamId,
        input: MatchInput,
        events: &mut impl MatchSink,
    ) {
        let MatchPlayer {
            player,
            first,
            team: own,
            squad,
            ..
        } = self.players[at];
        let named = usize::from(team.0);
        if named >= self.team_count {
            self.emit(events, ignored(input, MatchRefusal::UnknownTeam));
            return;
        }
        let Some(mut split) = self.split else {
            self.emit(events, refused(player, own, input, MatchRefusal::NoWindow));
            return;
        };
        let Some(place) = squad
            .and_then(|squad| self.squad_index(squad).ok())
            .filter(|place| self.squads[*place].leader == Some(player))
        else {
            self.emit(events, refused(player, own, input, MatchRefusal::NotLeader));
            return;
        };
        let why = if self.squads[place].team != split.out {
            if first == split.out {
                MatchRefusal::Placed
            } else {
                MatchRefusal::NotLeader
            }
        } else if self.squads[place].side.is_some() {
            MatchRefusal::Placed
        } else if self.teams[named].fell_at.is_some() {
            MatchRefusal::TeamIsOut
        } else {
            let squad = Placed::Squad(self.squads[place].id);
            let size = self.players_in(squad);
            // The team that fell never grows and the sharing was reachable before this pick, so one side of the split
            // can take the squad with it still reachable (the team that fell has no places), a side that fell
            // earlier in this tick included: the end check then ends the match before the placement point.
            debug_assert!(
                (0..self.team_count).any(|side| self.keeps(&split, squad, size, side)),
                "a squad still to place keeps the sharing on one side"
            );
            if self.keeps(&split, squad, size, named) {
                split.placed[named] = split.placed[named].saturating_add(size);
                self.split = Some(split);
                self.squads[place].side = Some(team);
                self.players[at].active_at = self.tick;
                return;
            }
            MatchRefusal::SideFull
        };
        self.emit(events, refused(player, own, input, why));
    }

    /// A building fell: down from now on; a team whose last building that counts fell is knocked out, in the economy
    /// too, in this tick.
    fn fall(
        &mut self,
        building: BuildingId,
        input: MatchInput,
        events: &mut impl MatchSink,
        economy: &mut impl EconomyFeed,
    ) {
        let at = usize::from(building.0);
        if at >= self.building_count {
            self.emit(events, ignored(input, MatchRefusal::UnknownBuilding));
            return;
        }
        let record = &mut self.buildings[at];
        if record.down {
            self.emit(events, ignored(input, MatchRefusal::AlreadyDown));
            return;
        }
        record.down = true;
        if !record.counts {
            return;
        }
        let team = record.team;
        let state = &mut self.teams[usize::from(team.0)];
        state.standing -= 1;
        if state.standing > 0 {
            return;
        }
        state.fell_at = Some(self.tick);
        self.emit(events, MatchEvent::KnockedOut { team });
        economy.push(Input::TeamOut { team });
    }

    /// A join, judged as the economy judges it, in the economy's order: an unknown team; a known player on his own
    /// team (present again; his join's squad and human flag are not read) or naming another; a new player to a team
    /// that is out; a full table; then the squad's two checks, which the economy does not know: a squad of another
    /// team, a full squad; else a new record, and the squad's record if it is new. A join taken starts the player's
    /// clock, a known player's being his return for a claim he holds (`back`), and a human who joins or comes back to
    /// a squad the game leads leads it.
    #[expect(
        clippy::too_many_arguments,
        reason = "a join's four fields, and the step's own three"
    )]
    fn join(
        &mut self,
        tuning: &CheckedMatchTuning,
        player: PlayerId,
        team: TeamId,
        squad: Option<SquadId>,
        human: bool,
        input: MatchInput,
        events: &mut impl MatchSink,
    ) {
        let index = usize::from(team.0);
        if index >= self.team_count {
            self.emit(events, ignored(input, MatchRefusal::UnknownTeam));
            return;
        }
        let at = match self.players[..self.player_count]
            .binary_search_by_key(&player, |record| record.player)
        {
            Ok(at) => {
                if self.players[at].team != team {
                    self.emit(
                        events,
                        refused(player, team, input, MatchRefusal::OtherTeam),
                    );
                    return;
                }
                let record = &mut self.players[at];
                record.present = true;
                record.joined_now = true;
                record.active_at = self.tick;
                self.back(tuning, at);
                at
            }
            Err(_) if self.teams[index].fell_at.is_some() => {
                self.emit(
                    events,
                    refused(player, team, input, MatchRefusal::TeamIsOut),
                );
                return;
            }
            Err(at) => {
                if self.player_count == MAX_PLAYER_RECORDS {
                    self.emit(
                        events,
                        refused(player, team, input, MatchRefusal::TableFull),
                    );
                    return;
                }
                let place = squad.map(|squad| self.squad_index(squad));
                if let Some(Ok(place)) = place {
                    let why = if self.squads[place].team != team {
                        Some(ignored(input, MatchRefusal::SquadOtherTeam))
                    } else if self.members(self.squads[place].id) >= usize::from(tuning.squad_size)
                    {
                        Some(refused(player, team, input, MatchRefusal::SquadFull))
                    } else {
                        None
                    };
                    if let Some(event) = why {
                        self.emit(events, event);
                        return;
                    }
                }
                self.players.copy_within(at..self.player_count, at + 1);
                self.players[at] = MatchPlayer {
                    player,
                    first: team,
                    team,
                    squad,
                    human,
                    present: true,
                    joined_now: true,
                    joined_at: self.tick,
                    active_at: self.tick,
                };
                self.player_count += 1;
                if let (Some(id), Some(Err(place))) = (squad, place) {
                    // Counted before the shift, which holds one record twice until the new one lands (RR-1).
                    let name = self.next_name(team);
                    self.squads.copy_within(place..self.squad_count, place + 1);
                    self.squads[place] = SquadRecord {
                        id,
                        team,
                        name,
                        leader: None,
                        led_since: self.tick,
                        claim: None,
                        side: None,
                    };
                    self.squad_count += 1;
                }
                at
            }
        };
        let MatchPlayer { human, squad, .. } = self.players[at];
        if let Some(place) = squad
            .filter(|_| human)
            .and_then(|squad| self.squad_index(squad).ok())
            .filter(|place| self.squads[*place].leader.is_none())
        {
            self.set_leader(place, Some(player), LeaderWhy::Joined, events);
        }
    }

    /// The AFK check (his AFK-LEADER of 2026-12-01, relayed; its timing and the keeper are defaults), each step after
    /// the end check and before the time-out, while no result stands: a claim that lapsed by this step's start is
    /// cleared; a leader idle for `afk_after` loses the role to his squad's next active human, and holds the squad's
    /// claim, with no clock while he stays idle, if he was active while he led (HEIR-CLAIM, CLAIM-GATE; a newer
    /// earned claim replacing an older one, CLAIM-ONE); with no other active human he keeps it, and the check runs
    /// again next step.
    fn afk(&mut self, tuning: &CheckedMatchTuning, events: &mut impl MatchSink) {
        if self.result.is_some() {
            return;
        }
        for place in 0..self.squad_count {
            if self.squads[place]
                .claim
                .is_some_and(|claim| !claim.stands(self.tick, tuning))
            {
                self.squads[place].claim = None;
            }
            let Some(leader) = self.squads[place].leader else {
                continue;
            };
            let Some(at) = self.record_index(leader) else {
                continue;
            };
            if self.active(&self.players[at], tuning) {
                continue;
            }
            if let Some(next) = self.next_human(tuning, place, leader, true) {
                let earned = self.earns_claim(place, at, tuning);
                self.set_leader(place, Some(next), LeaderWhy::Afk, events);
                if earned {
                    self.squads[place].claim = Some(Claim {
                        holder: leader,
                        clock: ClaimClock::Idle,
                    });
                }
            }
        }
    }

    /// The tick's falls decide: none left, 1g among the teams that fell in it; one left, it wins; two left (one team of
    /// three fell), the match goes on, and the split's window opens at the step's end (`open_split`) if no result
    /// stands then and the team holds a player record. A fall inside a window ends the match here, before the
    /// placement point, so nobody moves to a team that fell.
    fn end_check(&mut self, earned: &EarnedMeter, events: &mut impl MatchSink) {
        if self.result.is_some() {
            return;
        }
        let tick = self.tick;
        let mut fallen = [NO_STANDING; MAX_TEAMS];
        let mut fallen_count = 0;
        let mut standing = None;
        let mut standing_count = 0;
        for (at, record) in self.teams[..self.team_count].iter().enumerate() {
            match record.fell_at {
                None => {
                    standing = Some(team_id(at));
                    standing_count += 1;
                }
                Some(fell) if fell == tick => {
                    fallen[fallen_count] = self.standing(at, earned);
                    fallen_count += 1;
                }
                Some(_) => {}
            }
        }
        if fallen_count == 0 {
            return;
        }
        let ending = match (standing_count, standing) {
            (0, _) => Ending::NoneLeft(decide(&fallen[..fallen_count])),
            (1, Some(winner)) => Ending::LastStanding { winner },
            _ => return,
        };
        self.end(ending, events);
    }

    /// The time limit (1f): in the first step that starts at or after it, a match not ended yet ends, and 1g decides
    /// among the teams standing, with the showdown (1g, 1h).
    fn time_out(
        &mut self,
        tuning: &CheckedMatchTuning,
        earned: &EarnedMeter,
        events: &mut impl MatchSink,
    ) {
        let Some(limit) = tuning.time_limit else {
            return;
        };
        if self.result.is_some() || units_at(self.tick) < u64::from(limit) {
            return;
        }
        let mut standing = [NO_STANDING; MAX_TEAMS];
        let mut count = 0;
        for (at, record) in self.teams[..self.team_count].iter().enumerate() {
            if record.fell_at.is_none() {
                standing[count] = self.standing(at, earned);
                count += 1;
            }
        }
        self.end(Ending::TimeOut(decide(&standing[..count])), events);
    }

    /// A window opens (8b-1e), after the time-out, while no result stands: a team fell in this tick and the match goes
    /// on, so one team of three fell and two stand; a team with no player record opens none. Its sharing is fixed now,
    /// in players (his SPLIT-ORDER (b)): its squads, each as many players as its members (present or away), and its
    /// players with no squad, one each, make the shares; of those, the one closest to half each (a default). When that
    /// leaves one side more, it is the side with fewer players (its records, present or away), then fewer buildings
    /// that count standing, then the coin's (his SPLIT-TIE (b)). No timer: the placement point reads the window's end.
    fn open_split(&mut self) {
        if self.result.is_some() || self.split.is_some() {
            return;
        }
        let tick = self.tick;
        let Some(out) = (0..self.team_count)
            .find(|at| self.teams[*at].fell_at == Some(tick))
            .map(team_id)
        else {
            return;
        };
        let mut sides = (0..self.team_count).filter(|at| self.teams[*at].fell_at.is_none());
        let (Some(first), Some(second), None) = (sides.next(), sides.next(), sides.next()) else {
            return;
        };
        let (reach, total) = self.rest(out, None);
        if total == 0 {
            return;
        }
        // The smaller share: the most players at or below half that whole squads and players with no squad make
        // (none of them make 0); the other side takes the rest, so the two shares are the closest the team allows.
        let low = (0..=total / 2)
            .rev()
            .find(|share| makes(reach, *share))
            .unwrap_or(0);
        let key = |at: usize| (self.headcount(team_id(at)), self.teams[at].standing);
        let bigger = match key(first).cmp(&key(second)) {
            Ordering::Less => first,
            Ordering::Greater => second,
            Ordering::Equal if self.split_coin.0 => second,
            Ordering::Equal => first,
        };
        let mut places = [0; MAX_TEAMS];
        places[first] = low;
        places[second] = low;
        places[bigger] = total - low;
        self.split = Some(SplitRecord {
            out,
            opened_at: tick,
            places,
            placed: [0; MAX_TEAMS],
        });
    }

    /// The placement point (8b-1e, 8b-1f), after the AFK check and before the time-out, while no result stands and a
    /// window is open: the squads whose leaders picked in this tick move to their reserved sides, in squad id order (a
    /// default: so a side's numbers go by squad id); then the game places what is left of the team that fell, all in
    /// this tick (1c: "No pick in time: the game fills the side that has a free place"), in the first step that starts
    /// at or after its knock-out's step's start plus `pick_window`, or in the first step in which no squad still on it
    /// has a leader (his PICK-WAIT (b), "No leader left, place the rest at once: yes.", part 2b): a team that fell
    /// with none in the next step (the window opens at its step's end, a default; the alternative, in the knock-out's
    /// own step), else in the step of the last leader's pick or leave. The window closes when nothing of the team is
    /// left to place. In `units_at`'s u64, as the time-out and the AFK check.
    fn place(
        &mut self,
        tuning: &CheckedMatchTuning,
        events: &mut impl MatchSink,
        economy: &mut impl EconomyFeed,
    ) {
        if self.result.is_some() {
            return;
        }
        let Some(mut split) = self.split else {
            return;
        };
        for place in 0..self.squad_count {
            let SquadRecord { id, side, .. } = self.squads[place];
            if let Some(to) = side {
                self.squads[place].side = None;
                self.move_to(Placed::Squad(id), split.out, to, events, economy);
            }
        }
        let time_up =
            units_at(self.tick) >= units_at(split.opened_at) + u64::from(tuning.pick_window);
        if time_up || !self.leader_left(split.out) {
            // Each placing moves a record or more off the team that fell, so the table's records bound it (8b-1e's
            // rust review, RR-5).
            for _ in 0..MAX_PLAYER_RECORDS {
                let Some(placed) = self.next_to_place(split.out) else {
                    break;
                };
                let size = self.players_in(placed);
                let Some(to) = self.side_for(&split, placed, size) else {
                    break;
                };
                self.move_to(placed, split.out, to, events, economy);
                let taken = &mut split.placed[usize::from(to.0)];
                *taken = taken.saturating_add(size);
            }
            debug_assert_eq!(self.next_to_place(split.out), None, "the game places all");
        }
        self.split = self.next_to_place(split.out).map(|_| split);
    }

    /// Whether a squad still on `out` has a leader, who may still pick its side (his PICK-WAIT (b)). A leader is a
    /// present human (a leave passes the role on), idle or not (his PICK-IDLE (a)); a standing claim to the role keeps
    /// nothing open (a default; the alternative, it does until the claim lapses or the timer), nor do players with no
    /// squad (a default: the game places them), nor a squad the game leads.
    fn leader_left(&self, out: TeamId) -> bool {
        self.squads[..self.squad_count]
            .iter()
            .any(|record| record.team == out && record.leader.is_some())
    }

    /// The players `placed` moves: a squad's members, present or away, or the one player with no squad.
    fn players_in(&self, placed: Placed) -> u8 {
        match placed {
            Placed::Squad(id) => u8::try_from(self.members(id)).unwrap_or(u8::MAX),
            Placed::Alone(_) => 1,
        }
    }

    /// What is still to place of `out`, `but` aside: its squads with no side reserved, each as many players as its
    /// members (present or away), and its players with no squad, one each. Their reach (`reach`) and their players.
    fn rest(&self, out: TeamId, but: Option<Placed>) -> (u128, u8) {
        let mut members = [0_u8; MAX_PLAYER_RECORDS];
        let mut alone = 0_u8;
        for record in self.players[..self.player_count]
            .iter()
            .filter(|record| record.team == out)
        {
            match record.squad {
                Some(squad) => {
                    if let Ok(at) = self.squad_index(squad) {
                        members[at] = members[at].saturating_add(1);
                    }
                }
                None if but == Some(Placed::Alone(record.player)) => {}
                None => alone = alone.saturating_add(1),
            }
        }
        let squads = self.squads[..self.squad_count]
            .iter()
            .zip(members)
            .filter(|(record, _)| {
                record.team == out && record.side.is_none() && but != Some(Placed::Squad(record.id))
            })
            .map(|(_, size)| size);
        let units = squads.chain(core::iter::repeat_n(1, usize::from(alone)));
        (reach(units.clone()), units.fold(0, u8::saturating_add))
    }

    /// Whether `placed`, of `size` players, can go to `side` with the sharing still reachable: the side's open players
    /// less `size` are a share the rest still to place can make. The other side then takes what is left: the rest
    /// holds as many players as both sides have open.
    fn keeps(&self, split: &SplitRecord, placed: Placed, size: u8, side: usize) -> bool {
        let open = split.places[side].saturating_sub(split.placed[side]);
        open.checked_sub(size)
            .is_some_and(|left| makes(self.rest(split.out, Some(placed)).0, left))
    }

    /// The next the game places from `out`: of its squads and its players with no squad, the most members first
    /// (present or away), then a squad before a player with no squad, then the lower id (`Placed`'s order; defaults).
    /// None: nothing is left on it.
    fn next_to_place(&self, out: TeamId) -> Option<Placed> {
        let squads = self.squads[..self.squad_count]
            .iter()
            .filter(|record| record.team == out)
            .map(|record| (self.members(record.id), Placed::Squad(record.id)));
        let alone = self.players[..self.player_count]
            .iter()
            .filter(|record| record.team == out && record.squad.is_none())
            .map(|record| (1, Placed::Alone(record.player)));
        squads
            .chain(alone)
            .min_by_key(|(members, placed)| (Reverse(*members), *placed))
            .map(|(_, placed)| placed)
    }

    /// The side the game places `placed`, of `size` players, on: of the teams in play, one where the sharing stays
    /// reachable with it there (SPLIT-PICK-GAP's "The equal split comes first"); of two, the one with more players
    /// open, then fewer players at this moment (its records, present or away), then the lower id (defaults). The
    /// sharing was reachable, so a side keeps it; should neither, which a debug_assert rules out, the same order over
    /// both, so the window still closes.
    fn side_for(&self, split: &SplitRecord, placed: Placed, size: u8) -> Option<TeamId> {
        let side = (0..self.team_count)
            .filter(|at| self.teams[*at].fell_at.is_none())
            .min_by_key(|at| {
                let open = split.places[*at].saturating_sub(split.placed[*at]);
                (
                    !self.keeps(split, placed, size, *at),
                    Reverse(open),
                    self.headcount(team_id(*at)),
                    *at,
                )
            });
        debug_assert!(
            side.is_none_or(|at| self.keeps(split, placed, size, at)),
            "the game's placing keeps the sharing reachable"
        );
        side.map(team_id)
    }

    /// Moves a squad, every member with it (present or away: his AWAY-SPLIT), or a player with no squad, from `from` to
    /// `to`: each record takes `to`, handed to the economy as `PlayerMoved` in id order; a squad's record takes `to`
    /// and the next free number there, counted before the change (as 8b-1d's RR-1 counts it), and keeps its id, leader
    /// and claim, with its clock.
    fn move_to(
        &mut self,
        placed: Placed,
        from: TeamId,
        to: TeamId,
        events: &mut impl MatchSink,
        economy: &mut impl EconomyFeed,
    ) {
        if let Placed::Squad(id) = placed {
            let name = self.next_name(to);
            if let Ok(place) = self.squad_index(id) {
                let record = &mut self.squads[place];
                record.team = to;
                record.name = name;
            }
        }
        for record in &mut self.players[..self.player_count] {
            let moves = match placed {
                Placed::Squad(id) => record.squad == Some(id),
                Placed::Alone(player) => record.player == player,
            };
            if moves {
                record.team = to;
                economy.push(Input::PlayerMoved {
                    player: record.player,
                    team: to,
                });
            }
        }
        self.emit(events, MatchEvent::SquadPlaced { placed, from, to });
    }

    /// What 1g compares for the team at `at`: its buildings that count standing, its tier now, and its credits earned
    /// through the tick before.
    fn standing(&self, at: usize, earned: &EarnedMeter) -> (TeamId, Standing) {
        let (team, record) = (team_id(at), self.teams[at]);
        (
            team,
            Standing {
                buildings: record.standing,
                tier: record.tier,
                earned: earned.earned(team),
            },
        )
    }

    /// The match ends in this tick, everyone told how.
    fn end(&mut self, ending: Ending, events: &mut impl MatchSink) {
        self.result = Some(MatchResult {
            tick: self.tick,
            ending,
        });
        self.emit(events, MatchEvent::Ended { ending });
    }

    fn record_index(&self, player: PlayerId) -> Option<usize> {
        self.players[..self.player_count]
            .binary_search_by_key(&player, |record| record.player)
            .ok()
    }

    /// Where a squad's record stands (Ok), or where it would go (Err): a search, as an id runs to 255.
    fn squad_index(&self, squad: SquadId) -> Result<usize, usize> {
        self.squads[..self.squad_count].binary_search_by_key(&squad, |record| record.id)
    }

    /// A team's players: its records, present or away.
    fn headcount(&self, team: TeamId) -> usize {
        self.players[..self.player_count]
            .iter()
            .filter(|record| record.team == team)
            .count()
    }

    /// A squad's members, present or away: a leaver keeps his place.
    fn members(&self, squad: SquadId) -> usize {
        self.players[..self.player_count]
            .iter()
            .filter(|record| record.squad == Some(squad))
            .count()
    }

    /// The number a team's next squad takes: its squads so far.
    fn next_name(&self, team: TeamId) -> u8 {
        let made = self.squads[..self.squad_count]
            .iter()
            .filter(|record| record.team == team)
            .count();
        u8::try_from(made).unwrap_or(u8::MAX)
    }

    /// Active: his last activity less than `afk_after` before this step's start. Called from the inputs it reads
    /// `active_at` before the tick's `Activity`, which applies last; from the AFK check, after it. In u64, the times
    /// held as ticks (8b-1c's RR-2).
    fn active(&self, record: &MatchPlayer, tuning: &CheckedMatchTuning) -> bool {
        units_at(self.tick) < units_at(record.active_at) + u64::from(tuning.afk_after)
    }

    /// HEIR-CLAIM (b) ("Only a leader who was active earns that right"), and CLAIM-GATE: whether the leader at `at`,
    /// losing the role of the squad at `place`, was active while he led: in the step he took it, or by an activity of
    /// his since. In u64, the times held as ticks.
    fn earns_claim(&self, place: usize, at: usize, tuning: &CheckedMatchTuning) -> bool {
        units_at(self.squads[place].led_since)
            < units_at(self.players[at].active_at) + u64::from(tuning.afk_after)
    }

    /// The player at `at` is back, by an `Activity` or a join again. If he holds his squad's claim: with no clock yet
    /// (idle since an AFK loss) it starts its `claim_life` now; a leaver's starts it too if his window has not ended,
    /// and lapses if it has; a running `claim_life` runs on (CLAIM-LEAVE: a leave and a rejoin never restart it).
    fn back(&mut self, tuning: &CheckedMatchTuning, at: usize) {
        let MatchPlayer { player, squad, .. } = self.players[at];
        let Some(place) = squad.and_then(|squad| self.squad_index(squad).ok()) else {
            return;
        };
        let Some(claim) = self.squads[place]
            .claim
            .filter(|claim| claim.holder == player)
        else {
            return;
        };
        let back = Claim {
            holder: player,
            clock: ClaimClock::Back { at: self.tick },
        };
        self.squads[place].claim = match claim.clock {
            ClaimClock::Idle => Some(back),
            ClaimClock::Away { .. } => claim.stands(self.tick, tuning).then_some(back),
            ClaimClock::Back { .. } => Some(claim),
        };
    }

    /// The next human for the role in the squad at `place`: among its present humans but `losing`, in join order (the
    /// tick of the first join, then the lower id), the first active; if `active_only` is false and none is active,
    /// the first.
    fn next_human(
        &self,
        tuning: &CheckedMatchTuning,
        place: usize,
        losing: PlayerId,
        active_only: bool,
    ) -> Option<PlayerId> {
        let squad = Some(self.squads[place].id);
        let (mut first, mut first_active) = (None, None);
        for record in &self.players[..self.player_count] {
            if record.squad != squad || !record.present || !record.human || record.player == losing
            {
                continue;
            }
            let order = (record.joined_at, record.player);
            if first.is_none_or(|best| order < best) {
                first = Some(order);
            }
            if self.active(record, tuning) && first_active.is_none_or(|best| order < best) {
                first_active = Some(order);
            }
        }
        let first = first.filter(|_| !active_only);
        first_active.or(first).map(|(_, player)| player)
    }

    /// The squad at `place` has a new leader since this tick, its members told why; a claim ends when its holder leads
    /// again.
    fn set_leader(
        &mut self,
        place: usize,
        leader: Option<PlayerId>,
        why: LeaderWhy,
        events: &mut impl MatchSink,
    ) {
        let tick = self.tick;
        let record = &mut self.squads[place];
        debug_assert_ne!(record.leader, leader, "a change names a new leader");
        record.leader = leader;
        record.led_since = tick;
        if leader.is_some() && record.claim.map(|claim| claim.holder) == leader {
            record.claim = None;
        }
        let squad = record.id;
        self.emit(events, MatchEvent::LeaderChanged { squad, leader, why });
    }

    fn emit(&self, events: &mut impl MatchSink, event: MatchEvent) {
        events.push(MatchStamped {
            tick: self.tick,
            visibility: event.visibility(),
            event,
        });
    }
}

const fn ignored(input: MatchInput, why: MatchRefusal) -> MatchEvent {
    MatchEvent::Ignored { input, why }
}

const fn refused(
    player: PlayerId,
    team: TeamId,
    input: MatchInput,
    why: MatchRefusal,
) -> MatchEvent {
    MatchEvent::Refused {
        player,
        team,
        input,
        why,
    }
}

fn team_id(at: usize) -> TeamId {
    TeamId(u8::try_from(at).unwrap_or(u8::MAX))
}
