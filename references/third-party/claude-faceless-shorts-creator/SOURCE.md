# Source

- Repo: https://github.com/hassancs91/claude-faceless-shorts-creator
- Commit: 773054bebbe460de0f31dcfda5315970b1c8b4f2 (main, 2026-08-18 6:37 AM ET)
- Stars: 375 (checked 2026-11-20)
- License: MIT (see `LICENSE` in this folder)
- What we copied (code-only track only): `skills/make-short/SKILL.md` (from `.claude/skills/make-short/SKILL.md`) and `tools/gen_voice.py` (ElevenLabs TTS with word-exact timestamps).
- What we deliberately did **not** copy: `.claude/skills/make-ai-short/`, `tools/gen_clip.py`, `tools/bakeoff_clip.py`, and the `ai-shorts/` generative-video track. Those use AI video generation and are banned for this series.
- What Gemini should use this for: hook/beat grammar, caption safe areas, and a TTS to word-timestamp script. Adapt `gen_voice.py`; do not run or extend the generative-video tools.
