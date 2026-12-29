// FaceCut Atelier — Curated Hairstyle Database + Vector Illustrations & Try-On Overlays

export const HAIR_COLORS = [
  { name: 'Natural Black', hex: '#1B1816' },
  { name: 'Dark Espresso', hex: '#35241B' },
  { name: 'Chestnut Brown', hex: '#633C26' },
  { name: 'Copper Auburn', hex: '#8A3F23' },
  { name: 'Honey Blonde', hex: '#B5894B' },
  { name: 'Deep Burgundy', hex: '#5A2131' },
  { name: 'Ash Silver', hex: '#7D8086' }
];

// Clean editorial hair path definitions (viewBox: 0 0 200 220, centered at x=100, forehead line ~y=74)
const HAIR_SHAPES = {
  quiff: (c, h) => `
    <path d="M54 96 C49 70, 56 38, 92 26 C118 17, 146 26, 152 50 C156 64, 151 82, 146 95 C144 79, 136 66, 120 62 C98 56, 72 64, 60 82 Z" fill="${c}"/>
    <path d="M62 66 C74 42, 108 26, 140 40 C128 32, 92 31, 70 50 Z" fill="${h}" opacity="0.45"/>
    <path d="M53 96 L58 122 L62 118 L60 88 Z M147 95 L142 122 L138 118 L141 88 Z" fill="${c}" opacity="0.92"/>
  `,
  texturedCrop: (c, h) => `
    <path d="M53 98 C50 64, 62 39, 100 37 C138 39, 150 64, 147 98 L140 84 L132 76 L122 83 L112 72 L100 81 L88 73 L78 82 L68 75 L59 86 Z" fill="${c}"/>
    <path d="M66 56 C82 44, 118 44, 134 56 C118 50, 82 50, 66 56 Z" fill="${h}" opacity="0.42"/>
    <path d="M74 64 L82 77 M98 60 L101 77 M122 63 L116 76" stroke="${h}" stroke-width="2.5" stroke-linecap="round" opacity="0.32"/>
  `,
  sidePart: (c, h) => `
    <path d="M52 100 C48 64, 62 36, 102 35 C136 34, 152 58, 148 99 L142 82 C136 62, 112 58, 86 64 C70 68, 61 78, 56 98 Z" fill="${c}"/>
    <path d="M78 44 C76 50, 74 56, 72 64" stroke="#0d0b0a" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/>
    <path d="M84 44 C105 40, 128 46, 141 62 C126 51, 102 48, 84 52 Z" fill="${h}" opacity="0.42"/>
    <path d="M52 98 L57 123 L60 119 L59 88 Z M148 98 L143 123 L140 119 L141 88 Z" fill="${c}" opacity="0.9"/>
  `,
  pompadour: (c, h) => `
    <path d="M52 98 C45 64, 54 22, 98 18 C134 15, 156 36, 149 96 C144 74, 134 59, 106 58 C78 57, 61 71, 56 98 Z" fill="${c}"/>
    <path d="M62 50 C76 26, 118 20, 138 38 C122 29, 86 30, 66 56 Z" fill="${h}" opacity="0.5"/>
    <path d="M52 96 L56 120 L60 115 L58 88 Z M148 96 L144 120 L140 115 L142 88 Z" fill="${c}" opacity="0.88"/>
  `,
  curtainFlow: (c, h) => `
    <path d="M100 32 C66 32, 46 56, 44 96 C43 116, 48 134, 54 142 C57 126, 56 106, 62 90 C69 72, 84 64, 100 54 C116 64, 131 72, 138 90 C144 106, 143 126, 146 142 C152 134, 157 116, 156 96 C154 56, 134 32, 100 32 Z" fill="${c}"/>
    <path d="M100 36 L100 56" stroke="#0d0b0a" stroke-width="2.2" opacity="0.55"/>
    <path d="M60 64 C70 46, 86 41, 96 42 C82 48, 69 59, 60 80 Z M140 64 C130 46, 114 41, 104 42 C118 48, 131 59, 140 80 Z" fill="${h}" opacity="0.4"/>
  `,
  messyFringe: (c, h) => `
    <path d="M49 102 C44 62, 58 32, 100 32 C142 32, 156 62, 151 102 L143 92 L134 104 L125 84 L114 97 L102 79 L90 95 L79 80 L67 98 L57 86 Z" fill="${c}"/>
    <path d="M64 56 C82 38, 118 38, 138 58 C118 46, 82 46, 64 56 Z" fill="${h}" opacity="0.42"/>
  `,
  slickBack: (c, h) => `
    <path d="M53 98 C50 62, 62 34, 100 34 C138 34, 150 62, 147 98 C142 78, 132 62, 100 60 C68 62, 58 78, 53 98 Z" fill="${c}"/>
    <path d="M74 44 C78 52, 80 58, 80 61 M100 38 L100 59 M126 44 C122 52, 120 58, 120 61" stroke="${h}" stroke-width="2.5" stroke-linecap="round" opacity="0.4"/>
  `,
  curlyTop: (c, h) => `
    <path d="M52 96 C40 86, 38 64, 52 54 C46 38, 64 22, 82 28 C94 14, 114 14, 124 28 C144 22, 158 40, 150 56 C164 68, 160 88, 148 96 C142 78, 128 66, 100 65 C72 66, 58 78, 52 96 Z" fill="${c}"/>
    <circle cx="72" cy="48" r="10" fill="${h}" opacity="0.24"/>
    <circle cx="102" cy="36" r="11" fill="${h}" opacity="0.28"/>
    <circle cx="129" cy="49" r="9" fill="${h}" opacity="0.22"/>
  `,
  layeredLob: (c, h) => `
    <path d="M100 28 C58 28, 34 62, 32 118 C31 154, 42 182, 58 190 L66 172 C56 154, 52 126, 56 98 C60 72, 78 58, 100 56 C122 58, 140 72, 144 98 C148 126, 144 154, 134 172 L142 190 C158 182, 169 154, 168 118 C166 62, 142 28, 100 28 Z" fill="${c}"/>
    <path d="M52 68 C62 44, 82 36, 98 36 C78 44, 62 60, 52 90 Z M148 68 C138 44, 118 36, 102 36 C122 44, 138 60, 148 90 Z" fill="${h}" opacity="0.38"/>
    <path d="M40 130 C44 156, 50 174, 58 182 M160 130 C156 156, 150 174, 142 182" stroke="${h}" stroke-width="2.5" fill="none" opacity="0.28"/>
  `,
  longWaves: (c, h) => `
    <path d="M100 26 C56 26, 32 60, 30 112 C28 142, 22 168, 34 202 C46 212, 62 206, 66 196 C54 178, 52 146, 56 116 C59 86, 68 62, 100 56 C132 62, 141 86, 144 116 C148 146, 146 178, 134 196 C138 206, 154 212, 166 202 C178 168, 172 142, 170 112 C168 60, 144 26, 100 26 Z" fill="${c}"/>
    <path d="M44 96 C38 124, 50 148, 38 182 M156 96 C162 124, 150 148, 162 182" stroke="${h}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.32"/>
    <path d="M62 56 C78 38, 122 38, 138 56 C120 46, 80 46, 62 56 Z" fill="${h}" opacity="0.36"/>
  `,
  pixie: (c, h) => `
    <path d="M52 100 C46 60, 62 32, 102 32 C140 32, 156 58, 148 98 L142 82 C132 64, 110 64, 86 78 C72 86, 62 94, 52 100 Z" fill="${c}"/>
    <path d="M66 56 C86 38, 120 40, 136 58 C118 48, 86 48, 66 56 Z" fill="${h}" opacity="0.45"/>
    <path d="M48 92 L58 112 L62 100 Z M152 92 L144 110 L140 96 Z" fill="${c}"/>
  `,
  curtainBangs: (c, h) => `
    <path d="M100 28 C58 28, 34 62, 32 124 C32 166, 40 198, 56 206 L64 188 C52 168, 52 132, 56 102 C62 84, 78 72, 98 60 C118 72, 138 84, 144 102 C148 132, 148 168, 136 188 L144 206 C160 198, 168 166, 168 124 C166 62, 142 28, 100 28 Z" fill="${c}"/>
    <path d="M100 54 C84 74, 68 88, 54 96 C62 68, 78 52, 98 46 Z M100 54 C116 74, 132 88, 146 96 C138 68, 122 52, 102 46 Z" fill="${c}"/>
    <path d="M66 72 C76 56, 88 50, 96 48 M134 72 C124 56, 112 50, 104 48" stroke="${h}" stroke-width="3" fill="none" opacity="0.38"/>
  `,
  bob: (c, h) => `
    <path d="M100 28 C56 28, 34 60, 34 114 C34 140, 40 158, 56 164 L66 154 C54 140, 52 118, 56 96 C62 72, 80 62, 100 62 C120 62, 138 72, 144 96 C148 118, 146 140, 134 154 L144 164 C160 158, 166 140, 166 114 C166 60, 144 28, 100 28 Z" fill="${c}"/>
    <path d="M46 96 C46 122, 50 144, 58 156 M154 96 C154 122, 150 144, 142 156" stroke="${h}" stroke-width="3" fill="none" opacity="0.32"/>
    <path d="M64 52 C82 38, 118 38, 136 52 C118 44, 82 44, 64 52 Z" fill="${h}" opacity="0.4"/>
  `,
  buzzFade: (c, h) => `
    <path d="M55 96 C53 66, 65 44, 100 43 C135 44, 147 66, 145 96 C140 78, 128 65, 100 64 C72 65, 60 78, 55 96 Z" fill="${c}" opacity="0.82"/>
    <path d="M66 58 C82 48, 118 48, 134 58" stroke="${h}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.28"/>
  `,
  wolfCut: (c, h) => `
    <path d="M100 28 C58 28, 38 56, 36 102 L44 122 L38 144 L52 162 L62 146 L58 124 L62 96 C68 78, 82 70, 98 62 L94 74 L106 62 C122 70, 132 78, 138 96 L142 124 L138 146 L148 162 L162 144 L156 122 L164 102 C162 56, 142 28, 100 28 Z" fill="${c}"/>
    <path d="M60 60 C78 40, 122 40, 140 60 C122 48, 78 48, 60 60 Z" fill="${h}" opacity="0.4"/>
    <path d="M46 112 L54 134 M154 112 L146 134" stroke="${h}" stroke-width="2.5" opacity="0.3"/>
  `,
  curlyBob: (c, h) => `
    <path d="M100 28 C66 26, 44 40, 38 66 C26 78, 26 106, 34 122 C24 140, 34 166, 56 168 L66 150 C52 134, 52 104, 62 82 C72 68, 84 62, 100 62 C116 62, 128 68, 138 82 C148 104, 148 134, 134 150 L144 168 C166 166, 176 140, 166 122 C174 106, 174 78, 162 66 C156 40, 134 26, 100 28 Z" fill="${c}"/>
    <circle cx="48" cy="112" r="10" fill="${h}" opacity="0.22"/>
    <circle cx="152" cy="112" r="10" fill="${h}" opacity="0.22"/>
    <circle cx="76" cy="46" r="11" fill="${h}" opacity="0.22"/>
    <circle cx="124" cy="46" r="11" fill="${h}" opacity="0.22"/>
  `,
  viratFade: (c, h) => `
    <path d="M54 96 C50 68, 56 36, 94 28 C122 22, 148 34, 149 62 C150 76, 147 88, 145 96 C141 78, 132 62, 104 59 C76 56, 62 72, 56 96 Z" fill="${c}"/>
    <path d="M68 54 C84 36, 118 32, 138 46 C120 40, 86 42, 68 58 Z" fill="${h}" opacity="0.48"/>
    <path d="M54 94 L59 116 L62 112 L59 88 Z M146 94 L141 116 L138 112 L141 88 Z" fill="${c}" opacity="0.62"/>
  `,
  bollywoodSweep: (c, h) => `
    <path d="M46 102 C44 58, 60 28, 102 28 C142 28, 158 56, 152 104 L145 86 C136 60, 104 54, 72 68 C60 74, 54 86, 50 102 Z" fill="${c}"/>
    <path d="M66 56 C90 34, 128 38, 146 64 C126 48, 92 46, 66 64 Z" fill="${h}" opacity="0.45"/>
    <path d="M48 98 L54 128 L59 118 L57 90 Z M150 98 L144 128 L140 118 L142 90 Z" fill="${c}" opacity="0.92"/>
  `,
  uCut: (c, h) => `
    <path d="M100 26 C56 26, 32 60, 30 116 C28 158, 36 196, 58 210 C70 214, 70 198, 64 184 C54 164, 52 132, 56 102 C60 72, 78 58, 100 56 C122 58, 140 72, 144 102 C148 132, 146 164, 136 184 C130 198, 130 214, 142 210 C164 196, 172 158, 170 116 C168 60, 144 26, 100 26 Z" fill="${c}"/>
    <path d="M42 134 C44 166, 52 190, 62 204 M158 134 C156 166, 148 190, 138 204" stroke="${h}" stroke-width="3" fill="none" opacity="0.34"/>
    <path d="M62 56 C80 38, 120 38, 138 56 C120 46, 80 46, 62 56 Z" fill="${h}" opacity="0.38"/>
  `,
  stepCut: (c, h) => `
    <path d="M100 26 C56 26, 32 62, 30 112 L42 126 L32 150 L46 166 L38 192 L60 206 L68 184 L58 158 L64 134 L56 100 C60 72, 78 58, 100 56 C122 58, 140 72, 144 100 L136 134 L142 158 L132 184 L140 206 L162 192 L154 166 L168 150 L158 126 L170 112 C168 62, 144 26, 100 26 Z" fill="${c}"/>
    <path d="M40 124 L56 132 M38 162 L56 170 M160 124 L144 132 M162 162 L144 170" stroke="${h}" stroke-width="2.6" stroke-linecap="round" opacity="0.38"/>
    <path d="M62 54 C80 38, 120 38, 138 54" stroke="${h}" stroke-width="3" fill="none" opacity="0.36"/>
  `
};

