---
name: storytelling
description: "Shape raw ideas, builds, or business briefs into compelling narrative arcs with real tension, stakes, pacing beats, and visual payoffs before scripting."
---

# Storytelling Skill

Turn information, product features, or technical builds into stories people care about and watch to the end.

This skill sits between `story-research` (facts, angle, proof) and `script-writing` (exact spoken lines). Use it to design the emotional and narrative structure *before* drafting dialogue — or to rescue a flat script that reads like a list of facts.

## When to Use

- Turning a `brief.md` into a structured story beat sheet before writing `script.md`.
- Transforming a technical build (AI agent, app, workflow) into a human quest instead of a dry tutorial.
- Framing a business or product video around customer friction and transformation rather than a feature checklist.
- Diagnosing why an existing script feels flat, slow, or unmemorable.

## Core Principles

1. **Use "But / Therefore," never "And then."**
   - Weak: *"I built an AI agent, and then I connected it to WhatsApp, and then I tested it."*
   - Strong: *"I built an AI agent to handle client orders — **but** real customers wrote in messy voice notes and broken slang, **therefore** the whole parser broke on day one, forcing a completely different architecture."*
   - Every beat must either **complicate** the previous beat (*but*) or **follow causally** from it (*therefore*).

2. **Specificity creates belief.**
   - Replace vague abstractions (*"saves businesses time"*) with concrete scenes (*"a shop owner replying to 40 price DMs at 11pm while packing orders"*).
   - Real constraints, real errors, and real places make a story feel lived-in.

3. **One macro question, several closed mini-loops.**
   - Open **one main tension** in the first 15 seconds that isn't fully resolved until the climax (*"Can this actually work in the real world?"*).
   - Along the way, open and close smaller loops every 45–90 seconds so the viewer feels continuous progress rather than being strung along.

4. **Show the turn, don't just announce it.**
   - Don't say *"this changed everything."* Show the broken state, show the exact moment of realization or failure, and let the viewer see the result shift.

5. **Real tension only — never manufacture fake drama.**
   - Ground conflict in actual stakes: wasted time, broken assumptions, hard technical tradeoffs, real customer friction, or limited resources. Keep every fact verifiable and honest (`brand/voice-and-style.md`).

---

## Story Frameworks by Track

### 1. The Builder Quest (YouTube Builds & AI Case Studies)
1. **The Inciting Problem:** A real, relatable pain or bold goal with visible stakes.
2. **The Naive First Plan:** What looks like it should work (builds viewer investment).
3. **The Wall (Obstacle):** Where reality pushes back — unexpected edge case, cost, latency, or user behavior.
4. **The Shift (Insight):** The non-obvious realization or redesign that unlocks progress.
5. **The Proof (Climax):** The system running live on a real case, with honest metrics/limits.
6. **The Meaning (Takeaway):** One durable lesson the viewer keeps after closing the tab.

### 2. Friction → Transformation (Business & Product Videos)
1. **The Lived Moment (0–5s):** Drop straight into the customer's recognizable frustration or desire.
2. **The Cost of Staying Stuck:** Briefly show why the old way hurts (time, trust, missed sales, stress).
3. **The Turning Point:** Introduce the product/service *in action* solving that exact moment.
4. **The Visible Payoff:** Show the tangible "after" state — calmer owner, delighted customer, cleaner output.
5. **The Simple Invitation:** One frictionless next step.

### 3. Investigation → Future Vision (Documentary / Place-Based Visual Stories)
1. **The Ground Truth:** Start with one specific place and one concrete, observable problem.
2. **The Evidence:** Show why it persists (data, maps, lived constraints) without preaching.
3. **The Working Prototype / Intervention:** A practical, researched solution — not wishful thinking.
4. **The Visualized Future:** Let the viewer *see* what changes when the solution is real.

### 4. Micro-Story (30–60s Shorts, Reels, X Video)
1. **Frame-1 Tension (0–3s):** A bold visual contrast, mistake, or concrete outcome.
2. **The Squeeze (3–35s):** Setup → obstacle → single turning point (cut every side detail).
3. **The Echo (35–60s):** Payoff that reframes the opening line and lands one clear takeaway.

---

## Workflow

1. **Read `brief.md`** (and `brand/voice-and-style.md`). Identify the single viewer, the real stakes, and the strongest visual proof.
2. **Pick the matching framework** above (or blend deliberately if needed).
3. **Draft the Story Beat Sheet** (`story-beats.md`):
   - **Macro Question:** The main question keeping the viewer watching.
   - **Emotional Arc:** Start feeling → midpoint tension → end feeling (e.g. *skepticism → frustration → clarity & momentum*).
   - **5–7 Numbered Beats:** Each beat specifies:
     - *What happens* (linked by `BUT` or `THEREFORE`)
     - *Visual proof / scene*
     - *Loop opened or closed*
4. **Run the Story Stress-Test** before handing off to `script-writing`:
   - [ ] Does the first 15 seconds establish clear stakes or curiosity without throat-clearing?
   - [ ] Is there at least one genuine obstacle or turn (not a smooth victory lap)?
   - [ ] Can any beat be deleted without breaking causality? If yes, cut it.
   - [ ] Are there concrete scenes and real proof rather than generic claims?
   - [ ] Does the ending directly pay off the exact promise made in the hook?

## Output

Save to `pipeline/productions/YYYY-MM-DD-slug/story-beats.md`, then pass directly into `.agents/skills/script-writing/SKILL.md`.
