import React, { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { getBeatAtFrame, getStampKick } from "../data/timeline";
import {
  CourtyardBillboardSet,
  EditingPorchSet,
  MarketStallSet,
  RooftopOverlookSet,
} from "./Sets";

/** Cloudless Bright Midday Sky Dome (matches lowpoly-faceless-explainer-ref.jpg) */
const ClearSkyDome: React.FC = () => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          topColor: { value: new THREE.Color("#52A6EE") },
          horizonColor: { value: new THREE.Color("#D4EEFF") },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 topColor;
          uniform vec3 horizonColor;
          varying vec3 vWorldPos;
          void main() {
            float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
            vec3 col = mix(horizonColor, topColor, pow(h, 0.55));
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh material={mat}>
      <sphereGeometry args={[48, 24, 16]} />
    </mesh>
  );
};

interface CamKeyframe {
  pos0: [number, number, number];
  pos1: [number, number, number];
  look0: [number, number, number];
  look1: [number, number, number];
  fov: number;
}

/**
 * 12 DISTINCT 3/4 camera rigs calibrated for 9:16 S4 overlay safe zones:
 * - Top 25% = sky / yellow patterned canopy headroom (Top Title + Stamp Lane)
 * - Middle Hero Band (y=26..52%, x=8..84%) = Avatar face, phone & unclipped 3D motif boards
 * - Lower Band (y=53..80%) = table legs / bench / wooden deck / sand (Center Card + Karaoke Captions)
 */
const CAMERAS: Record<string, CamKeyframe> = {
  // B01: Set A Low 3/4 Left Hero (direct match to lowpoly-faceless-explainer-ref.jpg!)
  market_hero: {
    pos0: [1.15, 1.72, 6.25],
    pos1: [0.85, 1.70, 5.85],
    look0: [-0.08, 1.48, 0.05],
    look1: [-0.06, 1.50, 0.05],
    fov: 48,
  },
  // B02: Set A Opposite Right 3/4 Angle showing laptop PAID/VIEW + raised phone clearly!
  market_right34: {
    pos0: [-1.85, 2.05, 5.95],
    pos1: [-1.42, 1.98, 5.50],
    look0: [-0.14, 1.42, 0.15],
    look1: [-0.10, 1.44, 0.15],
    fov: 48,
  },
  // B03: Set B Courtyard Wide Front-Left 3/4 (avatar + Content Rewards board strictly inside x<=84%!)
  courtyard_wide: {
    pos0: [-0.75, 1.95, 7.65],
    pos1: [-0.45, 1.92, 7.15],
    look0: [0.12, 1.52, -0.15],
    look1: [0.14, 1.54, -0.15],
    fov: 49,
  },
  // B04: Set B Distinct Dramatic Right 3/4 Low Angle (unmistakably distinct from B03, board inside x<=84%!)
  courtyard_tight: {
    pos0: [2.75, 1.52, 6.45],
    pos1: [2.25, 1.58, 6.05],
    look0: [0.14, 1.48, -0.15],
    look1: [0.16, 1.50, -0.15],
    fov: 49,
  },
  // B05: Set B Elevated Left Diagonal 3/4 showing stacking clip tiles + Volume Matters board
  courtyard_high34: {
    pos0: [-2.15, 3.05, 7.35],
    pos1: [-1.65, 2.82, 6.90],
    look0: [-0.08, 1.46, -0.08],
    look1: [-0.02, 1.48, -0.10],
    fov: 49,
  },
  // B06: Set C Porch Left-Front 3/4 with clean left margin (ZERO monitor edge clip!)
  porch_side: {
    pos0: [-1.65, 2.30, 7.25],
    pos1: [-1.25, 2.22, 6.80],
    look0: [-0.18, 1.44, -0.08],
    look1: [-0.16, 1.46, -0.08],
    fov: 50,
  },
  // B07: Set C Porch Right-Front 3/4 Hero framing Clipfarm Scissors board + complementary monitors + smiling avatar!
  porch_hero_left: {
    pos0: [1.55, 2.15, 7.55],
    pos1: [1.15, 2.12, 7.10],
    look0: [0.06, 1.72, -0.45],
    look1: [0.06, 1.75, -0.45],
    fov: 50,
  },
  // B08: Set C Porch High Overhead Diagonal with clean left margin (ZERO monitor edge clip!)
  porch_overhead: {
    pos0: [-2.05, 3.75, 7.05],
    pos1: [-1.65, 3.50, 6.60],
    look0: [-0.16, 1.42, -0.02],
    look1: [-0.14, 1.44, -0.02],
    fov: 50,
  },
  // B09: Set C Porch Wide Pull-Back Left 3/4 revealing Postiz 7-Day Calendar Board + platform monitors!
  porch_right34: {
    pos0: [-1.25, 2.25, 7.15],
    pos1: [-1.55, 2.28, 7.65],
    look0: [0.02, 1.75, -0.48],
    look1: [0.0, 1.78, -0.50],
    fov: 50,
  },
  // B10: Set D Rooftop Stack Pan dead-centered on stations (-5.2 -> 0 -> +5.2) — ZERO right/left board crop!
  rooftop_pan: {
    pos0: [-5.2, 2.30, 7.95],
    pos1: [5.2, 2.30, 7.95],
    look0: [-5.2, 1.92, -0.55],
    look1: [5.2, 1.92, -0.55],
    fov: 49,
  },
  // B11: Set A Distinct Elevated Close-Medium Right 3/4 Callback (very different angle from B01!)
  market_verdict: {
    pos0: [-1.15, 2.48, 5.55],
    pos1: [-0.85, 2.38, 5.15],
    look0: [-0.08, 1.42, 0.08],
    look1: [-0.04, 1.45, 0.08],
    fov: 47,
  },
  // B12: Set D Rooftop Rich Diagonal 3/4 Midday Boardwalk Vista (matching ref-04 diagonal perspective!)
  rooftop_quiet: {
    pos0: [2.45, 2.08, 5.95],
    pos1: [2.10, 2.16, 6.45],
    look0: [-0.22, 1.12, -0.35],
    look1: [-0.18, 1.10, -0.35],
    fov: 47,
  },
};

