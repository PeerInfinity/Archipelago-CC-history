#!/bin/bash
# The served files = main: the slice's frontend source files, one per 2 s, against main's bytes; then the bundle holds the cure.
cd ~/CC/Archipelago-CC-wt-maze-record-exit1 || exit 1
M=${1:?main sha}; BASE=https://peerinfinity.github.io/Archipelago-CC/; T=$(mktemp -d); same=0; diff=0; git fetch -q origin
for f in $(git diff --name-only 60a678a8f5 3cbb23a0dd -- frontend | grep -v '\.test\.js$' | grep -v '/tests/'); do
  code=$(curl -s -o "$T/served" -w '%{http_code}' "$BASE${f#frontend/}")
  if [ "$code" = 200 ] && git show "$M:$f" | cmp -s - "$T/served"; then same=$((same+1)); echo "same  $f"; else diff=$((diff+1)); echo "DIFF  $f ($code)"; fi; sleep 2
done
code=$(curl -s -o "$T/bundle.js" -w '%{http_code}' "${BASE}dist/bundle.js"); echo "bundle $code"
for w in recordingNotSaved recordingNotSavedWhy _advanceWalkedEntry; do grep -aq "$w" "$T/bundle.js" && echo "bundle holds $w" || { diff=$((diff+1)); echo "bundle LACKS $w"; }; done
echo "served = main: $same same, $diff different"; [ "$diff" = 0 ]
