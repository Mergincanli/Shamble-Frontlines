#!/bin/sh
# rust-reviewer block 22: the leftover (B22-1g). b6 drive (b) with the cap off (so the corner push case's walker meets
# the 3.05 ledge's corner arc, as in rr21), PULL_KEEP on, the stall fix off (y2) and on (y3), with TRACE_SW2: per run of
# the group, the second-pass t = 0 hits; and for the corner push case's runs, the walker's ticks near the corner.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
F="WALK_SWEEP=1 PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 TRACE_BITS=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1 EASE_FULL=1 PULL_KEEP=1 TRACE_SW2=1"
env $F "$D/proto22" 3a b6 > "$D/out-y2-b6.txt" 2> "$D/err-y2.txt"
env $F STALL_FIX=1 "$D/proto22" 3a b6 > "$D/out-y3-b6.txt" 2> "$D/err-y3.txt"
: > "$K/leftover22.txt"
for y in y2 y3; do
  echo "== $y (stall fix $( [ $y = y3 ] && echo on || echo off ))" >> "$K/leftover22.txt"
  grep -E '^C21S|^C22' "$D/err-$y.txt" | cut -c1-260 >> "$K/leftover22.txt"
  python3 -I "$K/leftover22.py" "$D/err-$y.txt" >> "$K/leftover22.txt"
  sed -n '560,566p' "$D/out-$y-b6.txt" | cut -c1-330 >> "$K/leftover22.txt"
done
rm -f "$D/err-y2.txt" "$D/err-y3.txt"
cat "$K/leftover22.txt"
