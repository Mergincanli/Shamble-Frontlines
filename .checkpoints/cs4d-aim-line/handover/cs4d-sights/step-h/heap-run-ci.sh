#!/usr/bin/env bash
# Scratch (outside git): the heap test run as CI runs the page's unit tests (`vitest run`, no flag that shows a
# passing test's output), in the tree named by the first argument. Shows whether a passing run prints its readings.
#   bash heap-run-ci.sh <tree root>
set -u
cd "$1/packages/client" || exit 2
node /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/node_modules/vitest/vitest.mjs run src/cast/line-heap.test.mjs
echo "exit $?"
