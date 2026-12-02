import * as THREE from 'three';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion/motionSystem.js';
import {
  STUDIO_PALETTE,
  createRoundedRectShape,
  createStudioEnvMap,
  createStudioRenderer,
  disposeSceneResources,
  drawImageCover,
} from '../three/studioMaterials.js';

/**
 * Mounts "The Creative Artifact" — a real-time Three.js sculpture uniting
 * Rinkal's three disciplines: Digital Screen (Web), Cinema Film Arc (Motion),
 * and Cantilevered Print Plates (Graphic Design).
 */
export function mountHeroArtifactScene({
  container,
  scrollSection,
  webImageUrl,
  filmFrameUrls,
  graphicImageUrls,
  onReady,
  onDisciplineHover,
}) {
  if (!container) return () => {};

  const renderer = createStudioRenderer(container, {
    alpha: true,
    antialias: true,
    exposure: 1.2,
    shadows: true,
  });

  if (!renderer) {
    return () => {};
  }

  const scene = new THREE.Scene();
  const envRT = createStudioEnvMap(renderer, { warm: true });
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camera.position.set(0, 0.15, 11.2);

  // Studio 3-point + Acid Lime rim lighting
  const hemi = new THREE.HemisphereLight(STUDIO_PALETTE.ivory, 0x262623, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff7ea, 3.0);
  keyLight.position.set(-4.5, 6.2, 7.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc9c5bb, 1.6);
  fillLight.position.set(6.0, -1.5, 5.0);
  scene.add(fillLight);

  const rimLight = new THREE.SpotLight(STUDIO_PALETTE.lime, 14, 24, Math.PI / 4, 0.65, 1.4);
  rimLight.position.set(3.5, 4.5, -5.5);
  scene.add(rimLight);

  const pointerLight = new THREE.PointLight(STUDIO_PALETTE.ivory, 2.2, 12, 1.5);
  pointerLight.position.set(0, 0, 5.5);
  scene.add(pointerLight);

  // Root architectural rig
  const rig = new THREE.Group();
  scene.add(rig);

  // Materials
  const matTitanium = new THREE.MeshPhysicalMaterial({
    color: STUDIO_PALETTE.titanium,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.45,
    clearcoatRoughness: 0.2,
  });

  const matGraphite = new THREE.MeshPhysicalMaterial({
    color: STUDIO_PALETTE.graphite,
    metalness: 0.52,
    roughness: 0.36,
    clearcoat: 0.25,
  });

  const matInk = new THREE.MeshStandardMaterial({
    color: STUDIO_PALETTE.ink,
    metalness: 0.3,
    roughness: 0.55,
  });

  const matLime = new THREE.MeshStandardMaterial({
    color: STUDIO_PALETTE.lime,
    emissive: STUDIO_PALETTE.lime,
    emissiveIntensity: 0.42,
    metalness: 0.2,
    roughness: 0.3,
  });

  const matIvory = new THREE.MeshStandardMaterial({
    color: STUDIO_PALETTE.ivory,
    metalness: 0.08,
    roughness: 0.48,
  });

  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xd8dfd4,
    metalness: 0.1,
    roughness: 0.08,
    transmission: 0.38,
    transparent: true,
    opacity: 0.88,
    ior: 1.5,
    thickness: 0.25,
    clearcoat: 1.0,
  });

  const loadedTextures = [];
  const texLoader = new THREE.TextureLoader();
  let disposed = false;

  const loadSRGBTexture = (url, onLoad) => {
    const tex = texLoader.load(url, (loaded) => {
      if (disposed) return;
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      onLoad?.(loaded);
    });
    loadedTextures.push(tex);
    return tex;
  };

  // =========================================================================
  // 1. WEB / DIGITAL MONOLITH CORE
  // =========================================================================
  const webGroup = new THREE.Group();
  webGroup.userData.discipline = 'web';
  rig.add(webGroup);

  const bezelShape = createRoundedRectShape(2.58, 1.72, 0.12);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  bezelGeo.center();
  const bezelMesh = new THREE.Mesh(bezelGeo, matGraphite);
  bezelMesh.castShadow = true;
  bezelMesh.receiveShadow = true;
  bezelMesh.userData.discipline = 'web';
  webGroup.add(bezelMesh);

  // Machined inner Titanium trim
  const trimMesh = new THREE.Mesh(new THREE.BoxGeometry(2.44, 1.58, 0.145), matTitanium);
  trimMesh.userData.discipline = 'web';
  webGroup.add(trimMesh);

  // Screen surface with actual portfolio web work
  const webScreenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.28,
    roughness: 0.2,
    metalness: 0.08,
  });
  if (webImageUrl) {
    loadSRGBTexture(webImageUrl, (t) => {
      webScreenMat.map = t;
      webScreenMat.emissiveMap = t;
      webScreenMat.needsUpdate = true;
    });
  }
  const webScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.44), webScreenMat);
  webScreen.position.z = 0.076;
  webScreen.userData.discipline = 'web';
  webGroup.add(webScreen);

  // Smoked protective glass lens overlay
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(2.46, 1.6), matGlass);
  glassPane.position.z = 0.095;
  glassPane.userData.discipline = 'web';
  webGroup.add(glassPane);

  // Precision calibration ring around core
  const gimbalRing = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.022, 16, 120), matTitanium);
  gimbalRing.rotation.set(0.55, -0.35, 0);
  webGroup.add(gimbalRing);

  const limeIndexMarker = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.036, 0.045), matLime);
  limeIndexMarker.position.set(0, 0.9, 0.06);
  webGroup.add(limeIndexMarker);

  // =========================================================================
  // 2. MOTION / CURVED PERFORATED FILM ARC
  // =========================================================================
  const motionGroup = new THREE.Group();
  motionGroup.userData.discipline = 'motion';
  rig.add(motionGroup);

  const filmCanvas = document.createElement('canvas');
  filmCanvas.width = 4096;
  filmCanvas.height = 512;
  const fCtx = filmCanvas.getContext('2d');
  const filmTex = new THREE.CanvasTexture(filmCanvas);
  filmTex.colorSpace = THREE.SRGBColorSpace;
  filmTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  filmTex.wrapS = THREE.RepeatWrapping;
  loadedTextures.push(filmTex);

  const frameCount = Math.max(6, filmFrameUrls.length || 6);
  const filmImages = new Array(frameCount).fill(null);

  const paintFilmArc = () => {
    fCtx.clearRect(0, 0, filmCanvas.width, filmCanvas.height);
    fCtx.fillStyle = '#141413';
    fCtx.fillRect(0, 0, filmCanvas.width, filmCanvas.height);

    const fw = filmCanvas.width / frameCount;
    for (let i = 0; i < frameCount; i++) {
      const x = i * fw;
      // Film frame window
      fCtx.fillStyle = '#252622';
      fCtx.fillRect(x + 18, 78, fw - 36, 356);

      if (filmImages[i]) {
        drawImageCover(fCtx, filmImages[i], x + 18, 78, fw - 36, 356);
      }

      // Frame registration & Acid Lime gate accent
      fCtx.fillStyle = '#D4FA56';
      fCtx.fillRect(x + 18, 78, 5, 356);

      fCtx.fillStyle = '#141413';
      fCtx.fillRect(x + 18, 404, fw - 36, 30);
      fCtx.fillStyle = '#F2EFE8';
      fCtx.font = 'bold 19px monospace';
      fCtx.fillText(`RZ // FRAME ${String(i + 1).padStart(2, '0')}`, x + 32, 425);

      // Sprocket perforations
      for (let j = 0; j < 4; j++) {
        const sx = x + ((j + 0.5) * fw) / 4;
        fCtx.clearRect(sx - 18, 16, 36, 36);
        fCtx.clearRect(sx - 18, 460, 36, 36);
      }

      fCtx.fillStyle = '#5f5e57';
      fCtx.fillRect(x, 62, fw, 2);
      fCtx.fillRect(x, 448, fw, 2);
    }
    filmTex.needsUpdate = true;
  };

  paintFilmArc();

  const sourceList = filmFrameUrls.length ? filmFrameUrls : [];
  let filmLoadedCount = 0;
  for (let i = 0; i < frameCount; i++) {
    const src = sourceList[i % Math.max(1, sourceList.length)];
    if (!src) continue;
    const im = new Image();
    im.onload = () => {
      if (disposed) return;
      filmImages[i] = im;
      filmLoadedCount++;
      paintFilmArc();
      if (filmLoadedCount === 1) onReady?.();
    };
    im.src = src;
  }

  // Parametric Möbius-like studio film loop encircling the Web Monolith
  const segs = 220;
  const cols = 4;
  const ribbonPositions = [];
  const ribbonUvs = [];
  const ribbonIndices = [];
  const curvePoint = (t) =>
    new THREE.Vector3(
      2.75 * Math.cos(t),
      1.35 * Math.sin(t) + 0.35 * Math.sin(2 * t),
      1.25 * Math.sin(t)
    );

  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2;
    const p = curvePoint(t);
    const tangent = curvePoint(t + 0.002).sub(curvePoint(t - 0.002)).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const radial = p.clone().normalize();
    const side = new THREE.Vector3().crossVectors(tangent, radial).normalize();
    const twist = 0.45 * Math.sin(t * 2);
    const widthDir = side
      .clone()
      .multiplyScalar(Math.cos(twist))
      .addScaledVector(up, Math.sin(twist))
      .normalize();

    for (let j = 0; j <= cols; j++) {
      const k = j / cols - 0.5;
      const v = p.clone().addScaledVector(widthDir, k * 1.15);
      ribbonPositions.push(v.x, v.y, v.z);
      ribbonUvs.push(i / segs, j / cols);
      if (i < segs && j < cols) {
        const idx = i * (cols + 1) + j;
        ribbonIndices.push(idx, idx + 1, idx + cols + 1, idx + 1, idx + cols + 2, idx + cols + 1);
      }
    }
  }

  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbonPositions, 3));
  ribbonGeo.setAttribute('uv', new THREE.Float32BufferAttribute(ribbonUvs, 2));
  ribbonGeo.setIndex(ribbonIndices);
  ribbonGeo.computeVertexNormals();

  const ribbonMat = new THREE.MeshStandardMaterial({
    map: filmTex,
    side: THREE.DoubleSide,
    alphaTest: 0.45,
    roughness: 0.44,
    metalness: 0.14,
  });
  const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbonMesh.castShadow = true;
  ribbonMesh.userData.discipline = 'motion';
  motionGroup.add(ribbonMesh);

  for (const edge of [0, cols]) {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const j = (i * (cols + 1) + edge) * 3;
      pts.push(new THREE.Vector3(ribbonPositions[j], ribbonPositions[j + 1], ribbonPositions[j + 2]));
    }
    const rail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, 0.015, 5, true),
      matTitanium
    );
    motionGroup.add(rail);
  }

  motionGroup.rotation.set(0.24, -0.25, -0.18);

  // =========================================================================
  // 3. GRAPHIC / EDITORIAL PRINT MONOLITH PLATES
  // =========================================================================
  const graphicGroup = new THREE.Group();
  graphicGroup.userData.discipline = 'graphic';
  rig.add(graphicGroup);

  const createPrintPlate = (imgUrl, width, height, pos, rot) => {
    const plate = new THREE.Group();
    plate.position.set(...pos);
    plate.rotation.set(...rot);
    plate.userData.discipline = 'graphic';

    const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, height + 0.1, 0.06), matIvory);
    backing.castShadow = true;
    backing.userData.discipline = 'graphic';
    plate.add(backing);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.14, height + 0.14, 0.03),
      matInk
    );
    frame.position.z = -0.022;
    plate.add(frame);

    const artMat = new THREE.MeshStandardMaterial({
      color: 0xf2efe8,
      roughness: 0.55,
      metalness: 0.05,
    });
    if (imgUrl) {
      loadSRGBTexture(imgUrl, (t) => {
        artMat.map = t;
        artMat.color.set(0xffffff);
        artMat.needsUpdate = true;
      });
    }
    const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), artMat);
    artPlane.position.z = 0.032;
    artPlane.userData.discipline = 'graphic';
    plate.add(artPlane);

    graphicGroup.add(plate);
    return plate;
  };

  const plateLeft = createPrintPlate(
    graphicImageUrls[0],
    1.15,
    1.55,
    [-2.15, -0.78, 0.65],
    [0.08, 0.42, 0.14]
  );
  const plateRight = createPrintPlate(
    graphicImageUrls[1] || graphicImageUrls[0],
    1.28,
    1.05,
    [2.05, 0.92, -0.35],
    [-0.1, -0.38, -0.12]
  );

  // Subtle architectural spine rod connecting the composition
  const spineRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 4.9, 16), matTitanium);
  spineRod.rotation.z = -0.78;
  spineRod.position.z = -0.35;
  rig.add(spineRod);

  // Initial reveal animation
  const reduced = prefersReducedMotion();
  let scrollProgress = 0;
  let scrollTriggerInstance = null;

  if (!reduced) {
    rig.scale.setScalar(0.86);
    gsap.to(rig.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 1.25,
      ease: 'expo.out',
    });

    if (scrollSection) {
      scrollTriggerInstance = ScrollTrigger.create({
        trigger: scrollSection,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollProgress = self.progress;
        },
      });
    }
  }

  // Responsive framing
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const compact = camera.aspect < 0.95;
    camera.fov = compact ? 42 : 36;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Pointer & Proximity Raycasting
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(0, 0);
  let targetMX = 0;
  let targetMY = 0;
  let smoothMX = 0;
  let smoothMY = 0;
  let activeDiscipline = null;
  const interactiveMeshes = [
    bezelMesh,
    trimMesh,
    webScreen,
    glassPane,
    ribbonMesh,
    plateLeft,
    plateRight,
  ];

  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    targetMX = nx;
    targetMY = ny;
    pointerNDC.set(nx, ny);

    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, true);
    const hitDisc = hits[0]?.object?.userData?.discipline || null;
    if (hitDisc !== activeDiscipline) {
      activeDiscipline = hitDisc;
      onDisciplineHover?.(hitDisc);
    }
  };

  const onPointerLeave = () => {
    targetMX = 0;
    targetMY = 0;
    if (activeDiscipline !== null) {
      activeDiscipline = null;
      onDisciplineHover?.(null);
    }
  };

  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);

  let isVisible = true;
  const io = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
    },
    { threshold: 0.05 }
  );
  io.observe(container);

  // Trigger ready promptly even before remote images if already cached
  const readyTimer = window.setTimeout(() => {
    if (!disposed) onReady?.();
  }, 150);

  // Single coordinated render loop
  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;

  const renderLoop = (now) => {
    rafId = requestAnimationFrame(renderLoop);
    if (!isVisible || document.hidden) {
      lastTime = now;
      return;
    }

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    if (!reduced) elapsed += dt;

    // Damped pointer smoothing (settles cleanly)
    smoothMX += (targetMX - smoothMX) * 0.065;
    smoothMY += (targetMY - smoothMY) * 0.065;

    const p = scrollProgress;
    const baseZ = camera.aspect < 0.95 ? 12.8 : camera.aspect < 1.25 ? 11.8 : 10.6;

    // Scroll-driven camera approach & subtle framing shift
    const targetCamZ = baseZ - p * 3.1;
    const targetCamY = 0.12 - p * 0.25;
    camera.position.z += (targetCamZ - camera.position.z) * 0.08;
    camera.position.y += (targetCamY - camera.position.y) * 0.08;
    camera.lookAt(0, 0, 0);

    // Move pointer highlight naturally across sculpture materials
    pointerLight.position.x = smoothMX * 4.5;
    pointerLight.position.y = smoothMY * 3.2;

    // Sculpture base orientation + scroll choreography
    const rotY = smoothMX * 0.34 + p * 0.45;
    const rotX = -smoothMY * 0.22 + p * 0.08;
    rig.rotation.y += (rotY - rig.rotation.y) * 0.065;
    rig.rotation.x += (rotX - rig.rotation.x) * 0.065;

    // Separation & focus choreography on scroll + hover proximity
    const webFocusBoost = activeDiscipline === 'web' ? 0.28 : 0;
    const motionFocusBoost = activeDiscipline === 'motion' ? 0.22 : 0;
    const graphicFocusBoost = activeDiscipline === 'graphic' ? 0.24 : 0;

    // Web monolith glides forward as entrance into Web Lab
    webGroup.position.z += (p * 1.15 + webFocusBoost - webGroup.position.z) * 0.08;
    webScreenMat.emissiveIntensity +=
      ((activeDiscipline === 'web' ? 0.48 : 0.28 + p * 0.14) - webScreenMat.emissiveIntensity) *
      0.08;

    // Gimbal ring subtle controlled rotation
    gimbalRing.rotation.z = elapsed * 0.14 + p * 0.8;

    // Film arc rotates smoothly along its track
    motionGroup.position.z += (-p * 0.65 + motionFocusBoost - motionGroup.position.z) * 0.08;
    motionGroup.rotation.y = -0.25 + elapsed * 0.09 + p * 0.55;
    filmTex.offset.x = (elapsed * 0.014) % 1;

    // Graphic print monoliths fan outward as scroll progresses
    const spread = p * 1.1;
    plateLeft.position.x += (-2.15 - spread + -graphicFocusBoost * 0.4 - plateLeft.position.x) * 0.08;
    plateLeft.position.z += (0.65 + graphicFocusBoost - plateLeft.position.z) * 0.08;
    plateRight.position.x += (2.05 + spread + graphicFocusBoost * 0.4 - plateRight.position.x) * 0.08;
    plateRight.position.z += (-0.35 + graphicFocusBoost - plateRight.position.z) * 0.08;

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(renderLoop);

  return () => {
    disposed = true;
    window.clearTimeout(readyTimer);
    cancelAnimationFrame(rafId);
    scrollTriggerInstance?.kill();
    ro.disconnect();
    io.disconnect();
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerleave', onPointerLeave);
    disposeSceneResources(scene, renderer, loadedTextures, envRT);
  };
}
