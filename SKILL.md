---
name: code-animated-marketing-shorts
description: |
  Make short vertical marketing videos for a product (Clip Farm is the worked
  example) where every frame is rendered from code: three.js, Remotion, Blender
  Python or PIL, never AI video generation. Covers style rolls, hook and
  retention rules, the pause-the-best-clip challenge, faceless explainers,
  voice and captions, QA, and a randomizer that stops repeats. Use when asked
  for "a code-animated short", "a marketing reel for <product>", "a Clip Farm
  short", or "a pause challenge".
---

# Code-animated marketing shorts

A workflow for making 9:16 marketing shorts where the video is code, not generated footage. It was built on a daily Clip Farm series (Nov 2026) and keeps that series as the worked example. Read `LEARNINGS.md` and `clipfarm-example/BAD-EXAMPLES.md` before you write a script.

## The hard rule

Every frame comes from code: a three.js or React Three Fiber scene, Remotion overlays, a Blender Python script, or a PIL frame renderer, then ffmpeg. No text-to-video or image-to-video model of any kind. AI image models may make style reference stills to aim at; those stills never appear in the video. Real logos only, composited from the brand's own files.

## How a short gets made

1. **Roll the pick.** `python3 clipfarm-example/randomizer/pick.py --date YYYY-MM-DD --slot a` picks a product feature, a hook angle and an art style at random, with no repeats inside the last 6 shorts and no reused feature+angle pair. It prints a feedback brief built from the good and bad examples. Build exactly what it rolls.
2. **Write the hook first.** It must open a question or loop in the first 2 seconds (see the Hook & Retention Architecture below). Run `python3 clipfarm-example/randomizer/check_hook.py "your spoken hook"` and rewrite until it passes.
3. **Script and voice.** About 30s. A fast, natural voice (~240 wpm, ElevenLabs v3 "Liam" in one take worked best), word timings from Whisper, 1–3 word captions on every word. Every spoken line has something on screen that shows it.
4. **Build in code** with the style recipe in `styles/` and a starter from `templates/`. Build agent: Google Gemini Neon on high effort.
5. **Render** on a cloud GPU (Google Colab) or locally for light 2D work. 1080x1920, H.264, AAC, loudness around -14 LUFS.
6. **QA every frame** before calling it done: contact sheets, safe areas, the logo on screen every time the brand is said, the CTA on the end card. The `short_qa.py` and contact-sheet scripts under `references/third-party/claude-animated-shorts/templates/scripts/` work on any of these.
7. **Log it.** `python3 clipfarm-example/randomizer/log.py ...`, then add an entry to `IDEA-LOG.md` and `STYLE-LOG.md`. When the verdict comes in, record it with `log.py --set-verdict` and add a GOOD or BAD entry (with a `BAN-*` tag if a style or angle is rejected).

## Adapting this for another company

