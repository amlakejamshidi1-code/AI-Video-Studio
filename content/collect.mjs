#!/usr/bin/env node
// ============================================================
//  جمع‌کننده‌ی روزانه‌ی سوژه‌های وایرال (بدون کلید API و بدون وابستگی npm)
//  اجرا:  node content/collect.mjs [--date YYYY-MM-DD]
//
//  خروجی:
//    content/inbox/YYYY-MM-DD.json   داده‌ی کامل برای ماشین/ایجنت
//    content/inbox/YYYY-MM-DD.md     همان داده به‌صورت خوانا برای ایده‌دهی
//  و همه‌ی آیتم‌های این inbox در content/seen.json ثبت می‌شوند تا فردا تکرار نشوند.
//
//  منابع: YouTube RSS (۱۰ کانال)، Hacker News (Algolia)، Wikipedia (featured + on this day)،
//         ScienceDaily RSS، Quanta RSS، NASA RSS.
//  Reddit و NASA APOD از این شبکه در دسترس نیستند و عمداً نیستند.
// ============================================================
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content");
const TZ = "Asia/Tehran";

// ---------- آرگومان‌ها ----------
const argv = process.argv.slice(2);
const argDate = argv.includes("--date") ? argv[argv.indexOf("--date") + 1] : null;
const noSeen = argv.includes("--no-seen");

