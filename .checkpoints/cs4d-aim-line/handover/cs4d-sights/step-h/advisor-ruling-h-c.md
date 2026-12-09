<!-- The advisor agent's ruling on step h's three points (condition 12's misses, the merge clause, the shape changes), its final message word for word (7 December 2026, about 07:55 UTC; agent a824c50f55911a384, resumed, run at extra high effort). The harness's two-space indent is removed. Saved by the builder; not committed. -->

**Step h: ruling on condition 12's misses, the merge clause, and the shape changes**

**Verdict: APPROVE all three, with conditions C1 to C6.** Nothing goes to Mustafa.

**What I checked**
- **Gap (a), worked by hand in Node.** Aim (-400, 0, -378) cm from centre (0, 0):
  - Correct: distance 5.50348949, facing (-0.726811588, -0.686836958).
  - With the sum of squares left un-narrowed: distance 5.50348997, facing (-0.726811528, -0.686836898).
  - On my grid of aims, 1,278 of 10,681 (12 %) get another facing. You found 1,006 of 8,395. The gap is live.
- **The vector's facing cases** (`sights-cases.txt:982-1004`) all lie on an axis or are 3-4-5 (18-24, ±300/±400).
- **Every committed world's floor** is 0 or 1 (`floor 00000000` and `floor 3f800000`, at lines 556, 845 and 864-877).
- **`FACINGS`** is `[FacingCase; 23]` (`crates/devtools/src/sights_cases.rs:488`).
- **`enterBox` and `enterRamp` have no caller outside `cast.ts`**, in the committed tree (`git grep` at 3d64875f) or the working tree. The only other hit is the list at `REPO_MAP.md:161`.
- **Not re-run:** `run-bites-h.mjs`. The 19 notation bites, g's 40 and h's 34 are your counts.

**1. Which gaps close in h**
- **C1. Gap (a) closes in h, as you propose.**
  - Add one named case to `FACINGS` (23 to 24), taken from the aims that differ. Your (-400, 0, -378) from (0, 0) works.
  - The writer writes the text again; never edit it by hand.
  - The diff of `sights-cases.txt` is that one added line, plus a count where one is printed.
  - The native and Wasm compares and the boundary test pass in both profiles: CI's `toolchain` green on the head.
  - Bite (a) then fails, and the 9 caught bites still fail.
  - rust-reviewer's seat at the close covers the writer.
- **C2. Gaps b to g: one STATUS line,** under the review budget (a Medium outside the Rust core, the netcode and security). It names:
  - each place by file and line in the new text;
  - why the committed text cannot see it:
    - b and c: floors of 0 or 1 only;
    - d and e: exact ties;
    - f: the reach's last bit;
    - g: the hold's last bit;
  - that 4d's third pull request (slopes) closes them with a world whose floor is odd and searched ties.
- **C3. A one-off proof at those seven places, because the vector cannot see them.** Compare the committed copy against the new one in scratch:
  - Old: 3d64875f's `cast.ts` and `f32.ts`, where each step is narrowed by construction. New: your copy.
  - Compare every output by bits: `Object.is` on each element of each answer array, and on each return value.
  - Inputs:
    - random rays and aims on the committed worlds;
    - worlds with floors such as 0.1 and 0.37 (b, c);
    - rays through the edges and corners of boxes and ramps (d, e);
    - aims at the reach's last bit (f);
    - ramps whose length plus height is inexact, and points on the hold's edge (g).
  - Report zero differences, with a count per group, in the summary.
  - Record these with their reasons: the two removals that cannot change a result (stores straight into a `Float32Array`), and the `x > RAY_REACH` bite. That bite is equivalent: `asked` cannot be NaN, because the length is finite and above 0, and Infinity gives `RAY_REACH` either way.

**2. The merge clause**
- **C4. Your wording is mine to accept, and I accept it.** My condition 3's wording was false for the code: `let enter = 0` and the type checker's defaults contradict it.
- One fix is needed. The clause excuses only "the `?? 0` beside a typed array's read". But `cast.ts:116`, `:314-317`, `:331-332`, `f32.ts:66` and `line.ts:150` use `?? Number.NaN` beside typed-array reads, which your text counts as "a NaN that one branch gives". Write instead: "the `??` beside a typed array's read, 0 or NaN, which is there for the type checker: a read within the array's length is always a number, so that branch is never taken."
- The strict-host test decides. If it shows a box at a literal or at such a `??`, the code changes to fit (the value goes through a typed array). The band never moves.

**3. Shape**
- **C5. (ii) APPROVE.**
  - `enterBox` and `enterRamp` become the internal functions, reading their limit from `bound[0]`. Their names stay, matching `collision.rs`; `boxSpan` and `rampSpan` go.
  - The header's list of exports that take a plain number becomes `castRay`, `facingToward` and `shotPath`.
  - `REPO_MAP.md:161` follows.
  - The summary's symbol diff lists the two exports removed.
  - The two bites on their limits that passed unseen no longer apply, and the report says so.
- **C6. (i) and (iii) APPROVE as you describe them.**
  - `wholeCmOf` writes `toI32`'s steps at their place; `toI32` stays exported for `f32.test.mjs`.
  - `floorUnder` writes the point on the floor; `#cross` keeps a -0 by construction.
  - Low: the header's "What holds it" says the update "runs `shotPath`". Name the copy's functions the update runs: `aimPoint`, `facingToward`, `shotPath`.

**Findings**
- **High, fixed in h by C1:** gap (a). The vector's claim to hold the copy bit for bit does not hold at `turn`'s root: about 12 % of ordinary aims would differ unseen.
- **Medium, fixed by C4:** my condition 3's merge wording was false for the code.
- **Medium, to STATUS by C2, with C3's proof for h:** gaps b to g in the vector.
- **Low, by C6:** "What holds it" names `shotPath` alone.

Risk tier 1, unchanged. The writer change counts toward h; post the count at h's close (condition 15).

**Decisions needed:** none.

**For Mustafa:** nothing.
