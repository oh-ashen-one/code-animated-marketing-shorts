import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BeatSpec } from "../data/timeline";
import { FONT_FAMILY } from "./TopTitle";

/**
 * Squash-and-stretch slam stamps (FACT CHECK / TRUE / MISLEADING) in dedicated clear lane
 * y = 352..455px, aligned to unified safe-area centerX = 500px (left: 150, width: 700).
 * Triggers 2 frames before spoken cue word with impact squash-and-stretch physics.
 */
export const StampOverlay: React.FC<{ beat: BeatSpec }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!beat.stamp) return null;
  const dt = frame - beat.stamp.triggerFrame;
  if (dt < 0) return null;

  const slam = spring({
    frame: dt,
    fps,
    config: { damping: 10, stiffness: 280, mass: 0.65 },
  });
  const impact = spring({
    frame: dt,
    fps,
    config: { damping: 9, stiffness: 320, mass: 0.5 },
  });

  const baseScale = interpolate(slam, [0, 1], [2.15, 1.0]);
  const squashPulse = dt < 10 ? Math.sin((dt / 10) * Math.PI) * 0.16 : 0;
  const scaleX = baseScale * (1 + squashPulse);
  const scaleY = baseScale * (1 - squashPulse * 0.7);
  const opacity = interpolate(impact, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });

  const palette =
    beat.stamp.kind === "fact_check"
      ? { bg: "#FFE14D", fg: "#0E1117", border: "#0E1117" }
      : beat.stamp.kind === "true"
      ? { bg: "#16A34A", fg: "#FFFFFF", border: "#052E16" }
      : { bg: "#FE2C55", fg: "#FFFFFF", border: "#4C0519" };

  return (
    <div
      style={{
        position: "absolute",
        top: 356,
        left: 150,
        width: 700,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
      }}
    >
      <div
        style={{
          transform: `rotate(-4deg) scale(${scaleX}, ${scaleY})`,
          backgroundColor: palette.bg,
          color: palette.fg,
          fontFamily: FONT_FAMILY,
          fontWeight: 900,
          fontSize: 50,
          letterSpacing: "0.06em",
          padding: "10px 38px",
          border: `6px solid ${palette.border}`,
          borderRadius: 10,
          boxShadow: `0px 8px 0px ${palette.border}`,
          outline: `3px solid ${palette.bg}`,
          outlineOffset: "-10px",
          textTransform: "uppercase",
        }}
      >
        {beat.stamp.label}
      </div>
    </div>
  );
};
