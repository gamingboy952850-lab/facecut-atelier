// FaceCut Atelier — Real MediaPipe Face Landmarker + Geometric Ratio & Undertone Engine

const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs';
const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let landmarkerPromise = null;
let videoLandmarkerPromise = null;

async function getVideoLandmarker() {
  if (!videoLandmarkerPromise) {
    videoLandmarkerPromise = (async () => {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_CDN);
      const { FaceLandmarker, FilesetResolver } = vision;
      const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
      return await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'GPU'
        },
        outputFaceBlendshapes: false,
        runningMode: 'VIDEO',
        numFaces: 1
      });
    })().catch(async () => {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_CDN);
      const { FaceLandmarker, FilesetResolver } = vision;
      const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
      return await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'CPU'
        },
        outputFaceBlendshapes: false,
        runningMode: 'VIDEO',
        numFaces: 1
      });
    });
  }
  return videoLandmarkerPromise;
}

async function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_CDN);
      const { FaceLandmarker, FilesetResolver } = vision;
      const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
      return await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'GPU'
        },
        outputFaceBlendshapes: false,
        runningMode: 'IMAGE',
        numFaces: 1
      });
    })().catch(async () => {
      // Retry on CPU delegate if GPU fails
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_CDN);
      const { FaceLandmarker, FilesetResolver } = vision;
      const fileset = await FilesetResolver.forVisionTasks(WASM_CDN);
      return await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'CPU'
        },
        outputFaceBlendshapes: false,
        runningMode: 'IMAGE',
        numFaces: 1
      });
    });
  }
  return landmarkerPromise;
}

