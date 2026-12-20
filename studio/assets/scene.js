// ============================================================
//  صحنه‌ی سه‌بعدی — «The Most Terrifying Virus on Earth» (Rabies)
//  مدل‌ها: assets/models/rabies.glb (ویروس گلوله‌ای) + vial.glb (واکسن)
//  poseAt(t) فقط تابع زمان است؛ هر فریم مستقل از ترتیب رندر رسم می‌شود.
//
//  خط زمان (ثانیه):
//    0.0– 4.3  هیرو: ویروس وسط قاب، تیتر
//    4.3– 8.9  «شکل گلوله‌ای»: چرخش آرام + چیپ‌های DOM
//    8.9–12.7  کات به عصب: ویروس وارد عصب می‌شود
//   12.7–20.3  سفر در عصب (نوار پیشرفت) تا رسیدن به مغز
//   20.3–24.3  رسیدن به مغز + علائم
//   24.3–29.5  آمار مرگ‌بار (مغز قرمز می‌شود)
//   29.5–35.2  ویال واکسن — ۱۰۰٪ قابل پیشگیری
//   35.2–39.0  پایان
// ============================================================
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const DURATION = 39;

export const T = {
  hookEnd: 4.3,
  shapeEnd: 8.9,
  travelStart: 11.2,
  arrival: 20.3,
  mergeEnd: 21.4,
  statsStart: 24.3,
  vialStart: 29.5,
  outroStart: 35.2,
};

const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (x) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const prog = (t, a, b) => clamp01((t - a) / (b - a));

