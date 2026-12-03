# Code-animated marketing shorts

An agent skill for making short vertical marketing videos where every frame is rendered from code. No AI video generation. It came out of a daily series of shorts for [Clip Farm](https://clip-farm.com), a stream clipping tool, and that series is kept here as the worked example. Swap in your own product, logo and call to action and it works for any company.

## Give this to your agent

```text
Clone this repo. Read README.md and SKILL.md in full, then LEARNINGS.md and clipfarm-example/BAD-EXAMPLES.md.
Install it as an agent skill using your tool's convention for skills. The skill name is
code-animated-marketing-shorts (set in SKILL.md), and the installed folder must have SKILL.md at its top level.

Then:
1. Ask me which product the shorts are for. If it is not Clip Farm, follow "Adapting this for another company"
   in SKILL.md before rolling anything.
2. Run the randomizer self-tests in clipfarm-example/randomizer/README.md.
3. Roll the first pick with pick.py and show me the feature, angle, style and hook before you build.

Every frame must come from code. Do not use any text-to-video or image-to-video model.
```

## What is in here

- `SKILL.md`: the workflow, the hook and retention rules, the style menu, and the Clip Farm standing rules.
- `LEARNINGS.md`: dated production notes with verdicts and real view counts.
- `styles/`: full recipes for the looks that shipped:
  - `pause-the-best-clip-challenge.md`: a 5s, 60 fps pause game with one winning frame. The best-performing concept (about 3,000 views on its first Instagram Trial Reel).
  - `papercraft-diorama.md`: a pop-up paper world in three.js. The best-performing style (1,527 views).
  - `painted-3d-town-ink.md`: ink-outline 2D characters in a painted 3D town, based on mromidev's MIT skill.
  - `procedural-blender-pov-colab.md`: a 60s first-person film from one Blender Python script, rendered on Google Colab GPUs.
- `templates/`: starter code.
  - `clipfarm-faceless-short/`: Remotion + React Three Fiber, with the caption, title, stamp and end-card overlays, and the voice and audio-mix scripts.
  - `pause-the-best-clip/`: the PIL + ffmpeg frame renderer, sound loop and per-frame verifier for the pause challenge. You supply your own subject images.
- `clipfarm-example/`: the randomizer and the feedback logs it reads.
  - `randomizer/pick.py` rolls feature, angle and style with no repeats. `check_hook.py` rejects hooks that are flat statements, too close to an old hook, or contain swearing. `log.py` records each short and its verdict.
  - `GOOD-EXAMPLES.md`, `BAD-EXAMPLES.md`, `IDEA-LOG.md`, `STYLE-LOG.md`, `randomizer/WHAT-WORKED.md`: real verdicts from the Clip Farm series. `BAN-*` tags in them are hard exclusions for the randomizer.
- `examples/good/`: notes and the per-frame check for the approved pause-challenge short.
- `prompts/`: the full script for the first faceless fact-check episode.
- `references/third-party/`: pinned copies of other people's open skills and starters, each with its license and a `SOURCE.md`. Some folders are notes only (link, do not copy).

## Quick start

```bash
cd clipfarm-example/randomizer
python3 pick.py --simulate 600 --no-brief   # should end "NO rule breaks"
python3 check_hook.py --self-test           # should end "ALL CHECKS PASSED"
python3 pick.py --dry-run                   # one roll plus the feedback brief, writes nothing
```

The randomizer needs only Python 3 and the standard library. The templates need Node (Remotion), Python with numpy, pillow and ffmpeg, and for word timings `faster-whisper`. See the README in each template.

## Rules that travel to any brand

- Every frame is code. AI image models can make reference stills to aim at; those never appear in the video.
- Open a question or loop in the first 2 seconds, hold the answer until the end, and show a visible before and after right before the call to action.
- Real logos only, on screen whenever the brand is named.
- No swearing on screen or in the voice.
- Verify every frame of the final file, not just a preview.

## Credits

Vendored or linked work, with thanks:

- [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) (MIT): pipeline and QA scripts.
- [remotion-dev/template-three](https://github.com/remotion-dev/template-three) (MIT): Remotion + React Three Fiber starter.
- [iart-ai/tiktok-video-skills](https://github.com/iart-ai/tiktok-video-skills) (MIT): caption animation and short-form pacing.
- [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills) (MIT): three.js animation and performance.
- [hassancs91/claude-faceless-shorts-creator](https://github.com/hassancs91/claude-faceless-shorts-creator) (MIT): hook grammar and the TTS word-timestamp script.
- [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT): the papercraft look. Installed with `npx skills add`, not copied here.
- @caesarscales' 2.5D stickman kit: retention notes only. The kit is not copied; its license is unknown.

Clip Farm, Content Rewards, and other product names and logos belong to their owners. They appear here only as the worked example.

## License

MIT. See `LICENSE`. Files under `references/third-party/` keep their own licenses.
