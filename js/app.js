// FaceCut Atelier — 100% Real-Face App Controller (Zero Demos)
// Supports: Mandatory 4-Side Upload/Camera · Real MediaPipe AI Face Analysis ·
// Real User Face Previews on Every Card · 360° Real-Photo 3D Turntable · Live AR Webcam Try-On
import { t } from './i18n.js';
import {
  FACE_SHAPES,
  detectFace,
  detectFaceVideoFrame,
  analyzeFromControlPoints,
  analyzeSkinTone
} from './face-analyzer.js';
import {
  INDIAN_FACE_TYPES,
  classifyIndianFaceType
} from './indian-face-types.js';
import {
  HAIR_COLORS,
  getRecommendedStyles
} from './hairstyles.js';
import {
  loadHairOverlayImage,
  getImageDrawRect,
  normToCanvas,
  canvasToNorm,
  drawStudioScene,
  drawAlignedHairOverlay,
  renderCardFacePreview,
  exportReportCard
} from './tryon.js';
import { HairViewer3D } from './viewer3d.js';
import { buildHairRemovedBase } from './hair-segmenter.js';

const SLOTS = ['front', 'left', 'right', 'back'];

const state = {
  lang: 'en',
  photos: { front: null, left: null, right: null, back: null },
  photoUrls: { front: null, left: null, right: null, back: null },
  pendingSlot: 'front',
  cameraSlot: 'front',
  activeViewSlot: 'front',
  viewMode: '2d', // '2d' | '3d' | 'ar'
  image: null,
  aspectRatio: 0.8,
  detected: false,
  landmarks: null,
  points: null,
  analysis: null,
  indianTypeId: null,
  skinTone: null,
  compareOriginal: false,
  replaceOldHair: true,
  cleanFrontCanvas: null,
  hadHairMask: false,
  layers: {
    guides: true,
    mesh: false,
    handles: false
  },
  filters: {
    gender: 'all',
    hairType: 'all',
    length: 'all'
  },
  tryon: {
    style: null,
    scale: 1.0,
    offsetY: 0,
    rotate: 0,
    opacity: 0.94,
    color: HAIR_COLORS[0].hex
  },
  overlayImg: null,
  draggingPoint: null,
  cameraStream: null,
  arStream: null,
  arRafId: null,
  arStyleIndex: 0,
  arLastVideoTime: -1,
  arBusy: false
};

const $ = (id) => document.getElementById(id);
const els = {
  heroView: $('heroView'),
  workspaceView: $('workspaceView'),
  navResetBtn: $('navResetBtn'),
  brandHomeBtn: $('brandHomeBtn'),
  slotFileInput: $('slotFileInput'),
  uploadProgressBadge: $('uploadProgressBadge'),
  uploadProgressFill: $('uploadProgressFill'),
  gateHint: $('gateHint'),
  analyzeAllBtn: $('analyzeAllBtn'),
  heroLiveArBtn: $('heroLiveArBtn'),
  mode2dBtn: $('mode2dBtn'),
  mode3dBtn: $('mode3dBtn'),
  modeArBtn: $('modeArBtn'),
  canvasStage: $('canvasStage'),
  studioCanvas: $('studioCanvas'),
  viewer3dStage: $('viewer3dStage'),
  viewer3dMount: $('viewer3dMount'),
  viewer3dBadge: $('viewer3dBadge'),
  viewer3dControls: $('viewer3dControls'),
  arStage: $('arStage'),
  arVideo: $('arVideo'),
  arCanvas: $('arCanvas'),
  arShapeBadge: $('arShapeBadge'),
  arControls: $('arControls'),
  arPrevStyleBtn: $('arPrevStyleBtn'),
  arNextStyleBtn: $('arNextStyleBtn'),
  arSnapBtn: $('arSnapBtn'),
  toggleAutoSpin: $('toggleAutoSpin'),
  save3dBtn: $('save3dBtn'),
  studioToggles: $('studioToggles'),
  scanOverlay: $('scanOverlay'),
  detectionStatusChip: $('detectionStatusChip'),
  detectionStatusText: $('detectionStatusText'),
  dragTip: $('dragTip'),
  toggleGuides: $('toggleGuides'),
  toggleMesh: $('toggleMesh'),
  toggleHandles: $('toggleHandles'),
  toggleReplaceHair: $('toggleReplaceHair'),
  compareOriginalBtn: $('compareOriginalBtn'),
  tryonDrawer: $('tryonDrawer'),
  tryonStyleName: $('tryonStyleName'),
  closeTryonBtn: $('closeTryonBtn'),
  tryonScale: $('tryonScale'),
  tryonOffsetY: $('tryonOffsetY'),
  tryonRotate: $('tryonRotate'),
  tryonOpacity: $('tryonOpacity'),
  tryonSwatches: $('tryonSwatches'),
  downloadLookBtn: $('downloadLookBtn'),
  changePhotoBtn: $('changePhotoBtn'),
  downloadReportBtn: $('downloadReportBtn'),
  shapeEmblem: $('shapeEmblem'),
  verdictConfidence: $('verdictConfidence'),
  verdictSecondary: $('verdictSecondary'),
  verdictShapeName: $('verdictShapeName'),
  verdictTagline: $('verdictTagline'),
  verdictDescription: $('verdictDescription'),
  verdictTraits: $('verdictTraits'),
  topCutsChips: $('topCutsChips'),
  indianTypeTitle: $('indianTypeTitle'),
  indianTypeBadge: $('indianTypeBadge'),
  indianTypeDesc: $('indianTypeDesc'),
  indianBeardTip: $('indianBeardTip'),
  indianTypePills: $('indianTypePills'),
  metricsGrid: $('metricsGrid'),
  similarityList: $('similarityList'),
  detectedSkinSwatch: $('detectedSkinSwatch'),
  detectedToneTitle: $('detectedToneTitle'),
  detectedToneDesc: $('detectedToneDesc'),
  recommendedColors: $('recommendedColors'),
  recCount: $('recCount'),
  hairstylesGrid: $('hairstylesGrid'),
  avoidList: $('avoidList'),
  cameraModal: $('cameraModal'),
  cameraTitle: $('cameraTitle'),
  cameraVideo: $('cameraVideo'),
  closeCameraBtn: $('closeCameraBtn'),
  cameraCancelBtn: $('cameraCancelBtn'),
  capturePhotoBtn: $('capturePhotoBtn'),
  countdownOverlay: $('countdownOverlay'),
  detailModal: $('detailModal'),
  detailModalBody: $('detailModalBody'),
  closeDetailBtn: $('closeDetailBtn'),
  toast: $('toast')
};

