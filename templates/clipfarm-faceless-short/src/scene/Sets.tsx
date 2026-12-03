import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mulberry32 } from "../data/timeline";
import { Avatar, AvatarMode } from "./Avatar";
import { Phone3D } from "./Phone3D";
import {
  createBannerTexture,
  createRugTexture,
  createSandTexture,
  createWoodTexture,
  drawClipfarmCardsMonitor,
  drawClipfarmTimeline,
  drawLaptopScreen,
  drawLongStreamMonitor,
  drawManualUploadMonitor,
  drawMisleadingBoard,
  drawPayoutMeterBoard,
  drawPostizCalendar,
  drawPostizPlatformsMonitor,
  drawVolumeBoard,
} from "./textures";

/**
 * Shared InstancedMesh pebbled sand floor — populated SYNCHRONOUSLY in useMemo,
 * excludes rug footprints so zero pebbles poke through rugs, and disposes instMesh cleanly!
 */
const PebbledSandGround: React.FC<{
  sandTex: THREE.CanvasTexture;
  size?: number;
  excludeRects?: [number, number, number, number][]; // [minX, maxX, minZ, maxZ]
}> = ({ sandTex, size = 38, excludeRects = [] }) => {
  const { instMesh, geo, mat } = useMemo(() => {
    const count = 170;
    const g = new THREE.DodecahedronGeometry(1, 0);
    const m = new THREE.MeshStandardMaterial({ roughness: 0.94, flatShading: true });
    const mesh = new THREE.InstancedMesh(g, m, count);
    mesh.receiveShadow = true;

    const rng = mulberry32(88421);
    const palette = ["#968C7D", "#AFA38F", "#787168", "#CCB99A", "#867F73"];
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    let placed = 0;
    let tries = 0;
    while (placed < count && tries < count * 8) {
      tries++;
      const x = (rng() - 0.5) * 14;
      const z = (rng() - 0.5) * 14;
      const inRug = excludeRects.some(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
      if (inRug) continue;
      const sx = 0.036 + rng() * 0.064;
      const sy = 0.015 + rng() * 0.022;
      const sz = 0.036 + rng() * 0.064;
      dummy.position.set(x, sy * 0.4, z);
      dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      col.set(palette[Math.floor(rng() * palette.length)]);
      mesh.setColorAt(placed, col);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return { instMesh: mesh, geo: g, mat: m };
  }, [excludeRects]);

  useEffect(() => {
    return () => {
      instMesh.dispose();
      geo.dispose();
      mat.dispose();
    };
  }, [instMesh, geo, mat]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial map={sandTex} roughness={0.95} metalness={0} />
      </mesh>
      <primitive object={instMesh} />
    </group>
  );
};

/** Reusable synchronous dynamic CanvasTexture screen mesh (zero 1-frame lag, auto-disposed) */
const DynamicScreen: React.FC<{
  width: number;
  height: number;
  canvasW: number;
  canvasH: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({ width, height, canvasW, canvasH, draw, position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  const { ctx, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = canvasW;
    c.height = canvasH;
    const context = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { ctx: context, texture: tex };
  }, [canvasW, canvasH]);

  draw(ctx);
  texture.needsUpdate = true;
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
};

const BambooPole: React.FC<{ position: [number, number, number]; height?: number; radius?: number; castShadow?: boolean }> = ({
  position,
  height = 4.4,
  radius = 0.07,
  castShadow = true,
}) => (
  <group position={position}>
    <mesh position={[0, height / 2, 0]} castShadow={castShadow} receiveShadow>
      <cylinderGeometry args={[radius * 0.94, radius, height, 8]} />
      <meshStandardMaterial color="#C89E58" roughness={0.84} flatShading />
    </mesh>
    {[0.9, 1.9, 2.9, 3.8].map((ry) =>
      ry < height ? (
        <mesh key={ry} position={[0, ry, 0]}>
          <cylinderGeometry args={[radius * 1.15, radius * 1.15, 0.05, 8]} />
          <meshStandardMaterial color="#9F7A40" roughness={0.88} flatShading />
        </mesh>
      ) : null
    )}
  </group>
);

const HangingBanner: React.FC<{
  texture: THREE.CanvasTexture;
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  frame: number;
  phase?: number;
  castShadow?: boolean;
}> = ({ texture, position, rotationY = 0, width = 1.35, height = 2.6, frame, phase = 0, castShadow = true }) => {
  const sway = Math.sin(frame * 0.045 + phase) * 0.032;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow={castShadow}>
        <cylinderGeometry args={[0.036, 0.036, width + 0.28, 7]} />
        <meshStandardMaterial color="#B58C4C" roughness={0.86} flatShading />
      </mesh>
      <group rotation={[sway, 0, 0]}>
        <mesh position={[0, -height / 2 - 0.02, 0]} castShadow={castShadow} receiveShadow>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial map={texture} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

const PottedShrub: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.26, 0.19, 0.48, 7]} />
      <meshStandardMaterial color="#C8603B" roughness={0.88} flatShading />
    </mesh>
    <mesh position={[0, 0.48, 0]} castShadow>
      <cylinderGeometry args={[0.29, 0.27, 0.08, 7]} />
      <meshStandardMaterial color="#AE4E2C" roughness={0.88} flatShading />
    </mesh>
    <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color="#349B4C" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0.16, 0.86, 0.08]} castShadow>
      <dodecahedronGeometry args={[0.22, 0]} />
      <meshStandardMaterial color="#42B259" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[-0.15, 0.70, -0.06]} castShadow>
      <dodecahedronGeometry args={[0.20, 0]} />
      <meshStandardMaterial color="#2A843F" roughness={0.86} flatShading />
    </mesh>
  </group>
);

