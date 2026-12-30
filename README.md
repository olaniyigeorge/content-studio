# Content Studio

An **agent-native video and storytelling studio** built for YouTube long-form, short-form clips, and business/product spots. Clone the repo, open it in your coding agent (**Codex**, **Antigravity (`agy`)**, or **Claude Code**), and run an end-to-end production pipeline through plain conversation — from verified research and narrative beat sheets to spoken scripts, shot lists, and code-rendered 2D motion graphics or 3D short films.

Everything lives in plain Markdown and deterministic code inside git: no proprietary cloud lock-in, no scattered docs, and no paid video tools required to start.

- Studio rules & conventions: [`AGENTS.md`](AGENTS.md) · [`CLAUDE.md`](CLAUDE.md)
- [Project source paths and productions](brand/projects.md)
- Voice, audience & visual baseline: [`brand/voice-and-style.md`](brand/voice-and-style.md)
- Idea backlog & reference formats: [`pipeline/ideas/backlog.md`](pipeline/ideas/backlog.md) · [`pipeline/ideas/story-types.md`](pipeline/ideas/story-types.md)
- Creative inspiration sites: [`pipeline/ideas/inspiration-sources.md`](pipeline/ideas/inspiration-sources.md) — motion graphics, video, typography, and moodboards
- Programmatic video engines: [`tools/README.md`](tools/README.md)
- Shipped video log: [`pipeline/published/log.md`](pipeline/published/log.md)

---

## Connect to Your Agent & Start Talking

No MCP server, browser extension, or custom plugin is required. The workspace uses standard instruction files (`AGENTS.md`, `CLAUDE.md`) and auto-discovered agent skills (`.agents/skills/*/SKILL.md`), so your agent learns the entire studio workflow as soon as you open it in this folder.

### 1. Clone the studio

```bash
git clone https://github.com/olaniyigeorge/content-studio.git
cd content-studio
```

### 2. Launch your agent inside the directory

| Agent | How to start | Auto-loaded files |
|---|---|---|
| **Codex CLI** | Run `codex` inside `content-studio/` | `AGENTS.md` + `.agents/skills/*/SKILL.md` |
| **Antigravity (`agy`)** | Run `agy` (or open workspace) inside `content-studio/` | `AGENTS.md` + `.agents/skills/*/SKILL.md` |
| **Claude Code** | Run `claude` inside `content-studio/` | `CLAUDE.md` (imports `@AGENTS.md`) + `.agents/skills/*/SKILL.md` |

### 3. Personalize it to your channel or brand (first prompt)

Once your agent is open, just tell it who you are:

> *"Update `brand/voice-and-style.md` for my channel/brand: I'm [name/role], my audience is [who], my tone is [style], and my content tracks are [YouTube / Shorts / client promos]. Clear the sample rows in `pipeline/ideas/backlog.md` and add my first 3 ideas: [...]."*

---

## How to Talk to the Studio (Example Prompts)

You do not need to memorize file paths or templates. Speak naturally — the agent routes your request to the right skill and folder automatically.

| What you want to do | Example prompt to say to your agent |
|---|---|
| **Research a topic & lock an angle** | *"Research a YouTube video about [topic]. Give me 3 story angles, verified proof points, and title/thumbnail concepts, then save `brief.md`."* |
| **Capture inspiration from X / Twitter** | *"Check `https://x.com/<user>/status/<id>` via FxTwitter, watch the attached video, break down why it works, and save it to `pipeline/ideas/story-types.md`."* |
| **Shape the narrative before writing** | *"Run `storytelling` on `brief.md` — build a beat sheet with real tension and *but/therefore* turns before we draft the script."* |
| **Draft a spoken, visual-first script** | *"Turn `story-beats.md` into a 6-minute YouTube script (or 45s Short) with explicit `[VISUAL: ...]` cues and zero filler intros."* |
| **Build a 60 fps motion-graphics spot** | *"Clone `tools/coopwise-spot/` into our active production folder for [Brand]. Adapt the palette, SVG mark, copy, and 3×3 duotone photo prompt, run `npm run proof` so I can inspect the keyframes, then render the 1080p MP4."* |
| **Direct a 3D short film in code** | *"Write a 5-shot script in `lagos-film-studio/` for [mood/story] and render a 1080p MP4 with voice-over."* |
| **Plan an AI / hybrid shoot** | *"Convert `script.md` into a shot list with a locked visual style bible and per-shot prompts in `shot-list.md`."* |
| **Repurpose after publishing** | *"I published the video at `[URL]`. Log it in `pipeline/published/log.md` and generate 3 Short cutdowns, an X post, and a LinkedIn post."* |

---

## Production Pipeline

Every piece moves left-to-right through five skills inside `.agents/skills/`. One active production lives in `pipeline/productions/YYYY-MM-DD-slug/` until it ships.