const ctx = els.studioCanvas.getContext('2d');
const viewer3d = new HairViewer3D(els.viewer3dMount);
let toastTimer = null;

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3200);
}

function loadImageFromSrc(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = t(key, state.lang);
    if (key === 'hero.title') el.innerHTML = val;
    else el.textContent = val;
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  });
  updateUploadProgress();
  if (state.analysis) {
    renderAnalysisResults();
    updateStatusChip();
    if (state.tryon.style) {
      els.tryonStyleName.textContent = state.tryon.style.name[state.lang];
      els.viewer3dBadge.textContent = state.tryon.style.name[state.lang];
    }
  }
}

function updateUploadProgress() {
  const count = SLOTS.filter(s => !!state.photoUrls[s]).length;
  els.uploadProgressBadge.textContent = `${count} / 4`;
  els.uploadProgressBadge.classList.toggle('complete', count === 4);
  els.uploadProgressFill.style.width = `${(count / 4) * 100}%`;
  els.analyzeAllBtn.disabled = count < 4;
  els.gateHint.textContent = count === 4
    ? t('upload.progressReady', state.lang)
    : t('upload.needMore', state.lang);
}

function setSlotPhoto(slot, dataUrl, img) {
  state.photoUrls[slot] = dataUrl;
  state.photos[slot] = img;
  const card = document.querySelector(`.angle-slot[data-slot="${slot}"]`);
  const preview = $(`slotPreview-${slot}`);
  if (card) card.classList.add('filled');
  if (preview) {
    preview.innerHTML = `<img src="${dataUrl}" alt="${slot} photo" /><span class="slot-done-check">✓</span>`;
  }
  const thumb = $(`thumbImg-${slot}`);
  if (thumb) thumb.src = dataUrl;
  updateUploadProgress();
}

function syncWorkspaceThumbs() {
  SLOTS.forEach(s => {
    const thumb = $(`thumbImg-${s}`);
    if (thumb && state.photoUrls[s]) thumb.src = state.photoUrls[s];
  });
}

function updateStatusChip() {
  const dot = els.detectionStatusChip.querySelector('.status-dot');
  if (state.activeViewSlot !== 'front') {
    dot.classList.remove('manual');
    els.detectionStatusText.textContent = `${state.activeViewSlot.toUpperCase()} VIEW`;
    return;
  }
  if (state.detected) {
    dot.classList.remove('manual');
    els.detectionStatusText.textContent = t('studio.autoDetected', state.lang);
  } else {
    dot.classList.add('manual');
    els.detectionStatusText.textContent = t('studio.manualMode', state.lang);
  }
}

function syncCanvasSize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = els.canvasStage.clientWidth || 400;
  const h = els.canvasStage.clientHeight || 450;
  if (els.studioCanvas.width !== Math.round(w * dpr) || els.studioCanvas.height !== Math.round(h * dpr)) {
    els.studioCanvas.width = Math.round(w * dpr);
    els.studioCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return { w, h };
}

function renderCanvas() {
  const activeImg = state.photos[state.activeViewSlot] || state.image;
  if (!activeImg) return;
  state.image = activeImg;
  const { w, h } = syncCanvasSize();

  if (state.activeViewSlot === 'front') {
    drawStudioScene(ctx, w, h, state, state.overlayImg);
  } else {
    ctx.clearRect(0, 0, w, h);
    const rect = getImageDrawRect(activeImg, w, h);
    ctx.drawImage(activeImg, rect.x, rect.y, rect.w, rect.h);
  }
}

// Live AR Real-Time Camera Mode (MediaPipe VIDEO mode)
function stopLiveAr() {
  if (state.arRafId) {
    cancelAnimationFrame(state.arRafId);
    state.arRafId = null;
  }
  if (state.arStream) {
    state.arStream.getTracks().forEach(track => track.stop());
    state.arStream = null;
  }
  els.arVideo.srcObject = null;
  state.arBusy = false;
  state.arLastVideoTime = -1;
}

async function startLiveAr() {
  stopLiveAr();
  try {
    state.arStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } },
      audio: false
    });
    els.arVideo.srcObject = state.arStream;
    await els.arVideo.play();
  } catch {
    showToast(t('toast.cameraError', state.lang));
    return false;
  }

  // Default fallback analysis so recommendations appear even before 4-side upload
  if (!state.analysis) {
    state.analysis = analyzeFromControlPoints({
      hairline: { x: 0.5, y: 0.22 }, foreheadLeft: { x: 0.34, y: 0.30 },
      foreheadRight: { x: 0.66, y: 0.30 }, cheekLeft: { x: 0.30, y: 0.48 },
      cheekRight: { x: 0.70, y: 0.48 }, jawLeft: { x: 0.34, y: 0.66 },
      jawRight: { x: 0.66, y: 0.66 }, chin: { x: 0.5, y: 0.76 }
    }, 1);
    state.indianTypeId = classifyIndianFaceType(state.analysis).id;
    state.skinTone = {
      hex: '#c59571',
      title: { en: 'Live Camera Mode', hi: 'Live Camera Mode' },
      description: {
        en: 'Upload 4 photos for exact pixel skin undertone sampling.',
        hi: 'Exact skin undertone ke liye 4 photos upload karein.'
      },
      colors: HAIR_COLORS.slice(0, 4)
    };
  }

  const arCtx = els.arCanvas.getContext('2d');
  let frameCount = 0;

  const loop = async () => {
    if (state.viewMode !== 'ar' || !state.arStream) return;
    state.arRafId = requestAnimationFrame(loop);

    const vw = els.arVideo.videoWidth;
    const vh = els.arVideo.videoHeight;
    if (!vw || !vh) return;

    const cw = els.arStage.clientWidth || 380;
    const ch = els.arStage.clientHeight || 428;
    if (els.arCanvas.width !== cw || els.arCanvas.height !== ch) {
      els.arCanvas.width = cw;
      els.arCanvas.height = ch;
    }

    // Draw mirrored webcam feed cover-fitted
    const scale = Math.max(cw / vw, ch / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    const rect = { x: (cw - dw) / 2, y: (ch - dh) / 2, w: dw, h: dh };

    arCtx.save();
    arCtx.translate(cw, 0);
    arCtx.scale(-1, 1);
    arCtx.drawImage(els.arVideo, rect.x, rect.y, rect.w, rect.h);
    arCtx.restore();

    // Real-time MediaPipe tracking
    if (els.arVideo.currentTime !== state.arLastVideoTime && !state.arBusy) {
      state.arLastVideoTime = els.arVideo.currentTime;
      state.arBusy = true;
      try {
        const res = await detectFaceVideoFrame(els.arVideo, performance.now());
        if (res) {
          state.points = res.points;
          state.analysis = res.analysis;
          state.indianTypeId = classifyIndianFaceType(res.analysis).id;

          const recs = getRecommendedStyles(res.analysis.primary, state.filters);
          const chosen = state.tryon.style && recs.some(r => r.id === state.tryon.style.id)
            ? state.tryon.style
            : recs[state.arStyleIndex % Math.max(1, recs.length)];

          if (chosen && (!state.tryon.style || state.tryon.style.id !== chosen.id)) {
            state.tryon.style = chosen;
            state.overlayImg = await loadHairOverlayImage(chosen.shapeKey, state.tryon.color);
          }

          if (chosen) {
            els.arShapeBadge.textContent = `${FACE_SHAPES[res.analysis.primary].label.en} · ${chosen.name[state.lang]}`;
            els.tryonStyleName.textContent = chosen.name[state.lang];
          }

          // Update dashboard cards smoothly every ~30 tracked frames
          if (++frameCount % 30 === 1) {
            renderAnalysisResults(true);
          }
        } else {
          els.arShapeBadge.textContent = state.lang === 'hi' ? 'Apna chehra camera ke saamne rakhein' : 'Center your face in camera';
        }
      } catch {
        // Keep video stream smooth if a frame drops
      } finally {
        state.arBusy = false;
      }
    }

    // Draw live hair overlay every frame using latest tracked points
    if (state.points && state.overlayImg && state.tryon.style) {
      drawAlignedHairOverlay(arCtx, state.overlayImg, state.points, rect, {
        scale: state.tryon.scale,
        offsetY: state.tryon.offsetY,
        rotate: state.tryon.rotate,
        opacity: state.tryon.opacity
      });
    }
  };
  loop();
  return true;
}

