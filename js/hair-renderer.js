// FaceCut Atelier — Realistic Multi-Strand Human Hair Renderer
// Draws 900–1,400 individual tapered, curved Bezier hair fibers with natural multi-tone variation,
// scalp occlusion shadow, glossy anisotropic hair sheen, and wispy temple/hairline flyaways.
// Replaces flat grey/plastic SVG helmets with organic human-like hair textures.

const strandCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function shadeRgb({ r, g, b }, mult, add = 0) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * mult + add)));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
}

// Style geometry profiles for strand generation (normalized coords centered at x=0, hairline y=0)
// x ranges approx [-1.0, 1.0] = skull temple width; y negative = up above hairline, positive = down over forehead/sides
const STYLE_PROFILES = {
  quiff:          { crownH: 0.78, sideW: 1.08, sideLen: 0.52, fringeDrop: 0.04, lift: -0.36, flowX: 0.18, wave: 0.06, curls: 0, count: 1150, part: -0.18 },
  viratFade:      { crownH: 0.64, sideW: 1.03, sideLen: 0.42, fringeDrop: 0.02, lift: -0.26, flowX: 0.14, wave: 0.03, curls: 0, count: 1050, part: -0.22 },
  texturedCrop:   { crownH: 0.58, sideW: 1.05, sideLen: 0.46, fringeDrop: 0.24, lift: 0.08,  flowX: 0.05, wave: 0.05, curls: 0, count: 1200, part: 0 },
  sidePart:       { crownH: 0.60, sideW: 1.08, sideLen: 0.56, fringeDrop: 0.12, lift: -0.06, flowX: 0.44, wave: 0.05, curls: 0, count: 1250, part: -0.38 },
  bollywoodSweep: { crownH: 0.68, sideW: 1.15, sideLen: 0.72, fringeDrop: 0.18, lift: -0.08, flowX: 0.52, wave: 0.12, curls: 0, count: 1400, part: -0.34 },
  pompadour:      { crownH: 0.90, sideW: 1.06, sideLen: 0.48, fringeDrop: -0.04, lift: -0.46, flowX: 0.08, wave: 0.08, curls: 0, count: 1250, part: 0 },
  slickBack:      { crownH: 0.56, sideW: 1.04, sideLen: 0.48, fringeDrop: -0.06, lift: -0.34, flowX: 0.0,  wave: 0.02, curls: 0, count: 1150, part: 0 },
  messyFringe:    { crownH: 0.64, sideW: 1.12, sideLen: 0.64, fringeDrop: 0.34, lift: 0.12,  flowX: 0.14, wave: 0.11, curls: 0, count: 1300, part: 0.05 },
  curtainFlow:    { crownH: 0.64, sideW: 1.24, sideLen: 1.12, fringeDrop: 0.24, lift: 0.04,  flowX: 0.0,  wave: 0.14, curls: 0, count: 1450, part: 0, splitCurtain: true },
  curlyTop:       { crownH: 0.74, sideW: 1.12, sideLen: 0.44, fringeDrop: 0.14, lift: -0.18, flowX: 0.0,  wave: 0.22, curls: 1, count: 1050, part: 0 },
  buzzFade:       { crownH: 0.36, sideW: 1.01, sideLen: 0.34, fringeDrop: 0.00, lift: 0.00,  flowX: 0.0,  wave: 0.01, curls: 0, count: 950,  part: 0, buzz: true },
  pixie:          { crownH: 0.58, sideW: 1.08, sideLen: 0.58, fringeDrop: 0.20, lift: -0.04, flowX: 0.46, wave: 0.06, curls: 0, count: 1200, part: -0.32 },
  bob:            { crownH: 0.64, sideW: 1.32, sideLen: 1.66, fringeDrop: 0.14, lift: 0.0,   flowX: 0.0,  wave: 0.07, curls: 0, count: 1500, part: 0, longDrape: true },
  curlyBob:       { crownH: 0.72, sideW: 1.38, sideLen: 1.68, fringeDrop: 0.16, lift: 0.0,   flowX: 0.0,  wave: 0.24, curls: 1, count: 1350, part: 0, longDrape: true },
  layeredLob:     { crownH: 0.66, sideW: 1.34, sideLen: 2.02, fringeDrop: 0.10, lift: 0.0,   flowX: 0.0,  wave: 0.14, curls: 0, count: 1600, part: -0.12, longDrape: true },
  curtainBangs:   { crownH: 0.68, sideW: 1.36, sideLen: 2.28, fringeDrop: 0.26, lift: 0.02,  flowX: 0.0,  wave: 0.16, curls: 0, count: 1650, part: 0, splitCurtain: true, longDrape: true },
  longWaves:      { crownH: 0.68, sideW: 1.38, sideLen: 2.48, fringeDrop: 0.08, lift: 0.0,   flowX: 0.0,  wave: 0.22, curls: 0, count: 1700, part: 0, longDrape: true },
  uCut:           { crownH: 0.68, sideW: 1.36, sideLen: 2.48, fringeDrop: 0.06, lift: 0.0,   flowX: 0.0,  wave: 0.13, curls: 0, count: 1650, part: 0, longDrape: true },
  stepCut:        { crownH: 0.72, sideW: 1.42, sideLen: 2.38, fringeDrop: 0.10, lift: 0.0,   flowX: 0.0,  wave: 0.20, curls: 0, count: 1700, part: -0.08, longDrape: true },
  wolfCut:        { crownH: 0.72, sideW: 1.38, sideLen: 1.96, fringeDrop: 0.28, lift: 0.04,  flowX: 0.0,  wave: 0.20, curls: 0, count: 1550, part: 0, splitCurtain: true, longDrape: true }
};

