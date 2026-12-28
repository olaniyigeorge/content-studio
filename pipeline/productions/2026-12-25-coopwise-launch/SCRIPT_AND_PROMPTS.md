# CoopWise Launch Film — Master Script, Shot List & Generation Prompts

This file records the **exact script, frame-by-frame shot list, audio cues, and verbatim image generation prompts** behind [`CoopWise-Launch.mp4`](CoopWise-Launch.mp4) so any scene, photo cell, copy beat, or audio motif can be mixed, swapped, or remixed into future CoopWise creative assets (including alongside [`../2026-12-23-coopwise-spot/`](../2026-12-23-coopwise-spot/)).

---

## Core Thesis Anchor

> **Groups pooling resources to build formidable economic entities.**
>
> CoopWise is not a savings app. Individual hustle is undercapitalized and built for survival; CoopWise is the trust, governance, and ownership infrastructure that lets communities pool capital, lock equity rules, and launch lasting economic entities together.

---

## Technical Grid & Remix Constants

- **Resolution / Rate:** `1920 × 1080` @ `60 fps`, BT.709 H.264 (`crf 15`), `48 kHz` stereo AAC (`256 kbps`)
- **Duration:** `14.40s` (`864 frames`)
- **Tempo Grid (`score.cjs`):** `133.33 BPM` → `27 frames/beat`, `108 frames/bar`, `8 bars` total
- **Brand Tokens:** Ink `#0B1712` · Paper `#F7F4EC` · Teal `#096157` · Deep `#063D36` · Mint `#83D5B6` · Gold `#B8892B` · Bright Gold `#F5C451`
- **Typography:** `Stack Sans Notch` (display/wordmark), `Inter` (UI/lower-thirds/subtitles), `Georgia` (editorial serif), `Courier New Bold` (forensic HUD & CRT governance code)
- **Contact Sheet Format:** All three sheets in `assets/` are `1248 × 832` (`3 cols × 3 rows`, `416 × 277.33 px/cell`, 5 px crop inset). Indexing is row-major `0..8`:
  ```
  [0] [1] [2]
  [3] [4] [5]
  [6] [7] [8]
  ```

---

## Master Script & Scene-by-Scene Shot List

