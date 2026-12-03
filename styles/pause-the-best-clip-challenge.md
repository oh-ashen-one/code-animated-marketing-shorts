# Style: "Pause the best clip" challenge (neon arcade game-show pop art)

Status: **APPROVED** by Ashen, 2026-11-22, 10:48pm ET: "Amazing! ... This looks good, and I'll use this."
Good output: [`examples/good/2026-11-22-clipfarm-speed-pause-v2/`](../examples/good/2026-11-22-clipfarm-speed-pause-v2/) · Template: [`templates/pause-the-best-clip/`](../templates/pause-the-best-clip/)

A 5-second, endlessly looping vertical "pause challenge". Viewers try to pause on the one frame where the clip is perfect. Format borrowed from a viral focus-app TikTok (pixel cat, "only 1% can study before the exam!", 3.3M views); we only kept the mechanic and the layout. Art, subject and CTA are ours.

## Why it works
- **Replays:** one 1/60s win frame is nearly impossible on the first try, so people rewatch the 5s loop again and again. Replays push the retention curve above 100%, and retention drives reach.
- **Pauses + screenshots:** every pause shows a funny, fully legible miss card, so people screenshot their fail (or their win) and post it in the comments.
- **Comments:** the win card is the CTA ("comment below for a code..."), so a win turns straight into a comment, and fails get commented as jokes. Comment volume is a strong ranking signal.
- **Brand stays on screen:** the logo badge never leaves the frame, so every screenshot carries the brand.

## Recipe (all of it is required)
- **9:16, 1080x1920, 60 fps, exactly 300 frames = 5.000s**, code-rendered (PIL frame renderer + ffmpeg, H.264 CRF 18, yuv420p, AAC 48k stereo).
- **Starts on frame 0. No intro, no 3-2-1, no instruction splash.** Title, meter, "pause at the best clip" prompt and badge are on screen from frame 0, and the run is already going.
- **Persistent layout:** 2-line top title ("ONLY 1% CAN CLIP / THE BEST MOMENT!", one word accented in yellow) -> horizontal meter (mostly yellow, a tiny green "BEST CLIP" zone, a red zone at the right end, a pin) with a small "pause at the best clip" label -> a pill ("CHAT IS GOING CRAZY?!") -> a fake live-stream player (LIVE badge, streamer name, chat column, progress bar) -> an app-store-style **brand logo badge** (real Clip Farm logo + "Clip Farm"), on screen the entire time.
- **Meter + pin:** green zone ~13px wide. The pin ping-pongs left -> right -> left over the 5s, fast, with per-frame positions chosen so it **jumps over the green zone on the outbound pass** and lands inside it on **exactly one frame on the return sweep**. Frame 299 -> frame 0 is a 5px pin step, so the loop is seamless.
- **Exactly ONE win frame (1/60s)**, placed somewhere unpredictable (v2: frame 187 = 3.117s, ~62% through, on the return sweep). Win card: the subject's peak hype face (real photo), gold burst + confetti, a "BEST CLIP ✓" sticker, and **"CONGRATS, YOU WON!"** + **"comment below for a code to have free two hours on Clip Farm"** next to the logo, fully legible in the H.264-decoded frame.
- **Near misses hug the win:** frame before = "0.03s too early.", frame after = "0.03s too late."
- **Miss cards change every 1-2 frames** (~180 cards in 300 frames): big red "MISSED IT!" + "YOU CLIPPED" + a funny reason, with a picture treatment that matches the reason. v2 used 20 reasons: the buffering screen, his forehead (great framing), the entire chat yelling W, the mute button, his be-right-back screen, the camera falling over, him reading your typo, the blur in 4K, all twelve vowels in AHH, the GAME OVER screen, the unskippable ad, the moment before the moment, three pixels of dead air, the sponsor read, a loading bar with stage fright, a frozen scream, 0.2 seconds too late, his left nostril in widescreen, 0.03s too early, 0.03s too late. Never two identical cards in a row.
- **Real face of the subject**, never a lookalike or a generated face (v2: IShowSpeed from a Wikimedia Commons photo plus real stream stills and thumbnails pulled with yt-dlp). Stylize the frame around him, never his identity.
- **Art: neon arcade game-show / sticker-bomb pop art.** Deep purple background, hot pink, electric cyan, acid yellow, Ben-Day halftone, thick black outlines, chunky drop shadows, starbursts, lightning bolts, scanlines on the player.
- **Audio:** a synthesized arcade bed at 144 bpm, **3 bars = exactly 5.000s**, so it loops without a click. Fast hat roll instead of per-swap ticks, a quiet two-note sparkle around the win beat, no VO. Mastered to -14 LUFS, true peak <= -1 dBTP.
- **Text rules:** no swearing ("AHH" instead), no hashtags, no URLs, brand always "Clip Farm", logo on screen whenever Clip Farm is written.

## Verify before shipping
Decode every frame from the final MP4. Confirm the pin is inside the green zone on the win frame only (print the per-frame table), the win card is the only win-colored card, both near-miss frames are right, the win text reads clearly on the decoded frame (crop and look, or OCR), the last frame flows into the first, the file is 9:16 at 60 fps and 300 frames, and the loudness is right.

## v1 -> v2 lessons (Ashen, 10:07pm ET: "we need this to start immediately ... a little faster. Right now it's pretty easy to get the best clip.")
- v1 had a 1.5s "pause at the best clip" + 3-2-1 intro. **Too slow.** People scroll before the game starts. Start the run on frame 0.
- v1 was 7s at 30fps with cards held 3-4 frames and a 26px green zone. **The win was too easy.** v2 went to 60fps, a 1-frame win (1/60s), cards held 1-2 frames, a 13px zone and a faster pin that wins on the return sweep.
- v1 had a 1.5s "missed it? replay" outro. Cut it. The loop is the replay prompt.