- Copy `clipfarm-example/` to `<yourbrand>-example/` (or edit it in place).
- In `randomizer/MASTER.json`, replace the `features` list with your product's real features, each with a one-line `proof` taken from your own site or docs. Set `mcp_ok` to false unless the feature can be run through an AI-assistant integration; the "Claude framing" overlay only applies when it is true.
- Empty `randomizer/HISTORY.jsonl` and the four logs (keep their headers and the MACHINE TAGS format).
- Swap the brand lines in the rules below: the logo file, the CTA keyword ("comment CLIP for a code for free hours in DMs" is Clip Farm's ManyChat keyword), and any partner name-drops. The Content Rewards rule is a Clip Farm partnership, not a general rule.
- Update the `STANDING RULES` lines printed by `randomizer/pick.py` so the brief says your brand, logo and CTA.
- Keep the hook architecture, the no-swearing rule, real logos, the code-only rule and the verify-every-frame habit. Those are not Clip Farm specific.

## Style menu for code-animated Clip Farm shorts (pick one at random, never the last one used)

Check `clipfarm-example/STYLE-LOG.md` and `clipfarm-example/IDEA-LOG.md` first. For daily marketing shorts, roll the style with `clipfarm-example/randomizer/pick.py` (do not pick by hand). The menu below is the human-readable list; the full list of style ids is in `randomizer/MASTER.json`. Add new styles here when they ship or when someone shares a skill with a distinct look.

Banned for new daily shorts (hard `BAN-STYLE` tags in `clipfarm-example/BAD-EXAMPLES.md`): `risograph-zine` (2026-11-26-b) and `low-poly-3d` (2026-11-28). The entries below stay as history and craft notes.
- **Pop-up papercraft diorama**: [`styles/papercraft-diorama.md`](styles/papercraft-diorama.md) (xikhar/papercraft skill, three.js, Gemini on high). **WINNER style** on the 2026-11-25 Instagram Trial Reels check: "Find Any Moment in Your VOD" had **1,527 views**. Favor `papercraft` in the randomizer.
- **"Pause the best clip" challenge**: [`styles/pause-the-best-clip-challenge.md`](styles/pause-the-best-clip-challenge.md) (5s 60fps neon arcade loop). **WINNER concept** on the same check: "Only 1% Can Clip the Best Moment Speed 1" had about 3,000 views (Ashen). Make Speed 2, 3, … with a fresh feature each time. Favor angle `pause-challenge`.
- **Painted 3D town with ink-outline 2D characters**: [`styles/painted-3d-town-ink.md`](styles/painted-3d-town-ink.md) (mromidev/claude-animated-shorts, MIT, pinned in [`references/third-party/claude-animated-shorts/`](references/third-party/claude-animated-shorts/)). Randomizer id: `painted-3d-town-ink`. Optional QA layer: that skill's stills / contact-sheet / frame-QA scripts.
- **Low-poly faceless explainer** (style id `low-poly-3d`, now banned for daily shorts): see "Faceless Clipfarm fact-check shorts" below (Remotion + three, Roblox/Rec Room look). "Why Your AI Clips Look Like Ass" (sunset drive-in, cactus) was next-best on the 2026-11-25 Trial Reel list (no visible count in the screenshot).
- **Risograph punk-zine collage** (style id `risograph-zine`, banned 2026-11-26 after the second attempt): the 2026-11-23 streamer-habits short (Remotion 2D, halftone photo cutouts, fluorescent riso inks). Craft approved the first time; IG performance weak (~200 views as "Streamers Drop Gold"). The second riso short on 2026-11-26 was rejected and the style was banned.

## Procedural Blender POV films on Colab GPUs (verified 2026-11-23)

A 100% code-driven 3D POV lane (`1920×1080`, `24 fps`, `60s` / `1440` frames, Cycles `AgX - Medium High Contrast`, `48` samples, OIDN, motion blur `0.42`) built from a single procedural Blender `5.2.0 LTS` Python script (`build.py`) + NumPy motion/audio single source of truth + ElevenLabs v3 narration, rendered remotely on Google Colab NVIDIA GPUs (`G4` preferred, `L4` fallback; never `A100`/`H100`/`T4`).
- Full recipe, Blender 5.2 gotchas, and Colab CLI recovery playbook: [`styles/procedural-blender-pov-colab.md`](styles/procedural-blender-pov-colab.md).
- **Mandatory self-debug before Colab spend:** render all key beats + every transition frame locally at `960×540` (`16–24` samples, through the GPU slot guard), inspect every still yourself until all pass, then render & inspect 4 full-res (`1080p`, `48` samples) confirmation stills during the Colab benchmark before starting the full render.
- **Blender gotchas:** `parent.hide_render = True` does not hide child meshes (always hide recursively via `children_recursive`); keep camera-parented flash/fade planes at `z = -0.07` and fade fog/lights past the flash peak to prevent DOF volume bokeh artifacts.
- **Colab gotchas:** isolate state with `--config <project>/colab/state.json` behind a prefix/GPU guard wrapper; set `COLAB_CLI_REQUEST_TIMEOUT=300` & `COLAB_CLI_ASSIGN_RETRIES=1` for slow `/tun/m/assign` calls; always snapshot endpoints before `colab new` and check `colab usage`/`sessions` after failures to catch and attach VMs allocated despite a `502 Bad Gateway`; poll chunks & `heartbeat.json` over HTTP (`colab ls` + `colab download`) *before* keepalive `exec` so slow websockets never block downloads; run `poll.py --once --sessions auto` on a 5-minute cron rather than a multi-hour shell daemon that harnesses auto-cancel.

## "Pause the best clip" challenge shorts (approved 2026-11-22)

A varying-style option for Clip Farm (or any brand) shorts. It's a 5s, 60 fps, seamlessly looping pause game: a meter with a tiny green zone, a fast pin, miss cards flashing every 1-2 frames, and **exactly one 1/60s win frame** that carries the CTA ("congrats, you won! comment below for a code to have free two hours on Clip Farm"). It starts on frame 0 with no intro. It uses a real face of the subject, the brand logo badge stays on screen the whole time, and the audio is a 3-bar synth loop at 144 bpm. Neon arcade game-show pop art.
- Full recipe, why it works, and the v1 -> v2 lessons: [`styles/pause-the-best-clip-challenge.md`](styles/pause-the-best-clip-challenge.md)
- Approved output: [`examples/good/2026-11-22-clipfarm-speed-pause-v2/`](examples/good/2026-11-22-clipfarm-speed-pause-v2/) · Template: [`templates/pause-the-best-clip/`](templates/pause-the-best-clip/)
- Hard rules: no intro (v1's 1.5s intro was too slow), win nearly impossible (v1 at 30fps with a 26px zone was too easy), near misses "0.03s too early/late" on either side of the win, verify every decoded frame, no swearing, no hashtags.

## Faceless Clipfarm fact-check shorts (locked 2026-11-20)

A series of faceless 9:16 shorts for Instagram, TikTok and Shorts that send viewers to Clipfarm without hard-selling it.

> **Later changes win.** This section is the 2026-11-20 lock. Since then: the slow 60s, 4–6s-beat pacing and the calm edge-tts voice were rejected (2026-11-21 Secret Word, see `clipfarm-example/BAD-EXAMPLES.md`), so daily shorts now run ~30s with a fast natural voice (~240 wpm) and a visual change every 1–2s; the `low-poly-3d` style was banned on 2026-11-28; and the Hook & Retention Architecture below is mandatory. Keep the code-only rule, the three-tier text layer, the safe areas and the pipeline mechanics.

**Code only: no video generation. AI image refs are only targets to build toward.** Full script: `prompts/clipfarm-fact-check-gta6-62s.md`. Style reference: a screenshot of a third-party low-poly faceless explainer reel (`lowpoly-faceless-explainer-ref.jpg`, not included in this public repo because it is someone else's video frame; use any similar reel as your look target).

### Angle: the fact checker, not the guru
- Viewers are used to being sold the dream. We're the ones who check whether the guru is telling the truth.
- Open on a real-sounding guru claim with a "FACT CHECK" stamp. Rate each part TRUE, MISLEADING or FALSE. End on an honest verdict ("Autopilot? No. Automated? Yes. Still takes work.").
- Series titles follow the pattern "Fact check: <claim>".

### Must cover in every video, never a hard sell
- **Content Rewards (contentrewards.com)** is where you get paid (per-view clipping campaigns).
- **Postiz** handles automated scheduling and posting.
- **Clipfarm** does the actual clipping (finds the moments, cuts vertical, captions).
- Close with a quiet end card like "the setup we use: Clipfarm". No "link in bio NOW", no pressure.
- Any number on screen (CPM, payouts, views) must be real and sourced, or the fact-check angle backfires.

### Length and pacing
- 60–63s total (above 60s, max 63s).
- Short beats of about 4–6s each, so roughly 11–12 beats. One idea per beat.

### Visual style: low-poly faceless explainer (made by code, not video gen)

> **HARD RULE (Ashen, 2026-11-20): code only. No AI video generation of any kind for this series (no H3, Grok Imagine, Seedance, Higgsfield, Veo, Kling, etc.).** The most AI does here is image references: Gemini stills that show the look we're building toward. The video itself is a code animation, so every frame is rendered from code (the Three.js scene, camera, animation, and Remotion or ffmpeg text overlays). Reference stills never appear in the final video and never get animated. A critic should fail any output that contains generated video.

This style does well on IG even though it looks low quality. It's rendered mostly in code (a game-engine or Three.js scene plus code captions), not with AI video generation.
- **World:** a simple low-poly 3D scene in bright daylight, with flat colorful textures (patterned fabric banners, a market stall, wooden poles, sandy ground), hard sun shadows, a clear blue sky and no post effects. It looks like a Roblox, Rec Room or indie Unity game.
> **STYLE, NOT SCENE (Ashen, 2026-11-20):** the reference image sets the *art style only*: low-poly blocky geometry, flat bright textures, hard daylight shadows, no polish, and the three text layers. **Never recreate its guy, its market stall, its banners or its props.** Episode 1 copied the reference scene too literally and Ashen flagged it. Critics fail any episode whose host, setting or props are recognizably the reference's.
- **Host (randomize every episode):** invent a fresh host each time, and it does not need to be human. Examples: a chunky robot, a floating eyeball, a hippogriff, a sentient vending machine, a goose in a suit, a cube with legs, a lighthouse keeper. A recurring mascot is allowed when an episode calls for it, but it's never the default. Keep the low-poly game look (simple shapes, big readable features, game-style idle, gesture and tap loops).
- **Setting (randomize every episode):** pick a new world each time that has nothing to do with the reference: a moon base, a sushi conveyor, a junkyard, an underwater office, a cloud island, a bowling alley, a desert gas station. Still bright, flat-textured and hard-shadowed.
- **How the info is shown (randomize every episode):** choose props and visual metaphors that fit the host and setting, like a slot machine for guru claims, a scale weighing views versus payouts, a conveyor belt of clips or a mailbox for scheduled posts, instead of defaulting to "holds a phone or laptop."
- **Pick before the plan:** in S0, write down `host / setting / info-metaphor` and confirm they differ from the reference and from every past episode listed in LEARNINGS.md.
- **Camera:** a fixed or slow-drifting 3rd-person game camera, slightly low and close, cutting to a new angle or location every beat.
- **Text layer (three tiers, all code):**
  1. **Top title**, which stays the whole video: big bold white sans (Montserrat/Poppins ExtraBold), thick black outline, two lines, with one keyword in yellow (#FFE14D).
  2. **Center topic card**, which changes per section: a black rectangle with white bold sans text and a TikTok-style offset glitch border (cyan #25F4EE on one side, red/pink #FE2C55 on the other).
  3. **Bottom karaoke caption**: one or two words at a time, bold yellow with a black outline, synced to the voiceover.
- **Audio:** a calm TTS or voiceover explainer, light lo-fi bed and small pop SFX on the text changes.

### Pipeline
0. **Run the Borrowed references preflight below (mandatory).**
1. Lock the script beats (see the prompt file) — target **~135–155 spoken words** (~2.3–2.6 wps) so beats breathe naturally at 4.5–6.0s and total runtime lands in **60–63s** with a quiet silent-VO Beat 12 end card (2.4–3.0s). Keep workload stats qualitative (`hours-long streams`, `clip after clip`) unless publicly cited.
2. **Gemini image gen makes style refs first:** 3–5 stills of *this episode's own* host and world in this style (never the reference scene), matched to the beats. Use the image prompt below; never display or animate these stills in the final video.
3. **Generate VO & verified `words.json`:** calm neural TTS (`en-US-AndrewMultilingualNeural`, per-line hash cached & RMS-normalized) + local `faster-whisper` acoustic alignment + comma-aware 1–2 word caption paging (`templates/clipfarm-faceless-short/scripts/build_vo.py`). Synthesize clean lo-fi bed + word-synced SFX and 2-pass `loudnorm` to `-14 LUFS` (`build_audio_mix.py`).
4. **Build in code:** Remotion `<ThreeCanvas>` (`SRGBColorSpace` + `NoToneMapping`, never `linear`), active-set-at-origin crisp midday shadows (`2048x2048`), synchronous `InstancedMesh` & `CanvasTexture` redraws (zero `useFrame()`, zero `useEffect` lag), distinct 3/4 cameras per beat (`z=5.6–7.9`, `fov=47–50°`). Render 12-beat stills QA contact sheet first (`render_stills.mjs`).
5. **Overlay in code** (reusable starters in `templates/clipfarm-faceless-short/src/overlays/`): align all 5 layers on unified `centerX=500px` (clear of TikTok right rail `x>=910px` & bottom `390px`). Use `whiteSpace: "nowrap"` on the 2-line Top Title (`y=180..305`), dedicated Stamp Lane (`y=356`), uniform-height 13px cyan/red Glitch Topic Card (`y=1175`), and `gap: 36px` dynamic-sized `#FFE14D`/`#FFFFFF` Karaoke Captions (`y=1412`). Hide title/card/captions on the quiet Beat 12 end card.
6. Render `1080x1920` 30fps H.264 (`--gl=angle --concurrency=4 --muted`), mux `-14 LUFS` `mix.wav` (`-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart`), run `short_qa.py` across all frames, and pass independent blind-critic gates (`>=8/10`) before delivering.

### Gemini image prompt (style ref)
```
Vertical 9:16 screenshot from a simple low-poly 3D indie game in the style of Roblox / Rec Room. [HOST: this episode's randomized host, e.g. a chunky orange robot with one round camera eye] in [SETTING: this episode's randomized world, e.g. a sunny junkyard with stacked tires and a crane], using [INFO PROP: this episode's visual metaphor, e.g. a giant slot machine]. Blocky simple shapes, big readable features, colorful flat textures, bright midday sun, hard shadows, clear sky, flat simple materials, no post-processing, slightly low-fi game render. Third-person game camera, slightly low angle. No text, no UI, no watermark.
```
(Text overlays are added in code afterward, never generated into the image.)

### Borrowed references (REQUIRED for every video in this series, every time)

> **MANDATORY PREFLIGHT (Ashen, 2026-11-20):** before writing any scene, caption or render code for a Clipfarm faceless short, the builder must read and apply these references. This is not optional and has no "if time allows". In PLAN.md (or the first report), list each reference below with one line on what you took from it. A critic fails the plan if any reference is missing or wasn't actually used. If a referenced file conflicts with this series (look, captions, video gen), this SKILL.md wins.
>
> Preflight checklist:
> 1. Read `references/third-party/claude-animated-shorts/SKILL.md` and use its pipeline (script → voice + words.json → shot plan → stills QA → render) plus its QA and contact-sheet scripts (optional QA layer). For the faceless low-poly series, adapt structure, not the painted-town look — that look is its own random style (`painted-3d-town-ink`).
> 2. Run `npx remotion skills add` (or `npx skills add remotion-dev/skills`), then read the 3D and caption skills listed in `remotion-official/NOTES.md`.
> 3. Start the scene from `template-three/src/Scene.tsx` and `Phone.tsx`, inside `<ThreeCanvas>`, driven by `useCurrentFrame()` only.
> 4. Build captions from `tiktok-video-skills/skills/caption-animation/` (word timestamps, 9:16 safe area), styled to our yellow karaoke spec, and pace with `short-form-video/`.
> 5. Apply `webgl-animation-skills/skills/threejs-animation/` for animation, performance and disposal.
> 6. Generate VO with word-exact timestamps (`claude-faceless-shorts-creator/tools/gen_voice.py`, faster-whisper or whisper.cpp).
> 7. Pull host and prop pieces from the CC0 packs in `cc0-assets/NOTES.md` when they fit the low-poly style.
> 8. Re-check `do-not-use/NOTES.md`: nothing generative ends up in the picture.
> 9. Read `references/third-party/stickstyle-25d/NOTES.md` and apply its motion/retention rules (almost no rest frames, every clause has an action + camera move, the character acts on the spoken word, every noun gets a visual, the background stays alive, contact-sheet QA, dense under-VO SFX). Do not adopt their bean-head / ink-outline look or 3.67 wps VO rate unless this episode is a dedicated 2.5D stickman style.
>
> When a better repo or skill is found later, add it here and to `references/third-party/`. This list only grows.


Code-only starting points so Gemini does not invent a Remotion / Three.js pipeline from scratch. Vendored copies live under `references/third-party/<repo>/` with a `SOURCE.md` (URL, commit, stars, license). Official Remotion skills and non-permissive templates are linked, not copied. **Still the hard rule: every frame is rendered from code. No AI video generation.**

- `references/third-party/claude-animated-shorts/` — MIT skill from mromidev (pinned commit in `SOURCE.md` / `README.md` there): vertical shorts rendered with three.js inside Remotion, no AI video gen. Use `SKILL.md` for the pipeline (script → voice / `words.json` → shot plan → stills QA → render) and `templates/scripts/` for stills, contact-sheet, and QA helpers (an **optional QA layer** on any code-rendered short). The ink-outline / painted-3D-town look is now a first-class random style (`painted-3d-town-ink`, recipe in `styles/painted-3d-town-ink.md`) — use it when the randomizer rolls it. Clip Farm standing rules still override their "no captions" rule (karaoke captions, CTA, real logos).
- `references/third-party/template-three/` — official Remotion + R3F MIT starter. Use `src/Scene.tsx` and especially `src/Phone.tsx` (a 3D phone, which our avatar holds) plus `src/helpers/`. Wrap the scene in `<ThreeCanvas>` and drive motion with `useCurrentFrame()` only, never `useFrame()`.
- `references/third-party/tiktok-video-skills/` — MIT karaoke captions and short-form craft. Use `skills/caption-animation/` (`createTikTokStyleCaptions()`, word timestamps, 9:16 safe area) and `skills/short-form-video/` for hook / pacing. Style our captions as 1–2 bold yellow words with a black outline.
- `references/third-party/webgl-animation-skills/skills/threejs-animation/` — Three.js / R3F animation, performance, and resource disposal (`references/r3f-and-perf.md`, `resource-disposal.md`).
- `references/third-party/claude-faceless-shorts-creator/` — borrow only the code-only track: `skills/make-short/SKILL.md` (hook grammar, caption safe areas) and `tools/gen_voice.py` (TTS with word-exact timestamps). Do **not** use `/make-ai-short`, `tools/gen_clip.py`, or any generative-video path.
- `references/third-party/remotion-official/NOTES.md` — do not vendor. Install live skills with `npx remotion skills add` (or `npx skills add remotion-dev/skills`). Load `skills/remotion-markup/3d.md` and `skills/remotion-captions/{display,transcribe}-captions.md`. The official TikTok caption template is linked there (Remotion license; do not copy).
- `references/third-party/stickstyle-25d/NOTES.md` — do not vendor. @caesarscales' 2026-11-24 X article and free Claude Code kit for 2.5D stickman storytelling shorts (https://x.com/caesarscales/status/2125199782557991411, kit: https://stickstyle.pages.dev/). Apply the motion/retention rulebook to our existing code-only pipelines. Do not copy the bean-head / ink-outline look or their 3.67 wps VO rate unless this episode is a dedicated 2.5D stickman style. The kit is gated (follow + paste the post link); check the license before copying any kit files.
- `references/third-party/libraries/NOTES.md` — depend via npm/pip: `@remotion/three`, `@react-three/fiber`, `@react-three/drei` (`useGLTF`, `useAnimations`, `ContactShadows`), and `faster-whisper` or `@remotion/install-whisper-cpp` for word timestamps.
- `references/third-party/cc0-assets/NOTES.md` — Kenney Animated Characters and Quaternius Universal Base Characters (CC0) as optional low-poly avatar / prop sources. Do not commit Mixamo raw animation files.
- `references/third-party/do-not-use/NOTES.md` — MoneyPrinterTurbo, ShortGPT, and similar faceless pipelines are stock footage or video-gen. Do not use them for the picture in this series.

## Hook & Retention Architecture (Mandatory) — Clip Farm animated shorts (locked 2026-11-26)

Every Clip Farm animated short follows this architecture. It is not optional. Ashen locked it on 2026-11-26 after two hook/retention videos: Robert McKeaveney ("every great hook asks a question"; "if viewers aren't asking a question, then they won't watch to get an answer") and @itsliamjonsson ("don't give people a reason to stop scrolling, give people a reason to stay"). Pretty visuals or walking into frame only buy about 3 seconds, not retention.

**Structure: a question → build-up → the answer at the very end.**

1. **Open a question or open loop in the first 2 seconds** (spoken, or purely visual in frame 1, or both). Never start with a flat statement-only hook like "Streamers drop gold". Frame 1 must show the problem state or tension (a 6-hour VOD with nothing clipped, a missed moment, a challenge on screen). The opening line must create a question or a contrarian information gap ("this is terrible advice", "this is why 99% of clippers miss", "only 1% can clip the best moment"). The question can be unspoken if the picture itself asks it — that is why "Only 1% can clip the best moment" won: the frame asks "can I catch it?"
2. **Withhold the answer until the final seconds.** Do not reveal the Clip Farm feature or fix at second 5. Build the problem and tension through the middle, then drop the payoff right before the "comment CLIP" CTA.
3. **Ask about the viewer's own result** ("your VOD", "your clips"), not an abstract topic about "clippers" or "streamers" in general. "Find any moment in your VOD" beats "Why clippers don't get paid" and "Streamers drop gold".
4. **Show a visible before/after payoff on the exact word or beat of the answer** (missed clip vs the Clip Farm clip), not just a spoken claim. Cut to the before/after on the word "answer", the way the reference videos do.
5. **Reset the picture / open a mini-loop every 8–10 seconds** (swap the example, change the angle, or cut hard right before the reveal).
6. **Simple visual metaphors beat clutter.** A 99-red vs 1-blue grid, a retention drop-off graph, or a clean flowchart lands faster than dense animation.
7. **Centered 1–3 word dynamic captions.** Already the standing typography rule; keep it.

The randomizer enforces the hook half of this: `clipfarm-example/randomizer/check_hook.py` rejects flat statement-only hooks, and every `pick.py` brief includes the 3-beat reminder: *Hook in 2s with a question/open loop → withhold the answer until the final seconds → visible before/after payoff right before the CTA*.

## Clip Farm marketing (standing rules + performance, locked 2026-11-25)

These are the Clip Farm rules, kept as the worked example. For another company, keep the structure and swap the brand-specific lines (see "Adapting this for another company" above). Record anything new about your marketing (animated shorts, talking-head posts, Trial Reel performance, CTAs) here and in `LEARNINGS.md`.

### Distribution
- Animated Clip Farm shorts are posted only to Instagram Trial Reels for now, because Trial Reels allow the ManyChat CTA (comment CLIP).

### Standing production rules
- CTA, spoken and on the end card: "comment CLIP for a code for free hours in DMs".
- No swearing. Never say or caption "ass" (or any swear); say/caption "AHH" instead.
- Whenever "Clip Farm" is said, the real Clip Farm logo is on screen.
- Code-rendered marketing shorts are built with Google Gemini Neon (not Codex). Renders go on Google Colab, not your own workstation GPU.
- Clip Farm only (a partnership rule, not universal): any line about getting paid for clips or submitting them to campaigns must name-drop contentrewards.com and show the real Content Rewards logo when it is said. "Get paid" is fine only with the site named.
- Feature, angle and art style are rolled by `clipfarm-example/randomizer` (no repeat of any of the three within 3 days / the last 6 shorts; a feature+angle pair is never reused). Always apply the good and bad feedback in `clipfarm-example/`. Never pick by hand.
- Hook architecture is mandatory (see **Hook & Retention Architecture (Mandatory)** above): open a question or open loop in the first 2 seconds, withhold the Clip Farm answer until the final seconds, and show a visible before/after payoff right before the CTA. `check_hook.py` rejects flat statement-only hooks.

### What actually brings in users
- For Clip Farm marketing overall, the posts bringing in the most users are Ashen pointing at the screen and talking (talking head). Always keep that in mind.
- Animated shorts are still worth locking in because they can drive users. Push 1–2 of these a day as Instagram Trial Reels.
- Evidence already on file: 2026-11-18 talking-head "If you plan on streaming GTA 6, watch this video" — biggest single-day jump in Clip Farm users (32 saves, 13 comments, 19 sends).

### Instagram Trial Reel performance (Ashen 2026-11-25)
Counts are Ashen's report, plus exact numbers visible in his Trial Reels screenshot at 2:05pm ET Nov 25. No invented counts.
- **WINNER concept — interactive speedrun / pause-the-best-clip challenge.** "Only 1% Can Clip the Best Moment Speed 1" (purple pause-challenge UI with IShowSpeed, "MISSED IT"): about 3,000 views (Ashen's words; no visible count in the screenshot). Make more in that series (Speed 2, 3, …), same challenge format, a fresh feature each time. Favor angle `pause-challenge`. Style on this one: `neon-arcade-popart`.
- **WINNER style — papercraft diorama.** "Find Any Moment in Your VOD" (paper/wooden-table cartoon, parchment title card, "you know" ribbon): **1,527 views** (screenshot). Favor style `papercraft`.
- Next best: "Why Your AI Clips Look Like Ass" (sunset drive-in, cactus; posted as "look AHH"). No visible count in the screenshot. Craft win: `numbered-tips` + `low-poly-3d`.
- Weak: "Why Clippers Don't Get Paid" — **491 views** (screenshot; Fortnite-style 3D character, "CLIPPER PAYOUT: LOCKED"). Down-weight angle `two-character`.
- Weak: "Streamers Drop Gold" — about 200 views (Ashen; not in the screenshot). Mapped to the 2026-11-23 "Top streamers optimize for clips" / "Why top streamers blow up" risograph short. Down-weight angle `real-streamer-photo`. Craft was previously approved; this is a performance note.
- Other Trial Reels in the same screenshot, for context only: "gemini 4 neon made me clash royale in like 20 mins" (count cropped); "i used ai to post 100+ clips from my stream and gained 400+ followers on twitch" (323); "my jarvis just called me to make an ad for a halal cart client" (1,074).

Randomizer weights live in `clipfarm-example/` (`randomizer/WHAT-WORKED.md`, `GOOD-EXAMPLES.md`, `BAD-EXAMPLES.md`, `randomizer/HISTORY.jsonl`).

### Shared skill repos
Whenever someone shares a useful skill repo, add it under `references/third-party/<name>` at a pinned commit, with its license and a short README on when to use it. If it has a distinct look, add that look to the Style menu above and to `clipfarm-example/randomizer/MASTER.json`.

## Evolving this skill

When a verdict, a cost surprise or a new rule comes in, add a dated entry to `LEARNINGS.md` the same day. When a lesson changes the workflow, fold it into this file in the same pass. Never log private details: account ids, workspace ids, job URLs, tokens or absolute personal paths.
