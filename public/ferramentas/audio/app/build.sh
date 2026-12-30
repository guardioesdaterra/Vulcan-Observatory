#!/usr/bin/env bash
# Monta dist/ (o que vai para public/ferramentas/audio/app/) a partir do
# upstream Wavacity 0.9.6 + o tema AMOLED do Vulcão.
set -euo pipefail
cd "$(dirname "$0")"

V=0.9.6
WASM=wavacity_${V}_wasm32.30986685.wasm
BASE=https://wavacity.com

mkdir -p upstream site/js site/css site/images
for f in wavacity_${V}_wasm32.js "$WASM" wavacity_${V}.data audioprocessor_${V}.js; do
  [ -s "upstream/$f" ] || curl -fsS -o "upstream/$f" "$BASE/$f"
done
[ -s upstream/css/wavacity_${V}.css ] || curl -fsS -o upstream/css/wavacity_${V}.css "$BASE/css/wavacity_${V}.css"

# 1. tema AMOLED aplicado ao .wasm (mesmo tamanho em bytes)
python3 theme.py "upstream/$WASM" "site/$WASM"

# 2. monta dist/
rm -rf dist
mkdir -p dist/css dist/images
cp site/index.html dist/
cp site/css/wavacity_0.9.6.css dist/css/
cp site/images/*.jpg site/images/*.png dist/images/ 2>/dev/null || cp site/images/loading-screenshot.jpg dist/images/
mkdir -p dist/plugins && cp site/plugins/*.html site/plugins/*.js dist/plugins/ 2>/dev/null || true
cp site/favicon.ico dist/ 2>/dev/null || true
for f in dj-handoff.js coi-serviceworker.js vulcao-chrome.js vulcao-meter.js vulcao-oficina.js; do [ -f "site/$f" ] && cp "site/$f" dist/; done
cp "upstream/wavacity_${V}_wasm32.js" "upstream/wavacity_${V}.data" "upstream/audioprocessor_${V}.js" dist/
cp "site/$WASM" dist/
cp _headers LICENSE.txt NOTICE.md dist/ 2>/dev/null || true

echo "dist/ pronto:"
du -sh dist
