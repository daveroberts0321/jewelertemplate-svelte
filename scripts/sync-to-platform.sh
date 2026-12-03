#!/bin/bash
# Copies this template's source into JewelerCloud's storefront, the build the platform deploys
# to every store Worker (storefront/app → Dockerfile → sync-storefronts). Run: npm run sync:platform
#
# Only source files are copied. Dependencies are NOT: when package.json changes here, mirror
# the devDependencies into jewelercloud/storefront/app/package.json and run npm install there.
set -e
TEMPLATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# Default: the sibling JewelerCloud checkout. Override with JEWELERCLOUD_DIR=/path.
PLATFORM_DIR="${JEWELERCLOUD_DIR:-$TEMPLATE_DIR/../simplesaas/jewelercloud}"
TARGET="$PLATFORM_DIR/storefront/app"

[ -d "$TARGET" ] || { echo "No storefront at $TARGET (set JEWELERCLOUD_DIR)"; exit 1; }

# 1. Replace the source tree so deleted template files are removed on the platform too
rm -rf "$TARGET/src"
cp -r "$TEMPLATE_DIR/src" "$TARGET/src"

# 2. Build configuration
cp "$TEMPLATE_DIR/svelte.config.js" "$TEMPLATE_DIR/vite.config.ts" "$TEMPLATE_DIR/tsconfig.json" "$TARGET/"

echo "Synced $TEMPLATE_DIR → $TARGET"
