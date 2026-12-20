# AI Video Studio

خط تولید ویدیوی کدمحور برای ریلزهای عمودی: **Sculta** (مدل سه‌بعدی) → **Three.js + GSAP** (صحنه و انیمیشن) → **HyperFrames** (رندر فریم‌به‌فریم) → **MP4**.

بدون Blender، بدون After Effects و بدون نرم‌افزار گرافیکی. همه‌چیز با کد و ایجنت جلو می‌رود؛ ریپو طوری چیده شده که یک ایجنت جدید (Claude Code، Codex، OpenCode، Cursor یا هر ایجنت دیگر) بعد از clone بتواند نصب کند و ادامه‌ی کار را بردارد.

![پوستر ویدیوی «ترسناک‌ترین ویروس جهان»](renders/rabies-poster.jpg)

> **تحویل پروژه:** وضعیت فعلی و چک‌لیست در [`CODEX_HANDOFF.md`](CODEX_HANDOFF.md)، راهنمای اجرا در [OpenMausBot](docs/OPENMAUSBOT.md) و قابلیت‌ها در [رجیستری JSON](content/capabilities.json) آمده‌اند.

## شروع سریع (انسان یا ایجنت)

```bash
git clone https://github.com/amlakejamshidi1-code/AI-Video-Studio.git
cd AI-Video-Studio
bash scripts/setup.sh     # Node/ffmpeg check + Sculta + اسکیل‌های HyperFrames و GSAP و Sculta
npm run check             # باید ok:true باشد (فقط film_silent طبیعی است)
npm run snap              # چند فریم نمونه در 2، 7، 16، 28، 33 ثانیه
npm run render:rabies     # رندر کامل → renders/rabies.mp4
```

> **ایجنت جدید؟** این‌ها را به ترتیب بخوان:
> 1. [`docs/AGENT-SETUP.md`](docs/AGENT-SETUP.md) — نصب ابزارها/اسکیل‌ها/MCP، چک سلامت و عیب‌یابی
> 2. [`AGENTS.md`](AGENTS.md) — نقشه‌ی پروژه، قرارداد صحنه، قواعد و جریان کار ساخت ویدیو
> 3. [`content/idea-guide.md`](content/idea-guide.md) · [`content/style-guide.md`](content/style-guide.md) · [`content/published.md`](content/published.md) · [`content/daily-job-prompt.md`](content/daily-job-prompt.md)

کلود کد همین محتوا را خودکار از `CLAUDE.md` می‌خواند؛ OpenCode/Codex/Cursor از `AGENTS.md` (و در `studio/` از `studio/AGENTS.md`).

## ابزارها و نسخه‌ها

| ابزار | نسخه | نقش |
|---|---|---|
| **Sculta** (CLI + MCP) | نصب از `wrong-nebula/sculta` | زبان Sculta-Pipe؛ `models/*.sculta` → `.glb` + `.png` + `.svg` |
| **HyperFrames** | `0.10.56` (پین‌شده در `package.json` و اسکریپت‌ها) | HTML قابل‌seek → MP4 با Chrome headless + FFmpeg |
| **Three.js** | 0.180 (vendored، آفلاین در `studio/assets/vendor/three/`) | نمایش مدل GLB در صحنه |
| **GSAP** | 3.15 (CDN در `index.html`) | تایم‌لاین DOM و انیمیشن‌ها |
| **Node.js** | ۲۲+ | collector و ابزارها |
| **ffmpeg / ffprobe** | هر نسخه‌ی جدید | پوستر، بررسی ویدیو، ابزارهای صوتی |
| **C++20** (مسیر دوم) | `clang++` (یا `g++` با wrapper) + Python 3.9+ | رندر صحنه‌های سه‌بعدی با کتابخانه‌ی C++ 3D Styles |

### اسکیل‌ها (Skills)