const DistantPalm: React.FC<{ position: [number, number, number]; scale?: number; rotationY?: number }> = ({
  position,
  scale = 1,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
    <mesh position={[0, 1.8, 0]} rotation={[0.08, 0, 0.05]}>
      <cylinderGeometry args={[0.10, 0.20, 3.6, 6]} />
      <meshStandardMaterial color="#9C7046" roughness={0.9} flatShading />
    </mesh>
    {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, i) => (
      <mesh
        key={i}
        position={[Math.cos(ang) * 0.72, 3.55, Math.sin(ang) * 0.72]}
        rotation={[0.45, -ang, 0]}
      >
        <boxGeometry args={[1.35, 0.08, 0.36]} />
        <meshStandardMaterial color={i % 2 === 0 ? "#349A4A" : "#44B058"} roughness={0.86} flatShading />
      </mesh>
    ))}
  </group>
);

function useWorldTextures() {
  const texs = useMemo(
    () => ({
      yellowLeaf: createBannerTexture("yellow_leaf"),
      creamLeaf: createBannerTexture("cream_leaf"),
      greenFish: createBannerTexture("green_fish"),
      pinkLeaf: createBannerTexture("pink_leaf"),
      canopyDots: createBannerTexture("canopy_dots"),
      sand: createSandTexture(),
      woodTable: createWoodTexture("#A57446", "#6D4A27"),
      woodDeck: createWoodTexture("#D5A46F", "#9E7244"),
      rugRed: createRugTexture("#C64254", "#F2D15E"),
      rugGold: createRugTexture("#DDB150", "#9B3340"),
    }),
    []
  );
  useEffect(() => () => Object.values(texs).forEach((t) => t.dispose()), [texs]);
  return texs;
}

