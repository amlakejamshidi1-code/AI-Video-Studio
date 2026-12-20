import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smooth = (value) => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); };
const vector = (value, fallback) => Array.isArray(value) && value.length === 3 ? value : fallback;

function makeGeometry(THREE, kind) {
  switch (kind) {
    case "box": return new THREE.BoxGeometry(1, 1, 1);
    case "torus": return new THREE.TorusGeometry(0.72, 0.2, 20, 72);
    case "cone": return new THREE.ConeGeometry(0.7, 1.5, 48);
    case "cylinder": return new THREE.CylinderGeometry(0.55, 0.55, 1.4, 48);
    case "icosahedron": return new THREE.IcosahedronGeometry(0.8, 2);
    case "torus_knot": return new THREE.TorusKnotGeometry(0.58, 0.18, 120, 16);
    case "sphere":
    default: return new THREE.SphereGeometry(0.8, 48, 32);
  }
}

function makeProceduralAsset(THREE, metadata = {}) {
  const geometry = makeGeometry(THREE, metadata.geometry || "sphere");
  const material = new THREE.MeshStandardMaterial({
    color: metadata.color || "#ff7a35",
    roughness: metadata.roughness ?? 0.38,
    metalness: metadata.metalness ?? 0.18,
    emissive: metadata.emissive || "#000000",
    emissiveIntensity: metadata.emissive_intensity ?? 0,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function applyMaterialOpacity(root, opacity) {
  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      material.transparent = opacity < 1 || material.transparent;
      material.opacity = opacity;
      material.depthWrite = opacity >= 0.999;
    }
  });
}

function cameraBase(preset) {
  switch (preset) {
    case "wide": return new THREE.Vector3(0, 0.4, 9);
    case "closeup": return new THREE.Vector3(0, 0.2, 4.2);
    case "hero_closeup": return new THREE.Vector3(0, 0.25, 3.4);
    case "top_down": return new THREE.Vector3(0, 8, 0.01);
    case "side": return new THREE.Vector3(8, 0.4, 0);
    case "orbit": return new THREE.Vector3(5, 2.2, 5);
    case "medium":
    default: return new THREE.Vector3(0, 0.35, 6.2);
  }
}

