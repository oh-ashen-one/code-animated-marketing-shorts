import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BeatSpec } from "../data/timeline";
import { FONT_FAMILY } from "./TopTitle";

/**
 * Layer 2: Uniform-height black center topic card per section with thick TikTok-style
 * cyan (#25F4EE) & red (#FE2C55) 13px offset glitch border.
 * Safe-area locked on unified centerX = 500px:
 *   y = 1175..1371px (clears avatar face, phone & 3D boards completely)
 *   x = 120..880px (+13px red glitch edge = 893px -> 187px right-rail clearance!)
 */
export const TopicCard: React.FC<{ beat: BeatSpec; localFrame: number }> = ({ beat, localFrame }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  if (!beat.topicLine1) return null;

  const p =
    frame < 12
      ? 1
      : spring({
          frame: localFrame,
          fps,
          config: { damping: 14, stiffness: 250, mass: 0.7 },
        });

  const scale = interpolate(p, [0, 1], [0.86, 1.0]);
  const glitchJitter = frame >= 12 && localFrame < 4 ? (localFrame % 2 === 0 ? 5 : -4) : 0;

  return (
    <div
      style={{
        position: "absolute",
        top: 1175,
        left: 140,
        width: 720,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        transform: `scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      <div style={{ position: "relative", width: "100%" }}>
        {/* Thick Cyan offset glitch plate (top-left, 13px) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#25F4EE",
            transform: `translate(${-13 - glitchJitter}px, -13px)`,
            borderRadius: 4,
          }}
        />
        {/* Thick Red/Pink offset glitch plate (bottom-right, 13px) */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FE2C55",
            transform: `translate(${13 + glitchJitter}px, 13px)`,
            borderRadius: 4,
          }}
        />
        {/* Uniform-height solid black center card */}
        <div
          style={{
            position: "relative",
            backgroundColor: "#000000",
            minHeight: 190,
            padding: "24px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            borderRadius: 2,
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 900,
              fontSize: beat.topicLine2 ? 48 : 52,
              lineHeight: 1.12,
              color: "#FFFFFF",
              letterSpacing: "-0.015em",
            }}
          >
            {beat.topicLine1}
          </div>
          {beat.topicLine2 && (
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 800,
                fontSize: 38,
                lineHeight: 1.18,
                color: "#FFE14D",
                marginTop: 10,
                letterSpacing: "0.005em",
              }}
            >
              {beat.topicLine2}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