// ============================================================================
// SET A: SUNNY MARKET STALL (Beats B01, B02, B11)
// ============================================================================
export const MarketStallSet: React.FC<{ frame: number; fps: number; beatId: string; progress: number }> = ({
  frame,
  fps,
  beatId,
  progress,
}) => {
  const texs = useWorldTextures();
  const excludeRects = useMemo<[number, number, number, number][]>(
    () => [
      [-1.05, 1.85, -1.35, 0.35],
      [-2.75, -0.15, -1.95, -0.45],
    ],
    []
  );
  const laptopAngle = beatId === "B02" ? 0.58 : beatId === "B11" ? 0.48 : 0.32;

  return (
    <group>
      <PebbledSandGround sandTex={texs.sand} excludeRects={excludeRects} />

      {/* Distinct y heights (0.012 vs 0.018) -> ZERO rug z-fighting! */}
      <mesh position={[0.4, 0.018, -0.5]} rotation={[-Math.PI / 2, 0, 0.05]} receiveShadow>
        <planeGeometry args={[2.8, 1.5]} />
        <meshStandardMaterial map={texs.rugRed} roughness={0.94} />
      </mesh>
      <mesh position={[-1.45, 0.012, -1.2]} rotation={[-Math.PI / 2, 0, -0.05]} receiveShadow>
        <planeGeometry args={[2.4, 1.3]} />
        <meshStandardMaterial map={texs.rugGold} roughness={0.94} />
      </mesh>

      {/* Bamboo Canopy Structure & Yellow Patterned Awning (framing top edge like ref!) */}
      <BambooPole position={[-2.2, 0, 1.45]} height={4.4} />
      <BambooPole position={[1.95, 0, 1.45]} height={4.4} />
      <BambooPole position={[-2.2, 0, -2.0]} height={3.8} />
      <BambooPole position={[2.0, 0, -2.0]} height={3.8} />
      <mesh position={[-0.1, 4.02, 1.45]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 4.6, 8]} />
        <meshStandardMaterial color="#BF9550" roughness={0.84} flatShading />
      </mesh>
      <mesh position={[-0.1, 3.45, -2.0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.054, 0.054, 4.6, 8]} />
        <meshStandardMaterial color="#BF9550" roughness={0.84} flatShading />
      </mesh>
      <mesh position={[-0.1, 3.74, -0.3]} rotation={[-Math.PI / 2 + 0.18, 0, 0]} castShadow receiveShadow>
        <planeGeometry args={[4.4, 3.5]} />
        <meshStandardMaterial map={texs.canopyDots} side={THREE.DoubleSide} roughness={0.88} />
      </mesh>

      {/* Colorful Hanging Banners Behind Stall */}
      <HangingBanner texture={texs.creamLeaf} position={[0.0, 3.48, -1.75]} width={1.4} height={2.6} frame={frame} phase={0.2} />
      <HangingBanner texture={texs.yellowLeaf} position={[1.58, 3.55, -1.4]} rotationY={-0.12} width={1.4} height={2.65} frame={frame} phase={1.4} />
      <HangingBanner texture={texs.pinkLeaf} position={[-1.68, 3.4, -1.55]} rotationY={0.14} width={1.25} height={2.5} frame={frame} phase={2.1} />
      <HangingBanner texture={texs.greenFish} position={[1.15, 3.3, -3.5]} width={1.35} height={2.5} frame={frame} phase={0.9} castShadow={false} />
      <HangingBanner texture={texs.creamLeaf} position={[-1.15, 3.25, -3.7]} width={1.3} height={2.4} frame={frame} phase={2.8} castShadow={false} />
      <BambooPole position={[-3.1, 0, -3.5]} height={4.0} castShadow={false} />
      <BambooPole position={[3.1, 0, -3.2]} height={4.0} castShadow={false} />

      {/* Wooden Market Stall Table */}
      <group position={[0.0, 0, 0.74]}>
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.11, 0.88]} />
          <meshStandardMaterial map={texs.woodTable} roughness={0.88} flatShading />
        </mesh>
        {[-1.0, 1.0].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh position={[0, 0.46, 0]} rotation={[0.32, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.10, 1.02, 0.10]} />
              <meshStandardMaterial color="#805630" roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, 0.46, 0]} rotation={[-0.32, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.10, 1.02, 0.10]} />
              <meshStandardMaterial color="#805630" roughness={0.9} flatShading />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[2.0, 0.08, 0.08]} />
          <meshStandardMaterial color="#704B28" roughness={0.9} />
        </mesh>

        {/* Laptop positioned cleanly LEFT (x=-0.88) so avatar's raised phone NEVER clips it! */}
        <group position={[-0.88, 1.02, 0.02]} rotation={[0, laptopAngle, 0]}>
          <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.04, 0.42]} />
            <meshStandardMaterial color="#9BA3B0" roughness={0.74} flatShading />
          </mesh>
          <mesh position={[0, 0.043, 0.04]}>
            <boxGeometry args={[0.50, 0.01, 0.22]} />
            <meshStandardMaterial color="#3A414E" roughness={0.84} />
          </mesh>
          <group position={[0, 0.04, -0.19]} rotation={[-0.22, 0, 0]}>
            <mesh position={[0, 0.21, 0]} castShadow>
              <boxGeometry args={[0.62, 0.42, 0.035]} />
              <meshStandardMaterial color="#8C94A2" roughness={0.74} flatShading />
            </mesh>
            <DynamicScreen
              width={0.54}
              height={0.34}
              canvasW={384}
              canvasH={256}
              position={[0, 0.21, 0.021]}
              draw={(ctx) => drawLaptopScreen(ctx, beatId, progress)}
            />
          </group>
        </group>
      </group>

      {/* Woven Wicker Stool under Avatar */}
      <mesh position={[0.24, 0.32, -0.04]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.32, 0.64, 9]} />
        <meshStandardMaterial color="#C89E5C" roughness={0.9} flatShading />
      </mesh>

      <Avatar
        frame={frame}
        fps={fps}
        beatId={beatId}
        progress={progress}
        mode="seated_hold_phone"
        position={[0.24, 0, -0.04]}
        rotation={[0, -0.12, 0]}
      />
    </group>
  );
};