// Switch between 2D Photos | 360° Real 3D | Live AR
async function setViewMode(mode, styleToShow = null) {
  if (mode !== 'ar') stopLiveAr();
  if (mode === '3d' && SLOTS.some(s => !state.photos[s])) {
    showToast(t('upload.needMore', state.lang));
    return;
  }

  state.viewMode = mode;
  els.mode2dBtn.classList.toggle('active', mode === '2d');
  els.mode3dBtn.classList.toggle('active', mode === '3d');
  els.modeArBtn.classList.toggle('active', mode === 'ar');

  els.canvasStage.classList.toggle('hidden', mode !== '2d');
  els.studioToggles.classList.toggle('hidden', mode !== '2d');
  els.viewer3dStage.classList.toggle('hidden', mode !== '3d');
  els.viewer3dControls.classList.toggle('hidden', mode !== '3d');
  els.arStage.classList.toggle('hidden', mode !== 'ar');
  els.arControls.classList.toggle('hidden', mode !== 'ar');

  if (mode === '3d' && state.analysis) {
    const activeStyle = styleToShow || state.tryon.style || getRecommendedStyles(state.analysis.primary, state.filters)[0];
    if (activeStyle) {
      state.tryon.style = activeStyle;
      state.overlayImg = await loadHairOverlayImage(activeStyle.shapeKey, state.tryon.color);
      els.tryonStyleName.textContent = activeStyle.name[state.lang];
      els.viewer3dBadge.textContent = activeStyle.name[state.lang];
      els.tryonDrawer.classList.remove('hidden');
      renderSwatches();
      renderRecommendations();
      await sync3DModel();
    }
    viewer3d.resize();
  } else if (mode === 'ar') {
    els.tryonDrawer.classList.remove('hidden');
    renderSwatches();
    const ok = await startLiveAr();
    if (!ok && state.photos.front) {
      await setViewMode('2d');
    }
  } else {
    renderCanvas();
  }
}

async function sync3DModel() {
  if (!state.analysis || !state.tryon.style || !state.photos.front) return;
  els.viewer3dBadge.textContent = state.tryon.style.name[state.lang];
  await viewer3d.update({
    photos: {
      ...state.photos,
      front: (state.replaceOldHair && state.cleanFrontCanvas) ? state.cleanFrontCanvas : state.photos.front
    },
    points: state.points,
    overlayImg: state.overlayImg,
    hairHex: state.tryon.color,
    styleName: state.tryon.style.name[state.lang],
    drawOpts: {
      scale: state.tryon.scale,
      offsetY: state.tryon.offsetY,
      rotate: state.tryon.rotate,
      opacity: state.tryon.opacity
    }
  });
}

