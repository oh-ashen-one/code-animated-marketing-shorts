import React from "react";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily } = loadFont("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
});

export const FONT_FAMILY = fontFamily;

/**
 * Layer 1: Strictly 2-line persistent bold white top title with thick crisp black outline
 * and one keyword in yellow #FFE14D. Hidden cleanly on Beat 12 quiet end card.
 * Safe-area locked on unified centerX = 500px: y = 180..305px (leaves >=50px sky gap above StampOverlay).
 */
export const TopTitle: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: 180,
        left: 90,
        width: 820,
        textAlign: "center",
        fontFamily: FONT_FAMILY,
        fontWeight: 900,
        fontSize: 49,
        lineHeight: 1.18,
        letterSpacing: "-0.02em",
        color: "#FFFFFF",
        WebkitTextStroke: "14px #000000",
        paintOrder: "stroke fill",
        textShadow: "0px 6px 0px #000000",
        userSelect: "none",
      }}
    >
      <div style={{ whiteSpace: "nowrap" }}>Fact Check: GTA 6 Clipping</div>
      <div style={{ whiteSpace: "nowrap", fontSize: 56, marginTop: 2 }}>
        $10K/Mo{" "}
        <span
          style={{
            color: "#FFE14D",
            WebkitTextStroke: "15px #000000",
            paintOrder: "stroke fill",
          }}
        >
          Autopilot?
        </span>
      </div>
    </div>
  );
};
