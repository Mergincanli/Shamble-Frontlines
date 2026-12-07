# Card: the economy scene, 2a's pull request text (Builder V5, lane 2)

Goal: Mustafa's grey-box economy scene (his paste of 6 December) in four pull requests; this card carries 2a's pull
request text for his Advisor, and the next commit takes the card out of the tree again (its tree equals `e392030d`'s).
Branch `claude/optimistic-albattani-mdoonz` (stands in for `cs/economy-scene`). Next: CI green on the head that takes
the card out, the advisor agent's look at it, READY. Open questions for Mustafa: none.

## Pull request text

# economy-scene 2a, the bridge and the test bench: DONE (2026-12-07, `claude/optimistic-albattani-mdoonz`, the head named in the READY line)
- **What changed and why:** nothing a player sees, hears or feels (development builds only; production builds byte-equal to main's). The test bench (`crates/economy-bridge/src/bench.rs`, every number in it the bench's) drives the team's harvesters on the core loop's rules as they are; the bridge's `Scene` gains where the viewer stands, his buy and its refusal, the harvesters' positions, the map's points and his events as codes (`packages/economy-scene/src/codes.ts`, held equal to lib.rs by a spec).
- **Scope:** by his Advisor's size ruling, 2a ends at the harvesters, the buy, M1's loop and the walls; buildings, their health, the hold and repair bots come in their own pull request after this one (own plan, about 560 lines, a stop line of 840 from main), so a building's health, the fourth item of his evidence ask, is proven there; the page comes last.
- **Plan and approval:** the advisor agent's APPROVE on 13 conditions; as built, event codes 0 to 7 and the refusals without part 2's, and the station's own place, 2; conditions 4, 5, 8's hold order and 2's bot list are part 2's. Condition 12's notices to the rules builder and lanes 1 and 3 went out after the pushes `e080519d` and `3eccd9a2`, not before the first push. The advisor agent's look at the final head: in the READY line.
- **Evidence, his three asks:** a buy (`tests.rs:210`, `bridge.spec.ts:103`), a harvest trip paying out (`tests.rs:171`, `bridge.spec.ts:81`), money changing by the viewer's own money events on every tick for 12,000 ticks (`tests.rs:290`) and on every call (`bridge.spec.ts:129`). The WebAssembly spec checks a run's amount only against its RUN_PAID; rust-reviewer's native-against-WebAssembly trace gave an equal state hash at six checkpoints over 20,200 calls (its scratch, not in CI).
- **Evidence, checks:** the gate PASS at the head; `cargo test -p economy-bridge --locked`: 18 unit tests and the crate wall's 2; clippy with `-D warnings` (native and wasm32) and fmt clean, local only (CI runs neither); the scene's 14 browser tests in Chromium; CI's five type checks; CI's gate, smoke and toolchain green on the head (the READY line).
- **Builds:** against main `c354b11e`, byte for byte with the commit name masked: production 6 of 6 equal, development 32 of 36 (the scene's 4 changed); the WebAssembly 68,765 to 77,380 bytes (brotli 20,969 to 23,285), still only its glue's three imports. Count: 1,428 lines, under the stop line of 1,575.
- **Review:** engine-architect, rust-reviewer and test-engineer at extra high effort: three APPROVE, nothing Critical or High, so no fix pass. Rust-reviewer's M1 (a Medium: three legal table values turn tests red without naming the cause) is a STATUS line; the 12 Lows go to the buildings pull request's plan, each by id in STATUS's row. No security finding in 2a (no manifest or lock changed); N4 stays #104's, for its own small pull request.
- **Not verified:** the scene package's Vitest ran only in CI (the kit refused it locally); the red-first checks of the new tests were the builder's alone; no render (the page is the last pull request); the walls catch only imports that name the scene (engine-architect's 2a L3).
## Decisions needed
none
## For Mustafa
nothing: class ready (risk tier 1, nothing for human eyes); his Advisor opens and merges it after its own merge check.
