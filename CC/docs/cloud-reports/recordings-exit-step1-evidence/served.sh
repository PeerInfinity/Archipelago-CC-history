#!/bin/bash
# The served files = main: this slice's frontend source files, one per 2 s, against main's bytes; then the bundle holds the change.
cd ~/CC/Archipelago-CC-wt-recordings-exit-step1 || exit 1
M=${1:?main sha}; BASE=https://peerinfinity.github.io/Archipelago-CC/; T=$(mktemp -d); same=0; diff=0
FILES=$(git diff --name-only a82874375f 93a57d053a -- frontend | grep -v '\.test\.js$' | grep -v '/tests/'); [ -n "$FILES" ] || { echo "empty list"; exit 1; }
for f in $FILES; do
  code=$(curl -s -o "$T/served" -w '%{http_code}' "$BASE${f#frontend/}")
  if [ "$code" = 200 ] && git show "$M:$f" | cmp -s - "$T/served"; then same=$((same+1)); echo "same  $f"; else diff=$((diff+1)); echo "DIFF  $f ($code)"; fi; sleep 2
done
code=$(curl -s -o "$T/bundle.js" -w '%{http_code}' "${BASE}dist/bundle.js"); echo "bundle $code"
for w in stoppedPlayback "Record next time" _endWalkOfTheRoomLeft; do grep -aqF "$w" "$T/bundle.js" && echo "bundle holds $w" || { diff=$((diff+1)); echo "bundle LACKS $w"; }; done
echo "served = main: $same same, $diff different"; [ "$diff" = 0 ]
