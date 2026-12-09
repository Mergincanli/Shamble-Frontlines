#!/bin/sh
# rust-reviewer's block 23 run script (run23.sh) as run on 2026-11-29, kept in place of block 22's run22.sh (no new
# notes files in git): the source it builds, proto23.rs, is proto22.rs.txt beside this file (sha256 e4a33d16...);
# stage "5" is the final form the eased tables of crates/sim/src/movement_eased.rs come from, "g5" its (b) pins.
# rust-reviewer block 23: proto23 runs. Writes only into .gate/rr23. Tags (x = a: drive a, the speed set to the wish
# times the speed each tick; x = b: + EASE_FULL, eased from full speed, the seed from the raw wish):
#   x3  control: block 22's x3 switches (HEADROOM (b) = HEADROOM_ON_OWN_TOP, cap, PULL_KEEP, STALL_FIX by bits)
#   xf4 x3 + FLOOR_CROSS (the floor alone)        xh4 x3 without HEADROOM_ON_OWN_TOP (HEADROOM (a) alone)
#   x4  y4 = x3 + FLOOR_CROSS, HEADROOM (a)       x5  y5 = y4 + STALL_SHAPE (replaces the by-bits form)
#   xg5 y5 with HEADROOM (b) (item 5)             xc4 / xc5 y4 / y5 without WISH_CAP (b6 only)
#   xn5 y5 with STALL_FIX unset (must equal y5: STALL_SHAPE replaces the by-bits form)
# Files: out-<tag>-<g>.txt, trace- (S without counter, T, P), qtrace- (Q, P), htrace- (H23, P), cnt- (C lines).
# Usage: run23.sh [tag ...]
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr23
B="$D/proto23"
F0="WALK_SWEEP=1 PULL_CLIP=1 FIX_LAND=1 TRACE_BITS=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1"
tags="$*"
[ -z "$tags" ] && tags="a3 b3 af4 bf4 ah4 bh4 a4 b4 a5 b5 ag5 bg5 ac4 bc4 ac5 bc5 an5 bn5"
for tag in $tags; do
  case $tag in
    a*) X="NONE22=1" ;;
    b*) X="EASE_FULL=1" ;;
  esac
  groups="b5 b6 b9 b12 b20 b21 b21w b21x"
  case $tag in
    ?3) Y="HEADROOM_ON_OWN_TOP=1 WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1" ;;
    ?f4) Y="HEADROOM_ON_OWN_TOP=1 WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1" ;;
    ?h4) Y="WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1" ;;
    ?4) Y="WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1" ;;
    ?5) Y="WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
    ?g5) Y="HEADROOM_ON_OWN_TOP=1 WISH_CAP=1 PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
    ?c4) Y="PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1"; groups="b6" ;;
    ?c5) Y="PULL_KEEP=1 STALL_FIX=1 FLOOR_CROSS=1 STALL_SHAPE=1"; groups="b6" ;;
    ?n5) Y="WISH_CAP=1 PULL_KEEP=1 FLOOR_CROSS=1 STALL_SHAPE=1" ;;
    *) echo "unknown tag $tag"; exit 1 ;;
  esac
  for g in $groups; do
    env $F0 $X $Y "$B" 3a $g > "$D/out-$tag-$g.txt" 2> "$D/err-$tag-$g.txt"
    grep -E '^(S|T|P)( |$)' "$D/err-$tag-$g.txt" | sed -e 's/^S .*/S/' > "$D/trace-$tag-$g.txt"
    grep -E '^(Q|P) ' "$D/err-$tag-$g.txt" > "$D/qtrace-$tag-$g.txt"
    grep -E '^(H23|P) ' "$D/err-$tag-$g.txt" > "$D/htrace-$tag-$g.txt"
    grep -E '^C(21|21S|22|23)? ' "$D/err-$tag-$g.txt" > "$D/cnt-$tag-$g.txt"
    grep -vE '^(S|T|P|Q|C|C21|C21S|C22|C23|H23)( |$)' "$D/err-$tag-$g.txt" | head -5
    rm -f "$D/err-$tag-$g.txt"
  done
  echo "$tag done"
done
