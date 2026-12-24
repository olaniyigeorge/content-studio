---
name: video-generation
description: "Convert a finished script into a production-ready shot list, AI video/image prompts, voiceover/audio plan, and assembly/QA checklist."
---

# Video Generation Skill

Bridge the gap between a written `script.md` and a rendered, publishable video — whether AI-generated (Google Flow/Veo, image-to-video, motion graphics), screen-recorded, filmed, or hybrid.

## When to Use

- Breaking a script into shots and scenes.
- Writing consistent visual prompts for AI image/video generators.
- Planning voiceover, music, SFX, captions, and editing assembly.
- Running a pre-export quality check.

## Workflow

### 1. Define the Visual Lock (Consistency First)
Before generating any shots, lock:
- **Aspect ratio & resolution:** `16:9` (YouTube / widescreen spots, 1920×1080 or 4K) or `9:16` (Shorts/Reels, 1080×1920).
- **Visual style bible:** Lighting, color palette, lens/camera feel, typography, and recurring character/product appearance descriptions so shots look like one coherent film rather than mismatched clips.
- **Asset mix:** Mark each shot as `MOTION-GFX` (code-rendered 2D canvas), `3D-CODE` (procedural Three.js / Daybreak), `AI-GEN`, `SCREEN-REC`, `A-ROLL`, or `B-ROLL`.

### 2. Choose the Right Production Engine
Prefer deterministic, zero-cost in-repo engines before paying for external video generation APIs:

- **Beat-Locked 2D Motion Graphics (`tools/coopwise-spot/` pattern):**
  Best for 10–30s product/brand spots, launch trailers, kinetic typography, explainer diagrams, and YouTube bumpers.
  - **Engine:** Pure Node.js (`@napi-rs/canvas` at `1920×1080` `60 fps` + `@fontsource/*` local `.woff2` fonts with manual tracking) piping raw `RGBA` (`pipe:0`) and procedural stereo `f32le` PCM audio (`pipe:3`) directly into FFmpeg (`bt709`, `yuv420p`, `crf 15`, `+faststart`).
  - **Shared beat clock:** Lock visual cuts and procedural audio to exact integer frames per beat (e.g., `60 fps` at `150 BPM` = `24 frames/beat`).
  - **Single-prompt 3×3 duotone contact sheet:** When a spot needs photography, generate ONE seamless 3×3 grid (`1536×1024`, 3:2 cells, zero gaps/borders) locked to the brand duotone palette, then crop and animate cells in code for perfect visual cohesion.
  - **Center-anchor rhythm:** Keep the brand mark or focal anchor centered across rapid 9–30 frame transitions; slow down on 1 hero diagram/metaphor beat that also serves as the cover frame.
  - **Proof before full render:** Always include a `proof` mode that renders 15–18 keybeat frames to a single contact-sheet PNG to verify typography, margins, contrast, and alignment before encoding.

- **Procedural 3D Short Films (`lagos-film-studio/` — Daybreak pattern):**
  Best for stylized 3D establishing shots, atmospheric visual stories, and script-driven camera sequences where consistent geometry/lighting matters (`Three.js` WebGL 2 + GSAP + headless Chrome + FFmpeg at 24 fps).

- **AI Video / Image Generation + Hybrid Edit:**
  Best for character-heavy illustrated micro-fiction (see `pipeline/ideas/story-types.md` #01) or live-action B-roll.

### 3. Build the Shot List
Use `templates/shot-list-template.md` and break the entire script into timed shots (typically 3–6 seconds per AI-generated clip, or exact frame/beat ranges for `MOTION-GFX`):
- **Shot ID & Timecode (or Frame Range)**
- **Spoken Line (VO / Dialogue / On-Screen Copy)**
- **Visual Direction** (subject, action, framing, camera movement)
- **Generation Prompt / Code Scene Spec** (for `AI-GEN` shots — concrete subject, environment, lighting, camera move, mood, and continuity cues; for `MOTION-GFX` — palette, halftone/type motion, beat hits, and contact-sheet photo indices)
- **Audio / SFX / On-Screen Text**

### 4. Prompting Rules for AI Video & Contact-Sheet Assets
- Describe **one clear action per clip** (3–6s) rather than cramming multiple plot twists into one prompt.
- Specify camera behavior explicitly (e.g., *slow dolly-in, locked tripod medium shot, smooth top-down pan*).
- Repeat exact character/product descriptors across shots to prevent drift — or use a single **3×3 contact sheet prompt** when generating matching stills for a motion-graphics montage.
- Keep text rendering out of raw AI video prompts; render crisp titles, kinetic typography, captions, and UI overlays programmatically (`@napi-rs/canvas`, Remotion, or FFmpeg) or in the edit layer.

### 5. Audio & Assembly Plan
- **Voiceover or beat grid first:** Record/generate the VO track (narrative videos) OR lock the BPM/frame-beat grid and procedural score (motion-graphics spots) *first* so every visual cut snaps to rhythm.
- **Sound design:** Subtle music bed ducked under speech (-18 to -24 dB) + light transition/UI SFX, or synthesize an original frame-synced stereo sting (`score.cjs` pattern) for copyright-free brand spots.
- **Captions:** Clean, readable captions for short-form and promo videos.

### 6. Pre-Export QA Checklist
- [ ] For code-rendered spots: inspect the `proof` contact sheet first (no clipped text, balanced margins, clean contrast).
- [ ] First 1–3 seconds hook visually even with sound muted.
- [ ] No awkward AI artifacts (warped hands, garbled text, jarring morphs) or color-space shifts (`bt709` verified).
- [ ] Audio levels balanced; speech is crisp and clearly louder than music (or sting peaks cleanly without clipping).
- [ ] Claims, product UI, logos, and brand spellings verified accurate.
- [ ] Exported to `pipeline/productions/YYYY-MM-DD-slug/exports/` with a hero cover frame JPEG and clean filename.

## Output

Save to `pipeline/productions/YYYY-MM-DD-slug/shot-list.md`.