function switchToWorkspace() {
  els.heroView.classList.add('hidden');
  els.workspaceView.classList.remove('hidden');
  els.navResetBtn.classList.remove('hidden');
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function switchToHero() {
  stopLiveAr();
  els.workspaceView.classList.add('hidden');
  els.heroView.classList.remove('hidden');
  els.navResetBtn.classList.add('hidden');
  closeTryon();
}

// Analyze user's 4 mandatory real photos
async function analyzeUploaded4SideSet() {
  if (SLOTS.some(s => !state.photos[s])) {
    showToast(t('upload.needMore', state.lang));
    return;
  }

  state.activeViewSlot = 'front';
  state.image = state.photos.front;
  state.landmarks = null;
  state.tryon.style = null;
  state.overlayImg = null;
  state.compareOriginal = false;
  els.tryonDrawer.classList.add('hidden');
  els.compareOriginalBtn.classList.remove('active');

  syncWorkspaceThumbs();
  switchToWorkspace();
  await setViewMode('2d');
  const { w, h } = syncCanvasSize();
  ctx.clearRect(0, 0, w, h);
  const rect = getImageDrawRect(state.photos.front, w, h);
  ctx.drawImage(state.photos.front, rect.x, rect.y, rect.w, rect.h);

  els.scanOverlay.classList.remove('hidden');
  const start = performance.now();
  const result = await detectFace(state.photos.front);
  const elapsed = performance.now() - start;
  if (elapsed < 600) await new Promise(r => setTimeout(r, 600 - elapsed));
  els.scanOverlay.classList.add('hidden');

  state.detected = result.detected;
  state.landmarks = result.landmarks;
  state.points = result.points;
  state.aspectRatio = result.aspectRatio;
  state.analysis = result.analysis;
  state.indianTypeId = classifyIndianFaceType(result.analysis).id;
  state.skinTone = result.skinTone;
  state.cleanFrontCanvas = null;
  state.hadHairMask = false;

  // Run MediaPipe Hair Segmenter to cleanly remove old hair before overlaying new natural strands!
  els.scanOverlay.classList.remove('hidden');
  $('scanBadge').textContent = state.lang === 'hi'
    ? 'Purane baal remove karke natural hair set kar rahe hain…'
    : 'Removing old hair for natural preview…';
  try {
    const seg = await buildHairRemovedBase(state.photos.front, state.points);
    state.cleanFrontCanvas = seg.canvas;
    state.hadHairMask = seg.hadMask;
  } catch {
    state.cleanFrontCanvas = null;
    state.hadHairMask = false;
  }
  els.scanOverlay.classList.add('hidden');
  $('scanBadge').textContent = t('studio.scanning', state.lang);

  // Auto-select #1 recommended style on user's photo right away!
  const topStyle = getRecommendedStyles(result.analysis.primary, state.filters)[0];
  if (topStyle) {
    state.tryon.style = topStyle;
    state.overlayImg = await loadHairOverlayImage(topStyle.shapeKey, state.tryon.color);
    els.tryonStyleName.textContent = topStyle.name[state.lang];
    els.tryonDrawer.classList.remove('hidden');
    renderSwatches();
  }

  state.layers.handles = !result.detected;
  state.layers.guides = true;
  syncLayerToggles();
  syncThumbActive();
  updateStatusChip();
  renderCanvas();
  renderAnalysisResults();

  if (!result.detected) showToast(t('toast.noFace', state.lang));
}

function handleFileForSlot(slot, file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = async (ev) => {
    try {
      const img = await loadImageFromSrc(ev.target.result);
      setSlotPhoto(slot, ev.target.result, img);
    } catch {
      showToast('Could not load image.');
    }
  };
  reader.readAsDataURL(file);
}

// Live hairline recalibration also stays fast & crisp
function recomputeFromPoints() {
  if (!state.photos.front) return;
  state.analysis = analyzeFromControlPoints(state.points, state.aspectRatio);
  state.indianTypeId = classifyIndianFaceType(state.analysis).id;
  state.skinTone = analyzeSkinTone(state.photos.front, state.points);
  renderCanvas();
  renderAnalysisResults();
  if (state.viewMode === '3d') sync3DModel();
}

function syncThumbActive() {
  document.querySelectorAll('.thumb-angle').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.viewSlot === state.activeViewSlot);
  });
}

function renderAnalysisResults(skipHeavyCards = false) {
  const { primary, secondary, confidence, breakdown, metrics } = state.analysis;
  const shapeInfo = FACE_SHAPES[primary];
  const lang = state.lang;

  els.shapeEmblem.innerHTML = `
    <svg viewBox="0 0 100 116" width="60" height="70" fill="rgba(216,180,108,0.12)" stroke="currentColor" stroke-width="3">
      <path d="${shapeInfo.svgPath}" />
    </svg>
  `;
  els.verdictConfidence.textContent = `${confidence}% ${t('card.match', lang)}`;
  if (secondary) {
    els.verdictSecondary.textContent = lang === 'hi'
      ? `Halka ${FACE_SHAPES[secondary].label.hi} touch`
      : `Hints of ${FACE_SHAPES[secondary].label.en}`;
    els.verdictSecondary.classList.remove('hidden');
  } else {
    els.verdictSecondary.classList.add('hidden');
  }
  els.verdictShapeName.textContent = shapeInfo.title[lang];
  els.verdictTagline.textContent = shapeInfo.tagline[lang];
  els.verdictDescription.textContent = shapeInfo.description[lang];
  els.verdictTraits.innerHTML = shapeInfo.traits[lang]
    .map(tr => `<span class="trait-tag">${tr}</span>`)
    .join('');

  // Top 3 Suggested Haircuts Right Inside Verdict Card!
  const recs = getRecommendedStyles(primary, state.filters);
  els.topCutsChips.innerHTML = recs.slice(0, 3).map((s, idx) => `
    <button type="button" class="top-cut-chip" data-quick-try="${s.id}">#${idx + 1} ${s.name[lang]}</button>
  `).join('');
  els.topCutsChips.querySelectorAll('.top-cut-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const style = recs.find(r => r.id === btn.dataset.quickTry);
      if (style) activateTryon2D(style);
    });
  });

  // Indian Face Type Card
  const indianType = INDIAN_FACE_TYPES[state.indianTypeId] || classifyIndianFaceType(state.analysis);
  els.indianTypeTitle.textContent = indianType.name[lang];
  els.indianTypeBadge.textContent = indianType.badge[lang];
  els.indianTypeDesc.textContent = indianType.description[lang];
  els.indianBeardTip.textContent = indianType.beardTip[lang];
  els.indianTypePills.innerHTML = Object.values(INDIAN_FACE_TYPES).map(it => `
    <button type="button" class="indian-pill ${it.id === indianType.id ? 'active' : ''}" data-indian-id="${it.id}">
      ${it.shortLabel[lang]}
    </button>
  `).join('');
  els.indianTypePills.querySelectorAll('.indian-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.indianTypeId = btn.dataset.indianId;
      renderAnalysisResults();
    });
  });

  // Metrics
  const lwHint = metrics.lengthToWidth > 1.47 ? 'Elongated' : metrics.lengthToWidth < 1.22 ? 'Compact' : 'Balanced';
  const fcHint = metrics.foreheadToCheek > 0.92 ? 'Broad' : metrics.foreheadToCheek < 0.80 ? 'Narrower' : 'Balanced';
  const jcHint = metrics.jawToCheek > 0.84 ? 'Strong' : metrics.jawToCheek < 0.71 ? 'Tapered' : 'Soft';
  const jaHint = metrics.jawAngle < 131 ? 'Angular' : metrics.jawAngle > 140 ? 'Rounded' : 'Gentle';

  els.metricsGrid.innerHTML = `
    <div class="metric-box"><span class="metric-label">Length / Width</span><span class="metric-val">${metrics.lengthToWidth.toFixed(2)}</span><span class="metric-hint">${lwHint}</span></div>
    <div class="metric-box"><span class="metric-label">Forehead / Cheek</span><span class="metric-val">${metrics.foreheadToCheek.toFixed(2)}</span><span class="metric-hint">${fcHint}</span></div>
    <div class="metric-box"><span class="metric-label">Jaw / Cheek</span><span class="metric-val">${metrics.jawToCheek.toFixed(2)}</span><span class="metric-hint">${jcHint}</span></div>
    <div class="metric-box"><span class="metric-label">Jaw Angle</span><span class="metric-val">${Math.round(metrics.jawAngle)}°</span><span class="metric-hint">${jaHint}</span></div>
  `;

  els.similarityList.innerHTML = breakdown.map((item, idx) => `
    <div class="sim-row ${idx === 0 ? 'top' : ''}">
      <span class="sim-name">${FACE_SHAPES[item.shape].label.en}</span>
      <div class="sim-track"><div class="sim-fill" style="width: ${item.score}%"></div></div>
      <span class="sim-pct">${item.score}%</span>
    </div>
  `).join('');

  if (state.skinTone) {
    els.detectedSkinSwatch.style.background = state.skinTone.hex;
    els.detectedToneTitle.textContent = state.skinTone.title[lang];
    els.detectedToneDesc.textContent = state.skinTone.description[lang];
    els.recommendedColors.innerHTML = state.skinTone.colors.map(col => `
      <button type="button" class="color-chip" data-color="${col.hex}">
        <span class="color-dot" style="background: ${col.hex}"></span><span>${col.name}</span>
      </button>
    `).join('');
    els.recommendedColors.querySelectorAll('.color-chip').forEach(btn => {
      btn.addEventListener('click', () => applyTryonColor(btn.dataset.color, true));
    });
  }

  if (!skipHeavyCards) {
    renderRecommendations();
  }

  els.avoidList.innerHTML = shapeInfo.avoid[lang]
    .map(item => `<li><strong>${item.name}:</strong> ${item.reason}</li>`)
    .join('');
}