| # | Frames (60fps) | Time | Bar / Beat | Visual Source | On-Screen Copy / Overlays | Motion & Synced Audio Cue |
|---|---|---|---|---|---|---|
| 1 | `0–11` | `0.00–0.20s` | B1.1 | `cinema[0]` | *(none)* | Banknote eyes punch-in (`1.05→1.21x`) + impact boom + subtle shutter flash |
| 2 | `12–23` | `0.20–0.40s` | B1.1 | `cinema[0]` + halftone | *(none)* | Desaturated diagonal dot-screen halftone match-cut on exact eye-line + digital tick |
| 3 | `24–39` | `0.40–0.67s` | B1.2 | `cinema[1]` | *(none)* | Warm sunlit real eyes match-cut + lens flare + snare hit at `f=27` |
| 4 | `40–65` | `0.67–1.10s` | B1.2–3 | Procedural | *(none)* | 19-node cooperative ring igniting amber/emerald capital jets + shaker jitter + riser begins at `f=54` |
| 5 | `66–107` | `1.10–1.80s` | B1.3–4 | `cinema[2]` | *(none)* | Exponential zoom (`1.02→2.57x`) straight toward centered full moon as riser peaks |
| 6 | `108–161` | `1.80–2.70s` | B2.1–2 | `cinema[2]` | **`COOPWISE`** | Beat drop boom (`f=108`) + soaring arpeggio; letters morph through CoopWise logo, tally marks, rosette, and `₦` before locking |
| 7 | `162–191` | `2.70–3.20s` | B2.3 | `forensic[0]` | `ECONOMIC ENTITY SCAN // COOP_048` · `MODEL: POOLED_CAPITAL_VENTURE` · `REPUTATION_IDX: 99.4%` · `COLLECTIVE EQUITY PRIMITIVE` · `GROUPS → FORMIDABLE ENTITIES` | Monochrome coiled basket + neon emerald/magenta & cobalt/gold false-color boxes + laser scanline |
| 8 | `192–215` | `3.20–3.60s` | B2.4 | `forensic[1]` | `6.5244° N 3.3792° E // LAGOS` · `OWNERSHIP: SHARED_ENTITY_EQUITY` | Monochrome wax-print folds + coral & paper editorial blocks + CoopWise stamp + connected node wireframe |
| 9 | `216–245` | `3.60–4.10s` | B3.1 | Multi-sheet → `forensic[4]` | *(none)* | Curved 3D 5×3 heritage mosaic zooming forward → hard 10-frame hit on West African bronze community relief (`f=236`) |
| 10 | `246–284` | `4.10–4.75s` | B3.2–3 | `forensic[2]` → `forensic[3]` | `COLLECTIVE CAPITAL TOPOLOGY` · `GOVERNANCE: ENTITY_CHARTER` · `EXIT_RULE: VALUATION_LOCKED` · Subtitle: **`"Not just saving. Building economic entities."`** | Aerial market grid → collaborating hands over blueprints + 96px technical grid + heatmap reticle tiles |
| 11 | `285–323` | `4.75–5.40s` | B3.3–4 | `cinema[4]` | **`alone?`** | Letters of `alone?` scatter organically across joyful laughing face → snap sharply to center on beat (`f=297` boom) |
| 12 | `324–359` | `5.40–6.00s` | B4.1–2 | `cinema[3]` | *(none)* | Low-angle boots striding forward in Lagos sunlight with rhythmic step-bob zoom |
| 13 | `360–386` | `6.00–6.45s` | B4.2–3 | `founders[0]` | `Amara Okafor` / `Co-Founder • Surulere Garment Co.` | Crisp documentary push-in + lower-third slide |
| 14 | `387–413` | `6.45–6.90s` | B4.3–4 | `founders[1]` | Pill: **`[Logo] CoopWise OS`** · Subtitle: **`"Turn pooled resources into real economic entities,"`** | Elastic pop-in pill card over founder speaking |
| 15 | `414–440` | `6.90–7.35s` | B4.4–5.1 | `founders[2]` | `MANAGING PARTNER • COLD-CHAIN CO-OP` / **`ZAINAB MUSA`** · Subtitle: **`"42 owners. One formidable logistics company."`** | Editorial side title + crisp caption |
| 16 | `441–473` | `7.35–7.90s` | B5.1–2 | `founders[4]` | **`₦50M`** (counts `₦14M→₦50M`) · Subtitle: **`"Pooled capital. Shared company equity."`** | Giant animated coral-gold milestone counter in headroom above two founders |
| 17 | `474–515` | `7.90–8.60s` | B5.2–3 | `founders[3]` | Wall: **`[Logo] CoopWise`** · `Chidi (Managing Partner)` · `Ngozi (Equity Lead)` | Giant CoopWise wordmark composited cleanly onto white architectural wall above co-founders |
| 18 | `516–539` | `8.60–9.00s` | B5.4 | `forensic[5]` | `ENTITY #014 // MEMBER-OWNED PRODUCTION HOUSE` | Monochrome workshop flash with emerald targeting reticle |
| 19 | `540–581` | `9.00–9.70s` | B6.1–2 | `forensic[0]` → Procedural → `forensic[6]` | `TRUST_CONSENSUS // 99.8%` · `SHARES_LOCKED // 100%` | 4 rapid 10–11 frame pitch-black concentric match-cuts: coiled basket → live governance radar → golden interference rings → thread spool |
| 20 | `582–611` | `9.70–10.20s` | B6.2–3 | `cinema[5]` | Screen glow: `entity.incorporate()` / `capital: pooled_shared` → Projected on face (`f=596`): `economic_entity` / `pool_and_build()` / `equity: locked` | Nocturnal cyan-lit profile → hard punch-in with glowing phosphor text projected across cheek & nose |
| 21 | `612–629` | `10.20–10.50s` | B6.3–4 | `cinema[6]` | *(none)* | Explosive molten-amber energy surge + shutter shake + snare fill build |
| 22 | `630–647` | `10.50–10.80s` | B6.4 | `cinema[7]` | **`[Logo] CoopWise`** *(types letter-by-letter)* | Resolute founder studio portrait + optically centered typing wordmark + cover frame (`10.72s`) |
| 23 | `648–671` | `10.80–11.20s` | B7.1 | `founders[5]` + `forensic[8]` | Cover stamp: **`[Logo] COOPWISE — ENTITY CHARTER`** | Hardcover emerald-and-gold book slams onto overhead green cutting mat (`f=648` synced book-slam SFX + desk shake) |
| 24 | `672–686` | `11.20–11.45s` | B7.2 | Procedural CRT | `createEntity("POOLED_VENTURE")` → `ledger.issueEquityShare()` → `launchEntity(entity)` | Curved phosphor green terminal with scanlines & live blinking cursor |
| 25 | `687–701` | `11.45–11.70s` | B7.2 | `founders[6]` → `forensic[3]` | `● PLAY ENTITY_ARCHIVE_01` · `BUILT TO LAST DECADES` | Typewriter keys (synced key-clack SFX) → 7-frame VHS scanline chroma flash |
| 26 | `702–755` | `11.70–12.60s` | B7.3–4 | `forensic[7]` | *(none)* | Sudden serene calm breath: drums cut to low-passed ambient shimmer as translucent jellyfish drifts in ink |
| 27 | `756–773` | `12.60–12.90s` | B8.1 | `founders[7]` | *(none)* | Beat slams back in; strategists making decisive chess move |
| 28 | `774–791` | `12.90–13.20s` | B8.1–2 | `cinema[8]` | *(none)* | Warm candlelit bistro laughter — human warmth & community bond |
| 29 | `792–809` | `13.20–13.50s` | B8.2 | `founders[8]` | Subtitle: **`"Started as a group. Now we own the whole company."`** | Golden-hour entrepreneur smiling at smartphone |
| 30 | `810–863` | `13.50–14.40s` | B8.3–4 | Procedural end-card | **`[Logo] CoopWise`** · **`Pool resources. Build formidable economic entities.`** | Final bass boom + wide Dadd9 supersaw chord; tally-mark horizon pulse + logo reveal + clean fade to ink |

