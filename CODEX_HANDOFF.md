# AI Video Studio — Codex / OpenMausBot handoff

> Reviewed: 2026-12-20  
> Active implementation branch: `codex/verify-storyboard`  
> Current integration PR: #3, based on `feat/storyboard-code-renderer`

Read this file and the repository instructions before making changes. Then inspect the live Git state and open PRs; this document is a handoff, not a substitute for checking the repository.

## Product goal

Build an agent-operated pipeline for vertical Instagram Reels (usually 30–60 seconds): discover interesting topics, research and verify claims, write an engaging English story with a strong hook and retention-focused beats, create a declarative storyboard, and render a deterministic 1080×1920, 30 fps MP4.

## Decisions and boundaries that must be preserved

- **Code-to-Video only.** Final frames are produced by project code (HTML/CSS/SVG/canvas, Three.js, GSAP, procedural geometry and/or GLB assets) and rendered through HyperFrames/FFmpeg. Do not use text-to-video or image-to-video services.
- Extend the existing project incrementally. Do not rewrite healthy systems without evidence.
- Preserve the existing Rabies composition as a working reference. Do not casually rewrite `studio/index.html`, `studio/assets/scene.js` or `studio/assets/render.js`.
- Keep Sculta, Three.js, GSAP and HyperFrames in the pipeline.
- Visual direction is hybrid: scientific 3D objects/processes plus 3D characters only when they genuinely improve the story.
- Agent outputs are structured JSON validated by project rules/schemas. Never generate arbitrary JavaScript for execution or use `eval`.
- Animation in the HyperFrames path must be deterministic and seekable. Prefer absolute-time state such as `poseAt(t)`; avoid wall-clock timers, free-running animation loops and frame-history-dependent state.
- OpenMausBot is the orchestration host, not the renderer. A project skill is instructions; it does not itself grant filesystem, terminal or remote execution access.
- Do not add advanced character rigging, lip-sync, TTS, complex transitions, analytics or offline-rendering work until a real production bottleneck justifies it.

## Implemented foundation

- JSON project contracts for research, story, storyboard and assets, plus sample project data.
- Project validation: `npm run validate:project -- content/projects/<project-id>`.
- Generic storyboard compiler: `npm run compile:storyboard -- content/projects/<project-id>`.
- Isolated compiled output under `dist/<project-id>/`.
- Three.js runtime with procedural primitives, GLB loading, a limited camera/motion registry and timed captions.
- HyperFrames browser bootstrap with seek-based deterministic rendering.
- Capability registry: `content/capabilities.json`.
- Project-local OpenMausBot skill: `.agents/skills/ai-video-studio/SKILL.md`.
- Setup and operating instructions: `docs/OPENMAUSBOT.md`.
- Roadmap: `docs/ROADMAP.md`.

The generic renderer is an MVP, not a complete cinematic engine. Check `content/capabilities.json` for supported values and fallbacks before creating a storyboard.

## Verification evidence recorded on 2026-12-20

Codex reported local verification on `codex/verify-storyboard` using Node v24.24.0, npm 11.21.3, HyperFrames 0.10.56 and FFmpeg 8.0.1:

- `sample-motion-001`: validation, compilation, browser check, snapshots and MP4 render completed. Output reported as H.264, 1080×1920, 30 fps, 300 frames, 10 seconds.
- `glb-motion-001`: static GLB vial asset and material fade path checked; browser check and MP4 render completed with the same output dimensions/frame rate/duration.
- Unit tests cover material-opacity restoration and out-of-order procedural scene seeking.
- Snapshots and decoded frames were visually inspected, according to the verification report in `docs/STORYBOARD-VERIFICATION.md`.

These are locally reported results, not a confirmed GitHub Actions run. Cross-platform and offline rendering are not established. The GLB test covers a static vial, not rigged animation or arbitrary GLB files. The samples are silent. Review the verification report for commands and qualifications; do not overstate the evidence.

## Current Git / PR context

At the time this file was updated:
- PR #1 (`feat/openmausbot-foundation`) is open as Draft.
- PR #2 (`feat/storyboard-code-renderer`, stacked on PR #1) is open as Draft.
- PR #3 (`codex/verify-storyboard` → `feat/storyboard-code-renderer`) is open as Draft and contains the verification/handoff increment.
- None of these PRs should be merged automatically. Review dependencies and base/head branches first. Keep the stacked PR sequence intact unless the maintainer deliberately changes it.

Always re-check live PR states before relying on this section.

## First production workflow

1. Confirm the OpenMausBot host's working directory, repository checkout, terminal access, Node, Chrome, FFmpeg and network access. Follow `docs/OPENMAUSBOT.md`.
2. Read `content/idea-guide.md`, `content/style-guide.md` and `content/published.md`.
3. Research the topic. Record source URLs and claim IDs in `research.json`; mark claims verified only after checking that sources support them.
4. Write the English hook, payoff and timed beats in `story.json`. Link factual beats to verified claims.
5. Create `storyboard.json` and `assets.json` using only registered capabilities and documented fallbacks.
6. Validate and compile. Inspect snapshots at scene starts and midpoints for framing, text fit, contrast and asset visibility.
7. Render with the pinned HyperFrames CLI. Verify dimensions, frame rate and duration with ffprobe; inspect decoded frames and playback.
8. Record commands, output, reviewed timestamps and pass/fail in `visual-review.md`. Record delivered videos in `content/published.md`.
9. Ask for topic approval before producing a video unless the user has explicitly authorized automation.

## Working rules for future development

- Inspect `git status --short --branch`, branches, recent commits and open PRs before editing. Preserve user changes.
- Work on a feature branch; do not commit directly to `main` unless explicitly requested.
- Make small, reviewable commits. Do not add dependencies without a concrete reason.
- Keep generated build outputs (`dist/`) and rendered MP4 artifacts out of Git unless a maintainer explicitly requests versioned media.
- Fix only demonstrated problems. Add regression tests for runtime/compiler changes and run the relevant validation.
- Never claim tests, snapshots, renders or CI passed unless they actually ran and the results were inspected.
- Keep the Rabies reference pipeline unchanged unless a narrowly scoped, tested migration is explicitly approved.

## Known MVP limitations

- No audio, TTS, narration, music or SFX pipeline.
- No general-purpose rigged character animation or lip-sync.
- No full scene transitions/overlap engine.
- Limited scene, camera, object-motion and caption registries.
- Validator performs selected structural checks; it is not complete formal JSON Schema coverage or source verification.
- Generated output loads GSAP from a CDN; offline rendering is unverified.
- Cross-platform rendering and successful GitHub Actions end-to-end rendering are unverified.
- No production MCP bridge for OpenMausBot has been established.

## Suggested instruction for a coding agent

> Read `CODEX_HANDOFF.md`, `AGENTS.md`, `studio/AGENTS.md` and `docs/OPENMAUSBOT.md`. Inspect the current Git state and PR dependencies first. Do not add features or rewrite working systems. Help operate the existing JSON → Three.js → HyperFrames → MP4 workflow. Preserve the Rabies reference pipeline, use structured JSON only, and keep final rendering code-based. Report exact commands and evidence; clearly separate implemented, locally verified, CI-verified and unverified behavior.
