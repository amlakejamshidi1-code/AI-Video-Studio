#!/usr/bin/env bash
# ============================================================
#  نصب کامل پروژه برای ماشین/ایجنت جدید
#  استفاده:  bash scripts/setup.sh
#  این اسکریپت همه‌چیز را نصب و بررسی می‌کند؛ چند بار اجرا کردنش بی‌خطر است.
#  جزئیات هر مرحله: docs/AGENT-SETUP.md
# ============================================================
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
export PATH="$HOME/.local/bin:$PATH"

HF="hyperframes@0.10.56"   # نسخه‌ی پین‌شده‌ی HyperFrames (با package.json یکی است)
ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
fail() { printf '  \033[31m✗\033[0m %s\n' "$*"; }
step() { printf '\n\033[1m▶ %s\033[0m\n' "$*"; }

MISSING_CRITICAL=0
MISSING_OPTIONAL=0

# ---------- ۱) پیش‌نیازهای سیستمی ----------
step "۱/۶ بررسی پیش‌نیازها"

if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed 's/^v//' | cut -d. -f1)"
  if [ "${NODE_MAJOR:-0}" -ge 22 ]; then ok "Node $(node -v)"; else warn "Node $(node -v) — نسخه‌ی ۲۲ یا بالاتر لازم است (collector از fetch داخلی و fs.glob استفاده می‌کند)"; MISSING_CRITICAL=1; fi
else
  fail "Node.js نصب نیست — نسخه‌ی ۲۲+ نصب کن (nvm یا https://nodejs.org)"; MISSING_CRITICAL=1
fi

if command -v ffmpeg >/dev/null 2>&1 && command -v ffprobe >/dev/null 2>&1; then
  ok "ffmpeg $(ffmpeg -version | head -1 | awk '{print $3}')"
else
  fail "ffmpeg/ffprobe نصب نیست — Ubuntu/Debian: sudo apt install ffmpeg ، macOS: brew install ffmpeg"; MISSING_CRITICAL=1
fi

if command -v git >/dev/null 2>&1; then ok "git $(git --version | awk '{print $3}')"; else warn "git نصب نیست"; MISSING_OPTIONAL=1; fi
if command -v curl >/dev/null 2>&1; then ok "curl"; else warn "curl نصب نیست (برای نصب Sculta لازم است)"; MISSING_OPTIONAL=1; fi
if command -v python3 >/dev/null 2>&1; then ok "python3 $(python3 --version 2>&1 | awk '{print $2}')"; else warn "python3 نصب نیست (اختیاری؛ برای اسکریپت‌های کمک و مسیر C++)"; fi
if command -v clang++ >/dev/null 2>&1; then
  ok "clang++ $(clang++ --version | head -1)"
elif command -v g++ >/dev/null 2>&1; then
  ok "g++ $(g++ --version | head -1) — برای مسیر C++ کافی است (scripts/cpp-style.sh خودش شیم clang++ می‌سازد)"
else
  warn "کامپایلر C++20 نیست (فقط برای مسیر C++ 3D Styles لازم است: sudo apt install clang یا g++)"
fi
if command -v uv >/dev/null 2>&1; then ok "uv (اختیاری؛ ابزارهای اسکیل media-use)"; else warn "uv نصب نیست (اختیاری — اگر ویدیوهای بعدی موزیک/صدا/تولید رسانه خواستند: curl -LsSf https://astral.sh/uv/install.sh | sh)"; fi
if command -v gh >/dev/null 2>&1; then ok "gh CLI (اختیاری؛ برای push/share)"; else warn "gh CLI نصب نیست (اختیاری)"; fi

# ---------- ۲) Sculta (ساخت مدل سه‌بعدی) ----------
step "۲/۶ Sculta CLI"
if command -v sculta >/dev/null 2>&1; then
  ok "sculta موجود است: $(command -v sculta)"
else
  echo "  نصب Sculta..."
  if curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh | sh; then
    export PATH="$HOME/.local/bin:$PATH"
    if command -v sculta >/dev/null 2>&1; then ok "sculta نصب شد"; else warn "نصب Sculta تمام نشد — دستی نصب کن (docs/AGENT-SETUP.md)"; MISSING_CRITICAL=1; fi
  else
    fail "نصب خودکار Sculta نشد — راهنمای دستی در docs/AGENT-SETUP.md"; MISSING_CRITICAL=1
  fi
fi

# ---------- ۳) اسکیل‌های سراسری HyperFrames ----------
step "۳/۶ اسکیل‌های HyperFrames (سراسری: ~/.agents/skills و ~/.claude/skills)"
if npx --yes "$HF" skills >/tmp/setup-hf-skills.log 2>&1; then
  ok "اسکیل‌های HyperFrames نصب/به‌روز شدند (hyperframes, hyperframes-cli, hyperframes-registry, media-use, ...)"
