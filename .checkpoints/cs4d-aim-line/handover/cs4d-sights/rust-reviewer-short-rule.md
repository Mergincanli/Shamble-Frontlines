# rust-reviewer: short read of the "stops short" rule (plan input, 2026-12-05)
Worktree .gate/cs4c-soldier, code at main 08cd1ca8. Read: short-rule-draft.md, advisor-plan-aim-r4.md (H3, cond 3),
plan-delta-aim.md:249-287, collision.rs:96-99,171-266,434-472, aim.rs:46-130, movement.rs:325-335, map.rs:10,44-56,
test-scene.json, my 4d read (exists at 94055a82 and as .gate/notes/cs4d-sights/rust-reviewer-read-4d.md).
Scratch (outside git, under rr-scratch/): grid_check.py (python -I, numpy); shortcheck (Rust, path deps on sim and
content of this worktree; main.rs sha256 298c82a3...; replica of enter_box/enter_ramp with a face report, bit-equal
to cast_ray on all 3,863,289 stops). Outputs: sweep-final.txt (d1a84010...), cases-final.txt (ac56cae0...).

## The rule as I would write it (takes condition 3's "or a helper" branch: RayHit unchanged, no face report)
stops_short: no keep case; the stop is a shape X with t < 1 (t in multiples of D = P - S, unnormalised); and (a floor
aim, or not on_shape(X, S, P)). on_shape = (i) and (ii), HOLD = 0.0055 m (f32 0x3bb43958):
 (i) X.min[k] - HOLD <= P_k <= X.max[k] + HOLD for x, y, z; a ramp also above(P) <= HOLD * (length + height);
 (ii) S sees a face of X within HOLD of P: S_k < X.min[k] and |P_k - X.min[k]| <= HOLD, or S_k > X.max[k] and
      |P_k - X.max[k]| <= HOLD; for a ramp only its bottom, two sides and high end (its box top and low end are no
      faces of the wedge), or above(S) > 0 and |above(P)| <= HOLD * (length + height). above = collision.rs:236.
Ops: subtract, multiply, add, abs, compare; no division, no sqrt.

## Findings
- HIGH short-rule-draft.md:20-23, :28-38, :48-53 (entry face = collision.rs:187-189 / :250-253): only the reported
  face is tested; wrong both ways on today's ramps. vs an oracle (shot to the unrounded cursor point): draft-only
  wrong 1,266 / 2,132,616 shots (seed 1), 704 / 1,067,916 (seed 2); my rule's only-wrong 0 and 2. mm map 55,413 vs
  621 / 2,366,730; max-size map 985 vs 123 / 599,974. Named cases (cases-final.txt): ramp edge feet (43.29,0,0) aim
  (4329,64,1002) false short 2.01 cm; seam feet (40,0,12) aim (4501,150,1200) missed 1.06 cm; ridge feet
  (-3.0423558,0,-15.639034) aim (-412,430,-549) missed 1.55 cm; mm lip :43-45 understated: 18.40 m, t 0.6000048.
- MEDIUM :29-38 slack: box needs >= 4.9e-6 m (~10,480 ulps of 0.005): held max 0.00500488, 6 mm min 0.00598145 over
  983,021 mm corners. Slope: max |above(P)|/(L+H) 0.0048840 scene, 0.0049947 mm, 0.0049881 max-size map at 390 m.
- MEDIUM :14 unnormalised D is load-bearing for t == 1.0; plan had unit direction, t in metres (my read :160-169).
- LOW face report not needed; if kept, 8 sites (collision.rs:466,1154,1166,1177,1243; world_proofs.rs:254,594;
  static_world.rs:282), no hashed answer moves (aim.rs:94-96 reads t; world_proofs.rs:299-300 digests shape, t).
- LOW tie winner only tested; box hold off-face only on code-built maps.

## Numbers
- k/100 narrowing == f32 division: 98,303 k, 0 mismatches. Seen plane through P to the bit at t < 1: 0 of 3,863,289.
- Grazing box top 0.25 deg: t = 1.0 (0x3f800000). Other face from feet (47,0,16): shape 17, t 0.5, short.
- Lift (emulated): lifted slope aims never stopped on that ramp before P from a slope-seeing start (0 in all runs).
- Residual, both rules alike (oracle short, both say not short), today's ramps: 6,997 / 2,132,616 shots (seed 1),
  3,468 / 1,067,916 (seed 2); all ramps, cursor on a side/gable face in 5,500; gap <= 1 cm 2,810, <= 10 cm 6,629,
  max 5.79 m: P within the slope's tolerance near a side face the start does not see (corner ambiguity).
- Mine-only wrong on the scene: 2 (one a straddle, oracle stop on shape 15 at 5.4 m; one grazing in roof A's plane).
- Lift at ramp feet from side-face hits: 97 stops on the aimed ramp (seed 1), mine short in 56, max gap 4.32 m: unjudged.
- Oracle disclosed: tuned twice after results (1 mm; then face-plane depth; then only for a face S sees, my rule's idea).
  The plain 1 mm oracle (before the wedge-face fix, seed 1, transcript only): mine-only 50, draft-only 1,178.
- Not checked: no TS copy; straddles 33,917 / 16,547 (both rules, a different ray); window boxes absent.
- rr-scratch/target is build output; deletable.
