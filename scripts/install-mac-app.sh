#!/bin/sh
# Installs the Tauri-built Agent Creator.app into /Applications (or ~/Applications when
# /Applications is not writable), replacing the old copy, and registers it
# with Launch Services and Spotlight so it shows up in search right away.
# Prints the installed path on the last line. Usage: npm run install:app
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BUILT="$ROOT/src-tauri/target/release/bundle/macos/Agent Creator.app"
LSREGISTER="/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister"

[ -d "$BUILT" ] || { echo "install-mac-app: no build at $BUILT (run npm run build:app)" >&2; exit 1; }

DEST_DIR="/Applications"
if [ ! -w "$DEST_DIR" ]; then
  DEST_DIR="$HOME/Applications"
  mkdir -p "$DEST_DIR"
fi
DEST="$DEST_DIR/Agent Creator.app"

# A running old copy would keep serving the old page: `open` only brings it
# forward. Quit it (its server goes with it) and wait until it is gone.
EXECUTABLE="Agent Creator.app/Contents/MacOS/Agent Creator"
if pgrep -f "$EXECUTABLE" >/dev/null; then
  osascript -e 'quit app id "app.agent-creator"' >/dev/null 2>&1 || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    pgrep -f "$EXECUTABLE" >/dev/null || break
    sleep 0.5
  done
  pkill -f "$EXECUTABLE" || true
fi

# Copy straight to the final name: Spotlight types a folder by the name it
# first sees, so a copy renamed from "X.app.new" stays a plain folder.
rm -rf "$DEST"
ditto "$BUILT" "$DEST"

"$LSREGISTER" -f "$DEST" || echo "install-mac-app: lsregister failed for $DEST" >&2
mdimport "$DEST" || echo "install-mac-app: mdimport failed for $DEST" >&2

echo "$DEST"
