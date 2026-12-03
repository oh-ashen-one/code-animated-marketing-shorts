import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "./TopTitle";

/**
 * Quiet, understated Beat 12 end card: "the setup we use: Clipfarm"
 * Zero hard sell, zero "link in bio", zero glitch border, zero hype.
 * Aligned on unified centerX = 500px (left: 145, width: 710), y = 1185..1375px.
 */
export const EndCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const { fps } = useVideoConfig();
  const p = spring({
    frame: localFrame,
    fps,
    config: { damping: 20, stiffness: 140, mass: 0.9 },
  });
  const opacity = interpolate(p, [0, 1], [0, 1]);
  const translateY = interpolate(p, [0, 1], [16, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 1185,
        left: 145,
        width: 710,
        opacity,
        transform: `translateY(${translateY}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(13, 17, 24, 0.92)",
          border: "2px solid rgba(255, 255, 255, 0.28)",
          borderRadius: 18,
          padding: "32px 36px",
          textAlign: "center",
          boxShadow: "0px 16px 38px rgba(0, 0, 0, 0.35)",
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
            fontSize: 36,
            color: "#E2E8F0",
            letterSpacing: "0.01em",
            marginBottom: 8,
          }}
        >
          the setup we use:
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 62,
            color: "#FFFFFF",
            letterSpacing: "-0.015em",
            lineHeight: 1.05,
          }}
        >
          Clipfarm
        </div>
        <div
          style={{
            width: 92,
            height: 6,
            backgroundColor: "#FFE14D",
            borderRadius: 3,
            margin: "18px auto 0",
          }}
        />
      </div>
    </div>
  );
};
