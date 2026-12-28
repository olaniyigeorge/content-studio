# CoopWise • Launch Film (Pool Resources. Build Formidable Economic Entities.)

A 14.4-second 1080p 60 fps startup launch film for CoopWise — showing how groups pool resources, enforce governance, and build formidable, member-owned economic entities together.

[Watch the film](CoopWise-Launch.mp4) · [Cover frame](CoopWise-Launch-cover.jpg) · [Master script & image prompts](SCRIPT_AND_PROMPTS.md) · [Style reference via FxTwitter](https://fxtwitter.com/Motionsbyeddy/status/2136434785484767530)

Built with the [CoopWise logo](coopwise-logo.svg), Stack Sans Notch, Inter, Georgia serif, and Courier New monospace. The edit and original stereo synthwave score share a 133.33 BPM beat grid (27 frames/beat, 8 bars, 864 frames). No footage or audio from the reference is included.

## Visual Arc

- **0.0s – 2.7s (The Primitive & Lift-Off):** Intaglio banknote eyes → halftone newsprint match-cut → sunlit human eyes → collective capital ignition → moon zoom → kinetic morphing `COOPWISE` wordmark.
- **2.7s – 6.0s (Entity Scan & Heritage):** Monochrome macro textures with fluorescent CoopWise telemetry HUD (`ECONOMIC ENTITY SCAN`, `MODEL: POOLED_CAPITAL_VENTURE`, `OWNERSHIP: SHARED_ENTITY_EQUITY`) → 3D barrel-distorted heritage collage → `"Not just saving. Building economic entities."` → scattered-to-snapped editorial serif (`alone?`) → forward stride momentum.
- **6.0s – 9.0s (The Builders & Entities):** Rapid-fire documentary portraits (`Surulere Garment Co.`, `Cold-Chain Co-op`, CoopWise OS pill `"Turn pooled resources into real economic entities,"`, animated `₦50M` shared-equity counter, `CoopWise` architectural wall backdrop, and member-owned production house flash).
- **9.0s – 10.8s (Signal Pulse & Projected Rules):** Pitch-black concentric match-cuts (coiled basket → governance radar → golden interference rings → thread spool) → nocturnal builder with glowing green projected rules (`economic_entity / pool_and_build() / equity: locked`) → fiery amber surge → dramatic hero portrait with centered typing `CoopWise`.
- **10.8s – 14.4s (Entity Charter, Calm Breath & Lockup):** Physical emerald-and-gold `COOPWISE ENTITY CHARTER` slamming onto a green cutting mat → retro phosphor CRT terminal (`createEntity("POOLED_VENTURE")`) → mechanical typewriter & archival VHS flash (`BUILT TO LAST DECADES`) → serene bioluminescent calm breath → decisive chess move → candlelit community warmth → outdoor hero (`"Started as a group. Now we own the whole company."`) → iconic CoopWise end-card (`"Pool resources. Build formidable economic entities."`).

## Rebuild & Remix

Run these commands from this folder with Node.js, npm, and FFmpeg (`libx264`) on your path:

```sh
npm install
npm run proof
npm run render
npm run cover
```

- See [SCRIPT_AND_PROMPTS.md](SCRIPT_AND_PROMPTS.md) for the **verbatim image-generation prompts**, cell-by-cell grid maps, complete shot list, and remixing guide.
- Edit copy, scene timing, and motion graphics in [render.cjs](render.cjs) (frames `0` to `863` at 60 fps).
- Edit the original 133.33 BPM stereo synthwave score and synced SFX in [score.cjs](score.cjs).
- Three 1248 × 832 px 3×3 editorial contact sheets live in [assets/](assets/).
