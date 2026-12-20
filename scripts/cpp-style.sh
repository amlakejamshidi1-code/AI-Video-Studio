#!/usr/bin/env bash
# ============================================================
#  C++ 3D Styles — دسترسی سریع به اسکیل code-to-video-cpp
#  (پوشه‌ی نصب‌شده: .agents/skills/code-to-video-cpp — از skills-lock.json برمی‌گردد)
#
#  استفاده:
#    bash scripts/cpp-style.sh find "rain soaked neon reflections"
#    bash scripts/cpp-style.sh show 503
#    bash scripts/cpp-style.sh code 503
#    bash scripts/cpp-style.sh extract 503 cpp/study-503
#    bash scripts/cpp-style.sh run cpp/study-503 --preview 76
#    bash scripts/cpp-style.sh run cpp/study-503            # کل کلیپ ۶ ثانیه‌ای → clips/126c.mp4
#    bash scripts/cpp-style.sh run cpp/study-503 --help
#
#  زیرساخت C++20 می‌خواهد. اسکریپت‌های خودِ مطالعه clang++ را صدا می‌زنند؛
#  اگر clang++ نباشد، این wrapper یک شبیه‌ساز clang++ → g++ در .cache/cpp-shim می‌سازد
#  و فقط برای همان اجرا جلوی PATH می‌گذارد. راهنما: docs/CPP-STYLES.md
# ============================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILL="$ROOT/.agents/skills/code-to-video-cpp"

if [ ! -f "$SKILL/scripts/styles.py" ]; then
  echo "اسکیل code-to-video-cpp نصب نیست. اول این را بزن:" >&2
  echo "  npx --yes skills install -y" >&2
  exit 1
fi

if [ $# -eq 0 ]; then
  echo "استفاده: bash scripts/cpp-style.sh <find|show|code|sample|extract|run|facets|...> [args]"
  echo "راهنمای کامل: docs/CPP-STYLES.md  —  یا: bash scripts/cpp-style.sh --help"
  exit 0
fi

cmd="$1"; shift

case "$cmd" in
  run)
    dir="${1:-}"; [ -n "$dir" ] && shift
    if [ -z "$dir" ] || [ ! -f "$dir/run.sh" ]; then
      echo "استفاده: bash scripts/cpp-style.sh run <study-dir> [args...]   (مثلاً: bash scripts/cpp-style.sh run cpp/study-503 --preview 76)" >&2
      exit 1
    fi
    if ! command -v clang++ >/dev/null 2>&1 && command -v g++ >/dev/null 2>&1; then
      SHIM="$ROOT/.cache/cpp-shim"
      mkdir -p "$SHIM"
      printf '#!/bin/sh\nexec g++ "$@"\n' > "$SHIM/clang++"
      chmod +x "$SHIM/clang++"
      export PATH="$SHIM:$PATH"
    fi
    exec bash "$dir/run.sh" "$@"
    ;;
  *)
    exec python3 "$SKILL/scripts/styles.py" "$cmd" "$@"
    ;;
esac
