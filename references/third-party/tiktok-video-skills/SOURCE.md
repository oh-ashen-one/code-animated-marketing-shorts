# Source

- Repo: https://github.com/iart-ai/tiktok-video-skills
- Umbrella collection: https://github.com/iart-ai/motion-skills (1,964 stars, MIT, last push 2026-11-18 1:14 AM ET)
- Commit: 88e7152fc2710fa16852d013959cfd988a8adc8b (main, 2026-11-11 11:12 AM ET)
- Stars: 28 for this pack (checked 2026-11-20)
- License: MIT (see `LICENSE` in this folder)
- What we copied: `skills/caption-animation/` (including `references/word-timed-captions.md`) and `skills/short-form-video/` (including `references/retention-pacing.md`). We did not copy countdown or lower-thirds skills.
- What Gemini should use this for: word-timed karaoke captions (`createTikTokStyleCaptions()`, Whisper / `@remotion/captions` token shape `{text, startMs, endMs}`, 9:16 safe area) and short-form hook/pacing craft. Style our captions as 1-2 bold yellow words with a black outline, not a generic Hormozi stack.
