#!/bin/sh
# rust-reviewer block 22, item 3: b21w (the walk into block 9's pull layout) on the prototype's port of his sandbox:
# every switch that departs from be608cad's movement.ts / yard.ts off, the three that are his form when on, on:
# HEADROOM_ON_OWN_TOP (yard.ts:309: his own top can be a wall), EXIT_GROWN (yard.ts:343-349: a centre inside leaves
# by the nearest face, grown), REPEAT3 (yard.ts:301-353: three passes, again while a pass pushed), PULL_KEEP
# (movement.ts:172-176). Off: WALK_SWEEP, PULL_CLIP, FIX_LAND (so FLOOR_CROSS is inert, proto21b.rs:409-410),
# CORNER_FIX(_PUSH), REPEAT_BITS, PUSH_FINAL, REST_ALWAYS, EASE_FULL (drive a), WISH_CAP, STALL_FIX, SETBACK_GUARD,
# OLD_HEAD / OLD_SETBACK / OLD_LANDING (off = game-designer's block 7 reading of the code). RULES_NUMS on (the f32
# roundings of his numbers). Variants: the easing share from his sandbox's start value (EASE_K14), drive (b)
# (+ EASE_FULL: C5's rest rule, not his), and the landing crossing on (FIX_LAND: a departure, to show the two forms).
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
S="HEADROOM_ON_OWN_TOP=1 EXIT_GROWN=1 REPEAT3=1 PULL_KEEP=1 RULES_NUMS=1 TRACE_BITS=1"
run() {
  tag=$1; shift
  env $S "$@" "$D/proto22" 3a b21w > "$K/out-sbx-$tag-b21w.txt" 2> "$D/err-sbx.txt"
  grep -E '^(S|T|P)( |$)' "$D/err-sbx.txt" | sed -e 's/^S .*/S/' > "$D/trace-sbx-$tag-b21w.txt"
  grep -E '^C(21|21S|22)? ' "$D/err-sbx.txt" > "$K/cnt-sbx-$tag-b21w.txt"
  rm -f "$D/err-sbx.txt"
}
run a NONE22=1
run a14 EASE_K14=1
run b EASE_FULL=1
run b14 EASE_FULL=1 EASE_K14=1
run aland FIX_LAND=1
run a14land FIX_LAND=1 EASE_K14=1
# The closer port: three more of his forms that have no switch in the final form (SBX_VREMOVE, SBX_STEPFEET, SBX_STAND).
run c SBX_VREMOVE=1 SBX_STEPFEET=1 SBX_STAND=1
run c14 SBX_VREMOVE=1 SBX_STEPFEET=1 SBX_STAND=1 EASE_K14=1
run c14land SBX_VREMOVE=1 SBX_STEPFEET=1 SBX_STAND=1 EASE_K14=1 FIX_LAND=1
for t in a a14 b b14 aland a14land c c14 c14land; do echo "== $t"; grep summary "$K/out-sbx-$t-b21w.txt"; done
