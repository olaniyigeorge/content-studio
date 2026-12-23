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
- **Aspect ratio & resolution:** `16:9` (YouTube, 1920×1080 or 4K) or `9:16` (Shorts/Reels, 1080×1920).
- **Visual style bible:** Lighting, color palette, lens/camera feel, typography, and recurring character/product appearance descriptions so AI shots look like one coherent film rather than mismatched clips.
- **Asset mix:** Mark each shot as `AI-GEN`, `SCREEN-REC`, `A-ROLL`, `B-ROLL`, or `MOTION-GFX`.

### 2. Build the Shot List
Use `templates/shot-list-template.md` and break the entire script into timed shots (typically 3–6 seconds per AI-generated clip):
- **Shot ID & Timecode**
- **Spoken Line (VO / Dialogue)**
- **Visual Direction** (subject, action, framing, camera movement)
- **Generation Prompt** (for `AI-GEN` shots — concrete subject, environment, lighting, camera move, mood, and explicit continuity cues)
- **Audio / SFX / On-Screen Text**

### 3. Prompting Rules for AI Video Shots
- Describe **one clear action per clip** (3–6s) rather than cramming multiple plot twists into one prompt.
- Specify camera behavior explicitly (e.g., *slow dolly-in, locked tripod medium shot, smooth top-down pan*).
- Repeat exact character/product descriptors across shots to prevent drift.
- Keep text rendering out of raw video prompts where possible; add crisp titles, captions, and UI overlays in the edit layer (CapCut, DaVinci Resolve, Remotion, or FFmpeg).

### 4. Audio & Assembly Plan
- **Voiceover first:** Record or generate the full VO track first so visuals cut tightly to spoken rhythm.
- **Sound design:** Subtle music bed ducked under speech (-18 to -24 dB) + light transition/UI SFX.
- **Captions:** Clean, readable captions for short-form and promo videos.

### 5. Pre-Export QA Checklist
- [ ] First 3 seconds hook visually even with sound muted.
- [ ] No awkward AI artifacts (warped hands, garbled text, jarring morphs).
- [ ] Audio levels balanced; speech is crisp and clearly louder than music.
- [ ] Claims, product UI, and brand spellings verified accurate.
- [ ] Exported to `pipeline/productions/YYYY-MM-DD-slug/exports/` with clean filename.

## Output

Save to `pipeline/productions/YYYY-MM-DD-slug/shot-list.md`.
