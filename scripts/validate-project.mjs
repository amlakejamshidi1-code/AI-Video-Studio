#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectArg = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const checkFiles = process.argv.includes("--check-files");
const projectDir = path.resolve(ROOT, projectArg || "content/projects/sample-motion-001");
const relativeProject = path.relative(ROOT, projectDir);

if (relativeProject.startsWith("..") || path.isAbsolute(relativeProject)) {
  console.error("✗ Project path must stay inside the repository.");
  process.exit(2);
}

const errors = [];
const readJson = (name) => {
  const file = path.join(projectDir, name);
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) {
    errors.push(`${name}: ${error.code === "ENOENT" ? "file not found" : `invalid JSON — ${error.message}`}`);
    return null;
  }
};
const unique = (items, label) => {
  const ids = items.map((item) => item?.id).filter(Boolean);
  if (new Set(ids).size !== ids.length) errors.push(`${label}: duplicate IDs`);
};
const validRange = (item, duration, label) => {
  if (!Number.isFinite(item.start) || !Number.isFinite(item.end) || item.start < 0 || item.end <= item.start || item.end > duration) {
    errors.push(`${label}: invalid time range (${item.start}–${item.end})`);
  }
};

const research = readJson("research.json");
const story = readJson("story.json");
const storyboard = readJson("storyboard.json");
const manifest = readJson("assets.json");
if ([research, story, storyboard, manifest].some((value) => value === null)) {
  console.error(errors.map((error) => `✗ ${error}`).join("\n"));
  process.exit(1);
}

const projectId = path.basename(projectDir);
for (const [name, data] of Object.entries({ research, story, storyboard })) {
  if (data.schema_version !== "1.0.0") errors.push(`${name}: unsupported schema_version`);
  if (data.project_id !== projectId) errors.push(`${name}: project_id must match folder name (${projectId})`);
}
if (manifest.schema_version !== "1.0.0") errors.push("assets: unsupported schema_version");

unique(research.sources || [], "research.sources");
unique(research.claims || [], "research.claims");
unique(story.beats || [], "story.beats");
unique(storyboard.scenes || [], "storyboard.scenes");
unique(manifest.assets || [], "assets");

const sourceIds = new Set((research.sources || []).map((item) => item.id));
const claimIds = new Set((research.claims || []).map((item) => item.id));
const assetIds = new Set((manifest.assets || []).map((item) => item.id));
const duration = story.format?.duration_seconds;
if (!Number.isFinite(duration) || duration < 5 || duration > 180) errors.push("story.format.duration_seconds must be between 5 and 180");
if (story.format?.language !== "en") errors.push("story.format.language must be en");
if (story.format?.aspect_ratio !== "9:16") errors.push("MVP currently supports 9:16 only");

for (const claim of research.claims || []) {
  if (!Array.isArray(claim.source_ids) || claim.source_ids.length === 0) errors.push(`claim ${claim.id}: at least one source is required`);
  for (const id of claim.source_ids || []) if (!sourceIds.has(id)) errors.push(`claim ${claim.id}: unknown source ${id}`);
  if (claim.verification_status !== "verified") errors.push(`claim ${claim.id}: only verified claims may enter production`);
}
for (const beat of story.beats || []) {
  validRange(beat, duration, `beat ${beat.id}`);
  for (const id of beat.claim_ids || []) if (!claimIds.has(id)) errors.push(`beat ${beat.id}: unknown claim ${id}`);
  for (const id of beat.claim_ids || []) {
    const claim = (research.claims || []).find((item) => item.id === id);
    if (claim && claim.verification_status !== "verified") errors.push(`beat ${beat.id}: claim ${id} is not verified`);
  }
}

const composition = storyboard.composition || {};
if (composition.width !== 1080 || composition.height !== 1920) errors.push("MVP composition must be 1080x1920");
if (composition.fps !== 30) errors.push("MVP composition must be 30 fps");
if (composition.duration_seconds !== duration) errors.push("story and storyboard durations must match");