const CameraRig: React.FC<{ cameraKey: string; progress: number; frame: number }> = ({
  cameraKey,
  progress,
  frame,
}) => {
  const { camera } = useThree();
  const cfg = CAMERAS[cameraKey] ?? CAMERAS.market_hero;
  const eased = Easing.inOut(Easing.quad)(Math.max(0, Math.min(1, progress)));
  const kick = getStampKick(frame);

  const px = interpolate(eased, [0, 1], [cfg.pos0[0], cfg.pos1[0]]) + kick.x;
  const py = interpolate(eased, [0, 1], [cfg.pos0[1], cfg.pos1[1]]) + kick.y;
  const pz = interpolate(eased, [0, 1], [cfg.pos0[2], cfg.pos1[2]]);

  const lx = interpolate(eased, [0, 1], [cfg.look0[0], cfg.look1[0]]);
  const ly = interpolate(eased, [0, 1], [cfg.look0[1], cfg.look1[1]]);
  const lz = interpolate(eased, [0, 1], [cfg.look0[2], cfg.look1[2]]);

  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);
  camera.rotation.z += kick.roll;
  if (camera instanceof THREE.PerspectiveCamera && camera.fov !== cfg.fov) {
    camera.fov = cfg.fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

export const World3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const { beat, progress } = getBeatAtFrame(frame);

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows="percentage"
      gl={{
        antialias: true,
        toneMapping: THREE.NoToneMapping,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      camera={{ position: [1.15, 1.72, 6.25], fov: 48, near: 0.1, far: 130 }}
    >
      {/* Cloudless Bright Midday Sky */}
      <ClearSkyDome />

      {/* Bright Punchy Midday Sun + Crisp Hard Shadows (matched to ref brightness & contrast!) */}
      <hemisphereLight args={["#E6F6FF", "#F5DEC0", 1.32]} />
      <directionalLight
        position={[8.5, 16.5, 9.5]}
        intensity={2.45}
        color="#FFF8E4"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-camera-left={-9.0}
        shadow-camera-right={9.0}
        shadow-camera-top={9.0}
        shadow-camera-bottom={-9.0}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      <CameraRig cameraKey={beat.camera} progress={progress} frame={frame} />

      {beat.set === "market" && <MarketStallSet frame={frame} fps={fps} beatId={beat.id} progress={progress} />}
      {beat.set === "courtyard" && <CourtyardBillboardSet frame={frame} fps={fps} beatId={beat.id} progress={progress} />}
      {beat.set === "porch" && <EditingPorchSet frame={frame} fps={fps} beatId={beat.id} progress={progress} />}
      {beat.set === "rooftop" && <RooftopOverlookSet frame={frame} fps={fps} beatId={beat.id} progress={progress} />}
    </ThreeCanvas>
  );
};