else
  warn "نصب اسکیل‌های HyperFrames خطا داد — خروجی: /tmp/setup-hf-skills.log"
  tail -5 /tmp/setup-hf-skills.log | sed 's/^/    /'
  MISSING_CRITICAL=1
fi

# ---------- ۴) اسکیل‌های پروژه (از روی skills-lock.json) ----------
step "۴/۶ اسکیل‌های پروژه (gsap ×8، sculta، video-shotcraft، code-to-video-cpp) از skills-lock.json"
if [ -f skills-lock.json ]; then
  if npx --yes skills install -y >/tmp/setup-skills.log 2>&1; then
    ok "اسکیل‌های پروژه در .agents/skills و .claude/skills آماده‌اند"
  else
    warn "نصب خودکار با skills-lock.json خطا داد؛ تلاش با دستورهای جایگزین..."
    tail -6 /tmp/setup-skills.log | sed 's/^/    /'
    npx --yes skills add greensock/gsap-skills --skill '*' --agent '*' -y >/tmp/setup-skills2.log 2>&1 || true
    npx --yes skills add wrong-nebula/sculta --skill sculta --agent '*' -y >>/tmp/setup-skills2.log 2>&1 || true
    npx --yes skills add Vincentwei1021/video-shotcraft --skill video-shotcraft --agent '*' -y >>/tmp/setup-skills2.log 2>&1 || true
    npx --yes skills add petergpt/cpp-3d-styles --skill code-to-video-cpp --agent '*' -y >>/tmp/setup-skills2.log 2>&1 || true
    rm -rf agent
    if [ -d .agents/skills/gsap-core ] && [ -d .agents/skills/sculta ]; then ok "اسکیل‌های پروژه با add نصب شدند"; else warn "اسکیل‌های پروژه کامل نصب نشدند — docs/AGENT-SETUP.md را ببین"; fi
    [ -f .agents/skills/code-to-video-cpp/scripts/styles.py ] || warn "اسکیل code-to-video-cpp نصب نشد (مسیر C++) — دستی: npx --yes skills add petergpt/cpp-3d-styles --skill code-to-video-cpp --agent '*' -y"
  fi
else
  warn "skills-lock.json پیدا نشد"
fi

# ---------- ۵) گرم‌کردن HyperFrames (دانلود Chrome headless + بررسی صحنه) ----------
step "۵/۶ HyperFrames (بار اول chrome-headless-shell دانلود می‌شود)"
if bash -c 'cd studio && npx --yes '"$HF"' check --json > /tmp/setup-check.json 2>&1'; then
  node -e '
    const fs=require("fs"); const t=fs.readFileSync("/tmp/setup-check.json","utf8");
    try { const d=JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}")+1));
      if (d.ok) console.log("  ✓ check صحنه: بدون خطا");
      else { console.log("  ! check صحنه خطا دارد — پایین را ببین"); }
    } catch(e){ console.log("  (خروجی check خوانده نشد — /tmp/setup-check.json)"); }
  '
else
  warn "hyperframes check اجرا نشد — احتمالاً دانلود Chrome headless یا شبکه؛ با اینترنت دوباره اجرا کن"
  tail -5 /tmp/setup-check.json 2>/dev/null | sed 's/^/    /'
fi

# ---------- ۶) خلاصه ----------
step "۶/۶ خلاصه"
[ -f studio/assets/models/rabies.glb ] && [ -f studio/assets/models/vial.glb ] && ok "مدل‌های GLB صحنه موجودند (rabies, vial)" || warn "GLBهای صحنه کم‌اند — bash scripts/build-model.sh models/rabies.sculta و models/vial.sculta"
[ -d studio/assets/vendor/three ] && ok "Three.js آفلاین (vendor) موجود است" || warn "studio/assets/vendor/three پیدا نشد"
[ -f .mcp.json ] && ok "MCP اسکالتا ثبت شده (.mcp.json برای Claude Code، opencode.json برای OpenCode)" || warn ".mcp.json نیست"
[ -f .agents/skills/code-to-video-cpp/scripts/styles.py ] && ok "مسیر C++ آماده است (اسکیل code-to-video-cpp) — bash scripts/cpp-style.sh find \"wet night\"" || warn "اسکیل code-to-video-cpp نصب نیست — npx --yes skills install -y را دوباره بزن"

echo
if [ "$MISSING_CRITICAL" -eq 0 ]; then
  echo "✅ نصب کامل است. قدم بعدی: AGENTS.md را بخوان، بعد npm run check و npm run snap را بزن و فریم‌ها را ببین."
else
  echo "⚠️  چند مورد حیاتی نصب نشد (بالا با ✗ مشخص شده). بعد از رفع، دوباره: bash scripts/setup.sh"
fi
exit 0