---

## Verbatim Image Generation Prompts (Remixable Asset Library)

All three assets were generated with the `image-generator` tool (Nano Banana) as seamless, borderless 3:2 contact sheets (`1248 × 832` px). Keep the strict 3×3 grid boilerplate intact whenever regenerating or remixing cells so `drawCell(sheet, idx, ...)` in `render.cjs` works drop-in without recoding coordinates.

### 1. `assets/sheet-cinema.jpg` — Cinema, Emotion & Atmosphere

```text
Create a single landscape 3:2 photographic contact sheet as a montage asset for a high-energy cinematic launch film for CoopWise, a Nigerian/African community-owned finance and cooperative trust platform.
EXACTLY NINE equally sized rectangular frames in a strict 3 column x 3 row grid. Each cell is 3:2 horizontal, grid divisions at exactly 1/3 and 2/3 horizontally and vertically. Seamless edge-to-edge, STRICTLY NO margins, borders, lines, gaps, dividers, lettering, text, watermarks, logos, or rounded corners. Each cell is a completely independent, full-bleed cinematic film frame shot on 35mm cinema film with rich color grading.

Top row from left:
(1) Extreme macro close-up of finely engraved intaglio currency banknote line-art showing a dignified Black African woman's piercing eyes looking straight ahead, crisp engraved ink crosshatching in deep emerald-teal and warm cream banknote paper, razor-sharp print detail filling frame.
(2) Ultra-cinematic 35mm close-up of a young Black Nigerian woman's eyes looking up in warm golden late-afternoon sunlight, shallow depth of field, natural film grain, warm amber highlights.
(3) Expansive atmospheric twilight blue sky with soft warm sunlit peach-cream clouds and a crisp pale full moon centered cleanly in the middle of the frame.

Middle row from left:
(4) Dramatic low-angle POV shot looking down at dark leather boots striding forward along a sunlit modern Lagos concrete walkway with crisp architectural lines and warm light, strong sense of forward momentum.
(5) Intimate handheld 35mm candid close-up of a joyful young Black Nigerian woman laughing wholeheartedly in warm soft daylight, slight authentic film motion softness, radiant genuine smile filling frame.
(6) Moody nocturnal cinema close-up of a focused young Black Nigerian man in side-three-quarter profile in darkness, deep cyan-emerald screen light reflecting softly across his cheek and eyes, dramatic chiaroscuro.

Bottom row from left:
(7) Dramatic billowing fiery molten-amber and deep orange atmospheric light waves surging across dark silhouettes of tall trees/structures in high-contrast cinema lighting.
(8) Intense dramatic medium close-up portrait of a resolute young Black Nigerian man looking straight into the camera under moody dark emerald-teal and warm tungsten studio light, fearless calm expression, centered cleanly.
(9) Warm intimate evening bistro/cafe cinematic medium shot of a stylish smiling young Black Nigerian woman laughing warmly across a candlelit table with friends softly blurred in foreground and framed black-and-white photos on dark wood wall behind.

Nine ultra-high-craft, authentic 35mm cinema frames. Zero text, zero borders, zero gaps.
```