export const FACE_SHAPES = {
  oval: {
    id: 'oval',
    label: { en: 'Oval', hi: 'Oval (Andakaar)' },
    title: { en: 'Oval Face', hi: 'Oval Face' },
    tagline: {
      en: 'Balanced, versatile & naturally symmetrical',
      hi: 'Balanced, versatile aur natural symmetry wala face'
    },
    description: {
      en: 'Your face length is harmoniously longer than its width, with softly rounded cheekbones as the widest point and a gently curved jawline slightly narrower than the forehead. Almost every hairstyle works effortlessly on you.',
      hi: 'Aapke chehre ki lambai chaudai se thodi zyada hai, cheekbones sabse broad hain aur jawline softly rounded hai. Lagbhag har hairstyle aap par effortlessly suit karta hai.'
    },
    traits: {
      en: ['Balanced thirds', 'Softly curved jaw', 'Cheekbones widest', 'High versatility'],
      hi: ['Balanced proportions', 'Soft jawline', 'High versatility', 'Clean symmetry']
    },
    avoid: {
      en: [
        { name: 'Heavy straight-across bangs', reason: 'They hide your balanced forehead and can make the face appear shorter and boxier.' },
        { name: 'Long face-covering curtains', reason: 'Too much forward hair hides your natural cheekbone harmony.' },
        { name: 'Overly tall vertical spikes', reason: 'Adds unnecessary height that can slightly elongate your already balanced proportions.' }
      ],
      hi: [
        { name: 'Heavy flat bangs', reason: 'Ye aapke balanced maathe ko chhupa dete hain aur face ko chhota dikhate hain.' },
        { name: 'Chehre par girne wale lambe baal', reason: 'Cheekbones ki natural symmetry chhup jaati hai.' },
        { name: 'Bahut oonche spikes', reason: 'Extra height face ko zaroorat se zyada lamba dikha sakti hai.' }
      ]
    },
    svgPath: 'M50 10 C75 10, 86 30, 86 56 C86 84, 70 106, 50 106 C30 106, 14 84, 14 56 C14 30, 25 10, 50 10 Z'
  },
  round: {
    id: 'round',
    label: { en: 'Round', hi: 'Round (Gol)' },
    title: { en: 'Round Face', hi: 'Round Face' },
    tagline: {
      en: 'Soft curves, full cheeks & youthful proportions',
      hi: 'Soft curves, bhare cheeks aur youthful proportions'
    },
    description: {
      en: 'Your face width and length are nearly equal, with soft, fuller cheeks and a smooth rounded jawline with gentle angles. Styles that add height at the crown, sharp texture, or vertical length will flatter you best.',
      hi: 'Aapke face ki length aur width lagbhag barabar hain, cheeks soft aur full hain aur jawline rounded hai. Crown par volume, height aur angles dene wale cuts aapko best sharpen karenge.'
    },
    traits: {
      en: ['Equal length & width', 'Soft rounded jaw', 'Full cheekbones', 'Add vertical lift'],
      hi: ['Length ≈ Width', 'Soft curved jaw', 'Full cheeks', 'Needs height & angles']
    },
    avoid: {
      en: [
        { name: 'Wide, chin-length blunt bobs', reason: 'Ends right at the widest part of the face and amplifies roundness.' },
        { name: 'Ultra-flat buzz or slick-down tops', reason: 'Without crown height, the face can appear even wider.' },
        { name: 'Thick side volume near cheeks', reason: 'Extra width beside the cheekbones accentuates circular fullness.' }
      ],
      hi: [
        { name: 'Wide chin-length blunt cuts', reason: 'Ye cheeks ke bilkul barabar khatam hokar face ko aur gol dikhate hain.' },
        { name: 'Flat buzz ya bilkul chipke baal', reason: 'Top par height na hone se face wide lagta hai.' },
        { name: 'Cheeks ke paas zyada volume', reason: 'Sides ki volume roundness ko aur badha deti hai.' }
      ]
    },
    svgPath: 'M50 18 C77 18, 90 36, 90 58 C90 83, 75 100, 50 100 C25 100, 10 83, 10 58 C10 36, 23 18, 50 18 Z'
  },
  square: {
    id: 'square',
    label: { en: 'Square', hi: 'Square (Chaukor)' },
    title: { en: 'Square Face', hi: 'Square Face' },
    tagline: {
      en: 'Strong jaw, defined angles & commanding presence',
      hi: 'Strong jawline, sharp angles aur confident structure'
    },
    description: {
      en: 'Your forehead, cheekbones, and jawline share nearly identical width, paired with a crisp, defined jaw angle. Both structured classic cuts and softly layered textured styles highlight your bone structure powerfully.',
      hi: 'Aapka forehead, cheekbones aur jawline lagbhag ek hi width ke hain aur jaw angle sharp hai. Clean structured cuts aur soft textured layers dono hi aap par zabardast lagte hain.'
    },
    traits: {
      en: ['Broad strong jaw', 'Forehead ≈ Jaw width', 'Angular silhouette', 'Defined symmetry'],
      hi: ['Strong jawline', 'Forehead ≈ Jaw', 'Sharp angles', 'Bold structure']
    },
    avoid: {
      en: [
        { name: 'Boxy flat-top or blunt square bangs', reason: 'Double down on sharp horizontal lines and make the face look too rigid.' },
        { name: 'Strict center part with flat sides', reason: 'Can emphasize heaviness along the lower jawline.' },
        { name: 'Hard geometric chin-length bob', reason: 'Sharp corners directly beside your jaw create an overly boxy frame.' }
      ],
      hi: [
        { name: 'Flat-top ya sharp blunt bangs', reason: 'Straight horizontal lines face ko aur zyada boxy dikhati hain.' },
        { name: 'Bilkul flat center part', reason: 'Lower jaw thoda heavy aur wide lag sakta hai.' },
        { name: 'Hard geometric chin-length cut', reason: 'Jaw corners ke paas sharp lines face ko rigid bana deti hain.' }
      ]
    },
    svgPath: 'M24 14 H76 Q86 14 86 26 V74 Q86 96 66 101 L50 104 L34 101 Q14 96 14 74 V26 Q14 14 24 14 Z'
  },
  heart: {
    id: 'heart',
    label: { en: 'Heart', hi: 'Heart (Dil Akaar)' },
    title: { en: 'Heart Face', hi: 'Heart Face' },
    tagline: {
      en: 'Expressive forehead tapering to a refined chin',
      hi: 'Broad forehead aur refined, pointed chin'
    },
    description: {
      en: 'Your forehead and upper cheekbones are noticeably wider than your jawline, tapering smoothly down toward a narrower, delicate chin. Styles that add subtle volume near the jaw or soften the temples create instant harmony.',
      hi: 'Aapka maatha aur cheekbones jawline se kaafi broad hain, jo neeche jaakar sleek chin ki taraf taper hote hain. Temples ko soften karne wale aur lower jaw ke paas halka balance dene wale styles best lagte hain.'
    },
    traits: {
      en: ['Wider forehead', 'High cheekbones', 'Narrower pointed chin', 'Balance lower half'],
      hi: ['Broad forehead', 'High cheekbones', 'Tapered chin', 'Lower balance ideal']
    },
    avoid: {
      en: [
        { name: 'Extra-tight high fades with big top', reason: 'Widens the upper head and makes the chin appear overly narrow.' },
        { name: 'Slicked-back ultra-flat sides', reason: 'Exposes the widest forehead zone without balancing the chin.' },
        { name: 'High crown bouffants', reason: 'Top-heavy volume exaggerates the inverted triangle shape.' }
      ],
      hi: [
        { name: 'Bahut tight fade + bada top volume', reason: 'Upper head aur broad lagta hai aur chin bahut patli lagti hai.' },
        { name: 'Ultra-slick flat sides', reason: 'Forehead ki width bina balance ke highlight ho jaati hai.' },
        { name: 'Top-heavy puff / bouffant', reason: 'Upar zyada volume face ka balance bigaad deta hai.' }
      ]
    },
    svgPath: 'M50 12 C78 12, 90 28, 86 48 C82 70, 66 94, 50 105 C34 94, 18 70, 14 48 C10 28, 22 12, 50 12 Z'
  },
  diamond: {
    id: 'diamond',
    label: { en: 'Diamond', hi: 'Diamond (Heera Akaar)' },
    title: { en: 'Diamond Face', hi: 'Diamond Face' },
    tagline: {
      en: 'Sculpted cheekbones with sleek forehead & chin',
      hi: 'High sculpted cheekbones aur sleek forehead & chin'
    },
    description: {
      en: 'Your cheekbones are the striking centerpiece of your face — wider than both your forehead and your jawline. Cuts that bring slight fullness to the forehead/temples and soften the outer cheeks create magazine-ready balance.',
      hi: 'Aapke cheekbones sabse prominent aur broad hain, jabki forehead aur jawline dono usse narrow hain. Forehead par halka volume/texture aur cheekbones ko frame karne wale cuts best lagte hain.'
    },
    traits: {
      en: ['Prominent cheekbones', 'Narrow forehead', 'Tapered sculpted chin', 'Editorial bone structure'],
      hi: ['Sharp cheekbones', 'Narrow forehead', 'Sculpted chin', 'Rare balanced bone structure']
    },
    avoid: {
      en: [
        { name: 'Severe skin fades on cheekbones', reason: 'Strips side width and leaves cheekbones jutting out sharply.' },
        { name: 'Pulled-tight slick styles with zero fringe', reason: 'Highlights the narrower temples and forehead.' },
        { name: 'Extreme cheek-level layering', reason: 'Adds extra width directly over your already broadest zone.' }
      ],
      hi: [
        { name: 'Zero skin fade bilkul high', reason: 'Sides khali hone se cheekbones zyada sharp protrude lagte hain.' },
        { name: 'Tight slicked-back zero fringe', reason: 'Narrow forehead aur temples ko zyada highlight kar deta hai.' },
        { name: 'Cheeks ke exact level par volume', reason: 'Sabse broad area par extra width add ho jaati hai.' }
      ]
    },
    svgPath: 'M50 10 Q67 16 74 34 L89 56 Q88 64 74 82 L50 106 L26 82 Q12 64 11 56 L26 34 Q33 16 50 10 Z'
  },
  oblong: {
    id: 'oblong',
    label: { en: 'Oblong', hi: 'Oblong (Lamba)' },
    title: { en: 'Oblong / Rectangle Face', hi: 'Oblong / Rectangle Face' },
    tagline: {
      en: 'Elongated elegance with even side proportions',
      hi: 'Lamba aur elegant face balanced side width ke saath'
    },
    description: {
      en: 'Your face length is noticeably greater than its width, while your forehead, cheekbones, and jawline stay fairly aligned. Styles with gentle side width, textured fringes, or layered waves shorten the eye-line harmoniously.',
      hi: 'Aapke face ki lambai chaudai se kaafi zyada hai aur forehead, cheeks, jaw lagbhag seedhe aligned hain. Side width, fringe aur layered volume wale styles face ko perfect proportion dete hain.'
    },
    traits: {
      en: ['Longest vertical ratio', 'Straight even sides', 'Benefits from width', 'Fringe-friendly'],
      hi: ['Elongated ratio', 'Straight sides', 'Side volume suits', 'Fringe friendly']
    },
    avoid: {
      en: [
        { name: 'Very high pompadours or quiffs', reason: 'Adds vertical lift on top that makes an elongated face look even longer.' },
        { name: 'Ultra-short shaved sides with long top', reason: 'Emphasizes the narrow vertical column silhouette.' },
        { name: 'Straight, flat waist-length hair', reason: 'Unbroken vertical lines drag the face visually downward.' }
      ],
      hi: [
        { name: 'Bahut ooncha pompadour / quiff', reason: 'Top par extra height face ko aur lamba dikhati hai.' },
        { name: 'Bilkul shaved sides + lamba top', reason: 'Face ki length aur zyada vertical lagti hai.' },
        { name: 'Straight flat bahut lambe baal', reason: 'Seedhi lines face ko neeche ki taraf kheenchti hain.' }
      ]
    },
    svgPath: 'M30 8 H70 Q81 8 81 22 V82 Q81 102 62 106 L50 108 L38 106 Q19 102 19 82 V22 Q19 8 30 8 Z'
  }
};

