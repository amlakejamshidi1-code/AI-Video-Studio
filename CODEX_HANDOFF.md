# AI Video Studio — foundation handoff

OpenMausBot can operate the existing JSON → Three.js → HyperFrames → MP4
pipeline from the repository root. Start with `docs/OPENMAUSBOT.md` and the
project skill at `.agents/skills/ai-video-studio/SKILL.md`. Supported inputs and
fallbacks are listed in `content/capabilities.json`. Future work is prioritized
in `docs/ROADMAP.md`.

## Evidence

Local procedural and static GLB samples rendered to 1080×1920, 30 fps,
10-second MP4s. Snapshots and decoded frames were inspected. See
`docs/STORYBOARD-VERIFICATION.md` for commands and output paths. Unit tests cover
material opacity restoration and out-of-order procedural scene transforms.
The seek test checks runtime state, not pixel-identical browser frames.

## Known limitations

- Scene types share one runtime. Camera paths and object motions are fixed.
- Static GLBs were tested with the vial. Rigging, animation clips and lip sync
  are unsupported.
- One caption and one motion per object per scene. Scenes do not overlap.
- The `lower_safe` caption position can fall outside the Reels safe zone. Prefer
  `upper_safe` and inspect the check output.
- Generic output is silent. TTS, music and SFX need manual finishing.
- The generated page loads GSAP from a CDN. Offline and cross-platform rendering
  remain unverified. GitHub Actions success has not been confirmed.
- The validator checks selected structural rules. Source verification, full
  schema review and visual quality still require review.

## First production video checklist

- [ ] Confirm bot host dependencies and working directory.
- [ ] Obtain topic approval and verify sources and claims.
- [ ] Write research, story, storyboard and asset JSON; check capability limits.
- [ ] Validate with `--check-files` and compile successfully.
- [ ] Inspect snapshots at scene starts and midpoints. Fix framing and text fit.
- [ ] Render the MP4 and verify dimensions, frame rate and duration with ffprobe.
- [ ] Inspect decoded frames and playback. Complete licensed audio finishing when
  required, and review the final mixed file.
- [ ] Write `visual-review.md` with commands, timestamps, findings and pass/fail.
- [ ] Update `content/published.md` when the video is delivered.

## Developer boundary

Keep the Rabies composition intact. OpenMausBot should change project JSON and
request new engine capabilities with an example and acceptance criteria.
Never execute arbitrary generated JavaScript through `eval`. Work on the
current feature branch. Do not merge or delete branches without approval.