### 2. `assets/sheet-founders.jpg` — Builders, Entity Owners & Tactile Craft

```text
Create a single landscape 3:2 photographic contact sheet as a montage asset for a high-energy startup launch film for CoopWise, a Nigerian/African cooperative finance platform.
EXACTLY NINE equally sized rectangular frames in a strict 3 column x 3 row grid. Each cell is 3:2 horizontal, grid divisions at exactly 1/3 and 2/3 horizontally and vertically. Seamless edge-to-edge, STRICTLY NO margins, borders, lines, gaps, dividers, lettering, text, watermarks, logos, or rounded corners. Each cell is a completely independent, full-bleed crisp documentary/cinema photograph.

Top row from left:
(1) Crisp documentary medium portrait of a confident young Black Nigerian woman founder in a sharp deep-emerald tailored blazer speaking naturally to camera inside a warm wood-shelved modern Lagos studio with olive curtain behind, cinematic lighting.
(2) Crisp documentary medium portrait of a charismatic Black Nigerian man in a dark minimalist crewneck sweater gesturing mid-sentence toward camera in a sunlit loft studio with neutral sofas behind.
(3) Crisp documentary medium portrait of a poised Black Nigerian woman in dark knitwear facing camera directly inside a bright contemporary architectural office with warm timber beams and leather chairs behind.

Middle row from left:
(4) Clean wide editorial medium shot of two smiling young Black Nigerian cooperative co-founders (one man in an off-white shirt, one woman in an olive blouse) seated side-by-side at a light wood table against a clean bright geometric white textured wall with generous open wall space above their heads, looking warmly at camera.
(5) Clean editorial medium shot of two smiling Black Nigerian founders (man with glasses in dark jacket, man in light neutral jacket) seated in warm modern armchairs in an architectural office lounge looking toward camera, open headroom above them.
(6) Exact top-down overhead flat-lay photograph of a classic green architectural self-healing cutting mat centered on a warm wooden desk surrounded by neat stacks of paper, blueprints, and folders at the edges, leaving the green gridded mat center open and clean.

Bottom row from left:
(7) Moody warm macro close-up of dark-skinned hands typing decisively on dark vintage round mechanical typewriter keys, shallow depth of field, warm amber rim lighting, cinema grain.
(8) Clean bright documentary medium shot of two focused Black Nigerian strategists seated across a white table with a wooden chessboard between them, the player on the right decisively moving a chess piece forward, clean minimalist studio wall behind.
(9) Warm sunlit outdoor commercial medium portrait of a charismatic bald Black Nigerian businessman in a crisp white collared shirt and dark tie, smiling with confident surprise while looking at a smartphone in his hand, golden hour sun and lush green park bokeh behind.

Nine ultra-high-craft authentic photographs. Zero text, zero logos, zero borders, zero gaps.
```

