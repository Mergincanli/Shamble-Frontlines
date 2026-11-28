#!/bin/sh
# rust-reviewer block 22, item 2: the corner case (b22k) in the prototype's full tick, his table (proto22) and the
# test bundle (proto22tb: R 0.5, foot 0.2, the share from 0.25 s), both drives, before the fix (x2) and with it (x3).
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
F="WALK_SWEEP=1 PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1 WISH_CAP=1 PULL_KEEP=1"
: > "$K/corner22.txt"
for bin in proto22 proto22tb; do
  for dr in a b; do
    if [ "$dr" = b ]; then X="EASE_FULL=1"; else X="NONE22=1"; fi
    for fix in 2 3; do
      if [ "$fix" = 3 ]; then Y="STALL_FIX=1"; else Y="NONE22B=1"; fi
      echo "== $bin drive $dr form $dr$fix" >> "$K/corner22.txt"
      env $F $X $Y "$D/$bin" 3a b22k >> "$K/corner22.txt" 2> "$D/err-k.txt"
      grep -E '^C21S|^C22' "$D/err-k.txt" >> "$K/corner22.txt"
    done
  done
done
rm -f "$D/err-k.txt"
cat "$K/corner22.txt"
