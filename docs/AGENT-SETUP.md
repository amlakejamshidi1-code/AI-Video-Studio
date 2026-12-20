# نصب و راه‌اندازی برای ایجنت جدید (Agent Setup)

این پروژه یک **خط تولید ویدیوی کدمحور** است: مدل سه‌بعدی با Sculta ساخته می‌شود، با Three.js + GSAP در HTML انیمیت می‌شود و HyperFrames آن را فریم‌به‌فریم به MP4 رندر می‌کند. هیچ Blender/After Effects لازم نیست.

اگر تو یک ایجنت هستی و این ریپو را تازه clone کرده‌ای، این فایل را کامل بخوان و بعد `AGENTS.md` را. قدم‌به‌قدم:

```bash
git clone https://github.com/amlakejamshidi1-code/AI-Video-Studio.git
cd AI-Video-Studio
bash scripts/setup.sh      # همه‌ی پیش‌نیازها و اسکیل‌ها را نصب و بررسی می‌کند
```

بعد از موفقیت setup، این‌ها را بزن تا مطمئن شوی همه‌چیز کار می‌کند:

```bash
npm run check    # باید ok:true باشد (فقط هشدار film_silent طبیعی است چون ویدیو فعلاً بی‌صداست)
npm run snap     # اسنپ‌شات فریم‌ها در 2، 7، 16، 28، 33 ثانیه — فریم‌ها را نگاه کن
```

---

## ۱) پیش‌نیازهای سیستمی

| ابزار | نسخه/نقش | اگر نصب نبود |
|---|---|---|
| **Node.js ≥ 22** | اجرای collector و ابزارهای npx؛ جمع‌کننده از `fetch` داخلی و `fs.glob` استفاده می‌کند | از nodejs.org یا `nvm install 22` |
| **ffmpeg + ffprobe** | پوستر ویدیو، بررسی MP4، ابزارهای صوتی/تصویری اسکیل‌ها | Ubuntu/Debian: `sudo apt install ffmpeg` · macOS: `brew install ffmpeg` |
| **git** | نسخه‌بندی | `sudo apt install git` |
| **curl** | نصب Sculta | معمولاً هست |
| **python3** | اختیاری (اسکریپت‌های کمک) | معمولاً هست |
| **uv** | اختیاری؛ ابزارهای رسانه‌ای اسکیل `media-use` (تولید موزیک/SFX/تصویر) | `curl -LsSf https://astral.sh/uv/install.sh \| sh` |
| **gh CLI** | اختیاری؛ push/share | https://cli.github.com |
| **کامپایلر C++20** | فقط برای مسیر دوم (C++ 3D Styles)؛ `clang++` (یا `g++` — wrapper شیم می‌سازد) | Ubuntu/Debian: `sudo apt install clang` یا `g++` · macOS: `xcode-select --install` / `brew install llvm` |
| **Python 3.9+** | فقط برای مسیر دوم (اسکریپت `styles.py`، بدون کتابخانه‌ی اضافه) | معمولاً هست |

**Chrome لازم نیست نصب کنی:** HyperFrames در اولین اجرا خودش `chrome-headless-shell` را در `~/.cache/puppeteer` دانلود می‌کند.

## ۲) ابزارها و کتابخانه‌ها (چه چیزی درباره‌شان بدانی)

| ابزار | نسخه‌ی پین‌شده | از کجا | نقش |
|---|---|---|---|
| **Sculta** | CLI `sculta` (+ `sculta-mcp`) | `curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh \| sh` → در `~/.local/bin` | زبان Sculta-Pipe؛ `models/*.sculta` → GLB + PNG + SVG. در `scripts/build-model.sh` صدا زده می‌شود. |
| **HyperFrames** | `hyperframes@0.10.56` (در `package.json` و `scripts/*.sh` پین شده) | `npx --yes hyperframes@0.10.56 ...` | رندر HTML → MP4، `check`، `snapshot`، `preview`. |
| **Three.js** | 0.180 (vendored، آفلاین) | `studio/assets/vendor/three/` | نمایش GLB در صحنه؛ import map در `studio/index.html` به همین مسیر اشاره دارد. |
| **GSAP** | 3.15 (از CDN jsdelivr در `index.html`) | — | تایم‌لاین DOM؛ باید در `window.__timelines["main"]` ثبت شود. |
| **gsap-skills ×8** | commit `aed9cfd` | `greensock/gsap-skills` | راهنمای GSAP (core, timeline, plugins, ...). |
| **video-shotcraft** | commit `94b1378` | `Vincentwei1021/video-shotcraft` | مسیر موازی/اختیاری پروموی محصول با Remotion. |
| **code-to-video-cpp** | commit `839fc73` | `petergpt/cpp-3d-styles` (MIT) | مسیر دوم: کتابخانه‌ی ۶۳۰ سبک سه‌بعدی با C++20 (رندر CPU) + اسکیل. ~۵۵ مگابایت. راهنما: `docs/CPP-STYLES.md`. |
| **daily collector** | Node خالص، بدون وابستگی | `content/collect.mjs` | جمع‌آوری سوژه‌های ترند روزانه. |

