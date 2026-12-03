# GOOD EXAMPLE: Clip Farm "pause the best clip" challenge, IShowSpeed, v2 (2026-11-22)

**Ashen, 2026-11-22 10:48pm ET:** "Amazing! ... add this style and add this as a successful output for this varying type of style. This looks good, and I'll use this."

Style recipe: [`styles/pause-the-best-clip-challenge.md`](../../../styles/pause-the-best-clip-challenge.md) · Template: [`templates/pause-the-best-clip/`](../../../templates/pause-the-best-clip/)

| | |
|---|---|
| File | `clipfarm-speed-pause-v2.mp4`: 1080x1920, 60 fps, 300 frames, 5.000s, H.264 CRF 18 + AAC 48k stereo, 3.4 MB |
| Win frame | **frame 187 (3.117s)**, 1 frame = 1/60s, on the pin's return sweep. Pin x=640 inside the green zone x=634-646 |
| Near misses | 186 = "0.03s too early." (pin 649), 188 = "0.03s too late." (pin 631) |
| Miss cards | 180 cards over 299 frames, 1-2 frame holds, 20 reasons |
| Loop | frame 299 -> 0: pin 107 -> 102 px, layout identical. Audio is 144 bpm, 3 bars, no click at the loop |
| Audio | -14.07 LUFS, -2.14 dBTP, no VO |
| Face | IShowSpeed, real: a Wikimedia Commons portrait (Chin Yu Chu, CC BY-SA 2.0) + real stream stills/thumbnails. Commercial clearance for the YouTube imagery is unverified |

Files here: `pin-check.csv` (per-frame pin vs green-zone table from the decoded MP4).

The MP4 and the frame PNGs are not in this public repo. They show a real streamer's face from YouTube stills whose commercial clearance is unverified. Render your own with `templates/pause-the-best-clip/` and a subject you have the rights to.

What made it work: it starts on frame 0, the win is nearly impossible, every pause lands on a funny legible screenshot, the CTA lives on the win card, the brand badge never leaves the frame, and it loops seamlessly.

v1 (7s, 30fps, 1.5s intro, 26px zone, 3-4 frame holds) was "not bad" but too slow to start and too easy. See the lessons in the style doc.
