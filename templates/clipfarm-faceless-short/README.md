# Clipfarm Faceless Short — Reusable Code-Only Template

Production-proven Remotion + React Three Fiber (`<ThreeCanvas>`) starter for 60–63s (`1080x1920`, `30fps`) faceless fact-check shorts. All visuals, 3D sets, avatar rigs, screen UIs, slam stamps, glitch topic cards, karaoke captions, lo-fi bed, and SFX are generated **100% from code** (zero AI video generation).

## What's Inside

- `src/overlays/` — TikTok/Reels safe-area-aligned (`centerX = 500px`, clear of right rail `x >= 910px` and bottom `390px`) overlay kit:
  - `TopTitle.tsx` — Persistent 2-line white title + `#FFE14D` keyword + thick black stroke (`whiteSpace: "nowrap"`).
  - `TopicCard.tsx` — Fixed-height black center card with 13px TikTok cyan (`#25F4EE`) / red (`#FE2C55`) offset glitch borders.
  - `StampOverlay.tsx` — Dedicated stamp lane (`y = 356px`) with squash-and-stretch spring slam + screen shake (`FACT CHECK`, `TRUE`, `MISLEADING`).
  - `KaraokeCaptions.tsx` — 1–2 word `#FFE14D` / `#FFFFFF` karaoke captions with `gap: 36px`, dynamic sizing, and mutually exclusive word highlight handoff.
  - `EndCard.tsx` — Quiet final-beat card (`"the setup we use: Clipfarm"`).
- `src/scene/` — Low-poly Roblox/Rec Room 3D world (`World3D.tsx`, `Sets.tsx`, `Avatar.tsx`, `Phone3D.tsx`, `textures.ts`) driven strictly by `useCurrentFrame()` with synchronous `InstancedMesh` and `CanvasTexture` redraws (zero `useFrame()`, zero `useEffect` frame lag).
- `scripts/`:
  - `build_vo.py` — `edge-tts` (`en-US-AndrewMultilingualNeural`) + per-line RMS normalization + local `faster-whisper` calibration -> `audio/voice.wav`, `words.json`, `captions.srt`.
  - `build_audio_mix.py` — Procedural lo-fi Rhodes bed + crisp brush hats + word-synced SFX + voice-RMS ducking + 2-pass `ffmpeg loudnorm` to `-14 LUFS` -> `audio/mix.wav`.
  - `render_stills.mjs` & `make_contact_sheet.py` — Single-bundle 12-beat still renderer & 4×3 labeled contact sheet builder for S3/S4 critic gates.
  - `run_final_qa.py` — Extracts 12 beat stills from `final.mp4` into `contact-sheet.png` and runs `short_qa.py`.
- `beats.example.json` — Example 12-beat script + stamp cue config (Ep1 reference).

## Quick Start (Ep2+)

1. Copy this directory into your new episode folder (e.g. `ep2/`), install Node deps (`npm install`) and Python deps (`edge-tts`, `faster-whisper`, `scipy`, `soundfile`, `numpy`, `pillow`).
2. Copy `beats.example.json` to `beats.json` and update the script beats, topic cards, and stamp cues (~135–155 spoken words total for a 60–63s runtime).
3. Build VO & audio mix:
   ```bash
   python3 scripts/build_vo.py
   python3 scripts/build_audio_mix.py
   mkdir -p public && cp audio/mix.wav public/mix.wav
   ```
4. Render S3/S4 contact sheets for blind-critic gates:
   ```bash
   node scripts/render_stills.mjs ClipfarmEp1SceneOnly stills/s3 0.5
   python3 scripts/make_contact_sheet.py stills/s3 stills/s3-contact-sheet.png
   node scripts/render_stills.mjs ClipfarmEp1 stills/s4 0.5
   python3 scripts/make_contact_sheet.py stills/s4 stills/s4-contact-sheet.png
   ```
5. Render final video + mux `-14 LUFS` audio + run automated QA:
   ```bash
   npx remotion render src/index.ts ClipfarmEp1 final_video.mp4 --gl=angle --concurrency=4 --muted --codec=h264 --crf=18 --pixel-format=yuv420p
   ffmpeg -y -i final_video.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart final.mp4
   rm final_video.mp4
   python3 scripts/run_final_qa.py /path/to/references/third-party/claude-animated-shorts/templates/scripts/short_qa.py
   ```
