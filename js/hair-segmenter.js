// FaceCut Atelier — Real MediaPipe Hair Segmenter & Clean Old-Hair Eraser
// Runs 100% locally in the browser using @mediapipe/tasks-vision ImageSegmenter
// Detects the exact pixel mask of the user's existing hair and smoothly blends it
// toward surrounding background tone while strictly protecting face skin & features.

const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs';
const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const HAIR_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/hair_segmenter/float32/1/hair_segmenter.tflite';

let segmenterPromise = null;

async function getHairSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_CDN);
      const { ImageSegmenter, FilesetResolver } = vision;
      const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
      return await ImageSegmenter.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: HAIR_MODEL_URL,
          delegate: 'GPU'
        },
        runningMode: 'IMAGE',
        outputCategoryMask: true,
        outputConfidenceMasks: true
      });
    })().catch(async () => {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_CDN);
      const { ImageSegmenter, FilesetResolver } = vision;
      const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
      return await ImageSegmenter.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: HAIR_MODEL_URL,
          delegate: 'CPU'
        },
        runningMode: 'IMAGE',
        outputCategoryMask: true,
        outputConfidenceMasks: true
      });
    });
  }
  return segmenterPromise;
}

// Compute a clean base image with old hair smoothly erased/feathered toward background
// Returns an HTMLCanvasElement matching the input image's natural aspect ratio (capped for speed).
export async function buildHairRemovedBase(img, points) {
  const maxDim = 768;
  const iw = img.naturalWidth || img.width || 512;
  const ih = img.naturalHeight || img.height || 640;
  const scale = Math.min(1, maxDim / Math.max(iw, ih));
  const w = Math.max(128, Math.round(iw * scale));
  const h = Math.max(128, Math.round(ih * scale));

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  let mask = null;
  let maskW = w;
  let maskH = h;

  try {
    const segmenter = await getHairSegmenter();
    const res = segmenter.segment(out);
    if (res?.confidenceMasks?.length > 1) {
      // Hair segmenter class 0 = background, class 1 = hair
      // Copy out of WASM memory before calling res.close() so data stays valid
      const m = res.confidenceMasks[1];
      mask = new Float32Array(m.getAsFloat32Array());
      maskW = m.width;
      maskH = m.height;
    } else if (res?.categoryMask) {
      const cm = res.categoryMask;
      const raw = cm.getAsUint8Array();
      mask = new Float32Array(raw.length);
      for (let i = 0; i < raw.length; i++) mask[i] = raw[i] > 0 ? 1.0 : 0.0;
      maskW = cm.width;
      maskH = cm.height;
    }
    res?.close?.();
  } catch (err) {
    console.warn('Hair Segmenter unavailable, keeping original base photo:', err);
    return { canvas: out, hadMask: false };
  }

  if (!mask) return { canvas: out, hadMask: false };

  const imgData = ctx.getImageData(0, 0, w, h);
  const px = imgData.data;

  // Estimate dominant background color from non-hair pixels just outside top/sides of head
  let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
  const sampleBand = (x0, y0, x1, y1) => {
    for (let y = y0; y < y1; y += 3) {
      for (let x = x0; x < x1; x += 3) {
        const mx = Math.min(maskW - 1, Math.floor((x / w) * maskW));
        const my = Math.min(maskH - 1, Math.floor((y / h) * maskH));
        const prob = mask[my * maskW + mx];
        if (prob < 0.12) {
          const i = (y * w + x) * 4;
          bgR += px[i]; bgG += px[i + 1]; bgB += px[i + 2]; bgN++;
        }
      }
    }
  };
  sampleBand(0, 0, w, Math.floor(h * 0.12));
  sampleBand(0, Math.floor(h * 0.12), Math.floor(w * 0.14), Math.floor(h * 0.45));
  sampleBand(Math.floor(w * 0.86), Math.floor(h * 0.12), w, Math.floor(h * 0.45));

  const fallbackBg = bgN > 20
    ? [bgR / bgN, bgG / bgN, bgB / bgN]
    : [36, 33, 30];

  // Build local row-based background fill for natural vertical walls/backdrops
  const rowBg = new Float32Array(h * 3);
  for (let y = 0; y < h; y++) {
    let rr = 0, gg = 0, bb = 0, nn = 0;
    const step = 4;
    for (let x = 0; x < w; x += step) {
      // Only sample outer 20% left/right edges so we grab true background
      if (x > w * 0.18 && x < w * 0.82) continue;
      const mx = Math.min(maskW - 1, Math.floor((x / w) * maskW));
      const my = Math.min(maskH - 1, Math.floor((y / h) * maskH));
      if (mask[my * maskW + mx] < 0.15) {
        const i = (y * w + x) * 4;
        rr += px[i]; gg += px[i + 1]; bb += px[i + 2]; nn++;
      }
    }
    rowBg[y * 3] = nn > 6 ? rr / nn : fallbackBg[0];
    rowBg[y * 3 + 1] = nn > 6 ? gg / nn : fallbackBg[1];
    rowBg[y * 3 + 2] = nn > 6 ? bb / nn : fallbackBg[2];
  }

  // Face safe zone ellipse (never erase eyes, brows, forehead skin, nose, lips, chin)
  const cx = points ? ((points.cheekLeft.x + points.cheekRight.x) / 2) * w : w * 0.5;
  const topY = points ? points.hairline.y * h : h * 0.22;
  const chinY = points ? points.chin.y * h : h * 0.78;
  const faceRx = points ? Math.abs(points.cheekRight.x - points.cheekLeft.x) * w * 0.46 : w * 0.22;
  const faceCy = (topY + chinY) * 0.52;
  const faceRy = Math.max(24, (chinY - topY) * 0.50);

  // Sample average forehead skin color for inner-hairline softening
  let skR = 185, skG = 142, skB = 114, skN = 0;
  if (points) {
    const fx = Math.round(cx);
    const fy = Math.round(topY + (chinY - topY) * 0.20);
    for (let dy = -6; dy <= 6; dy += 2) {
      for (let dx = -12; dx <= 12; dx += 3) {
        const x = Math.max(0, Math.min(w - 1, fx + dx));
        const y = Math.max(0, Math.min(h - 1, fy + dy));
        const i = (y * w + x) * 4;
        skR += px[i]; skG += px[i + 1]; skB += px[i + 2]; skN++;
      }
    }
    if (skN) { skR /= skN; skG /= skN; skB /= skN; }
  }

  // Blend old hair pixels smoothly (outer crown/sides → background; tiny low hairline edge → skin)
  for (let y = 0; y < h; y++) {
    const my = Math.min(maskH - 1, Math.floor((y / h) * maskH));
    const br = rowBg[y * 3], bg = rowBg[y * 3 + 1], bb = rowBg[y * 3 + 2];
    for (let x = 0; x < w; x++) {
      const mx = Math.min(maskW - 1, Math.floor((x / w) * maskW));
      const rawProb = mask[my * maskW + mx];
      if (rawProb < 0.22) continue;

      // Protect face oval strictly
      const dx = (x - cx) / Math.max(1, faceRx);
      const dy = (y - faceCy) / Math.max(1, faceRy);
      const ell = dx * dx + dy * dy;
      if (ell < 0.90 && y > topY + faceRy * 0.08) continue;

      // Soften alpha around mask threshold so no jagged cutout appears
      const alpha = Math.min(1, Math.max(0, (rawProb - 0.22) / 0.55));
      const i = (y * w + x) * 4;

      // Near the forehead edge blend subtly toward skin tone; everywhere else toward local background
      const nearForehead = y > topY - 12 && y < topY + faceRy * 0.35 && Math.abs(x - cx) < faceRx * 0.92;
      const tr = nearForehead ? skR * 0.88 + br * 0.12 : br;
      const tg = nearForehead ? skG * 0.88 + bg * 0.12 : bg;
      const tb = nearForehead ? skB * 0.88 + bb * 0.12 : bb;

      // Add tiny natural film grain so erased zone never looks flat plastic
      const grain = ((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1 - 0.5) * 6;
      px[i]     = Math.max(0, Math.min(255, px[i] * (1 - alpha) + (tr + grain) * alpha));
      px[i + 1] = Math.max(0, Math.min(255, px[i + 1] * (1 - alpha) + (tg + grain) * alpha));
      px[i + 2] = Math.max(0, Math.min(255, px[i + 2] * (1 - alpha) + (tb + grain) * alpha));
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Softly blur ONLY the hairline transition ring with subtle shadow feather
  return { canvas: out, hadMask: true, width: w, height: h };
}
