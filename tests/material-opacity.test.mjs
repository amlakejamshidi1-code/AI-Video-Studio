import test from "node:test";
import assert from "node:assert/strict";
import { applyMaterialOpacity } from "../studio/assets/engine/material-opacity.js";

test("fades restore each material's original settings on repeated seeks", () => {
  const glass = { opacity: 0.38, transparent: true, depthWrite: false };
  const metal = { opacity: 1, transparent: false, depthWrite: true };
  const root = { traverse: (visit) => visit({ isMesh: true, material: [glass, metal] }) };
  applyMaterialOpacity(root, 0.5);
  assert.equal(glass.opacity, 0.19);
  assert.equal(metal.opacity, 0.5);
  assert.equal(metal.transparent, true);
  assert.equal(metal.depthWrite, false);
  applyMaterialOpacity(root, 1);
  assert.deepEqual([glass.opacity, glass.transparent, glass.depthWrite], [0.38, true, false]);
  assert.deepEqual([metal.opacity, metal.transparent, metal.depthWrite], [1, false, true]);
  applyMaterialOpacity(root, 0);
  applyMaterialOpacity(root, 1);
  assert.equal(glass.opacity, 0.38);
  assert.equal(metal.opacity, 1);
});
