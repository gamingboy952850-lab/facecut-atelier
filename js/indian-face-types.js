// Indian / South Asian Face Type Archetypes & Grooming Pairing Guide
// Focused respectfully on common facial bone-structure proportions & salon styling cues.

export const INDIAN_FACE_TYPES = {
  northSculpted: {
    id: 'northSculpted',
    name: {
      en: 'North Indian Sculpted',
      hi: 'North Indian Sculpted (Sharp Angular)'
    },
    shortLabel: { en: 'North Sculpted', hi: 'North Sculpted' },
    matchShapes: ['oval', 'square', 'diamond'],
    badge: { en: 'Sharp Balanced Archetype', hi: 'Sharp Balanced Structure' },
    description: {
      en: 'Defined brow ridge, balanced mid-face length, and cleanly tapered mandibular corners. Handles structured fades, medium swept-back flows, and layered salon waves effortlessly.',
      hi: 'Defined brow, balanced mid-face length aur crisp jawline corners. Sharp fades, medium side-sweeps aur layered waves is structure par zabardast lagte hain.'
    },
    beardTip: {
      en: 'Short boxed beard (4–6 mm) or crisp designer stubble sharpens the chin line even further.',
      hi: 'Men ke liye: 4–6 mm short boxed beard ya crisp stubble jawline ko aur sharp dikhati hai.'
    },
    bestStyles: ['virat-textured-fade', 'bollywood-side-sweep', 'classic-side-part', 'soft-layered-lob']
  },
  punjabiBroad: {
    id: 'punjabiBroad',
    name: {
      en: 'Punjabi / Broad Jawline',
      hi: 'Punjabi / Strong Broad Jaw'
    },
    shortLabel: { en: 'Punjabi Broad', hi: 'Punjabi Broad' },
    matchShapes: ['square', 'oblong'],
    badge: { en: 'Strong Lower-Third Archetype', hi: 'Strong Broad Jaw Structure' },
    description: {
      en: 'Commanding forehead-to-jaw width, strong angular chin, and full presence. High-contrast tapered sides, textured crops, and softly layered volume complement your bold frame.',
      hi: 'Broad forehead-to-jaw width aur strong angular presence. Clean tapered sides, textured crops aur soft layered volume aapke bold frame ko best balance dete hain.'
    },
    beardTip: {
      en: 'Full tapered beard faded smoothly into sideburns creates the iconic bold balanced silhouette.',
      hi: 'Men ke liye: Full tapered beard ko sideburns ke saath fade karwana iconic bold look deta hai.'
    },
    bestStyles: ['virat-textured-fade', 'classic-side-part', 'modern-textured-crop', 'step-cut-framing']
  },
  southWarm: {
    id: 'southWarm',
    name: {
      en: 'South Indian Classic Soft',
      hi: 'South Indian Classic (Soft Round-Oval)'
    },
    shortLabel: { en: 'South Classic', hi: 'South Classic' },
    matchShapes: ['round', 'oval'],
    badge: { en: 'Warm Harmonious Archetype', hi: 'Soft Full-Cheek Structure' },
    description: {
      en: 'Warm rounded cheek fullness, expressive eyes, and naturally thick hair compatibility. Vertical crown height, defined texture, and cascading U-cut or layered lobs flatter beautifully.',
      hi: 'Full warm cheeks, expressive eyes aur natural thick hair ke saath perfect harmony. Crown height, textured lift aur U-cut / layered lobs sabse flattering lagte hain.'
    },
    beardTip: {
      en: 'Angled cheek line with slightly longer chin hair (6–8 mm) adds crisp elongation.',
      hi: 'Men ke liye: Sharp angled cheek line + chin par thodi zyada length face ko slim & sharp dikhati hai.'
    },
    bestStyles: ['textured-quiff', 'modern-pompadour', 'u-cut-long-layers', 'curly-taper-fade']
  },
  rajasthaniDiamond: {
    id: 'rajasthaniDiamond',
    name: {
      en: 'Rajasthani High-Cheekbone',
      hi: 'Rajasthani / High Cheekbone (Diamond)'
    },
    shortLabel: { en: 'Rajasthani Defined', hi: 'Rajasthani Defined' },
    matchShapes: ['diamond', 'heart'],
    badge: { en: 'Sculpted Cheekbone Archetype', hi: 'High Cheekbone Structure' },
    description: {
      en: 'Striking wide cheekbones paired with sleek temples and a cleanly tapered chin. Textured fringes, curtain layers, and volume near the upper forehead balance your regal bone structure.',
      hi: 'Prominent high cheekbones, sleek temples aur tapered chin. Textured fringes, curtain layers aur slight forehead volume face ko royal balance dete hain.'
    },
    beardTip: {
      en: 'A light-to-medium rounded chin beard softens taper and builds width along the jawline.',
      hi: 'Men ke liye: Chin ke paas halka fuller beard jawline ko extra width aur balance deta hai.'
    },
    bestStyles: ['modern-textured-crop', 'curtain-flow', 'curtain-bangs-layers', 'step-cut-framing']
  },
  bengaliClassic: {
    id: 'bengaliClassic',
    name: {
      en: 'Bengali Soft Oval',
      hi: 'Bengali / Classic Soft Oval'
    },
    shortLabel: { en: 'Bengali Oval', hi: 'Bengali Oval' },
    matchShapes: ['oval', 'oblong'],
    badge: { en: 'Artistic Balanced Archetype', hi: 'Soft Elongated Structure' },
    description: {
      en: 'Graceful elongated thirds with gentle cheek contours and a refined chin. Medium wavy flows, side-parted sweeps, soft bobs, and butterfly layers highlight your natural softness.',
      hi: 'Balanced soft thirds, gentle cheeks aur refined chin. Medium wavy flows, Bollywood side sweep, soft lob aur butterfly layers aap par effortlessly classy lagte hain.'
    },
    beardTip: {
      en: 'Clean-shaven or neat short stubble keeps the natural facial harmony crisp and expressive.',
      hi: 'Men ke liye: Clean shave ya neat light stubble natural symmetry ko classy aur fresh rakhti hai.'
    },
    bestStyles: ['bollywood-side-sweep', 'curtain-flow', 'soft-layered-lob', 'u-cut-long-layers']
  },
  northeastSleek: {
    id: 'northeastSleek',
    name: {
      en: 'Northeast Sleek Compact',
      hi: 'Northeast / Sleek Heart-Oval'
    },
    shortLabel: { en: 'Northeast Sleek', hi: 'Northeast Sleek' },
    matchShapes: ['heart', 'round', 'diamond'],
    badge: { en: 'Compact High-Set Archetype', hi: 'Compact Sleek Structure' },
    description: {
      en: 'High smooth cheekbones, compact vertical proportion, and youthful contours ideal for K-pop & modern Asian-inspired textured crops, airy curtain flows, and soft wolf cuts.',
      hi: 'High smooth cheekbones aur sleek compact contour — modern textured crops, middle-part curtain flow aur wolf cuts is face type par standout lagte hain.'
    },
    beardTip: {
      en: 'Clean shaven or ultra-minimal grooming keeps the sleek, youthful cheekbone line crisp.',
      hi: 'Men ke liye: Clean look ya ultra-light trim high cheekbones ko crisp aur stylish rakhta hai.'
    },
    bestStyles: ['curtain-flow', 'modern-wolf-cut', 'messy-fringe', 'italian-bob']
  }
};

// Classify best matching Indian Face Type from geometric analysis ratios
export function classifyIndianFaceType(analysis) {
  const { primary, metrics } = analysis;
  if (primary === 'square') {
    return metrics.jawToCheek > 0.86 ? INDIAN_FACE_TYPES.punjabiBroad : INDIAN_FACE_TYPES.northSculpted;
  }
  if (primary === 'round') {
    return INDIAN_FACE_TYPES.southWarm;
  }
  if (primary === 'diamond') {
    return INDIAN_FACE_TYPES.rajasthaniDiamond;
  }
  if (primary === 'heart') {
    return metrics.lengthToWidth < 1.30 ? INDIAN_FACE_TYPES.northeastSleek : INDIAN_FACE_TYPES.rajasthaniDiamond;
  }
  if (primary === 'oblong') {
    return metrics.jawAngle < 130 ? INDIAN_FACE_TYPES.punjabiBroad : INDIAN_FACE_TYPES.bengaliClassic;
  }
  // oval
  return metrics.jawAngle < 133 ? INDIAN_FACE_TYPES.northSculpted : INDIAN_FACE_TYPES.bengaliClassic;
}
