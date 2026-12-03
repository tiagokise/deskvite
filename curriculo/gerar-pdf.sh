#!/bin/sh
# Gera public/curriculo.pdf a partir de curriculo/curriculo.html (Google Chrome no macOS).
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE="$(mktemp -d)"
"$CHROME" --headless=new --disable-gpu --user-data-dir="$PROFILE" \
  --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf="$PWD/public/curriculo.pdf" "file://$PWD/curriculo/curriculo.html"
rm -rf "$PROFILE"
echo "public/curriculo.pdf atualizado"
