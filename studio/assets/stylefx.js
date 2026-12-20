// ============================================================
//  stylefx.js — ۹ سبک انیمیشن (بر اساس رفرنس «9 Animation styles»)
//  هر سبک = توکن‌های ظاهری (کارت/فونت/رنگ) + پارامترهای FX دو‌بعدی + حالت نور/جنس سه‌بعدی.
//
//  استفاده:
//    import { STYLE_ORDER, STYLES, createFX } from "./stylefx.js";
//    const fx = createFX(fxCanvas);          // یک بار
//    fx.render(glCanvas, STYLES[id], time);  // در هر seek، بعد از renderer.render
//
//  سبک‌ها:  hd2d · cel3d · nextgen · clay · voxel · vector · bit8 · lowpoly · lcd
//  + سبک پیش‌فرض خودِ استودیو: studio-dark (بدون FX)
// ============================================================

export const STYLE_ORDER = ["hd2d", "cel3d", "nextgen", "clay", "voxel", "vector", "bit8", "lowpoly", "lcd"];

export const STYLES = {
  // ۱) HD-2D — نقاشی دستی گرم، غروب، بلوم نرم، عمق ۲.۵بعدی
  hd2d: {
    num: 1,
    id: "hd2d",
    name: "HD-2D",
    tag: "Painterly sunset · soft bloom · 2.5D depth",
    accent: "#ffb35c",
    ink: "#fff4e4",
    cardBg:
      "radial-gradient(120% 88% at 64% 36%, #ffe6ad 0%, #ffb65f 15%, #f28048 33%, #a8454a 56%, #4a2240 80%, #241428 100%)",
    cardDeco: "none",
    labelFont: "'Playfair Display', Georgia, serif",
    labelStyle: "italic",
    labelWeight: 400,
    fx: {
      mode: "std",
      grade: "brightness(1.06) contrast(1.03) saturate(1.22)",
      tint: ["#ff9a3c", 0.18],
      posterize: 0,
      pixel: 1,
      ink: { thresh: 0.26, alpha: 0.42, color: [48, 20, 38], scale: 2, glow: 0 },
      bloom: 0.62,
      bloomBlur: 18,
      blur: 0.7,
      grain: 0.1,
      vignette: 0.5,
      scanlines: 0,
      rain: 0,
    },
    three: { mode: "std", key: "#ffd9a0", keyI: 1.55, rim: "#ff7a5c", rimI: 1.25, fill: "#ffb37a", env: 0.55, exposure: 1.08 },
  },

  // ۲) Cel-Shaded 3D — انیمه‌ی رنگی و تمیز، سطوح تخت، خط دور
  cel3d: {
    num: 2,
    id: "cel3d",
    name: "Cel-Shaded 3D",
    tag: "Bold anime lines · flat bands · vivid sky",
    accent: "#ffe14d",
    ink: "#ffffff",
    cardBg:
      "linear-gradient(180deg, #3aa5f0 0%, #6cc3f7 46%, #9fdcfb 54%, #2fb3b0 54.5%, #1f9ea6 100%)",
    cardDeco: "celsky",
    labelFont: "'Bebas Neue', 'Anton', sans-serif",
    labelStyle: "normal",
    labelWeight: 400,
    fx: {
      mode: "std",
      grade: "brightness(1.1) contrast(1.08) saturate(1.42)",
      tint: null,
      posterize: 5,
      palette4: true,
      pixel: 1,
      bloom: 0.28,
      bloomBlur: 12,
      grain: 0,
      vignette: 0.16,
      scanlines: 0,
      rain: 0,
      ink: { thresh: 0.2, alpha: 0.8, color: [20, 22, 60], scale: 2, glow: 0 },
    },
    three: { mode: "toon", key: "#ffffff", keyI: 2.3, rim: "#bff0ff", rimI: 0.9, fill: "#fff2c0", env: 0.9, exposure: 1.15 },
  },

  // ۳) Next-Gen Realistic — شب، باران، رفلکس، کنتراست سینمایی
  nextgen: {
    num: 3,
    id: "nextgen",
    name: "Next-Gen Realistic",
    tag: "Night rain · rim light · film grade",
    accent: "#8fd3ff",
    ink: "#f2f6ff",
    cardBg:
      "radial-gradient(90% 60% at 50% 60%, #1c2634 0%, #0d131c 48%, #05070b 100%), linear-gradient(180deg, #0a1018 0%, #05070b 100%)",
    cardDeco: "nextgen",
    labelFont: "'Space Grotesk', 'Inter', sans-serif",
    labelStyle: "normal",
    labelWeight: 700,
    fx: {
      mode: "std",
      grade: "brightness(0.98) contrast(1.28) saturate(0.82)",
      tint: ["#2a5cff", 0.22],
      posterize: 0,
      pixel: 1,
      bloom: 0.42,
      bloomBlur: 20,
      grain: 0.26,
      vignette: 0.78,
      scanlines: 0,
      rain: 1,
      moon: 1,
    },
    three: { mode: "real", key: "#bcd4ff", keyI: 1.5, rim: "#5f9dff", rimI: 2.6, fill: "#20407a", env: 1.0, exposure: 1.0 },
  },

  // ۴) Claymation — خمیر دست‌ساز، پاستل گرم، لرزش استاپ‌موشن
  clay: {
    num: 4,
    id: "clay",
    name: "Claymation",
    tag: "Handmade clay · warm pastel · stop-motion",
    accent: "#e8804f",
    ink: "#fff1dc",
    cardBg:
      "radial-gradient(110% 80% at 50% 38%, #f4dcc0 0%, #e4c3a1 40%, #c79a78 78%, #a67a5e 100%)",
    cardDeco: "clay",
    labelFont: "'Rubik', 'Inter', sans-serif",
    labelStyle: "normal",
    labelWeight: 800,
    fx: {
      mode: "std",
      grade: "brightness(1.04) contrast(0.95) saturate(0.86) sepia(0.12)",
      tint: ["#ffd9a8", 0.24],
      posterize: 0,
      palette4: true,
      pixel: 1,
      bloom: 0.12,
      bloomBlur: 14,
      blur: 0.5,
      grain: 0.24,
      vignette: 0.4,
      scanlines: 0,
      rain: 0,
      boil: 2.4,
    },
    three: { mode: "matte", key: "#ffe2bf", keyI: 1.75, rim: "#ffb07a", rimI: 0.8, fill: "#ffd0a0", env: 0.4, exposure: 1.02 },
  },

  // ۵) Voxel World — دنیای مکعبی، آسمان روشن، بلوک‌های درشت
  voxel: {
    num: 5,
    id: "voxel",
    name: "Voxel World",
    tag: "Blocky pixels · bright sky · toy world",
    accent: "#2f7fd6",
    ink: "#0e2a44",
    cardBg: "linear-gradient(180deg, #a9d6f5 0%, #cfe9fa 56%, #e9d9b8 56.5%, #d9c39c 100%)",
    cardDeco: "voxel",
    labelFont: "'JetBrains Mono', monospace",
    labelStyle: "normal",
    labelWeight: 700,
    fx: {
      mode: "std",
      grade: "brightness(1.1) contrast(1.06) saturate(1.3)",
      tint: null,
      posterize: 7,
      pixel: 8,
      bloom: 0.1,
      bloomBlur: 8,
      grain: 0,
      vignette: 0.12,
      scanlines: 0,
      rain: 0,
    },
    three: { mode: "std", key: "#ffffff", keyI: 2.0, rim: "#bfe6ff", rimI: 1.2, fill: "#fff3d0", env: 0.9, exposure: 1.12 },
  },

  // ۶) Arcade Vector — خطوط نئونی روی مشکی، وکتور آرکید
  vector: {
    num: 6,
    id: "vector",
    name: "Arcade Vector",
    tag: "Neon outlines · black void · CRT glow",
    accent: "#ff8a2a",
    ink: "#ffe9d2",
    cardBg: "radial-gradient(90% 70% at 50% 50%, #0b0a12 0%, #050508 70%)",
    cardDeco: "vector",
    labelFont: "'JetBrains Mono', monospace",
    labelStyle: "normal",
    labelWeight: 700,
    fx: {
      mode: "vector",
      scale: 2,
      thresh: 0.09,
      glow: 1,
      bg: "#06050a",
      solid: 1,
      colors: [
        [120, 44, 24],
        [255, 122, 32],
        [255, 214, 92],
      ],
    },
    three: { mode: "std", key: "#ffffff", keyI: 1.8, rim: "#ffb070", rimI: 1.4, fill: "#ff8a3c", env: 0.7, exposure: 1.1 },
  },

  // ۷) 8-Bit Console — پیکسل درشت، رنگ‌های اشباع، کنسول قدیمی
  bit8: {
    num: 7,
    id: "bit8",
    name: "8-Bit Console",
    tag: "Chunky pixels · flat colors · 1989 console",
    accent: "#ffd23f",
    ink: "#ffffff",
    cardBg: "linear-gradient(180deg, #2f9df0 0%, #4db4f7 58%, #e0532f 58.5%, #c9431f 100%)",
    cardDeco: "bit8",
    labelFont: "'Press Start 2P', 'JetBrains Mono', monospace",
    labelStyle: "normal",
    labelWeight: 400,
    fx: {
      mode: "std",
      grade: "brightness(1.06) contrast(1.1) saturate(1.5)",
      tint: null,
      posterize: 5,
      palette4: true,
      pixel: 8,
      bloom: 0,
      grain: 0,
      vignette: 0,
      scanlines: 0,
      rain: 0,
    },
    three: { mode: "std", key: "#ffffff", keyI: 2.0, rim: "#cfe9ff", rimI: 1.0, fill: "#fff0c0", env: 0.8, exposure: 1.12 },
  },

  // ۸) 90s Low-Poly — چندضلعی‌های تخت، غروب بیابانی، حس PS1
  lowpoly: {
    num: 8,
    id: "lowpoly",
    name: "90s Low-Poly",
    tag: "Flat facets · desert dusk · PS1 era",
    accent: "#ffb07a",
    ink: "#fff0dd",
    cardBg:
      "linear-gradient(180deg, #7e4a6e 0%, #c0605a 30%, #f08a4a 52%, #f7b45c 60%, #c98a5a 60.5%, #a8674a 100%)",
    cardDeco: "lowpoly",
    labelFont: "'Space Grotesk', 'Inter', sans-serif",
    labelStyle: "normal",
    labelWeight: 700,
    fx: {
      mode: "std",
      grade: "brightness(1.02) contrast(1.06) saturate(1.02)",
      tint: ["#ff9a5c", 0.16],
      posterize: 14,
      palette4: true,
      pixel: 1,
      bloom: 0.16,
      bloomBlur: 10,
      grain: 0.1,
      vignette: 0.34,
      scanlines: 0.14,
      rain: 0,
    },
    three: { mode: "flat", key: "#ffcf9a", keyI: 1.7, rim: "#ff7a5a", rimI: 1.3, fill: "#ff9c6a", env: 0.45, exposure: 1.05 },
  },

  // ۹) Green LCD Handheld — سبز تک‌رنگ، پیکسل ریز، هند‌هلد
  lcd: {
    num: 9,
    id: "lcd",
    name: "Green LCD Handheld",
    tag: "4-shade green · pixel grid · handheld",
    accent: "#0f380f",
    ink: "#0f380f",
    cardBg: "#9bbc0f",
    cardDeco: "lcd",
    labelFont: "'VT323', 'JetBrains Mono', monospace",
    labelStyle: "normal",
    labelWeight: 400,
    fx: { mode: "lcd", pixel: 8, clouds: 1, palette: [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]] },
    three: { mode: "std", key: "#ffffff", keyI: 2.0, rim: "#ffffff", rimI: 0.8, fill: "#ffffff", env: 0.8, exposure: 1.15 },
  },
};

