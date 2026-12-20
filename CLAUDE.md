# AI Video Studio — نقطه‌ی شروع برای ایجنت

این پروژه را ایجنت‌ها جلو می‌برند: خط تولید ویدیوی کدمحور (**Sculta → Three.js + GSAP → HyperFrames → MP4**).

**قبل از هر کاری این دو فایل را بخوان:**

1. [`AGENTS.md`](AGENTS.md) — نقشه‌ی پوشه‌ها، ابزارها، قرارداد صحنه (HyperFrames/GSAP/Three.js)، قواعد و جریان کار ساخت ویدیو. (محتوای همین فایل از طریق import زیر بارگذاری می‌شود)
2. [`docs/AGENT-SETUP.md`](docs/AGENT-SETUP.md) — نصب ابزارها و اسکیل‌ها روی ماشین جدید و چک سلامت. اگر تازه clone کرده‌ای اول `bash scripts/setup.sh` را بزن.

مراجع تکمیلی:

- [`content/idea-guide.md`](content/idea-guide.md) — نیچ و قالب ایده‌دهی
- [`content/style-guide.md`](content/style-guide.md) — ۹ سبک انیمیشن مرجع + کتابخانه‌ی افکت `studio/assets/stylefx.js`
- [`content/published.md`](content/published.md) — ویدیوهای ساخته‌شده (تکرار نکن)
- [`content/daily-job-prompt.md`](content/daily-job-prompt.md) — پرامپت جاب روزانه‌ی ترند (۴ صبح تهران)
- [`docs/CPP-STYLES.md`](docs/CPP-STYLES.md) — مسیر دوم: انیمیشن سه‌بعدی با C++ (کتابخانه‌ی ۶۳۰ سبک `petergpt/cpp-3d-styles`، اسکیل `code-to-video-cpp`، دستور `bash scripts/cpp-style.sh` / `npm run cpp`)
- `studio/CLAUDE.md` — قوانین مخصوص پروژه‌ی HyperFrames در `studio/`

@AGENTS.md
