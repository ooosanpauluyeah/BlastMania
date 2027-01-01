#!/bin/sh
# Installs the game from a .dmg as a player would and plays it a little. Use: mac-check.sh FILE.dmg
set -e
hdiutil attach -quiet -nobrowse -mountpoint /tmp/bm "$1"; cp -R "/tmp/bm/BLAST MANIA.app" /Applications/; hdiutil detach -quiet /tmp/bm
codesign --verify --deep --strict "/Applications/BLAST MANIA.app"; echo "::notice::mac $(uname -m) signature is whole"
python3 "$(dirname "$0")/check.py" "/Applications/BLAST MANIA.app/Contents/MacOS/Electron" "$HOME/Library/Application Support/BLAST MANIA"
