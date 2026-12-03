# Learnings log (code-rendered marketing shorts)

Every entry: date, cost, verdict (GOOD / BAD / MIXED / RULE LOCK), and the lesson. Newest first. These are the code-only entries from the private Clip Farm production log. "Ashen" is the creator who ran the series and gave the verdicts. View counts are the ones he reported or that were visible in his Instagram screenshot; none are estimated.

Later rules win over earlier ones. In particular: the 2026-11-21 Secret Word rejection replaced the slow edge-tts voice used on 2026-11-20 with a fast, natural voice (~240 wpm), and the 2026-11-28 verdict banned the `low-poly-3d` style for new daily shorts. See `clipfarm-example/BAD-EXAMPLES.md`.

---

## 2026-11-26 — CLIP FARM HOOKS: question → build-up → answer at the very end (Ashen lock)

**Verdict: RULE LOCK.** No generation cost. Ashen sent two hook/retention videos (Nov 25–26) and approved folding both into this skill and the randomizer (`clipfarm-example/randomizer/check_hook.py`, the `pick.py` brief, `clipfarm-example/BAD-EXAMPLES.md`).

### Sources
- Robert McKeaveney: "every great hook asks a question." His line: "if viewers aren't asking a question, then they won't watch to get an answer." The question can be spoken ("how does block blast make $100m?") or purely visual (a bad haircut already in the chair; a backwards trick shot about to fire). Show the answer as a visible before/after on the exact word "answer", not just a spoken claim. Open a small loop about every 8–10 seconds (swap the example, a jump cut right before the point).
- @itsliamjonsson: "don't give people a reason to stop scrolling, give people a reason to stay." Pretty visuals or walking into frame only buy about 3 seconds, not retention. His structure: **a question → build-up → the answer at the very end.** Contrarian openers work as instant questions ("this is terrible advice"). Simple visual metaphors (99-red vs 1-blue grid, a drop-off graph) land faster than dense animation.
- Ashen's own take, before the second video: every hook needs a question or on-frame tension in the first two seconds — something worth sticking around for. What is the answer? What is the solution? What value do we bring based on the problem we created in that hook?

### Mandatory architecture (folded into SKILL.md)
1. Structure is question → build-up → answer at the very end. Never reveal the Clip Farm feature or fix at second 5. Payoff drops in the final seconds, right before "comment CLIP".
2. Open loop in the first 2 seconds, spoken or visual in frame 1. Never a flat statement-only hook like "Streamers drop gold". Frame 1 shows the problem state. Contrarian gaps are valid questions ("this is why 99% of clippers miss").
3. Ask about the viewer's own result ("your VOD", "your clips"), not an abstract topic. "Find any moment in your VOD" is about their VOD; "Why clippers don't get paid" and "Streamers drop gold" are not.
4. Visible before/after payoff on the exact beat of the answer (missed clip vs the Clip Farm clip).
5. Visual reset / mini-loop every 8–10 seconds, including a hard reset just before the reveal.
6. Simple visual metaphors beat clutter.
7. Centered 1–3 word dynamic captions (already standing).

This sits on top of the 2026-11-25 Trial Reel ranking: the winning "Only 1% can clip the best moment" hook works because the frame itself asks "can I catch it?"; "Find any moment in your VOD" asks about their own VOD. "Streamers drop gold" is the statement-only pattern to stop writing.

## 2026-11-25 — CLIP FARM MARKETING: Instagram Trial Reel performance + talking-head vs animated (Ashen)

**Verdict: PERFORMANCE LOG.** No generation cost. Numbers below are Ashen's report from 2026-11-25, plus exact counts visible in his Instagram Trial Reels screenshot at 2:05pm ET Nov 25. No invented counts.

### Distribution and standing rules (folded into SKILL.md)
- Animated Clip Farm shorts are posted only to Instagram Trial Reels for now, because Trial Reels allow the ManyChat CTA (comment CLIP).
- Standing production rules still apply: CTA "comment CLIP for a code for free hours in DMs" (spoken and on the end card); no swearing; the real Clip Farm logo on screen whenever "Clip Farm" is said; builds with Google Gemini Neon; any get-paid / campaign line must name-drop contentrewards.com (partnership) and show the real Content Rewards logo; feature / angle / style rolled by the randomizer with a 3-day / last-6-shorts no-repeat window.

