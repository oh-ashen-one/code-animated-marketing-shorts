# Libraries to depend on (do not vendor)

These are permissively licensed, but they are libraries — install them with npm/pip, do not copy the source trees into this skill repo.

## pmndrs/react-three-fiber

- URL: https://github.com/pmndrs/react-three-fiber
- Stars: 33,847 (checked 2026-11-20)
- Last push: 2026-10-21 11:24 AM ET
- License: MIT
- Use: React renderer for Three.js. In Remotion, do **not** mount a raw R3F `<Canvas>`; use `<ThreeCanvas>` from `@remotion/three` and animate with `useCurrentFrame()` only.

## pmndrs/drei

- URL: https://github.com/pmndrs/drei
- Stars: 10,179 (checked 2026-11-20)
- Last push: 2026-11-17 12:53 PM ET
- License: MIT
- Use these helpers for the low-poly avatar scene: `useGLTF`, `useAnimations`, `ContactShadows` (hard daylight contact shadows), `PerspectiveCamera`, `Environment` only if it stays flat and cheap-looking. Avoid glossy HDRI looks.

## SYSTRAN/faster-whisper

- URL: https://github.com/SYSTRAN/faster-whisper
- Stars: 26,908 (checked 2026-11-20)
- Last push: 2026-11-12 4:05 AM ET
- License: MIT
- Use: local word timestamps for karaoke captions when we are not using Whisper.cpp (`@remotion/install-whisper-cpp`) or the word timings from `../claude-faceless-shorts-creator/tools/gen_voice.py`.

## Alternatives (code-only engines, different stack)

Use only if we leave Remotion. Do not mix engines in one short.

- [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) — 20,095 stars, MIT, last push 2026-07-02 4:01 PM ET. TypeScript code animation; weaker official Remotion/r3f path.
- [midrender/revideo](https://github.com/midrender/revideo) — 4,221 stars, MIT, last push 2026-07-15 6:43 PM ET. Programmatic video; quieter lately than Remotion.