function lightenHex(hex, amt = 0.28) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * amt));
  const g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * amt));
  const b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * amt));
  return `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}

export function renderStyleCardSvg(shapeKey, color = '#241c17') {
  const highlight = lightenHex(color, 0.34);
  const hairFn = HAIR_SHAPES[shapeKey] || HAIR_SHAPES.texturedCrop;
  const gradId = `faceG_${shapeKey}`;
  return `
    <svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9a586"/>
          <stop offset="100%" stop-color="#9e785c"/>
        </linearGradient>
      </defs>
      <!-- Shoulders / Neck -->
      <path d="M58 214 C62 184, 78 174, 100 174 C122 174, 138 184, 142 214 Z" fill="#2b2622" stroke="#473e34" stroke-width="1"/>
      <rect x="86" y="152" width="28" height="28" rx="10" fill="#a88164"/>
      <!-- Face base -->
      <path d="M60 98 C60 66, 76 54, 100 54 C124 54, 140 66, 140 98 C140 132, 124 160, 100 164 C76 160, 60 132, 60 98 Z" fill="url(#${gradId})"/>
      <!-- Minimal editorial features -->
      <path d="M76 102 Q84 99 91 102 M109 102 Q116 99 124 102" stroke="#4a3326" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.72"/>
      <circle cx="84" cy="109" r="2.2" fill="#2d1f18" opacity="0.78"/>
      <circle cx="116" cy="109" r="2.2" fill="#2d1f18" opacity="0.78"/>
      <path d="M100 112 L98 128 L103 129" stroke="#7d5940" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.65"/>
      <path d="M90 140 Q100 145 110 140" stroke="#704438" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.65"/>
      <!-- Hairstyle layer -->
      ${hairFn(color, highlight)}
    </svg>
  `;
}

export function buildOverlaySvgString(shapeKey, color = '#1B1816') {
  const rootDark = lightenHex(color, -0.22);
  const highlight = lightenHex(color, 0.24);
  const hairFn = HAIR_SHAPES[shapeKey] || HAIR_SHAPES.texturedCrop;
  const uid = `hgrad_${shapeKey}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" width="400" height="440">
    <defs>
      <linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${highlight}"/>
        <stop offset="42%" stop-color="${color}"/>
        <stop offset="100%" stop-color="${rootDark}"/>
      </linearGradient>
      <filter id="hsh_${shapeKey}" x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#000000" flood-opacity="0.48"/>
      </filter>
    </defs>
    <g filter="url(#hsh_${shapeKey})">${hairFn(`url(#${uid})`, highlight)}</g>
  </svg>`;
}

// 18 Carefully Curated Hairstyles across Men, Women & Unisex
export const HAIRSTYLES = [
  {
    id: 'textured-quiff',
    name: { en: 'Textured Quiff', hi: 'Textured Quiff' },
    shapeKey: 'quiff',
    gender: 'men',
    length: 'short',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 96, round: 98, square: 91, diamond: 88, heart: 78, oblong: 64 },
    why: {
      en: 'Adds crisp vertical lift and height at the crown, elongating rounder faces while highlighting cheekbones.',
      hi: 'Crown par volume aur height deta hai jo round face ko slim aur balanced dikhata hai.'
    },
    barber: {
      en: 'Ask for a mid taper or drop fade on the sides (0.5 to 2 guard), leaving 3–4 inches of textured length on top to brush upward and slightly back.',
      hi: 'Barber ko bolein: sides par mid taper fade rakhein (0.5 se 2 guard) aur top par 3–4 inch texture length chhodein taaki upar brush ho sake.'
    },
    styling: {
      en: 'Towel-dry hair, apply sea salt spray, blow-dry upward with a vent brush, and finish with matte clay.',
      hi: 'Halka geela rakhein, sea salt spray laga kar blow-dry se upar lift karein aur matte clay se set karein.'
    },
    products: { en: 'Sea Salt Spray · Matte Clay', hi: 'Sea Salt Spray · Matte Clay' }
  },
  {
    id: 'modern-textured-crop',
    name: { en: 'Modern Textured Crop', hi: 'Textured French Crop' },
    shapeKey: 'texturedCrop',
    gender: 'men',
    length: 'short',
    hairTypes: ['straight', 'wavy', 'curly'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 93, square: 94, heart: 92, diamond: 96, oblong: 90, round: 76 },
    why: {
      en: 'A choppy textured fringe softens broad foreheads and balances longer or diamond-shaped proportions effortlessly.',
      hi: 'Halka choppy fringe maathe ko soften karta hai aur diamond, square aur long face par ultra-sharp lagta hai.'
    },
    barber: {
      en: 'Request a low-to-mid skin taper on the sides with choppy point-cut layers on top and a light, slightly uneven fringe sitting just above mid-forehead.',
      hi: 'Sides par low-mid taper aur top par choppy layers maangein; halka uneven fringe maathe ke beech tak rakhein.'
    },
    styling: {
      en: 'Work a pea-sized amount of matte texture powder or paste forward through dry hair using your fingers.',
      hi: 'Dry hair par thoda matte paste ya texture powder fingers se aage ki taraf spread karein.'
    },
    products: { en: 'Texture Powder · Matte Paste', hi: 'Texture Powder · Matte Paste' }
  },
  {
    id: 'classic-side-part',
    name: { en: 'Classic Side Part', hi: 'Classic Side Part' },
    shapeKey: 'sidePart',
    gender: 'men',
    length: 'short',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 95, square: 96, round: 89, diamond: 85, heart: 84, oblong: 80 },
    why: {
      en: 'Clean asymmetry breaks up circular or square symmetry and adds refined structure to any outfit.',
      hi: 'Clean side parting chehre ko sharp diagonal balance deti hai — square aur oval faces ke liye timeless look.'
    },
    barber: {
      en: 'Ask for a classic scissor taper on the sides leaving 2.5–3 inches on top with a soft natural side part — no hard shaved line needed.',
      hi: 'Classic scissor taper sides par, top par 2.5–3 inch length aur natural side parting maangein.'
    },
    styling: {
      en: 'Comb diagonally from your natural part on damp hair using light pomade or styling cream.',
      hi: 'Halke geele baalon mein natural part se diagonal comb karein aur light cream ya pomade lagayein.'
    },
    products: { en: 'Light Pomade · Styling Cream', hi: 'Light Pomade · Styling Cream' }
  },
  {
    id: 'modern-pompadour',
    name: { en: 'Sculpted Pompadour', hi: 'Sculpted Pompadour' },
    shapeKey: 'pompadour',
    gender: 'men',
    length: 'medium',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'High', hi: 'High' },
    shapes: { oval: 92, round: 96, square: 90, diamond: 82, heart: 74, oblong: 58 },
    why: {
      en: 'Bold front volume visually elongates rounded cheeks and sharpens your jawline profile instantly.',
      hi: 'Front volume round face ko visually lamba aur sharper jawline look deta hai.'
    },
    barber: {
      en: 'Request a high-to-mid fade on sides leaving 4–5 inches at the front tapering slightly shorter toward the crown.',
      hi: 'Sides par mid-high fade aur front par 4–5 inch length rakhein jo peeche crown tak thodi short ho.'
    },
    styling: {
      en: 'Blow-dry back over a round brush with volumizing mousse, then lock height with medium-hold wax.',
      hi: 'Volumizing mousse laga kar round brush se peeche blow-dry karein aur medium-hold wax lagayein.'
    },
    products: { en: 'Volumizing Mousse · Medium Wax', hi: 'Volumizing Mousse · Medium Wax' }
  },
  {
    id: 'curtain-flow',
    name: { en: 'Middle-Part Curtain Flow', hi: 'Curtain Flow (Middle Part)' },
    shapeKey: 'curtainFlow',
    gender: 'unisex',
    length: 'medium',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 94, heart: 96, diamond: 95, oblong: 92, square: 86, round: 74 },
    why: {
      en: 'Soft parted curtains frame high cheekbones, soften broad foreheads, and add effortless side width for longer faces.',
      hi: 'Parted curtains cheekbones ko frame karte hain, broad forehead ko soften karte hain aur long face ko width dete hain.'
    },
    barber: {
      en: 'Ask for cheekbone-to-ear-length layers with a graduated back and light thinning for movement so hair sweeps naturally outward.',
      hi: 'Cheekbones se ear-length tak layered cut aur halka movement maangein taaki baal naturally sides mein gir sakein.'
    },
    styling: {
      en: 'Part down the center while damp, tuck behind ears briefly as it air-dries, then shake out with light cream.',
      hi: 'Damp hair mein center part karein, sukhne ke baad halka leave-in cream laga kar fingers se set karein.'
    },
    products: { en: 'Leave-In Cream · Light Hairspray', hi: 'Leave-In Cream · Light Spray' }
  },
  {
    id: 'messy-fringe',
    name: { en: 'Messy Layered Fringe', hi: 'Messy Layered Fringe' },
    shapeKey: 'messyFringe',
    gender: 'men',
    length: 'medium',
    hairTypes: ['wavy', 'curly', 'straight'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 90, oblong: 96, heart: 94, diamond: 94, square: 84, round: 72 },
    why: {
      en: 'Breaks up forehead height and creates relaxed horizontal balance — ideal for oblong, heart, and diamond faces.',
      hi: 'Forehead height ko kam dikhata hai aur relaxed balance deta hai — oblong, heart aur diamond faces ke liye ideal.'
    },
    barber: {
      en: 'Leave 3–4 inches layered on top falling softly over the brows, paired with a natural scissor taper on sides.',
      hi: 'Top par 3–4 inch messy layers jo brows tak aayein, aur sides par natural taper rakhein.'
    },
    styling: {
      en: 'Scrunch sea salt spray into damp hair and air-dry or diffuse for effortless matte texture.',
      hi: 'Damp hair mein sea salt spray scrunch karein aur naturally dry hone dein.'
    },
    products: { en: 'Sea Salt Spray · Matte Cream', hi: 'Sea Salt Spray · Matte Cream' }
  },
  {
    id: 'slick-back-undercut',
    name: { en: 'Executive Slick Back', hi: 'Slick Back' },
    shapeKey: 'slickBack',
    gender: 'men',
    length: 'medium',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 94, square: 95, round: 84, diamond: 76, heart: 72, oblong: 66 },
    why: {
      en: 'Exposes strong bone structure and crisp jawlines while keeping a commanding, polished editorial silhouette.',
      hi: 'Sharp jawline aur clean facial structure ko confidently highlight karta hai — square & oval faces par standout lagta hai.'
    },
    barber: {
      en: 'Ask for a tapered back and sides (guard 1.5–3) blended smoothly into 4 inches on top combed cleanly backward.',
      hi: 'Tapered sides (1.5–3 guard) ko top ke 4 inch baalon ke saath smoothly blend karwayein.'
    },
    styling: {
      en: 'Apply natural-shine cream or water-based pomade on damp hair and comb straight back.',
      hi: 'Halke geele baalon par water-based pomade lagakar seedha peeche comb karein.'
    },
    products: { en: 'Water-Based Pomade · Fine Comb', hi: 'Water-Based Pomade · Comb' }
  },
  {
    id: 'curly-taper-fade',
    name: { en: 'Curly Taper Volume', hi: 'Curly Taper Fade' },
    shapeKey: 'curlyTop',
    gender: 'unisex',
    length: 'medium',
    hairTypes: ['curly', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 94, round: 95, square: 92, heart: 88, diamond: 89, oblong: 78 },
    why: {
      en: 'Defined crown curls add playful height and soften sharp jaw corners while keeping sides clean and crisp.',
      hi: 'Crown par natural curls height add karte hain aur jaw corners ko soften karte hain, sides bilkul neat rehti hain.'
    },
    barber: {
      en: 'Request a low temple taper around ears and neckline, shaping the curls taller toward the front center without flattening.',
      hi: 'Ears aur neckline par low taper fade aur curls ko natural round shape mein top par thoda tall rakhein.'
    },
    styling: {
      en: 'Apply curl-defining cream on wet hair, scrunch upward, and diffuse on low heat.',
      hi: 'Wet hair par curl cream lagayein, upar ki taraf scrunch karein aur air-dry ya diffuse karein.'
    },
    products: { en: 'Curl Cream · Light Gel', hi: 'Curl Cream · Light Gel' }
  },
  {
    id: 'clean-buzz-fade',
    name: { en: 'Clean Buzz Fade', hi: 'Buzz Cut with Fade' },
    shapeKey: 'buzzFade',
    gender: 'men',
    length: 'short',
    hairTypes: ['straight', 'wavy', 'curly'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 92, square: 96, diamond: 82, heart: 78, round: 68, oblong: 70 },
    why: {
      en: 'Minimalist and ultra-sharp on balanced oval and sculpted square faces where bone structure does all the talking.',
      hi: 'Square aur oval faces ke sharp features ko cleanly spotlight karta hai — zero-effort masculine look.'
    },
    barber: {
      en: 'Ask for a #2 or #3 guard on top blended seamlessly into a mid skin fade with crisp, natural temple line-up.',
      hi: 'Top par #2 ya #3 guard aur sides par clean mid skin fade maangein.'
    },
    styling: {
      en: 'Zero daily styling — moisturize scalp lightly and keep neckline fresh every 2–3 weeks.',
      hi: 'Daily styling zero hai; har 2–3 hafte mein fresh trim karwa lein.'
    },
    products: { en: 'Light Scalp Moisturizer', hi: 'Scalp Moisturizer' }
  },
  {
    id: 'soft-layered-lob',
    name: { en: 'Soft Layered Lob', hi: 'Layered Lob (Long Bob)' },
    shapeKey: 'layeredLob',
    gender: 'women',
    length: 'medium',
    hairTypes: ['straight', 'wavy', 'curly'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 97, round: 95, square: 94, heart: 96, diamond: 93, oblong: 90 },
    why: {
      en: 'Collarbone length with subtle face-framing layers visually slims rounded cheeks, softens strong jaws, and flatters literally every face shape.',
      hi: 'Collarbone tak ki length aur soft face-framing layers har face shape — khas kar oval, round, heart aur square — par stunning lagti hai.'
    },
    barber: {
      en: 'Ask for a collarbone-grazing long bob slightly longer in front with soft point-cut face-framing layers starting near the chin.',
      hi: 'Stylist ko collarbone length ka long bob bolein jo front se halka lamba ho aur chin se soft layers shuru hon.'
    },
    styling: {
      en: 'Bend mid-lengths loosely with a large curling iron away from the face for effortless movement.',
      hi: 'Mid-length ko badi barrel iron se chehre se bahar ki taraf loose wave dein.'
    },
    products: { en: 'Heat Protectant · Texture Spray', hi: 'Heat Protectant · Texture Spray' }
  },
  {
    id: 'long-cascade-waves',
    name: { en: 'Long Cascading Waves', hi: 'Long Layered Waves' },
    shapeKey: 'longWaves',
    gender: 'women',
    length: 'long',
    hairTypes: ['wavy', 'straight'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 96, round: 94, square: 92, heart: 93, diamond: 88, oblong: 82 },
    why: {
      en: 'Long flowing S-waves create vertical elongation for round faces and lush feminine softness around angular jawlines.',
      hi: 'Flowing soft waves round face ko slim/lamba look dete hain aur sharp jawline ko softly balance karte hain.'
    },
    barber: {
      en: 'Request long U-shaped layers with face-framing pieces beginning below the cheekbones to keep fullness at the ends.',
      hi: 'Long U-shape layers maangein jinki face-framing cheekbones ke neeche se shuru ho.'
    },
    styling: {
      en: 'Wrap large sections around a 1.25" wand, let cool completely, then brush gently into soft waves.',
      hi: '1.25 inch wand se loose sections curl karein aur thanda hone par gently finger-comb karein.'
    },
    products: { en: 'Argan Serum · Flexible Spray', hi: 'Argan Serum · Light Spray' }
  },
  {
    id: 'curtain-bangs-layers',
    name: { en: 'Butterfly Curtain Bangs', hi: 'Curtain Bangs + Layers' },
    shapeKey: 'curtainBangs',
    gender: 'women',
    length: 'long',
    hairTypes: ['straight', 'wavy', 'curly'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 94, heart: 97, diamond: 96, oblong: 97, square: 91, round: 83 },
    why: {
      en: 'Feathered bangs sweep across the temples to narrow broader foreheads and break up length on oblong faces.',
      hi: 'Feathered curtain bangs forehead ko soften karte hain aur oblong, heart aur diamond faces par dreamy frame banate hain.'
    },
    barber: {
      en: 'Ask for cheekbone-sweeping curtain bangs shortest at the bridge of the nose blending seamlessly into feathered long layers.',
      hi: 'Nose bridge se start hone wale curtain bangs maangein jo cheekbones tak swoop karke long layers mein blend hon.'
    },
    styling: {
      en: 'Blow-dry bangs forward and outward with a round brush, then pin with velcro rollers for 5 minutes.',
      hi: 'Bangs ko round brush se aage aur bahar blow-dry karein ya 5 min velcro roller lagayein.'
    },
    products: { en: 'Volumizing Spray · Round Brush', hi: 'Volumizing Spray · Round Brush' }
  },
  {
    id: 'textured-pixie',
    name: { en: 'Chic Side-Swept Pixie', hi: 'Side-Swept Pixie' },
    shapeKey: 'pixie',
    gender: 'women',
    length: 'short',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 95, heart: 93, round: 86, diamond: 90, square: 84, oblong: 76 },
    why: {
      en: 'Highlights expressive eyes and sculpted cheekbones with confident crown lift and wispy side-swept fringe.',
      hi: 'Eyes aur cheekbones ko prominently highlight karta hai aur soft side fringe balanced framing deti hai.'
    },
    barber: {
      en: 'Ask for a tapered nape with soft textured layers on top and a longer wispy side-swept fringe reaching the temple.',
      hi: 'Nape tapered rakhein aur top par textured layers ke saath temple tak side-swept fringe maangein.'
    },
    styling: {
      en: 'Ruffle a tiny dab of lightweight styling balm upward and sideways for airy separation.',
      hi: 'Thoda lightweight styling balm lekar fingers se halka airy lift dein.'
    },
    products: { en: 'Lightweight Balm · Dry Shampoo', hi: 'Styling Balm · Dry Shampoo' }
  },
  {
    id: 'italian-bob',
    name: { en: 'Soft Chin-Skimming Bob', hi: 'Classic Italian Bob' },
    shapeKey: 'bob',
    gender: 'women',
    length: 'short',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 95, heart: 94, diamond: 93, oblong: 91, square: 82, round: 70 },
    why: {
      en: 'Creates lush, chic fullness beside the lower jaw — turning heart, diamond, and oblong proportions effortlessly balanced.',
      hi: 'Lower jaw ke paas chic fullness deta hai — heart, diamond aur oblong faces ke liye super flattering.'
    },
    barber: {
      en: 'Request a chunky chin-to-neck bob with hidden internal layers so the ends curve softly inward.',
      hi: 'Chin-to-neck length ka bob internal layers ke saath maangein taaki ends softly inward curve karein.'
    },
    styling: {
      en: 'Flip the part side-to-side while blow-drying for instant root lift and bouncy ends.',
      hi: 'Blow-dry karte waqt parting side-to-side switch karein taaki root lift mile.'
    },
    products: { en: 'Root Lift Mousse · Shine Drops', hi: 'Root Mousse · Shine Drops' }
  },
  {
    id: 'modern-wolf-cut',
    name: { en: 'Modern Wolf Cut', hi: 'Modern Wolf Cut' },
    shapeKey: 'wolfCut',
    gender: 'unisex',
    length: 'medium',
    hairTypes: ['wavy', 'curly', 'straight'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 92, round: 90, square: 93, heart: 95, diamond: 94, oblong: 95 },
    why: {
      en: 'Choppy shag layers deliver built-in side volume and movement — equally flattering on wavy, edgy, and natural textures.',
      hi: 'Choppy shaggy layers natural volume aur cool movement dete hain — heart, oblong, diamond aur square sab par trendy lagta hai.'
    },
    barber: {
      en: 'Ask for heavily textured crown layers blending down into wispy longer lengths with feathered bangs framing the eyes.',
      hi: 'Crown par heavily textured layers jo neeche wispy length mein blend hon, saath mein feathered bangs.'
    },
    styling: {
      en: 'Mist texturizing spray on damp hair and scrunch while air-drying for effortless lived-in volume.',
      hi: 'Damp hair par texturizing spray lagakar scrunch karein aur natural dry hone dein.'
    },
    products: { en: 'Texturizing Spray · Diffuser', hi: 'Texturizing Spray · Diffuser' }
  },
  {
    id: 'soft-curly-bob',
    name: { en: 'Defined Curly Bob', hi: 'Defined Curly Bob' },
    shapeKey: 'curlyBob',
    gender: 'women',
    length: 'medium',
    hairTypes: ['curly', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 94, oblong: 96, heart: 95, diamond: 92, square: 90, round: 74 },
    why: {
      en: 'Bouncy side curls fill out narrow chins and add horizontal fullness that brings oblong and heart faces into crisp equilibrium.',
      hi: 'Side curls jaw aur chin area ko natural fullness dete hain — oblong aur heart faces ke liye perfect balance.'
    },
    barber: {
      en: 'Request a dry-cut rounded bob with subtle layering around the crown so curls stack evenly without forming a triangle.',
      hi: 'Dry-cut rounded bob maangein crown par halki layers ke saath taaki curls fluffy aur balanced rahein.'
    },
    styling: {
      en: 'Rake curl cream through soaking wet hair, gently scrunch with a microfiber towel, and diffuse.',
      hi: 'Wet hair mein curl cream lagayein, microfiber towel se gently scrunch karein aur diffuse karein.'
    },
    products: { en: 'Hydrating Curl Cream · Microfiber Towel', hi: 'Curl Cream · Microfiber Towel' }
  },
  {
    id: 'virat-textured-fade',
    name: { en: 'Sharp Taper Fade & Crown', hi: 'Desi Sharp Taper Fade (Virat Style)' },
    shapeKey: 'viratFade',
    gender: 'men',
    length: 'short',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 97, square: 98, round: 94, diamond: 91, heart: 84, oblong: 74 },
    why: {
      en: 'India’s go-to modern athletic cut — crisp skin-tapered sides pair seamlessly with a short boxed beard to sharpen jawlines instantly.',
      hi: 'Modern Indian grooming ka sabse popular cut — crisp taper sides + beard pairing jawline ko instantly ultra-sharp dikhati hai.'
    },
    barber: {
      en: 'Ask for a clean mid skin taper fade around ears and temple, sharp natural line-up, and 2–2.5 inches textured slightly upright on top.',
      hi: 'Barber ko bolein: sides par clean mid taper fade (0 se 2 guard), natural temple line-up, aur top par 2–2.5 inch textured length.'
    },
    styling: {
      en: 'Rub matte clay between palms and sweep front up and slightly diagonal in 30 seconds.',
      hi: 'Matte clay haathon mein rub karke front baalon ko halka upar aur diagonal set karein.'
    },
    products: { en: 'Matte Clay · Beard Oil', hi: 'Matte Clay · Beard Oil' }
  },
  {
    id: 'bollywood-side-sweep',
    name: { en: 'Classic Bollywood Side Sweep', hi: 'Classic Bollywood Side Sweep' },
    shapeKey: 'bollywoodSweep',
    gender: 'men',
    length: 'medium',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Medium', hi: 'Medium' },
    shapes: { oval: 96, square: 93, heart: 92, diamond: 90, oblong: 89, round: 86 },
    why: {
      en: 'Thick flowing volume swept diagonally across the forehead adds romantic balance and works brilliantly with Indian hair density.',
      hi: 'Indian dense hair par ghani side-swept wave effortless classic aur hero-style balance deti hai — har face shape par classy.'
    },
    barber: {
      en: 'Keep medium layered sides tucked neatly around ears with 3.5–4.5 inches layered across the top flowing to one side.',
      hi: 'Sides medium tapered ears tak, aur top par 3.5–4.5 inch layered length jo ek side smoothly flow kare.'
    },
    styling: {
      en: 'Blow-dry from side part diagonally backward and finish with lightweight shine cream or serum.',
      hi: 'Side part se diagonal peeche blow-dry karein aur lightweight cream ya serum se natural shine dein.'
    },
    products: { en: 'Styling Cream · Light Serum', hi: 'Styling Cream · Hair Serum' }
  },
  {
    id: 'u-cut-long-layers',
    name: { en: 'Classic Indian U-Cut Layers', hi: 'Classic Indian U-Cut + Layers' },
    shapeKey: 'uCut',
    gender: 'women',
    length: 'long',
    hairTypes: ['straight', 'wavy'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 97, round: 96, square: 93, heart: 92, diamond: 89, oblong: 84 },
    why: {
      en: 'India’s timeless salon favorite — the curved U silhouette keeps thick length healthy while gentle front layers frame cheeks and slim roundness.',
      hi: 'Indian salons ka timeless favorite cut — back mein smooth U-curve thickness barkarar rakhta hai aur front layers face ko slim frame dete hain.'
    },
    barber: {
      en: 'Request a soft medium-deep U-cut at the back with subtle face-framing layers starting below the jawline.',
      hi: 'Stylist ko soft U-cut back shape maangein aur jawline ke neeche se subtle face-framing layers add karwayein.'
    },
    styling: {
      en: 'Apply a drop of argan serum to damp ends and blow-dry softly inward with a paddle brush.',
      hi: 'Halke geele ends par argan serum lagakar paddle brush se softly inward blow-dry karein.'
    },
    products: { en: 'Argan Hair Serum · Paddle Brush', hi: 'Hair Serum · Paddle Brush' }
  },
  {
    id: 'step-cut-framing',
    name: { en: 'Salon Step Cut + Soft Framing', hi: 'Voluminous Step Cut + Framing' },
    shapeKey: 'stepCut',
    gender: 'women',
    length: 'long',
    hairTypes: ['straight', 'wavy', 'curly'],
    maintenance: { en: 'Low', hi: 'Low' },
    shapes: { oval: 95, square: 95, heart: 96, diamond: 94, oblong: 94, round: 88 },
    why: {
      en: 'Distinct bouncy multi-tier steps deliver rich volume around the shoulders and soften sharp jaws or narrow chins naturally.',
      hi: 'Multi-tier steps natural thick bounce dete hain — sharp jawline aur narrow chin ko softly frame karne ke liye best Indian salon cut.'
    },
    barber: {
      en: 'Ask for 3 blended step tiers starting below the collarbone with soft feathered cheek-to-chin front framing.',
      hi: 'Collarbone ke neeche se 3 blended step layers maangein aur front mein soft chin-length framing.'
    },
    styling: {
      en: 'Scrunch lightweight mousse into mid-lengths or roll ends loosely for instant salon bounce.',
      hi: 'Mid-length par light mousse scrunch karein ya ends ko loose rollers se bounce dein.'
    },
    products: { en: 'Volumizing Mousse · Shine Mist', hi: 'Light Mousse · Shine Mist' }
  }
];

export function getRecommendedStyles(faceShape, filters = {}) {
  return HAIRSTYLES
    .map(style => ({
      ...style,
      matchScore: style.shapes[faceShape] ?? 75
    }))
    .filter(style => {
      if (filters.gender && filters.gender !== 'all') {
        if (filters.gender === 'unisex') {
          if (style.gender !== 'unisex') return false;
        } else {
          if (style.gender !== filters.gender && style.gender !== 'unisex') return false;
        }
      }
      if (filters.hairType && filters.hairType !== 'all') {
        if (!style.hairTypes.includes(filters.hairType)) return false;
      }
      if (filters.length && filters.length !== 'all') {
        if (style.length !== filters.length) return false;
      }
      return true;
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
