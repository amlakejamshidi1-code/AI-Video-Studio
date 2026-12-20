# AI Video Studio — راهنمای ایجنت

این پروژه یک **خط تولید ویدیوی کدمحور** است: مدل سه‌بعدی با Sculta ساخته می‌شود،
با Three.js + GSAP داخل یک صحنه‌ی HTML انیمیت می‌شود و HyperFrames آن را فریم‌به‌فریم
رندر و به MP4 تبدیل می‌کند. هیچ Blender یا نرم‌افزار گرافیکی لازم نیست.

**مسیر دوم (اختیاری، برای صحنه‌های سینمایی):** کتابخانه‌ی **C++ 3D Styles** (`petergpt/cpp-3d-styles`، ۶۳۰ سبک با سورس C++20 که روی CPU رندر می‌شود) هم نصب است — جزئیات در [`docs/CPP-STYLES.md`](docs/CPP-STYLES.md) و بخش «مسیر دوم: انیمیشن با C++» پایین‌تر.

## تازه‌واردی؟ (ایجنت جدید)

1. [`docs/AGENT-SETUP.md`](docs/AGENT-SETUP.md) را بخوان و `bash scripts/setup.sh` را بزن (Node 22+، ffmpeg، Sculta، اسکیل‌های HyperFrames و اسکیل‌های پروژه از `skills-lock.json`).
2. `npm run check` (باید `ok:true` باشد) و `npm run snap` را بزن و فریم‌ها را ببین.
3. این فایل (`AGENTS.md`) قرارداد کامل پروژه است؛ `content/idea-guide.md` و `content/style-guide.md` و `content/published.md` را هم قبل از پیشنهاد/ساخت ویدیو ببین.

## نقشه‌ی پوشه‌ها

| مسیر | چیست |
|---|---|
| `models/*.sculta` | سورس مدل‌های سه‌بعدی (زبان Sculta-Pipe) |
| `models/out/` | خروجی Sculta: `.glb` + پیش‌نمایش `.png` + نقشه‌ی `.svg` |
| `scripts/build-model.sh` | مدل را می‌سازد و GLB را به `studio/assets/models/` کپی می‌کند |
| `studio/` | پروژه‌ی HyperFrames (صحنه‌ی اصلی: `studio/index.html`) |
| `studio/assets/scene.js` | صحنه‌ی Three.js: بارگذاری GLB، نور، دوربین، `poseAt(t)` |
| `studio/assets/render.js` | پل HyperFrames ↔ Three.js: `hf-seek` را به `poseAt(time)` وصل می‌کند |
| `studio/assets/stylefx.js` | کتابخانه‌ی افکت دو‌بعدی ۹ سبک (`STYLES`، `createFX`) — تا وقتی ویدیویی ازش استفاده نکند در رندر دخیل نیست |
| `studio/assets/fonts/` | فونت‌های محلی سبک‌ها (Press Start 2P، Rubik 800، Space Grotesk 700، VT323) |
| `studio/assets/models/` | GLBهایی که صحنه لود می‌کند (توسط `npm run model` کپی می‌شوند) |
| `studio/assets/vendor/three/` | Three.js 0.180 + GLTFLoader، آفلاین و نسخه‌ثابت |
| `renders/` | خروجی نهایی MP4 و پوستر (خروجی‌های تحویل‌شده در گیت هستند) |
| `scripts/setup.sh` | نصب خودکار پیش‌نیازها + اسکیل‌ها برای ماشین جدید (راهنما: `docs/AGENT-SETUP.md`) |
| `scripts/cpp-style.sh` | wrapper مسیر C++: `find/show/code/extract/run` روی اسکیل `code-to-video-cpp` (راهنما: `docs/CPP-STYLES.md`) |
| `docs/AGENT-SETUP.md` | راهنمای نصب و راه‌اندازی برای ایجنت جدید (ابزارها، اسکیل‌ها، MCP، چک سلامت، عیب‌یابی) |
| `docs/CPP-STYLES.md` | مسیر دوم: انیمیشن با C++ (کتابخانه‌ی ۶۳۰ سبک، دستورها، قواعد اسکیل، تطبیق با ریلز ۹:۱۶، لایسنس) |
| `cpp/` | (در گیت نیست) مطالعه‌های استخراج‌شده‌ی C++ با `bash scripts/cpp-style.sh extract N cpp/study-N` |
| `content/collect.mjs` | جمع‌کننده‌ی روزانه‌ی سوژه‌های ترند از منابع رایگان (یوتیوب، HN، ویکی‌پدیا، ScienceDaily، Quanta، NASA) → `content/inbox/` |
| `content/idea-guide.md` | چارچوب ایده‌دهی: نیچ (فکت علمی + «چطور کار می‌کند»)، فرمت ۹:۱۶ انگلیسی ۳۰–۴۵ ثانیه، قالب خروجی |
| `content/style-guide.md` | مرجع ۹ سبک انیمیشن (HD-2D، Cel-Shaded 3D، Next-Gen، Claymation، Voxel، Arcade Vector، 8-Bit، Low-Poly، Green LCD) برای انتخاب سبک ویدیوهای بعدی |
| `content/ideas/`, `content/inbox/` | ایده‌های روزانه و کاندیدها (به وقت تهران) |
| `content/published.md` | فهرست ویدیوهای ساخته‌شده (نام، تاریخ، مدل‌ها، منبع) تا جاب روزانه تکراری پیشنهاد ندهد |
| `content/daily-job-prompt.md` | متن آماده‌ی پرامپت جاب روزانه‌ی ترند (cron `0 4 * * *` تهران) برای هر میزبان/ایجنت |
| `.agents/skills/`, `.claude/skills/` | مهارت‌های نصب‌شده (در گیت نیستند؛ با `npx skills install` از `skills-lock.json` برمی‌گردند) |

