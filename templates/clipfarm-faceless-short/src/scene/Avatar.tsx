import React, { useMemo } from "react";
import { getSpeechActivity } from "../data/timeline";
import { Phone3D } from "./Phone3D";

export type AvatarMode =
  | "seated_hold_phone" // B01, B02, B11 (Market stall)
  | "bench_point_board" // B03, B04, B05 (Courtyard bench)
  | "desk_type_tired"   // B06 (Editing porch hunched typing directly on keyboard)
  | "desk_clipfarm"     // B07 (Editing porch upbeat holding phone)
  | "desk_overwhelmed"  // B08 (Editing porch overwhelmed shrug)
  | "desk_relaxed"      // B09 (Editing porch leaning back calmly)
  | "stand_walk_present"// B10 (Rooftop deterministic walk cycle presenting 3 stations)
  | "stand_wave";       // B12 (Rooftop friendly wave)

export const Avatar: React.FC<{
  frame: number;
  fps: number;
  beatId: string;
  progress: number;
  mode: AvatarMode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  showPhone?: boolean;
}> = ({
  frame,
  fps,
  beatId,
  progress,
  mode,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  showPhone = true,
}) => {
  const t = frame / fps;
  const speech = getSpeechActivity(frame);

  // Deterministic eye blink: 3 frames every ~2.6s (never lands on mid-beat still samples)
  const blinkCycle = (frame + 23) % 79;
  const eyeScaleY = blinkCycle >= 76 ? 0.12 : 1.0;

  const isWalking = mode === "stand_walk_present";
  const walkPhase = t * 7.2;
  const walkBob = isWalking ? Math.abs(Math.sin(walkPhase)) * 0.055 : 0;
  const leftLegWalk = isWalking ? Math.sin(walkPhase) * 0.42 : 0;
  const rightLegWalk = isWalking ? -Math.sin(walkPhase) * 0.42 : 0;

  const breath = Math.sin(t * 2.4) * 0.016 + walkBob;
  const seated = !mode.startsWith("stand");

  // Expressions & head motion per beat
  let headYaw = Math.sin(t * 1.1) * 0.06;
  let headPitch = Math.sin(t * 1.7) * 0.03;
  let headRoll = Math.sin(t * 0.9) * 0.025;
  let leftBrowZ = 0.0;
  let rightBrowZ = 0.0;
  let torsoLeanX = 0.0;

  if (beatId === "B01") {
    leftBrowZ = 0.22;
    rightBrowZ = -0.06;
    headYaw = -0.06 + Math.sin(t * 1.8) * 0.05;
  } else if (beatId === "B02" || beatId === "B11") {
    headPitch = Math.sin(t * 3.8) * 0.07;
    leftBrowZ = -0.04;
    rightBrowZ = 0.04;
  } else if (beatId === "B03") {
    headYaw = 0.16 + Math.sin(t * 1.6) * 0.06;
  } else if (beatId === "B04") {
    headYaw = Math.sin(t * 6.2) * 0.22;
    leftBrowZ = -0.18;
    rightBrowZ = 0.18;
  } else if (beatId === "B05") {
    headYaw = Math.sin(t * 2.1) * 0.10;
  } else if (beatId === "B06") {
    torsoLeanX = 0.18;
    headPitch = 0.14 + Math.sin(t * 2.0) * 0.04;
    leftBrowZ = -0.14;
    rightBrowZ = 0.14;
  } else if (beatId === "B07") {
    torsoLeanX = -0.02;
    headPitch = -0.03 + Math.sin(t * 2.6) * 0.04;
    leftBrowZ = 0.07;
    rightBrowZ = -0.07;
  } else if (beatId === "B08") {
    torsoLeanX = 0.06;
    headRoll = Math.sin(t * 4.2) * 0.08;
    leftBrowZ = -0.16;
    rightBrowZ = 0.16;
  } else if (beatId === "B09") {
    torsoLeanX = -0.06;
    headYaw = -0.10 + Math.sin(t * 1.3) * 0.05;
  } else if (beatId === "B10") {
    headYaw = 0.14 + Math.sin(t * 2.2) * 0.08;
  } else if (beatId === "B12") {
    headRoll = 0.04;
    headPitch = -0.02 + Math.sin(t * 2.2) * 0.03;
  }

  // Right arm (-X) holds smartphone cleanly UP & clear of table/laptop!
  let rightArmRot: [number, number, number] = [-1.42, 0.18, -0.26];
  let leftArmRot: [number, number, number] = [-0.55, -0.15, 0.18];

  if (mode === "seated_hold_phone") {
    // Raised phone clear ABOVE laptop lid (matching lowpoly-faceless-explainer-ref.jpg!)
    rightArmRot = [-1.52 + Math.sin(t * 2.1) * 0.05, 0.22, -0.32];
    leftArmRot = [-0.62 + Math.sin(t * 2.4) * 0.06, -0.22, 0.16];
  } else if (mode === "bench_point_board") {
    rightArmRot = [-1.18 + Math.sin(t * 2.0) * 0.05, 0.24, -0.14];
    leftArmRot = [-0.72 + Math.sin(t * 3.0) * 0.10, -0.18, 0.72];
  } else if (mode === "desk_type_tired") {
    // Extended forward onto desk keyboard!
    rightArmRot = [-1.18 + Math.sin(t * 11) * 0.06, 0.12, -0.06];
    leftArmRot = [-1.18 + Math.cos(t * 11) * 0.06, -0.12, 0.06];
  } else if (mode === "desk_clipfarm") {
    // Raised phone cleanly above TopicCard's top cyan border!
    rightArmRot = [-1.62 + Math.sin(t * 2.4) * 0.05, 0.22, -0.26];
    leftArmRot = [-0.72 + Math.sin(t * 3.0) * 0.10, -0.15, 0.28];
  } else if (mode === "desk_overwhelmed") {
    const shrug = Math.sin(t * 3.4) * 0.15;
    rightArmRot = [-1.20 + shrug, 0.24, -0.34];
    leftArmRot = [-1.05 - shrug, -0.24, 0.34];
  } else if (mode === "desk_relaxed") {
    rightArmRot = [-1.28 + Math.sin(t * 2.2) * 0.05, 0.18, -0.18];
    leftArmRot = [-0.45, -0.12, 0.28];
  } else if (mode === "stand_walk_present") {
    rightArmRot = [-1.22 + Math.sin(walkPhase) * 0.10, 0.22, -0.16];
    leftArmRot = [-0.55 - Math.sin(walkPhase) * 0.28, -0.15, 0.42];
  } else if (mode === "stand_wave") {
    rightArmRot = [-1.15, 0.24, -0.14];
    leftArmRot = [-0.15, 0.0, 2.32 + Math.sin(t * 6.5) * 0.22];
  }

  const hairPuffs = useMemo<[number, number, number, number][]>(
    () => [
      [0, 0.33, 0.02, 0.17],
      [-0.17, 0.30, 0.08, 0.155],
      [0.17, 0.30, 0.08, 0.155],
      [-0.27, 0.22, 0.05, 0.14],
      [0.27, 0.22, 0.05, 0.14],
      [-0.10, 0.29, 0.22, 0.145],
      [0.10, 0.29, 0.22, 0.145],
      [0.0, 0.27, 0.26, 0.135],
      [-0.24, 0.23, 0.18, 0.125],
      [0.24, 0.23, 0.18, 0.125],
      [-0.18, 0.26, -0.18, 0.16],
      [0.18, 0.26, -0.18, 0.16],
      [0.0, 0.28, -0.23, 0.17],
      [-0.28, 0.15, -0.12, 0.14],
      [0.28, 0.15, -0.12, 0.14],
    ],
    []
  );

  const freckles = useMemo<[number, number, number][]>(
    () => [
      [-0.17, -0.04, 0.315],
      [-0.12, -0.07, 0.325],
      [-0.21, -0.08, 0.295],
      [-0.15, -0.02, 0.322],
      [0.17, -0.04, 0.315],
      [0.12, -0.07, 0.325],
      [0.21, -0.08, 0.295],
      [0.15, -0.02, 0.322],
    ],
    []
  );

  // Standing hipY=0.90 (soles at y=0.00); seated hipY=0.70 (soles flush at y=0.00!)
  const hipY = seated ? 0.70 : 0.90;
  const mouthHeight = 0.032 + speech * 0.042;

  return (
    <group position={position} rotation={rotation}>
      {/* UPPER BODY */}
      <group position={[0, hipY + breath, 0]} rotation={[torsoLeanX, 0, 0]}>
        {/* Bright Teal Hoodie Torso */}
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 0.72, 0.36]} />
          <meshStandardMaterial color="#1BA39C" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.11, 0.38]} />
          <meshStandardMaterial color="#158A84" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.19, 0.19]} castShadow>
          <boxGeometry args={[0.38, 0.18, 0.04]} />
          <meshStandardMaterial color="#17948E" roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 0.76, -0.03]} castShadow receiveShadow>
          <boxGeometry args={[0.50, 0.14, 0.38]} />
          <meshStandardMaterial color="#17948E" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 0.72, -0.22]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.22, 0.16]} />
          <meshStandardMaterial color="#21B5AE" roughness={0.86} flatShading />
        </mesh>
        {/* Crisp White Hoodie Drawstrings */}
        <mesh position={[-0.08, 0.54, 0.195]} castShadow>
          <boxGeometry args={[0.025, 0.24, 0.02]} />
          <meshStandardMaterial color="#F6F8FB" roughness={0.65} />
        </mesh>
        <mesh position={[0.08, 0.52, 0.195]} castShadow>
          <boxGeometry args={[0.025, 0.28, 0.02]} />
          <meshStandardMaterial color="#F6F8FB" roughness={0.65} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.10, 0.11, 0.14, 7]} />
          <meshStandardMaterial color="#D4966D" roughness={0.84} flatShading />
        </mesh>

        {/* BIG ROUND FACETED HEAD */}
        <group position={[0, 1.18, 0.02]} rotation={[headPitch, headYaw, headRoll]}>
          <mesh castShadow receiveShadow scale={[1.0, 0.96, 0.94]}>
            <icosahedronGeometry args={[0.35, 1]} />
            <meshStandardMaterial color="#E2A47A" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[-0.34, -0.02, 0]} castShadow>
            <boxGeometry args={[0.08, 0.13, 0.08]} />
            <meshStandardMaterial color="#D5976E" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[0.34, -0.02, 0]} castShadow>
            <boxGeometry args={[0.08, 0.13, 0.08]} />
            <meshStandardMaterial color="#D5976E" roughness={0.84} flatShading />
          </mesh>
          <mesh position={[0, -0.03, 0.34]} rotation={[0.2, 0, 0]} castShadow>
            <boxGeometry args={[0.07, 0.08, 0.09]} />
            <meshStandardMaterial color="#D59268" roughness={0.84} flatShading />
          </mesh>

          {/* Big White Cartoon Eyes + Black Pupils */}
          <group position={[-0.125, 0.06, 0.305]} scale={[1, eyeScaleY, 1]}>
            <mesh>
              <sphereGeometry args={[0.076, 10, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0.008, -0.004, 0.056]}>
              <sphereGeometry args={[0.038, 8, 8]} />
              <meshBasicMaterial color="#111318" />
            </mesh>
          </group>
          <group position={[0.125, 0.06, 0.305]} scale={[1, eyeScaleY, 1]}>
            <mesh>
              <sphereGeometry args={[0.076, 10, 8]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[-0.008, -0.004, 0.056]}>
              <sphereGeometry args={[0.038, 8, 8]} />
              <meshBasicMaterial color="#111318" />
            </mesh>
          </group>

          {/* Eyebrows */}
          <mesh position={[-0.13, 0.165, 0.31]} rotation={[0, 0, leftBrowZ]}>
            <boxGeometry args={[0.12, 0.028, 0.03]} />
            <meshStandardMaterial color="#18181B" roughness={0.9} />
          </mesh>
          <mesh position={[0.13, 0.165, 0.31]} rotation={[0, 0, rightBrowZ]}>
            <boxGeometry args={[0.12, 0.028, 0.03]} />
            <meshStandardMaterial color="#18181B" roughness={0.9} />
          </mesh>

          {/* Subtle Freckles */}
          {freckles.map(([fx, fy, fz], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <boxGeometry args={[0.018, 0.018, 0.012]} />
              <meshStandardMaterial color="#A36541" roughness={0.9} />
            </mesh>
          ))}

          {/* Fixed-geometry Mouth scaled cleanly (ZERO per-frame geometry reallocation!) */}
          <mesh position={[0, -0.145, 0.315]} scale={[1, mouthHeight, 1]}>
            <boxGeometry args={[0.115, 1, 0.025]} />
            <meshStandardMaterial color={speech > 0.2 ? "#3B1E1A" : "#F6F7FA"} roughness={0.6} />
          </mesh>
          {speech > 0.25 && (
            <mesh position={[0, -0.132, 0.328]}>
              <boxGeometry args={[0.095, 0.018, 0.012]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          )}

          {/* Chunky Faceted Black Curly Hair Cap */}
          <group>
            {hairPuffs.map(([hx, hy, hz, hr], idx) => (
              <mesh key={idx} position={[hx, hy, hz]} castShadow>
                <dodecahedronGeometry args={[hr, 0]} />
                <meshStandardMaterial color="#17171C" roughness={0.92} flatShading />
              </mesh>
            ))}
          </group>
        </group>

        {/* RIGHT ARM (-X, holds smartphone cleanly in hand with zero floating/clipping!) */}
        <group position={[-0.38, 0.64, 0]} rotation={rightArmRot}>
          <mesh position={[0, -0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.19, 0.46, 0.19]} />
            <meshStandardMaterial color="#1BA39C" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[-0.085, -0.20, 0.04]} castShadow>
            <boxGeometry args={[0.036, 0.38, 0.09]} />
            <meshStandardMaterial color="#68DCD5" roughness={0.8} flatShading />
          </mesh>
          <mesh position={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.17, 0.05, 0.17]} />
            <meshStandardMaterial color="#E6EFF2" roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.54, 0.02]} castShadow>
            <boxGeometry args={[0.16, 0.15, 0.17]} />
            <meshStandardMaterial color="#E2A47A" roughness={0.84} flatShading />
          </mesh>
          {/* Phone parented firmly INSIDE the mitten hand grip! */}
          {showPhone && (
            <Phone3D
              beatId={beatId}
              progress={progress}
              position={[0.0, -0.62, 0.10]}
              rotation={[1.45, 0.08, 0.06]}
              scale={1.06}
            />
          )}
        </group>

        {/* LEFT ARM (+X) */}
        <group position={[0.38, 0.64, 0]} rotation={leftArmRot}>
          <mesh position={[0, -0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.19, 0.46, 0.19]} />
            <meshStandardMaterial color="#1BA39C" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0.085, -0.20, 0.04]} castShadow>
            <boxGeometry args={[0.036, 0.38, 0.09]} />
            <meshStandardMaterial color="#68DCD5" roughness={0.8} flatShading />
          </mesh>
          <mesh position={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.17, 0.05, 0.17]} />
            <meshStandardMaterial color="#E6EFF2" roughness={0.84} />
          </mesh>
          <mesh position={[0, -0.54, 0.02]} castShadow>
            <boxGeometry args={[0.16, 0.15, 0.17]} />
            <meshStandardMaterial color="#E2A47A" roughness={0.84} flatShading />
          </mesh>
        </group>
      </group>

      {/* LOWER BODY (SOLES FLUSH AT y=0.00, WITH DETERMINISTIC WALK CYCLE ON B10!) */}
      {seated ? (
        <group position={[0, hipY, 0]}>
          {[-0.16, 0.16].map((lx, i) => (
            <group key={i} position={[lx, -0.02, 0.04]}>
              <mesh position={[0, 0, 0.22]} castShadow receiveShadow>
                <boxGeometry args={[0.21, 0.21, 0.48]} />
                <meshStandardMaterial color="#1D2740" roughness={0.88} flatShading />
              </mesh>
              <mesh position={[0, -0.32, 0.40]} castShadow receiveShadow>
                <boxGeometry args={[0.20, 0.56, 0.20]} />
                <meshStandardMaterial color="#192238" roughness={0.88} flatShading />
              </mesh>
              {/* Sneaker bottom: hipY(0.70) - 0.02 - 0.61 - 0.07 = 0.00 flush! */}
              <mesh position={[0, -0.61, 0.47]} castShadow receiveShadow>
                <boxGeometry args={[0.22, 0.14, 0.34]} />
                <meshStandardMaterial color="#F4F6FA" roughness={0.8} flatShading />
              </mesh>
            </group>
          ))}
        </group>
      ) : (
        <group position={[0, hipY + walkBob * 0.3, 0]}>
          {[
            { lx: -0.16, rotX: rightLegWalk },
            { lx: 0.16, rotX: leftLegWalk },
          ].map(({ lx, rotX }, i) => (
            <group key={i} position={[lx, 0, 0]} rotation={[rotX, 0, 0]}>
              <mesh position={[0, -0.40, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.22, 0.80, 0.22]} />
                <meshStandardMaterial color="#1D2740" roughness={0.88} flatShading />
              </mesh>
              <mesh position={[0, -0.83, 0.06]} castShadow receiveShadow>
                <boxGeometry args={[0.24, 0.14, 0.36]} />
                <meshStandardMaterial color="#F4F6FA" roughness={0.8} flatShading />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
