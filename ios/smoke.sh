#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
device=$(xcrun simctl list devices available -j | python3 -c 'import json,sys; print(next(d["udid"] for k,ds in json.load(sys.stdin)["devices"].items() if ".iOS-" in k for d in ds if d["name"].startswith("iPhone")))')
xcrun simctl bootstatus "$device" -b &
boot=$!
xcodebuild -project Tosty.xcodeproj -scheme Tosty -configuration Debug -destination "id=$device" -derivedDataPath build build
wait "$boot"
xcrun simctl install "$device" build/Build/Products/Debug-iphonesimulator/Tosty.app
xcrun simctl launch "$device" kr.tosty.study --smoke
marker="$(xcrun simctl get_app_container "$device" kr.tosty.study data)/Documents/launch.txt"
for i in {1..60}; do
  if test -s "$marker"; then break; fi
  sleep 1
done
xcrun simctl io "$device" screenshot build/preview.png
grep -q ready "$marker"
