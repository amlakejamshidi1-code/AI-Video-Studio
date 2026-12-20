---
name: ai-video-studio
description: Build short-form videos in this repository using code-to-video only: structured story data, procedural/3D scenes, Three.js, GSAP and HyperFrames. Never use text-to-video or image-to-video generation.
---

# AI Video Studio workflow

Use this skill when asked to research, plan, build, validate or render a video in this repository.

## Non-negotiable production rule

This project is a code-to-video production system. Do not call text-to-video or image-to-video services. The final frames must be produced by code: HTML/CSS/SVG/canvas, Three.js geometry and GLB models, deterministic animation, GSAP timelines, and HyperFrames frame rendering. AI may help write research, scripts and declarative scene data; it must not replace the renderer.

## Repository facts

- The existing Rabies composition is a working reference, not a generic engine.
- Keep `studio/assets/scene.js`, `studio/assets/render.js` and `studio/index.html` working unless a scoped change is required.
- Three.js is vendored under `studio/assets/vendor/three/`; prefer it over adding a new renderer.
- Sculta sources are in `models/*.sculta`; `npm run model` builds GLB assets.
- HyperFrames renders the HTML composition to MP4.
- The current MVP output target is 1080x1920, 30 fps, 9:16.
- Storyboard JSON is a planning contract. It is not yet a generic renderer. Never claim that a storyboard has been rendered until a real composition was built and HyperFrames completed successfully.

## Safe workflow

1. Read `AGENTS.md`, `studio/AGENTS.md`, `content/idea-guide.md` and `content/style-guide.md` before production changes.
2. Research claims. Keep source URLs in `research.json`; every factual claim used in narration must reference at least one source and be marked verified.
3. Produce English narration and a beat-based story in `story.json`.
4. Produce a declarative `storyboard.json` using only the allowed scene, camera and motion enums in `content/schemas/`.
5. Add models, geometry and textures to the project asset manifest. Prefer procedural Three.js geometry when it is a better fit than a generated model.
6. Run `npm run validate:project -- content/projects/<project-id>`.
7. For the supported MVP scene types and motions, run `npm run compile:storyboard -- content/projects/<project-id>`. This validates the project and builds an isolated HyperFrames project in `dist/<project-id>/`. The compiler supports procedural primitives and GLB model assets, a small camera preset/motion registry, absolute-time object motion and timed captions. It does not yet support custom shaders, character rigging, audio, transitions or every storyboard enum.
8. Run `npm run check`, inspect snapshots, then render with the existing HyperFrames pipeline. Record the exact command and output path.
9. Report honestly which steps passed and which are still manual.

## Visual direction

Use a hybrid visual language: scientific 3D objects and process visualizations are first-class. Use 3D characters only when they improve the story; do not force a character into every video. Prefer repeatable, deterministic motion driven by absolute time, not wall-clock timers or frame-to-frame accumulation.

## Storyboard compiler status\n\nThe first generic code renderer is an MVP, not a complete cinematic engine. It consumes validated JSON, creates Three.js scenes in code, copies local GLB assets and the vendored Three.js runtime into an isolated output project, then lets HyperFrames render the HTML composition. The Rabies renderer remains separate and unchanged.\n\n## OpenMausBot operation

The repository includes this project skill under `.agents/skills`. Set the OpenMausBot bot's working folder to this repository. OpenMausBot supports project-local `.agents/skills`; the bot can then follow this workflow while using its configured terminal and file tools. Keep rendering on the machine that has Node 22+, Sculta (if model generation is needed), HyperFrames, Chrome and FFmpeg installed.
