#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectArg = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const projectDir = path.resolve(ROOT, projectArg || "content/projects/sample-motion-001");
const projectId = path.basename(projectDir);
const relative = path.relative(ROOT, projectDir);
if (relative.startsWith("..") || path.isAbsolute(relative)) {
  console.error("✗ Project must be inside the repository.");
  process.exit(2);
}

const validation = spawnSync(process.execPath, [path.join(ROOT, "scripts/validate-project.mjs"), projectDir], { cwd: ROOT, encoding: "utf8" });
if (validation.status !== 0) {
  process.stderr.write(validation.stdout || "");
  process.stderr.write(validation.stderr || "");
  process.exit(validation.status || 1);
}
const read = (name) => JSON.parse(fs.readFileSync(path.join(projectDir, name), "utf8"));
const storyboard = read("storyboard.json");
const manifest = read("assets.json");
const outDir = path.join(ROOT, "dist", projectId);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, "assets"), { recursive: true });
fs.mkdirSync(path.join(outDir, "vendor"), { recursive: true });
fs.cpSync(path.join(ROOT, "studio/assets/vendor/three"), path.join(outDir, "vendor/three"), { recursive: true });
fs.cpSync(path.join(ROOT, "studio/assets/engine/storyboard-runtime.js"), path.join(outDir, "assets/storyboard-runtime.js"));
fs.cpSync(path.join(ROOT, "studio/assets/engine/material-opacity.js"), path.join(outDir, "assets/material-opacity.js"));
fs.cpSync(path.join(ROOT, "studio/assets/engine/storyboard-render.js"), path.join(outDir, "assets/storyboard-render.js"));

const runtimeAssets = [];
for (const asset of manifest.assets) {
  const metadata = asset.metadata || {};
  if (metadata.geometry) {
    runtimeAssets.push({ id: asset.id, metadata });
    continue;
  }
  const source = path.resolve(ROOT, asset.path);
  if (!fs.existsSync(source)) throw new Error(`Asset file does not exist: ${asset.path}`);
  const realSource = fs.realpathSync(source);
  const sourceRelative = path.relative(ROOT, realSource);
  if (sourceRelative.startsWith("..") || path.isAbsolute(sourceRelative)) throw new Error(`Asset path resolves outside repository: ${asset.path}`);
  const extension = path.extname(source) || ".bin";
  const targetName = `${asset.id}${extension}`;
  fs.copyFileSync(source, path.join(outDir, "assets", targetName));
  runtimeAssets.push({ id: asset.id, url: `./assets/${targetName}`, metadata });
}

const config = { storyboard, assets: runtimeAssets };
const safeJson = JSON.stringify(config).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e").replaceAll("&", "\\u0026");
const captions = storyboard.scenes.filter((scene) => scene.caption?.text).map((scene, index) => {
  const caption = scene.caption;
  const position = caption.position === "upper_safe" ? "top: 16%;"
    : caption.position === "center" ? "top: 45%;"
    : "top: 72%;";
  const animation = caption.animation || "fade_up";
  return `<div id="caption-${index}" class="clip caption" data-start="${scene.start}" data-duration="${scene.end - scene.start}" style="${position}" data-animation="${animation}">${escapeHtml(caption.text)}</div>`;
}).join("\n");

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

const duration = storyboard.composition.duration_seconds;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${storyboard.composition.width},height=${storyboard.composition.height}">
<title>${escapeHtml(projectId)} — AI Video Studio</title>
<script type="importmap">{"imports":{"three":"./vendor/three/three.module.min.js","three/addons/":"./vendor/three/addons/"}}</script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{box-sizing:border-box}html,body{margin:0;width:${storyboard.composition.width}px;height:${storyboard.composition.height}px;overflow:hidden;background:${escapeHtml(storyboard.style?.background_color || "#090b12")};font-family:Inter,Arial,sans-serif}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:radial-gradient(ellipse at 50% 48%,${escapeHtml(storyboard.style?.accent || "#ff7a35")}22,transparent 58%),${escapeHtml(storyboard.style?.background_color || "#090b12")}}
#stage-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1}
.caption{position:absolute;z-index:2;left:11.1%;width:71.1%;text-align:center;color:#fff;font-size:clamp(44px,7vw,100px);font-weight:800;line-height:1.04;letter-spacing:-.03em;text-wrap:balance;text-shadow:0 4px 24px #000b;padding:0 12px}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="${storyboard.composition.width}" data-height="${storyboard.composition.height}" data-fps="${storyboard.composition.fps}" data-safe-zone="reels">
<canvas id="stage-canvas" class="clip" data-start="0" data-duration="${duration}" data-track-index="0"></canvas>
${captions}
</div>
<script type="application/json" id="storyboard-data">${safeJson}</script>
<script type="module" src="./assets/storyboard-render.js"></script>
<script>
const timeline=gsap.timeline({paused:true});
document.querySelectorAll(".caption").forEach((el)=>{
 const start=Number(el.dataset.start), duration=Number(el.dataset.duration), mode=el.dataset.animation;
 if(mode==="none"){timeline.set(el,{opacity:1},start);return;}
 if(mode==="fade_out"){
  timeline.set(el,{opacity:1},start);
  timeline.to(el,{opacity:0,y:-20,duration:.55,ease:"power2.in"},Math.max(start,start+duration-.55));
  return;
 }
 const from=mode==="scale_in"?{opacity:0,scale:.82,y:24}:mode==="fade_in"?{opacity:0}:{opacity:0,y:42};
 timeline.fromTo(el,from,{opacity:1,scale:1,y:0,duration:.55,ease:"power3.out"},start);
});
window.__timelines=window.__timelines||{};
window.__timelines["main"]=timeline;
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(outDir, "index.html"), html);
fs.writeFileSync(path.join(outDir, "storyboard.json"), JSON.stringify(storyboard, null, 2) + "\n");
fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify({ id: projectId, name: projectId }, null, 2) + "\n");
fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ name: projectId, private: true, type: "module" }, null, 2) + "\n");
console.log(validation.stdout.trim());
console.log(`✓ Compiled ${projectId} to dist/${projectId}`);
console.log("Next: cd dist/" + projectId + " && npx --yes hyperframes@0.10.56 check");
console.log("Then: npx --yes hyperframes@0.10.56 snapshot --at 0,2,5");
console.log("Render: npx --yes hyperframes@0.10.56 render -o ../../renders/" + projectId + ".mp4");
