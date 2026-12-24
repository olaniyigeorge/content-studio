# Tools & Programmatic Video Engines

Code-driven video renderers, procedural audio generators, and FFmpeg workflows used across Content Studio. Prefer deterministic scripts here before paying for external video generation tools.

## Working Engines

| Engine | Path | Stack | Frame rate & output | Primary use |
|---|---|---|---|---|
| **CoopWise Spot** (2D motion graphics) | [`coopwise-spot/`](coopwise-spot/README.md) | Node.js, `@napi-rs/canvas`, `@fontsource/*`, procedural PCM synth, FFmpeg | `1920×1080`, `60 fps`, `bt709` H.264 MP4 + stereo AAC | 10–30s product/brand spots, kinetic typography, explainer diagrams, YouTube bumpers |
| **Daybreak** (3D short-film studio) | [`../lagos-film-studio/`](../lagos-film-studio/README.md) | Three.js WebGL 2, GLSL shaders, GSAP, Playwright Chrome, FFmpeg | `720p` / `1080p`, `24 fps` H.264 MP4 + browser timeline UI | Script-driven stylized 3D Lagos scenes, establishing sequences, atmospheric short films |

## CoopWise Spot Pattern (`coopwise-spot/`)

Self-contained reference implementation of the studio's beat-locked 2D motion-graphics workflow (see Story Type 02 in [`pipeline/ideas/story-types.md`](../pipeline/ideas/story-types.md)):

- [`render.cjs`](coopwise-spot/render.cjs) — `1920×1080` 60 fps Canvas renderer with halftone fields, manual-tracked local `.woff2` typography, `3×3` photo contact-sheet slicing, center-anchor logo cuts, 18-frame contact-sheet proofing (`proof`), and direct `pipe:0` (raw RGBA) + `pipe:3` (stereo `f32le` PCM) FFmpeg encoding.
- [`score.cjs`](coopwise-spot/score.cjs) — original 150 BPM stereo score (mallet, keys, chords, bass, percussive ticks, algorithmic room reverb) locked to the exact 24-frame video beat.
- [`atelier.png`](coopwise-spot/atelier.png) — single-prompt `1536×1024` seamless `3×3` duotone editorial photo contact sheet.
- [`coopwise-logo.svg`](coopwise-spot/coopwise-logo.svg) — vector brand mark parsed directly into `Path2D`.

### Reusing for a new production

1. Copy `tools/coopwise-spot/` into `pipeline/productions/YYYY-MM-DD-slug/motion/`.
2. Replace the brand palette, SVG mark, `@fontsource/*` fonts, copy, and `3×3` duotone photo contact sheet.
3. Run `npm install && npm run proof` and inspect `frames.png` for typography, margins, and contrast before full encode.
4. Run `npm run render` and `npm run cover`, then move the final deliverables into `pipeline/productions/YYYY-MM-DD-slug/exports/`.

## Planned Utilities (Add Only When Needed)

- **FFmpeg helpers:** voice-over loudness normalization (`loudnorm`), burned-in captions, clip stitching, and `16:9` → `9:16` reframing.
- **Shared motion-graphics module:** extract common helpers from `coopwise-spot/render.cjs` (halftone fields, tracked type, easing curves, FFmpeg pipe runner, contact-sheet proofer) once a second spot is built.

Keep scripts small, deterministic, and driven by files inside `pipeline/productions/YYYY-MM-DD-slug/`.