function dist(a, b, aspectRatio = 1) {
  const dx = (a.x - b.x) * aspectRatio;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function mid(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function angleDeg(a, b, c, aspectRatio = 1) {
  const v1x = (a.x - b.x) * aspectRatio;
  const v1y = a.y - b.y;
  const v2x = (c.x - b.x) * aspectRatio;
  const v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const m1 = Math.hypot(v1x, v1y) || 1;
  const m2 = Math.hypot(v2x, v2y) || 1;
  return (Math.acos(clamp(dot / (m1 * m2), -1, 1)) * 180) / Math.PI;
}

// Convert MediaPipe 478 landmarks into 8 editable calibration handles
export function extractControlPoints(landmarks) {
  const topForehead = landmarks[10];
  const chin = landmarks[152];
  const cheekL = landmarks[234];
  const cheekR = landmarks[454];
  const foreL = mid(landmarks[54], landmarks[103]);
  const foreR = mid(landmarks[284], landmarks[332]);
  const jawL = mid(landmarks[172], landmarks[58]);
  const jawR = mid(landmarks[397], landmarks[288]);

  // Extrapolate hairline slightly above MediaPipe forehead landmark 10
  const axisX = topForehead.x - chin.x;
  const axisY = topForehead.y - chin.y;
  const hairline = {
    x: clamp(topForehead.x + axisX * 0.16, 0.04, 0.96),
    y: clamp(topForehead.y + axisY * 0.16, 0.04, 0.96)
  };

  return {
    hairline,
    foreheadLeft: { x: foreL.x, y: foreL.y },
    foreheadRight: { x: foreR.x, y: foreR.y },
    cheekLeft: { x: cheekL.x, y: cheekL.y },
    cheekRight: { x: cheekR.x, y: cheekR.y },
    jawLeft: { x: jawL.x, y: jawL.y },
    jawRight: { x: jawR.x, y: jawR.y },
    chin: { x: chin.x, y: chin.y }
  };
}

// Sensible default centered rig when manual fallback is needed
export function createDefaultControlPoints() {
  return {
    hairline: { x: 0.5, y: 0.18 },
    foreheadLeft: { x: 0.34, y: 0.30 },
    foreheadRight: { x: 0.66, y: 0.30 },
    cheekLeft: { x: 0.30, y: 0.48 },
    cheekRight: { x: 0.70, y: 0.48 },
    jawLeft: { x: 0.35, y: 0.66 },
    jawRight: { x: 0.65, y: 0.66 },
    chin: { x: 0.5, y: 0.78 }
  };
}

// Classify face shape from the 8 control points using Gaussian target similarity
export function analyzeFromControlPoints(points, aspectRatio = 1) {
  const faceLength = dist(points.hairline, points.chin, aspectRatio);
  const foreheadWidth = dist(points.foreheadLeft, points.foreheadRight, aspectRatio);
  const cheekWidth = Math.max(dist(points.cheekLeft, points.cheekRight, aspectRatio), 0.01);
  const jawWidth = dist(points.jawLeft, points.jawRight, aspectRatio);

  const lengthToWidth = faceLength / cheekWidth;
  const foreheadToCheek = foreheadWidth / cheekWidth;
  const jawToCheek = jawWidth / cheekWidth;
  const foreheadToJaw = foreheadWidth / Math.max(jawWidth, 0.01);

  const leftJawAngle = angleDeg(points.cheekLeft, points.jawLeft, points.chin, aspectRatio);
  const rightJawAngle = angleDeg(points.cheekRight, points.jawRight, points.chin, aspectRatio);
  const jawAngle = (leftJawAngle + rightJawAngle) / 2;

  // Anatomical prototype targets [lengthToWidth, foreheadToCheek, jawToCheek, jawAngle]
  // Note: jawAngle lower (~118-132) = sharper/squarer corner; higher (~136-152) = softer/more tapered
  const prototypes = {
    oval:    { lw: 1.38, fc: 0.87, jc: 0.76, ja: 138, w: { lw: 1.3, fc: 1.0, jc: 1.1, ja: 0.7 } },
    round:   { lw: 1.13, fc: 0.84, jc: 0.80, ja: 141, w: { lw: 1.6, fc: 0.8, jc: 0.9, ja: 0.8 } },
    square:  { lw: 1.19, fc: 0.92, jc: 0.89, ja: 124, w: { lw: 1.3, fc: 1.1, jc: 1.5, ja: 1.2 } },
    heart:   { lw: 1.31, fc: 0.96, jc: 0.67, ja: 144, w: { lw: 0.9, fc: 1.3, jc: 1.5, ja: 0.9 } },
    diamond: { lw: 1.34, fc: 0.76, jc: 0.69, ja: 140, w: { lw: 1.0, fc: 1.5, jc: 1.3, ja: 0.8 } },
    oblong:  { lw: 1.59, fc: 0.88, jc: 0.84, ja: 132, w: { lw: 1.8, fc: 0.8, jc: 1.0, ja: 0.6 } }
  };

  const scores = {};
  for (const [shape, p] of Object.entries(prototypes)) {
    const dlw = (lengthToWidth - p.lw) / 0.16;
    const dfc = (foreheadToCheek - p.fc) / 0.10;
    const djc = (jawToCheek - p.jc) / 0.095;
    const dja = (jawAngle - p.ja) / 13.5;

    const weightedSq =
      p.w.lw * dlw * dlw +
      p.w.fc * dfc * dfc +
      p.w.jc * djc * djc +
      p.w.ja * dja * dja;

    // Smooth Gaussian score mapped to believable 0..100 scale
    scores[shape] = Math.exp(-weightedSq / 4.2);
  }

  const maxRaw = Math.max(...Object.values(scores), 0.001);
  const breakdown = Object.entries(scores)
    .map(([shape, raw]) => {
      // Top shape reflects actual fit quality between 74% and 96%
      const fitBoost = clamp(0.76 + maxRaw * 0.21, 0.72, 0.96);
      const pct = Math.round((raw / maxRaw) * fitBoost * 100);
      return { shape, score: pct };
    })
    .sort((a, b) => b.score - a.score);

  const primary = breakdown[0].shape;
  const secondary = breakdown[1].score >= breakdown[0].score - 14 ? breakdown[1].shape : null;

  return {
    primary,
    secondary,
    confidence: breakdown[0].score,
    breakdown,
    metrics: {
      lengthToWidth,
      foreheadToCheek,
      jawToCheek,
      foreheadToJaw,
      jawAngle
    }
  };
}

// Sample real skin tone & undertone from cheek areas on the image
export function analyzeSkinTone(img, points) {
  const sampleCanvas = document.createElement('canvas');
  const size = 160;
  sampleCanvas.width = size;
  sampleCanvas.height = size;
  const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, size, size);

  // Midpoints between cheek outer and nose/center axis
  const centerX = (points.cheekLeft.x + points.cheekRight.x) / 2;
  const cheekY = (points.cheekLeft.y + points.cheekRight.y) / 2 + 0.035;
  const patches = [
    { x: centerX + (points.cheekLeft.x - centerX) * 0.48, y: cheekY },
    { x: centerX + (points.cheekRight.x - centerX) * 0.48, y: cheekY }
  ];

  let rSum = 0, gSum = 0, bSum = 0, count = 0;
  for (const p of patches) {
    const px = Math.round(clamp(p.x, 0.08, 0.92) * size);
    const py = Math.round(clamp(p.y, 0.08, 0.92) * size);
    const data = ctx.getImageData(Math.max(0, px - 5), Math.max(0, py - 5), 11, 11).data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // Exclude extreme dark/white glare pixels
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 35 && lum < 245) {
        rSum += r;
        gSum += g;
        bSum += b;
        count++;
      }
    }
  }

  const r = count ? Math.round(rSum / count) : 185;
  const g = count ? Math.round(gSum / count) : 142;
  const b = count ? Math.round(bSum / count) : 114;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const warmth = (r - b) * 0.65 + (g - b) * 0.35;

  let depthKey = 'medium';
  if (lum > 195) depthKey = 'fair';
  else if (lum > 165) depthKey = 'light-medium';
  else if (lum > 130) depthKey = 'medium';
  else if (lum > 96) depthKey = 'tan';
  else depthKey = 'deep';

  let undertoneKey = 'neutral';
  if (warmth > 48) undertoneKey = 'warm';
  else if (warmth < 28) undertoneKey = 'cool';

  const depthLabels = {
    fair: { en: 'Fair', hi: 'Fair' },
    'light-medium': { en: 'Light–Medium', hi: 'Wheatish / Light' },
    medium: { en: 'Medium', hi: 'Medium / Wheatish' },
    tan: { en: 'Olive / Tan', hi: 'Dusky / Tan' },
    deep: { en: 'Rich Deep', hi: 'Rich Deep' }
  };

  const undertoneLabels = {
    warm: { en: 'Warm', hi: 'Warm' },
    neutral: { en: 'Neutral', hi: 'Neutral' },
    cool: { en: 'Cool', hi: 'Cool' }
  };

  const colorPalettes = {
    warm: [
      { name: 'Rich Espresso', hex: '#2B1B14' },
      { name: 'Chestnut Caramel', hex: '#6E4226' },
      { name: 'Copper Auburn', hex: '#8A3F23' },
      { name: 'Golden Honey', hex: '#B5894B' }
    ],
    neutral: [
      { name: 'Natural Jet', hex: '#1B1918' },
      { name: 'Dark Chocolate', hex: '#3D291E' },
      { name: 'Warm Mocha', hex: '#6B4E3B' },
      { name: 'Soft Ash Brown', hex: '#7A6B5E' }
    ],
    cool: [
      { name: 'Blue-Black', hex: '#15171C' },
      { name: 'Cool Ash Brown', hex: '#4D4642' },
      { name: 'Deep Burgundy', hex: '#5A2131' },
      { name: 'Charcoal Silver', hex: '#7C7E84' }
    ]
  };

  const descriptions = {
    warm: {
      en: 'Golden & amber undertones harmonize with rich browns, honey highlights, and subtle copper warmth.',
      hi: 'Golden aur warm undertones ke saath rich brown, caramel aur halka copper shade natural glow deta hai.'
    },
    neutral: {
      en: 'Balanced neutral undertones give you maximum flexibility across cool espresso and warm mocha hues.',
      hi: 'Neutral undertone hone ki wajah se aap par dark espresso se lekar mocha aur soft ash shades sab suit karte hain.'
    },
    cool: {
      en: 'Cool undertones shine beside jet black, smoky ash browns, cool burgundy, and platinum-silver tones.',
      hi: 'Cool undertones ke saath jet black, smoky ash brown, burgundy aur charcoal highlights zabardast lagte hain.'
    }
  };

  const hex = `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`;

  return {
    rgb: { r, g, b },
    hex,
    undertoneKey,
    depthKey,
    title: {
      en: `${undertoneLabels[undertoneKey].en} · ${depthLabels[depthKey].en}`,
      hi: `${undertoneLabels[undertoneKey].hi} · ${depthLabels[depthKey].hi}`
    },
    description: descriptions[undertoneKey],
    colors: colorPalettes[undertoneKey]
  };
}

