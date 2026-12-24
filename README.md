# Content Studio

A production workspace for YouTube storytelling, short-form clips, and AI-assisted business videos. Every piece runs through a structured, agent-assisted pipeline — from verified research and narrative beat sheets to code-rendered motion graphics, procedural 3D film scenes, or hybrid AI/recorded edits — keeping all briefs, scripts, assets, and exports inside one production folder until shipped.

Code-driven rendering is a first-class workflow here: the repo includes a deterministic 60 fps Node Canvas + procedural audio motion-graphics engine (`tools/coopwise-spot/`) and a local Three.js 3D short-film editor (`lagos-film-studio/`) alongside standard FFmpeg and AI-generation workflows.

- Agent instructions, guardrails, and conventions: [`AGENTS.md`](AGENTS.md)
- Voice, content tracks, and visual baseline: [`brand/voice-and-style.md`](brand/voice-and-style.md)
- Idea backlog and format inspiration: [`pipeline/ideas/backlog.md`](pipeline/ideas/backlog.md) · [`pipeline/ideas/story-types.md`](pipeline/ideas/story-types.md)
- Programmatic video engines and automation: [`tools/README.md`](tools/README.md)
- Shipped video record: [`pipeline/published/log.md`](pipeline/published/log.md)

## Production Pipeline

Every video moves left-to-right through five stages backed by auto-discovered skills in `.agents/skills/`. One active production moves into `pipeline/productions/YYYY-MM-DD-slug/` at a time until it ships.

| Stage | Skill | Output |
|---|---|---|
| 1. Research | [`story-research`](.agents/skills/story-research/SKILL.md) | Verified angle, facts, title/thumbnail concepts (`brief.md`) |
| 2. Story structure | [`storytelling`](.agents/skills/storytelling/SKILL.md) | Macro tension, *but/therefore* arc, visual payoffs (`story-beats.md`) |
| 3. Script | [`script-writing`](.agents/skills/script-writing/SKILL.md) | Spoken, visual-first script with `[VISUAL: ...]` cues (`script.md`) |
| 4. Production | [`video-generation`](.agents/skills/video-generation/SKILL.md) | Visual lock, shot list (`shot-list.md`), code/AI renders, QA, final MP4 in `exports/` |
| 5. Publish & repurpose | [`content-repurposing`](.agents/skills/content-repurposing/SKILL.md) | Cutdown Shorts/Reels, X/LinkedIn posts (`repurpose.md`), entry in `pipeline/published/log.md` |

## Engines & Tooling

| Engine / Tool | Location | Best for | Output |
|---|---|---|---|
| **Beat-locked 2D motion graphics** (`@napi-rs/canvas`, `@fontsource/*`, procedural PCM synth, FFmpeg) | [`tools/coopwise-spot/`](tools/coopwise-spot/README.md) | 10–30s product/brand spots (Coopwise, Propzxthra, Etta), kinetic typography, explainer diagrams, YouTube bumpers | `1920×1080`, `60 fps`, `bt709` H.264 MP4 + synced stereo score + 18-frame proof sheet |
| **Daybreak 3D film studio** (Three.js WebGL 2, GLSL shaders, GSAP, Playwright Chrome, FFmpeg) | [`lagos-film-studio/`](lagos-film-studio/README.md) | Script-driven stylized 3D Lagos scenes, establishing shots, atmospheric short films with voice-over | `720p` / `1080p`, `24 fps` H.264 MP4 + interactive browser timeline editor |
| **Hybrid AI / recorded production** (Google Flow, Remotion, FFmpeg, screen capture) | [`video-generation`](.agents/skills/video-generation/SKILL.md) | Illustrated narrative micro-fiction, builder breakdowns, live demos, and mixed-media edits | Shot-list-driven exports in `pipeline/productions/YYYY-MM-DD-slug/exports/` |
| **X / Twitter research** (`api.fxtwitter.com`) | [`AGENTS.md`](AGENTS.md) | Reading reference tweets, engagement stats, and downloading attached videos/images without scraping `x.com` | Structured JSON + media inspected before logging |

## Status