// ---------- تاریخ به وقت تهران ----------
function tehranParts(d = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const [year, month, day] = fmt.format(d).split("-").map(Number);
  return { year, month, day, iso: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` };
}
const today = argDate || tehranParts().iso;

// ---------- HTTP ----------
const UA_BOT = "ai-video-studio/1.0 (personal content research; contact: local)";
async function get(url, { ua = UA_BOT, timeout = 15000 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": ua, Accept: "*/*" },
        signal: AbortSignal.timeout(timeout),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 600));
    }
  }
  throw lastErr;
}

// ---------- ابزار متن ----------
const stripTags = (s) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}
const cleanTitle = (s) => stripTags(decodeEntities(s)).replace(/\s+/g, " ").trim();

function normUrl(u) {
  try {
    const x = new URL(u);
    x.hash = "";
    for (const k of [...x.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|ref$|mc_|_hs|igshid)/i.test(k)) x.searchParams.delete(k);
    }
    let s = x.toString().replace(/\/$/, "");
    return s.toLowerCase();
  } catch {
    return String(u).trim().toLowerCase();
  }
}
const titleKey = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
    .trim()
    .split(" ")
    .slice(0, 9)
    .join(" ");

const ageDays = (iso) => {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, (Date.now() - t) / 86400000);
};
const round1 = (n) => Math.round(n * 10) / 10;
const clamp = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));
const fmtNum = (n) => {
  if (n == null) return "—";
  if (n >= 1e6) return `${round1(n / 1e6)}M`;
  if (n >= 1e3) return `${round1(n / 1e3)}K`;
  return String(Math.round(n));
};

// ---------- منابع ----------
const YT_CHANNELS = [
  { name: "Veritasium", id: "UCHnyfMqiRRG1u-2MsSQLbXA" },
  { name: "Kurzgesagt", id: "UCsXVk37bltHxD1rDPwtNM8Q" },
  { name: "Real Engineering", id: "UCR1IuLEqb6UEA_zQ81kwXfg" },
  { name: "Practical Engineering", id: "UCAK3X_yAuxrQo_6q_mzPK8w" },
  { name: "Animagraffs", id: "UCnZeeKO8qVdtkrA4-uKhtTw" },
  { name: "MinutePhysics", id: "UCUHW94eEFW7hkUMVaZz4eDg" },
  { name: "Mark Rober", id: "UCY1kMZp36IQSyNx_9h4mpCg" },
  { name: "Branch Education", id: "UCdp4_l1vPmpN-gDbUwhaRUQ" },
  { name: "Jared Owen", id: "UCbsfyGlrjrKQC0gbzK0-EiA" },
  { name: "The Science Asylum", id: "UCXgNowiGxwwnLeQ7DXTwXPg" },
];
const YT_MAX_AGE_DAYS = 21;

const HN_MIN_POINTS = 150;
const HN_MAX_AGE_DAYS = 2;

const FEEDS = [
  { key: "sciencedaily", label: "ScienceDaily (top science)", url: "https://www.sciencedaily.com/rss/top/science.xml", limit: 7 },
  { key: "quanta", label: "Quanta Magazine", url: "https://www.quantamagazine.org/feed/", limit: 6 },
  { key: "nasa", label: "NASA", url: "https://www.nasa.gov/feed/", limit: 5 },
];

// ---------- پارسرها ----------
function parseRssItems(xml) {
  const out = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = re.exec(xml))) {
    const b = m[1];
    const grab = (tag) => {
      const mm = b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
      return mm ? mm[1] : "";
    };
    out.push({
      title: cleanTitle(grab("title")),
      url: decodeEntities(grab("link")).trim(),
      published: new Date(grab("pubDate") || grab("dc:date")).toISOString(),
      summary: stripTags(decodeEntities(grab("description"))).slice(0, 240),
    });
  }
  return out;
}

function parseYouTubeFeed(xml, channelName) {
  const out = [];
  const re = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = re.exec(xml))) {
    const b = m[1];
    const title = b.match(/<title>([\s\S]*?)<\/title>/);
    const link = b.match(/<link rel="alternate" href="([^"]+)"/);
    const published = b.match(/<published>([^<]+)<\/published>/);
    const views = b.match(/<media:statistics views="(\d+)"/);
    const likes = b.match(/<media:starRating count="(\d+)"/);
    if (!title || !link) continue;
    out.push({
      title: cleanTitle(title[1]),
      url: decodeEntities(link[1]),
      published: published ? new Date(published[1]).toISOString() : null,
      views: views ? Number(views[1]) : null,
      likes: likes ? Number(likes[1]) : null,
      channel: channelName,
    });
  }
  return out;
}

// ---------- امتیاز «داغی» ۰ تا ۱۰۰ ----------
// یوتیوب: بازدید لگاریتمی (۱K → ۰ ، ۱٫۵M → ۱۰۰) × تازگی
function ytHeat(views, age) {
  if (views == null) return null;
  const base = clamp(((Math.log10(views + 1) - 3) / (Math.log10(1_500_000) - 3)) * 100);
  const fresh = Math.exp(-Math.max(0, (age ?? 30) - 3) / 14); // ۳ روز اول بدون جریمه
  return round1(base * fresh);
}

// ---------- جمع‌آوری ----------
const items = [];
const sourceStatus = [];

function add(item) {
  if (!item.title || !item.url) return;
  items.push({ ...item, _u: normUrl(item.url), _t: titleKey(item.title) });
}

async function collectYouTube() {
  const results = await Promise.allSettled(
    YT_CHANNELS.map(async (ch) => {
      const xml = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.id}`);
      return { ch, vids: parseYouTubeFeed(xml, ch.name) };
    }),
  );
  let ok = 0;
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    ok++;
    for (const v of r.value.vids) {
      const age = v.published ? ageDays(v.published) : 99;
      if (age > YT_MAX_AGE_DAYS) continue;
      const heat = ytHeat(v.views, age);
      if (heat == null) continue;
      add({
        source: "youtube",
        sourceLabel: "YouTube",
        title: v.title,
        url: v.url,
        published: v.published,
        ageDays: round1(age),
        heat,
        metrics: { views: v.views, likes: v.likes, channel: v.channel },
      });
    }
  }
  sourceStatus.push(`YouTube: ${ok}/${YT_CHANNELS.length} کانال`);
  for (const r of results) if (r.status === "rejected") sourceStatus.push(`  ! کانال ناموفق: ${r.reason?.message || r.reason}`);
}

async function collectHackerNews() {
  const since = Math.floor(Date.now() / 1000 - HN_MAX_AGE_DAYS * 86400);
  const r = await get(
    `https://hn.algolia.com/api/v1/search?tags=story&numericFilters=points%3E${HN_MIN_POINTS},created_at_i%3E${since}&hitsPerPage=30`,
  );
  const data = JSON.parse(r);
  let n = 0;
  for (const h of data.hits || []) {
    if (!h.title) continue;
    const url = h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
    const pts = h.points || 0;
    const comments = h.num_comments || 0;
    const heat = round1(clamp(pts / 12 + comments / 40)); // ۱۲۰۰ امتیاز ≈ ۱۰۰
    add({
      source: "hackernews",
      sourceLabel: "Hacker News",
      title: cleanTitle(h.title),
      url,
      published: new Date(h.created_at_i * 1000).toISOString(),
      ageDays: round1(ageDays(new Date(h.created_at_i * 1000).toISOString()) ?? 0),
      heat,
      metrics: { points: pts, comments },
      discussUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
    });
    n++;
  }
  sourceStatus.push(`Hacker News: ${n} آیتم`);
}

