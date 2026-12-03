# When to use `claude-animated-shorts`

MIT skill by mromidev. Pinned at `e3b817b6afc6cd413466d43f11ba31209e034bbf` (still the upstream tip as of 2026-11-25). Details in `SOURCE.md`.

## Use this skill when
- The Clip Farm randomizer rolls style id `painted-3d-town-ink` (recipe: [`styles/painted-3d-town-ink.md`](../../../styles/painted-3d-town-ink.md)). That is the look: 2D ink-outline characters in a colourful painted 3D town, lens blur, gliding cameras, synthesized march score and SFX, rendered with three.js inside Remotion. No AI video generator.
- You want its **pipeline** (script → voice + `words.json` → shot plan → stills QA → render) for any code-rendered vertical short.
- You want its **QA and contact-sheet scripts** (`templates/scripts/`: `bridge-stills.mjs`, `sbs_sheet.py`, `short_qa.py`, shot merge helpers) as an **optional QA layer** on any code-rendered short, including ones that do not use this look.

## Clip Farm overrides
Clip Farm standing rules win over this skill's defaults: karaoke captions stay on, the ManyChat CTA is spoken and on the end card ("comment CLIP for a code for free hours in DMs"), the real Clip Farm logo is on screen whenever "Clip Farm" is said, no swearing, and any get-paid / campaign line name-drops contentrewards.com with the real Content Rewards logo. Story, characters and voice are always ours.

## How to get the full look files
This folder vendors the skill text and the QA scripts only. When `painted-3d-town-ink` is rolled, check out the pinned commit locally and use `templates/bridge/`, `templates/audio/`, `references/STYLE_BIBLE.md` and `references/reports/`. Do not commit or republish `references/frames/` or `references/sheets/`.

## Future shared skills
Whenever someone shares a useful skill repo, add it under `references/third-party/<name>` the same way: pinned commit, this kind of short README on when to use it, and a new randomizer style if it has a distinct look.
