# Reading (a), the sweep's 53 against 38: explained (Builder V9, 8 December 2026)

**In one line:** 53 and 38 are the same run counted two ways. The engine seat's own script printed 53; the seat then
set 15 aside by reading and reported 38. Nothing differs between its run and Builder V8's.

## What the records say
- The engine seat's review, `engine-architect-close.md:61-70`: "Unchanged, the copy passes. 25 removals fail and 53
  pass unseen. Of the 53: 1 is in a comment (`:35`); 13 narrow a value written straight into a `Float32Array`, so
  they change nothing: `:180`, the outer ones at `:264`, `:272`, `:273` and `:448-450`, and `:324-325`, `:405-407`
  and `:415`; 1 is the reach's entry narrowing (`:413`), which `cast.test.mjs`'s hand-built "A reach" case holds.
  That leaves 38 that the text does not see."
- Builder V8's run of the same script on the old text (`sweep2-old-text.log`): 25 fail, 53 pass unseen.

## What I ran (this container, Node v22.23.5, the fix tree at c83d2b87; `sweep2-v9.mjs` is `sweep2.mjs` with this
## session's scratch folder)
- The old text (`sights-cases-4be2b41a.txt`, written by `git show 4be2b41a:crates/devtools/vectors/sights-cases.txt`,
  blob 9c754ba8 as the hand-over's README names it): 25 fail, 53 unseen. `sweep2-v9-old-text.log` equals V8's
  `sweep2-old-text.log` byte for byte.
- The new text (the tree's, 4,080 lines): 29 fail, 49 unseen. `sweep2-v9-new-text.log` equals V8's
  `sweep2-new-text.log` byte for byte.
- Unseen on the old text and seen on the new: exactly four, the four EA-H1 named: `:303` outer, `:304` outer,
  `:304` `az / 100`, `:305` `dx * dx`.
- The sweep's inputs between 4be2b41a and the fix tree: `cast.ts`, `f32.ts`, `world.ts` and `app/content.ts` are
  unchanged; `check.ts` differs in one comment line (2,198 to 3,201). So the tree is no variable here.

## The 15 the seat set aside, checked line by line
- `:35` is a comment line (the header's own example, `Math.fround(a - b)`).
- The 13 stores: `slope`, `spot`, `bound`, `shot` (`cast.ts:106-112`), `out` of `facingToward` (`:319`) and
  `out.stop` (`:82`, `:95`) are each a `Float32Array`, so the store itself narrows and the call taken out changes
  no bit: `:180`, `:264` outer, `:272` outer, `:273` outer, `:324`, `:325`, `:405`, `:406`, `:407`, `:415`, `:448`
  outer, `:449` outer, `:450` outer.
- `:413` (`const far = Math.fround(reach)`): `cast.test.mjs:130-137` hands a reach of 0.3 as a double and asks for
  `f32(f32(0.3) / 5)` in `t`, having asserted at `:133` that `f32(0.3 / 5)` is another number. Held by that test,
  not by the text. Read, not run as a bite.
- All 15 are in both unseen lists (old and new).

## N
- By the script alone: 53 on the old text, 49 on the new.
- By the seat's count (the script's number less the 15): **38 on the old text, 34 on the new.**
- STATUS's clause takes N = 34 with the seat's method named, or both numbers. The engine seat's one look at EA-H1's
  fix (step 3) is given this note.

Not a finding: no number moved, no check sees less than it did.
