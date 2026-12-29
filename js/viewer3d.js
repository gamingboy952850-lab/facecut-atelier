// FaceCut Atelier — Real-Photo 360° 3D Studio Turntable (Three.js WebGL)
// Zero cartoon face, zero bald spots — maps the user's ACTUAL 4 uploaded photos
// (Front with live hairstyle overlay, Left Profile, Right Profile, Back/Crown)
// onto a sleek 360° rotatable curved gallery stage.

import { drawAlignedHairOverlay } from './tryon.js';

let threeModulesPromise = null;
async function loadThree() {
  if (!threeModulesPromise) {
    threeModulesPromise = Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js')
    ]).then(([THREE, orbit]) => ({ THREE, OrbitControls: orbit.OrbitControls }));
  }
  return threeModulesPromise;
}

function buildCompositeFaceCanvas(img, overlayImg = null, points = null, label = '', hairColorHex = '#1b1816', drawOpts = {}) {
  const W = 512;
  const H = 640;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#141210';
  ctx.fillRect(0, 0, W, H);

  if (img) {
    const iw = img.naturalWidth || img.width || W;
    const ih = img.naturalHeight || img.height || H;
    const scale = Math.max(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const rect = { x: (W - dw) / 2, y: (H - dh) / 2, w: dw, h: dh };
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);

    if (overlayImg && points) {
      drawAlignedHairOverlay(ctx, overlayImg, points, rect, {
        scale: drawOpts.scale ?? 1.0,
        offsetY: drawOpts.offsetY ?? 0,
        rotate: drawOpts.rotate ?? 0,
        opacity: drawOpts.opacity ?? 0.94
      });
    }
  }

  // Subtle dark bottom scrim + crisp angle pill baked on texture (lifted cleanly above HUD hint)
  const grad = ctx.createLinearGradient(0, H - 130, 0, H);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(10,8,7,0.88)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, H - 130, W, 130);

  ctx.fillStyle = '#ebd096';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label.toUpperCase(), W / 2, H - 62);

  if (hairColorHex && label.toLowerCase().includes('front')) {
    ctx.fillStyle = hairColorHex;
    ctx.beginPath();
    ctx.arc(W / 2 - 140, H - 70, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  return c;
}

export class HairViewer3D {
  constructor(container) {
    this.container = container;
    this.THREE = null;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.stageGroup = null;
    this.rafId = null;
    this.autoRotate = false;
    this.disposed = false;
    this.resizeObserver = null;
    this.textures = [];
  }

  async init() {
    if (this.renderer) return true;
    try {
      const { THREE, OrbitControls } = await loadThree();
      this.THREE = THREE;

      const w = this.container.clientWidth || 380;
      const h = this.container.clientHeight || 430;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color('#100e0c');

      this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
      this.camera.position.set(0, 0.25, 5.2);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;

      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.enablePan = false;
      this.controls.minDistance = 3.2;
      this.controls.maxDistance = 7.8;
      this.controls.target.set(0, 0.05, 0);
      this.controls.maxPolarAngle = Math.PI * 0.62;
      this.controls.minPolarAngle = Math.PI * 0.28;
      this.controls.update();

      // Studio ambient + rim lights
      this.scene.add(new THREE.AmbientLight(0xffffff, 1.05));
      const key = new THREE.DirectionalLight(0xffe7c2, 0.8);
      key.position.set(3, 5, 4);
      this.scene.add(key);

      // Golden 360° Turntable Pedestal Base
      const baseGeo = new THREE.CylinderGeometry(1.75, 1.85, 0.08, 64);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x1b1713, roughness: 0.45, metalness: 0.35 });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = -1.36;
      this.scene.add(base);

      const ringGeo = new THREE.RingGeometry(1.78, 1.86, 64);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xd8b46c, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.31;
      this.scene.add(ring);

      this.stageGroup = new THREE.Group();
      this.scene.add(this.stageGroup);

      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.container);

      const animate = () => {
        if (this.disposed) return;
        this.rafId = requestAnimationFrame(animate);
        this.controls.autoRotate = this.autoRotate;
        this.controls.autoRotateSpeed = 2.0;
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
      };
      animate();
      return true;
    } catch (err) {
      console.warn('Three.js 3D turntable failed:', err);
      this.container.innerHTML = `<div class="viewer3d-fallback">3D turntable requires WebGL / internet access.</div>`;
      return false;
    }
  }

  resize() {
    if (!this.renderer || !this.camera) return;
    const w = this.container.clientWidth || 380;
    const h = this.container.clientHeight || 430;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setViewAngle(angle) {
    if (!this.camera || !this.controls) return;
    const dist = 5.15;
    const presets = {
      front: [0, 0.22, dist],
      right: [dist, 0.22, 0],
      back: [0, 0.22, -dist],
      left: [-dist, 0.22, 0],
      top: [0, 3.8, 3.2]
    };
    const pos = presets[angle] || presets.front;
    this.camera.position.set(pos[0], pos[1], pos[2]);
    this.controls.target.set(0, 0.05, 0);
    this.controls.update();
  }

  setAutoRotate(on) {
    this.autoRotate = !!on;
  }

  captureDataUrl() {
    if (!this.renderer) return null;
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  async update({ photos, points, overlayImg, hairHex = '#1b1816', styleName = 'Hairstyle', drawOpts = {} }) {
    const ok = await this.init();
    if (!ok) return;
    const THREE = this.THREE;

    // Clean old meshes and textures
    while (this.stageGroup.children.length) {
      const child = this.stageGroup.children.pop();
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material.dispose();
      }
    }
    this.textures.forEach(t => t.dispose());
    this.textures = [];

    // Build real photo texture panels for ALL 4 angles
    const panelSpecs = [
      { key: 'front', label: `Front · ${styleName}`, pos: [0, 0, 1.18], rotY: 0, useOverlay: true },
      { key: 'right', label: 'Right Side', pos: [1.18, 0, 0], rotY: Math.PI / 2, useOverlay: false },
      { key: 'back', label: 'Back / Crown', pos: [0, 0, -1.18], rotY: Math.PI, useOverlay: false },
      { key: 'left', label: 'Left Side', pos: [-1.18, 0, 0], rotY: -Math.PI / 2, useOverlay: false }
    ];

    // Inner dark glass core to seal corners cleanly
    const coreGeo = new THREE.BoxGeometry(2.34, 2.52, 2.34);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x181411, roughness: 0.4, metalness: 0.5 });
    this.stageGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // Gold vertical corner trims
    const trimGeo = new THREE.BoxGeometry(0.05, 2.56, 0.05);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd8b46c, roughness: 0.3, metalness: 0.75 });
    [[-1.18, -1.18], [1.18, -1.18], [1.18, 1.18], [-1.18, 1.18]].forEach(([x, z]) => {
      const tMesh = new THREE.Mesh(trimGeo, trimMat);
      tMesh.position.set(x, 0, z);
      this.stageGroup.add(tMesh);
    });

    // Gold top & bottom frame rings
    const capTrimGeo = new THREE.BoxGeometry(2.42, 0.04, 2.42);
    const topCap = new THREE.Mesh(capTrimGeo, trimMat);
    topCap.position.y = 1.28;
    const botCap = new THREE.Mesh(capTrimGeo, trimMat);
    botCap.position.y = -1.28;
    this.stageGroup.add(topCap, botCap);

    // Real photo panels on all 4 sides of the 3D stage
    const panelGeo = new THREE.PlaneGeometry(2.26, 2.46);
    for (const spec of panelSpecs) {
      const canvas = buildCompositeFaceCanvas(
        photos?.[spec.key],
        spec.useOverlay ? overlayImg : null,
        spec.useOverlay ? points : null,
        spec.label,
        hairHex,
        drawOpts
      );
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      this.textures.push(tex);

      const mat = new THREE.MeshBasicMaterial({ map: tex });
      const mesh = new THREE.Mesh(panelGeo, mat);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      mesh.rotation.y = spec.rotY;
      this.stageGroup.add(mesh);
    }
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.controls) this.controls.dispose();
    this.textures.forEach(t => t.dispose());
    if (this.renderer) this.renderer.dispose();
  }
}
