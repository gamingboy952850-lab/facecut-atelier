// FaceCut Atelier — Studio Canvas Renderer, Natural Human Hair Try-On & Report Card Exporter
import { renderNaturalHairCanvas } from './hair-renderer.js';
import { FACE_SHAPES } from './face-analyzer.js';

export function loadHairOverlayImage(shapeKey, color) {
  return Promise.resolve(renderNaturalHairCanvas(shapeKey, color));
}

// Compute cover-fit rectangle of source image inside target canvas
export function getImageDrawRect(img, canvasW, canvasH) {
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.max(canvasW / iw, canvasH / ih);
  const drawW = iw * scale;
  const drawH = ih * scale;
  const offsetX = (canvasW - drawW) / 2;
  const offsetY = (canvasH - drawH) / 2;
  return { x: offsetX, y: offsetY, w: drawW, h: drawH };
}

// Map normalized image coords -> canvas pixel coords
export function normToCanvas(pt, rect) {
  return {
    x: rect.x + pt.x * rect.w,
    y: rect.y + pt.y * rect.h
  };
}

// Map canvas pixel coords -> normalized image coords
export function canvasToNorm(cx, cy, rect) {
  return {
    x: Math.max(0.02, Math.min(0.98, (cx - rect.x) / rect.w)),
    y: Math.max(0.02, Math.min(0.98, (cy - rect.y) / rect.h))
  };
}

// Shared landmark-aligned NATURAL HUMAN HAIR overlay renderer
// Calibrated to renderNaturalHairCanvas (560x640, hairline anchor at (280, 232), half-skull width R = 112)
export function drawAlignedHairOverlay(ctx, overlayImg, points, rect, opts = {}) {
  if (!overlayImg || !points) return;
  const cL = normToCanvas(points.cheekLeft, rect);
  const cR = normToCanvas(points.cheekRight, rect);
  const fL = normToCanvas(points.foreheadLeft, rect);
  const fR = normToCanvas(points.foreheadRight, rect);
  const hl = normToCanvas(points.hairline, rect);
  const chin = normToCanvas(points.chin, rect);

  const cheekW = Math.hypot(cR.x - cL.x, cR.y - cL.y);
  const foreW = Math.hypot(fR.x - fL.x, fR.y - fL.y);
  const skullW = Math.max(cheekW, foreW * 1.12);
  const faceH = Math.hypot(chin.x - hl.x, chin.y - hl.y);
  const autoTilt = Math.atan2(cR.y - cL.y, cR.x - cL.x);

  // Exact match: half-skull width R = 112 -> full skull width = 224px in 560x640 canvas
  const scaleFactor = (skullW / 224) * 1.08 * (opts.scale ?? 1.0);
  const drawW = 560 * scaleFactor;
  const drawH = 640 * scaleFactor;

  const anchorX = (fL.x + fR.x + cL.x + cR.x) / 4;
  // Place hairline anchor cleanly onto detected forehead hairline
  const anchorY = hl.y + faceH * (0.04 + (opts.offsetY ?? 0));

  ctx.save();
  ctx.globalAlpha = opts.opacity ?? 0.96;
  ctx.translate(anchorX, anchorY);
  ctx.rotate(autoTilt + ((opts.rotate ?? 0) * Math.PI) / 180);
  ctx.drawImage(overlayImg, -drawW / 2, -drawH * (232 / 640), drawW, drawH);
  ctx.restore();
}

// Tight portrait crop of the USER'S OWN real face with a hairstyle overlaid on it (for cards & detail modal)
export function renderCardFacePreview(canvas, frontImg, points, overlayImg, opts = {}) {
  if (!canvas || !frontImg) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#141210';
  ctx.fillRect(0, 0, W, H);

  if (points) {
    // Frame snugly around the user's face + hairline + crown space for hair volume
    const iw = frontImg.naturalWidth || frontImg.width || 1;
    const ih = frontImg.naturalHeight || frontImg.height || 1;
    const cxNorm = (points.cheekLeft.x + points.cheekRight.x) / 2;
    const cyNorm = (points.hairline.y + points.chin.y) / 2 - 0.05;
    const faceSpanH = Math.max(0.28, (points.chin.y - points.hairline.y) * 1.92);
    const cropH = Math.min(ih, faceSpanH * ih);
    const cropW = cropH * (W / H);

    // Draw full scaled image shifted so cropped head fills the card crisply
    const scale = W / cropW;
    const drawW = iw * scale;
    const drawH = ih * scale;
    const drawX = W / 2 - cxNorm * drawW;
    const drawY = H * 0.54 - cyNorm * drawH;
    const rect = { x: drawX, y: drawY, w: drawW, h: drawH };

    ctx.drawImage(frontImg, rect.x, rect.y, rect.w, rect.h);
    if (overlayImg && !opts.originalOnly) {
      drawAlignedHairOverlay(ctx, overlayImg, points, rect, {
        scale: opts.scale ?? 1.0,
        offsetY: opts.offsetY ?? 0,
        rotate: opts.rotate ?? 0,
        opacity: opts.opacity ?? 0.93
      });
    }
  } else {
    const rect = getImageDrawRect(frontImg, W, H);
    ctx.drawImage(frontImg, rect.x, rect.y, rect.w, rect.h);
  }
}

