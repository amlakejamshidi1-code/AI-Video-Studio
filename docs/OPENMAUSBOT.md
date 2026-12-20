# OpenMausBot integration

AI Video Studio is intended to run as a local code-to-video workspace controlled by an OpenMausBot bot.

## Recommended setup

1. Clone this repository onto the same machine (or a mounted workspace) where OpenMausBot can run shell commands.
2. Install the project prerequisites with `bash scripts/setup.sh`. The current repository requires Node.js 22+, FFmpeg/ffprobe, HyperFrames and (only when generating new 3D models) Sculta.
3. In OpenMausBot, create a bot for video production and set its working folder to the repository root.
4. The project skill at `.agents/skills/ai-video-studio/SKILL.md` is discovered as a project-local skill when the bot works in this repository. If the bot does not list it, inspect Bot Settings → Skills and confirm the working folder is inside the repository.
5. Give the bot terminal and file access needed for this workspace. Keep approval prompts enabled for shell commands that modify files or start renders.
6. Ask it to run `npm run validate:project -- content/projects/sample-motion-001` as the first smoke test.

## Runtime boundary

OpenMausBot is the agent host and orchestration layer. It does not replace the video renderer. The repository's code creates the scene; HyperFrames renders frames and FFmpeg packages the MP4. The bot should orchestrate these tools from the machine that has the repository and dependencies.

For a headless OpenMausBot server, install the engine CLIs and video prerequisites on the server host (or mount the repository and tools into the bot's execution environment). A bot's cloud/isolated computer cannot automatically see files on a separate desktop. Confirm the actual computer/workspace where its shell runs before scheduling unattended renders.

## Current implementation status

- Existing: one working Rabies code-to-video composition; Sculta model build script; Three.js/GSAP scene; HyperFrames render script; FFmpeg poster extraction.
- Added in this foundation milestone: project schemas, a dependency-free project validator, a sample project, and this OpenMausBot project skill.
- Not yet implemented: a generic Storyboard-to-Three.js/GSAP compiler, reusable scene registry, per-project HTML composition generation, and a production MCP server. Do not represent these as available until implemented and tested.

## Why this integration starts with a project skill

OpenMausBot supports project-local `.agents/skills` and custom MCP servers. The project skill is the smallest, least invasive integration: it gives the bot repository-specific instructions without adding a network service or coupling the renderer to OpenMausBot. A dedicated MCP server can be added later for typed operations such as validate, build-model, render and inspect-output, after those commands have stable interfaces.
