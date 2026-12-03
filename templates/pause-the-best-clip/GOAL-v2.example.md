# /goal: v2 of the Clip Farm "PAUSE ON THE BEST CLIP" Speed short — faster, harder, 5s, starts instantly
Work ONLY inside <workdir>. v1 is done (GOAL.md, REPORT.md, work/render.py, work/sound.py, work/verify.py, out/final.mp4). DO NOT overwrite v1 files: write work/render_v2.py, work/sound_v2.py, work/verify_v2.py, outputs in out/v2/.
HARD TIME LIMIT: out/v2/final.mp4 verified by 10:45pm ET (check `date`). Ashen wants it ASAP. No critic pass needed unless you have spare time.

## Ashen's feedback on v1 (his words)
"Not bad, but we need this to start immediately. Maybe 5 seconds total, starts right away, a little faster. Right now it's pretty easy to get the best clip."

## Changes (everything else stays exactly like v1: style, layout, title, meter, pill, player, chat, Speed's real face sources, Clip Farm logo badge, miss card designs/reasons, win card design)
- NO intro, NO 3-2-1, NO "pause at the best clip" splash card. Title, meter, "pause at the best clip" small prompt and badge are on screen from frame 0, and the fast run (miss cards) is already going from frame 0/1.
- 60 fps, exactly 300 frames = 5.000s, 1080x1920.
- EVERY frame 0-299 is a MISS card except EXACTLY ONE WIN frame. Win frame = global frame 187 (t=3.1167s @60fps). Frames 186 and 188 = "0.03s too early." / "0.03s too late." misses hugging it (you may also make 185/189 "0.02s"/"0.05s" style near-misses).
- Miss cards change every 1-2 frames (not 3-4). Reuse the 20 v1 reasons/treatments across ~180 cards, varied images, avoid identical neighbors.
- Pin: ping-pong sweep left->right->left across the meter over the 300 frames so frame 299 flows into frame 0 seamlessly (no outro, no snap; or at most a <=0.3s snap). Pin is much faster. Green zone narrower than v1 (v1 was 26px; make it ~12-14px but still visibly green with "BEST CLIP" label). The pin center must be inside the green zone on frame 187 ONLY; on the other pass(es) through that x the pin must jump over the zone between frames (choose per-frame pin positions so this holds; non-linear speed is fine). Verify numerically for all 300 frames and print the table.
- Win card: unchanged v1 design, Speed's tongue-out hype face, "CONGRATS, YOU WON!" + "comment below for a code to have free two hours on Clip Farm" fully legible + Clip Farm logo, "BEST CLIP" sticker.
- Loop: frame 299 -> frame 0 continuous (persistent layout identical, pin positions adjacent).

## Audio
Re-make the v1 arcade bed (work/sound.py) for exactly 5.000s and seamless loop: use 144 bpm (12 beats = 3 bars = 5.000s) so it is bar-aligned, no click at the loop point. Ticks on card swaps can be a fast hat roll instead of per-swap ticks; keep a short sparkle around the win beat subtle; no outro whoosh needed. -14 LUFS, TP <= -1 dBTP, AAC 48k stereo. No VO.

## Text rules
No hashtags, no URLs, no swearing ("AHH" ok), brand "Clip Farm", never "Merl". Clip Farm logo on screen whenever Clip Farm is written (badge persistent).

## Deliverable + verify
- out/v2/final.mp4: H.264 yuv420p 1080x1920 60fps, exactly 300 frames, 5.000s, AAC 48k stereo. Use a decent quality (crf ~18) so 1-frame text is crisp; keep under 46MB.
- out/v2/win-frame.png = lossless frame 187 from the renderer.
- Decode ALL 300 frames from final.mp4 into out/v2/allframes/ (000-299) and verify: only frame 187 is WIN (classify by card color/OCR as in v1 verify.py), 186/188 are the 0.03s misses, every other frame is a miss; pin-in-green only on 187 (out/v2/pin-check.csv); loop continuity 299->0; ffprobe; loudness.
- out/v2/run-sheet.png contact sheet (every 2nd frame is fine), and look at frames 0, 1, 150, 186, 187, 188, 299 yourself.
- REPORT-v2.md short summary. Do NOT post/upload/send anything.
Last line: `FINAL_MP4: out/v2/final.mp4`
