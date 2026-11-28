#!/bin/sh
# rust-reviewer block 22: the new final-form run. Block 21's final form (rr21/rerun.sh's fa / fb switches) as the
# control (tag x0), then WISH_CAP (x1), + PULL_KEEP (x2), + STALL_FIX (x3, the new final form); x = a (drive a, the
# speed set to the wish times the speed each tick) or b (+ EASE_FULL: eased from full speed). Every group, plus b21x.
# Files in .gate/rr22: out-<tag>-<g>.txt (stdout), trace-<tag>-<g>.txt (S without its counter, T, P markers),
# qtrace-<tag>-<g>.txt (Q lines after each push, P markers), cnt-<tag>-<g>.txt (the C, C21, C21S and C22 lines).
# Usage: run22.sh [tag ...] (default: every tag).
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
B="$D/proto22"
F="WALK_SWEEP=1 PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 TRACE_BITS=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1"
tags="$*"
[ -z "$tags" ] && tags="a0 b0 a1 b1 a2 b2 a3 b3"
for tag in $tags; do
  case $tag in
    a*) X="NONE22=1" ;;
    b*) X="EASE_FULL=1" ;;
  esac
  case $tag in
    ?0) Y="" ;;
    ?1) Y="WISH_CAP=1" ;;
    ?2) Y="WISH_CAP=1 PULL_KEEP=1" ;;
    ?3) Y="WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1" ;;
  esac
  for g in b5 b6 b9 b12 b20 b21 b21w b21x; do
    env $F $X $Y "$B" 3a $g > "$D/out-$tag-$g.txt" 2> "$D/err-$tag-$g.txt"
    grep -E '^(S|T|P)( |$)' "$D/err-$tag-$g.txt" | sed -e 's/^S .*/S/' > "$D/trace-$tag-$g.txt"
    grep -E '^(Q|P) ' "$D/err-$tag-$g.txt" > "$D/qtrace-$tag-$g.txt"
    grep -E '^C(21|21S|22)? ' "$D/err-$tag-$g.txt" > "$D/cnt-$tag-$g.txt"
    grep -vE '^(S|T|P|Q|C|C21|C21S|C22)( |$)' "$D/err-$tag-$g.txt" | head -5
    rm -f "$D/err-$tag-$g.txt"
  done
  echo "$tag done"
done
