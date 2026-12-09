#!/bin/sh
# Scratch: run22.sh's stage tags b5 and bg5 (the eased final form and its (b) pins) into a folder given, with extra
# switches given (for example RIDGE_FIX=1). The binary is proto23 (proto22.rs as run) unless BIN names another.
# Usage: [BIN=<binary>] run23.sh <out dir> <tag> [VAR=1 ...]
D="$1"; tag="$2"; shift 2
B="${BIN:-/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes/proto/proto23}"
F0="WALK_SWEEP=1 PULL_CLIP=1 FIX_LAND=1 TRACE_BITS=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1"
case $tag in
  b5) X="EASE_FULL=1"; Y="WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
  bg5) X="EASE_FULL=1"; Y="HEADROOM_ON_OWN_TOP=1 WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
  r5) X="EASE_REST=1"; Y="WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
  rg5) X="EASE_REST=1"; Y="HEADROOM_ON_OWN_TOP=1 WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
  *) echo "unknown tag"; exit 1 ;;
esac
mkdir -p "$D"
for g in b5 b6 b9 b12 b20 b21 b21w b21x; do
  env $F0 $X $Y "$@" "$B" 3a $g > "$D/out-$tag-$g.txt" 2> "$D/err-$tag-$g.txt"
  grep -E '^(S|T|P)( |$)' "$D/err-$tag-$g.txt" | sed -e 's/^S .*/S/' > "$D/trace-$tag-$g.txt"
  grep -E '^(Q|P) ' "$D/err-$tag-$g.txt" > "$D/qtrace-$tag-$g.txt"
  rm -f "$D/err-$tag-$g.txt"
done
echo "$tag done ($B)"