## ۳) نصب دستی (اگر setup.sh را نمی‌خواهی یا جایی گیر کرد)

### الف) اسکیل‌های سراسری HyperFrames (در `~/.agents/skills` و `~/.claude/skills`)

```bash
npx --yes hyperframes@0.10.56 skills      # نصب ست هسته: hyperframes, hyperframes-cli, hyperframes-registry, media-use
npx --yes hyperframes@0.10.56 skills check
```

اسکیل‌های on-demand (فقط اگر لازم شد): `npx --yes hyperframes@0.10.56 skills update figma slideshow remotion-to-hyperframes agent-wrapped`.

### ب) اسکیل‌های پروژه (در `.agents/skills/` و لینک‌های `.claude/skills/`)

فایل `skills-lock.json` نسخه‌ی دقیق را نگه می‌دارد (این پوشه‌ها در گیت ignore شده‌اند و با یک دستور برمی‌گردند):

```bash
npx --yes skills install -y
```

اگر این دستور کار نکرد، تک‌تک نصب کن:

```bash
npx --yes skills add greensock/gsap-skills --skill '*' --agent '*' -y
npx --yes skills add wrong-nebula/sculta --skill sculta --agent '*' -y
npx --yes skills add Vincentwei1021/video-shotcraft --skill video-shotcraft --agent '*' -y
npx --yes skills add petergpt/cpp-3d-styles --skill code-to-video-cpp --agent '*' -y
```

> اسکیل‌ها در `.agents/skills/` هستند و `.claude/skills/*` لینک نمادین به آن‌هاست. ابزار `skills` از skills.sh است و هم برای Claude Code، OpenCode، Codex و بقیه ایجنت‌ها لینک می‌سازد. اگر ایجنت تو پوشه‌ی دیگری می‌خواند (مثلاً `.codex/skills`)، با `--agent` همان را بده.

### ج) Sculta

```bash
curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/scripts/install.sh | sh
sculta --version     # باید در ~/.local/bin/sculta باشد
# تست سریع: bash scripts/build-model.sh models/hero.sculta
```

`sculta` هم CLI است و هم MCP server. این ریپو MCP را از قبل ثبت کرده:

- `.mcp.json` (Claude Code): `npx -y -p sculta-3d sculta-mcp`
- `opencode.json` (OpenCode): همان

اگر ایجنت تو MCP را از فایل دیگری می‌خواند، همین بلوک را کپی کن.

### د) اتصال به ایجنت‌های مختلف

| ایجنت | دستورالعمل پروژه را خودکار می‌خواند از | نکته |
|---|---|---|
| Claude Code | `CLAUDE.md` (به `AGENTS.md` ارجاع می‌دهد) | `studio/CLAUDE.md` هم تنظیمات HyperFrames را دارد |
| OpenCode / Codex / Cursor / بقیه | `AGENTS.md` در ریشه | `studio/AGENTS.md` هم قوانین HyperFrames است |
| هر ایجنت دیگر | به او بگو: «`AGENTS.md` و `docs/AGENT-SETUP.md` را بخوان» | همه‌ی دانش لازم همان‌جاست |

## ۴) چک سلامت (باید همه پاس شوند)

```bash
cd studio && npx --yes hyperframes@0.10.56 check --json --safe-zone reels   # ok:true — فقط film_silent/audio_none مجاز است
cd .. && node content/collect.mjs --date 2026-12-20 --no-seen | tail -3    # collector کار می‌کند
npm run snap                                                               # فریم‌ها را با Read نگاه کن
```

- خطاهای `line_unread`، `text_below_floor`، overlap یا `font_family_without_font_face` را صفر کن.
- برای فونت جدید، فایل woff2 را در `studio/assets/fonts/` بگذار و `@font-face` محلی تعریف کن (فونت‌های فعلی: Archivo Black، Inter، JetBrains Mono، Outfit، Space Mono، Montserrat از کش HyperFrames + Playfair Display / Anton / Space Grotesk / Rubik / Press Start 2P / VT323 محلی).

## ۵) بعد از نصب، از کجا شروع کنم؟