## مهارت‌ها (Skills)

| مهارت | کجا | برای چه |
|---|---|---|
| `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, ... | `~/.agents/skills` و `~/.claude/skills` (سراسری) | ساخت/ویرایش/رندر ویدیوی HTML |
| `gsap-core`, `gsap-timeline`, ... (۸ اسکیل رسمی GreenSock) | `.agents/skills/` | نوشتن انیمیشن و تایم‌لاین درست GSAP |
| `sculta` | `.agents/skills/sculta` | مدل‌سازی سه‌بعدی با Sculta-Pipe |
| `video-shotcraft` | `.agents/skills/video-shotcraft` | پروموی محصول با Remotion (مسیر موازی، اختیاری) |
| `code-to-video-cpp` | `.agents/skills/code-to-video-cpp` | پیدا کردن/استخراج/رندر سبک‌های سه‌بعدی C++ (کتابخانه‌ی ۶۳۰ سبک `petergpt/cpp-3d-styles`، MIT) |

Sculta به‌صورت MCP هم در `.mcp.json` (Claude Code) و `opencode.json` (OpenCode) ثبت شده است. دستور نصب همه‌ی این‌ها روی ماشین جدید: `bash scripts/setup.sh` (جزئیات در `docs/AGENT-SETUP.md`).

## دستورهای روزمره (از ریشه‌ی پروژه)

```bash
npm run model              # مدل Sculta → GLB + PNG + SVG
npm run dev                # پیش‌نمایش زنده‌ی HyperFrames در مرورگر
npm run check              # lint + runtime + layout + contrast
npm run snap               # اسنپ‌شات فریم‌ها در 2، 7، 16، 28، 33 ثانیه
npm run render:rabies      # رندر کامل → renders/rabies.mp4
bash scripts/render.sh my-video   # رندر با نام دلخواه
node content/collect.mjs          # جمع‌آوری سوژه‌های ترند امروز → content/inbox/
npx hyperframes check --safe-zone reels   # بررسی ناحیه‌ی امن ریلز
npm run cpp -- find "wet night reflections"   # مسیر C++: جست‌وجوی سبک (همان scripts/cpp-style.sh)
bash scripts/cpp-style.sh run cpp/study-503 --preview 76   # رندر یک فریم از مطالعه‌ی استخراج‌شده
```

## جاب روزانه‌ی ترند (`daily-trend-ideas`)

- automation با cron `0 4 * * *` و `tz: Asia/Tehran`؛ هر روز ۴ صبح کاندیدها را جمع می‌کند، پنج ایده در `content/ideas/YYYY-MM-DD.md` می‌نویسد و **منتظر تایید کاربر** می‌ماند.
- بدون تایید کاربر («تایید ایده‌ی شماره N») هیچ مدل/صحنه/رندی نساز. بعد از تایید، ایده را با `✅ APPROVED` علامت بزن و طبق جریان کار بالا بساز.
- سوژه‌ها انگلیسی‌اند (ویدیو انگلیسی است)؛ گزارش چت به کاربر فارسی و کوتاه.
- Reddit و NASA APOD از این شبکه در دسترس نیستند؛ منبع جدید فقط اگر بدون کلید و مطمئن باشد اضافه شود.

`npx hyperframes check --json` را بعد از هر ویرایش اجرا کن؛ خطاها را صفر کن.

## قرارداد صحنه (HyperFrames)

- `studio/index.html` ریشه است: `data-composition-id="main"`, `data-start`, `data-duration`, `data-width`, `data-height`.
- هر عنصر زمان‌بندی‌شده `class="clip"` + `data-start` + `data-duration` دارد و کلاس `.clip-layer` آن را تمام‌فریم و بالای بوم (`z-index: 3`) می‌گذارد. **هیچ‌وقت `autoAlpha/visibility/display` روی خود `.clip` را tween نکن** — فرزندش را انیمیت کن (مثل `#copy-inner`).
- بوم Three.js (`#stage-canvas`) یک کلیپ است اما محتوایش دستی رسم می‌شود: `assets/render.js` به `hf-seek` گوش می‌دهد و `poseAt(e.detail.time)` را صدا می‌زند.
- `poseAt(t)` باید **فقط** تابعی از `t` باشد: بدون `Date.now()`، `Math.random()`، تایمر، `requestAnimationFrame` یا fetch.
- مدل جدید: `loadAsync("assets/models/<name>.glb")` و `window.__hf.buildReady["studio-3d"]` (در `render.js` هست).
- تایم‌لاین GSAP در `index.html` با `gsap.timeline({ paused: true })` و ثبت در `window.__timelines["main"]`.
- فونت‌های bundled: Inter, Archivo Black, JetBrains Mono, Outfit, Space Mono, Montserrat و ... . فونت دیگر نیاز به `@font-face` محلی دارد.
- ویدیوی فعال «The Most Terrifying Virus on Earth» است: ۳۹ ثانیه، ۸ صحنه‌ی متنی (`#s1`..`#s8` در `index.html`) + `scene.js` که با `T` هم‌زمان‌اند (۰–۴٫۳ هیرو، ۴٫۳–۸٫۹ شکل، ۸٫۹–۱۲٫۷ عصب، ۱۲٫۷–۲۰٫۳ سفر، ۲۰٫۳–۲۴٫۳ مغز، ۲۴٫۳–۲۹٫۵ آمار، ۲۹٫۵–۳۵٫۲ واکسن، ۳۵٫۲–۳۹ پایان). خروجی: `renders/rabies.mp4`.
- در `index.html` هر صحنه یک `.clip` جداست و فقط فرزند `.copy` انیمیت می‌شود؛ تایم‌لاین GSAP زمان‌های مطلق دارد. اگر مدت صحنه‌ای عوض شد، `T` و `DURATION` در `scene.js` و `data-duration` ریشه را هم به‌روز کن.
- فرمت‌ها **عمودی ۱۰۸۰×۱۹۲۰ (۹:۱۶) برای ریلز اینستاگرام** و فعلاً بی‌صداست؛ ناحیه‌ی امن ریلز: x ۱۲۰..۸۸۸ و y ۲۸۸..۱۲۴۸ (بررسی با `npx hyperframes check --safe-zone reels`). ویدیوی بیش از ۱۵ ثانیه‌ای که چیزی تعریف می‌کند باید موزیک/افکت داشته باشد (`<audio id="..." src="assets/...">`، مهارت `media-use`).

