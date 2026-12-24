# Daybreak

A local 3D film editor with a stylized Lagos waterfront set. Open [the finished film](renders/lagos.mp4) or see its [source script](Lagos.txt).

![Daybreak editor](Preview.png)

## Start on this Mac

Double-click **Start Daybreak.command** in Finder. Keep the Terminal window running while editing. Alternatively, run the following commands and open [the local editor](http://127.0.0.1:5197/).

```sh
cd /Users/olaniyigeorge/work/content-studio/lagos-film-studio
npm run dev
```

Dependencies are installed. To reinstall them, run `npm ci`. This setup uses Node 24 or newer, Chrome with WebGL 2 and FFmpeg with libx264. Use the local server for MP4 export. A static build only supplies the editor and preview.

## Make a film

1. Choose **Edit script**. Paste one shot per line and select **Apply script**.
2. Select a shot and open **Shot settings** to adjust its view, light, duration, movement, zoom, pan or caption. Use the arrows to reorder shots. The duplicate and trash buttons operate on the selected shot.
3. Press Space to play or pause. Drag across the timeline to scrub. The arrow keys step through individual frames.
4. Use the speaker button to include or mute the instrumental. **Voice-over** adds an audio file from the beginning of the film and lowers the score. The imported track lasts for this tab session. Reimport it after a reload. Long recordings are trimmed to the film.
5. Choose **Export video** and select 1080p or 720p. Keep the dialog open while rendering. Closing it cancels the job. The finished MP4 appears in `renders/` with a unique name.
6. The current script, title and score setting autosave in this browser. Use **Edit script → Save TXT** to keep a separate copy before starting another film.

## Script format

```text
[4s Lagoon dawn] Skim the water. No boats.
[3s Bridge dusk locked] Empty road, no birds.
[5s Skyline blue reverse zoom=110 pan=-8] Pull away from the city.
[4s Rooftop] A man watches the horizon.
[5s Portrait] Move closer.
Caption: The city stirs.
```

Use one to 24 shots of 1–30 seconds each. The tags set the camera and light directly. Untagged lines use keyword matching, so “Aerial view of the city” chooses Skyline. If you want a specific result, use a tag.

| Direction | Options |
| --- | --- |
| View | Lagoon, Skyline, Bridge, Rooftop, Portrait |
| Light | dawn, dusk, blue |
| Motion | forward, reverse, locked |
| Framing | zoom=80 to zoom=160 and pan=-25 to pan=25 |
| Action cues | “no traffic”, “empty road”, “no birds”, “no boats” |
| Text | Caption, Narrator or VO followed by a colon and up to 170 characters on the next line |

Text appears on screen. For spoken narration, import a recording. The script interpreter uses preset cameras, procedural geometry and simple action cues. It does not create arbitrary new environments, actors or dialogue from prose. The skyline and bridge are artistic interpretations of Lagos.

## Development

```sh
npm test
npm run build
node tools/check.mjs
npm run render -- Lagos.txt renders/new-cut.mp4 --hd
```

The browser check needs the editor running on port 5197. It uses a temporary Chrome profile, captures screenshots in `.checks/`, and creates a three-second test export. The CLI starts a separate local server, uses the included score and refuses to overwrite an existing file. Omit `--hd` for 720p.

- `src/script.ts` parses shot directions and finds the active shot.
- `src/world.ts` builds the city, bridge, ferry, cars, birds and rooftop character.
- `src/light.ts` contains custom GLSL shaders for Three.js WebGL 2.
- `src/film.ts` samples GSAP easing, camera paths and planar reflections at any timestamp.
- `src/studio.ts` manages the timeline, editor, audio and local project state.
- `tools/server.mjs` and `tools/render.mjs` render deterministic frames in headless Chrome and encode H.264 at 24 fps with FFmpeg. Voice audio is temporarily converted to mono PCM for mixing.
- The original instrumental was generated with Sound. The source WAV is in `audio/`. The playback version in `public/` was time-adjusted and faded for the 25-second cut. Longer films repeat the score.