1. **`AGENTS.md` را بخوان** — نقشه‌ی پوشه‌ها، قوانین صحنه (HyperFrames/GSAP/Three.js)، ناحیه‌ی امن ریلز و جریان کار ساخت ویدیو.
2. **`content/idea-guide.md`** — نیچ و فرمت ایده‌ها.
3. **`docs/CPP-STYLES.md`** — مسیر دوم: انیمیشن سه‌بعدی با C++ (کتابخانه‌ی ۶۳۰ سبک، دستور `bash scripts/cpp-style.sh ...`).
4. **`content/style-guide.md`** — ۹ سبک انیمیشن مرجع (HD-2D، Cel-Shaded 3D، Next-Gen Realistic، Claymation، Voxel World، Arcade Vector، 8-Bit Console، 90s Low-Poly، Green LCD Handheld) + کتابخانه‌ی افکت `studio/assets/stylefx.js`. برای هر ویدیوی جدید یک سبک انتخاب کن.
5. **`content/published.md`** — چه ویدیوهایی ساخته شده‌اند تا موضوع را تکرار نکنی.
6. **وضعیت فعلی:** `studio/index.html` + `studio/assets/scene.js` ویدیوی «The Most Terrifying Virus on Earth» (هاری، ۳۹ ثانیه، بی‌صدا، ۱۰۸۰×۱۹۲۰) است؛ خروجی `renders/rabies.mp4` و مدل‌ها `models/rabies.sculta` و `models/vial.sculta`.

## ۶) جاب روزانه‌ی ترند (اختیاری، مخصوص میزبان تو)

این ریپو فقط **متن پرامپت جاب** را دارد: `content/daily-job-prompt.md`. جاب با cron `0 4 * * *` و منطقه‌ی زمانی `Asia/Tehran` اجرا می‌شود، ۵ ایده در `content/ideas/YYYY-MM-DD.md` می‌نویسد و **بدون تایید کاربر («تایید ایده‌ی شماره N») هیچ مدلی/صحنه‌ای/رندری نمی‌سازد**.

- در Freecode (همان میزبانی که پروژه ساخته شد): ابزار automation با نوع prompt/cron.
- در Claude Code / Codex / هر ایجنت: از سیستم cron یا scheduled task خودت استفاده کن و متن `content/daily-job-prompt.md` را به‌عنوان پرامپت بگذار.
- اجرای دستی: `npm run trends`.

## ۷) عیب‌یابی

| مشکل | راه‌حل |
|---|---|
| `sculta پیدا نشد` | `export PATH="$HOME/.local/bin:$PATH"` و دوباره `bash scripts/build-model.sh ...` |
| رندر می‌گوید Chrome نیست | `cd studio && npx --yes hyperframes@0.10.56 check` را بزن تا `chrome-headless-shell` دانلود شود (نیاز به اینترنت) |
| رندر کند/TIMEOUT در BeginFrame | ARGهای `--workers 2` یا `--concurrency=1` را به `bash scripts/render.sh <name> -- --workers 2` بده؛ روی این ماشین ۳۹ ثانیه ۱۰۸۰p حدود ۴ دقیقه طول کشید |
| `clang++: command not found` در مطالعه‌ی C++ | با wrapper اجرا کن (`bash scripts/cpp-style.sh run <dir> ...` — خودش شیم `clang++` → `g++` می‌سازد) یا `sudo apt install clang` |
| `multiple_root_compositions` در check | فقط یک HTML با `data-composition-id` در `studio/` بگذار؛ فایل‌های تستی را جای دیگری ببر |
| خطای `font_family_without_font_face` | فونت را محلی در `studio/assets/fonts/` بگذار و `@font-face` اضافه کن (فونت گوگل اگر در کش HyperFrames باشد خودکار resolve می‌شود؛ برای سبک‌های ۹گانه فونت‌ها از قبل محلی‌اند) |
| متن بیرون ناحیه‌ی امن ریلز | ناحیه‌ی امن: x ۱۲۰..۸۸۸ و y ۲۸۸..۱۲۴۸؛ `npx hyperframes check --safe-zone reels` |
| Reddit/NASA APOD در collector خالی است | این شبکه آن‌ها را نمی‌دهد؛ منبع جدید فقط اگر بدون کلید و مطمئن بود اضافه کن |

## ۸) قواعد محتوایی و حقوقی (مهم برای ریپوی عمومی)

- فکت‌های عددی را چک و منبع‌دار کن (WHO، مقالات PMC، ...). آمار و نقاط عطف را از خودت نساز.
- ویدیو/عکس دیگران را در رندر استفاده نکن؛ تصاویر مرجع (پوشه‌ی `uploads/` در گیت نیست) فقط برای یادگیری سبک‌اند.
- خروجی ویدیوها انگلیسی ۹:۱۶ و داخل ناحیه‌ی امن است؛ گزارش به کاربر فارسی و کوتاه.
- فونت‌های محلی: Playfair Display، Anton، Space Grotesk، Rubik، Press Start 2P، VT323 (SIL OFL / Google Fonts) + فونت‌های کش‌شده HyperFrames.
- کد خودمان MIT (`LICENSE`)؛ HyperFrames (Apache-2.0)، Three.js (MIT)، Sculta (GPL-3.0-or-later)، GSAP (لایسنس GreenSock)، video-shotcraft (Apache-2.0؛ Remotion برای تیم‌های بزرگ لایسنس تجاری دارد)، `petergpt/cpp-3d-styles` / `code-to-video-cpp` (MIT، Copyright (c) 2026 petergpt and contributors).
