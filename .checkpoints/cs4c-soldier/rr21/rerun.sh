#!/bin/sh
# rust-reviewer block 21: rerun the final forms after a counter-only rebuild, check them against the previous outputs,
# and run M11_PULL (the over-only step-up keeps a running pull) in both drives.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
mkdir -p "$D/prev"
for t in fa fb; do for g in b5 b6 b9 b12 b20 b21 b21w; do
  cp "$D/out-$t-$g.txt" "$D/trace-$t-$g.txt" "$D/prev/"
done; done
R="$D/run21.sh"
F="RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1"
$R fa $F
$R fb $F EASE_FULL=1
$R pa $F M11_PULL=1
$R pb $F M11_PULL=1 EASE_FULL=1
for t in fa fb; do for g in b5 b6 b9 b12 b20 b21 b21w; do
  if cmp -s "$D/prev/out-$t-$g.txt" "$D/out-$t-$g.txt" && cmp -s "$D/prev/trace-$t-$g.txt" "$D/trace-$t-$g.txt"; then :; else echo "$t $g CHANGED"; fi
done; done
echo rebuilt-same-checked
