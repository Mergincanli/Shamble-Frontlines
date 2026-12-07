# Card: the economy scene, buildings and repair (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December), pull request 3 of 4: three buildings with health
(the bench's value), a scripted damage lever, and a repair bot built by a hold at a building's core and paid by the
rules (his Advisor's ECON-HEALTH (a): building health is a test-bench value; its only rules contact is the RepairTick
pay; no damage rule enters the bridge). First, 2a's open findings by id: rust-reviewer's M1, then the Lows.

Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Last pushed commit: this card's.
Plan: approved by the advisor agent on 10 conditions, written in (notes outside git). Size: about 640 lines by eight
parts (M1 25, bench 110, members and codes 110, native tests 170, spec 40, docs 10, bridge-tied Lows 80, Lows that can
split off 95); stop line 840 (his Advisor's ruling (a)); if the count without the split-off Lows passes 745, they go to
the page's pull request and his Advisor is told; near 790 before the tests are done, ask early, never trim a test.

## Done
- 2a merged as #105 (main 0a76213b), squashed at 80212236 after main 9aecb8bc (#102) was taken in by one merge; the
  advisor agent's look: APPROVE.
- Main 0a76213b taken in by the merge 9a4848bd (the trees were equal; never a reset or a force-push). The rules crate is
  unchanged since c354b11e, so the plan's cited rules lines hold.
- Notices to the rules builder (what the bridge newly binds) and lanes 1 and 3 (the walls may widen): sent before the
  first push.

## Next, in order
1. STATUS commit 1: 2a's row as merged (#105), with his Advisor's three Lows from the merge: the row's "(not yet
   opened)", ECON-HEALTH (a) named as his Advisor's, REPO_MAP's lost "and" before view.ts. The next STATUS commit moves
   the row byte for byte to the archive's "In flight" and puts this pull request's row in its place.
2. M1: preconditions named in the native tests and the spec's messages (buy terminal required, buyer share above 0 with
   the first run's share at least 1, a next price above the last); the end-of-span checks' messages (tests.rs:318, the
   spec's :144-145); the final look's L2, a silo period above one tick, named at tests.rs:122-133.
3. Buildings and repair: the bench (cores, health, heal, repair payout, sites, inputs, took, damage), the bridge (codes
   8 to 10, refusal 4, cores as places 3 to 5; hold, damage and the reads; u32 arguments; hold progress in u64), the
   page's codes; native tests (a) to (h) with conditions 2, 3, 4 and 8; the spec's cases.
4. The bridge-tied Lows: rust-reviewer L1 and L3 with engine-architect L1; engine-architect L4.
5. The Lows that can split off, last: the crate wall (rust-reviewer L2, engine-architect L2, test-engineer 4), the
   source wall (engine-architect L3), test-engineer 1, 2 and 5.
6. Evidence (cargo test --workspace --locked, clippy native and wasm32, fmt, browser tests, red-first per test, builds
   against main, the five held files' sha256), the one review pass (engine-architect, rust-reviewer, test-engineer at
   extra high effort), the fix pass, CI green, the advisor agent's final look (it runs the gate), READY. The card
   leaves the tree before READY.

## Open questions for Mustafa
none
