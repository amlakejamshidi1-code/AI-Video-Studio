# Storyboard sample verification

On 2026-12-20, the `sample-motion-001` procedural sample was validated, compiled, checked in Chrome, snapshotted and rendered locally from `codex/verify-storyboard`. The output is `renders/sample-motion-001.mp4`.

## Commands

From the repository root

```bash
npm run validate:project -- content/projects/sample-motion-001
npm run compile:storyboard -- content/projects/sample-motion-001
cd dist/sample-motion-001
npx --yes hyperframes@0.10.56 check --safe-zone reels --json
npx --yes hyperframes@0.10.56 snapshot --at 0,5,9 --no-end
npx --yes hyperframes@0.10.56 render -o ../../renders/sample-motion-001.mp4 --workers 2
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -show_entries format=duration,size -of json ../../renders/sample-motion-001.mp4
```

Node v24.24.0, npm 11.21.3, HyperFrames 0.10.56 and FFmpeg 8.0.1 were used. The pinned CLI help confirmed the check, snapshot and render options. Validation and compilation passed. The browser check returned `ok: true` with zero lint, runtime, layout or contrast errors. The MP4 contains 300 H.264 frames at 1080×1920, 30 fps and 10.000 seconds.

The first sample used a close-up of an icosahedron that filled the frame and made rotation hard to see. The sample now uses a torus knot, a wider camera and a lower, smaller object placement. The final snapshots at 0, 5 and 9 seconds and frames decoded from the MP4 were visually inspected. The Rabies composition was unchanged.

## Remaining verification

This test covers procedural geometry. GLB loading, material opacity and cross-platform rendering have not been verified. GitHub Actions was not run as part of this local verification. The generated HTML still loads GSAP from a CDN, so offline rendering has not been established. The sample is silent.
