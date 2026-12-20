import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFile } from "node:fs/promises";

register("./support/three-loader.mjs", import.meta.url);
const { createStoryboardRuntime } = await import("../studio/assets/engine/storyboard-runtime.js");
const fixture = new URL("../content/projects/sample-motion-001/", import.meta.url);
const read = async (name) => JSON.parse(await readFile(new URL(name, fixture), "utf8"));

test("scene transforms and camera are independent of seek order", async () => {
  const storyboard = await read("storyboard.json");
  const { assets } = await read("assets.json");
  const runtime = await createStoryboardRuntime({ storyboard, assets });
  const stateAt = (time) => {
    runtime.poseAt(time);
    const objects = [];
    runtime.scene.traverse((node) => {
      objects.push({
        visible: node.visible,
        matrix: [...node.matrixWorld.elements],
        opacity: node.material?.opacity
      });
    });
    return { camera: [...runtime.camera.matrixWorld.elements], objects };
  };
  const atStart = stateAt(0.4);
  const atMiddle = stateAt(5);
  const atEnd = stateAt(9);
  assert.notDeepEqual(atStart, atEnd);
  assert.deepEqual(stateAt(5), atMiddle);
  assert.deepEqual(stateAt(0.4), atStart);
  assert.deepEqual(stateAt(9), atEnd);
});
