import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { getBeatAtFrame } from "./data/timeline";
import { EndCard } from "./overlays/EndCard";
import { KaraokeCaptions } from "./overlays/KaraokeCaptions";
import { StampOverlay } from "./overlays/StampOverlay";
import { TopTitle } from "./overlays/TopTitle";
import { TopicCard } from "./overlays/TopicCard";
import { World3D } from "./scene/World3D";

export const ClipfarmEp1: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const frame = useCurrentFrame();
  const { beat, localFrame } = getBeatAtFrame(frame);
  const isEndCard = beat.id === "B12";

  return (
    <AbsoluteFill style={{ backgroundColor: "#52A6EE" }}>
      {/* 100% Code-Rendered Low-Poly 3D World */}
      <World3D />

      {/* 3-Tier Code-Drawn Text & Stamp Overlays (Hidden cleanly on Beat 12 Quiet End Card) */}
      <TopTitle visible={!isEndCard} />
      {!isEndCard && <StampOverlay beat={beat} />}
      {!isEndCard && <TopicCard beat={beat} localFrame={localFrame} />}
      <KaraokeCaptions visible={!isEndCard} />

      {/* Beat 12 Quiet End Card: "the setup we use: Clipfarm" */}
      {isEndCard && <EndCard localFrame={localFrame} />}

      {/* Final -14 LUFS Mixed Audio (VO + VO-ducked procedural lo-fi bed + word-synced SFX) */}
      {withAudio && <Audio src={staticFile("mix.wav")} />}
    </AbsoluteFill>
  );
};