| اسکیل | کجا | برای چه |
|---|---|---|
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use` | سراسری (`~/.agents/skills` و `~/.claude/skills`) | ساخت/ویرایش/رندر ویدیوی HTML، رسانه و صدا |
| `gsap-core`, `gsap-timeline`, `gsap-plugins`, ... (۸ اسکیل رسمی GreenSock) | پروژه (`.agents/skills/`) | نوشتن انیمیشن و تایم‌لاین درست GSAP |
| `sculta` | پروژه | مدل‌سازی سه‌بعدی با Sculta-Pipe |
| `video-shotcraft` | پروژه | پروموی محصول با Remotion (مسیر موازی، اختیاری) |
| `code-to-video-cpp` | پروژه | انیمیشن سه‌بعدی با C++: کتابخانه‌ی ۶۳۰ سبک `petergpt/cpp-3d-styles` (MIT) |

نسخه‌ی دقیق اسکیل‌های پروژه در `skills-lock.json` قفل است و با `npx skills install -y` (در `scripts/setup.sh`) برمی‌گردد. Sculta به‌صورت MCP در `.mcp.json` (Claude Code) و `opencode.json` (OpenCode) ثبت شده است.

## دستورهای روزمره (از ریشه‌ی پروژه)

```bash
npm run model            # ساخت مدل Sculta → models/out/<name>.glb (+ png, svg) و کپی به studio/assets/models
bash scripts/build-model.sh models/rabies.sculta   # مدل مشخص
npm run dev              # پیش‌نمایش زنده در مرورگر (HyperFrames Studio preview)
npm run check            # lint + runtime + layout + contrast + ناحیه‌ی امن ریلز
npm run snap             # عکس‌گرفتن از فریم‌ها در 2، 7، 16، 28 و 33 ثانیه
npm run render:rabies    # رندر کامل → renders/rabies.mp4 (+ پوستر)
bash scripts/render.sh my-name     # رندر با نام دلخواه
npm run trends           # اجرای دستی جمع‌کننده‌ی ترند → content/inbox/
bash scripts/setup.sh    # نصب/بررسی کامل روی ماشین جدید