### 3. `assets/sheet-forensic.jpg` — Monochrome Textures, Heritage & Props

```text
Create a single landscape 3:2 photographic contact sheet as a montage asset for a high-energy startup launch film for CoopWise, a Nigerian/African cooperative trust-infrastructure platform.
EXACTLY NINE equally sized rectangular frames in a strict 3 column x 3 row grid. Each cell is 3:2 horizontal, grid divisions at exactly 1/3 and 2/3 horizontally and vertically. Seamless edge-to-edge, STRICTLY NO margins, borders, lines, gaps, dividers, lettering, text, watermarks, logos, or rounded corners. Each cell is a completely independent, full-bleed high-craft studio/editorial photograph.

Top row from left:
(1) Razor-sharp high-contrast monochrome black-and-white overhead macro photograph of a tightly coiled handwoven African raffia basket centered symmetrically against a pure pitch-black background, dramatic rim lighting showing concentric circular weave.
(2) Razor-sharp high-contrast monochrome black-and-white macro photograph of sculptural folded West African geometric wax-print textile waves with crisp organic contours and dramatic studio shadows.
(3) High-contrast monochrome black-and-white aerial photograph looking straight down at dense architectural Nigerian market stalls, courtyards, and bustling geometric pathways forming an intricate living network.

Middle row from left:
(4) Dramatic high-contrast monochrome black-and-white fine-art overhead photograph of four strong Black hands collaborating together over architectural plans and fabric shears, crisp directional light.
(5) Rich warm museum-grade archival photograph of classical West African bronze/terracotta sculptural relief depicting community elders and builders working together in harmony, dramatic warm lighting.
(6) High-contrast monochrome black-and-white editorial photograph of an open artisan tailor's boutique and workshop with bespoke dresses on mannequins and wooden rails, clean geometric framing.

Bottom row from left:
(7) Pure pitch-black studio background with a single circular high-contrast monochrome macro photograph of a large tightly wound cream thread spool viewed straight down its circular center hole, perfectly centered as a clean sphere/disc on black.
(8) Serene minimalist macro photograph of a single translucent glowing pale-emerald and ivory bioluminescent jellyfish drifting gracefully in pitch-black deep water, positioned slightly right of center, calm luminous contrast.
(9) Crisp top-down studio photograph of a handsome vintage dark-emerald clothbound hardcover ledger book with subtle embossed gold border lines (NO text or words on cover), centered cleanly on a neutral pale surface.

Nine ultra-high-craft authentic photographs. Zero text, zero logos, zero borders, zero gaps.
```

---

## Remixing Guide

- **Swap industries / entity archetypes:** Replace `founders[0..4]` (or generate a new `sheet-entities.jpg` showing e.g. solar microgrids, agro-processing, cold-chain warehouses, clinics, or manufacturing plants) and update the lower-third copy in `act3()` inside [`render.cjs`](render.cjs).
- **Cross-remix with `coopwise-spot`:** [`../2026-12-23-coopwise-spot/atelier.png`](../2026-12-23-coopwise-spot/atelier.png) uses the same 3×3 grid structure (`1536 × 1024`) and can be loaded directly into `sheets` in `render.cjs` via `drawCell()` with zero layout changes.
- **Audio remixes:** `score.cjs` is parameterized by `27 frames/beat` (`133.33 BPM`, key of D minor: `Dm7 → Bbmaj7 → C → Dm9 → Fmaj7 → Csus2 → Bbmaj9 → Cadd9 → Gm7 → A → Dm → [ambient break] → F → C → Dadd9`). Swap `bassBarRoots`, `padChord`, or `arpPattern` to shift mood while keeping every visual cut locked to the beat.
