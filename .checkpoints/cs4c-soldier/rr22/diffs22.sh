#!/bin/sh
# rust-reviewer block 22: the diffs, one addition at a time (x0 -> x1 the cap, x1 -> x2 PULL_KEEP, x2 -> x3 the stall
# fix) and cumulative (rr21's fa / fb -> x3), both drives, into rr22/diff-*.txt; the counters per group.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
O=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
for t in a b; do
  python3 -I "$K/cmp22.py" "$D" ${t}0 "$D" ${t}1 > "$K/diff-${t}0-${t}1.txt"
  python3 -I "$K/cmp22.py" "$D" ${t}1 "$D" ${t}2 > "$K/diff-${t}1-${t}2.txt"
  python3 -I "$K/cmp22.py" "$D" ${t}2 "$D" ${t}3 > "$K/diff-${t}2-${t}3.txt"
  python3 -I "$K/cmp22.py" "$O" f$t "$D" ${t}3 b5 b6 b9 b12 b20 b21 b21w > "$K/diff-rr21f${t}-${t}3.txt"
done
: > "$K/counters22.txt"
for tag in a0 a1 a2 a3 b0 b1 b2 b3; do for g in b5 b6 b9 b12 b20 b21 b21w b21x; do
  echo "$tag $g" >> "$K/counters22.txt"
  cat "$D/cnt-$tag-$g.txt" >> "$K/counters22.txt"
done; done
echo diffs-done
