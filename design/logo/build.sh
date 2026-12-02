#!/bin/sh
# Re-makes every Agent Creator logo export from the SVG sources.
# Usage: design/logo/build.sh   (from anywhere)
set -e
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"

# The renderer is a build-only tool; fetch it if this checkout lacks it.
if ! (cd "$root" && node -e "require.resolve('@resvg/resvg-js')" >/dev/null 2>&1); then
  (cd "$root" && npm install --no-save --no-audit --no-fund @resvg/resvg-js@2)
fi

node "$here/build.mjs"

# Prefer Apple's own packer when it is there (macOS). build.mjs already wrote
# an equivalent AgentCreator.icns, so this step is optional.
if command -v iconutil >/dev/null 2>&1; then
  iconutil -c icns "$here/.build/AgentCreator.iconset" -o "$here/AgentCreator.icns"
  echo "AgentCreator.icns re-packed with iconutil"
fi
