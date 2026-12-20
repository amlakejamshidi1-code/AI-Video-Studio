#!/usr/bin/env bash
# رندر ویدیو با HyperFrames → renders/<name>.mp4
# استفاده:  scripts/render.sh [name] [-- extra hyperframes render flags]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STUDIO="$ROOT/studio"
NAME="${1:-video-$(date +%Y%m%d-%H%M)}"
shift || true

# اگر نام با -- شروع شده بود، یعنی کاربر فقط فلگ داده
if [[ "$NAME" == --* ]]; then
  set -- "$NAME" "$@"
  NAME="video-$(date +%Y%m%d-%H%M)"
fi

mkdir -p "$ROOT/renders"
cd "$STUDIO"

echo "▶ بررسی سریع (check)..."
npx --yes hyperframes@0.10.56 check --json > /tmp/hyperframes-check.json 2>&1 || true
node -e '
  const fs=require("fs");
  try{
    const t=fs.readFileSync("/tmp/hyperframes-check.json","utf8");
    const d=JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}")+1));
    console.log(d.ok ? "  ✓ check: بدون خطا" : "  ! check: خطا دارد — قبل از رندر npx hyperframes check را ببین");
  }catch(e){ console.log("  (خروجی check خوانده نشد)"); }
'

echo "▶ رندر: renders/$NAME.mp4"
npx --yes hyperframes@0.10.56 render -o "$ROOT/renders/$NAME.mp4" "$@"

# پوستر از ثانیه‌ی ۶ (برای پیش‌نمایش/کاور)
ffmpeg -v error -y -ss 6 -i "$ROOT/renders/$NAME.mp4" -frames:v 1 -q:v 3 "$ROOT/renders/$NAME-poster.jpg" || true
echo "✓ renders/$NAME.mp4"