// ============================================================================
// SET B: COURTYARD BILLBOARD PLAZA (Beats B03, B04, B05)
// ============================================================================
export const CourtyardBillboardSet: React.FC<{ frame: number; fps: number; beatId: string; progress: number }> = ({
  frame,
  fps,
  beatId,
  progress,
}) => {
  const texs = useWorldTextures();
  const excludeRects = useMemo<[number, number, number, number][]>(() => [[-2.1, 1.3, -0.6, 1.2]], []);

  return (
    <group>
      <PebbledSandGround sandTex={texs.sand} excludeRects={excludeRects} />

      <mesh position={[-0.4, 0.016, 0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.2, 1.6]} />
        <meshStandardMaterial map={texs.rugRed} roughness={0.94} />
      </mesh>

      {/* Sunny Market Banners & Canopy in Background */}
      <BambooPole position={[-2.4, 0, -1.9]} height={4.5} />
      <BambooPole position={[-0.2, 0, -1.9]} height={4.5} />
      <HangingBanner texture={texs.yellowLeaf} position={[-1.3, 3.75, -1.9]} width={1.5} height={2.6} frame={frame} phase={0.5} />
      <HangingBanner texture={texs.pinkLeaf} position={[-2.95, 3.45, -2.9]} width={1.3} height={2.4} frame={frame} phase={1.8} castShadow={false} />
      <HangingBanner texture={texs.greenFish} position={[2.8, 3.35, -3.5]} width={1.35} height={2.4} frame={frame} phase={2.4} castShadow={false} />

      <PottedShrub position={[-2.25, 0, -0.65]} scale={1.05} />
      <PottedShrub position={[2.35, 0, -0.85]} scale={1.0} />

      {/* Wooden Courtyard Bench */}
      <group position={[-0.90, 0, -0.05]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.52, 0.10, 0.62]} />
          <meshStandardMaterial map={texs.woodTable} roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 1.00, -0.27]} rotation={[-0.12, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.52, 0.38, 0.08]} />
          <meshStandardMaterial map={texs.woodTable} roughness={0.88} flatShading />
        </mesh>
        {[-0.62, 0.62].map((bx, i) => (
          <mesh key={i} position={[bx, 0.31, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.12, 0.62, 0.56]} />
            <meshStandardMaterial color="#805630" roughness={0.9} flatShading />
          </mesh>
        ))}
      </group>

      {/* Large Sunlit Timber Display Board positioned strictly inside x=8..84% & below top 25% */}
      <group position={[0.68, 0, -0.22]} rotation={[0, -0.14, 0]}>
        <mesh position={[-0.64, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.11, 1.70, 0.11]} />
          <meshStandardMaterial color="#BC9050" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0.64, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.11, 1.70, 0.11]} />
          <meshStandardMaterial color="#BC9050" roughness={0.86} flatShading />
        </mesh>
        <mesh position={[0, 1.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.44, 1.92, 0.14]} />
          <meshStandardMaterial color="#C89B58" roughness={0.84} flatShading />
        </mesh>
        <DynamicScreen
          width={1.26}
          height={1.72}
          canvasW={512}
          canvasH={680}
          position={[0, 1.74, 0.078]}
          draw={(ctx) => {
            if (beatId === "B03") drawPayoutMeterBoard(ctx, progress);
            else if (beatId === "B04") drawMisleadingBoard(ctx, progress);
            else drawVolumeBoard(ctx, progress);
          }}
        />
      </group>

      {/* Beat 5 Extra 3D Prop: Floating Low-Poly Vertical Clip Tiles cleanly inside left frustum */}
      {beatId === "B05" &&
        [0, 1, 2, 3].map((i) => {
          const appear = Math.max(0, Math.min(1, (progress - i * 0.14) * 4.5));
          const colors = ["#FFE14D", "#25F4EE", "#22C55E", "#C084FC"];
          return appear > 0.01 ? (
            <mesh
              key={i}
              position={[-1.42 + (i % 2) * 0.22, 1.05 + i * 0.28 + Math.sin(frame * 0.1 + i) * 0.04, 0.55]}
              rotation={[0, 0.26, (i % 2 === 0 ? -1 : 1) * 0.08]}
              scale={[appear, appear, appear]}
              castShadow
            >
              <boxGeometry args={[0.24, 0.38, 0.04]} />
              <meshStandardMaterial color={colors[i]} roughness={0.75} flatShading />
            </mesh>
          ) : null;
        })}

      <Avatar
        frame={frame}
        fps={fps}
        beatId={beatId}
        progress={progress}
        mode="bench_point_board"
        position={[-0.84, 0, -0.02]}
        rotation={[0, 0.16, 0]}
      />
    </group>
  );
};

