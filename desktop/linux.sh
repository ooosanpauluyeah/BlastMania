#!/bin/sh
# Starts the game. Some systems (Ubuntu 24 and newer) do not let unpacked programs build Chromium's sandbox;
# there it runs without one. The game shows only its own files and never goes online.
# The installed package (.deb) has the sandbox set up by the system.
here=$(dirname "$(readlink -f "$0")")
if [ -u "$here/chrome-sandbox" ] && [ "$(stat -c %u "$here/chrome-sandbox")" = 0 ]; then exec "$here/blast-mania.bin" "$@"; fi
closed=$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)
open=$(cat /proc/sys/kernel/unprivileged_userns_clone 2>/dev/null)
if [ "$closed" = 1 ] || [ "$open" = 0 ]; then exec "$here/blast-mania.bin" --no-sandbox "$@"; fi
exec "$here/blast-mania.bin" "$@"
