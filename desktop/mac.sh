#!/bin/sh
# On a Mac: seals the program with a local (free) signature and packs it into a .dmg. Use: mac.sh ZIP_FROM_BUILD OUT.dmg
set -e
t=$(mktemp -d); ditto -x -k "$1" "$t"; top="$t/BLAST MANIA"; app="$top/BLAST MANIA.app"
codesign --force --deep --sign - "$app"; codesign --verify --deep --strict "$app"
mkdir "$t/dmg"; mv "$app" "$t/dmg/"; cp "$top/README.txt" "$t/dmg/README.txt"; ln -s /Applications "$t/dmg/Applications"
for i in 1 2 3; do hdiutil create -quiet -ov -volname "BLAST MANIA" -srcfolder "$t/dmg" -fs HFS+ -format UDZO "$2" && break; sleep 5; done
hdiutil verify -quiet "$2"; rm -rf "$t"