| Area | State |
|---|---|
| Studio pipeline & agent skills (`story-research` → `content-repurposing`) | ready (`templates/` and `brand/voice-and-style.md` in place) |
| Reference story-type library ([`story-types.md`](pipeline/ideas/story-types.md)) | active (2 documented formats: graphic-novel twist micro-fiction; beat-locked motion-graphics spot) |
| 2D motion-graphics engine ([`tools/coopwise-spot/`](tools/coopwise-spot/README.md)) | working, self-contained (`CoopWise.mp4` rendered; ready to clone for new spots) |
| 3D film studio ([`lagos-film-studio/`](lagos-film-studio/README.md)) | working (`renders/lagos.mp4` rendered and verified at 1080p; 5 Lagos camera setups) |
| Published videos ([`pipeline/published/log.md`](pipeline/published/log.md)) | 0 shipped yet; 5 active candidates in [`pipeline/ideas/backlog.md`](pipeline/ideas/backlog.md) |

## Quick Start

Requires Node.js (24+ for Daybreak), npm, FFmpeg with `libx264`, and Chrome with WebGL 2 (for 3D exports).

### 1. Start a new video production

Pick one candidate from [`pipeline/ideas/backlog.md`](pipeline/ideas/backlog.md), create `pipeline/productions/YYYY-MM-DD-slug/`, and run the skills in order:

```text
story-research -> storytelling -> script-writing -> video-generation -> content-repurposing
```

### 2. Run the 2D motion-graphics engine (CoopWise reference spot)

```bash
cd tools/coopwise-spot
npm install
npm run proof    # renders an 18-frame contact sheet (frames.png) for fast visual QA
npm run render   # pipes 60 fps RGBA + procedural 150 BPM stereo audio to FFmpeg -> CoopWise.mp4
npm run cover    # extracts hero thumbnail -> CoopWise-cover.jpg
```

### 3. Run the 3D short-film studio (Daybreak)

```bash
cd lagos-film-studio
npm run dev                                        # local editor at http://127.0.0.1:5197/
npm run render -- Lagos.txt renders/new-cut.mp4 --hd   # CLI 1080p render
```

On macOS, you can also double-click `lagos-film-studio/Start Daybreak.command`.

### 4. Inspect an X / Twitter reference

```bash
curl -sS https://api.fxtwitter.com/<username>/status/<tweet_id>
```

## Directory Structure

```text
content-studio/
├── AGENTS.md                 # Studio rules, skill routing, and FxTwitter convention
├── README.md                 # Overview, engines, status, and quick start
├── .agents/skills/           # Auto-discovered agent skills
│   ├── story-research/       # Topic validation, facts, angles, titles/thumbnails
│   ├── storytelling/         # Narrative arcs, stakes, but/therefore beat sheets
│   ├── script-writing/       # Spoken scripts for YouTube, Shorts, and business spots
│   ├── video-generation/     # Engine selection, shot lists, prompts, QA checklist
│   └── content-repurposing/  # Cutdowns, X/LinkedIn posts, case-study outlines
├── brand/
│   └── voice-and-style.md    # Creator positioning, tracks, tone, visual baseline
├── pipeline/
│   ├── ideas/                # backlog.md and story-types.md (format library)
│   ├── scripts/              # Standalone draft scripts
│   ├── productions/          # Active per-video folders (YYYY-MM-DD-slug/)
│   └── published/            # log.md — closed-loop record of shipped videos
├── templates/                # idea-brief.md, script-template.md, shot-list-template.md
├── tools/
│   ├── README.md             # Programmatic engine docs and planned utilities
│   └── coopwise-spot/        # Self-contained 60 fps Canvas + procedural audio motion spot
└── lagos-film-studio/        # Daybreak — local Three.js 3D Lagos waterfront film editor
```

## Operating Rules Worth Knowing

- **Closed loops over endless drafts:** finish one production folder from `brief.md` to exported/published video before spinning up three new drafts.
- **Evidence before hype:** verify every claim, metric, and product capability during `story-research`; mark unverified items `[VERIFY BEFORE FILMING]`.
- **Proof before full render:** validate beat sheets before scripting, and render a contact sheet (`npm run proof`) before running full high-bitrate video encodes.
- **Reuse in-repo engines first:** default to `tools/coopwise-spot/`, `lagos-film-studio/`, FFmpeg, Remotion, and available/open tools before paying for new subscriptions.
- **Consistent visual locks:** for AI-assisted photography in motion spots, generate a single seamless `3×3` duotone contact sheet (`1536×1024`) locked to brand colors instead of loose mismatched stills.
