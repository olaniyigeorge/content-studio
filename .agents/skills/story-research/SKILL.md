---
name: story-research
description: "Research video topics, uncover strong story angles, verify facts, and produce a structured idea brief ready for scripting."
---

# Story Research Skill

Turn a raw topic, product, or curiosity into a sharply framed, evidence-backed video brief.

## When to Use

- Brainstorming YouTube or short-form video ideas.
- Turning a real project build, client case study, or AI trend into a compelling story.
- Validating whether a topic has enough tension, stakes, and proof before writing a script.

## Workflow

1. **Clarify the track & audience**
   - Identify the track: `YouTube Long-Form`, `Short-Form (Shorts/Reels/X)`, or `Business / Product Video`.
   - Define the target viewer in one sentence: who they are, what they already care about, and what changes for them after watching.

2. **Find the story spine (not just a topic)**
   - A topic is *"AI agents for small businesses."*
   - A story has tension: *"I tried automating a real business's WhatsApp orders in 48 hours — here's what broke and what actually worked."*
   - Generate **3 distinct angles** (e.g. build-in-public breakdown, contrarian/myth-busting, before-and-after transformation) and recommend the strongest one.

3. **Gather real proof & sources**
   - List verifiable facts, live demos, metrics, screenshots, or primary sources needed.
   - **Reading X / Twitter links:** Fetch tweets via `https://api.fxtwitter.com/<username>/status/<tweet_id>` (e.g., `curl -sS https://api.fxtwitter.com/<username>/status/<tweet_id>`), and inspect any attached `tweet.media` videos/images when relevant.
   - Check `pipeline/ideas/story-types.md` when choosing or adapting a proven narrative format.
   - Flag any unverified claim explicitly as `[VERIFY BEFORE FILMING]`.

4. **Draft title & thumbnail concepts (before scripting)**
   - Write **3–5 title options** (clear, curiosity-driven, no hollow clickbait).
   - Pair the top 2 titles with a **1-line visual thumbnail / opening-frame concept** (max 3–4 words of text on screen).

5. **Output the brief**
   - Save using `templates/idea-brief.md` into `pipeline/productions/YYYY-MM-DD-slug/brief.md` (or add to `pipeline/ideas/backlog.md` if not entering production yet).

## Quality Check

- Can the core promise be stated in one clear sentence?
- Is there a concrete visual proof or demo moment viewers can *see*, not just hear?
- Does it match the voice and values in `brand/voice-and-style.md`?
