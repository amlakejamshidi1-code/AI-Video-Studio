# OpenMausBot integration

AI Video Studio is intended to run as a local code-to-video workspace controlled by an OpenMausBot bot.

## Recommended setup

1. Clone this repository onto the same machine (or a mounted workspace) where OpenMausBot can run shell commands.
2. Install the project prerequisites with `bash scripts/setup.sh`. The current repository requires Node.js 22+, FFmpeg/ffprobe, HyperFrames and (only when generating new 3D models) Sculta.
3. In OpenMausBot, create a bot for video production and set its working folder to the repository root.
4. OpenMausBot discovers project skills in `agents/skills`, `.agents/skills` or `.claude/skills` when a bot works in that folder (or a subfolder up to the Git root). This repository provides `.agents/skills/ai-video-studio/SKILL.md`; set the bot's working folder to the repository root or a folder inside it. The skill should appear under the project's Skills section automatically.
5. Give the bot terminal and file access needed for this workspace. Keep approval prompts enabled for shell commands that modify files or start renders.
6. Ask it to run `npm run validate:project -- content/projects/sample-motion-001` as the first smoke test.

## Runtime boundary

OpenMausBot is the agent host and orchestration layer. It does not replace the video renderer. The repository's code creates the scene; HyperFrames renders frames and FFmpeg packages the MP4. The bot must have access to the repository and to a shell environment with the required executables. A project skill supplies instructions, not a remote execution bridge: if the bot runs in a Cloud box, install or mount the project and its dependencies in that box rather than assuming it can access the desktop host's files.

For a headless OpenMausBot server, install the engine CLIs and video prerequisites on the server host (or mount the repository and tools into the bot's execution environment). A bot's cloud/isolated computer cannot automatically see files on a separate desktop. Confirm the actual computer/workspace where its shell runs before scheduling unattended renders.

## Current implementation status

- Existing: one working Rabies code-to-video composition; Sculta model build script; Three.js/GSAP scene; HyperFrames render script; FFmpeg poster extraction.
- Added in this foundation milestone: project schemas, a dependency-free project validator, a sample project, and this OpenMausBot project skill.
- Implemented as an initial MVP: a declarative Storyboard-to-Three.js compiler for procedural primitives and GLB assets, camera presets/motions, deterministic object motion and timed captions. It generates an isolated HyperFrames project under `dist/<project-id>/`.\n- Not yet implemented: full scene transition system, audio/TTS pipeline, character rigging, custom shader/material graph, production MCP server, and complete coverage of all schema enums. Runtime rendering still needs to be verified on a machine with the project dependencies installed.

## Why this integration starts with a project skill

OpenMausBot supports project-local `.agents/skills` and custom MCP servers. The project skill is the smallest, least invasive integration: it gives the bot repository-specific instructions without adding a network service or coupling the renderer to OpenMausBot. A dedicated MCP server can be added later for typed operations such as validate, build-model, render and inspect-output, after those commands have stable interfaces.
