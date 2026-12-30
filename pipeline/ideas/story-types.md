# Story Types & Format Inspiration

Living reference library of high-performing video story formats, narrative structures, and visual styles to draw inspiration from when developing new productions.

For places to discover new references, see [Creative Inspiration Sources](inspiration-sources.md).

---

## 01. Graphic-Novel Twist Micro-Fiction ("The Underdog Detail Reversal")

- **Reference:** [@Chandan_blaster on X](https://x.com/Chandan_blaster/status/2135367155864711463) — *"The Man That Sold Earth"* (tweeted as *"Aliens Bought Earth 4,000 Years Ago. Humans"*)
- **Fetched via:** `https://api.fxtwitter.com/Chandan_blaster/status/2135367155864711463`
- **Snapshot Metrics (Dec 2026):** 132.8k views · 7.5k likes · 3,965 bookmarks · 1,080 reposts · 189 replies
- **Format:** ~5-minute (`305s`) standalone 16:9 illustrated story / motion comic (`1280×720`)

### Core Story Formula

A deadpan, high-concept fictional (or dramatized) short story where an overwhelming authority is defeated not by brute force, but by an ordinary specialist who reads the fine print.

1. **Absurd High-Concept Hook + Immediate Stakes (0:00–0:35):**
   - Drop straight into the premise with a concrete number and ticking clock (*In 2184, humanity learns Earth was legally sold 4,000 years ago by a Bronze Age shepherd for a never-dulling knife worth $17. An alien ship arrives with a polite 90-day Notice to Vacate.*).
2. **Conventional Experts Fail (0:35–1:20):**
   - Diplomats, lawyers, and generals throw every expected argument at the problem and get stonewalled by cold logic/bureaucracy (*"Irrelevant... The knife is still sharp."*).
3. **Unlikely Ordinary Protagonist + The Detail Reversal (1:20–2:35):**
   - Introduce a humble, deeply specific protagonist (*Frank, a 63-year-old retired insurance adjuster from Winnipeg*) who did the one boring thing no one else did (*read all 16,000 pages of the contract*).
   - Flip the power dynamic using the antagonist's own rules (*purchaser owes 4,000 years of property maintenance costs with compound interest — exceeding their civilization's GDP*).
4. **Rule-of-Three Escalation (2:35–3:45):**
   - Antagonist makes escalating concessions (tenancy → immortality & galactic tech → full relinquishment). Protagonist stays deadpan and pushes one beat further using secondary loopholes (*waste-heat contamination + unauthorized alien tech transfer: "The knife."*).
5. **Quiet Philosophical Payoff (3:45–4:25):**
   - Show the aftermath, then deliver one quotable human insight (*"They could have destroyed us the first day, but they didn't. They sent us a letter. The moment somebody sends you a letter, you know you've got something to work with."*).
6. **Mythic Epilogue + Visual Mic-Drop (4:25–5:05):**
   - Zoom out to the long-term legend and close on a punchy visual plaque/sign (*"UNDER NO CIRCUMSTANCES ARE YOU TO ENTER INTO NEGOTIATIONS WITH A HUMAN."*).

### Visual & Production Style (Why It Works for AI Video)

