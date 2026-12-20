#!/usr/bin/env bash
# ساخت مدل سه‌بعدی با Sculta و کپی GLB به پروژه‌ی HyperFrames
# استفاده:  scripts/build-model.sh [models/<name>.sculta]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="${1:-$ROOT/models/hero.sculta}"
NAME="$(basename "$SRC" .sculta)"
OUT="$ROOT/models/out"
STUDIO_MODELS="$ROOT/studio/assets/models"

export PATH="$HOME/.local/bin:$PATH"
SCULTA="$(command -v sculta || true)"
if [ -z "$SCULTA" ]; then
  echo "sculta پیدا نشد. نصب: curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh | sh"
  exit 1
fi

mkdir -p "$OUT" "$STUDIO_MODELS"
echo "▶ Sculta: $NAME"
"$SCULTA" eval --strict --critique --scene \
  --out "$OUT/$NAME.glb" \
  --render "$OUT/$NAME.png" --size 900 --view iso \
  --draw "$OUT/$NAME.svg" \
  "$SRC"

cp "$OUT/$NAME.glb" "$STUDIO_MODELS/$NAME.glb"
echo "✓ $OUT/$NAME.glb  →  $STUDIO_MODELS/$NAME.glb"