// پالت ۴ رنگی هر سبک (۴ سطح روشنایی: سایه → میانی → روشن → هایلایت) برای پوسترایز رنگی
export const STYLE_PALETTE = {
  hd2d: ["#241428", "#6b2f45", "#f08a4e", "#ffe9b8"],
  cel3d: ["#14205a", "#2764c8", "#58b8ee", "#fff3c4"],
  nextgen: ["#03060c", "#13243c", "#5578a8", "#eaf3ff"],
  clay: ["#6e4a38", "#b98a68", "#e7c39d", "#fff0d6"],
  voxel: ["#1d3f6e", "#3c8a5c", "#f0c33c", "#fff6e0"],
  vector: ["#06050a", "#7a2412", "#ff7a20", "#ffd65c"],
  bit8: ["#101a4a", "#c9341f", "#3f9ff0", "#ffd23f"],
  lowpoly: ["#3d2547", "#a24b63", "#f09a52", "#ffe0a3"],
  lcd: ["#0f380f", "#306230", "#8bac0f", "#9bbc0f"],
};

// سبک پیش‌فرض خود استودیو (ویدیوی هاری و ویدیوهای تیره‌ی فعلی): بدون FX
export const STUDIO_DARK = {
  id: "studio-dark",
  name: "Studio Dark",
  fx: { mode: "none" },
  three: { mode: "std" },
};