// Generates a crisp 560x640 transparent PNG canvas containing natural multi-strand human hair
export function renderNaturalHairCanvas(shapeKey, colorHex = '#171412') {
  const key = `${shapeKey}__${colorHex}`;
  if (strandCache.has(key)) return strandCache.get(key);

  const p = STYLE_PROFILES[shapeKey] || STYLE_PROFILES.viratFade;
  const W = 560;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Coordinate anchor: center of hairline sits at (W/2, 232), half-skull width R = 112px
  const cx = W / 2;
  const hy = 232;
  const R = 112;
  const rgb = hexToRgb(colorHex);
  const rand = seededRand(shapeKey.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7));

  const darkTone = shadeRgb(rgb, 0.56);
  const baseTone = shadeRgb(rgb, 0.94);
  const midWarm  = shadeRgb(rgb, 1.18, 8);
  const sheenTone = shadeRgb(rgb, 1.55, 22);

  // 1. Subtle Forehead & Temple Ambient Occlusion Shadow (grounds hair naturally onto skin!)
  const aoGrad = ctx.createRadialGradient(cx, hy - 8, R * 0.25, cx, hy - 4, R * 1.15);
  aoGrad.addColorStop(0, 'rgba(12, 8, 6, 0.34)');
  aoGrad.addColorStop(0.75, 'rgba(12, 8, 6, 0.14)');
  aoGrad.addColorStop(1, 'rgba(12, 8, 6, 0)');
  ctx.fillStyle = aoGrad;
  ctx.beginPath();
  ctx.ellipse(cx, hy + (p.fringeDrop * R * 0.35), R * 1.05, R * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Soft Organic Dark Scalp Under-Volume (prevents see-through bald spots between strands)
  ctx.save();
  ctx.beginPath();
  if (p.longDrape) {
    // Full draping base shape behind shoulders/cheeks
    ctx.moveTo(cx - R * p.sideW, hy + R * p.sideLen);
    ctx.quadraticCurveTo(cx - R * (p.sideW + 0.08), hy + R * 0.3, cx - R * 1.06, hy - R * 0.16);
    ctx.bezierCurveTo(cx - R * 0.96, hy - R * (p.crownH + 0.34), cx + R * 0.96, hy - R * (p.crownH + 0.34), cx + R * 1.06, hy - R * 0.16);
    ctx.quadraticCurveTo(cx + R * (p.sideW + 0.08), hy + R * 0.3, cx + R * p.sideW, hy + R * p.sideLen);
    // Cut out INNER FACE OVAL so hair wraps naturally AROUND the face, NEVER over eyes/cheeks!
    ctx.lineTo(cx + R * 0.92, hy + R * p.sideLen);
    ctx.quadraticCurveTo(cx + R * 0.98, hy + R * 0.55, cx + R * 0.88, hy + R * 0.04);
    ctx.quadraticCurveTo(cx, hy - R * 0.14, cx - R * 0.88, hy + R * 0.04);
    ctx.quadraticCurveTo(cx - R * 0.98, hy + R * 0.55, cx - R * 0.92, hy + R * p.sideLen);
    ctx.closePath();
  } else {
    // Short / Medium Men & Pixie crown contour hugging temples cleanly
    ctx.moveTo(cx - R * p.sideW, hy + R * p.sideLen);
    ctx.quadraticCurveTo(cx - R * 1.12, hy + R * 0.06, cx - R * 1.02, hy - R * 0.24);
    ctx.bezierCurveTo(cx - R * 0.90, hy - R * (p.crownH + 0.30), cx + R * 0.90, hy - R * (p.crownH + 0.30), cx + R * 1.02, hy - R * 0.24);
    ctx.quadraticCurveTo(cx + R * 1.12, hy + R * 0.06, cx + R * p.sideW, hy + R * p.sideLen);
    // Taper gently into sideburns & curve naturally across forehead hairline
    ctx.lineTo(cx + R * 0.92, hy + R * (p.sideLen * 0.86));
    ctx.quadraticCurveTo(cx + R * 0.96, hy + R * 0.06, cx + R * 0.78, hy + R * (p.fringeDrop * 0.55 - 0.04));
    ctx.quadraticCurveTo(cx, hy + R * (p.fringeDrop * 0.65 - 0.16), cx - R * 0.78, hy + R * (p.fringeDrop * 0.55 - 0.04));
    ctx.quadraticCurveTo(cx - R * 0.96, hy + R * 0.06, cx - R * 0.92, hy + R * (p.sideLen * 0.86));
    ctx.closePath();
  }

  const baseGrad = ctx.createLinearGradient(cx, hy - R * (p.crownH + 0.25), cx, hy + R * Math.max(0.4, p.sideLen));
  baseGrad.addColorStop(0, midWarm);
  baseGrad.addColorStop(0.28, baseTone);
  baseGrad.addColorStop(1, darkTone);
  ctx.fillStyle = baseGrad;
  ctx.globalAlpha = p.buzz ? 0.58 : 0.90;
  ctx.fill();
  ctx.restore();

  // 3. Draw 900–1,700 Individual Natural Tapered Human Hair Fibers!
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Side long-draping hair fibers (if long / bob / curtain)
  if (p.longDrape) {
    const sideCount = Math.floor(p.count * 0.58);
    for (let i = 0; i < sideCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lane = rand();
      const xStart = cx + side * R * (0.28 + lane * 0.64);
      const yStart = hy - R * (0.10 + rand() * (p.crownH * 0.58));
      const len = R * (p.sideLen * (0.72 + rand() * 0.34));
      const waveAmp = R * p.wave * (0.5 + rand() * 0.9);
      const freq = 1.6 + rand() * 1.4;
      const phase = rand() * Math.PI * 2;
      const flare = side * R * (0.12 + lane * 0.26);

      const cp1x = xStart + flare * 0.65 + Math.sin(phase) * waveAmp;
      const cp1y = yStart + len * 0.34;
      const cp2x = xStart + flare * 0.85 - Math.sin(phase + freq) * waveAmp;
      const cp2y = yStart + len * 0.70;
      const endX = xStart + flare * (0.78 + rand() * 0.28) + Math.sin(phase + freq * 2) * waveAmp * 0.6;
      const endY = yStart + len;

      const tPick = rand();
      ctx.strokeStyle = tPick < 0.34 ? darkTone : tPick < 0.78 ? baseTone : tPick < 0.93 ? midWarm : sheenTone;
      ctx.globalAlpha = tPick > 0.92 ? 0.36 : 0.42 + rand() * 0.38;
      ctx.lineWidth = p.curls ? 2.2 + rand() * 2.6 : 1.0 + rand() * 2.1;

      ctx.beginPath();
      ctx.moveTo(xStart, yStart);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
      ctx.stroke();
    }
  }

  // Crown, Fringe & Temple Hair Strands (all styles!)
  const crownCount = p.longDrape ? Math.floor(p.count * 0.48) : p.count;
  for (let i = 0; i < crownCount; i++) {
    const u = rand() * 2 - 1; // [-1 .. 1] left to right across skull
    const absU = Math.abs(u);

    // Buzz fade gets ultra-short crisp micro-stubble strands
    if (p.buzz) {
      const bx = cx + u * R * 0.96;
      const by = hy - R * (0.14 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.40) + rand() * R * 0.34;
      ctx.strokeStyle = rand() > 0.35 ? darkTone : baseTone;
      ctx.globalAlpha = 0.26 + rand() * 0.32;
      ctx.lineWidth = 1.0 + rand() * 1.1;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + (rand() - 0.5) * 3, by + 5 + rand() * 5);
      ctx.stroke();
      continue;
    }

    // Starting root coordinate on scalp dome
    const domeY = Math.sqrt(Math.max(0.02, 1 - u * u * 0.88));
    const rootX = cx + u * R * (0.86 + rand() * 0.14);
    const rootY = hy - R * (domeY * p.crownH * (0.45 + rand() * 0.62));

    // Directional flow (curtain split vs side sweep vs upward lift vs textured forward crop)
    let dirX = p.flowX;
    if (p.splitCurtain) {
      dirX = (u < p.part ? -1 : 1) * (0.28 + absU * 0.36);
    } else if (p.part !== 0) {
      dirX = u < p.part ? -0.30 : p.flowX;
    } else {
      dirX += u * 0.18;
    }

    const strandLen = R * (0.34 + rand() * 0.38);
    const endX = rootX + R * dirX * (0.62 + rand() * 0.45) + (rand() - 0.5) * R * 0.12;
    const dropFactor = absU > 0.72 ? p.sideLen * 0.68 : p.fringeDrop * (0.85 + rand() * 0.45);
    const endY = hy + R * (p.lift * (1 - absU * 0.65) + dropFactor) + (rand() - 0.5) * R * 0.14;

    const waveOff = (rand() - 0.5) * R * (p.curls ? 0.48 : p.wave * 1.6);
    const cp1x = rootX + (endX - rootX) * 0.35 + waveOff;
    const cp1y = Math.min(rootY, endY) - R * (p.curls ? 0.18 : 0.08 + Math.max(0, -p.lift) * 0.28);
    const cp2x = rootX + (endX - rootX) * 0.72 - waveOff * 0.65;
    const cp2y = rootY + (endY - rootY) * 0.68 + (p.curls ? (rand() - 0.5) * 16 : 0);

    const tPick = rand();
    ctx.strokeStyle = tPick < 0.30 ? darkTone : tPick < 0.74 ? baseTone : tPick < 0.91 ? midWarm : sheenTone;
    ctx.globalAlpha = tPick > 0.91 ? 0.34 : 0.38 + rand() * 0.44;
    ctx.lineWidth = p.curls ? 2.0 + rand() * 2.8 : 0.9 + rand() * 1.85;

    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, Math.max(rootY - strandLen * 0.45, endY));
    ctx.stroke();
  }

  // 4. Glossy Natural Anisotropic Hair Sheen Band (makes black/brown hair look healthy & silk-lit!)
  if (!p.buzz) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sheenGrad = ctx.createRadialGradient(cx - R * 0.12, hy - R * (p.crownH * 0.52), 8, cx, hy - R * (p.crownH * 0.45), R * 0.95);
    sheenGrad.addColorStop(0, `rgba(${Math.min(255, rgb.r + 75)},${Math.min(255, rgb.g + 68)},${Math.min(255, rgb.b + 58)}, 0.26)`);
    sheenGrad.addColorStop(0.55, `rgba(${Math.min(255, rgb.r + 45)},${Math.min(255, rgb.g + 40)},${Math.min(255, rgb.b + 35)}, 0.09)`);
    sheenGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sheenGrad;
    ctx.beginPath();
    ctx.ellipse(cx, hy - R * (p.crownH * 0.45), R * 0.86, R * 0.22, p.flowX > 0.2 ? -0.14 : 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Crisp Feathered Baby-Hair Wisps right along the forehead skin border
  if (!p.buzz) {
    for (let i = 0; i < 65; i++) {
      const u = (rand() * 2 - 1) * 0.78;
      const fx = cx + u * R;
      const fy = hy - R * 0.04 + (rand() - 0.5) * 14;
      ctx.strokeStyle = rand() > 0.45 ? baseTone : darkTone;
      ctx.globalAlpha = 0.22 + rand() * 0.22;
      ctx.lineWidth = 0.7 + rand() * 0.7;
      ctx.beginPath();
      ctx.moveTo(fx, fy - 6);
      ctx.quadraticCurveTo(fx + u * 8 + (rand() - 0.5) * 6, fy + 8, fx + u * 12 + p.flowX * 14, fy + 16 + rand() * 14);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  strandCache.set(key, canvas);
  return canvas;
}