async function collectWikipedia() {
  const { year, month, day } = (() => {
    const [y, m, d] = today.split("-").map(Number);
    return { year: y, month: m, day: d };
  })();
  let n = 0;
  // ۱) مقاله‌ی ویژه‌ی امروز
  try {
    const data = JSON.parse(await get(`https://api.wikimedia.org/feed/v1/wikipedia/en/featured/${year}/${month}/${day}`));
    if (data.tfa && data.tfa.title) {
      const t = data.tfa;
      add({
        source: "wikipedia",
        sourceLabel: "Wikipedia — featured article",
        title: cleanTitle(t.titles?.normalized || t.title.replace(/_/g, " ")),
        url: t.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${t.title}`,
        published: new Date().toISOString(),
        ageDays: 0,
        heat: 55,
        metrics: { extract: stripTags(t.extract || "").slice(0, 300) },
      });
      n++;
    }
  } catch (e) {
    sourceStatus.push(`  ! Wikipedia featured: ${e.message}`);
  }
  // ۲) رویدادهای امروز
  try {
    const data = JSON.parse(await get(`https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/selected/${month}/${day}`));
    (data.selected || []).slice(0, 10).forEach((ev, i) => {
      const page = ev.pages?.[0];
      if (!ev.text || !page) return;
      add({
        source: "wikipedia",
        sourceLabel: "Wikipedia — on this day",
        title: cleanTitle(ev.text).slice(0, 220),
        url: page.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${page.title}`,
        published: new Date().toISOString(),
        ageDays: 0,
        heat: round1(52 - i * 2),
        metrics: { topics: (ev.pages || []).slice(0, 3).map((p) => (p.titles?.normalized || p.title || "").replace(/_/g, " ")) },
      });
      n++;
    });
  } catch (e) {
    sourceStatus.push(`  ! Wikipedia onthisday: ${e.message}`);
  }
  sourceStatus.push(`Wikipedia: ${n} آیتم`);
}

