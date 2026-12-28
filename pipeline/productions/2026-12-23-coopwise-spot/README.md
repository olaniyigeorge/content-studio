# CoopWise • Pool funds. Own together.

A 9.6-second widescreen spot about a group of dressmakers pooling funds to open a shop. The people and shop illustrate a fictional goal.

[Watch the ad](CoopWise.mp4) · [Cover frame](CoopWise-cover.jpg) · [Style reference via FxTwitter](https://fxtwitter.com/bolaabanjo/status/2135309366345519478)

The edit uses the [CoopWise logo](coopwise-logo.svg), Stack Sans Notch and Inter. The animation and original music share a 150 BPM beat. No footage or audio from the reference is included.

## Rebuild

Run these commands from this folder with Node.js, npm and FFmpeg with libx264 on your path. Rendering replaces the local MP4 and the cover command replaces the JPEG.

```sh
npm install
npm run proof
npm run render
npm run cover
```

Edit the copy, scene timing and graphics in [render.cjs](render.cjs). The 60 fps timeline runs from frame 0 to 575. Edit the stereo score in [score.cjs](score.cjs). The photo grid in [atelier.png](atelier.png) is 1536 × 1024 px.

## Image prompt

The built-in imagegen tool generated the photo grid using this prompt.

Create a single landscape 3:2 photographic contact sheet as a montage asset for an ad for a cooperative of Nigerian fashion designers opening a shop in Lagos. EXACTLY NINE equally sized rectangular photographs in a strict 3 column x 3 row grid. Each cell 3:2 horizontal, grid divisions at exactly 1/3 and 2/3 horizontally and vertically. Seamless edge to edge, NO margins, borders, lines, gaps, dividers, lettering, text, logos or rounded corners. Each photo completely independent. Beautiful bold high contrast monochrome photographic duotone: very dark near-black forest shadows, rich deep emerald teal midtones and warm cream highlights throughout, no other colors. Punchy sharp editorial analogue photography, dramatic directional sunlight, darkroom texture, sophisticated art direction, large subjects framed at center.
Top row from left: (1) an extreme close up of a sewing machine needle stitching cloth, (2) a striking close portrait in profile of a stylish smiling young adult Black Nigerian woman with long intricate cornrow braids and a hoop earring against a bright background, (3) perfectly overhead shot of a very large round spool of light thread seen straight down its circular central hole, dark surface.
Middle row: (4) close-up of sculptural folds of West African geometric wax print fabric, (5) inviting straight-on exterior of a small chic open boutique with a dark teal awning, beautiful dresses displayed on mannequins and on a rail, no signs, (6) two joyful adult Black Nigerian dressmakers laughing together, candid chest up portrait at work.
Bottom row: (7) looking directly down into a circular handwoven basket with tightly coiled concentric weave pattern filling frame, (8) close-up strong Black hands cutting fabric with metal tailor's shears, (9) tightly cropped portrait of a handsome smiling adult Black Nigerian man wearing a traditional embroidered cap, turned to the left. Nine high quality real photographs.