// ============================================================================
// SET C: SUNLIT TIMBER EDITING PORCH (Beats B06, B07, B08, B09)
// Desk & Dual Monitors cleanly on LEFT, Avatar cleanly on RIGHT with ZERO occlusion!
// ============================================================================
export const EditingPorchSet: React.FC<{ frame: number; fps: number; beatId: string; progress: number }> = ({
  frame,
  fps,
  beatId,
  progress,
}) => {
  const texs = useWorldTextures();
  const mode: AvatarMode =
    beatId === "B06"
      ? "desk_type_tired"
      : beatId === "B07"
      ? "desk_clipfarm"
      : beatId === "B08"
      ? "desk_overwhelmed"
      : "desk_relaxed";

  // On B06, avatar sits right beside keyboard; on B07 shift slightly right so phone clears Right Monitor cleanly!
  const avatarPos: [number, number, number] =
    beatId === "B06" ? [0.64, 0, 0.26] : beatId === "B07" ? [1.04, 0, 0.34] : [0.88, 0, 0.32];
  const avatarRotY = beatId === "B06" ? -0.82 : beatId === "B08" ? -0.45 : -0.24;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial map={texs.woodDeck} roughness={0.88} />
      </mesh>
      <mesh position={[0, -0.5, -11]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[46, 20]} />
        <meshStandardMaterial map={texs.sand} roughness={0.95} />
      </mesh>

      {/* Bamboo Porch Railing */}
      {[-3.4, -2.2, -1.0, 0.2, 1.4, 2.6].map((px, i) => (
        <BambooPole key={i} position={[px, 0, -2.35]} height={1.35} radius={0.055} />
      ))}
      <mesh position={[-0.4, 1.25, -2.35]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 7.2, 8]} />
        <meshStandardMaterial color="#C89E58" roughness={0.84} flatShading />
      </mesh>
      <mesh position={[-0.4, 0.65, -2.35]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 7.2, 8]} />
        <meshStandardMaterial color="#B58C4A" roughness={0.84} flatShading />
      </mesh>

      <DistantPalm position={[-3.0, -0.4, -5.8]} scale={1.15} rotationY={0.4} />
      <DistantPalm position={[0.1, -0.4, -6.5]} scale={1.0} rotationY={1.5} />
      <DistantPalm position={[2.8, -0.4, -5.6]} scale={1.08} rotationY={2.4} />

      {/* Colorful Hanging Banners framing right edge */}
      <BambooPole position={[2.55, 0, -1.6]} height={4.3} />
      <HangingBanner texture={texs.creamLeaf} position={[2.15, 3.6, -1.55]} rotationY={-0.25} width={1.15} height={2.3} frame={frame} phase={0.7} />
      <HangingBanner texture={texs.pinkLeaf} position={[3.15, 3.45, -2.1]} rotationY={-0.35} width={1.1} height={2.2} frame={frame} phase={1.6} castShadow={false} />

      {/* Wide Timber Editing Desk on LEFT (-X) */}
      <group position={[-0.64, 0, -0.10]} rotation={[0, 0.14, 0]}>
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.11, 0.94]} />
          <meshStandardMaterial map={texs.woodTable} roughness={0.86} flatShading />
        </mesh>
        {[-0.88, 0.88].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            <mesh position={[0, 0.47, 0]} rotation={[0.26, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.10, 1.0, 0.10]} />
              <meshStandardMaterial color="#805630" roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, 0.47, 0]} rotation={[-0.26, 0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.10, 1.0, 0.10]} />
              <meshStandardMaterial color="#805630" roughness={0.9} flatShading />
            </mesh>
          </group>
        ))}

        {/* Keyboard positioned directly under avatar's B06 typing hands */}
        <mesh position={[0.72, 1.035, 0.22]} rotation={[0, -0.58, 0]} castShadow>
          <boxGeometry args={[0.54, 0.04, 0.22]} />
          <meshStandardMaterial color="#707B8C" roughness={0.8} flatShading />
        </mesh>

        {/* Propped Desk Smartphone on B06 placed cleanly inside left safe margin (zero edge crop!) */}
        {beatId === "B06" && (
          <Phone3D
            beatId={beatId}
            progress={progress}
            position={[-0.25, 1.18, 0.34]}
            rotation={[-0.22, 0.28, 0]}
            scale={0.86}
          />
        )}

        {/* COMPLEMENTARY DUAL MONITORS (never cloned textures!) */}
        <group position={[-0.50, 1.54, -0.22]} rotation={[0, 0.14, 0]}>
          <mesh position={[0, -0.38, 0]} castShadow>
            <boxGeometry args={[0.13, 0.30, 0.11]} />
            <meshStandardMaterial color="#717B8C" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[0, -0.50, 0]} castShadow>
            <boxGeometry args={[0.38, 0.05, 0.24]} />
            <meshStandardMaterial color="#616A7A" roughness={0.78} flatShading />
          </mesh>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.66, 0.11]} />
            <meshStandardMaterial color="#8993A5" roughness={0.76} flatShading />
          </mesh>
          <DynamicScreen
            width={0.86}
            height={0.54}
            canvasW={512}
            canvasH={320}
            position={[0, 0, 0.064]}
            draw={(ctx) => {
              if (beatId === "B06") drawLongStreamMonitor(ctx, progress, false);
              else if (beatId === "B07") drawClipfarmTimeline(ctx, progress, false);
              else if (beatId === "B08") drawManualUploadMonitor(ctx, progress, false);
              else drawPostizPlatformsMonitor(ctx, progress, false);
            }}
          />
        </group>

        <group position={[0.52, 1.54, -0.24]} rotation={[0, -0.10, 0]}>
          <mesh position={[0, -0.38, 0]} castShadow>
            <boxGeometry args={[0.13, 0.30, 0.11]} />
            <meshStandardMaterial color="#717B8C" roughness={0.78} flatShading />
          </mesh>
          <mesh position={[0, -0.50, 0]} castShadow>
            <boxGeometry args={[0.38, 0.05, 0.24]} />
            <meshStandardMaterial color="#616A7A" roughness={0.78} flatShading />
          </mesh>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.66, 0.11]} />
            <meshStandardMaterial color="#8993A5" roughness={0.76} flatShading />
          </mesh>
          <DynamicScreen
            width={0.86}
            height={0.54}
            canvasW={512}
            canvasH={320}
            position={[0, 0, 0.064]}
            draw={(ctx) => {
              if (beatId === "B06") drawLongStreamMonitor(ctx, progress, true);
              else if (beatId === "B07") drawClipfarmCardsMonitor(ctx, progress);
              else if (beatId === "B08") drawManualUploadMonitor(ctx, progress, true);
              else drawPostizPlatformsMonitor(ctx, progress, true);
            }}
          />
        </group>

        {/* Beat 8 Red Manual-Upload Trays stacked LOW on front-left of desk (strictly below monitor bezels!) */}
        {beatId === "B08" &&
          [0, 1, 2].map((k) => {
            const visible = progress > k * 0.20;
            return visible ? (
              <mesh key={k} position={[-0.78, 1.05 + k * 0.085, 0.30]} rotation={[0, k * 0.14, 0]} castShadow>
                <boxGeometry args={[0.34, 0.065, 0.24]} />
                <meshStandardMaterial color={k % 2 === 0 ? "#FE2C55" : "#F59E0B"} roughness={0.8} flatShading />
              </mesh>
            ) : null;
          })}
      </group>

      {/* Dedicated Hero Wall Board for B07 (Clipfarm) & B09 (Postiz Calendar), positioned cleanly ABOVE monitors & BELOW Top Title! */}
      {(beatId === "B07" || beatId === "B09") && (
        <group position={[-0.58, 0, -1.65]} rotation={[0, 0.12, 0]}>
          <mesh position={[-0.76, 1.4, 0]} castShadow>
            <boxGeometry args={[0.11, 2.8, 0.11]} />
            <meshStandardMaterial color="#BC9050" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0.76, 1.4, 0]} castShadow>
            <boxGeometry args={[0.11, 2.8, 0.11]} />
            <meshStandardMaterial color="#BC9050" roughness={0.86} flatShading />
          </mesh>
          <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.74, 1.48, 0.14]} />
            <meshStandardMaterial color="#C89B58" roughness={0.84} flatShading />
          </mesh>
          <DynamicScreen
            width={1.56}
            height={1.30}
            canvasW={640}
            canvasH={560}
            position={[0, 2.75, 0.078]}
            draw={(ctx) =>
              beatId === "B09" ? drawPostizCalendar(ctx, progress) : drawClipfarmTimeline(ctx, progress, true)
            }
          />
        </group>
      )}

      {/* Wooden Stool under Avatar */}
      <group position={avatarPos}>
        <mesh position={[0, 0.60, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.29, 0.09, 9]} />
          <meshStandardMaterial map={texs.woodTable} roughness={0.88} flatShading />
        </mesh>
        {[-0.19, 0.19].map((sx, i) =>
          [-0.19, 0.19].map((sz, j) => (
            <mesh key={`${i}-${j}`} position={[sx, 0.30, sz]} castShadow>
              <boxGeometry args={[0.07, 0.60, 0.07]} />
              <meshStandardMaterial color="#805630" roughness={0.9} />
            </mesh>
          ))
        )}
      </group>

      <Avatar
        frame={frame}
        fps={fps}
        beatId={beatId}
        progress={progress}
        mode={mode}
        position={avatarPos}
        rotation={[0, avatarRotY, 0]}
        showPhone={beatId !== "B06"}
      />
    </group>
  );
};

