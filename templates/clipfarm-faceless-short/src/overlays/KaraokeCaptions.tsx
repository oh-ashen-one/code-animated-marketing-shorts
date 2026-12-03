import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionPage, TIMELINE } from "../data/timeline";
import { FONT_FAMILY } from "./TopTitle";

/**
 * Layer 3: 1-2 word bold yellow (#FFE14D) karaoke captions synced within <=1 frame to words.json.
 * Safe-area locked on unified centerX = 500px:
 *   y = 1412..1530px (leaves bottom 390px strictly clear of TikTok/Reels UI!)
 *   x = 110..890px (190px right-rail clearance; dynamic font size prevents long 2-word overflow!)
 *   gap = 36px so thick black strokes NEVER fuse adjacent words.
 */
export const KaraokeCaptions: React.FC<{ visible: boolean }> = ({ visible }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!visible) return null;

  let activePage: CaptionPage | null = null;
  for (let i = 0; i < TIMELINE.pages.length; i++) {
    const p = TIMELINE.pages[i];
    const nextStart = i + 1 < TIMELINE.pages.length ? TIMELINE.pages[i + 1].startFrame : p.endFrame + 4;
    const holdEnd = Math.min(nextStart, p.endFrame + 3);
    if (frame >= p.startFrame && frame < holdEnd) {
      activePage = p;
      break;
    }
  }

  if (!activePage) return null;

  const pageAge = Math.max(0, frame - activePage.startFrame);
  const pagePop = spring({
    frame: pageAge,
    fps,
    config: { damping: 12, stiffness: 290, mass: 0.55 },
  });
  const pageScale = interpolate(pagePop, [0, 1], [0.88, 1.0]);

  // Dynamic font size so short 1-2 word cues punch big (86px) while long tokens never overflow 780px box!
  const charLen = activePage.text.length;
  const fontSize = charLen >= 17 ? 52 : charLen >= 14 ? 64 : charLen >= 11 ? 74 : 86;
  const strokeW = charLen >= 14 ? 14 : 16;

  return (
    <div
      style={{
        position: "absolute",
        top: 1412,
        left: 110,
        width: 780,
        minHeight: 116,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 36,
        transform: `scale(${pageScale})`,
        transformOrigin: "center center",
        pointerEvents: "none",
      }}
    >
      {activePage.words.map((w, idx) => {
        const nextWordStart =
          idx + 1 < activePage!.words.length ? activePage!.words[idx + 1].startFrame : Infinity;
        // Hold active yellow cleanly until the next word starts (zero all-white gap flicker, zero dual highlight!)
        const isCurrent =
          idx === 0
            ? frame < nextWordStart
            : frame >= w.startFrame && frame < nextWordStart;
        const wordAge = Math.max(0, frame - w.startFrame);
        const wPop = isCurrent
          ? spring({ frame: wordAge, fps, config: { damping: 11, stiffness: 320, mass: 0.5 } })
          : 0;
        const wScale = isCurrent ? interpolate(wPop, [0, 1], [1.0, 1.09]) : 1.0;

        // Clear high-contrast karaoke separation: active word = vivid #FFE14D yellow, companion = crisp #FFFFFF white
        const color = isCurrent || activePage!.words.length === 1 ? "#FFE14D" : "#FFFFFF";

        return (
          <span
            key={`${w.startFrame}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: FONT_FAMILY,
              fontWeight: 900,
              fontSize,
              lineHeight: 1.08,
              color,
              WebkitTextStroke: `${strokeW}px #000000`,
              paintOrder: "stroke fill",
              textShadow: "0px 7px 0px #000000",
              transform: `scale(${wScale})`,
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