# مسیر دوم: C++ 3D Styles (اختیاری)
npm run cpp -- find "rain soaked neon reflections"   # جست‌وجوی سبک (۳ پیشنهاد)
bash scripts/cpp-style.sh show 503                   # دستور پخت سبک
bash scripts/cpp-style.sh extract 503 cpp/study-503  # کپی قابل‌ویرایش C++
bash scripts/cpp-style.sh run cpp/study-503 --preview 76   # رندر یک فریم
bash scripts/cpp-style.sh run cpp/study-503          # کلیپ ۶ ثانیه‌ای → clips/126c.mp4
```

## ساخت ویدیو از Storyboard (موتور عمومی اولیه)

برای پروژه‌های جدید، به‌جای ویرایش صحنه‌ی اختصاصی Rabies، یک پروژه‌ی JSON در `content/projects/<project-id>/` بساز و اجرا کن:

```bash
npm run validate:project -- content/projects/sample-motion-001
npm run compile:storyboard -- content/projects/sample-motion-001
cd dist/sample-motion-001
npx --yes hyperframes@0.10.56 check --safe-zone reels
npx --yes hyperframes@0.10.56 snapshot --at 0,5,9
npx --yes hyperframes@0.10.56 render -o ../../renders/sample-motion-001.mp4
```

این MVP از هندسه‌ی procedural (sphere, box, torus, cone, cylinder, icosahedron و torus knot)، مدل‌های GLB، preset/motion دوربین، حرکت‌های پایه‌ی اشیا و captionهای زمان‌بندی‌شده پشتیبانی می‌کند. خروجی مستقل در `dist/<project-id>/` ساخته می‌شود؛ صحنه‌ی Rabies دست‌نخورده می‌ماند. محدودیت‌های نسخه‌ی اول (از جمله نبود صدا، rigging شخصیت و transitionهای پیچیده) در [راهنمای OpenMausBot](docs/OPENMAUSBOT.md) آمده است.

## چه چیزی ساخته شده؟

- **«The Most Terrifying Virus on Earth»** (هاری) — [renders/rabies.mp4](renders/rabies.mp4) · ۳۹ ثانیه · ۱۰۸۰×۱۹۲۰ (۹:۱۶) · ۳۰fps · بی‌صدا.
  ۸ صحنه‌ی متنی انگلیسی + صحنه‌ی سه‌بعدی: ویروس گلوله‌ای (`models/rabies.sculta`)، عصب میلین‌دار و مغز، سفر ویروس در عصب، آمار WHO (۵۹٬۰۰۰ مرگ در سال، ۴۰٪ کودکان زیر ۱۵ سال، ۹۹٪ از گاز سگ)، واکسن (`models/vial.sculta`) و «Zero by 30».
  تایم‌لاین و صحنه: `studio/index.html` + `studio/assets/scene.js` + `studio/assets/render.js`.
- **دموی اولیه‌ی خط تولید** — [renders/demo-hero-reels.mp4](renders/demo-hero-reels.mp4) (۸ ثانیه، `models/hero.sculta`).
- **۹ سبک انیمیشن مرجع** — [`content/style-guide.md`](content/style-guide.md): HD-2D، Cel-Shaded 3D، Next-Gen Realistic، Claymation، Voxel World، Arcade Vector، 8-Bit Console، 90s Low-Poly، Green LCD Handheld؛ با پالت، فونت، افکت و نورپردازی سه‌بعدی + کتابخانه‌ی افکت آماده در `studio/assets/stylefx.js` و فونت‌های محلی در `studio/assets/fonts/`.
- **جاب روزانه‌ی ترند و ایده** — جمع‌کننده‌ی `content/collect.mjs` و پرامپت جاب در `content/daily-job-prompt.md` (ساعت ۴ صبح تهران، cron `0 4 * * *`).

## مسیر دوم: انیمیشن با C++ (C++ 3D Styles)

![فریم ۷۶ از مطالعه‌ی ۵۰۳ «خیابان خیس در شب» رندرشده با C++](docs/cpp-503-preview.webp)

کتابخانه‌ی [`petergpt/cpp-3d-styles`](https://github.com/petergpt/cpp-3d-styles) (لایسنس MIT) ۶۳۰ سبک انیمیشن سه‌بعدی شش‌ثانیه‌ای با **سورس کامل C++20** دارد: هر سبک یک «دستور پخت» (فرم، سطح، نور، اپتیک، زمان‌بندی، فریم تشخیصی) و کدی که صحنه را روی CPU رندر می‌کند (بدون موتور گرافیکی و بدون فایل تصویری؛ خروجی PPM → FFmpeg). ۱۵ فیلم بلندتر (مثل Night Shift) هم در همان ریپو هست.

اسکیل `code-to-video-cpp` در `skills-lock.json` قفل شده و `scripts/setup.sh` نصبش می‌کند؛ خود کتابخانه (~۵۵ مگابایت) در گیت ما کپی نمی‌شود. wrapper ما: `scripts/cpp-style.sh` (یا `npm run cpp -- ...`).

| کار | دستور |
|---|---|
| جست‌وجوی سبک با نشانه‌های بصری | `bash scripts/cpp-style.sh find "wet street night reflections"` |
| دیدن دستور پخت / نقطه‌های ویرایش | `bash scripts/cpp-style.sh show 503` · `code 503` |
| کپی قابل‌ویرایش مطالعه | `bash scripts/cpp-style.sh extract 503 cpp/study-503` |
| رندر یک فریم / کل کلیپ | `bash scripts/cpp-style.sh run cpp/study-503 --preview 76` · `run cpp/study-503` |

**تست‌شده روی همین ماشین:** مطالعه‌ی #503 (خیابان خیس در شب، ترام و بازتاب چراغ) و مثال `examples/wet-enamel` با g++ ۱۵ کامپایل و رندر شدند (تصویر بالا، فریم ۷۶، ۱۰۲۴×۵۷۶). مطالعات `clang++` را صدا می‌زنند؛ wrapper اگر نبود خودش `clang++` → `g++` را در `.cache/cpp-shim/` شیم می‌کند.

**کِی از این مسیر استفاده کنیم؟** وقتی صحنه‌ای کیفیت سینمایی/نور و بازتاب واقع‌گرایانه می‌خواهد که با مدل‌های Sculta + Three.js درنمی‌آید، یا ویدیوی افقی (۱۶:۹) می‌خواهیم. مطالعات پیش‌فرض ۱۰۲۴×۵۷۶ و ۲۴fps هستند؛ ریلز ما ۱۰۸۰×۱۹۲۰ و ۳۰fps است، پس برای ریلز باید ابعاد/دوربین را در کد تطبیق داد (`--solo shot.cpp`) یا با ffmpeg قاب/برش زد. قواعد کامل اسکیل، بازبینی و لایسنس: [`docs/CPP-STYLES.md`](docs/CPP-STYLES.md).

## جاب روزانه‌ی ترند و ایده

جاب `daily-trend-ideas` هر روز ساعت ۴:۰۰ صبح به وقت تهران اجرا می‌شود و:

1. `node content/collect.mjs` را می‌زند — سوژه‌های تازه‌ی ۲۴ ساعت اخیر را از منابع رایگان جمع می‌کند:
   فید یوتیوب ۱۰ کانال علمی/مهندسی (Veritasium، Kurzgesagt، Real Engineering، Animagraffs، Jared Owen، Branch Education و ...) با تعداد بازدید، Hacker News، مقاله‌ی ویژه و «در چنین روزی» ویکی‌پدیا، ScienceDaily، Quanta و NASA.
2. خروجی را در `content/inbox/YYYY-MM-DD.md` می‌نویسد و از تکرارِ روزهای قبل جلوگیری می‌کند (`content/seen.json`).
3. طبق `content/idea-guide.md` پنج ایده‌ی ویدیوی انگلیسی ۹:۱۶ (۳۰–۴۵ ثانیه) در `content/ideas/YYYY-MM-DD.md` می‌نویسد (عنوان، هوک، سه پرده، نقشه‌ی مدل سه‌بعدی، سبک پیشنهادی، منبع) و به کاربر نشان می‌دهد.
4. **تا وقتی کاربر ایده‌ای را تایید نکند («تایید ایده‌ی شماره N») چیزی نمی‌سازد.**

جاب به میزبان ایجنت وابسته است؛ متن آماده‌اش در [`content/daily-job-prompt.md`](content/daily-job-prompt.md) است تا در هر ایجنت/میزبان دیگری با cron یا scheduled task دوباره راه بیفتد.

## ساختار

```
AGENTS.md                   راهنمای کامل ایجنت‌ها (قرارداد صحنه، قواعد، جریان کار)
CLAUDE.md                   نقطه‌ی ورود Claude Code → AGENTS.md
docs/AGENT-SETUP.md         نصب و راه‌اندازی برای ایجنت جدید
skills-lock.json            قفل نسخه‌ی اسکیل‌های پروژه (skills.sh)
.mcp.json, opencode.json    ثبت MCP اسکالتا
scripts/setup.sh            نصب خودکار ماشین جدید
scripts/cpp-style.sh        wrapper مسیر C++ (find/show/code/extract/run)
docs/CPP-STYLES.md          راهنمای مسیر دوم: C++ 3D Styles
scripts/build-model.sh      مدل Sculta → GLB (+ PNG, SVG) و کپی به studio
scripts/render.sh           check + رندر + پوستر → renders/<name>.mp4
models/*.sculta             سورس مدل‌ها: rabies (ویروس گلوله‌ای)، vial (ویال واکسن)، hero (دمو)
models/out/                 خروجی Sculta (در گیت نیست؛ با npm run model ساخته می‌شود)
studio/index.html           صحنه‌ی اصلی: پس‌زمینه، ۸ صحنه‌ی متنی، تایم‌لاین GSAP
studio/assets/scene.js      صحنه‌ی Three.js: بارگذاری GLB، نور، عصب/مغز/ویال، poseAt(t)
studio/assets/render.js     پل HyperFrames ↔ Three.js (hf-seek → poseAt)
studio/assets/stylefx.js    کتابخانه‌ی افکت دو‌بعدی ۹ سبک
studio/assets/fonts/        فونت‌های محلی سبک‌ها
studio/assets/models/       GLBهای صحنه
studio/assets/vendor/three/ Three.js 0.180 آفلاین
content/collect.mjs         جمع‌کننده‌ی سوژه‌های ترند (Node خالص، بدون وابستگی)
content/idea-guide.md       چارچوب ایده‌دهی
content/style-guide.md      مرجع ۹ سبک انیمیشن
content/published.md        ویدیوهای ساخته‌شده (تکرار نکن)
content/daily-job-prompt.md پرامپت جاب روزانه
content/inbox/, ideas/      کاندیدها و ایده‌های هر روز
renders/                    خروجی نهایی MP4 و پوستر
```

## فرمت ویدیو

- **عمودی ۱۰۸۰×۱۹۲۰ (۹:۱۶) برای ریلز اینستاگرام**، ۳۰ فریم بر ثانیه.
- ناحیه‌ی امن ریلز: x ۱۲۰..۸۸۸ و y ۲۸۸..۱۲۴۸ — بررسی با `npx hyperframes check --safe-zone reels` (در `npm run check` هست).
- متن‌های روی ویدیو انگلیسی‌اند؛ گزارش‌ها به کاربر فارسی و کوتاه.
- ویدیوی فعلی بی‌صداست. HyperFrames برای ویدیوی بلندتر از ۱۵ ثانیه موزیک/افکت توصیه می‌کند (اسکیل `media-use`)؛ اگر بی‌صدا خواسته شد، فقط هشدار `film_silent` می‌ماند که طبیعی است.

## عیب‌یابی سریع

| مشکل | راه‌حل |
|---|---|
| `sculta پیدا نشد` | `export PATH="$HOME/.local/bin:$PATH"` و دوباره امتحان کن |
| Chrome headless نیست | یک بار `cd studio && npx --yes hyperframes@0.10.56 check` بزن تا خودش `chrome-headless-shell` را دانلود کند |
| رندر کند شد / BeginFrame timeout | `bash scripts/render.sh <name> -- --workers 2` |
| `font_family_without_font_face` | فونت جدید را در `studio/assets/fonts/` بگذار و `@font-face` محلی اضافه کن |
| متن بیرون از ناحیه‌ی امن | ناحیه‌ی امن ریلز را رعایت کن (بالا) و `check --safe-zone reels` بزن |

جزئیات بیشتر: [`docs/AGENT-SETUP.md`](docs/AGENT-SETUP.md) و [`AGENTS.md`](AGENTS.md).

## لایسنس‌ها و اعتبارها

- کد خود این ریپو: MIT (فایل [`LICENSE`](LICENSE)).
- HyperFrames (Apache-2.0) · Three.js (MIT، vendored) · Sculta (GPL-3.0-or-later؛ فقط CLI/اسکیل نصب می‌شود و در گیت نیست) · GSAP (لایسنس GreenSock) · video-shotcraft (Apache-2.0؛ Remotion برای تیم‌های بزرگ لایسنس تجاری دارد) · `petergpt/cpp-3d-styles` و اسکیل `code-to-video-cpp` (MIT؛ Copyright (c) 2026 petergpt and contributors — کتابخانه‌اش در گیت ما کپی نمی‌شود).
- فونت‌های محلی: Playfair Display، Anton، Space Grotesk، Rubik، Press Start 2P، VT323 (Google Fonts / SIL OFL).
- فکت‌ها و آمار ویدیوی هاری از WHO (fact sheet هاری و «Zero by 30») و مقالات مرور PMC (از جمله PMC6863036) گرفته شده‌اند.