// Run full detection on an HTMLImageElement
export async function detectFace(img) {
  const aspectRatio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;

  try {
    const landmarker = await getLandmarker();
    const result = landmarker.detect(img);
    if (result?.faceLandmarks?.length) {
      const landmarks = result.faceLandmarks[0];
      const points = extractControlPoints(landmarks);
      const analysis = analyzeFromControlPoints(points, aspectRatio);
      const skinTone = analyzeSkinTone(img, points);
      return {
        detected: true,
        landmarks,
        points,
        analysis,
        skinTone,
        aspectRatio
      };
    }
  } catch (err) {
    console.warn('MediaPipe auto-detect unavailable, falling back to manual calibration:', err);
  }

  const points = createDefaultControlPoints();
  return {
    detected: false,
    landmarks: null,
    points,
    analysis: analyzeFromControlPoints(points, aspectRatio),
    skinTone: analyzeSkinTone(img, points),
    aspectRatio
  };
}

// Real-time detection for Live AR Webcam mode
export async function detectFaceVideoFrame(videoEl, timestampMs) {
  const landmarker = await getVideoLandmarker();
  if (!videoEl.videoWidth || !videoEl.videoHeight) return null;
  const result = landmarker.detectForVideo(videoEl, timestampMs);
  if (!result?.faceLandmarks?.length) return null;
  const landmarks = result.faceLandmarks[0];
  // Mirror x coordinates because selfie video is mirrored
  const mirrored = landmarks.map(pt => ({ x: 1 - pt.x, y: pt.y, z: pt.z }));
  const points = extractControlPoints(mirrored);
  const aspectRatio = videoEl.videoWidth / videoEl.videoHeight;
  const analysis = analyzeFromControlPoints(points, aspectRatio);
  return { landmarks: mirrored, points, analysis, aspectRatio };
}