export function getStyle(id) {
  return STYLES[id] || STUDIO_DARK;
}

// ============================================================
//  موتور FX: رندر فریم WebGL را روی بوم دو‌بعدی می‌گیرد و
//  پیکسلی/کوانتیزه/خط‌نئونی/سبز LCD/گرید سینمایی می‌کند.
//  همه‌چیز تابع (style, t) است — بدون تصادف واقعی یا تایمر.
// ============================================================
export function createFX(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");

  const make = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };

  // بافر پایه (هم‌اندازه‌ی بوم یا کوچک‌تر برای حالت پیکسلی)
  const base = make(W, H);
  const bctx = base.getContext("2d", { willReadFrequently: true });

  // بافر تحلیل لبه‌ها
  const edge = make(2, 2);
  const ectx = edge.getContext("2d", { willReadFrequently: true });

  const hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  // --- بافت دانه‌ی فیلم (ثابت، فقط جابه‌جایی قطعی در هر فریم) ---
  const GRAIN = 160;
  const grain = make(GRAIN, GRAIN);
  {
    const g = grain.getContext("2d");
    const id = g.createImageData(GRAIN, GRAIN);
    let s = 987654321;
    const rnd = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < GRAIN * GRAIN; i++) {
      const v = 128 + (rnd() - 0.5) * 235;
      id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v;
      id.data[i * 4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  }
  const grainPattern = ctx.createPattern(grain, "repeat");

  // --- خطوط اسکن (هر ۳ پیکسل یک خط) ---
  const scan = make(4, 3);
  {
    const g = scan.getContext("2d");
    g.fillStyle = "rgba(0,0,0,0.6)";
    g.fillRect(0, 0, 4, 1);
  }
  const scanPattern = ctx.createPattern(scan, "repeat");

  // --- وینیت ---
  const vig = make(W, H);
  {
    const g = vig.getContext("2d");
    const grad = g.createRadialGradient(
      W / 2,
      H * 0.48,
      Math.min(W, H) * 0.3,
      W / 2,
      H * 0.5,
      Math.max(W, H) * 0.74,
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.62, "rgba(0,0,0,0.42)");
    grad.addColorStop(1, "rgba(0,0,0,0.96)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
  }

  function reset() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.filter = "none";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }

  // ---------- پایه: گرید + پخش پیکسلی/پوسترایز ----------
  function drawBase(gl, fx, bw, bh, t) {
    if (base.width !== bw || base.height !== bh) {
      base.width = bw;
      base.height = bh;
    }
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.globalCompositeOperation = "source-over";
    bctx.globalAlpha = 1;
    bctx.filter = "none";
    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = "high";
    bctx.clearRect(0, 0, bw, bh);

    bctx.filter = fx.grade || "none";
    if (fx.boil) {
      // لرزش استاپ‌موشن: ۸ فریم در ثانیه، جابه‌جایی قطعی ± boil پیکسل + کمی بزرگ‌نمایی
      const f = Math.floor(t * 8);
      const jx = ((hash(f) - 0.5) * fx.boil * (bw / W));
      const jy = ((hash(f + 31) - 0.5) * fx.boil * (bh / H));
      bctx.save();
      bctx.translate(bw / 2 + jx, bh / 2 + jy);
      bctx.scale(1.035, 1.035);
      bctx.drawImage(gl, -bw / 2, -bh / 2, bw, bh);
      bctx.restore();
    } else {
      bctx.drawImage(gl, 0, 0, bw, bh);
    }
    bctx.filter = "none";

    const post = fx.posterize | 0;
    if (post >= 2) {
      const img = bctx.getImageData(0, 0, bw, bh);
      const d = img.data;
      const steps = post - 1;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        d[i] = Math.round((d[i] / 255) * steps) * (255 / steps);
        d[i + 1] = Math.round((d[i + 1] / 255) * steps) * (255 / steps);
        d[i + 2] = Math.round((d[i + 2] / 255) * steps) * (255 / steps);
      }
      bctx.putImageData(img, 0, 0);
    }
  }

  // ---------- لبه‌های سوبل: خروجی = ImageData لبه‌ها در ابعاد کوچک‌شده ----------
  function sobel(gl, scale) {
    const w = Math.max(8, Math.ceil(W / scale));
    const h = Math.max(8, Math.ceil(H / scale));
    if (edge.width !== w || edge.height !== h) {
      edge.width = w;
      edge.height = h;
    }
    ectx.setTransform(1, 0, 0, 1, 0, 0);
    ectx.globalCompositeOperation = "source-over";
    ectx.globalAlpha = 1;
    ectx.filter = "none";
    ectx.imageSmoothingEnabled = true;
    ectx.clearRect(0, 0, w, h);
    ectx.drawImage(gl, 0, 0, w, h);
    const src = ectx.getImageData(0, 0, w, h);
    const d = src.data;
    const L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      L[i] = ((0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255) * (d[i * 4 + 3] / 255);
    }
    const out = new ImageData(w, h);
    const o = out.data;
    const M = new Float32Array(w * h); // بزرگی لبه
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const gx = L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - 1] - L[i + w - 1];
        const gy = L[i + w - 1] + 2 * L[i + w] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - w] - L[i - w + 1];
        M[i] = Math.sqrt(gx * gx + gy * gy);
      }
    }
    return { w, h, M, L, out };
  }

  // ---------- حالت وکتور آرکید: فقط خطوط نئونی روی مشکی ----------
  function renderVector(gl, fx, t) {
    const { w, h, M, L, out } = sobel(gl, fx.scale || 2);
    const o = out.data;
    const [c0, c1, c2] = fx.colors;
    const th = fx.thresh ?? 0.1;
    for (let i = 0; i < w * h; i++) {
      const m = M[i];
      if (m > th) {
        const k = clamp01((m - th) / 0.55);
        // کم‌نور → c0 ، متوسط → c1 ، پرنور → c2
        let a = c0, b = c1, u = k * 2;
        if (k > 0.5) {
          a = c1;
          b = c2;
          u = (k - 0.5) * 2;
        }
        const r = a[0] + (b[0] - a[0]) * u;
        const g = a[1] + (b[1] - a[1]) * u;
        const bl = a[2] + (b[2] - a[2]) * u;
        o[i * 4] = r;
        o[i * 4 + 1] = g;
        o[i * 4 + 2] = bl;
        o[i * 4 + 3] = Math.round(255 * clamp01(0.35 + k));
      } else if (L[i] > 0.2) {
        // سطح‌های خیلی روشن: هاشور نقطه‌ای کم‌رنگ برای حس حجم
        const v = clamp01((L[i] - 0.2) * 1.4);
        o[i * 4] = 255;
        o[i * 4 + 1] = 120;
        o[i * 4 + 2] = 40;
        o[i * 4 + 3] = Math.round(26 * v);
      }
    }
    // رسم لبه‌ها روی بافر
    if (base.width !== w || base.height !== h) {
      base.width = w;
      base.height = h;
    }
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.putImageData(out, 0, 0);

    reset();
    ctx.fillStyle = fx.bg || "#06050a";
    ctx.fillRect(0, 0, W, H);
    if (fx.solid) drawVectorBg(t, fx);
    // هاله‌ی نئون: نسخه‌ی تار با screen
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = clamp01(0.9 * (fx.glow ?? 1));
    ctx.filter = `blur(${Math.round(W / 26)}px) saturate(1.4)`;
    ctx.drawImage(base, 0, 0, w, h, 0, 0, W, H);
    ctx.globalAlpha = 0.55 * (fx.glow ?? 1);
    ctx.filter = `blur(${Math.max(2, Math.round(W / 120))}px)`;
    ctx.drawImage(base, 0, 0, w, h, 0, 0, W, H);
    // خطوط تیز
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 1;
    ctx.filter = "none";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(base, 0, 0, w, h, 0, 0, W, H);
    // خطوط اسکن ظریف CRT + وینیت
    reset();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = scanPattern;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.55;
    ctx.drawImage(vig, 0, 0);
    // هاله‌ی گرم مرکزی
    reset();
    ctx.globalCompositeOperation = "lighter";
    const gl0 = ctx.createRadialGradient(W / 2, H * 0.56, 0, W / 2, H * 0.56, W * 0.62);
    gl0.addColorStop(0, "rgba(255,110,30,0.20)");
    gl0.addColorStop(1, "rgba(255,110,30,0)");
    ctx.fillStyle = gl0;
    ctx.fillRect(0, 0, W, H);
    reset();
  }

  // ---------- تپه/زمین پیکسلی برای LCD ----------
  function drawLcdHills(fx) {
    if (!fx.clouds) return;
    const p = fx.pixel || 8;
    const cw = W / p;
    const ch = H / p;
    const fill = "rgb(139,172,15)";
    const dark = "rgb(48,98,48)";
    const cell = (cx, cy) => ctx.fillRect(Math.round(cx) * p, Math.round(cy) * p, p, p);
    reset();
    ctx.imageSmoothingEnabled = false;
    // دو ردیف تپه با دو ارتفاع (پله‌ای)
    for (const [base, amp, col] of [
      [ch * 0.57, ch * 0.075, fill],
      [ch * 0.64, ch * 0.055, dark],
    ]) {
      ctx.fillStyle = col;
      for (let x = 0; x < cw; x++) {
        const n = Math.sin(x * 0.085 + (col === fill ? 0.6 : 2.2)) * 0.55 + Math.sin(x * 0.21 + 1.1) * 0.3;
        const top = Math.round(base + (n - 0.4) * amp);
        for (let y = top; y < ch; y++) {
          // باند پایین فقط تا بالای نوار متن ادامه دارد
          if (col === dark && y > ch * 0.72) continue;
          cell(x, y);
        }
      }
    }
    reset();
  }

  // ---------- پس‌زمینه‌ی وکتور: خورشید نئونی، خط افق و شبکه‌ی پرسپکتیو ----------
  function drawVectorBg(t, fx) {
    reset();
    ctx.save();
    // خورشید نئونی پشت مدل
    const cx = W * 0.5;
    const cy = H * 0.4;
    const R = W * 0.33;
    const sunG = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    sunG.addColorStop(0, "rgba(255,214,92,0.95)");
    sunG.addColorStop(0.45, "rgba(255,122,32,0.85)");
    sunG.addColorStop(1, "rgba(120,30,14,0.0)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    // نوارهای افقی داخل خورشید (حس رترو)
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = fx.bg || "#06050a";
    for (let i = 0; i < 5; i++) {
      const y = cy + R * (0.12 + i * 0.17);
      ctx.fillRect(cx - R, y, R * 2, 3 + i * 3.2);
    }
    // خطوط افق
    const hy = H * 0.62;
    ctx.strokeStyle = "rgba(255,122,32,0.55)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = hy + Math.pow(i / 8, 1.9) * H * 0.36;
      ctx.globalAlpha = 0.55 - i * 0.045;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // خطوط همگرا به نقطه‌ی گریز
    const vx = W * 0.5;
    ctx.globalAlpha = 0.42;
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath();
      ctx.moveTo(vx + i * W * 0.035, hy);
      ctx.lineTo(vx + i * W * 0.23, H);
      ctx.stroke();
    }
    ctx.restore();
    reset();
  }

  // ---------- حالت LCD سبز: ۴ طیف سبز + شبکه‌ی پیکسل + خط دور تیره ----------
  function renderLcd(gl, fx, t, style) {
    const p = fx.pixel || 8;
    const pal = fx.palette || [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];
    const w = Math.round(W / p);
    const h = Math.round(H / p);
    if (base.width !== w || base.height !== h) {
      base.width = w;
      base.height = h;
    }
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.globalCompositeOperation = "source-over";
    bctx.globalAlpha = 1;
    bctx.filter = "none";
    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = "high";
    bctx.clearRect(0, 0, w, h);
    // زمینه = روشن‌ترین سبز
    const bg = pal[3];
    bctx.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`;
    bctx.fillRect(0, 0, w, h);
    bctx.drawImage(gl, 0, 0, w, h);
    const img = bctx.getImageData(0, 0, w, h);
    const d = img.data;
    // روشنایی هر سلول
    const L = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const a = d[i * 4 + 3] / 255;
      const r = d[i * 4] * a + bg[0] * (1 - a);
      const g = d[i * 4 + 1] * a + bg[1] * (1 - a);
      const b = d[i * 4 + 2] * a + bg[2] * (1 - a);
      L[i] = clamp01((0.3 * r + 0.59 * g + 0.11 * b) / 255);
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const l = L[i];
        // خط دور تیره برای سیلوئت و جزئیات (مثل اسپرایت گیم‌بوی)
        const xm = x > 0 ? L[i - 1] : l;
        const ym = y > 0 ? L[i - w] : l;
        const grad = Math.abs(l - xm) + Math.abs(l - ym);
        let k;
        if (grad > 0.09) k = 0;
        else k = l < 0.2 ? 0 : l < 0.42 ? 1 : l < 0.6 ? 2 : 3;
        const c = pal[k];
        d[i * 4] = c[0];
        d[i * 4 + 1] = c[1];
        d[i * 4 + 2] = c[2];
        d[i * 4 + 3] = 255;
      }
    }
    bctx.putImageData(img, 0, 0);

    reset();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(base, 0, 0, w, h, 0, 0, w * p, h * p);
    // تپه‌های پیکسلی پس‌زمینه (مثل صفحه‌ی بازی‌های هند‌هلد): فقط در نیمه‌ی پایین
    drawLcdHills(fx);
    // شبکه‌ی پیکسل
    reset();
    ctx.fillStyle = "rgba(15,56,15,0.17)";
    for (let x = p; x < W; x += p) ctx.fillRect(x - 1, 0, 1, H);
    for (let y = p; y < H; y += p) ctx.fillRect(0, y - 1, W, 1);
    // وینیت LCD + برق ملایم شیشه
    reset();
    ctx.globalAlpha = 0.28;
    ctx.drawImage(vig, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.fillRect(0, 0, W, H * 0.2);
    // خطوط اسکن افقی ریز
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = scanPattern;
    ctx.fillRect(0, 0, W, H);
    reset();
  }

  // ---------- باران (فقط nextgen) ----------
  function drawRain(amt, t) {
    const N = Math.round(64 * amt);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (let i = 0; i < N; i++) {
      const x0 = hash(i * 3.1 + 1) * (W + 80) - 40;
      const sp = 0.55 + hash(i * 7.7 + 2) * 0.75;
      const len = W * (0.05 + hash(i * 1.7 + 5) * 0.07);
      const y = (((hash(i * 5.3 + 3) + t * sp) % 1.15) - 0.1) * H;
      const a = 0.1 + hash(i * 2.9) * 0.22;
      ctx.strokeStyle = `rgba(190,214,255,${a.toFixed(3)})`;
      ctx.lineWidth = 1 + (i % 3 === 0 ? 0.6 : 0);
      ctx.beginPath();
      ctx.moveTo(x0 + y * 0.16, y);
      ctx.lineTo(x0 + y * 0.16 - len * 0.16, y + len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- حالت استاندارد / پیکسلی / پوسترایز / خط دور ----------
  function renderStd(gl, fx, t, styleId) {
    const p = Math.max(1, fx.pixel || 1);
    const bw = p > 1 ? Math.ceil(W / p) : W;
    const bh = p > 1 ? Math.ceil(H / p) : H;
    drawBase(gl, fx, bw, bh, t);

    reset();
    if (p > 1) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(base, 0, 0, bw, bh, 0, 0, bw * p, bh * p);
    } else {
      if (fx.blur) ctx.filter = `blur(${fx.blur}px)`;
      ctx.drawImage(base, 0, 0);
      ctx.filter = "none";
    }

    // پوسترایز رنگی (به‌جای خامه‌ای‌کردن کانال‌ها، هر پیکسل به پالت ۴ رنگی سبک نگاشت می‌شود)
    if (p === 1 && fx.palette4 && STYLE_PALETTE[styleId]) {
      const img = ctx.getImageData(0, 0, W, H);
      const d = img.data;
      const pal = STYLE_PALETTE[styleId].map((h) => [
        parseInt(h.slice(1, 3), 16),
        parseInt(h.slice(3, 5), 16),
        parseInt(h.slice(5, 7), 16),
      ]);
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a < 8) continue;
        const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
        // ۳ آستانه → ۴ سطح رنگی؛ آلفا دست‌نخورده می‌ماند تا لبه‌های نرم با پس‌زمینه قاطی شوند
        const k = l < 0.24 ? 0 : l < 0.48 ? 1 : l < 0.74 ? 2 : 3;
        const c = pal[k];
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
      }
      ctx.putImageData(img, 0, 0);
    }

    // رنگ‌مایه (soft-light)
    if (fx.tint) {
      reset();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = fx.tint[1];
      ctx.fillStyle = fx.tint[0];
      ctx.fillRect(0, 0, W, H);
    }

    // خط دور (cel-shaded)
    if (fx.ink) {
      const ink = fx.ink;
      const { w, h, M, out } = sobel(gl, ink.scale || 2);
      const o = out.data;
      const [ir, ig, ib] = ink.color || [16, 18, 48];
      for (let i = 0; i < w * h; i++) {
        const m = M[i];
        if (m > ink.thresh) {
          const k = clamp01((m - ink.thresh) / 0.22);
          o[i * 4] = ir;
          o[i * 4 + 1] = ig;
          o[i * 4 + 2] = ib;
          o[i * 4 + 3] = Math.round(255 * k * (ink.alpha ?? 0.8));
        }
      }
      if (base.width !== w || base.height !== h) {
        base.width = w;
        base.height = h;
      }
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.putImageData(out, 0, 0);
      reset();
      ctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(base, 0, 0, w, h, 0, 0, W, H);
    }

    // بلوم نرم
    if (fx.bloom > 0) {
      reset();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = fx.bloom;
      ctx.filter = `blur(${fx.bloomBlur || 14}px) brightness(1.4) saturate(1.25)`;
      ctx.drawImage(gl, 0, 0, W, H);
      ctx.filter = "none";
    }

    // ماه و باران (nextgen)
    if (fx.moon) {
      reset();
      const mx = W * 0.72;
      const my = H * 0.3;
      const mr = W * 0.085;
      const mg = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 4.2);
      mg.addColorStop(0, "rgba(180,208,255,0.42)");
      mg.addColorStop(0.4, "rgba(100,140,220,0.16)");
      mg.addColorStop(1, "rgba(60,100,200,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr * 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(214,228,255,0.9)";
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    if (fx.rain > 0) {
      reset();
      drawRain(fx.rain, t);
    }

    // خطوط اسکن
    if (fx.scanlines > 0) {
      reset();
      ctx.globalAlpha = fx.scanlines;
      ctx.fillStyle = scanPattern;
      ctx.fillRect(0, 0, W, H);
    }

    // دانه‌ی فیلم
    if (fx.grain > 0) {
      reset();
      const frame = Math.round(t * 30);
      const ox = Math.floor(hash(frame * 1.37 + 3) * GRAIN);
      const oy = Math.floor(hash(frame * 2.11 + 9) * GRAIN);
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = fx.grain;
      ctx.translate(-ox, -oy);
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, W + GRAIN, H + GRAIN);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    // وینیت
    if (fx.vignette > 0) {
      reset();
      ctx.globalAlpha = fx.vignette;
      ctx.drawImage(vig, 0, 0);
    }
    reset();
  }

  return {
    width: W,
    height: H,
    render(gl, style, time) {
      const fx = style && style.fx ? style.fx : { mode: "none" };
      if (!fx || fx.mode === "none") {
        reset();
        ctx.clearRect(0, 0, W, H);
        return;
      }
      if (fx.mode === "vector") return renderVector(gl, fx, time);
      if (fx.mode === "lcd") return renderLcd(gl, fx, time, style);
      return renderStd(gl, fx, time, style && style.id);
    },
  };
}
