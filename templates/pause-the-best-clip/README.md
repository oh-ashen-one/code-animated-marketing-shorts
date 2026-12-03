# Template: "pause the best clip" challenge (60fps, 5s loop, one win frame)

The scripts behind the approved 2026-11-22 Clip Farm x IShowSpeed v2 short ([example](../../examples/good/2026-11-22-clipfarm-speed-pause-v2/), [style](../../styles/pause-the-best-clip-challenge.md)). Pure Python (Pillow, numpy, scipy) + ffmpeg, rendered on CPU. Fonts are macOS system fonts (Futura, Arial Black, Arial Rounded Bold, Impact, Menlo). Swap them in `render_art.font()` on other OSes.

## Layout expected
Put these scripts in `<workdir>/work/`. `ROOT` = `<workdir>`.
- `render_art.py`: the art kit (v1 renderer): palette, title, meter, pin, player, chat, badge, the 20 miss-card treatments and the win card. It reads:
  - `assets/clipfarm-mark-512.png` (brand logo) and the subject photo (`assets/<subject>.jpg`)
  - `refs/thumb-<youtube-id>.jpg` thumbnails and `work/<id>_<sec>.jpg` stills pulled from real stream footage (`yt-dlp --download-sections`, then `ffmpeg -ss`)
  - Replace the subject images and hand-drawn cutout polygons (`cutout(...)`) for a new subject.
- `render_v2.py`: the 60 fps / 300-frame timeline: card schedule (1-2 frame holds), `WIN = 187`, the near misses, and the ping-pong pin path that jumps the green zone on the outbound pass. It renders lossless PNGs, then encodes `out/v2/final.mp4`. It copies metadata (image credits) from a v1 `out/final.mp4` when one exists. Drop that `-map_metadata` input if you have no v1.
- `sound_v2.py`: a 144 bpm, 3-bar (5.000s) arcade bed that loops seamlessly -> `out/v2/arcade.wav`, mastered to -14 LUFS.
- `verify_v2.py`: decodes every frame from the MP4 and checks the pin vs green zone, the card class per frame, the near misses, the loop and loudness. It writes `pin-check.csv` and `verification.json`.
- `GOAL-v2.example.md`: the brief given to the coding-agent session that produced v2 (paths genericized). New builds use Google Gemini Neon.

## Run
```
python3 work/sound_v2.py && python3 work/render_v2.py && python3 work/verify_v2.py
```
Change `WIN` to move the win frame somewhere unpredictable (not center, not near the ends), then re-check that the pin lands in green on that frame only.

No keys or secrets are needed. No AI image or video generation is used: every frame is code-rendered.