export function drawStudioScene(ctx, width, height, state, overlayImg = null) {
  ctx.clearRect(0, 0, width, height);
  if (!state.image) return;

  // Use clean old-hair-removed canvas when Replace Old Hair is active & hairstyle is selected
  const useCleanBase = !state.compareOriginal && state.replaceOldHair && state.tryon.style && state.cleanFrontCanvas && state.activeViewSlot === 'front';
  const baseSource = useCleanBase ? state.cleanFrontCanvas : state.image;
  const rect = getImageDrawRect(baseSource, width, height);
  ctx.drawImage(baseSource, rect.x, rect.y, rect.w, rect.h);

  if (state.compareOriginal) {
    return;
  }

  // Subtle studio vignette
  const grad = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.72);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(8,6,5,0.34)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // 1. Draw MediaPipe 468 mesh dots if toggled
  if (state.layers.mesh && state.landmarks?.length) {
    ctx.save();
    ctx.fillStyle = 'rgba(235, 208, 150, 0.55)';
    for (let i = 0; i < state.landmarks.length; i += 2) {
      const p = normToCanvas(state.landmarks[i], rect);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Draw Virtual Try-On Hair Overlay if active
  if (state.tryon.style && overlayImg) {
    drawAlignedHairOverlay(ctx, overlayImg, state.points, rect, {
      scale: state.tryon.scale,
      offsetY: state.tryon.offsetY,
      rotate: state.tryon.rotate,
      opacity: state.tryon.opacity
    });
  }

  // 3. Draw Geometric Proportion Guides
  if (state.layers.guides && state.points) {
    const p = {};
    for (const [k, v] of Object.entries(state.points)) {
      p[k] = normToCanvas(v, rect);
    }

    ctx.save();
    // Face contour polygon
    ctx.beginPath();
    ctx.moveTo(p.hairline.x, p.hairline.y);
    ctx.quadraticCurveTo(p.foreheadRight.x, p.hairline.y + 8, p.foreheadRight.x, p.foreheadRight.y);
    ctx.lineTo(p.cheekRight.x, p.cheekRight.y);
    ctx.lineTo(p.jawRight.x, p.jawRight.y);
    ctx.quadraticCurveTo((p.jawRight.x + p.chin.x) / 2, p.chin.y + 4, p.chin.x, p.chin.y);
    ctx.quadraticCurveTo((p.jawLeft.x + p.chin.x) / 2, p.chin.y + 4, p.jawLeft.x, p.jawLeft.y);
    ctx.lineTo(p.cheekLeft.x, p.cheekLeft.y);
    ctx.lineTo(p.foreheadLeft.x, p.foreheadLeft.y);
    ctx.quadraticCurveTo(p.foreheadLeft.x, p.hairline.y + 8, p.hairline.x, p.hairline.y);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(235, 208, 150, 0.78)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(216, 180, 108, 0.06)';
    ctx.fill();

    // Precision measurement axis lines
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.65)';

    const lines = [
      [p.hairline, p.chin],
      [p.foreheadLeft, p.foreheadRight],
      [p.cheekLeft, p.cheekRight],
      [p.jawLeft, p.jawRight]
    ];
    for (const [a, b] of lines) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Small intersection nodes
    const dots = [p.hairline, p.foreheadLeft, p.foreheadRight, p.cheekLeft, p.cheekRight, p.jawLeft, p.jawRight, p.chin];
    for (const d of dots) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, state.layers.handles ? 8 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = state.layers.handles ? 'rgba(216, 180, 108, 0.25)' : '#ebd096';
      ctx.fill();
      if (state.layers.handles) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ebd096';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fff5dc';
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (state.layers.handles && state.points) {
    // Draw handles even if guides are off
    ctx.save();
    for (const v of Object.values(state.points)) {
      const d = normToCanvas(v, rect);
      ctx.beginPath();
      ctx.arc(d.x, d.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(216, 180, 108, 0.28)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ebd096';
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Export a sleek downloadable PNG Report Card
export async function exportReportCard({ state, recommended, lang = 'en' }) {
  const W = 900;
  const H = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#141210');
  bg.addColorStop(1, '#0b0a09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Gold border frame
  ctx.strokeStyle = 'rgba(216, 180, 108, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Header
  ctx.fillStyle = '#d8b46c';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FACECUT ATELIER · AI FACE ANALYSIS', 64, 82);

  const shapeInfo = FACE_SHAPES[state.analysis.primary];
  ctx.fillStyle = '#f4efe6';
  ctx.font = '600 54px "Playfair Display", Georgia, serif';
  ctx.fillText(shapeInfo.title[lang] || shapeInfo.title.en, 64, 148);

  ctx.fillStyle = '#ebd096';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${state.analysis.confidence}% Shape Match · ${state.skinTone.title[lang]}`, 64, 186);

  // Draw portrait preview on left
  const px = 64, py = 224, pw = 360, ph = 450;
  ctx.save();
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.clip();
  const baseImg = (state.replaceOldHair && state.cleanFrontCanvas) ? state.cleanFrontCanvas : state.image;
  const rect = getImageDrawRect(baseImg, pw, ph);
  ctx.drawImage(baseImg, px + rect.x, py + rect.y, rect.w, rect.h);

  // Overlay natural multi-strand hair if active
  if (state.tryon.style) {
    const overlay = await loadHairOverlayImage(state.tryon.style.shapeKey, state.tryon.color);
    if (overlay) {
      drawAlignedHairOverlay(ctx, overlay, state.points, { x: px + rect.x, y: py + rect.y, w: rect.w, h: rect.h }, {
        scale: state.tryon.scale,
        offsetY: state.tryon.offsetY,
        rotate: state.tryon.rotate,
        opacity: state.tryon.opacity
      });
    }
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(216,180,108,0.45)';
  ctx.lineWidth = 2;
  roundRect(ctx, px, py, pw, ph, 18);
  ctx.stroke();

  // Metrics column on right
  const mx = 468;
  ctx.fillStyle = '#d8b46c';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FACIAL RATIOS', mx, 252);

  const m = state.analysis.metrics;
  const stats = [
    ['Length / Width', m.lengthToWidth.toFixed(2)],
    ['Forehead / Cheek', m.foreheadToCheek.toFixed(2)],
    ['Jaw / Cheek', m.jawToCheek.toFixed(2)],
    ['Jaw Angle', `${Math.round(m.jawAngle)}°`]
  ];
  stats.forEach(([label, val], idx) => {
    const sy = 278 + idx * 80;
    ctx.fillStyle = '#1d1916';
    roundRect(ctx, mx, sy, 368, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#a89f92';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(label, mx + 20, sy + 39);
    ctx.fillStyle = '#f4efe6';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(val, mx + 348, sy + 41);
    ctx.textAlign = 'left';
  });

  // Top Hair Colors
  ctx.fillStyle = '#d8b46c';
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('RECOMMENDED HAIR COLORS', mx, 626);
  state.skinTone.colors.slice(0, 4).forEach((col, i) => {
    const cx = mx + 22 + i * 86;
    ctx.fillStyle = col.hex;
    ctx.beginPath();
    ctx.arc(cx, 662, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Top 3 Recommended Hairstyles
  ctx.fillStyle = '#d8b46c';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TOP SUITABLE HAIRSTYLES', 64, 742);

  recommended.slice(0, 3).forEach((style, idx) => {
    const ry = 768 + idx * 96;
    ctx.fillStyle = '#1b1815';
    roundRect(ctx, 64, ry, W - 128, 80, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(216,180,108,0.22)';
    roundRect(ctx, 64, ry, W - 128, 80, 14);
    ctx.stroke();

    ctx.fillStyle = '#f4efe6';
    ctx.font = '600 24px "Playfair Display", Georgia, serif';
    ctx.fillText(`${idx + 1}. ${style.name[lang] || style.name.en}`, 90, ry + 36);

    ctx.fillStyle = '#a89f92';
    ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
    const why = (style.why[lang] || style.why.en).slice(0, 82);
    ctx.fillText(why + (why.length >= 82 ? '…' : ''), 90, ry + 62);

    ctx.fillStyle = '#ebd096';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`${style.matchScore}%`, W - 92, ry + 48);
    ctx.textAlign = 'left';
  });

  // Footer
  ctx.fillStyle = '#766e63';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Generated privately on-device with FaceCut Atelier', 64, 1072);

  const link = document.createElement('a');
  link.download = `facecut-${state.analysis.primary}-report.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function roundRect(ctx, x, y, w, h, r) {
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