// ============================================================================
// SET D: ROOFTOP MARKET OVERLOOK (Beats B10 Stack Pan, B12 Rich Boardwalk Vista)
// ============================================================================
export const RooftopOverlookSet: React.FC<{ frame: number; fps: number; beatId: string; progress: number }> = ({
  frame,
  fps,
  beatId,
  progress,
}) => {
  const texs = useWorldTextures();

  return (
    <group>
      {/* Bright Sunlit Wooden Rooftop Terrace */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 14]} />
        <meshStandardMaterial map={texs.woodDeck} roughness={0.86} />
      </mesh>
      {/* Market plaza below */}
      <mesh position={[0, -2.2, -10]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[56, 30]} />
        <meshStandardMaterial map={texs.sand} roughness={0.95} />
      </mesh>

      {/* Timber Terrace Railing */}
      <mesh position={[0, 1.12, -1.6]} castShadow receiveShadow>
        <boxGeometry args={[16, 0.12, 0.14]} />
        <meshStandardMaterial color="#B5844A" roughness={0.86} flatShading />
      </mesh>
      <mesh position={[0, 0.56, -1.6]} castShadow>
        <boxGeometry args={[16, 0.08, 0.10]} />
        <meshStandardMaterial color="#9E713F" roughness={0.86} flatShading />
      </mesh>
      {[-6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6].map((rx, i) => (
        <mesh key={i} position={[rx, 0.58, -1.6]} castShadow receiveShadow>
          <boxGeometry args={[0.13, 1.16, 0.13]} />
          <meshStandardMaterial color="#A87A44" roughness={0.88} flatShading />
        </mesh>
      ))}

      {/* Colorful Market Awnings & Banners Below Terrace (rich vista for B10 & B12!) */}
      {[
        { x: -4.6, z: -4.8, tex: texs.pinkLeaf },
        { x: -2.2, z: -4.4, tex: texs.yellowLeaf },
        { x: 0.2, z: -5.0, tex: texs.greenFish },
        { x: 2.6, z: -4.5, tex: texs.creamLeaf },
        { x: 5.0, z: -4.9, tex: texs.pinkLeaf },
      ].map((m, idx) => (
        <group key={idx} position={[m.x, -1.4, m.z]}>
          <BambooPole position={[-0.95, 0, 0]} height={3.8} castShadow={false} />
          <BambooPole position={[0.95, 0, 0]} height={3.8} castShadow={false} />
          <mesh position={[0, 3.6, 0]} rotation={[-Math.PI / 2 + 0.2, 0, 0]}>
            <planeGeometry args={[2.3, 1.8]} />
            <meshStandardMaterial map={texs.canopyDots} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
          <HangingBanner texture={m.tex} position={[0, 3.35, -0.55]} width={1.35} height={2.4} frame={frame} phase={idx} castShadow={false} />
        </group>
      ))}
      <DistantPalm position={[-5.6, -2.2, -8.2]} scale={1.18} />
      <DistantPalm position={[5.6, -2.2, -8.4]} scale={1.12} rotationY={1.8} />

      {/* Beat 12 Rich Boardwalk Framing Props (potted shrubs + corner wood posts, clear of center end card!) */}
      {beatId === "B12" && (
        <group>
          <PottedShrub position={[-1.65, 0, -0.9]} scale={1.05} />
          <PottedShrub position={[1.65, 0, -0.9]} scale={1.05} />
          <mesh position={[-1.35, 0.016, 0.35]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow>
            <planeGeometry args={[1.6, 0.9]} />
            <meshStandardMaterial map={texs.rugGold} roughness={0.94} />
          </mesh>
        </group>
      )}

      {/* Beat 10: 3 UNIFIED ELEVATED WOODEN SIGNBOARD STATIONS spaced widely at -5.2, 0, +5.2
          so ZERO neighboring board ever peeks cropped at left/right frame edges! */}
      {beatId === "B10" && (
        <group>
          {[
            { x: -5.2, kind: "clipfarm" as const },
            { x: 0.0, kind: "postiz" as const },
            { x: 5.2, kind: "rewards" as const },
          ].map((st, idx) => (
            <group key={idx} position={[st.x, 0, -1.05]}>
              <mesh position={[-0.64, 1.48, 0]} castShadow>
                <boxGeometry args={[0.11, 2.96, 0.11]} />
                <meshStandardMaterial color="#BC9050" roughness={0.86} flatShading />
              </mesh>
              <mesh position={[0.64, 1.48, 0]} castShadow>
                <boxGeometry args={[0.11, 2.96, 0.11]} />
                <meshStandardMaterial color="#BC9050" roughness={0.86} flatShading />
              </mesh>
              <mesh position={[0, 2.66, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.46, 1.64, 0.14]} />
                <meshStandardMaterial color="#C89B58" roughness={0.84} flatShading />
              </mesh>
              <DynamicScreen
                width={1.28}
                height={1.46}
                canvasW={512}
                canvasH={580}
                position={[0, 2.66, 0.078]}
                draw={(ctx) => {
                  if (st.kind === "clipfarm") drawClipfarmTimeline(ctx, progress, true);
                  else if (st.kind === "postiz") drawPostizCalendar(ctx, progress);
                  else drawPayoutMeterBoard(ctx, progress);
                }}
              />
            </group>
          ))}
        </group>
      )}

      {/* Avatar: Real deterministic eased walk cycle cleanly offset LEFT of active station in B10; waving in B12 */}
      <Avatar
        frame={frame}
        fps={fps}
        beatId={beatId}
        progress={progress}
        mode={beatId === "B12" ? "stand_wave" : "stand_walk_present"}
        position={
          beatId === "B12"
            ? [-0.12, 0, 0.25]
            : [
                -6.12 +
                  (progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2) * 10.4,
                0,
                0.75,
              ]
        }
        rotation={[0, beatId === "B12" ? 0.22 : 0.28, 0]}
      />
    </group>
  );
};
