#!/usr/bin/env bash
# Scratch (outside git): the 360 runs the advisor agent's ruling asks (E7). Runs the committed heap test of the
# tree whose root is the first argument as CI runs the page's unit tests (`vitest run`, no other flag), as many
# times as the second argument says, one after another. Each run prints its readings and its exit code. It stops
# at the first run that fails. It prints the two files' sha256 before the first run and after the last.
# Writes no file: the caller redirects.
#   bash heap-run-e7.sh /home/user/Shamble-Frontlines/.gate/cs4d-aim-line 360
set -uo pipefail
cd "$1/packages/client" || exit 2
runs="$2"
echo "BEFORE at $(date -u +%H:%M:%S)"
sha256sum src/cast/line-heap.loops.mjs src/cast/line-heap.test.mjs src/cast/cast.ts src/cast/f32.ts src/cast/line.ts src/soldier/rows.ts
for run in $(seq 1 "$runs"); do
  node /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/node_modules/vitest/vitest.mjs run src/cast/line-heap.test.mjs
  code=$?
  echo "RUN $run OF $runs: exit $code at $(date -u +%H:%M:%S)"
  if [ "$code" -ne 0 ]; then
    echo "STOPPED AT RUN $run"
    exit 1
  fi
done
echo "AFTER at $(date -u +%H:%M:%S)"
sha256sum src/cast/line-heap.loops.mjs src/cast/line-heap.test.mjs src/cast/cast.ts src/cast/f32.ts src/cast/line.ts src/soldier/rows.ts
echo "ALL $runs RUNS DONE"