## جریان کار پیشنهادی برای یک ویدیوی جدید

0. **ایده و سبک**: موضوع را با `content/idea-guide.md` بساز (فکت‌ها را چک و منبع‌دار کن) و از `content/style-guide.md` یک سبک انتخاب کن (یا اگر ویدیوی قبلی سبک خودش را دارد، همان را ادامه بده). موضوع تکراری از `content/published.md` پیشنهاد نده.
1. **مدل**: فایل `models/<name>.sculta` را بنویس (نمونه: `models/rabies.sculta` و `models/hero.sculta`). مرجع زبان: `sculta spec` یا `.agents/skills/sculta/SKILL.md`. سپس `bash scripts/build-model.sh models/<name>.sculta`.
2. **صحنه**: در `studio/assets/scene.js` مسیر مدل، نور و `poseAt` را تنظیم کن؛ در `studio/index.html` متن‌ها و تایم‌لاین GSAP را. برای سبک‌های ۹گانه، پالت/فونت را از `content/style-guide.md` بردار و (اگر لازم شد) `studio/assets/stylefx.js` را روی یک بوم دوم صدا بزن.
3. **بازبینی**: `npm run check` (یا `cd studio && npx --yes hyperframes@0.10.56 check --json --safe-zone reels`) و `npm run snap` و نگاه به فریم‌ها (ساختار، کنتراست، بریدگی متن).
4. **رندر**: `bash scripts/render.sh <name>` و بررسی MP4 با `ffprobe` و چند فریم. ردیف ویدیو را در `content/published.md` اضافه کن.
5. برای پروموی محصولی که اسکرین‌شات صفحه‌ی واقعی می‌خواهد، از مهارت `video-shotcraft` استفاده کن (به Remotion، Node، ffmpeg و uv نیاز دارد؛ روی لینوکس هدلس پرچم‌های `--concurrency=1` و `chrome-headless-shell` را ببین).
6. اگر صحنه‌ی سینمایی/واقع‌گرایانه‌ی سه‌بعدی (بازتاب، نور شب، آب، بافت) می‌خواهی که با Sculta + Three.js درنمی‌آید، مسیر C++ را امتحان کن — بخش بعدی.

