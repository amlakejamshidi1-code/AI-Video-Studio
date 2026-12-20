// Keep the values supplied by the asset when a fade is applied repeatedly.
const originals = new WeakMap();

export function applyMaterialOpacity(root, factor) {
  const amount = Math.max(0, Math.min(1, factor));
  root.traverse((node) => {
    if (!node.isMesh || !node.material) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      if (!originals.has(material)) {
        originals.set(material, {
          opacity: material.opacity,
          transparent: material.transparent,
          depthWrite: material.depthWrite,
        });
      }
      const original = originals.get(material);
      const transparent = original.transparent || amount < 1;
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
      material.opacity = original.opacity * amount;
      material.depthWrite = amount < 1 ? false : original.depthWrite;
    }
  });
}
