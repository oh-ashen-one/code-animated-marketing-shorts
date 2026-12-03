# Style: pop-up papercraft diorama (9:16 marketing short)

First used 2026-11-23 for the Clip Farm "find any moment in your VOD" short (VOD search, 30.0s). Status: **WINNER style** (Ashen 2026-11-25). Instagram Trial Reel: **1,527 views** (screenshot 2:05pm ET Nov 25; paper/wooden-table cartoon, parchment title card, "you know" ribbon). Favor `papercraft` in the randomizer.
Frames: [`papercraft-diorama/frames-2026-11-23.jpg`](papercraft-diorama/frames-2026-11-23.jpg). The reusable project lived in the build folder as `src/` (README inside); it is not part of this repo.

## The look
A hand-made pop-up book world seen through a macro lens. Printed cardstock pieces with a thin dark cut edge stand up on hinges from a printed ground. Matte paper, one warm low key light, and soft shadows tinted by the world's colours (amber on a wheat field). A tilt-shift focus band and big blurred foreground cards sell the miniature scale. Pieces pop up with an 8-15% overshoot and a small quiver. Nothing scales or fades in. The whole thing is code-built in three.js, with no image generation.

## Tooling
- Install the skill (MIT, by xikhar): `npx skills add xikhar/papercraft` (v0.6.0 at the time). Point your build agent at the installed skill folder and tell it to read `SKILL.md` first.
- Build agent: a Google Gemini coding agent on high effort (this build used Gemini 4 Hydrogen High; Gemini 4 Neon High is the standing default for code-animated shorts). Run it headless with the goal file as the prompt and kill the session when done.
- Read in the skill: SKILL.md, then references/formats.md (9:16 reel), motion.md section 11 (video), look.md, worlds.md, palettes.md, three-js.md, and paper-ui.md for the overlay. Templates: assets/templates/popup-3d. Checks: scripts/measure.py (`--profile storybook`).
- Render path that worked: a three.js scene on a fixed clock, driven by `vo-words.json`. A headless Chrome capture (`work/capture.mjs`, Node Playwright, `--use-gl=angle --use-angle=metal` on Apple Silicon) wrote 900 PNGs, which x264 encoded at `-crf 20 -maxrate 10M -bufsize 14M` (about 35 MB for 30s). The audio is mixed separately (untouched VO, ducked ~136 bpm bed, soft paper SFX) and muxed in. A 30s render took about 4-5 minutes on an Apple Silicon desktop.
- Pipeline rules still apply: ElevenLabs v3 (stock voice "Liam") in one take (record name lists as their own take and check pauses with silencedetect), whisper word timings drive every pop and caption, real logos only, no AI image generators.

## Recipe that worked
- World: build the brand's world in paper. For Clip Farm that's a paper farm: a wheat field, a red barn with the real Clip Farm logo printed on a sign card, crossed-card trees, fences, hay bales, pecking chickens and drifting straw. The hero is a small 3D paper streamer at a desk.
- Map every spoken beat to a paper mechanism: chat bubble cards springing up, a filmstrip "6 HR VOD" unrolling across the field, a scrub bar folding flat on "stop scrubbing", a search bar card with typed text, ranked #1/#2/#3 cards popping out of a haystack, a 9:16 card rising with a READY TO POST stamp, and a needle pulled out of the haystack.
- Overlay: a printed paper-banner title (2 lines, about 110 px cap height, about 85% of the frame width, top 140-425 px). Word-by-word captions (about 118 px, heavy condensed font, thick dark outline, on a paper label) at 1275-1470 px.

## DO
- Push the camera in. Each beat's hero should fill 55-70% of the frame width in the 450-1250 px band (camera dist about 10.5-17 instead of the skill's 16-27).
- Lower `camera.near` to about 1.5 for macro close-ups. The harness default of 5 slices foreground cards.
- Decouple the camera target from the tilt-shift focus point. Put the target where the composition needs it, between the title and the captions, and lock the focus on the hero prop.
- Size in-world text for a phone: at least 60-70 px cap height on screen. At dist 14, one world unit is about 167 px, so card fonts need to be at least 0.55-0.65 units, or at least 115 px on a 1024-wide canvas texture.
- Keep frame 0 busy: the hero is already on screen, the first card is already rising, and a fast push-in starts.
- Cut or move the camera every 1-2s and snap pops onto word timestamps. That's faster than the skill's calm default.
- Keep world props upright at frame 0. Drive beat pop-ups from a separate list so future gags stay folded until their word.
- Reserve `markOut()` clearings for every close-up stage so filler props (hay bales, bushes) never block the cards or the logo.
- Use the alpha-clean full `clipfarm-logo.png` for the sign card, not the square mark, which prints dark corners.
- Cap the x264 bitrate. Paper-fibre texture blows CRF 18 up to about 75 MB for 30s.

## DON'T
- Don't ship the first render's framing. v1 had a 35 px title, 25 px captions and tiny subjects in a big empty field. It looked lovely on a monitor and was unreadable on a phone.
- Don't use the skill's slow pans (over 2s) or its calm pacing for a marketing short.
- Don't space angled multi-card strips (filmstrips) closer than the card width along their yaw. Neighbours clip each other's text.
- Don't let character side cards (headSide) poke through at steep 9:16 macro angles. Check the `cardClips` telemetry.
- Don't forget to copy `map.repeat` and `offset` onto dynamic CanvasTextures. Otherwise typed UI text misaligns.
- Don't use the skill's optional image generation. Everything is code plus real logos.
