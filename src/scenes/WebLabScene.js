import * as THREE from 'three';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion/motionSystem.js';
import {
  STUDIO_PALETTE,
  createKeyboardCanvasTexture,
  createRoundedRectShape,
  createStudioEnvMap,
  createStudioRenderer,
  disposeSceneResources,
} from '../three/studioMaterials.js';

/**
 * Mounts "The Web Lab" — real-time Three.js MacBook (articulated hinge + keyboard + trackpad)
 * and iPhone presentation with cursor orientation, screen luminance response, and animated
 * desktop <-> mobile mode transitions.
 */
export function mountWebLabScene({
  container,
  initialProject,
  initialMode = 'desktop',
  onInspect,
  onReady,
}) {
  if (!container) return { cleanup: () => {}, setMode: () => {}, setProject: () => {} };

  const renderer = createStudioRenderer(container, {
    alpha: true,
    antialias: true,
    exposure: 1.15,
    shadows: true,
  });

  if (!renderer) {
    return { cleanup: () => {}, setMode: () => {}, setProject: () => {} };
  }

  const scene = new THREE.Scene();
  const envRT = createStudioEnvMap(renderer, { warm: false });
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0.95, 6.2);

  // Soft studio lighting
  const hemi = new THREE.HemisphereLight(0xf2efe8, 0x222320, 1.25);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff9ee, 2.8);
  keyLight.position.set(-3.5, 5.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(STUDIO_PALETTE.lime, 1.3);
  rimLight.position.set(4.5, 3.2, -4.5);
  scene.add(rimLight);

  const frontFill = new THREE.DirectionalLight(0xd9d6ce, 1.4);
  frontFill.position.set(2.5, 1.2, 5.0);
  scene.add(frontFill);

  // Subtle shadow-receiving floor plane
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.28 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.05;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Shared physical materials
  const matAluminum = new THREE.MeshPhysicalMaterial({
    color: 0xc5c1b8,
    metalness: 0.88,
    roughness: 0.25,
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
  });

  const matAluminumDark = new THREE.MeshPhysicalMaterial({
    color: 0x3b3c36,
    metalness: 0.78,
    roughness: 0.32,
  });

  const matBezelInk = new THREE.MeshPhysicalMaterial({
    color: 0x0d0d0c,
    metalness: 0.25,
    roughness: 0.14,
    clearcoat: 0.95,
  });

  const matTrackpad = new THREE.MeshPhysicalMaterial({
    color: 0x9b978e,
    metalness: 0.68,
    roughness: 0.22,
  });

  const keyboardTex = createKeyboardCanvasTexture();
  const matKeyboard = new THREE.MeshStandardMaterial({
    map: keyboardTex,
    roughness: 0.52,
    metalness: 0.22,
  });

  const macScreenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.32,
    roughness: 0.16,
    metalness: 0.05,
  });

  const phoneScreenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.36,
    roughness: 0.15,
    metalness: 0.05,
  });

  const textureCache = new Map();
  const texLoader = new THREE.TextureLoader();
  let disposed = false;

  const getTexture = (url, cb) => {
    if (!url) return;
    if (textureCache.has(url)) {
      cb(textureCache.get(url));
      return;
    }
    const t = texLoader.load(url, (loaded) => {
      if (disposed) return;
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      textureCache.set(url, loaded);
      cb(loaded);
      onReady?.();
    });
    textureCache.set(url, t);
  };

  // =========================================================================
  // 1. REALISTIC 3D MACBOOK PRO-INSPIRED MODEL
  // =========================================================================
  const stageRig = new THREE.Group();
  scene.add(stageRig);

  const macGroup = new THREE.Group();
  macGroup.position.set(0, -0.58, 0);
  stageRig.add(macGroup);

  const baseW = 3.2;
  const baseD = 2.15;
  const baseShape = createRoundedRectShape(baseW, baseD, 0.14);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  baseGeo.rotateX(Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, matAluminum);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  macGroup.add(baseMesh);

  // Keyboard deck & trackpad
  const kbMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 1.02), matKeyboard);
  kbMesh.rotation.x = -Math.PI / 2;
  kbMesh.position.set(0, 0.018, -0.26);
  macGroup.add(kbMesh);

  const trackpadMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.66), matTrackpad);
  trackpadMesh.rotation.x = -Math.PI / 2;
  trackpadMesh.position.set(0, 0.017, 0.62);
  macGroup.add(trackpadMesh);

  // Hinge barrel
  const hingeBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 2.28, 24),
    matAluminumDark
  );
  hingeBarrel.rotation.z = Math.PI / 2;
  hingeBarrel.position.set(0, 0.02, -baseD / 2 + 0.05);
  macGroup.add(hingeBarrel);

  // Articulated Lid Pivot at rear hinge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.025, -baseD / 2 + 0.05);
  macGroup.add(lidPivot);

  const lidW = 3.16;
  const lidH = 2.04;
  const lidShape = createRoundedRectShape(lidW, lidH, 0.12);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  lidGeo.translate(0, lidH / 2, 0);
  const lidBody = new THREE.Mesh(lidGeo, matAluminum);
  lidBody.castShadow = true;
  lidPivot.add(lidBody);

  // Inner black glass bezel
  const bezelFace = new THREE.Mesh(new THREE.PlaneGeometry(lidW - 0.09, lidH - 0.09), matBezelInk);
  bezelFace.position.set(0, lidH / 2 + 0.01, 0.046);
  lidPivot.add(bezelFace);

  // Active Website Screen Mesh (16:10)
  const macScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.94, 1.84), macScreenMat);
  macScreenMesh.position.set(0, lidH / 2 + 0.015, 0.049);
  macScreenMesh.userData.interactive = true;
  lidPivot.add(macScreenMesh);

  // Webcam notch indicator
  const camNotch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.005), matBezelInk);
  camNotch.position.set(0, lidH - 0.085, 0.052);
  lidPivot.add(camNotch);

  const camLens = new THREE.Mesh(
    new THREE.CircleGeometry(0.012, 16),
    new THREE.MeshBasicMaterial({ color: 0x2d4034 })
  );
  camLens.position.set(0, lidH - 0.085, 0.055);
  lidPivot.add(camLens);

  // =========================================================================
  // 2. REALISTIC 3D IPHONE-INSPIRED MODEL
  // =========================================================================
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0, 0.08, 0);
  stageRig.add(phoneGroup);

  const pW = 1.24;
  const pH = 2.58;
  const phoneBodyShape = createRoundedRectShape(pW, pH, 0.19);
  const phoneBodyGeo = new THREE.ExtrudeGeometry(phoneBodyShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 5,
  });
  phoneBodyGeo.center();
  const phoneBody = new THREE.Mesh(phoneBodyGeo, matAluminum);
  phoneBody.castShadow = true;
  phoneGroup.add(phoneBody);

  // Side Titanium buttons
  const powerBtn = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.045), matAluminumDark);
  powerBtn.position.set(pW / 2 + 0.02, 0.32, 0);
  phoneGroup.add(powerBtn);

  // Black glass front
  const phoneFaceShape = createRoundedRectShape(pW - 0.06, pH - 0.06, 0.16);
  const phoneFaceGeo = new THREE.ShapeGeometry(phoneFaceShape, 12);
  const phoneFace = new THREE.Mesh(phoneFaceGeo, matBezelInk);
  phoneFace.position.z = 0.078;
  phoneGroup.add(phoneFace);

  // Active Mobile Website Screen Mesh
  const phoneScreenShape = createRoundedRectShape(pW - 0.14, pH - 0.14, 0.13);
  const phoneScreenGeo = new THREE.ShapeGeometry(phoneScreenShape, 12);
  // Normalize UV for ShapeGeometry so screenshot maps edge-to-edge cleanly
  const posAttr = phoneScreenGeo.attributes.position;
  const uvs = [];
  const sw = pW - 0.14;
  const sh = pH - 0.14;
  for (let i = 0; i < posAttr.count; i++) {
    uvs.push((posAttr.getX(i) + sw / 2) / sw, (posAttr.getY(i) + sh / 2) / sh);
  }
  phoneScreenGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const phoneScreenMesh = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
  phoneScreenMesh.position.z = 0.081;
  phoneScreenMesh.userData.interactive = true;
  phoneGroup.add(phoneScreenMesh);

  // Dynamic Island pill
  const islandShape = createRoundedRectShape(0.32, 0.085, 0.042);
  const islandMesh = new THREE.Mesh(new THREE.ShapeGeometry(islandShape, 8), matBezelInk);
  islandMesh.position.set(0, pH / 2 - 0.17, 0.085);
  phoneGroup.add(islandMesh);

  // =========================================================================
  // STATE, TRANSITIONS & HINGE CHOREOGRAPHY
  // =========================================================================
  let currentMode = initialMode;
  let isOpened = false;
  const reduced = prefersReducedMotion();

  const applyProjectTextures = (proj) => {
    if (!proj) return;
    const desktopSrc = proj.desktopImg;
    const mobileSrc = proj.mobileImg || proj.desktopImg;
    if (desktopSrc) {
      getTexture(desktopSrc, (t) => {
        macScreenMat.map = t;
        macScreenMat.emissiveMap = t;
        macScreenMat.needsUpdate = true;
      });
    }
    if (mobileSrc) {
      getTexture(mobileSrc, (t) => {
        phoneScreenMat.map = t;
        phoneScreenMat.emissiveMap = t;
        phoneScreenMat.needsUpdate = true;
      });
    }
  };

  applyProjectTextures(initialProject);

  // Initial mode visibility
  if (currentMode === 'desktop') {
    macGroup.visible = true;
    phoneGroup.visible = false;
    phoneGroup.scale.setScalar(0.01);
  } else {
    macGroup.visible = false;
    macGroup.scale.setScalar(0.01);
    phoneGroup.visible = true;
  }

  // Hinge starts closed (-1.28 rad), opens cleanly when entering viewport
  lidPivot.rotation.x = reduced ? -0.18 : -1.28;

  const openMacHinge = () => {
    if (isOpened) return;
    isOpened = true;
    if (reduced) {
      lidPivot.rotation.x = -0.18;
      return;
    }
    gsap.to(lidPivot.rotation, {
      x: -0.18,
      duration: 1.35,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const scrollTrigger = ScrollTrigger.create({
    trigger: container,
    start: 'top 82%',
    once: true,
    onEnter: openMacHinge,
  });

  const setMode = (nextMode) => {
    if (nextMode === currentMode) return;
    currentMode = nextMode;

    if (reduced) {
      macGroup.visible = nextMode === 'desktop';
      macGroup.scale.setScalar(nextMode === 'desktop' ? 1 : 0.01);
      phoneGroup.visible = nextMode === 'mobile';
      phoneGroup.scale.setScalar(nextMode === 'mobile' ? 1 : 0.01);
      return;
    }

    if (nextMode === 'mobile') {
      phoneGroup.visible = true;
      phoneGroup.position.y = -0.7;
      phoneGroup.rotation.y = -Math.PI * 0.65;
      gsap.to(macGroup.scale, {
        x: 0.01,
        y: 0.01,
        z: 0.01,
        duration: 0.45,
        ease: 'power2.in',
        onComplete: () => {
          if (currentMode === 'mobile') macGroup.visible = false;
        },
      });
      gsap.to(phoneGroup.scale, { x: 1, y: 1, z: 1, duration: 0.75, delay: 0.18, ease: 'expo.out' });
      gsap.to(phoneGroup.position, { y: 0.08, duration: 0.75, delay: 0.18, ease: 'expo.out' });
      gsap.to(phoneGroup.rotation, { y: 0, duration: 0.85, delay: 0.18, ease: 'power3.out' });
    } else {
      macGroup.visible = true;
      lidPivot.rotation.x = -0.85;
      gsap.to(phoneGroup.scale, {
        x: 0.01,
        y: 0.01,
        z: 0.01,
        duration: 0.4,
        ease: 'power2.in',
        onComplete: () => {
          if (currentMode === 'desktop') phoneGroup.visible = false;
        },
      });
      gsap.to(macGroup.scale, { x: 1, y: 1, z: 1, duration: 0.75, delay: 0.16, ease: 'expo.out' });
      gsap.to(lidPivot.rotation, { x: -0.18, duration: 1.05, delay: 0.25, ease: 'power3.out' });
    }
  };

  const setProject = (proj) => {
    applyProjectTextures(proj);
    if (!reduced) {
      const targetGroup = currentMode === 'desktop' ? macGroup : phoneGroup;
      gsap.fromTo(
        targetGroup.rotation,
        { y: -0.22 },
        { y: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  };

  // Responsive camera framing
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const compact = camera.aspect < 0.95;
    camera.position.set(0, compact ? 0.65 : 0.88, compact ? 7.6 : 5.95);
    camera.lookAt(0, 0.12, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Pointer orientation & click inspection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let targetMX = 0;
  let targetMY = 0;
  let smoothMX = 0;
  let smoothMY = 0;

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    openMacHinge();
    const r = container.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    targetMX = nx;
    targetMY = ny;
    pointer.set(nx, ny);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([macScreenMesh, phoneScreenMesh]);
    container.style.cursor = hits.length ? 'pointer' : 'grab';
  };

  const onPointerLeave = () => {
    targetMX = 0;
    targetMY = 0;
    container.style.cursor = 'default';
  };

  const onClick = (e) => {
    const r = container.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects([macScreenMesh, phoneScreenMesh, macGroup, phoneGroup], true);
    if (hits.length) {
      onInspect?.();
    }
  };

  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('click', onClick);

  let visible = true;
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) openMacHinge();
    },
    { threshold: 0.1 }
  );
  io.observe(container);

  let rafId = 0;
  const renderLoop = () => {
    rafId = requestAnimationFrame(renderLoop);
    if (!visible || document.hidden) return;

    smoothMX += (targetMX - smoothMX) * 0.07;
    smoothMY += (targetMY - smoothMY) * 0.07;

    if (!reduced) {
      stageRig.rotation.y += (smoothMX * 0.32 - stageRig.rotation.y) * 0.08;
      stageRig.rotation.x += (-smoothMY * 0.14 - stageRig.rotation.x) * 0.08;
    }

    // Screen becomes brighter as device faces the visitor closely
    const alignment = 1 - Math.min(1, Math.hypot(stageRig.rotation.y, stageRig.rotation.x) * 1.6);
    const targetGlow = 0.28 + alignment * 0.22;
    macScreenMat.emissiveIntensity += (targetGlow - macScreenMat.emissiveIntensity) * 0.08;
    phoneScreenMat.emissiveIntensity += (targetGlow + 0.04 - phoneScreenMat.emissiveIntensity) * 0.08;

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(renderLoop);

  const cleanup = () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    scrollTrigger.kill();
    ro.disconnect();
    io.disconnect();
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerleave', onPointerLeave);
    container.removeEventListener('click', onClick);
    disposeSceneResources(scene, renderer, [keyboardTex, ...textureCache.values()], envRT);
  };

  return { cleanup, setMode, setProject };
}
