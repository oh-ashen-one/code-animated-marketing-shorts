import * as THREE from "three";
import { mulberry32 } from "../data/timeline";

function makeTex(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/** Procedural flat-painted botanical leaf & dot banner matching lowpoly-faceless-explainer-ref.jpg */
export function createBannerTexture(
  variant: "yellow_leaf" | "cream_leaf" | "green_fish" | "pink_leaf" | "canopy_dots"
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d")!;

  const drawLeaf = (x: number, y: number, w: number, h: number, fill: string, vein: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.5);
    ctx.quadraticCurveTo(w * 0.65, -h * 0.1, 0, h * 0.5);
    ctx.quadraticCurveTo(-w * 0.65, -h * 0.1, 0, -h * 0.5);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = vein;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.44);
    ctx.lineTo(0, h * 0.44);
    ctx.stroke();
    for (let k = -2; k <= 2; k++) {
      const yy = k * h * 0.13;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(w * 0.28, yy - h * 0.08);
      ctx.moveTo(0, yy);
      ctx.lineTo(-w * 0.28, yy - h * 0.08);
      ctx.stroke();
    }
    ctx.restore();
  };

  if (variant === "yellow_leaf") {
    ctx.fillStyle = "#E6C647";
    ctx.fillRect(0, 0, 512, 1024);
    // Decorative top/bottom purple bands
    ctx.fillStyle = "#48194B";
    ctx.fillRect(0, 18, 512, 12);
    ctx.fillRect(0, 990, 512, 12);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 3; col++) {
        const cx = 86 + col * 170;
        const cy = 150 + r * 220 + (col % 2 === 1 ? 45 : 0);
        drawLeaf(cx, cy, 86, 140, "#75224E", "#2C0E34");
        ctx.fillStyle = "#2C0E34";
        ctx.beginPath();
        ctx.arc(cx + 84, cy - 30, 8, 0, Math.PI * 2);
        ctx.arc(cx + 84, cy + 50, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (variant === "cream_leaf") {
    ctx.fillStyle = "#EAE3D5";
    ctx.fillRect(0, 0, 512, 1024);
    ctx.strokeStyle = "#3A2246";
    ctx.lineWidth = 6;
    for (let r = 0; r < 3; r++) {
      const baseY = 260 + r * 290;
      ctx.beginPath();
      ctx.arc(128, baseY, 128, Math.PI, 0);
      ctx.arc(384, baseY, 128, Math.PI, 0);
      ctx.stroke();
      drawLeaf(128, baseY - 95, 96, 155, "#832557", "#2B1136");
      drawLeaf(384, baseY - 95, 96, 155, "#832557", "#2B1136");
    }
  } else if (variant === "green_fish") {
    ctx.fillStyle = "#2E8446";
    ctx.fillRect(0, 0, 512, 1024);
    ctx.strokeStyle = "#E8E3C7";
    ctx.lineWidth = 6;
    for (let r = 0; r < 6; r++) {
      const y = 95 + r * 165;
      ctx.beginPath();
      ctx.moveTo(0, y - 48);
      ctx.lineTo(512, y - 48);
      ctx.stroke();
      for (let col = 0; col < 2; col++) {
        const fx = 130 + col * 250;
        ctx.fillStyle = "#DCE0B5";
        ctx.beginPath();
        ctx.ellipse(fx, y, 66, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx + 56, y);
        ctx.lineTo(fx + 96, y - 24);
        ctx.lineTo(fx + 96, y + 24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#2E8446";
        ctx.beginPath();
        ctx.arc(fx - 36, y - 4, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (variant === "pink_leaf") {
    ctx.fillStyle = "#CF4A7D";
    ctx.fillRect(0, 0, 512, 1024);
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 3; col++) {
        const cx = 86 + col * 170;
        const cy = 110 + r * 195 + (col % 2 ? 35 : 0);
        drawLeaf(cx, cy, 70, 118, "#8B2449", "#461126");
        ctx.fillStyle = "#F5D76E";
        ctx.beginPath();
        ctx.arc(cx, cy + 78, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // canopy_dots (yellow overhead awning with crimson teardrop motifs & star border)
    c.width = 1024;
    c.height = 512;
    ctx.fillStyle = "#EAC948";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.fillStyle = "#2D1533";
    ctx.fillRect(0, 14, 1024, 10);
    ctx.fillRect(0, 488, 1024, 10);
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 6; col++) {
        const cx = 90 + col * 168 + (r % 2 ? 55 : 0);
        const cy = 105 + r * 150;
        ctx.fillStyle = "#C62828";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 42, 30, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#2B0E2A";
        ctx.stroke();
        ctx.fillStyle = "#2B0E2A";
        ctx.beginPath();
        ctx.arc(cx + 8, cy, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return makeTex(c);
}

/** Sandy ground with bright sunlit warm grain & pebble flecks */
export function createSandTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#EAD6B0";
  ctx.fillRect(0, 0, 512, 512);
  const rng = mulberry32(4201);
  for (let i = 0; i < 1600; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rad = 1 + rng() * 3.2;
    ctx.fillStyle = rng() > 0.5 ? "rgba(196,170,130,0.42)" : "rgba(250,240,215,0.5)";
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 160; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.fillStyle = rng() > 0.4 ? "#999081" : "#7D766D";
    ctx.beginPath();
    ctx.ellipse(x, y, 2.5 + rng() * 3.5, 2 + rng() * 2.5, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return makeTex(c, 5, 5);
}

/** Flat-painted warm wood planks texture */
export function createWoodTexture(base = "#8E633A", seam = "#5B3B1E"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  const rng = mulberry32(991);
  for (let p = 0; p < 6; p++) {
    const y = p * (512 / 6);
    ctx.fillStyle = p % 2 === 0 ? "rgba(255,235,205,0.06)" : "rgba(40,20,5,0.06)";
    ctx.fillRect(0, y, 512, 512 / 6);
    ctx.fillStyle = seam;
    ctx.fillRect(0, y, 512, 5);
    for (let g = 0; g < 10; g++) {
      ctx.fillStyle = "rgba(70,42,18,0.12)";
      ctx.fillRect(0, y + 10 + rng() * 68, 512, 2 + rng() * 2);
    }
  }
  return makeTex(c);
}

/** Market woven rug texture */
export function createRugTexture(primary = "#B83B4B", accent = "#E9C756"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, 472, 216);
  ctx.fillStyle = accent;
  for (let i = 0; i < 4; i++) {
    const cx = 100 + i * 104;
    ctx.beginPath();
    ctx.moveTo(cx, 72);
    ctx.lineTo(cx + 38, 128);
    ctx.lineTo(cx, 184);
    ctx.lineTo(cx - 38, 128);
    ctx.closePath();
    ctx.fill();
  }
  return makeTex(c);
}

// ============================================================================
// SYNCHRONOUS CODE-DRAWN 2D UI RENDERERS (Phone, Laptop, Monitors, 3D Boards)
// Drawn synchronously for current frame into persistent CanvasTextures (zero lag)
// ============================================================================

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Held 3D smartphone screen: ONE bold oversized icon + 1 word max (zero micro-text!) */
export function drawPhoneScreen(ctx: CanvasRenderingContext2D, beatId: string, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#10141D";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#1E2534";
  roundRectPath(ctx, W * 0.3, 18, W * 0.4, 14, 7);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (beatId === "B01") {
    ctx.fillStyle = "#FE2C55";
    roundRectPath(ctx, 22, 82, W - 44, 74, 16);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 38px sans-serif";
    ctx.fillText("CLAIM", W / 2, 119);

    ctx.fillStyle = "#FFE14D";
    ctx.font = "900 84px sans-serif";
    ctx.fillText("$10K?", W / 2, H * 0.62);
  } else if (beatId === "B02" || beatId === "B03") {
    ctx.fillStyle = "#22C55E";
    ctx.font = "900 42px sans-serif";
    ctx.fillText("VIEWS", W / 2, 108);
    const bars = 5;
    const activeBars = Math.min(bars, Math.floor(progress * (bars + 2)) + 1);
    for (let i = 0; i < bars; i++) {
      const bx = 34 + i * 40;
      const bh = 60 + i * 36;
      ctx.fillStyle = i < activeBars ? (i >= 3 ? "#FFE14D" : "#22C55E") : "#253046";
      roundRectPath(ctx, bx, H * 0.82 - bh, 28, bh, 8);
      ctx.fill();
    }
  } else if (beatId === "B04") {
    ctx.strokeStyle = "#FE2C55";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(60, 120);
    ctx.lineTo(W - 60, H - 120);
    ctx.moveTo(W - 60, 120);
    ctx.lineTo(60, H - 120);
    ctx.stroke();
  } else if (beatId === "B05") {
    const count = Math.min(6, Math.floor(progress * 7) + 2);
    for (let i = 0; i < 6; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      ctx.fillStyle = i < count ? "#FFE14D" : "#263148";
      roundRectPath(ctx, 26 + col * 72, 115 + row * 124, 58, 104, 12);
      ctx.fill();
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 38px sans-serif";
    ctx.fillText("VOLUME", W / 2, H * 0.86);
  } else if (beatId === "B06") {
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.48, 78, 0, Math.PI * 2);
    ctx.stroke();
    const ang = -Math.PI / 2 + progress * Math.PI * 3.5;
    ctx.beginPath();
    ctx.moveTo(W / 2, H * 0.48);
    ctx.lineTo(W / 2 + Math.cos(ang) * 52, H * 0.48 + Math.sin(ang) * 52);
    ctx.stroke();
  } else if (beatId === "B07") {
    ctx.fillStyle = "#FFE14D";
    ctx.font = "900 38px sans-serif";
    ctx.fillText("CLIP", W / 2, 104);
    ctx.fillStyle = "#25F4EE";
    roundRectPath(ctx, 50, 150, W - 100, 210, 18);
    ctx.fill();
    ctx.fillStyle = "#10141D";
    ctx.font = "900 44px sans-serif";
    ctx.fillText("9:16", W / 2, 236);
    ctx.fillStyle = "#FFE14D";
    roundRectPath(ctx, 72, 294, W - 144, 30, 8);
    ctx.fill();
  } else if (beatId === "B08") {
    ctx.fillStyle = "#FE2C55";
    ctx.beginPath();
    ctx.moveTo(W / 2, 115);
    ctx.lineTo(W / 2 + 72, 225);
    ctx.lineTo(W / 2 + 30, 225);
    ctx.lineTo(W / 2 + 30, 340);
    ctx.lineTo(W / 2 - 30, 340);
    ctx.lineTo(W / 2 - 30, 225);
    ctx.lineTo(W / 2 - 72, 225);
    ctx.closePath();
    ctx.fill();
  } else if (beatId === "B09") {
    const filled = Math.floor(progress * 9) + 2;
    const cols = ["#25F4EE", "#FE2C55", "#E879F9"];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i < filled ? cols[i % 3] : "#243045";
      roundRectPath(ctx, 30 + (i % 3) * 68, 128 + Math.floor(i / 3) * 76, 56, 62, 10);
      ctx.fill();
    }
    ctx.fillStyle = "#C084FC";
    ctx.font = "900 38px sans-serif";
    ctx.fillText("POSTIZ", W / 2, H * 0.86);
  } else if (beatId === "B10") {
    const colors = ["#FFE14D", "#A855F7", "#22C55E"];
    const labels = ["1 CUT", "2 POST", "3 EARN"];
    for (let i = 0; i < 3; i++) {
      const active = progress >= i * 0.28;
      ctx.fillStyle = active ? colors[i] : "#253046";
      roundRectPath(ctx, 26, 100 + i * 112, W - 52, 84, 16);
      ctx.fill();
      ctx.fillStyle = active ? "#0D1117" : "#94A3B8";
      ctx.font = "900 38px sans-serif";
      ctx.fillText(labels[i], W / 2, 142 + i * 112);
    }
  } else {
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.50, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(W / 2 - 42, H * 0.50 + 4);
    ctx.lineTo(W / 2 - 10, H * 0.50 + 36);
    ctx.lineTo(W / 2 + 46, H * 0.50 - 32);
    ctx.stroke();
  }
}

/** Laptop screen (Set A): big bold icon badge only */
export function drawLaptopScreen(ctx: CanvasRenderingContext2D, beatId: string, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#141B26";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (beatId === "B02") {
    ctx.fillStyle = "#22C55E";
    ctx.font = "900 44px sans-serif";
    ctx.fillText("PAID / VIEW", W / 2, H * 0.28);
    const fillW = (W - 90) * Math.min(1, 0.25 + progress * 0.72);
    ctx.fillStyle = "#253247";
    roundRectPath(ctx, 45, H * 0.50, W - 90, 56, 14);
    ctx.fill();
    ctx.fillStyle = "#22C55E";
    roundRectPath(ctx, 45, H * 0.50, fillW, 56, 14);
    ctx.fill();
  } else if (beatId === "B11") {
    ctx.fillStyle = "#FFE14D";
    ctx.font = "900 42px sans-serif";
    ctx.fillText("AUTOMATED ✓", W / 2, H * 0.34);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 40px sans-serif";
    ctx.fillText("STILL WORK ✓", W / 2, H * 0.66);
  } else {
    // B01 subtle timeline preview
    ctx.fillStyle = "#25F4EE";
    roundRectPath(ctx, 44, H * 0.25, W - 88, 36, 10);
    ctx.fill();
    ctx.fillStyle = "#FFE14D";
    roundRectPath(ctx, 44, H * 0.50, (W - 88) * 0.72, 36, 10);
    ctx.fill();
    ctx.fillStyle = "#FE2C55";
    roundRectPath(ctx, 44, H * 0.72, (W - 88) * 0.45, 28, 8);
    ctx.fill();
  }
}

/** Recurring Tool Motif #1: CONTENT REWARDS PAYOUT METER (qualitative, zero fake $) */
export function drawPayoutMeterBoard(ctx: CanvasRenderingContext2D, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#141A24";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#1E293B";
  ctx.fillRect(0, 0, W, 122);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#22C55E";
  ctx.font = "900 34px sans-serif";
  ctx.fillText("CONTENT REWARDS", W / 2, 46);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "800 26px sans-serif";
  ctx.fillText("VIEWS  →  PAYOUT", W / 2, 92);

  const segs = 9;
  const lit = Math.min(segs, Math.floor(progress * (segs + 2)) + 2);
  const meterX = 64;
  const meterW = W - 128;
  const startY = H - 154;
  const stepH = 48;
  for (let i = 0; i < segs; i++) {
    const y = startY - i * stepH;
    const isLit = i < lit;
    ctx.fillStyle = isLit ? (i >= 6 ? "#FFE14D" : "#22C55E") : "#263245";
    roundRectPath(ctx, meterX, y, meterW, 34, 8);
    ctx.fill();
  }

  ctx.fillStyle = "#22C55E";
  roundRectPath(ctx, 64, H - 96, W - 128, 66, 16);
  ctx.fill();
  ctx.fillStyle = "#08140C";
  ctx.font = "900 34px sans-serif";
  ctx.fillText("PAID PER VIEW", W / 2, H - 63);
}

/** Beat 4: Misleading Autopilot Board */
export function drawMisleadingBoard(ctx: CanvasRenderingContext2D, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#141A24";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "900 38px sans-serif";
  ctx.fillText("AUTOPILOT?", W / 2, 90);

  const snapped = progress > 0.30;
  ctx.fillStyle = snapped ? "#471825" : "#18472F";
  roundRectPath(ctx, W / 2 - 130, 155, 260, 110, 55);
  ctx.fill();
  ctx.strokeStyle = snapped ? "#FE2C55" : "#22C55E";
  ctx.lineWidth = 10;
  ctx.stroke();

  const knobX = snapped ? W / 2 - 66 : W / 2 + 66;
  ctx.fillStyle = snapped ? "#FE2C55" : "#22C55E";
  ctx.beginPath();
  ctx.arc(knobX, 210, 40, 0, Math.PI * 2);
  ctx.fill();

  if (snapped) {
    ctx.strokeStyle = "#FE2C55";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(145, 335);
    ctx.lineTo(W - 145, H - 150);
    ctx.moveTo(W - 145, 335);
    ctx.lineTo(145, H - 150);
    ctx.stroke();
  }
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 34px sans-serif";
  ctx.fillText(snapped ? "NOT AUTOPILOT" : "CHECKING...", W / 2, H - 72);
}

/** Beat 5: Volume Matters Board */
export function drawVolumeBoard(ctx: CanvasRenderingContext2D, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#141A24";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#FFE14D";
  ctx.font = "900 36px sans-serif";
  ctx.fillText("VOLUME MATTERS", W / 2, 74);

  const total = 12;
  const active = Math.min(total, Math.floor(progress * 14) + 2);
  for (let i = 0; i < total; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 66 + col * 134;
    const y = 132 + row * 124;
    ctx.fillStyle = i < active ? (i % 3 === 0 ? "#FFE14D" : i % 3 === 1 ? "#25F4EE" : "#22C55E") : "#243045";
    roundRectPath(ctx, x, y, 108, 102, 14);
    ctx.fill();
    if (i < active) {
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.moveTo(x + 42, y + 32);
      ctx.lineTo(x + 74, y + 51);
      ctx.lineTo(x + 42, y + 70);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "900 30px sans-serif";
  ctx.fillText("CLIPS DRIVE VIEWS", W / 2, H - 56);
}

/** Helper: crisp vector scissors icon (silver blades + yellow ergonomic handles + pivot) */
function drawVectorScissors(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, openAmt: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const ang = 0.14 + openAmt * 0.32;

  // Upper blade
  ctx.save();
  ctx.rotate(-ang);
  ctx.fillStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(56, -7);
  ctx.lineTo(66, 0);
  ctx.lineTo(-6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Upper handle ring
  ctx.strokeStyle = "#FFE14D";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(-26, -15, 16, 11, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Lower blade
  ctx.save();
  ctx.rotate(ang);
  ctx.fillStyle = "#CBD5E1";
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(66, 0);
  ctx.lineTo(56, 7);
  ctx.lineTo(-6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#64748B";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Lower handle ring
  ctx.strokeStyle = "#FFE14D";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(-26, 15, 16, 11, 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Pivot rivet
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFE14D";
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Beat 6: Complementary Dual Monitors (Left = Long Stream Bar, Right = Giant Clock + Manual Wall) */
export function drawLongStreamMonitor(ctx: CanvasRenderingContext2D, progress: number, rightMonitor: boolean) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#121722";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!rightMonitor) {
    ctx.fillStyle = "#F59E0B";
    ctx.font = "900 40px sans-serif";
    ctx.fillText("LONG STREAM", W / 2, 62);
    for (let row = 0; row < 3; row++) {
      const y = 114 + row * 56;
      ctx.fillStyle = "#263148";
      roundRectPath(ctx, 40, y, W - 80, 38, 8);
      ctx.fill();
      ctx.fillStyle = row === 1 ? "#F59E0B" : "#475569";
      const barW = (W - 80) * (row === 1 ? 0.14 + progress * 0.25 : 0.90);
      roundRectPath(ctx, 40, y, barW, 38, 8);
      ctx.fill();
    }
    const px = 56 + progress * (W - 140) * 0.35;
    ctx.fillStyle = "#FE2C55";
    ctx.fillRect(px, 102, 8, 178);
  } else {
    // Complementary Right Monitor: Giant spinning amber clock + BY HAND
    ctx.strokeStyle = "#FE2C55";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(W / 2, 134, 72, 0, Math.PI * 2);
    ctx.stroke();
    const ang = -Math.PI / 2 + progress * Math.PI * 4;
    ctx.strokeStyle = "#FFE14D";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(W / 2, 134);
    ctx.lineTo(W / 2 + Math.cos(ang) * 48, 134 + Math.sin(ang) * 48);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 40px sans-serif";
    ctx.fillText("BY HAND", W / 2, 265);
  }
}

/** Recurring Tool Motif #2: CLIPFARM SCISSORS-AND-STREAM TIMELINE (with real vector scissors!) */
export function drawClipfarmTimeline(ctx: CanvasRenderingContext2D, progress: number, compact = false) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#111722";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#FFE14D";
  ctx.font = compact ? "900 46px sans-serif" : "900 44px sans-serif";
  ctx.fillText("CLIPFARM", W / 2, compact ? 58 : 54);

  const barY = compact ? 132 : 126;
  const barH = compact ? 54 : 52;
  ctx.fillStyle = "#3B82F6";
  roundRectPath(ctx, 42, barY, W - 84, barH, 10);
  ctx.fill();

  const cuts = [0.24, 0.52, 0.78];
  cuts.forEach((cx, i) => {
    const x = 42 + (W - 84) * cx;
    const snipped = progress > 0.14 + i * 0.22;
    ctx.fillStyle = snipped ? "#FFE14D" : "#60A5FA";
    ctx.fillRect(x - 16, barY, 32, barH);
    if (snipped) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, barY - 14);
      ctx.lineTo(x, barY + barH + 14);
      ctx.stroke();
    }
  });

  // BIG sculpted vector scissors gliding along timeline (2x size so unmistakable on phones!)
  const scX = 110 + Math.min(1, progress * 1.05) * (W - 220);
  const openAmt = Math.abs(Math.sin(progress * Math.PI * 6));
  drawVectorScissors(ctx, scX, barY + barH * 0.5, compact ? 1.85 : 1.50, openAmt);

  if (compact) {
    // 3 Resulting Vertical 9:16 Captioned Clips popping out below
    const cardTop = 242;
    const cardH = 198;
    const cardW = 132;
    const gap = (W - cardW * 3) / 4;
    for (let i = 0; i < 3; i++) {
      const appeared = progress > 0.18 + i * 0.22;
      const x = gap + i * (cardW + gap);
      ctx.fillStyle = appeared ? "#1E293B" : "#172030";
      roundRectPath(ctx, x, cardTop, cardW, cardH, 14);
      ctx.fill();
      ctx.strokeStyle = appeared ? "#25F4EE" : "#263245";
      ctx.lineWidth = 6;
      ctx.stroke();
      if (appeared) {
        ctx.fillStyle = i === 0 ? "#0EA5E9" : i === 1 ? "#8B5CF6" : "#10B981";
        roundRectPath(ctx, x + 12, cardTop + 14, cardW - 24, cardH * 0.54, 8);
        ctx.fill();
        ctx.fillStyle = "#FFE14D";
        roundRectPath(ctx, x + 16, cardTop + cardH - 36, cardW - 32, 20, 6);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "900 34px sans-serif";
    ctx.fillText("FIND • CUT • CAPTION", W / 2, H - 46);
  } else {
    ctx.fillStyle = "#25F4EE";
    ctx.font = "900 36px sans-serif";
    ctx.fillText("AUTO DETECT + CUT", W / 2, H - 56);
  }
}

/** Complementary Right Monitor for B07 (3 vertical captioned 9:16 cards — never a clone of Left Monitor!) */
export function drawClipfarmCardsMonitor(ctx: CanvasRenderingContext2D, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#111722";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#25F4EE";
  ctx.font = "900 36px sans-serif";
  ctx.fillText("9:16 + CAPTIONS", W / 2, 48);

  const cardW = 122;
  const cardH = 190;
  const gap = (W - cardW * 3) / 4;
  for (let i = 0; i < 3; i++) {
    const appeared = progress > 0.16 + i * 0.22;
    const x = gap + i * (cardW + gap);
    ctx.fillStyle = appeared ? "#1E293B" : "#182131";
    roundRectPath(ctx, x, 92, cardW, cardH, 14);
    ctx.fill();
    ctx.strokeStyle = appeared ? "#FFE14D" : "#263245";
    ctx.lineWidth = 5;
    ctx.stroke();
    if (appeared) {
      ctx.fillStyle = i === 0 ? "#0EA5E9" : i === 1 ? "#A855F7" : "#22C55E";
      roundRectPath(ctx, x + 10, 104, cardW - 20, 114, 8);
      ctx.fill();
      ctx.fillStyle = "#FFE14D";
      roundRectPath(ctx, x + 14, 240, cardW - 28, 22, 6);
      ctx.fill();
    }
  }
}

/** Beat 8: Complementary Dual Monitors (Left = Manual Upload Bars, Right = Big Queue Alert) */
export function drawManualUploadMonitor(ctx: CanvasRenderingContext2D, progress: number, rightMonitor = false) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#16141F";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!rightMonitor) {
    ctx.fillStyle = "#FE2C55";
    ctx.font = "900 40px sans-serif";
    ctx.fillText("POST BY HAND", W / 2, 56);
    for (let i = 0; i < 3; i++) {
      const y = 104 + i * 68;
      const pct = Math.max(0.12, Math.min(0.62, progress * 0.78 - i * 0.1));
      ctx.fillStyle = "#262336";
      roundRectPath(ctx, 42, y, W - 84, 46, 10);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? "#FE2C55" : "#F59E0B";
      roundRectPath(ctx, 42, y, (W - 84) * pct, 46, 10);
      ctx.fill();
    }
  } else {
    // Complementary Right Monitor: Giant red upload arrow + EVERY APP
    ctx.fillStyle = "#FE2C55";
    ctx.beginPath();
    ctx.moveTo(W / 2, 56);
    ctx.lineTo(W / 2 + 66, 140);
    ctx.lineTo(W / 2 + 28, 140);
    ctx.lineTo(W / 2 + 28, 210);
    ctx.lineTo(W / 2 - 28, 210);
    ctx.lineTo(W / 2 - 28, 140);
    ctx.lineTo(W / 2 - 66, 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 38px sans-serif";
    ctx.fillText("EVERY APP", W / 2, 266);
  }
}

/** Complementary Dual Monitors for B09 (never clone the big Postiz wall calendar!) */
export function drawPostizPlatformsMonitor(ctx: CanvasRenderingContext2D, progress: number, rightMonitor: boolean) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#131722";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (!rightMonitor) {
    ctx.fillStyle = "#C084FC";
    ctx.font = "900 40px sans-serif";
    ctx.fillText("QUEUE LOADED", W / 2, 92);
    const fill = Math.min(1, 0.25 + progress * 0.75);
    ctx.fillStyle = "#222B3F";
    roundRectPath(ctx, 48, 152, W - 96, 60, 14);
    ctx.fill();
    ctx.fillStyle = "#22C55E";
    roundRectPath(ctx, 48, 152, (W - 96) * fill, 60, 14);
    ctx.fill();
  } else {
    const badges = [
      { label: "TT", col: "#25F4EE" },
      { label: "YT", col: "#FE2C55" },
      { label: "IG", col: "#E879F9" },
    ];
    badges.forEach((b, i) => {
      const lit = progress > i * 0.22;
      const x = 44 + i * 150;
      ctx.fillStyle = lit ? b.col : "#222B3F";
      roundRectPath(ctx, x, 86, 124, 148, 20);
      ctx.fill();
      ctx.fillStyle = lit ? "#0D1117" : "#64748B";
      ctx.font = "900 50px sans-serif";
      ctx.fillText(b.label, x + 62, 160);
    });
  }
}

/** Recurring Tool Motif #3: POSTIZ 7-DAY CALENDAR GRID FILLING IN */
export function drawPostizCalendar(ctx: CanvasRenderingContext2D, progress: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.fillStyle = "#131722";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Header
  ctx.fillStyle = "#1F2438";
  ctx.fillRect(0, 0, W, 110);
  ctx.fillStyle = "#C084FC";
  ctx.font = "900 44px sans-serif";
  ctx.fillText("POSTIZ SCHEDULE", W / 2, 44);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "800 26px sans-serif";
  ctx.fillText("TIKTOK  •  SHORTS  •  REELS", W / 2, 86);

  // Day headers (7 columns)
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const cols = 7;
  const rows = 4;
  const padX = 28;
  const gap = 10;
  const cellW = (W - padX * 2 - gap * (cols - 1)) / cols;
  const cellH = (H - 220 - gap * (rows - 1)) / rows;

  ctx.fillStyle = "#94A3B8";
  ctx.font = "900 26px sans-serif";
  for (let c = 0; c < cols; c++) {
    ctx.fillText(days[c], padX + c * (cellW + gap) + cellW / 2, 140);
  }

  const totalCells = cols * rows;
  const filledCount = Math.min(totalCells, Math.floor(progress * (totalCells + 4)) + 2);
  const platColors = ["#25F4EE", "#FE2C55", "#E879F9"];
  const platTag = ["TT", "YT", "IG"];

  for (let i = 0; i < totalCells; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = padX + c * (cellW + gap);
    const y = 166 + r * (cellH + gap);
    const isFilled = i < filledCount;
    ctx.fillStyle = isFilled ? platColors[i % 3] : "#222B3F";
    roundRectPath(ctx, x, y, cellW, cellH, 10);
    ctx.fill();
    if (isFilled) {
      ctx.fillStyle = "#0D1117";
      ctx.font = "900 24px sans-serif";
      ctx.fillText(platTag[i % 3], x + cellW / 2, y + cellH / 2);
    }
  }
}
