# From a shot brief to a CapCut edit

The director owns the script, reference images, voice recordings and final timeline. A generator supplies takes for individual shots. Keep those source files in the production folder so the next scene can use Google Flow, Higgsfield, Kling or another tool.

## Before opening a generator

For this studio’s Google Flow account, plan a maximum of 8 seconds per generated clip. Record the available duration separately when using another generator.

Record a guide reading and time each scene. Mark the words that need a visible mouth, a reaction, a change of location or an insert. Pick the master aspect ratio and frame rate. Make a clear single-subject reference for each recurring character, a full-length wardrobe view, and an empty view of each recurring location. Keep one approved two-shot for relative height, screen position and light direction.

## One record per shot

| Shot ID and script cue | Intended cut length | Starting image and action | Camera and end pose | References and audio | Generator, model and settings | Take file and usable range |
|---|---|---|---|---|---|---|
| S__-__ · words heard | __ seconds | Who is where? What moves first? | Where does the camera finish? What can the next shot match? | Reference filenames, speaker or offscreen audio cue | Tool, model, ratio, length, resolution, outputs and credits used | S__-___tool_t01.mp4 · in/out · selected or reason to redo |

Store refs in the production’s `assets/refs/`, raw takes in `assets/takes/`, voice recordings in `assets/audio/`, and review or delivery cuts in `exports/`. Create folders as material arrives. Keep the exact prompt with its shot record. Export a clean still from a selected take whenever the next shot needs that pose. Preserve the original character references as well, since small changes can accumulate over several generations.

## Bringing in another generator

Use one representative shot to check the actual model’s inputs, duration choices, output resolution, aspect ratio, audio behavior and download format. Record which controls are available for the selected model inside Higgsfield or Kling. Feed it the same approved character, frame and motion brief. Cut its result beside the preceding shot in CapCut. Evaluate face, wardrobe, eye line, light, pace and sound at the join before assigning it more footage.

## Finishing in CapCut Desktop

1. Create the widescreen project. Lay down the guide voice or recorded performances, then mark scene boundaries. Replace guide audio with final voices before timing captions.
2. Import the selected individual takes. Trim into each action, cut on a turn or a glance, and leave a breath after a question. For continuous dialogue, carry the voice across a reaction shot. Mute duplicate generated speech when the master recording plays.
3. Keep dialogue, atmosphere and any licensed or original score on separate tracks. Match adjacent shots for exposure, skin tone and ambient level.
4. Import a timed UTF-8 SRT through **Captions → Add Captions**. Correct names and line breaks and check the beginning, middle and end against the final speech. Keep the visible captions on the timeline for the captioned MP4. [CapCut subtitle import guide](https://www.capcut.com/help/how-to-import-subtitles)
5. Export the YouTube master as a 16:9 H.264 MP4 with AAC audio. Use 1920×1080 as the delivery target and the chosen timeline frame rate. Keep the editable project, selected sources and timed SRT. Play the exported MP4 in a separate player with its subtitle switch off, then check that captions remain visible and every speaker can be heard.
