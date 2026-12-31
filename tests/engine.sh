#!/bin/sh
# run the engine tests in six parallel parts (one per number of training days)
cd "$(dirname "$0")/.." || exit 1
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
for d in 1 2 3 4 5 6; do ( "$J" tests/engine.js -- $d > "${TMPDIR:-/tmp}/calibrated-test-$d.$$" 2>&1; echo "part $d: $(tail -1 "${TMPDIR:-/tmp}/calibrated-test-$d.$$")"; grep -m 5 FAIL "${TMPDIR:-/tmp}/calibrated-test-$d.$$"; rm -f "${TMPDIR:-/tmp}/calibrated-test-$d.$$" ) & done; wait
