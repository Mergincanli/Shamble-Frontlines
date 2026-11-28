#!/bin/sh
# rust-reviewer block 21: plant M11 (toward without "or already over it") on every group, final form, both drives.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
for g in b5 b6 b9 b12 b20 b21 b21w; do
  for dr in a b; do
    if [ "$dr" = b ]; then X="EASE_FULL=1"; else X="NONE21=1"; fi
    env WALK_SWEEP=1 PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 TRACE_BITS=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1 $X M11=1 "$D/proto21" 3a $g > "$D/out-m11$dr-$g.txt" 2> "$D/err-m11$dr-$g.txt"
    grep -E '^(S|T)( |$)' "$D/err-m11$dr-$g.txt" | sed -e 's/^S .*/S/' > "$D/trace-m11$dr-$g.txt"
    rm -f "$D/err-m11$dr-$g.txt"
  done
done
