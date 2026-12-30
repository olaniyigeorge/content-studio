# Content Studio — Agent Instructions

This repository is a production workspace for video creation, YouTube content, storytelling, and AI-assisted business videos.

## Core Principles

1. **Ship closed loops, not endless drafts.** Always bias toward taking one active production from idea → script → rendered/published video before starting three new ideas.
2. **Evidence before hype.** Verify facts, metrics, and claims during `story-research`. Never fabricate statistics, quotes, or product capabilities in scripts.
3. **One folder per production.** Once an idea moves into production, create `pipeline/productions/YYYY-MM-DD-slug/` and keep its `brief.md`, `story-beats.md`, `script.md`, `shot-list.md`, `assets/`, and `exports/` together.
4. **Match format to goal.** Distinguish clearly between:
   - **YouTube long-form** (storytelling, builds, AI/tech explainers, case studies)
   - **Short-form** (YouTube Shorts, Reels, X video clips — 30–60s)
   - **Business / client promo videos** (own products like Coopwise, or client work like Propzxthra / Etta)
5. **Reuse before paying for new tools.** Prefer existing tools and in-repo code-driven workflows first — including `tools/coopwise-spot/` (60 fps `@napi-rs/canvas` + procedural audio motion graphics), `lagos-film-studio/` (Three.js 3D film renderer), FFmpeg, Google Flow, Remotion, and open models — before recommending paid subscriptions.

## Project context before every content task

1. Look up the project in [brand/projects.md](brand/projects.md). Reconfirm its absolute path every time, including follow-up work. Run `git -C "<path>" rev-parse --show-toplevel` and check the project identity in its README or manifest. State the confirmed path in the progress update.
2. If the path has changed, search `/Users/olaniyigeorge/work/dev` and update the registry after verifying the match. Ask the user if the project is missing or ambiguous before making project-specific claims.
3. Read current instructions, relevant docs, implementation and brand assets from the working tree, including relevant uncommitted changes. Distinguish shipped features from plans. Keep secrets and customer records out of content. Use previous scripts and renders for style only.

## Skills

Use the matching skill in `.agents/skills/` for each stage:

- **Story research & ideation:** `.agents/skills/story-research/SKILL.md`
- **Storytelling & narrative structure:** `.agents/skills/storytelling/SKILL.md`
- **Script writing:** `.agents/skills/script-writing/SKILL.md`
- **Video generation & production:** `.agents/skills/video-generation/SKILL.md`
- **Repurposing & distribution:** `.agents/skills/content-repurposing/SKILL.md`

## Research & Tooling Conventions

- **Reading tweets / X posts:** Always use the FxTwitter API (`https://api.fxtwitter.com/<username>/status/<tweet_id>`) to read X/Twitter links instead of scraping `x.com` directly. Example:
  ```bash
  curl -sS https://api.fxtwitter.com/<username>/status/<tweet_id>
  ```
  Inspect the returned JSON for full text (`tweet.text` / `tweet.raw_text`), engagement stats, quote/reply context, and attached media (`tweet.media.all` / `tweet.media.videos`). When a tweet centers on an attached video or image, download and inspect the media before taking notes.

## Canonical Files

- `brand/voice-and-style.md` — tone, audience, visual direction, and guardrails.
- `pipeline/ideas/backlog.md` — active idea backlog.
- `pipeline/ideas/story-types.md` — catalog of reference story formats, narrative structures, and visual styles for inspiration.
- `pipeline/ideas/inspiration-sources.md` — places to browse for motion graphics, video, and visual inspiration; consult when gathering creative references.
- `pipeline/published/log.md` — record of every shipped video and performance notes.
- `templates/` — standard Markdown templates for briefs, scripts, and shot lists.
