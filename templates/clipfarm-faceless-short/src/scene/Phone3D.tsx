import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { drawPhoneScreen } from "./textures";

/**
 * Procedural 3D Smartphone adapted from references/third-party/template-three/src/Phone.tsx
 * and RoundedBox.tsx, driven 100% deterministically by Remotion frame + beatId/progress
 * with synchronous CanvasTexture redraw (zero 1-frame useEffect lag) and clean GPU disposal.
 */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x, y + radius);
  shape.lineTo(x, y + height - radius);
  shape.quadraticCurveTo(x, y + height, x + radius, y + height);
  shape.lineTo(x + width - radius, y + height);
  shape.quadraticCurveTo(x + width, y + height, x + width, y + height - radius);
  shape.lineTo(x + width, y + radius);
  shape.quadraticCurveTo(x + width, y, x + width - radius, y);
  shape.lineTo(x + radius, y);
  shape.quadraticCurveTo(x, y, x, y + radius);
  return shape;
}

export const Phone3D: React.FC<{
  beatId: string;
  progress: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({ beatId, progress, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const bodyGeo = useMemo(() => {
    const shape = createRoundedRectShape(0.24, 0.44, 0.032);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      curveSegments: 6,
    });
    geo.center();
    return geo;
  }, []);

  const { canvas, ctx, texture } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 480;
    const context = c.getContext("2d")!;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas: c, ctx: context, texture: tex };
  }, []);

  // Synchronous frame-keyed redraw (zero 1-frame lag in headless Remotion workers!)
  drawPhoneScreen(ctx, beatId, progress);
  texture.needsUpdate = true;

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      texture.dispose();
    };
  }, [bodyGeo, texture, canvas]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Phone chassis */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#1E222B" roughness={0.65} metalness={0.15} flatShading />
      </mesh>
      {/* Code-drawn unlit screen slightly offset forward (+0.021) so zero z-fighting */}
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[0.205, 0.39]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
};
