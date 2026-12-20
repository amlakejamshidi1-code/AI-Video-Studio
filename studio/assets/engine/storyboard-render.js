import * as THREE from "three";
import { createStoryboardRuntime } from "./storyboard-runtime.js";

const root = document.querySelector("[data-composition-id]");
const canvas = document.getElementById("stage-canvas");
const config = JSON.parse(document.getElementById("storyboard-data").textContent);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(config.storyboard.composition.width, config.storyboard.composition.height, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const runtime = await createStoryboardRuntime(config);
const pixel = new Uint8Array(4);
function waitForGpu() {
  const gl = renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
}
let shownTime = null;
function draw(time) {
  if (time === shownTime) return;
  shownTime = null;
  runtime.poseAt(time);
  renderer.render(runtime.scene, runtime.camera);
  waitForGpu();
  shownTime = time;
}
async function setup() {
  runtime.poseAt(0);
  await renderer.compileAsync(runtime.scene, runtime.camera);
  renderer.render(runtime.scene, runtime.camera);
  waitForGpu();
}
const ready = setup();
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["storyboard-3d"] = ready;
let queue = ready;
window.addEventListener("hf-seek", (event) => {
  queue = queue.catch(() => {}).then(() => ready).then(() => draw(event.detail.time));
  event.detail.waitUntil(queue);
});
