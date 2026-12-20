// ============================================================
//  پل بین HyperFrames و صحنه‌ی Three.js
//  - setup یک promise در window.__hf.buildReady ثبت می‌کند
//  - هر hf-seek فریم خودش را با waitUntil ثبت می‌کند
//  - هر زمان فقط از روی t رسم می‌شود (بدون requestAnimationFrame / تایمر)
// ============================================================
import * as THREE from "three";
import { createScene } from "./scene.js";

const READY_KEY = "studio-3d";
const root = document.querySelector("[data-composition-id]");
const canvas = document.getElementById("stage-canvas");
const width = Number(root.dataset.width);
const height = Number(root.dataset.height);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(width, height, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);

const { scene, camera, poseAt } = await createScene({
  aspect: width / height,
  models: {
    rabies: "assets/models/rabies.glb",
    vial: "assets/models/vial.glb",
  },
});

const pixel = new Uint8Array(4);
function waitForGpu() {
  const gl = renderer.getContext();
  renderer.setRenderTarget(null);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
}

let shownTime = null;

// فریم اول (گرم‌کردن شیدرها) قبل از هر seek رسم می‌شود و ثبت نمی‌شود
async function setup() {
  poseAt(0);
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  waitForGpu();
}

function draw(time) {
  if (time === shownTime) return;
  shownTime = null;
  poseAt(time);
  renderer.render(scene, camera);
  waitForGpu();
  shownTime = time;
}

const ready = setup();
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady[READY_KEY] = ready;

let queue = ready;
window.addEventListener("hf-seek", (event) => {
  const { time } = event.detail;
  queue = queue
    .catch(() => {})
    .then(() => ready)
    .then(() => draw(time));
  event.detail.waitUntil(queue);
});