### What actually brings in users
- For Clip Farm marketing overall, the posts bringing in the most users are Ashen pointing at the screen and talking (talking head). Always keep that in mind. Animated shorts are still worth locking in because they can drive users.
- Already on file: 2026-11-18 talking-head "If you plan on streaming GTA 6, watch this video" was the biggest single-day jump in Clip Farm users (32 saves, 13 comments, 19 sends).

### Animated Trial Reel ranking (2026-11-25)
- **WINNER concept — interactive speedrun / pause-the-best-clip challenge.** "Only 1% Can Clip the Best Moment Speed 1" (purple pause-challenge UI with IShowSpeed, "MISSED IT"). About 3,000 views (Ashen's words; no visible count in the 2:05pm ET screenshot). Make more in that series (Speed 2, 3, …). Randomizer: favor angle `pause-challenge` (use a fresh feature each time; a feature+angle pair is never reused). Style on this one: `neon-arcade-popart`.
- **WINNER style — papercraft diorama.** "Find Any Moment in Your VOD" (paper/wooden-table cartoon, parchment title card, "you know" ribbon): **1,527 views** (screenshot). Favor style `papercraft`.
- Next best: "Why Your AI Clips Look Like Ass" (sunset drive-in, cactus; posted as "look AHH"). No visible count in the screenshot. Already a craft win (`numbered-tips` + `low-poly-3d`).
- Weak: "Why Clippers Don't Get Paid" — **491 views** (screenshot; Fortnite-style 3D character, "CLIPPER PAYOUT: LOCKED"). Down-weight angle `two-character`.
- Weak: "Streamers Drop Gold" — about 200 views (Ashen; not in the screenshot). Mapped to the 2026-11-23 risograph short logged as "Top streamers optimize for clips" / "Why top streamers blow up" (on-screen title "WHY TOP STREAMERS / BLOW UP"). Down-weight angle `real-streamer-photo`. Craft was previously approved ("This is sick!"); this is a performance note, not a craft ban.
- Other Trial Reels in the same screenshot, for context only (not the animated daily series): "gemini 4 neon made me clash royale in like 20 mins" (count cropped); "i used ai to post 100+ clips from my stream and gained 400+ followers on twitch" (323 views); "my jarvis just called me to make an ad for a halal cart client" (1,074 views).

### Shared skill repos
- Whenever someone shares a useful skill repo, add it under `references/third-party/<name>` at a pinned commit, with a short README on when to use it. If it has a distinct look, add that look to the Style menu and to the Clip Farm randomizer.
- 2026-11-25: `mromidev/claude-animated-shorts` (MIT) is pinned at `e3b817b6afc6cd413466d43f11ba31209e034bbf` (still the upstream tip). The look is now a randomizer style, `painted-3d-town-ink`. Its QA and contact-sheet scripts are an optional QA layer.

## 2026-11-23 — PRODUCTION SUCCESS: 60s 4-Scene Procedural Blender POV Film on Colab L4 GPUs (1440 frames, 12.84 units)

**Output:** `1920×1080`, `24 fps`, `1440` frames (`60.000 s`), H.264 High (`-crf 17`, BT.709) + AAC `192k` `48 kHz` stereo, `77.9 MiB`, `-14.00 LUFS` / `-1.50 dBTP`, A/V sync delta `0.27` frames (bank explosion) and `1.11` frames (Portkey flash). **Pipeline:** 100% procedural single-file Blender `5.2.0 LTS` Cycles (`AgX - Medium High Contrast`, `48` samples, OIDN, motion blur `0.42`, `3,203` objects, fixed RNG seed) + NumPy motion/audio single source of truth + ElevenLabs v3 (`Brian`, stability `0.5`) narration. **Colab Cost:** **`12.84` compute units** (`Estimate A = 12.835`, `Estimate B = 12.730`, cap `85` units) across `2× NVIDIA L4` GPUs (`1.94 units/hr` each, `3 h 36 m` active chunked render, `1` preempt recreate, `0` lost frames). **Verdict: GOOD** (all automated verify checks + all `24 / 24` final-MP4 spot stills visually inspected PASS). Full reusable recipe: [`styles/procedural-blender-pov-colab.md`](styles/procedural-blender-pov-colab.md).

### Hard-Won Blender + Colab GPU Production Lessons
- **Single-source-of-truth NumPy choreography pays off massively:** driving both Blender keyframes and procedural NumPy stereo audio (footfalls, shield cracks, dragon wingbeats, algorithmic hall reverb, hat-over-eyes low-pass muffle, explosions, transitions) from the exact same `compute_motion_data()` arrays gave sub-frame A/V sync (`0.27`–`1.11` frames) with zero manual timeline tweaking.
- **Blender `hide_render` is NOT recursive (CRITICAL):** hiding a parent empty leaves all child meshes visible in Cycles renders (caused stray props, premature ghosts, and a floating POV hand in Pass 2). Always walk `[obj] + list(obj.children_recursive)` with a `set_tree_hide()` helper.
- **Near-camera flash/fade planes vs volumetric fog + DOF:** a camera-parented fade plane at `z = -0.20` inside a fog volume under shallow DOF picks up circular bokeh dots and grain. Moving the plane to `z = -0.07` and fading fog density + nearby point lights to `0` past the flash peak produces a completely smooth white→black fade.
- **Colab `ReadTimeout (120s)` & orphan-on-`502` recovery (CRITICAL):** `google-colab-cli` defaults to a `120 s` read timeout (`3` retries ≈ `552 s`), which cuts off slow GPU provisioning before Google responds. Setting `COLAB_CLI_REQUEST_TIMEOUT=300` and `COLAB_CLI_ASSIGN_RETRIES=1` revealed real `502 Bad Gateway` errors — and crucially, Colab's backend **still allocated a live billable L4 VM despite returning 502 to the CLI**. Snapshotting `list_assignments()` before `colab new` and checking `colab usage`/`sessions` immediately after every failed attempt caught the live orphan immediately so we attached it into our isolated `state.json` instead of leaking compute units.
- **L4 vs G4 economics & concurrency:** when `G4` repeatedly 502'd/timed out, falling back to `NVIDIA L4` (`23 GB` VRAM, Blender `OPTIX`) delivered **`11.16 s/f`** steady-state benchmark (`8.0–16.7 s/f` across scenes; `148.25 s` on frame 1 incl. OptiX compile) at just **`1.94 units/hr`** — projecting `9.70` units and finishing all 1440 frames in `12.84` units total. Colab enforced a 2-L4 concurrency cap (`412 Precondition Failed` on a 3rd L4).
- **HTTP-first chunk polling beats `colab exec` websockets (CRITICAL):** under heavy Cycles load, `colab exec` (Jupyter websocket) periodically hung and timed out at `90 s`, stalling chunk pulls even when detached `worker.py` was healthy and packing 24-frame tars. Switching `poll.py` to list `*.done` via pure HTTP `colab ls` + fetch `heartbeat.json` via HTTP `colab download` + download/Pillow-verify/extract/clean chunks *before* a short non-fatal `25 s` `exec` keepalive made chunk delivery 100% reliable.
- **Harness-safe polling via `--once` + 5-min cron:** agent tool harnesses auto-cancel long-lived background shell daemons after ~12 minutes. Adding `--once` + `--sessions auto` to `poll.py` and triggering it every 5 minutes via scheduler/cron ran all 29 ticks cleanly through 1440/1440 completion, auto-rebalanced the final 166 frames across both L4s once the faster VM finished Scene 4, and auto-stopped both VMs immediately upon full PNG verification.

---

## 2026-11-22 — GOOD: "Pause the best clip" challenge, Clip Farm x IShowSpeed v2 (approved: "Amazing! ... I'll use this")

**Output:** 1080x1920, 60 fps, 300 frames (5.000s), one win frame (187, 3.117s), H.264 CRF 18 + AAC, -14.07 LUFS / -2.14 dBTP, 3.4 MB. Code-rendered (PIL + ffmpeg) by a coding-agent session. **Cost:** $0 generation (no AI image/video, no VO). **Verdict: GOOD.** See [`examples/good/2026-11-22-clipfarm-speed-pause-v2/`](examples/good/2026-11-22-clipfarm-speed-pause-v2/) and [`styles/pause-the-best-clip-challenge.md`](styles/pause-the-best-clip-challenge.md).

- **v1 was MIXED** ("not bad"): 7s at 30fps, a 1.5s intro + 3-2-1, a 26px green zone, cards held 3-4 frames, a 1.5s replay outro. Ashen: start immediately, ~5s, faster, "it's pretty easy to get the best clip."
- **v2 fixes:** the run starts on frame 0. 60 fps makes the win 1/60s. Cards hold 1-2 frames. The green zone is 13px. The pin ping-pongs and jumps the zone on the outbound pass, landing on it once on the return. No outro: the loop is the replay prompt. Audio is 144 bpm x 3 bars = 5.000s, so it loops click-free.
- **Mechanic > polish:** retention comes from replays and pause-screenshots, so every paused frame must be a funny, legible card and the CTA lives on the win card.
- **Verification pattern:** decode every frame of the final MP4 and check the pin vs green zone per frame (CSV), classify card colors, crop/OCR the win text from the H.264 frame (not just the lossless PNG), and check the near misses and the 299->0 continuity.
- **Real subject face:** Wikimedia Commons portrait + real stream stills via `yt-dlp --download-sections`. Never a generated lookalike. Clear licensing before paid use.

---

## 2026-11-20 — PRODUCTION SUCCESS: Clipfarm Faceless Short #1 (100% code-rendered, 61.8s, all stages >= 8/10)

**Episode:** `"Fact check: GTA 6 clipping = $10K/month on autopilot"` — `1080x1920`, `30fps`, `61.800s` (1,854 frames), H.264 + AAC (`-13.9 LUFS`, `-1.1 dBFS` peak), rendered 100% from code (Remotion + React Three Fiber + Three.js `<ThreeCanvas>` driven strictly by `useCurrentFrame()`). Zero AI video generation; 4 Gemini stills used strictly as visual style targets (never displayed or animated). **All 6 critique stages (`S0`–`S5`) scored >= 8/10 by independent blind critics** (S0: 6->8, S1: 8, S2: 6->7->8, S3: 4->8, S4: 6->6->8/9, S5: 8). Render speed on an Apple M3 Ultra desktop (`--gl=angle --concurrency=4`): **1,854 frames in 25.9 seconds (~71 fps!)**.

### Hard-Won Code-Only Production Lessons (Reusable for Ep2+)
- **Headless Remotion `InstancedMesh` trap (CRITICAL):** Initializing an `InstancedMesh`'s per-instance matrices inside `useEffect` fails on Remotion still renders — headless Chromium captures frame 0 BEFORE `useEffect` fires, rendering all 180 instances stacked as a giant white scale-1 rock at `(0,0,0)`. **Fix:** populate `InstancedMesh` matrices & colors **synchronously inside `useMemo`**, mount `<primitive object={instMesh} />`, and call `instMesh.dispose()` + `geo.dispose()` + `mat.dispose()` in `useEffect` cleanup.
- **Synchronous frame-keyed `CanvasTexture` redraws:** Allocate one persistent offscreen `<canvas>` + `THREE.CanvasTexture` (`SRGBColorSpace`, `anisotropy = 4`) per 3D screen/board in `useMemo`, draw synchronously during render for the current `frame`, set `texture.needsUpdate = true`, and dispose on unmount. Avoids 1-frame `useEffect` lag in Remotion multi-worker renders.
- **Bright daylight color pipeline (NEVER `<ThreeCanvas linear>`):** `template-three`'s `<ThreeCanvas linear>` leaves flat Roblox/Rec Room daylight textures dark/muddy. Use `gl={{ antialias: true, toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.SRGBColorSpace }}` with strong midday sun (`directionalLight` intensity `~2.45`, `hemisphereLight` `~1.32`) and mount **only the active beat's set at `(0,0,0)`** so a tight `2048x2048` shadow frustum (`[-9, 9]`) gives identically crisp hard shadows across all sets.
- **9:16 vertical narrow HFOV framing:** A `40°` vertical FOV at 9:16 gives only ~`23°` horizontal FOV — cameras at `z = 4.0` severely crop side-by-side avatars and boards. Pull back to `z = 5.6–7.8` with `fov = 47–50°` and use distinct 3/4 angles (never flat 0° frontal copies) so top 25% stays sky/canopy headroom, middle 26–54% holds avatar + unclipped 3D boards, and lower 55–80% holds table/legs/sand for the Center Glitch Card and Captions.
- **Unified safe-area axis (`centerX = 500px`, clear of TikTok right rail):** TikTok/Reels right action icons occupy `x >= 910px`. Centering ALL 5 overlay layers (`TopTitle`, `StampOverlay`, `TopicCard`, `KaraokeCaptions`, `EndCard`) on `centerX = 500px` (`x = 90..905px`, leaving `175–207px` clear on the right and `>=390px` clear at bottom) eliminates both right-rail collisions and off-center stamp drift.
- **Text stroke fusion & line-wrap traps:**
  - Heavy `-webkit-text-stroke: 16px` (`paintOrder: "stroke fill"`) expands 8px outward on each side of a word; with `gap: 20px` + active `1.08x` scale, adjacent words fuse (`themoments,`, `Postizto`). Use **`gap: 36px`** + dynamic font sizing (`86px -> 74px -> 64px -> 52px` by char count) + high-contrast active `#FFE14D` vs companion `#FFFFFF` with exact mutually exclusive handoff (`frame < nextWordStart`) so there is zero all-white gap flicker and zero dual highlight.
  - Always put `whiteSpace: "nowrap"` on both lines of the persistent 2-line `TopTitle` so a size bump never silently wraps to 3 lines and collides with the dedicated `StampOverlay` lane (`y = 356px`).
- **VO + `words.json` alignment without Whisper micro-flashes:** `edge-tts` (`en-US-AndrewMultilingualNeural`, `+2%` rate, per-line hash cached & RMS-normalized) gives warm, credible friend-like narration at ~2.3–2.5 wps. Calibrate per-beat constant offsets with local `faster-whisper` (`small.en`) plus bounded onset snapping (`<=140ms`), NEVER push `cur.startMs` forward during overlap clamping (trim `prev.endMs` only), compute frames strictly AFTER clamping (`frameOverlaps: 0`), and flush 1–2 word caption pages on commas as well as `.?!:` so clauses never awkwardly cross pauses.
- **Audio mix hygiene:** Procedural Rhodes lo-fi bed (2.6 kHz lowpass) + separately band-passed brush hats (4.5–9.5 kHz) + word-synced procedural SFX (8ms cosine fades, 12 kHz lowpass) + voice-RMS ducking + 2-pass `ffmpeg loudnorm` -> `-13.9 LUFS`, `-1.1 dBFS` peak, zero stock/YouTube tracks. Mux video with `-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart`.
- **Honest-numbers discipline:** Even casual illustrative numerals like `"8-hour"` or `"10 a day"` get flagged by strict truth critics unless publicly sourced; keep workload descriptions qualitative (`"hours-long streams"`, `"clip after clip"`) and show qualitative tool motifs (`VIEWS -> PAYOUT`, `PAID PER VIEW`).
- **Reusable templates added to this repo:** `templates/clipfarm-faceless-short/` now holds the verified reusable Remotion overlays (`TopTitle`, `TopicCard`, `StampOverlay`, `KaraokeCaptions`, `EndCard`), 3D `Phone3D` & `Avatar` rigs, still/contact-sheet renderers, and `build_vo.py` / `build_audio_mix.py` scripts for Ep2+.