| Stage | Skill | What it produces |
|---|---|---|
| **1. Research** | [`story-research`](.agents/skills/story-research/SKILL.md) | `brief.md` — target viewer, 3 angles, verified facts/sources, title & thumbnail options |
| **2. Story Structure** | [`storytelling`](.agents/skills/storytelling/SKILL.md) | `story-beats.md` — macro question, emotional arc, causal *but/therefore* beats |
| **3. Script** | [`script-writing`](.agents/skills/script-writing/SKILL.md) | `script.md` — spoken-cadence script paired with `[VISUAL: ...]` cues |
| **4. Production** | [`video-generation`](.agents/skills/video-generation/SKILL.md) | `shot-list.md`, code-rendered or AI/captured assets, QA checks, final MP4 in `exports/` |
| **5. Repurpose & Log** | [`content-repurposing`](.agents/skills/content-repurposing/SKILL.md) | `repurpose.md` (Shorts, X, LinkedIn, blog draft) + shipped entry in `pipeline/published/log.md` |

---

## Built-In Code-Driven Video Engines

In addition to guiding standard filming and AI video tools, the repo ships with two working programmatic renderers so you can generate broadcast-quality visuals deterministically with zero per-clip API costs.

| Engine | Path | Stack | Output | Best for |
|---|---|---|---|---|
| **CoopWise Spot** (2D motion graphics) | [`tools/coopwise-spot/`](tools/coopwise-spot/README.md) | Node.js, `@napi-rs/canvas`, `@fontsource/*`, procedural stereo PCM synth, FFmpeg | `1920×1080`, `60 fps`, `bt709` H.264 MP4 + synced 150 BPM score + 18-frame proof sheet | 10–30s product/brand spots, kinetic typography, explainer diagrams, YouTube bumpers |
| **Daybreak** (3D film studio) | [`lagos-film-studio/`](lagos-film-studio/README.md) | Three.js WebGL 2, GLSL shaders, GSAP, Playwright Chrome, FFmpeg | `720p` / `1080p`, `24 fps` H.264 MP4 + browser timeline editor | Stylized 3D establishing sequences, atmospheric visual stories, code-generated short films |

### Local prerequisites (for code-rendered video)

- **Node.js** (v20+ for motion graphics; v24+ for Daybreak 3D) and `npm`
- **FFmpeg** with `libx264` on your `PATH`
- **Google Chrome** with WebGL 2 (for Daybreak 3D rendering)

### Running the engines directly

```bash
# 2D beat-locked motion graphics (proof keyframes first, then encode 60 fps MP4)
cd tools/coopwise-spot
npm install
npm run proof
npm run render
npm run cover

# 3D short-film editor & CLI renderer (Daybreak)
cd lagos-film-studio
npm run dev                                          # opens editor at http://127.0.0.1:5197/
npm run render -- Lagos.txt renders/new-cut.mp4 --hd # headless 1080p render
```

On macOS, double-click `lagos-film-studio/Start Daybreak.command` to launch Daybreak directly.

---

## Repository Structure

```text
content-studio/
├── AGENTS.md                 # Core rules, skill routing, and FxTwitter research convention
├── CLAUDE.md                 # Claude Code entry point (imports AGENTS.md & skill paths)
├── README.md                 # Setup, agent prompts, pipeline, and engine reference
├── .agents/skills/           # Auto-discovered agent skills
│   ├── story-research/       # Topic validation, evidence gathering, titles/thumbnails
│   ├── storytelling/         # Narrative arcs, stakes, and but/therefore beat sheets
│   ├── script-writing/       # Spoken scripts for YouTube, Shorts, and business videos
│   ├── video-generation/     # Engine choice, visual locks, shot lists, prompts, QA
│   └── content-repurposing/  # Cutdowns, X/LinkedIn posts, and portfolio outlines
├── brand/
│   └── voice-and-style.md    # Creator positioning, content tracks, tone, visual baseline
├── pipeline/
│   ├── ideas/                # backlog.md + story-types.md (reference format catalog)
│   ├── scripts/              # Standalone draft scripts
│   ├── productions/          # Per-video folders (YYYY-MM-DD-slug/)
│   └── published/            # log.md — closed-loop record of shipped videos
├── templates/                # idea-brief.md, script-template.md, shot-list-template.md
├── tools/
│   ├── README.md             # Engine documentation and reuse instructions
│   └── coopwise-spot/        # Self-contained 60 fps Canvas + procedural audio motion spot
└── lagos-film-studio/        # Daybreak — local Three.js 3D film editor and renderer
```

---

## Operating Principles

- **Ship closed loops, not endless drafts:** move one production folder (`pipeline/productions/YYYY-MM-DD-slug/`) from idea to exported/published video before starting three new ideas.
- **Evidence before hype:** verify claims, stats, and product capabilities during `story-research`; tag anything unconfirmed `[VERIFY BEFORE FILMING]`.
- **Proof before full render:** stress-test the beat sheet before scripting, and inspect a contact sheet (`npm run proof`) before encoding final high-bitrate video.
- **Reuse in-repo engines first:** default to `tools/coopwise-spot/`, `lagos-film-studio/`, FFmpeg, Remotion, and open/available tools before paying for subscriptions.
- **Structured X / Twitter research:** agents fetch reference tweets via `https://api.fxtwitter.com/<user>/status/<id>` and inspect attached media directly rather than scraping `x.com`.
