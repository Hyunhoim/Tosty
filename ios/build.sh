#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
xcodebuild -project Tosty.xcodeproj -scheme Tosty -configuration Release -destination 'generic/platform=iOS' -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
cd build
app=Build/Products/Release-iphoneos/Tosty.app
test -s "$app/Tosty"
test -s "$app/index.html"
test -s "$app/content/practice/questions.js"
test -s "$app/ui/app.js"
xcrun lipo "$app/Tosty" -verify_arch arm64
mkdir -p Payload
ditto "$app" Payload/Tosty.app
ditto -c -k --keepParent Payload Tosty-unsigned.ipa
unzip -tq Tosty-unsigned.ipa
