# Card: the economy scene, buildings and repair (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December), pull request 3 of 4: three buildings with health
(the bench's value), a scripted damage lever, and a repair bot built by a hold at a building's core and paid by the
rules (his Advisor's ECON-HEALTH (a): building health is a test-bench value; its only rules contact is the RepairTick
pay; no damage rule enters the bridge). First, 2a's open findings by id: rust-reviewer's M1, then the Lows.

Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Last pushed commit: this card's; the
last code commit is ccaaff9d. Plan: approved by the advisor agent on 10 conditions, written in (notes outside git).
Size: stop line 840 (his Advisor's ruling (a)). The count at ccaaff9d is 913 against main 0a76213b (M1 66, bench 222,
members and codes 172, native tests 439 against 170 planned, spec 8, docs 6): past 840, so no line is added until his
Advisor answers. Asked: (a) run on to about 1,045, or (b) the bridge-tied Lows leave too, about 975 (recommended).
The Lows that can split off leave for the page's pull request either way (the count without them passes 745).

## Done
- 2a merged as #105 (main 0a76213b); main taken in by the merge 9a4848bd (never a reset or a force-push); the rules
  crate unchanged since c354b11e, so the plan's cited rules lines hold. Notices sent before the first push.
- STATUS commit 1 (cd646c87): 2a's row as merged, his Advisor's three Lows from the merge.
- M1 (eebc9c63): the tuning table's preconditions named in the native tests and the spec; red first, four breaks.
- Buildings and repair (ccaaff9d): the bench (cores, health, heal, payout, sites, damage), the bridge (codes, hold,
  damage, the reads, the refusal cleared by a fresh hold), codes.ts, native tests (a) to (h) with conditions 2, 3, 4
  and 8. 26 and 2 native tests pass; clippy clean natively and for wasm32; the scene's 14 browser specs pass; gate and
  smoke green on CI. Red first: 22 planted breaks, each turning its tests red, each restored, none committed.

## Next, in order (after his Advisor's answer)
1. The spec's buildings case (damage, a hold builds a bot at the price read before, healed to full, a share each
   healing step, none after) and its out-of-range reads.
2. The bridge-tied Lows if they stay: rust-reviewer L1, L3 with engine-architect L1 (u32), engine-architect L4 (the
   strict tie test; the bench's place decode by name is in).
3. STATUS commit 2: 2a's row moved byte for byte to the archive's "In flight", this pull request's row in its place;
   REPO_MAP's rows.
4. Evidence (cargo test --workspace --locked, builds against main byte for byte, the five held files' sha256 against
   306697a5), main taken in once lane 3 merges, the one review pass (engine-architect, rust-reviewer, test-engineer at
   extra high effort), the fix pass, CI green, the advisor agent's final look (it runs the gate), READY. The card
   leaves the tree before READY.

## Open questions for Mustafa
none