## مسیر دوم: انیمیشن با C++ (C++ 3D Styles، اختیاری)

- **چیست:** کتابخانه‌ی `petergpt/cpp-3d-styles` (MIT) با ۶۳۰ سبک ۶ ثانیه‌ای + سورس C++20 که صحنه را روی CPU رندر می‌کند (PPM → ffmpeg). اسکیل `code-to-video-cpp` در `.agents/skills/` است؛ راهنمای کامل: [`docs/CPP-STYLES.md`](docs/CPP-STYLES.md).
- **دستورها (از ریشه):**
  ```bash
  bash scripts/cpp-style.sh find "rain soaked neon reflections"   # ۳ پیشنهاد
  bash scripts/cpp-style.sh show 503                              # دستور پخت
  bash scripts/cpp-style.sh code 503                              # نقطه‌های ویرایش (فایل:خط)
  bash scripts/cpp-style.sh extract 503 cpp/study-503             # کپی قابل‌ویرایش در cpp/ (در گیت نیست)
  bash scripts/cpp-style.sh run cpp/study-503 --preview 76        # یک فریم → src/126/scratch/c-076.png
  bash scripts/cpp-style.sh run cpp/study-503                     # کلیپ کامل → clips/126c.mp4
  ```
- **قاعده‌ها:** اول حداکثر ۳ سبک پیشنهاد بده و بگذار کاربر انتخاب کند؛ فقط مثال انتخاب‌شده را `extract` کن؛ اصل کتابخانه را ویرایش نکن؛ دو ویژگی قابل‌مشاهده را به سوژه‌ی جدید منتقل کن نه کپی صحنه؛ سخت‌ترین لحظه را اول در حرکت با `--preview`/`--frames` تست کن. `SKILL.md` و `references/filmmaking.md` اسکیل را قبل از ساخت فیلم بخوان. بازبینی نهایی مستقل در آن اسکیل با GPT-6.3-Astra + پلاگین Video Tool است؛ اگر در دسترس نبود، صریح بگو این بازبینی انجام نشده (مدل دیگری را بی‌صدا جایگزین نکن).
- **فرمت:** مطالعات پیش‌فرض ۱۰۲۴×۵۷۶ (۱۶:۹)، ۲۴fps، ۶ ثانیه‌اند؛ ریلز ما ۱۰۸۰×۱۹۲۰ (۹:۱۶)، ۳۰fps است. برای ریلز یا با `--solo shot.cpp` ابعاد/دوربین عمودی بنویس، یا با ffmpeg قاب/برش بزن، یا اگر کاربر ویدیوی افقی خواست همان ۱۶:۹ را تحویل بده (روش‌ها در `docs/CPP-STYLES.md`).
- **کامپایلر:** مطالعات `clang++` می‌خواهند؛ `scripts/cpp-style.sh run` اگر نبود خودش shim `clang++` → `g++` در `.cache/cpp-shim/` می‌سازد (روی این ماشین با g++ ۱۵ تست شد).

## نکات

- Sculta واحد پیش‌فرض را متر می‌گیرد؛ `units("mm")` یا `units("m")` را اول اسکریپت بگذار. برای اکسپورت چندپارتی همیشه `--scene` لازم است (در `build-model.sh` هست).
- هشدارهای `PART_INTERSECTION` در `lint` برای قطعات روی‌هم‌نشسته طبیعی است؛ خطای `WT` یا `NM` یعنی هندسه خراب است.
- در `studio/` فقط یک HTML ریشه با `data-composition-id` بگذار؛ فایل آزمایشی دیگر در `studio/` نگذار (check خطای `multiple_root_compositions` می‌دهد).
- خروجی GLB با محور Y-up است (Three.js همان را می‌خواهد) و رنگ‌ها sRGB به linear تبدیل شده‌اند.
- سرعت رندر: ۳۹ ثانیه 1080p 30fps حدود ۴٫۵ دقیقه روی این ماشین (دموی ۸ ثانیه‌ای حدود ۳ دقیقه).
- لایسنس‌ها: کد خودمان MIT (فایل `LICENSE`)؛ HyperFrames (Apache-2.0)، Three.js (MIT)، Sculta (GPL-3.0-or-later)، GSAP (طبق لایسنس GreenSock)، video-shotcraft (Apache-2.0؛ Remotion برای تیم‌های بزرگ لایسنس تجاری دارد)، `petergpt/cpp-3d-styles` / اسکیل `code-to-video-cpp` (MIT — کتابخانه‌اش در گیت ما کپی نمی‌شود و با skills-lock نصب می‌شود؛ در توزیع مجدد کپی‌رایت و متن MIT را نگه دار).
