#!/bin/sh
# Scratch: runs sim's tests in one scratch copy (ws-<x>) into runs/<x>/out.txt and prints the failures and results.
N=/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes
x="$1"
mkdir -p "$N/runs/$x"
cd "$N/ws-$x" || exit 1
CARGO_TARGET_DIR="$N/target" timeout 590 cargo test -p sim --release --locked --offline --no-fail-fast > "$N/runs/$x/out.txt" 2>&1
echo "ws-$x exit $?"
grep -E "^test .*FAILED|^test result|^error(\[|:)" "$N/runs/$x/out.txt"