// Render every hairstyle card WITH THE USER'S OWN REAL FACE + THAT HAIRSTYLE!
function renderRecommendations() {
  const lang = state.lang;
  const indianType = INDIAN_FACE_TYPES[state.indianTypeId];
  const baseList = getRecommendedStyles(state.analysis.primary, state.filters);
  const list = baseList.map(s => ({
    ...s,
    indianBoost: indianType?.bestStyles?.includes(s.id) || false
  })).sort((a, b) => (b.matchScore + (b.indianBoost ? 2 : 0)) - (a.matchScore + (a.indianBoost ? 2 : 0)));

  els.recCount.textContent = `${list.length} ${list.length === 1 ? 'style' : 'styles'}`;
  if (!list.length) {
    els.hairstylesGrid.innerHTML = `<div class="empty-state">${t('empty.styles', lang)}</div>`;
    return;
  }

  els.hairstylesGrid.innerHTML = list.map(style => {
    const isActive = state.tryon.style?.id === style.id;
    return `
      <article class="style-card ${isActive ? 'active-tryon' : ''}">
        <div class="style-preview style-preview-real">
          <canvas class="card-face-canvas" width="320" height="360" data-card-shape="${style.shapeKey}" data-card-id="${style.id}"></canvas>
          <span class="gender-badge">${style.gender}${style.indianBoost ? ' · ★' : ''}</span>
          <span class="match-badge">${style.matchScore}% ${t('card.match', lang)}</span>
          <button type="button" class="before-badge" data-before-id="${style.id}">${t('card.before', lang)}</button>
        </div>
        <div class="style-body">
          <h3 class="style-name">${style.name[lang]}</h3>
          <div class="style-tags">
            <span class="mini-tag">${style.length}</span>
            <span class="mini-tag">${style.maintenance[lang]} care</span>
            ${style.hairTypes.slice(0, 2).map(ht => `<span class="mini-tag">${ht}</span>`).join('')}
          </div>
          <p class="style-why">${style.why[lang]}</p>
          <div class="style-actions-3">
            <button type="button" class="btn-card-3d ${isActive && state.viewMode === '3d' ? 'active' : ''}" data-view3d-id="${style.id}">
              ${t('card.view3d', lang)}
            </button>
            <button type="button" class="btn-card-tryon ${isActive && state.viewMode === '2d' ? 'active' : ''}" data-tryon-id="${style.id}">
              ${t('card.tryOn', lang)}
            </button>
            <button type="button" class="btn-card-detail" data-detail-id="${style.id}">
              ${t('card.details', lang)}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Paint the USER'S REAL FRONT PHOTO (with old hair cleanly removed!) + NATURAL HUMAN HAIR STRANDS!
  const frontImg = state.photos.front;
  const cardBaseImg = (state.replaceOldHair && state.cleanFrontCanvas) ? state.cleanFrontCanvas : frontImg;
  els.hairstylesGrid.querySelectorAll('.card-face-canvas').forEach(async (canvas) => {
    const shapeKey = canvas.dataset.cardShape;
    if (cardBaseImg) {
      const overlay = await loadHairOverlayImage(shapeKey, state.tryon.color);
      renderCardFacePreview(canvas, cardBaseImg, state.points, overlay, { opacity: 0.96 });
    } else {
      const cctx = canvas.getContext('2d');
      cctx.fillStyle = '#181512';
      cctx.fillRect(0, 0, canvas.width, canvas.height);
      const overlay = await loadHairOverlayImage(shapeKey, state.tryon.color);
      if (overlay) cctx.drawImage(overlay, 20, 20, 280, 320);
      cctx.fillStyle = '#a89f92';
      cctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText('Upload photo or use Live AR', 160, 332);
    }
  });

  // Hold "Original" button to compare Before / After on any card
  els.hairstylesGrid.querySelectorAll('.before-badge').forEach(btn => {
    const cardCanvas = btn.closest('.style-preview').querySelector('.card-face-canvas');
    const shapeKey = cardCanvas.dataset.cardShape;
    const showBefore = () => {
      if (frontImg) renderCardFacePreview(cardCanvas, frontImg, state.points, null, { originalOnly: true });
    };
    const showAfter = async () => {
      if (!cardBaseImg) return;
      const overlay = await loadHairOverlayImage(shapeKey, state.tryon.color);
      renderCardFacePreview(cardCanvas, cardBaseImg, state.points, overlay, { opacity: 0.96 });
    };
    btn.addEventListener('pointerdown', showBefore);
    btn.addEventListener('pointerup', showAfter);
    btn.addEventListener('pointerleave', showAfter);
  });

  els.hairstylesGrid.querySelectorAll('[data-view3d-id]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const style = list.find(s => s.id === btn.dataset.view3dId);
      if (!style) return;
      state.tryon.style = style;
      state.overlayImg = await loadHairOverlayImage(style.shapeKey, state.tryon.color);
      await setViewMode('3d', style);
      if (window.innerWidth < 1024) els.viewer3dStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  els.hairstylesGrid.querySelectorAll('[data-tryon-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const style = list.find(s => s.id === btn.dataset.tryonId);
      if (style) activateTryon2D(style);
    });
  });

  els.hairstylesGrid.querySelectorAll('[data-detail-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const style = list.find(s => s.id === btn.dataset.detailId);
      if (style) openDetailModal(style);
    });
  });
}

async function activateTryon2D(style) {
  if (state.viewMode === 'ar') {
    state.tryon.style = style;
    state.overlayImg = await loadHairOverlayImage(style.shapeKey, state.tryon.color);
    els.tryonStyleName.textContent = style.name[state.lang];
    els.arShapeBadge.textContent = `${FACE_SHAPES[state.analysis.primary].label.en} · ${style.name[state.lang]}`;
    renderRecommendations();
    return;
  }
  state.activeViewSlot = 'front';
  syncThumbActive();
  state.tryon.style = style;
  state.tryon.scale = 1.0;
  state.tryon.offsetY = 0;
  state.tryon.rotate = 0;
  state.tryon.opacity = 0.94;
  els.tryonScale.value = 1.0;
  els.tryonOffsetY.value = 0;
  els.tryonRotate.value = 0;
  els.tryonOpacity.value = 0.94;

  els.tryonStyleName.textContent = style.name[state.lang];
  els.tryonDrawer.classList.remove('hidden');
  state.overlayImg = await loadHairOverlayImage(style.shapeKey, state.tryon.color);
  state.compareOriginal = false;
  els.compareOriginalBtn.classList.remove('active');
  renderSwatches();
  await setViewMode('2d');
  renderRecommendations();

  if (window.innerWidth < 1024) els.canvasStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function closeTryon() {
  state.tryon.style = null;
  state.overlayImg = null;
  els.tryonDrawer.classList.add('hidden');
  renderCanvas();
  if (state.analysis) renderRecommendations();
}

async function applyTryonColor(hex, notify = false) {
  state.tryon.color = hex;
  renderSwatches();
  if (state.tryon.style) {
    state.overlayImg = await loadHairOverlayImage(state.tryon.style.shapeKey, hex);
    renderCanvas();
    if (state.viewMode === '3d') await sync3DModel();
    if (notify) showToast(t('toast.colorApplied', state.lang));
  }
  if (state.analysis) renderRecommendations();
}

function renderSwatches() {
  const allColors = [...HAIR_COLORS];
  if (!allColors.some(c => c.hex.toLowerCase() === state.tryon.color.toLowerCase())) {
    allColors.push({ name: 'Custom', hex: state.tryon.color });
  }
  els.tryonSwatches.innerHTML = allColors.map(col => `
    <button type="button" class="swatch-btn ${col.hex.toLowerCase() === state.tryon.color.toLowerCase() ? 'active' : ''}"
      style="background: ${col.hex}" title="${col.name}" data-swatch="${col.hex}"></button>
  `).join('');
  els.tryonSwatches.querySelectorAll('.swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => applyTryonColor(btn.dataset.swatch, false));
  });
}

async function openDetailModal(style) {
  const lang = state.lang;
  els.detailModalBody.innerHTML = `
    <div class="detail-hero">
      <div class="detail-preview detail-preview-real"><canvas id="detailFaceCanvas" width="280" height="336"></canvas></div>
      <div>
        <span class="pill-gold">${style.matchScore}% ${t('card.match', lang)}</span>
        <h2>${style.name[lang]}</h2>
        <div class="style-tags">
          <span class="mini-tag">${style.gender}</span>
          <span class="mini-tag">${style.length}</span>
          ${style.hairTypes.map(ht => `<span class="mini-tag">${ht}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="detail-block"><h4>${t('detail.why', lang)}</h4><p>${style.why[lang]}</p></div>
    <div class="detail-block barber-script-box">
      <div class="barber-head">
        <h4>${t('detail.barber', lang)}</h4>
        <button type="button" class="copy-script-btn" id="copyScriptBtn">${t('detail.copy', lang)}</button>
      </div>
      <p>${style.barber[lang]}</p>
    </div>
    <div class="detail-block"><h4>${t('detail.styling', lang)}</h4><p>${style.styling[lang]}</p></div>
    <div class="detail-meta-grid">
      <div class="detail-block" style="margin:0"><h4>${t('detail.maintenance', lang)}</h4><p>${style.maintenance[lang]}</p></div>
      <div class="detail-block" style="margin:0"><h4>${t('detail.products', lang)}</h4><p>${style.products[lang]}</p></div>
    </div>
    <div class="style-actions">
      <button type="button" class="btn-primary" id="detailView3dBtn">${t('card.view3d', lang)}</button>
      <button type="button" class="btn-secondary" id="detailTryonBtn">${t('detail.tryNow', lang)}</button>
    </div>
  `;
  els.detailModal.classList.remove('hidden');

  if (state.photos.front) {
    const overlay = await loadHairOverlayImage(style.shapeKey, state.tryon.color);
    const modalBase = (state.replaceOldHair && state.cleanFrontCanvas) ? state.cleanFrontCanvas : state.photos.front;
    renderCardFacePreview($('detailFaceCanvas'), modalBase, state.points, overlay, { opacity: 0.96 });
  }

  $('copyScriptBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(style.barber[lang]);
      $('copyScriptBtn').textContent = t('detail.copied', lang);
      setTimeout(() => { $('copyScriptBtn').textContent = t('detail.copy', lang); }, 1800);
    } catch { showToast('Copy unavailable'); }
  });
  $('detailView3dBtn').addEventListener('click', async () => {
    els.detailModal.classList.add('hidden');
    state.tryon.style = style;
    state.overlayImg = await loadHairOverlayImage(style.shapeKey, state.tryon.color);
    await setViewMode('3d', style);
  });
  $('detailTryonBtn').addEventListener('click', () => {
    els.detailModal.classList.add('hidden');
    activateTryon2D(style);
  });
}

async function downloadTryonSnapshot() {
  if (state.viewMode === '3d') {
    const url = viewer3d.captureDataUrl();
    if (!url) return;
    const link = document.createElement('a');
    link.download = `facecut-360-${state.tryon.style?.id || 'look'}.png`;
    link.href = url;
    link.click();
    showToast(t('toast.lookSaved', state.lang));
    return;
  }
  if (state.viewMode === 'ar') {
    const link = document.createElement('a');
    link.download = `facecut-live-${state.tryon.style?.id || 'look'}.png`;
    link.href = els.arCanvas.toDataURL('image/png');
    link.click();
    showToast(t('toast.lookSaved', state.lang));
    return;
  }
  if (!state.photos.front) return;
  const out = document.createElement('canvas');
  out.width = 800;
  out.height = 1000;
  drawStudioScene(out.getContext('2d'), out.width, out.height, {
    ...state,
    image: state.photos.front,
    layers: { guides: false, mesh: false, handles: false },
    compareOriginal: false
  }, state.overlayImg);
  const link = document.createElement('a');
  link.download = `facecut-tryon-${state.tryon.style?.id || 'look'}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
  showToast(t('toast.lookSaved', state.lang));
}

function syncLayerToggles() {
  els.toggleGuides.classList.toggle('active', state.layers.guides);
  els.toggleMesh.classList.toggle('active', state.layers.mesh);
  els.toggleHandles.classList.toggle('active', state.layers.handles);
  if (els.toggleReplaceHair) els.toggleReplaceHair.classList.toggle('active', state.replaceOldHair);
  els.dragTip.classList.toggle('hidden', !(state.layers.handles && state.activeViewSlot === 'front'));
  els.studioCanvas.style.cursor = state.layers.handles && state.activeViewSlot === 'front' ? 'grab' : 'default';
}

function syncFilterPills() {
  document.querySelectorAll('.filter-group').forEach(group => {
    const key = group.dataset.filterGroup;
    group.querySelectorAll('.pill').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.value === state.filters[key]);
    });
  });
}

// Slot camera capture modal
async function openCameraForSlot(slot) {
  state.cameraSlot = slot;
  const labels = {
    front: t('upload.slotFront', state.lang),
    left: t('upload.slotLeft', state.lang),
    right: t('upload.slotRight', state.lang),
    back: t('upload.slotBack', state.lang)
  };
  els.cameraTitle.textContent = `${t('camera.title', state.lang)} — ${labels[slot]}`;
  try {
    state.cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false
    });
    els.cameraVideo.srcObject = state.cameraStream;
    els.cameraModal.classList.remove('hidden');
  } catch {
    showToast(t('toast.cameraError', state.lang));
  }
}

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach(track => track.stop());
    state.cameraStream = null;
  }
  els.cameraVideo.srcObject = null;
  els.cameraModal.classList.add('hidden');
  els.countdownOverlay.classList.add('hidden');
}

async function captureFromCamera() {
  const video = els.cameraVideo;
  if (!video.videoWidth) return;
  els.capturePhotoBtn.disabled = true;
  els.countdownOverlay.classList.remove('hidden');
  for (let n = 3; n >= 1; n--) {
    els.countdownOverlay.textContent = n;
    await new Promise(r => setTimeout(r, 600));
  }
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const cctx = c.getContext('2d');
  cctx.translate(c.width, 0);
  cctx.scale(-1, 1);
  cctx.drawImage(video, 0, 0);
  const dataUrl = c.toDataURL('image/jpeg', 0.92);
  stopCamera();
  els.capturePhotoBtn.disabled = false;
  const img = await loadImageFromSrc(dataUrl);
  setSlotPhoto(state.cameraSlot, dataUrl, img);
}

function getCanvasPointerPos(ev) {
  const bounds = els.studioCanvas.getBoundingClientRect();
  return { x: ev.clientX - bounds.left, y: ev.clientY - bounds.top };
}

function initEventListeners() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.lang = btn.dataset.lang;
      applyI18n();
    });
  });

  els.navResetBtn.addEventListener('click', switchToHero);
  els.brandHomeBtn.addEventListener('click', switchToHero);
  els.changePhotoBtn.addEventListener('click', switchToHero);

  // 4-Side Upload Slots
  document.querySelectorAll('.angle-slot').forEach(slotEl => {
    const slot = slotEl.dataset.slot;
    $(`slotPreview-${slot}`).addEventListener('click', () => {
      state.pendingSlot = slot;
      els.slotFileInput.click();
    });
    ['dragenter', 'dragover'].forEach(evt => {
      slotEl.addEventListener(evt, (e) => { e.preventDefault(); slotEl.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach(evt => {
      slotEl.addEventListener(evt, (e) => { e.preventDefault(); slotEl.classList.remove('dragover'); });
    });
    slotEl.addEventListener('drop', (e) => handleFileForSlot(slot, e.dataTransfer?.files?.[0]));
  });

  document.querySelectorAll('.slot-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.slot;
      if (btn.dataset.action === 'upload') {
        state.pendingSlot = slot;
        els.slotFileInput.click();
      } else {
        openCameraForSlot(slot);
      }
    });
  });

  els.slotFileInput.addEventListener('change', (e) => {
    handleFileForSlot(state.pendingSlot, e.target.files?.[0]);
    e.target.value = '';
  });

  els.analyzeAllBtn.addEventListener('click', analyzeUploaded4SideSet);

  // Direct Live AR entry from Hero Screen
  els.heroLiveArBtn.addEventListener('click', async () => {
    switchToWorkspace();
    await setViewMode('ar');
    if (state.analysis) renderAnalysisResults();
  });

  // Mode Switcher
  els.mode2dBtn.addEventListener('click', () => setViewMode('2d'));
  els.mode3dBtn.addEventListener('click', () => setViewMode('3d'));
  els.modeArBtn.addEventListener('click', () => setViewMode('ar'));

  // Live AR Prev / Next / Snap
  els.arPrevStyleBtn.addEventListener('click', async () => {
    const recs = getRecommendedStyles(state.analysis?.primary || 'oval', state.filters);
    if (!recs.length) return;
    state.arStyleIndex = (state.arStyleIndex - 1 + recs.length) % recs.length;
    await activateTryon2D(recs[state.arStyleIndex]);
  });
  els.arNextStyleBtn.addEventListener('click', async () => {
    const recs = getRecommendedStyles(state.analysis?.primary || 'oval', state.filters);
    if (!recs.length) return;
    state.arStyleIndex = (state.arStyleIndex + 1) % recs.length;
    await activateTryon2D(recs[state.arStyleIndex]);
  });
  els.arSnapBtn.addEventListener('click', downloadTryonSnapshot);

  // 3D Controls
  document.querySelectorAll('.angle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.angle-btn').forEach(b => b.classList.toggle('active', b === btn));
      viewer3d.setViewAngle(btn.dataset.camAngle);
    });
  });
  els.toggleAutoSpin.addEventListener('click', () => {
    const on = !els.toggleAutoSpin.classList.contains('active');
    els.toggleAutoSpin.classList.toggle('active', on);
    viewer3d.setAutoRotate(on);
  });
  els.save3dBtn.addEventListener('click', downloadTryonSnapshot);

  // 4-Angle Thumbnail Strip
  document.querySelectorAll('.thumb-angle').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.viewSlot;
      if (!state.photos[slot]) return;
      state.activeViewSlot = slot;
      syncThumbActive();
      if (state.viewMode === '3d') {
        viewer3d.setViewAngle(slot);
        document.querySelectorAll('.angle-btn').forEach(b => b.classList.toggle('active', b.dataset.camAngle === slot));
      } else if (state.viewMode === '2d') {
        updateStatusChip();
        syncLayerToggles();
        renderCanvas();
      }
    });
  });

  // Camera modal
  els.closeCameraBtn.addEventListener('click', stopCamera);
  els.cameraCancelBtn.addEventListener('click', stopCamera);
  els.capturePhotoBtn.addEventListener('click', captureFromCamera);

  // Layer toggles
  els.toggleGuides.addEventListener('click', () => {
    state.layers.guides = !state.layers.guides;
    syncLayerToggles();
    renderCanvas();
  });
  els.toggleMesh.addEventListener('click', () => {
    state.layers.mesh = !state.layers.mesh;
    syncLayerToggles();
    renderCanvas();
  });
  els.toggleHandles.addEventListener('click', () => {
    state.layers.handles = !state.layers.handles;
    syncLayerToggles();
    renderCanvas();
  });
  if (els.toggleReplaceHair) {
    els.toggleReplaceHair.addEventListener('click', () => {
      state.replaceOldHair = !state.replaceOldHair;
      syncLayerToggles();
      renderCanvas();
      if (state.analysis) renderRecommendations();
      if (state.viewMode === '3d') sync3DModel();
    });
  }
  els.compareOriginalBtn.addEventListener('click', () => {
    state.compareOriginal = !state.compareOriginal;
    els.compareOriginalBtn.classList.toggle('active', state.compareOriginal);
    renderCanvas();
  });

  // Try-On Sliders
  els.closeTryonBtn.addEventListener('click', closeTryon);
  els.tryonScale.addEventListener('input', (e) => {
    state.tryon.scale = parseFloat(e.target.value);
    renderCanvas();
    if (state.viewMode === '3d') sync3DModel();
  });
  els.tryonOffsetY.addEventListener('input', (e) => {
    state.tryon.offsetY = parseFloat(e.target.value);
    renderCanvas();
    if (state.viewMode === '3d') sync3DModel();
  });
  els.tryonRotate.addEventListener('input', (e) => {
    state.tryon.rotate = parseFloat(e.target.value);
    renderCanvas();
    if (state.viewMode === '3d') sync3DModel();
  });
  els.tryonOpacity.addEventListener('input', (e) => {
    state.tryon.opacity = parseFloat(e.target.value);
    renderCanvas();
    if (state.viewMode === '3d') sync3DModel();
  });
  els.downloadLookBtn.addEventListener('click', downloadTryonSnapshot);

  // Export Report Card
  els.downloadReportBtn.addEventListener('click', async () => {
    if (!state.analysis || !state.photos.front) {
      showToast(t('upload.needMore', state.lang));
      return;
    }
    const recommended = getRecommendedStyles(state.analysis.primary, state.filters);
    await exportReportCard({ state: { ...state, image: state.photos.front }, recommended, lang: state.lang });
    showToast(t('toast.reportSaved', state.lang));
  });

  // Filters
  document.querySelectorAll('.filter-group').forEach(group => {
    const key = group.dataset.filterGroup;
    group.querySelectorAll('.pill').forEach(pill => {
      pill.addEventListener('click', () => {
        state.filters[key] = pill.dataset.value;
        syncFilterPills();
        if (state.analysis) renderRecommendations();
      });
    });
  });

  // Detail modal
  els.closeDetailBtn.addEventListener('click', () => els.detailModal.classList.add('hidden'));
  els.detailModal.addEventListener('click', (e) => {
    if (e.target === els.detailModal) els.detailModal.classList.add('hidden');
  });

  // Pointer dragging for front calibration handles
  els.studioCanvas.addEventListener('pointerdown', (e) => {
    if (!state.layers.handles || state.activeViewSlot !== 'front' || !state.points || !state.photos.front) return;
    const pos = getCanvasPointerPos(e);
    const { w, h } = syncCanvasSize();
    const rect = getImageDrawRect(state.photos.front, w, h);
    let closest = null;
    let minDist = 26;
    for (const [key, pt] of Object.entries(state.points)) {
      const cp = normToCanvas(pt, rect);
      const d = Math.hypot(cp.x - pos.x, cp.y - pos.y);
      if (d < minDist) { minDist = d; closest = key; }
    }
    if (closest) {
      state.draggingPoint = closest;
      els.studioCanvas.setPointerCapture(e.pointerId);
      els.studioCanvas.style.cursor = 'grabbing';
    }
  });
  els.studioCanvas.addEventListener('pointermove', (e) => {
    if (!state.draggingPoint || !state.photos.front) return;
    const pos = getCanvasPointerPos(e);
    const { w, h } = syncCanvasSize();
    const rect = getImageDrawRect(state.photos.front, w, h);
    state.points[state.draggingPoint] = canvasToNorm(pos.x, pos.y, rect);
    recomputeFromPoints();
  });
  ['pointerup', 'pointercancel'].forEach(evt => {
    els.studioCanvas.addEventListener(evt, () => {
      if (state.draggingPoint) {
        state.draggingPoint = null;
        els.studioCanvas.style.cursor = state.layers.handles ? 'grab' : 'default';
      }
    });
  });

  window.addEventListener('resize', () => {
    if (!els.workspaceView.classList.contains('hidden')) {
      if (state.viewMode === '3d') viewer3d.resize();
      else if (state.viewMode === '2d') renderCanvas();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      els.detailModal.classList.add('hidden');
      if (!els.cameraModal.classList.contains('hidden')) stopCamera();
    }
  });
}

applyI18n();
renderSwatches();
initEventListeners();