export async function createStoryboardRuntime({ storyboard, assets, assetBaseUrl = "./assets/" }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(storyboard.style?.background_color || "#090b12");
  scene.fog = new THREE.Fog(scene.background, 14, 32);

  const camera = new THREE.PerspectiveCamera(36, storyboard.composition.width / storyboard.composition.height, 0.1, 100);
  const ambient = new THREE.AmbientLight("#ffffff", 1.15);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(storyboard.style?.key_light || "#ffffff", 3.1);
  key.position.set(-4, 7, 6);
  key.castShadow = true;
  scene.add(key);
  const rim = new THREE.PointLight(storyboard.style?.accent || "#ff7a35", 34, 18, 2);
  rim.position.set(4, 1, -3);
  scene.add(rim);

  const loader = new GLTFLoader();
  const assetById = new Map(assets.map((asset) => [asset.id, asset]));
  const loaded = new Map();
  for (const asset of assets) {
    if (asset.metadata?.geometry) {
      loaded.set(asset.id, makeProceduralAsset(THREE, asset.metadata));
    } else if (asset.url) {
      const gltf = await loader.loadAsync(new URL(asset.url, document.baseURI).href);
      const model = gltf.scene;
      model.traverse((node) => {
        if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; }
      });
      loaded.set(asset.id, model);
    } else {
      throw new Error(`Asset "${asset.id}" has neither metadata.geometry nor a URL.`);
    }
  }

  const sceneEntries = storyboard.scenes.map((definition) => {
    const group = new THREE.Group();
    group.visible = false;
    scene.add(group);
    const objects = definition.objects.map((objectDefinition) => {
      const source = loaded.get(objectDefinition.asset_id);
      const manifest = assetById.get(objectDefinition.asset_id);
      if (!source || !manifest) throw new Error(`Scene ${definition.id} references missing asset ${objectDefinition.asset_id}`);
      const object = source.clone(true);
      object.traverse((node) => {
        if (!node.isMesh || !node.material) return;
        node.material = Array.isArray(node.material)
          ? node.material.map((material) => material.clone())
          : node.material.clone();
      });
      const metadata = manifest.metadata || {};
      object.position.fromArray(vector(metadata.position, [0, 0, 0]));
      object.rotation.set(...vector(metadata.rotation, [0, 0, 0]));
      object.scale.fromArray(vector(metadata.scale, [1, 1, 1]));
      group.add(object);
      return { definition: objectDefinition, object, basePosition: object.position.clone(), baseScale: object.scale.clone(), baseRotation: object.rotation.clone() };
    });
    return { definition, group, objects };
  });

  function poseAt(time) {
    const t = clamp(time, 0, storyboard.composition.duration_seconds);
    let active = null;
    for (const entry of sceneEntries) {
      const { definition } = entry;
      const isActive = t >= definition.start && t < definition.end;
      entry.group.visible = isActive;
      if (isActive) active = entry;
      const local = clamp(t - definition.start, 0, definition.end - definition.start);
      for (const item of entry.objects) {
        const { definition: motion, object, basePosition, baseScale, baseRotation } = item;
        object.position.copy(basePosition);
        object.scale.copy(baseScale);
        object.rotation.copy(baseRotation);
        object.visible = motion.visible && entry.group.visible;
        applyMaterialOpacity(object, 1);
        const phase = local;
        switch (motion.motion) {
          case "rotate_x": object.rotation.x += phase * 0.8; break;
          case "rotate_y": object.rotation.y += phase * 0.8; break;
          case "rotate_z": object.rotation.z += phase * 0.8; break;
          case "move_forward": object.position.z -= phase * 0.45; break;
          case "move_backward": object.position.z += phase * 0.45; break;
          case "pulse": object.scale.multiplyScalar(1 + 0.09 * Math.sin(phase * Math.PI * 2)); break;
          case "orbit":
            object.position.x += Math.cos(phase * 1.2) * 1.15;
            object.position.z += Math.sin(phase * 1.2) * 1.15;
            break;
          case "fade_in": applyMaterialOpacity(object, smooth(phase / 0.8)); break;
          default: break;
        }
      }
    }

    const cameraDefinition = active?.definition.camera || { preset: "medium", motion: "static" };
    const base = cameraBase(cameraDefinition.preset);
    const duration = active ? active.definition.end - active.definition.start : 1;
    const progress = active ? clamp((t - active.definition.start) / duration, 0, 1) : 0;
    const target = new THREE.Vector3(0, 0, 0);
    camera.position.copy(base);
    switch (cameraDefinition.motion) {
      case "slow_push_in": camera.position.lerp(new THREE.Vector3(base.x * 0.55, base.y * 0.65, base.z * 0.58), smooth(progress)); break;
      case "pull_back": camera.position.lerp(new THREE.Vector3(base.x * 1.65, base.y * 1.4, base.z * 1.65), smooth(progress)); break;
      case "orbit": {
        const angle = progress * Math.PI * 1.5;
        const radius = Math.max(4, base.length());
        camera.position.set(Math.sin(angle) * radius, base.y + Math.sin(angle * 0.5) * 0.5, Math.cos(angle) * radius);
        break;
      }
      case "track": camera.position.x += progress * 2.2; target.x += progress * 1.2; break;
      case "pan": camera.position.x += progress * 2.0; target.x += progress * 0.5; break;
      case "tilt": camera.position.y += progress * 1.5; target.y += progress * 0.4; break;
      default: break;
    }
    camera.lookAt(target);
    camera.updateMatrixWorld(true);
    scene.updateMatrixWorld(true);
  }

  return { scene, camera, poseAt };
}
