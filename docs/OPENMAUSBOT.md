# OpenMausBot first run

OpenMausBot orchestrates the local tools. Set its working directory to the
repository root and give it access to the project files and terminal. A separate
cloud worker needs its own checkout and tools. The skill is at
`.agents/skills/ai-video-studio/SKILL.md`. It provides instructions, and does not
start a remote execution service.

## Prerequisites

- Node.js 22+ with npm/npx, FFmpeg and ffprobe on PATH.
- HyperFrames 0.10.56 via npx and a working Chrome/headless browser. First use may
  download the CLI and browser. Network access is needed for the generated
  composition's GSAP CDN script.
- Sculta is optional when using existing GLBs or procedural geometry.

## Create the project

Choose a unique lowercase project ID, such as `my-topic-001`. Obtain topic approval
as described in the skill. Copy a template only when the destination does not
exist, then replace its content.

```bash
export PROJECT=my-topic-001
test ! -e "content/projects/$PROJECT" && cp -R content/projects/sample-motion-001 "content/projects/$PROJECT"
```

Edit the four files using `content/schemas/` and `content/capabilities.json`.

1. `research.json` records sources and verified claims. Check each source directly
   and link each factual claim to source IDs. Keep uncertain claims out of narration.
2. `story.json` sets the English hook, payoff, duration and timed beats. Link factual
   beats to claim IDs. Story text is planning data and is not automatically
   spoken or placed on screen.
3. `storyboard.json` sets 1080×1920, 30 fps, scene times, camera, objects and
   captions. Use non-overlapping scenes and match the story duration. Use short
   captions, preferably `upper_safe`, and inspect their placement.
4. `assets.json` lists procedural geometry or local GLBs with repository-relative
   paths. Match object IDs to the manifest. See `glb-motion-001` for a GLB example.

Set `project_id` in research, story and storyboard to the folder name. The
validator checks selected structural and cross-file rules. Review the schemas
and data as well, since it is not a full JSON Schema validator.

## Validate, compile and inspect

Run from the root with `PROJECT` set as above.

```bash
npm run validate:project -- "content/projects/$PROJECT" --check-files
```

Compilation replaces `dist/$PROJECT`. Keep edits in the source project and
preserve any existing generated files you need before compiling.

```bash
npm run compile:storyboard -- "content/projects/$PROJECT"
cd "dist/$PROJECT"
npx --yes hyperframes@0.10.56 check --safe-zone reels --json
npx --yes hyperframes@0.10.56 snapshot --at 0,5,9 --no-end
```

Choose timestamps appropriate to the actual duration. For longer videos include
each scene's start and midpoint. Open the PNGs at the paths printed by the CLI.
Look for blank canvases, missing assets, clipped text, low contrast, overlap,
incorrect framing and abrupt motion at scene boundaries. Adjust source JSON and
compile again if needed.

## Render and review

From `dist/$PROJECT`, choose an unused output filename. The commands below assume
`renders/$PROJECT.mp4` does not already exist. Stop if it does.

```bash
test ! -e "../../renders/$PROJECT.mp4" && npx --yes hyperframes@0.10.56 render -o "../../renders/$PROJECT.mp4" --workers 1
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of json "../../renders/$PROJECT.mp4"
cd ../..
```

Confirm 1080×1920, 30 fps and the expected duration. Inspect the video and frames
decoded from it, including scene boundaries. For example, from the repository root
extract a frame into an unused temporary filename with
`ffmpeg -n -ss 5 -i "renders/$PROJECT.mp4" -frames:v 1 /tmp/${PROJECT}-review.png`.
Write `content/projects/$PROJECT/visual-review.md` with the output path, command,
ffprobe result, reviewed timestamps, findings, and pass/fail. Record any issues
and review again after changes.

For videos over 15 seconds that tell a story, arrange licensed music and sound
effects before delivery. The generic renderer outputs silence. A prepared,
duration-matched audio mix can be attached with FFmpeg using a new output file.
Listen to the result and record the audio source and license in the review.

```bash
ffmpeg -n -i "renders/$PROJECT.mp4" -i "/path/to/licensed-mix.wav" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -shortest "renders/${PROJECT}-mixed.mp4"
```

## Recovery

- Validation fails: fix the reported JSON fields, references or missing assets,
  then validate again.
- Browser or network fails: check Node, FFmpeg, Chrome and access to npm and the
  GSAP CDN. Use `npx --yes hyperframes@0.10.56 doctor --json` for diagnostics.
- Capture stalls: check available memory and retry with `--workers 1`. Use a new
  output filename after a failed or partial render.
- Visual issue: adjust asset transforms, camera preset or caption text in JSON,
  recompile and inspect snapshots before rendering again.
- Unsupported feature: consult the registry, use its fallback or write a
  capability request with the ID, project, desired behavior and acceptance
  example. Do not modify the engine for a content request.

For a capability request, include the project ID, registry ID or missing feature,
why the fallback is insufficient, and a small example of the expected result.

See `docs/ROADMAP.md` for priorities and `docs/STORYBOARD-VERIFICATION.md` for
locally verified examples.