- **Illustrated painterly / graphic-novel aesthetic:** Bold ink outlines, limited warm ochre / muted teal / deep charcoal palette (reminiscent of *Disco Elysium* or editorial comic art). Far easier to keep consistent across AI generations than photorealism, with zero uncanny-valley distraction.
- **Minimal cast & locked character sheets:** One distinctive human lead (cardigan + glasses), a small recurring alien trio, and reusable location anchors (council table, live transmission monitor, Frank's desk) keep continuity tight.
- **Voiceover-first motion comic pacing:** ~3–6 second cuts with subtle motion (slight gestures, zooms, slow head turns, blinking) letting crisp narration, comedic pauses, and sound design carry the pacing.
- **High bookmarkability:** Complete 3–5 minute narrative arcs with clever twists and quotable endings generate disproportionately high bookmarks and shares on X and YouTube.

### How We Can Adapt This in Content Studio

- **Tech / AI / Engineering Fables:** Original 3–5 minute illustrated micro-stories where an ordinary engineer, auditor, or builder outsmarts an all-powerful system or mega-corp through a tiny spec/protocol detail.
- **Real-World / Local Visual Stories:** Apply the same graphic-novel visual lock and escalating narrative arc to true stories, African tech/business history, or speculative "what-if" futures.
- **Short-Form Spin-Offs:** Cut the setup + reversal beat (45–60s) as a teaser Short/Reel pointing to the full 5-minute story on YouTube/X.

---

## 02. Beat-Locked Kinetic Motion-Graphics Spot ("Center-Anchor Rhythm Montage")

- **Reference Implementation (in repo):** `tools/coopwise-spot/` — `CoopWise.mp4` (`9.6s`, `1920×1080`, `60 fps`), cover `CoopWise-cover.jpg`, renderer `render.cjs`, procedural audio `score.cjs`
- **External Style Reference:** [FxTwitter reference](https://fxtwitter.com/bolaabanjo/status/2135309366345519478)
- **Format:** `10–20s` (or `30s` extended) high-craft kinetic brand/product launch spot, social ad, or YouTube bumper (`16:9` or adaptable to `9:16`)

### Core Story & Pacing Formula

A rapid, music-locked visual manifesto that explains what a brand/product does in under 15 seconds with zero wasted words, anchored around one recurring central mark.

1. **Rapid Identity Flash (0.0–2.0s / frames 0–120):**
   - High-energy 9–36 frame cuts anchored on the centered logo mark: halftone pulse → scanline display type → icon grid → full-bleed duotone photo → 2-word core hook (*"Your ajo."*) → node-network flow → vertical kinetic verb stack (*Plan / Invite / Pool / Track / Build / Own / Grow / Repeat*).
2. **Hero Metaphor / Transformation Diagram (2.0–3.3s / frames 120–198):**
   - Slow down briefly on the signature explainer frame (*"Let's open a shop."*): left card (*Our group*) connected via particle streams through the centered product mark to right card (*Our shop*), morphing from a wireframe sketch (night/dark mode) into the real photo (day/paper mode). Doubles as the hero cover thumbnail.
3. **Kinetic Marquee + Photo Texture Beat (3.3–4.3s / frames 198–258):**
   - Counter-scrolling bold display marquee (*POOL FUNDS / BUILD TOGETHER*) → brief full-bleed photo reset → 3-row sliding rounded-corner photo gallery centered on the brand tile.
4. **High-Contrast Light/Dark Value Split (4.3–5.7s / frames 258–342):**
   - Two-beat slogan split across opposite corners with halftone ripples and a center equalizer line: Brand-color bg (*"Pool / funds."*) → Deep-ink bg (*"Own / together."*).
5. **Geometric Bloom → Clean Lockup Resolve (5.7–9.6s / frames 342–575):**
   - Radial animated geometric weave inspired by a real product motif (e.g., thread spool) opening cleanly into the sliding logo + wordmark lockup, holding long enough to register before fading to black.

### Signature Production Techniques (Reusable Across Studio Projects)

- **Shared Frame-Exact Beat Clock:** 60 fps video + 150 BPM score = an exact **24-frame beat** (12f eighth, 6f sixteenth). Every cut, pop, and ease lands on an integer musical onset.
- **Single-Prompt 3×3 Duotone Contact Sheet (`atelier.png`):** Generate ONE seamless 3×3 grid (`1536×1024`, 3:2 cells, zero borders/gaps) locked to the exact brand duotone palette, then slice/crop cells programmatically. Eliminates cross-shot style drift.
- **Center-Anchor Continuity:** Keeping the logo/focal mark locked at `(W/2, H/2)` lets cuts move at 0.15–0.5s per beat without disorienting the viewer.
- **Pure-Node Deterministic Pipeline (`@napi-rs/canvas` + FFmpeg):** No After Effects or headless browser needed. Local `@fontsource/*` `.woff2` fonts with manual letter-tracking + raw `RGBA` (`pipe:0`) + procedural stereo `f32le` PCM (`pipe:3`) piped directly to FFmpeg (`bt709`, `yuv420p`, `crf 15`, `+faststart`).
- **1-Second Contact-Sheet Proofing (`npm run proof`):** Render 18 keybeat frames into one PNG grid to QA typography, margins, contrast, and framing before running the full 60 fps encode.

### How We Can Adapt This in Content Studio

- **Client & Product Launch Spots:** Clone `tools/coopwise-spot/` for Coopwise campaigns, Propzxthra (beading brand — warm gold/espresso/cream duotone contact sheet + bead-weave bloom), Etta, or any SaaS/brand client.
- **YouTube Channel Branding & Chapter Bumpers:** Reuse the 60 fps canvas + procedural sting pattern for 3–5s kinetic intros, section dividers, and animated data/architecture explainers inside long-form videos.
- **Zero-Cost Original Sound Design:** Adapt `score.cjs` (mallet, keys, bass, ticks, algorithmic stereo room reverb) to synthesize custom royalty-free stings matched to any production's exact frame count and BPM.

---

## 03. Cinematic Product Launch Film ("From Banknote to Human Eyes")

- **Local reference** — [CoopWise Launch](../productions/2026-12-25-coopwise-launch/README.md) · 14.4 seconds · 1920×1080 · 60 fps
- **Best fit** — A business or product launch where the viewer needs to feel what an abstract promise like trust or shared ownership means to real people.

### Core Story & Pacing

The opening turns money into a person in three cuts. The eyes stay in the same part of the frame as the surface changes from engraved paper to newsprint to sunlit skin. That visual rhyme carries the viewer through the film, much as the fixed logo does in [format 02](#02-beat-locked-kinetic-motion-graphics-spot-center-anchor-rhythm-montage).

1. **0.0–2.7s · Open on a visual rhyme.** Match the eyes, then follow a burst of golden light up to the moon. Symbols flicker into the CoopWise wordmark.
2. **2.7–6.0s · Connect tradition to software.** Scan woven textures with fluorescent brackets and coloured blocks. Pull back into a curved photo wall, cut through carved figures and hands over plans, then snap scattered serif letters into *“unbanked?”* over a smile.
3. **6.0–9.0s · Meet the builders.** Cut between warm, eye-level portraits. Small name captions, a product badge and a rising counter give each shot one job. The wordmark appears on the wall behind the founders.
4. **9.0–10.8s · Repeat the visual rhyme.** Keep a circle centred against black as a coiled basket becomes a radar display, gold rings and a spool. Project green ledger text across a face to bring the system back to the people using it.
5. **10.8–14.4s · Make room for the payoff.** Cut from a physical ledger to a green terminal and typewriter. Hold on a drifting jellyfish for a breath. A chess move, a candlelit gathering and a smiling phone user lead into the teal end card.

### Visual & Production Style

- **Texture and light** — Alternate grainy monochrome close-ups with warm documentary-style portraits. Reserve neon emerald (`#18F2B2`), coral and cobalt for brief scan overlays. Return to deep teal and paper white for the brand close.
- **Type by role** — Stack Sans Notch for the brand, Inter for supporting copy, Georgia for the editorial question and Courier New for machine readouts. Keep captions low so the eyes stay clear.
- **Sound and rhythm** — Eight bars of original stereo synthwave at 133⅓ BPM give 27 frames per beat. Cluster short cuts around impacts, then let one quiet image outlast the surrounding shots.
- **Rebuild** — The reference folder contains three 3×3 editorial image sheets, `render.cjs` (Node Canvas + FFmpeg) and `score.cjs`. Run `npm run proof` to check the cuts side by side before `npm run render`. The renderer uses a local copy of the CoopWise logo.

### How We Can Adapt This in Content Studio

For a craft brand, match a bead hole to a spool and then to a finished bracelet on a wrist. Show the maker between those cuts and close on someone wearing the piece. Choose the recurring shape before sourcing images so its position and scale line up across shots.

Treat the launch film’s names, amounts and first-person captions as creative examples. Verify any figures or testimonials before using them in a campaign.
