# Remotion official skills and templates (not vendored)

These are the most important official starting points, but they are **not copied** into this repo.

## remotion-dev/skills

- URL: https://github.com/remotion-dev/skills
- Stars: 7,648 (checked 2026-11-20)
- Last push: 2026-11-18 5:18 AM ET
- License: **no SPDX / no LICENSE file** on the skills repo. Do not vendor these files.

Install into the Remotion project instead of copying:

```bash
npx remotion skills add
# or, if Remotion is not installed yet:
npx skills add remotion-dev/skills
```

Key files Gemini should load after install (or read upstream):

- https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/3d.md — `<ThreeCanvas>`, no `useFrame()`, animate only with `useCurrentFrame()`
- https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/display-captions.md — TikTok-style pages and word highlighting
- https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/transcribe-captions.md — Whisper.cpp / word timestamps
- https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/import-srt-captions.md
- https://github.com/remotion-dev/skills/blob/main/skills/remotion-render/ — render stills and 1080x1920 MP4
- https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md — typography, timing, layout

## remotion-dev/template-tiktok

- URL: https://github.com/remotion-dev/template-tiktok
- Stars: 308 (checked 2026-11-20)
- Last push: 2026-11-09 4:11 AM ET
- License: **no LICENSE file**; the README points at the Remotion company license (https://github.com/remotion-dev/remotion/blob/main/LICENSE.md). Do not copy the template into this repo.

Useful upstream files to read (do not vendor):

- `src/CaptionedVideo/index.tsx`, `Page.tsx`, `SubtitlePage.tsx`
- `sub.mjs`, `whisper-config.mjs` — Whisper.cpp word-level captioning

Prefer the MIT copies under `../tiktok-video-skills/skills/caption-animation/` plus the official `@remotion/captions` API (`createTikTokStyleCaptions()`).

## remotion-dev/remotion

- URL: https://github.com/remotion-dev/remotion
- Stars: 74,571 (checked 2026-11-20)
- Last push: 2026-11-20 4:05 PM ET
- License: Remotion License (not MIT). Free for individuals and for-profit orgs with up to 3 employees; a company license is required above that. **Depend via npm. Do not vendor Remotion source.**

Docs: https://www.remotion.dev/docs — especially `@remotion/three`, `@remotion/captions`, and `@remotion/install-whisper-cpp`.
