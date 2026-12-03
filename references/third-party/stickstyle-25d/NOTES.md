# Caesar 2.5D stickman kit (not vendored)

@caesarscales' 2026-11-24 X article and free Claude Code kit for 2.5D stickman storytelling shorts. Linked, not copied. Do not vendor the article or the kit until the files are in hand and the license is checked.

## Source

- Article: [How To Make Viral 2.5D Stickman Animations With Claude (Free Kit Inside)](https://x.com/caesarscales/status/2125199782557991411) by [@caesarscales](https://x.com/caesarscales)
- Canonical article URL: https://x.com/i/article/2124988895905624064
- Free kit page: https://stickstyle.pages.dev/
- License: **unknown**. The article says the kit is free (no payment, no email; the author asks for a follow). There is no SPDX or LICENSE in what we have. Do not copy kit files into this repo until someone follows the page's gate, downloads the kit, and records the actual license here.
- How to get the kit: on https://stickstyle.pages.dev/, follow @caesarscales, then paste the article/post link. Do not bypass that gate.

## What it is

A code-only production pipeline (Claude Code + ElevenLabs + Whisper + ffmpeg + a canvas character renderer + three.js camera planning + Blender EEVEE world/render) aimed at the "2D character cutouts in a living 3D world" shorts style. The article's study (claimed 33k frames) is a retention formula, not a visual target for our default low-poly series.

Reported motion/retention numbers from the article (treat as their formula, not measured on our work):

- Something moves on ~96.6% of frames; the camera moves on ~83.5%; almost no hard cuts
- The picture changes about every 2.1s; something new starts about every 1s
- Their narration runs around 3.67 words/sec with almost no pauses — **do not adopt this rate**. Our faceless series stays at ~2.3–2.6 wps so beats can breathe
- About 8 sound effects every 10 seconds, all under the voice, landed on the action frame

## How to apply it (this is the part we use)

Apply these rules on every code-animated Clip Farm short, in Remotion or Blender, without switching to their bean-head / ink-outline look:

1. Every clause of the script gets a story action **and** a camera move. If a sentence cannot be acted out, rewrite it.
2. The character does exactly what the narrator says, on that word.
3. Faces or silhouettes change expression often (their range is 0.3–0.8s). Eyes and mouths stay alive.
4. The background is always doing something (crowd, smoke, water, birds, props). Dead holds are a fail.
5. Every noun in the script gets a visible thing in the frame.
6. Review a contact sheet of stills from every shot before the expensive render (we already do this; keep it mandatory).
7. Land dense, under-VO SFX on the exact action or camera-move frame (whoosh, chime, thud) from Mixkit, Pixabay, or our existing beds — not a music bed that fights the voice.
8. Characters should be drawn or built in code (or locked cutouts), not image-generated per shot, so the face cannot drift.

Do **not** take, unless this episode is a dedicated 2.5D stickman style that has been added to the style menu:

- Their bean-head / stickman character design
- Thick ink outlines on a 3D world as our default look (same reason we already ignore the painted-town look in `claude-animated-shorts`)
- Their 3.67 wps VO rate
- A Windows `.bat` as the official runner (adapt it to a shell script on macOS or Linux)
- Mixing their Blender EEVEE path into a Remotion short. One engine per short, same as HyperFrames.

## After the kit is downloaded

Once the kit is on disk and the license is clear, come back and:

- Record the license, date, and path in this file
- Vendor only what the license allows, with a `SOURCE.md` in the usual form
- Optionally add a **2.5D stickman storytelling** style under `styles/` and list it in the Clip Farm style menu. Do not add it to the menu until that style has actually shipped.

**Still the hard rule: every frame is rendered from code. No AI video generation.** Canvas-drawn cutouts, three.js camera plans, and Blender Python worlds are compatible with that rule. Do not sneak in a video model.