const sceneTypes = new Set(["hero_object", "scientific_process", "comparison", "reveal", "character", "text_only", "abstract_motion"]);
const cameraPresets = new Set(["wide", "medium", "closeup", "hero_closeup", "top_down", "side", "orbit"]);
const cameraMotions = new Set(["static", "slow_push_in", "pull_back", "orbit", "track", "pan", "tilt"]);
const objectMotions = new Set(["none", "rotate_x", "rotate_y", "rotate_z", "move_forward", "move_backward", "pulse", "orbit", "fade_in"]);
const geometries = new Set(["sphere", "box", "torus", "cone", "cylinder", "icosahedron", "torus_knot"]);
const captionPositions = new Set(["upper_safe", "center", "lower_safe"]);
const captionAnimations = new Set(["none", "fade_in", "fade_up", "fade_out", "scale_in"]);
const orderedScenes = [...(storyboard.scenes || [])].sort((a, b) => a.start - b.start);
for (let index = 0; index < orderedScenes.length; index++) {
  const scene = orderedScenes[index];
  validRange(scene, composition.duration_seconds, `scene ${scene.id}`);
  if (!sceneTypes.has(scene.type)) errors.push(`scene ${scene.id}: unsupported scene type ${scene.type}`);
  if (!cameraPresets.has(scene.camera?.preset)) errors.push(`scene ${scene.id}: unsupported camera preset ${scene.camera?.preset}`);
  if (!cameraMotions.has(scene.camera?.motion)) errors.push(`scene ${scene.id}: unsupported camera motion ${scene.camera?.motion}`);
  if (index > 0 && orderedScenes[index - 1].end > scene.start) errors.push(`scene ${scene.id}: overlapping scenes are not supported by this renderer MVP`);
  const declaredAssets = new Set(scene.asset_ids || []);
  for (const id of scene.asset_ids || []) if (!assetIds.has(id)) errors.push(`scene ${scene.id}: unknown asset ${id}`);
  for (const object of scene.objects || []) {
    if (!assetIds.has(object.asset_id)) errors.push(`scene ${scene.id}: unknown object asset ${object.asset_id}`);
    if (!declaredAssets.has(object.asset_id)) errors.push(`scene ${scene.id}: object asset ${object.asset_id} must also appear in asset_ids`);
    if (!objectMotions.has(object.motion)) errors.push(`scene ${scene.id}: unsupported object motion ${object.motion}`);
  }
  if (scene.caption && !captionPositions.has(scene.caption.position)) errors.push(`scene ${scene.id}: unsupported caption position`);
  if (scene.caption && !captionAnimations.has(scene.caption.animation)) errors.push(`scene ${scene.id}: unsupported caption animation`);
}

for (const asset of manifest.assets || []) {
  const normalized = asset.path?.replaceAll("\\", "/");
  if (!normalized || normalized.startsWith("/") || normalized.split("/").includes("..")) errors.push(`asset ${asset.id}: path must be repository-relative and cannot traverse directories`);
  if (asset.metadata?.geometry && !geometries.has(asset.metadata.geometry)) errors.push(`asset ${asset.id}: unsupported procedural geometry ${asset.metadata.geometry}`);
  if (checkFiles && normalized && !asset.metadata?.geometry && !fs.existsSync(path.resolve(ROOT, normalized))) errors.push(`asset ${asset.id}: file does not exist: ${normalized}`);
}

if (errors.length) {
  console.error(errors.map((error) => `✗ ${error}`).join("\n"));
  process.exit(1);
}
console.log(`✓ Project ${projectId} passed structural validation.`);
console.log(`  ${research.sources.length} sources · ${research.claims.length} claims · ${story.beats.length} beats · ${storyboard.scenes.length} scenes · ${manifest.assets.length} assets`);
console.log("  Code renderer MVP: procedural geometry + GLB assets + deterministic motion + timed captions.");
