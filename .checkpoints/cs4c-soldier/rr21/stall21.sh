#!/bin/sh
# rust-reviewer block 21: the corner stall counted in the measured groups (proto21b's C21S line), both drives; the
# outputs checked equal to fa / fb; b21k with and without the walk's sweep; b21x again (the parallel faces).
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr21
F="PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1"
: > "$K/stall-counts.txt"
for dr in a b; do
  if [ "$dr" = b ]; then X="EASE_FULL=1"; else X="NONE21=1"; fi
  for g in b5 b6 b9 b12 b20 b21 b21w; do
    env WALK_SWEEP=1 $F $X "$D/proto21b" 3a $g > "$D/out-s$dr-$g.txt" 2> "$D/err-s$dr-$g.txt"
    if cmp -s "$D/out-f$dr-$g.txt" "$D/out-s$dr-$g.txt"; then same=equal; else same=DIFFERS; fi
    echo "drive $dr $g (output $same to f$dr): $(grep '^C21S' "$D/err-s$dr-$g.txt")" >> "$K/stall-counts.txt"
    rm -f "$D/err-s$dr-$g.txt"
  done
  env WALK_SWEEP=1 $F $X "$D/proto21b" 3a b21k 2>/dev/null > "$K/corner-stall-proto-$dr.txt"
  env $F $X "$D/proto21b" 3a b21k 2>/dev/null > "$K/corner-stall-proto-$dr-nosweep.txt"
  env WALK_SWEEP=1 $F $X "$D/proto21b" 3a b21x 2>/dev/null > "$K/out-x21$dr.txt"
done
cp "$D/proto21b.rs" "$K/proto21b.rs.txt"
cp "$D/stall21.sh" "$K/stall21.sh"
cat "$K/stall-counts.txt"
