# Content Studio

A dedicated workspace for researching story ideas, writing scripts, generating AI-assisted and recorded videos, and publishing YouTube and business video content.

## Pipeline

Every piece moves left-to-right from raw idea to a published closed loop:

1. **Research** (`pipeline/ideas/backlog.md` + `story-research` skill) — pick one concrete story or business brief, gather verified facts, define the angle and hook.
2. **Script** (`pipeline/scripts/` + `script-writing` skill) — draft the spoken script, pacing, visual cues, and CTA using `templates/script-template.md`.
3. **Production** (`pipeline/productions/YYYY-MM-DD-slug/` + `video-generation` skill) — break the script into a shot list (`templates/shot-list-template.md`), generate/capture visuals and voiceover, edit, and export.
4. **Publish & Repurpose** (`pipeline/published/log.md` + `content-repurposing` skill) — ship the video, log the URL and takeaways, and cut companion clips/posts.

## Directory Structure

```text
content-studio/
├── AGENTS.md                 # Agent instructions, workflow rules, and skill routing
├── README.md                 # Project overview and quickstart
├── .agents/skills/           # Agent skills (auto-discovered by coding agents)
│   ├── story-research/       # Story ideation, angle validation, research briefs
│   ├── script-writing/       # YouTube, short-form, and business promo scripts
│   ├── video-generation/     # Shot lists, visual prompts, audio/VO, assembly QA
│   └── content-repurposing/  # Repurpose one video into Shorts, X, LinkedIn, blog
├── brand/                    # Voice, audience pillars, visual guidelines
├── pipeline/
│   ├── ideas/                # Idea backlog and research briefs
│   ├── scripts/              # Draft and approved scripts
│   ├── productions/          # Per-video folders (YYYY-MM-DD-slug/)
│   └── published/            # Shipped video log (closed loops)
├── templates/                # Reusable brief, script, and shot-list templates
└── tools/                    # Video generation / FFmpeg / Remotion / API scripts
```

## Quick Start

1. Open this directory in your editor or agent CLI (`cd /Users/olaniyigeorge/work/content-studio`).
2. Fill in or refine `brand/voice-and-style.md` as your style sharpens.
3. Add or pick an idea in `pipeline/ideas/backlog.md`.
4. Ask your agent to run `story-research` → `script-writing` → `video-generation` for a single concrete video folder under `pipeline/productions/YYYY-MM-DD-slug/`.
5. Initialize git when ready:
   ```bash
   git init && git add . && git commit -m "chore: initialize content-studio workspace"
   ```
