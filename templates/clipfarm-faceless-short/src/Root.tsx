import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { ClipfarmEp1 } from "./ClipfarmEp1";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "./data/timeline";
import { World3D } from "./scene/World3D";

const SceneOnlyComp: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#52A6EE" }}>
    <World3D />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ClipfarmEp1"
        component={ClipfarmEp1}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="ClipfarmEp1SceneOnly"
        component={SceneOnlyComp}
        durationInFrames={DURATION_IN_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
