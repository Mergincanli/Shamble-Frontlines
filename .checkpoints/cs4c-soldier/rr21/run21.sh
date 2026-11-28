#!/bin/sh
# rust-reviewer block 21 scratch: runs proto21 on the groups under the design form (sweep, clip, HEADROOM-FEET (b),
# the landing fix) and any extra switches given as NAME=1 arguments; out-<tag>-<group>.txt, trace-<tag>-<group>.txt
# (the S and T lines) and cnt-<tag>-<group>.txt (the C and C21 lines). Usage: run21.sh <tag> [VAR=1 ...]
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
tag=$1; shift
for g in b5 b6 b9 b12 b20 b21 b21w; do
  env WALK_SWEEP=1 PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 TRACE_BITS=1 "$@" "$D/proto21" 3a $g > "$D/out-$tag-$g.txt" 2> "$D/err-$tag-$g.txt"
  grep -E '^(S|T)( |$)' "$D/err-$tag-$g.txt" | sed -e 's/^S .*/S/' > "$D/trace-$tag-$g.txt"
  grep -E '^C(21)? ' "$D/err-$tag-$g.txt" > "$D/cnt-$tag-$g.txt"
  grep -vE '^(S|T|C|C21)( |$)' "$D/err-$tag-$g.txt" | head -5
  rm -f "$D/err-$tag-$g.txt"
done
