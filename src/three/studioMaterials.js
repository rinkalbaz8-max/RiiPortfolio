import * as THREE from 'three';

export const STUDIO_PALETTE = {
  ink: 0x141413,
  ivory: 0xf2efe8,
  titanium: 0xb9b5ab,
  lime: 0xd4fa56,
  graphite: 0x373832,
  charcoal: 0x20211d,
};

export function createStudioRenderer(container, options = {}) {
  const isCompact = window.innerWidth < 900;
  const maxDpr = options.maxDpr ?? (isCompact ? 1.5 : 2);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: options.alpha ?? true,
      antialias: options.antialias ?? true,
      powerPreference: options.powerPreference ?? 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = options.exposure ?? 1.15;
  if (options.shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  if (options.clearColor !== undefined) {
    renderer.setClearColor(options.clearColor, options.clearAlpha ?? 1);
  }
  container.appendChild(renderer.domElement);
  return renderer;
}

/**
 * Generates an internal procedural studio lighting environment map using PMREMGenerator
 * so metallic, titanium, and glass materials reflect believable studio softboxes.
 */
export function createStudioEnvMap(renderer, { warm = true } = {}) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(warm ? 0x1a1a18 : 0x141413);

  const addPanel = (color, intensity, pos, scale, rot = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead softbox
  addPanel(0xf2efe8, 2.8, [0, 8, 2], [14, 10, 1], [Math.PI / 2, 0, 0]);
  // Key light strip on left
  addPanel(0xfff8eb, 2.2, [-8, 3, 5], [6, 10, 1], [0, Math.PI / 2.6, 0]);
  // Subtle titanium fill on right
  addPanel(0xc8c4ba, 1.5, [8, 1, 4], [7, 9, 1], [0, -Math.PI / 2.6, 0]);
  // Subtle Acid Lime precision rim strip behind
  addPanel(0xd4fa56, 1.1, [3, 5, -8], [8, 2, 1], [0.25, 0, 0]);
  // Ground bounce
  addPanel(0x373832, 0.9, [0, -7, 0], [16, 16, 1], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);

  envScene.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });
  pmrem.dispose();

  return rt;
}

export function drawImageCover(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

export function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function createKeyboardCanvasTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#181917';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle recessed well border
  ctx.strokeStyle = '#2d2e29';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
    [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
    [2.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.4],
    [1.2, 1.2, 1.3, 5.2, 1.3, 1.2, 1, 1, 1],
  ];

  const padX = 24;
  const padY = 22;
  const gap = 8;
  const rowH = (canvas.height - padY * 2 - gap * (rows.length - 1)) / rows.length;

  rows.forEach((row, rIdx) => {
    const sumUnits = row.reduce((a, b) => a + b, 0);
    const availW = canvas.width - padX * 2 - gap * (row.length - 1);
    let cursorX = padX;
    const y = padY + rIdx * (rowH + gap);

    row.forEach((units) => {
      const w = (units / sumUnits) * availW;
      ctx.fillStyle = '#10100f';
      ctx.beginPath();
      ctx.roundRect(cursorX, y, w, rowH, 6);
      ctx.fill();

      ctx.strokeStyle = '#2f302b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      cursorX += w + gap;
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function disposeSceneResources(scene, renderer, extraTextures = [], envRT = null) {
  scene?.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        ['map', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'normalMap'].forEach(
          (key) => {
            if (m[key] && typeof m[key].dispose === 'function') {
              m[key].dispose();
            }
          }
        );
        m.dispose();
      });
    }
  });

  extraTextures.forEach((t) => t?.dispose?.());
  envRT?.dispose?.();

  if (renderer) {
    renderer.dispose();
    renderer.domElement?.remove();
  }
}
