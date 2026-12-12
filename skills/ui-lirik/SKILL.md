---
name: ui-lirik
description: Produce 1:1 (1080x1080, 60 FPS, MP4) UI Edit / App Interface lyric videos using deterministic HTML/CSS/SVG animation rendered via Headless Chrome CDP and FFmpeg. Use whenever the user asks to create a UI edit lyric video, animasi lirik UI aplikasi, music lyric edit with Google Maps / Spotify / iOS Settings / Chat / X / Video Editor / WordPad / Apple Music screens, or mentions "ui-lirik", "ui-edit-lyric", or "gaya V6".
---
# UI Edit Lyric Video

Create smooth 1:1 (1080x1080, 60 FPS, MP4) app-interface lyric videos synced to a user-provided audio track, featuring full-screen 2D cinematic camera motion, non-choppy kinetic typography, and diegetic text watermark credit woven cleanly into each app UI.

## When to Use

- The user uploads an audio track and lyrics to create a UI Edit / App Interface lyric video.
- The user asks for a lyric video across modern/retro app screens (Maps, Spotify, Settings, Chat, X/Twitter, Video Editor, WordPad, Apple Music).
- The user references `ui-lirik`, `ui-edit-lyric`, "animasi lirik UI", or "versi 6".

## Steps

1. **Gather Inputs and Sync Timing**
   - Read the uploaded audio duration and energy/beat profile using Python (`pydub` + `scipy.signal` or `ffprobe`). If the user specifies a clip duration (for example 30s) or fade-out point, honor it exactly.
   - Use the user-provided lyrics verbatim (do not invent or alter words). Split the lyrics into 6 to 8 short phrases (about 3 to 4.5 seconds each) aligned to vocal entrances. If the user did not provide lyrics, ask for the raw lyric lines before building so spelling and punctuation stay exact.
   - Use the diegetic text watermark `iniipall` by default (unless the user explicitly requests a different watermark text or uploads a logo image to pair with it).

2. **Design the 8-Scene App UI Sequence**
   Build a single self-contained HTML/CSS/SVG/JS file at `1080x1080` canvas size driven by a deterministic `window.setTime(t)` function (no `requestAnimationFrame` or CSS transitions, so frame capture is 100% deterministic). Map lyric segments across varied dark and retro app interfaces:

   - **Scene 1 - Google Maps Dark Mode**: Search bar lyric reveal, floating category pills, glowing route line with red pin, and bottom sheet.
   - **Scene 2 - Spotify Player and Synced Lyrics**: Brief album player header scrolling smoothly down into the synced lyrics card with word-by-word glow.
   - **Scene 3 - iOS Settings Dark Mode**: Profile row and Wi-Fi status row carrying the lyric lines, paired with an animated green toggle switch.
   - **Scene 4 - Chat / DM Dark Mode**: Incoming/outgoing dark chat bubbles popping in (`easeOutBack`) with a heart reaction pop.
   - **Scene 5 - X / Twitter Dark Mode**: Search bar and local Trending list highlighting the lyric phrase.
   - **Scene 6 - Video Editor and Spline Graph**: Dark editor layout with `MediaOut1` lyric preview, Inspector values, animated cyan spline curve, live timecode, and moving red playhead.
   - **Scene 7 - Retro WordPad on Modern Desktop**: Classic WordPad/Notepad window floating over a soft modern wallpaper, typing the lyric smoothly on a white page with ruler.
   - **Scene 8 - Deep Crimson Apple Music Lyrics**: Bold glowing synced lyrics over a rich crimson backdrop with progress bar, ending in a smooth 1.5s visual black overlay and audio fade-out.

3. **Apply Smooth 2D Cinematic Camera and Transitions**
   - Keep every app UI clean and full-screen using 2D cinematic camera transforms: `translate3d(tx, ty, 0) scale(sc) rotateZ(rz)`. Avoid extreme 3D `rotateY`/`rotateX` oscillation because rapid perspective tilting distorts UI legibility and makes viewers dizzy.
   - Use `smootherstep` interpolation between keyframe pairs so camera motion starts and settles organically.
   - Zoom directly in (`scale` 1.18 to 1.48) onto the active lyric area while sung, glide smoothly to the next line, and zoom out briefly (`scale` 1.02 to 1.08) to show the full UI before exiting. Keep `rotateZ` subtle (within +/-1.0 to +/-2.5 deg).
   - Overlap adjacent scenes by 0.35s to 0.40s using `smootherstep` cross-dissolve opacity paired with a light transition blur (`0px` at hold, up to `6px` at transition edges) and matching directional movement.

4. **Animate Kinetic Typography Smoothly**
   - Never use choppy instant character popping. For typed/UI-field lyrics, wrap each word in `<span style="display:inline-block;white-space:nowrap">` containing per-character spans so words never split mid-word across lines, then animate each character with `easeOutCubic` over 0.30s to 0.36s (opacity `0 -> 1`, upward rise `12px-16px -> 0`, scale `0.88 -> 1.0`).
   - For music player and editor lyrics (Spotify, Video Editor, Apple Music), animate word-by-word with `easeOutCubic` brightness/glow plus subtle `easeOutBack` vertical pop (`14px -> 0`, scale `0.94 -> 1.0`).

5. **Integrate Diegetic Text Watermark (`iniipall`)**
   - Integrate the text watermark `iniipall` (plus an optional circular PNG logo if the user uploads one) naturally into UI slots: Maps pill, Spotify header (`Lirik - iniipall`), iOS Settings profile name, Chat contact header, X/Twitter trending item, Video Editor project filename (`iniipall_ui_edit.drp`), WordPad window titlebar, and Apple Music footer.
   - Never place floating semi-transparent overlays on top of active lyrics.

6. **Verify Framing with a Preview Grid Before Full Render**
   - Render an 8-frame preview grid (one key lyric frame per scene) via Headless Chrome CDP (`Emulation.setDeviceMetricsOverride` at `1080x1080`, `deviceScaleFactor: 1`) and inspect the image visually.
   - Confirm zero left/right text clipping during zoom-in, clean spacing, intact watermark integration, and crisp readability before launching the full render.

7. **Render 60 FPS MP4 and Verify Output**
   - Render all `int(round(60 * duration))` frames in parallel using 4 Headless Chrome CDP workers piping JPEG frames (`quality: 94`) directly into `ffmpeg` (`-c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p`).
   - Concatenate chunks and mux with the audio track applying a 1.5s audio fade-out (`afade=t=out:st=<duration-1.5>:d=1.5`, `-c:a aac -b:a 192k -movflags +faststart`).
   - Verify the final MP4 with `ffprobe` (`1080x1080`, `60/1` fps, exact duration, `h264` + `aac`) and present it to the user.

## Gotchas

- **Left-edge text clipping on zoom-in**: When zooming into left-aligned UI elements (`scale > 1.25`), negative or zero `tx` pushes the left edge off-screen. Keep `tx` positive enough (or reduce `scale` to `1.15-1.26`) so the first word always has comfortable margin.
- **Mid-word line breaks**: Animating raw character spans without a per-word `white-space: nowrap` wrapper causes words to break awkwardly across lines. Always nest character spans inside word wrappers.
- **Portable asset paths**: If packaging the project for the user to download, convert any absolute sandbox paths to relative paths (`assets/...`) so the HTML works locally.