// عدد شبه‌تصادفی قطعی برای گرد‌وغبار (بدون Math.random)
const seeded = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export async function createScene({ aspect, models }) {
  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(THREE);
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(28, aspect, 0.1, 120);

  // ---------- نورها ----------
  const key = new THREE.SpotLight("#ffd9b3", 420, 0, 0.55, 0.6, 1.6);
  key.position.set(-3.2, 5.4, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.target.position.set(0, 0.1, 0);
  scene.add(key, key.target);

  const rim = new THREE.DirectionalLight("#9fbcff", 2.1);
  rim.position.set(4.2, 3.2, -4.2);
  scene.add(rim);

  const rimWarm = new THREE.DirectionalLight("#ff8a4a", 1.3);
  rimWarm.position.set(-4.2, 1.2, -3.4);
  scene.add(rimWarm);

  const fill = new THREE.PointLight("#ffb070", 6, 0, 2);
  fill.position.set(1.6, 0.4, 3.2);
  scene.add(fill);

  // ---------- زمین سایه‌گیر (فقط صحنه‌ی هیرو و ویال) ----------
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.ShadowMaterial({ opacity: 0.5, color: 0x000000 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.95;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------- بارگذاری مدل‌ها ----------
  const loader = new GLTFLoader();
  const [rabiesGltf, vialGltf] = await Promise.all([loader.loadAsync(models.rabies), loader.loadAsync(models.vial)]);

  function recenter(root) {
    const box = new THREE.Box3().setFromObject(root);
    const c = box.getCenter(new THREE.Vector3());
    const wrap = new THREE.Group();
    root.position.sub(c);
    wrap.add(root);
    return { wrap, size: box.getSize(new THREE.Vector3()) };
  }

  // --- ویروس ---
  const virionData = recenter(rabiesGltf.scene);
  const virion = new THREE.Group();
  virion.add(virionData.wrap);
  const spikesMesh = virionData.wrap.getObjectByName("spikes");
  const capsidMesh = virionData.wrap.getObjectByName("capsid");
  virion.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material) o.material.envMapIntensity = 1.25;
    }
  });
  scene.add(virion);

  // هاله‌ی نارنجی دور ویروس (نور نقطه‌ای ملایم)
  const virionGlow = new THREE.PointLight("#ff6a2b", 0, 5, 2);
  scene.add(virionGlow);

  // --- ویال واکسن ---
  const vialData = recenter(vialGltf.scene);
  const vial = new THREE.Group();
  vial.add(vialData.wrap);
  vial.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material) {
        o.material.envMapIntensity = 1.3;
        if (o.material.name === "vial_glass") {
          o.material.transparent = true;
          o.material.opacity = 0.34;
          o.material.depthWrite = false;
          o.castShadow = false;
        }
        if (o.material.name === "vial_liquid") {
          o.material.emissiveIntensity = 1.15;
        }
      }
    }
  });
  scene.add(vial);

  const vialGlow = new THREE.PointLight("#ff7a2e", 0, 4, 2);
  scene.add(vialGlow);

  // ---------- عصب ----------
  const nerve = new THREE.Group();
  scene.add(nerve);

  const NS = 0.55; // مقیاس عصب نسبت به کل صحنه
  const basePts = [
    new THREE.Vector3(-1.62, -0.80, 0.40),
    new THREE.Vector3(-1.08, -0.46, 0.14),
    new THREE.Vector3(-0.32, -0.12, 0.0),
    new THREE.Vector3(0.44, 0.20, -0.04),
    new THREE.Vector3(1.16, 0.52, 0.0),
  ].map((p) => p.multiplyScalar(NS));
  const curve = new THREE.CatmullRomCurve3(basePts, false, "catmullrom", 0.5);

  // رشته‌ی محور (axon) — باریک و درخشان
  const axon = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 140, 0.034, 10, false),
    new THREE.MeshBasicMaterial({ color: 0xff7a30 }),
  );
  nerve.add(axon);

  // غلاف‌های میلین (میله‌های کپسولی) با فاصله‌ی گره‌های رانویه
  const sheathMat = new THREE.MeshStandardMaterial({
    color: 0x1c2438,
    metalness: 0.35,
    roughness: 0.22,
    envMapIntensity: 1.4,
  });
  const N_SHEATH = 9;
  const sheathLen = (curve.getLength() / N_SHEATH) * 0.58;
  for (let i = 0; i < N_SHEATH; i++) {
    const u = (i + 0.5) / N_SHEATH;
    const p = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.235, sheathLen, 8, 28), sheathMat);
    seg.position.copy(p);
    seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    seg.castShadow = true;
    seg.receiveShadow = true;
    nerve.add(seg);

    // حلقه‌ی نورانی کوچک در دو سر هر غلاف
    for (const s of [-1, 1]) {
      const ringP = p.clone().add(tan.clone().multiplyScalar((s * sheathLen) / 2));
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.215, 0.016, 10, 40),
        new THREE.MeshBasicMaterial({ color: 0xff8a3c, transparent: true, opacity: 0.75 }),
      );
      ring.position.copy(ringP);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      nerve.add(ring);
    }
  }

  // ---------- مغز (هدف نهایی) ----------
  const endPoint = curve.getPointAt(1.0);
  const endTan = curve.getTangentAt(1.0);
  const brainPos = endPoint.clone().add(endTan.clone().multiplyScalar(0.36));

  const brainMat = new THREE.MeshStandardMaterial({
    color: 0x2a0d08,
    emissive: new THREE.Color("#ff5a1f"),
    emissiveIntensity: 0.85,
    roughness: 0.45,
    metalness: 0.1,
  });
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32), brainMat);
  brain.position.copy(brainPos);
  brain.castShadow = true;
  scene.add(brain);

  const brainHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xff6a2b, transparent: true, opacity: 0.1, depthWrite: false }),
  );
  brainHalo.position.copy(brainPos);
  scene.add(brainHalo);

  const brainLight = new THREE.PointLight("#ff6a2b", 0, 6, 2);
  brainLight.position.copy(brainPos);
  scene.add(brainLight);

  const pulses = [0, 1].map(() => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.014, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0xffa060, transparent: true, opacity: 0, depthWrite: false }),
    );
    m.position.copy(brainPos);
    scene.add(m);
    return m;
  });

  // ---------- گرد‌وغبار معلق ----------
  const DUST = 110;
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (seeded(i) - 0.5) * 7.0;
    dustPos[i * 3 + 1] = (seeded(i + 100) - 0.5) * 7.5;
    dustPos[i * 3 + 2] = (seeded(i + 200) - 0.5) * 5.0 - 2.0;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xffc49a,
      size: 0.028,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(dust);

  // ---------- کمکی‌ها ----------
  const _q1 = new THREE.Quaternion();
  const _q2 = new THREE.Quaternion();
  const _v = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _Y = new THREE.Vector3(0, 1, 0);

  function placeVirionOnNerve(u, spin) {
    const p = curve.getPointAt(clamp01(u));
    const tan = curve.getTangentAt(clamp01(u));
    virion.position.copy(p);
    _q1.setFromUnitVectors(_Y, tan);
    _q2.setFromAxisAngle(_Y, spin);
    virion.quaternion.copy(_q1).multiply(_q2);
  }

  // ---------- poseAt(t): تنها منبع حقیقت برای هر فریم ----------
  function poseAt(time) {
    const t = Math.min(Math.max(time, 0), DURATION);

    const inHero = t < T.shapeEnd;
    const inNerve = t >= T.shapeEnd && t < T.vialStart;
    const inVial = t >= T.vialStart;

    // ===== نمای هیرو (۰ تا ۹٫۴) =====
    if (inHero) {
      const hook = t < T.hookEnd;
      // ویروس: وسط قاب، چرخش آرام
      virion.visible = true;
      virion.scale.setScalar(hook ? lerp(0.53, 0.56, smooth(prog(t, 0, T.hookEnd))) : lerp(0.56, 0.60, smooth(prog(t, T.hookEnd, T.shapeEnd))));
      virion.position.set(0, 0.06 + 0.025 * Math.sin(t * 0.85), 0);
      // چرخش آرام دور محور عمودی + شیب ملایم برای سیلوئت بهتر
      const tilt = hook ? 0.34 : lerp(0.34, 0.62, smooth(prog(t, T.hookEnd, T.shapeEnd)));
      virion.rotation.set(0, 0.55 + t * 0.30, tilt);

      virionGlow.position.set(0, 0.1, 0.4);
      virionGlow.intensity = 3.2 + 0.7 * Math.sin(t * 1.6);

      // درام کند: در ثانیه‌ی اول کمی به جلو می‌آید
      const enter = easeOutCubic(prog(t, 0, 0.9));
      const d = hook ? lerp(11.3, 10.5, smooth(prog(t, 0, T.hookEnd))) : lerp(10.4, 10.0, smooth(prog(t, T.hookEnd, T.shapeEnd)));
      const orbit = hook ? lerp(-0.5, -0.2, smooth(prog(t, 0, T.hookEnd))) : lerp(-0.2, 0.16, smooth(prog(t, T.hookEnd, T.shapeEnd)));
      const camY = hook ? lerp(1.25, 0.6, smooth(prog(t, 0, T.hookEnd))) : lerp(0.6, 0.42, smooth(prog(t, T.hookEnd, T.shapeEnd)));
      // محصول کمی پایین‌تر از مرکز قاب، زیر بلوک تیتر
      const ty = hook ? lerp(0.30, 0.38, smooth(prog(t, 0, T.hookEnd))) : lerp(0.38, 0.36, smooth(prog(t, T.hookEnd, T.shapeEnd)));
      camera.position.set(Math.sin(orbit) * d, camY, Math.cos(orbit) * d);
      camera.lookAt(0, ty, 0);

      nerve.visible = false;
      brain.visible = false;
      brainHalo.visible = false;
      brainLight.intensity = 0;
      pulses.forEach((p) => (p.material.opacity = 0));
      vial.visible = false;
      vialGlow.intensity = 0;
      floor.visible = !hook ? false : false;
      // virion scale ease-in at very start (from 0.9 of the value)
      virion.scale.multiplyScalar(lerp(0.9, 1, enter));
    }

    // ===== نمای عصب (۹٫۴ تا ۲۹٫۶) =====
    if (inNerve) {
      virion.visible = true;
      floor.visible = false;
      nerve.visible = true;
      brain.visible = true;
      brainHalo.visible = true;
      vial.visible = false;
      vialGlow.intensity = 0;
      virionGlow.intensity = 2.0;

      const spin = t * 1.5;
      virion.scale.setScalar(0.3);

      // مسیر ویروس روی عصب
      if (t < T.travelStart) {
        // هنوز وارد نشده: در ورودی عصب، کمی بیرون
        placeVirionOnNerve(0.02 + 0.02 * smooth(prog(t, T.shapeEnd, T.travelStart)), spin);
        virion.scale.setScalar(lerp(0.34, 0.3, smooth(prog(t, T.shapeEnd, T.travelStart))));
      } else if (t < T.arrival) {
        const k = smooth(prog(t, T.travelStart, T.arrival));
        placeVirionOnNerve(0.04 + 0.9 * k, spin);
      } else {
        // رسیدن به مغز: در پایان مسیر محو/جذب می‌شود
        const k = prog(t, T.arrival, T.mergeEnd);
        placeVirionOnNerve(0.94 + 0.06 * easeOutCubic(k), spin);
        const s = 0.3 * (1 - smooth(k));
        virion.visible = k < 1;
        virion.scale.setScalar(Math.max(0.0001, s));
      }
      virionGlow.position.copy(virion.position);
      virionGlow.intensity = virion.visible ? 2.0 : 0;

      // دوربین: نمای عصب (با کمی حرکت) و بعد نزدیک‌شدن به مغز
      const toBrain = smooth(prog(t, T.arrival, T.arrival + 2.6));
      const dist = lerp(11.2, 10.4, smooth(prog(t, T.shapeEnd, T.arrival))) - 2.6 * toBrain;
      const camX = lerp(1.5, 0.9, smooth(prog(t, T.shapeEnd, T.arrival))) * (1 - toBrain) + brainPos.x * 0.35 * toBrain;
      const camY = lerp(1.35, 0.9, smooth(prog(t, T.shapeEnd, T.arrival))) * (1 - toBrain) + (brainPos.y * 0.7 + 0.1) * toBrain;
      camera.position.set(camX, camY, dist);
      // هدف دوربین: مرکز عصب، بعد مغز
      _v.set(0.02, 0.04, 0);
      _v.lerp(brainPos, toBrain);
      // در نمای مغز، هدف کمی پایین‌تر از مرکز مغز است تا مغز زیر بلوک آمار بنشیند
      camera.lookAt(_v.x, _v.y - 0.04 * (1 - toBrain) - 0.26 * toBrain, _v.z);

      // مغز: رنگ و درخشش بر اساس زمان
      const stats = smooth(prog(t, T.statsStart, T.statsStart + 1.6));
      const arrived = smooth(prog(t, T.arrival, T.arrival + 0.5));
      const alarm = 0.5 + 0.5 * Math.sin((t - T.arrival) * 3.2);
      const colWarm = new THREE.Color("#ff5a1f");
      const colBlood = new THREE.Color("#e01b1b");
      brainMat.emissive.copy(colWarm).lerp(colBlood, stats);
      brainMat.emissiveIntensity = lerp(0.5, 1.0, arrived) + 0.35 * alarm * arrived + 0.35 * stats;
      brainHalo.material.color.copy(colWarm).lerp(colBlood, stats);
      brainHalo.material.opacity = lerp(0.06, 0.14, arrived) + 0.05 * alarm * arrived;
      const hs = 1 + 0.06 * alarm * arrived;
      brainHalo.scale.setScalar(hs);
      brainLight.color.copy(brainMat.emissive);
      brainLight.intensity = lerp(0, 3.5, arrived) + 1.2 * stats;

      // حلقه‌های پالس بعد از رسیدن
      pulses.forEach((p, i) => {
        const local = t - T.arrival - i * 0.65;
        const cycle = 1.7;
        if (local < 0) {
          p.material.opacity = 0;
          return;
        }
        const k = (local % cycle) / cycle; // ۰..۱
        p.scale.setScalar(1 + k * 2.4);
        p.material.opacity = (1 - k) * 0.55 * Math.min(1, local / 0.3);
      });
    }

    // ===== نمای ویال (۲۹٫۶ تا ۳۸) =====
    if (inVial) {
      const local = t - T.vialStart;
      virion.visible = false;
      virionGlow.intensity = 0;
      nerve.visible = false;
      brain.visible = false;
      brainHalo.visible = false;
      brainLight.intensity = 0;
      pulses.forEach((p) => (p.material.opacity = 0));
      vial.visible = true;
      floor.visible = true;

      const enter = easeOutCubic(prog(local, 0, 1.1));
      vial.position.set(0, lerp(-0.45, 0.02, enter) + 0.02 * Math.sin(local * 0.9), 0);
      vial.rotation.set(0, 0.4 + local * 0.42, 0);
      vial.scale.setScalar(0.50 * lerp(0.86, 1, enter));

      vialGlow.position.set(0, vial.position.y - 0.05, 0.5);
      vialGlow.intensity = 2.8 + 0.6 * Math.sin(local * 1.8);

      const outro = smooth(prog(t, T.outroStart, DURATION));
      const d = lerp(10.4, 9.9, smooth(prog(local, 0, 3.2))) + 0.5 * outro;
      const orbit = lerp(-0.26, 0.04, smooth(prog(local, 0, 3.2))) - 0.1 * outro;
      const camY = lerp(0.95, 0.5, smooth(prog(local, 0, 3.2))) + 0.12 * outro;
      camera.position.set(Math.sin(orbit) * d, camY, Math.cos(orbit) * d);
      camera.lookAt(0, 0.24, 0);
    }

    // گرد‌وغبار: چرخش آرام به‌عنوان تابعی از زمان
    dust.rotation.y = t * 0.012;
    dust.position.y = 0;
    dust.material.opacity = inHero ? 0.42 : inNerve ? 0.34 : 0.42;

    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
  }

  return { scene, camera, poseAt };
}

// یک استودیوی تیره با دو نوار نور نرم، به‌صورت بافت equirect شناور
function studioEnvironment(THREE) {
  const width = 256;
  const height = 128;
  const pixels = new Float32Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const v = y / height;
      const warm = Math.exp(-(((u - 0.2) / 0.07) ** 4) - ((v - 0.34) / 0.13) ** 4) * 5.0;
      const cool = Math.exp(-(((u - 0.72) / 0.05) ** 4) - ((v - 0.38) / 0.16) ** 4) * 2.6;
      const amber = Math.exp(-(((u - 0.46) / 0.03) ** 4) - ((v - 0.3) / 0.1) ** 4) * 1.6;
      const base = 0.04 + 0.07 * Math.max(0, Math.cos(v * Math.PI));
      const i = (y * width + x) * 4;
      pixels[i] = base + warm + cool * 0.7 + amber * 1.25;
      pixels[i + 1] = base + warm * 0.86 + cool * 0.85 + amber * 0.72;
      pixels[i + 2] = base + warm * 0.64 + cool + amber * 0.4;
      pixels[i + 3] = 1;
    }
  }
  const texture = new THREE.DataTexture(pixels, width, height, THREE.RGBAFormat, THREE.FloatType);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  return texture;
}
