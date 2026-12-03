# Style: painted 3D town with ink-outline 2D characters (9:16 marketing short)

Randomizer id: `painted-3d-town-ink`. Added 2026-11-25 after Ashen shared the mromidev skill. No Clip Farm short has shipped in this look yet.

Pinned source: [`references/third-party/claude-animated-shorts/`](../references/third-party/claude-animated-shorts/) (MIT, commit `e3b817b6afc6cd413466d43f11ba31209e034bbf`).

## The look
Flat 2D cartoon character cards with black ink outlines, living in a colourful painted 3D town. Saturated sky, ink-lined world geometry, depth-of-field / lens blur on the backgrounds, gliding cameras, voice narration, synthesized SFX and a march-style score. Everything is rendered with three.js inside Remotion on a local or Colab machine. No AI video generation.

## Tooling
- Read `references/third-party/claude-animated-shorts/SKILL.md` first, then the README in that folder.
- When this style is rolled, check out the pinned commit locally for `templates/bridge/` (the proven three.js + Remotion look), `templates/audio/`, `references/STYLE_BIBLE.md` and `references/reports/`. Do not vendor or republish `references/frames/` or `references/sheets/`.
- Build agent: Google Gemini Neon on high. Renders go on Google Colab (cloud GPU), not your workstation.
- Optional QA layer (any code-rendered short, not only this look): `references/third-party/claude-animated-shorts/templates/scripts/` (`bridge-stills.mjs`, `sbs_sheet.py`, `short_qa.py`, shot merge helpers).

## Clip Farm overrides
- Karaoke captions stay on. Their "no captions" rule does not apply to Clip Farm shorts.
- CTA, spoken and on the end card: "comment CLIP for a code for free hours in DMs".
- Real Clip Farm logo on screen whenever "Clip Farm" is said. Real Content Rewards logo if a get-paid / campaign line is used (and name-drop contentrewards.com).
- No swearing. Story, characters and voice are always ours. Never copy upstream scripts, characters or shots; never name the upstream study channel.

## DO
- Use their pipeline: script → voice + `words.json` → shot plan → stills QA → render.
- Keep cameras gliding and backgrounds alive; cut or move on the spoken word.
- Run the optional contact-sheet / frame QA scripts before calling a render final.

## DON'T
- Don't ship this look without the Clip Farm CTA, logos and captions.
- Don't publish or recommit the upstream style-study frames or contact sheets.
