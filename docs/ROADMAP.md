# Priorities

## Required before first production use

- Confirm the bot's working directory, terminal access, Node, Chrome, FFmpeg and
  network access. Run the first-run guide on the actual bot host.
- Obtain topic approval, verify claims against sources and confirm the project
  uses supported capabilities. Review the snapshots and final MP4.
- Complete the production checklist in `CODEX_HANDOFF.md`. Arrange licensed
  music and sound effects for narrated or storytelling videos over 15 seconds.
  The generic renderer is silent, so this is a manual finishing step.

## OpenMausBot can handle with existing capabilities

- Research approved topics and write the four project JSON files.
- Choose primitives or existing local GLBs, camera motions and short captions.
- Validate, compile, inspect snapshots, render and record ffprobe results.
- Adjust scene data for framing and timing. Record unsupported requests and
  visual review findings for a developer.

## Future engine development

- Specialized scene modules and more flexible camera controls.
- Character animation and skeletal GLB support, followed by lip sync.
- TTS, narration, music and SFX integration with timing and provenance.
- Advanced transitions and compositing.
- Offline rendering, including a local GSAP dependency and a tested browser setup.

These are developer milestones. Request a capability with a concrete example
and acceptance criteria when current fallbacks cannot serve a production.