async function collectFeeds() {
  for (const feed of FEEDS) {
    try {
      const xml = await get(feed.url, { ua: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36" });
      let n = 0;
      for (const it of parseRssItems(xml).slice(0, feed.limit)) {
        const age = it.published ? ageDays(it.published) : null;
        if (age != null && age > 10) continue;
        add({
          source: feed.key,
          sourceLabel: feed.label,
          title: it.title.slice(0, 200),
          url: it.url,
          published: it.published,
          ageDays: age == null ? null : round1(age),
          heat: round1(28 + clamp(18 - (age ?? 0) * 2, 0, 18)), // تازه‌ها ≈ ۴۶، کهنه‌تر ≈ ۲۸
          metrics: { summary: it.summary },
        });
        n++;
      }
      sourceStatus.push(`${feed.label}: ${n} آیتم`);
    } catch (e) {
      sourceStatus.push(`  ! ${feed.label}: ${e.message}`);
    }
  }
}

// ---------- main ----------
async function main() {
  await Promise.allSettled([collectYouTube(), collectHackerNews(), collectWikipedia(), collectFeeds()]);

  // حذف تکراری‌ها (هم URL هم عنوان) و نگه‌داشتن بالاترین heat
  const byId = new Map();
  for (const it of items) {
    const prev = byId.get(it._u) || byId.get(it._t);
    if (!prev || it.heat > prev.heat) {
      byId.set(it._u, it);
      byId.set(it._t, it);
    }
  }
  let ranked = [...new Set(byId.values())].sort((a, b) => b.heat - a.heat);

  // فیلتر موارد دیده‌شده
  const seenFile = path.join(CONTENT, "seen.json");
  let seen = { updated: null, ids: {} };
  try {
    seen = JSON.parse(await readFile(seenFile, "utf8"));
    if (!seen.ids) seen.ids = {};
  } catch {}
  const before = ranked.length;
  if (!noSeen) ranked = ranked.filter((it) => !seen.ids[it._u] && !seen.ids[it._t]);
  const removed = before - ranked.length;

  // سقف کلی
  ranked = ranked.slice(0, 60);

  // ---------- نوشتن خروجی ----------
  const inboxDir = path.join(CONTENT, "inbox");
  const ideasDir = path.join(CONTENT, "ideas");
  await mkdir(inboxDir, { recursive: true });
  await mkdir(ideasDir, { recursive: true });

  const clean = ranked.map((it) => {
    const { _u, _t, ...rest } = it;
    return rest;
  });
  const jsonOut = {
    date: today,
    tz: TZ,
    generatedAt: new Date().toISOString(),
    sources: sourceStatus,
    count: clean.length,
    items: clean,
  };
  await writeFile(path.join(inboxDir, `${today}.json`), JSON.stringify(jsonOut, null, 2) + "\n");

  // --- Markdown ---
  const bySource = new Map();
  for (const it of clean) {
    if (!bySource.has(it.sourceLabel)) bySource.set(it.sourceLabel, []);
    bySource.get(it.sourceLabel).push(it);
  }
  const order = [
    "Wikipedia — featured article",
    "Wikipedia — on this day",
    "YouTube",
    "Hacker News",
    "ScienceDaily (top science)",
    "Quanta Magazine",
    "NASA",
  ];
  const labels = [...bySource.keys()].sort((a, b) => order.indexOf(a) - order.indexOf(b));

  let md = `# Trend inbox — ${today} (Asia/Tehran)\n\n`;
  md += `> ورودی جاب «ایده‌دهی» است. خروجی: \`content/ideas/${today}.md\` (۵ ایده‌ی برتر + دلیل).\n`;
  md += `> تاریخچه: ${removed} آیتمِ دیده‌شده حذف شد؛ امسال ${clean.length} کاندید تازه.\n\n`;
  md += `وضعیت منابع:\n${sourceStatus.map((s) => `- ${s}`).join("\n")}\n\n`;
  md += `## کاندیدها (مرتب‌شده بر اساس Heat = ۰..۱۰۰)\n`;
  for (const label of labels) {
    md += `\n### ${label}\n`;
    for (const it of bySource.get(label)) {
      const meta = [];
      meta.push(`heat ${it.heat}`);
      if (it.metrics?.views != null) meta.push(`${fmtNum(it.metrics.views)} views`);
      if (it.metrics?.likes != null) meta.push(`${fmtNum(it.metrics.likes)} likes`);
      if (it.metrics?.channel) meta.push(it.metrics.channel);
      if (it.metrics?.points != null) meta.push(`${it.metrics.points} pts`);
      if (it.metrics?.comments != null) meta.push(`${it.metrics.comments} comments`);
      if (it.ageDays != null) meta.push(`${it.ageDays}d ago`);
      md += `- **${it.title}** — [لینک](${it.url}) · ${meta.join(" · ")}`;
      if (it.metrics?.summary) md += `\n  - ${it.metrics.summary}`;
      if (it.metrics?.extract) md += `\n  - ${it.metrics.extract}`;
      md += `\n`;
    }
  }
  await writeFile(path.join(inboxDir, `${today}.md`), md);

  // ---------- ثبت در seen ----------
  const cutoff = Date.now() - 90 * 86400000;
  for (const [k, v] of Object.entries(seen.ids)) if (Date.parse(v) < cutoff) delete seen.ids[k];
  for (const it of ranked) {
    seen.ids[it._u] = new Date().toISOString();
    seen.ids[it._t] = new Date().toISOString();
  }
  seen.updated = new Date().toISOString();
  await writeFile(seenFile, JSON.stringify(seen, null, 2) + "\n");

  // ---------- گزارش ----------
  console.log(`✓ inbox: content/inbox/${today}.md (${clean.length} کاندید تازه، ${removed} تکراری حذف شد)`);
  for (const s of sourceStatus) console.log("  " + s);
  console.log("\nTop 10:");
  for (const it of clean.slice(0, 10)) {
    console.log(`  [${String(Math.round(it.heat)).padStart(3)}] ${it.title.slice(0, 88)}  (${it.sourceLabel})`);
  }
}

main().catch((e) => {
  console.error("collect failed:", e);
  process.exit(1);
});
