---
name: ai-video-studio
description: Produce sourced, vertical code-to-video reels with the AI Video Studio JSON workflow and existing HyperFrames renderer.
---

# AI Video Studio

Work in the repository root on the machine that runs Node, Chrome and FFmpeg. Read
`docs/OPENMAUSBOT.md` for the first-run commands and `content/capabilities.json` for
supported inputs and fallbacks. Use the examples in `content/projects/` and schemas
in `content/schemas/`. The Rabies composition is a separate reference.

## Production workflow

1. Read `content/idea-guide.md`, `content/style-guide.md` and
   `content/published.md`. Propose a sourced topic and obtain the user's approval
   before producing a new video, unless they explicitly authorized automation.
2. Research the topic using reliable sources. Write `research.json` with source
   URLs, claim IDs, source IDs, confidence and verification status. Mark a claim
   verified only after checking that its sources support it.
3. Write an English hook, payoff and timed beats in `story.json`. Link factual
   beats to verified claim IDs. Translate the beats into `storyboard.json` with
   non-overlapping scenes, camera settings, objects and short captions. List each
   referenced asset in `assets.json`. Use the registry's values and fallbacks.
4. Validate and compile with the commands in `docs/OPENMAUSBOT.md`. Fix data
   errors before rendering. Inspect snapshots at scene starts and midpoints,
   including text fit, contrast, framing and visible models.
5. Render with the pinned HyperFrames CLI. Check the MP4 with ffprobe and inspect
   decoded frames. Write `visual-review.md` in the project folder with the
   command, output, reviewed timestamps, findings and pass/fail.
6. On failure, record the error and fix project data or environment issues first.
   Retry into a new output name; use one worker if capture stalls. Report any
   unsupported capability with its registry ID, impact and safe fallback.

## Boundaries

Generate declarative JSON only. Never generate arbitrary JavaScript for execution
through `eval` or similar mechanisms. Final frames come from the existing code
renderer. Do not use text-to-video or image-to-video services.

Do not edit engine code to satisfy a content request. Write a capability request
with the project ID, desired behavior, current limitation, fallback and acceptance
example for a developer. Keep the Rabies files unchanged. Never claim a render or
visual review passed without inspecting its actual output.
