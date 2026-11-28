#!/bin/sh
# rust-reviewer block 22: every tag's text outputs and counters into the notes folder.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
for t in a0 a1 a2 a3 b0 b1 b2 b3; do
  cp "$D"/out-$t-*.txt "$D"/cnt-$t-*.txt "$K/"
done
ls "$K" | wc -l
