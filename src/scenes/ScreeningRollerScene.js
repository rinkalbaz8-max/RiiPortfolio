import * as THREE from 'three';
import { gsap, prefersReducedMotion } from '../motion/motionSystem.js';
import {
  STUDIO_PALETTE,
  createStudioRenderer,
  disposeSceneResources,
} from '../three/studioMaterials.js';

/**
 * Mounts "The Screening Room" — a curved 3D cylindrical Three.js film roller
 * of 9:16 vertical video frames with a single active VideoTexture decoder,
 * analog frame rails, raycast selection, and drag scrubbing.
 */
export function mountScreeningRollerScene({
  container,
  clips,
  initialIndex = 0,
  onSelectIndex,
  onOpenViewfinder,
  onReady,
}) {
  if (!container || !clips.length) {
    return { cleanup: () => {}, setIndex: () => {} };
  }

  const renderer = createStudioRenderer(container, {
    alpha: true,
    antialias: true,
    exposure: 1.1,
  });

  if (!renderer) {
    return { cleanup: () => {}, setIndex: () => {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0.08, 6.2);

  // Subtle dark screening room lighting
  scene.add(new THREE.HemisphereLight(0xf2efe8, 0x111110, 1.1));
  const key = new THREE.DirectionalLight(0xf2efe8, 1.8);
  key.position.set(0, 4, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(STUDIO_PALETTE.lime, 0.85);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const rollerGroup = new THREE.Group();
  scene.add(rollerGroup);

  const radius = 6.6;
  const arcStep = 0.255; // radians between 9:16 frames along the curved film wall
  const frameW = 1.38;
  const frameH = frameW * (16 / 9); // strict 9:16 aspect ratio (1.38 x 2.453)

  const frameGeo = new THREE.PlaneGeometry(frameW, frameH);
  const backingGeo = new THREE.BoxGeometry(frameW + 0.08, frameH + 0.26, 0.05);
  const sprocketBarGeo = new THREE.PlaneGeometry(frameW + 0.04, 0.075);

  const matBacking = new THREE.MeshStandardMaterial({
    color: 0x1b1c18,
    roughness: 0.6,
    metalness: 0.35,
  });
  const matBackingActive = new THREE.MeshStandardMaterial({
    color: 0x282924,
    roughness: 0.45,
    metalness: 0.5,
  });
  const matLimeBar = new THREE.MeshBasicMaterial({ color: STUDIO_PALETTE.lime });
  const matSprocket = new THREE.MeshBasicMaterial({ color: 0x45463f });

  const texLoader = new THREE.TextureLoader();
  const loadedTextures = [];
  let disposed = false;

  // Single shared HTMLVideoElement for active clip decoding only
  const videoEl = document.createElement('video');
  videoEl.muted = true;
  videoEl.loop = true;
  videoEl.playsInline = true;
  videoEl.preload = 'metadata';
  videoEl.crossOrigin = 'anonymous';

  const videoTex = new THREE.VideoTexture(videoEl);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  videoTex.minFilter = THREE.LinearFilter;
  videoTex.magFilter = THREE.LinearFilter;
  loadedTextures.push(videoTex);

  let videoReadyForActive = false;
  let activeIdx = Math.max(0, Math.min(clips.length - 1, initialIndex));
  let isVisible = false;
  const reduced = prefersReducedMotion();

  const frameNodes = clips.map((clip, i) => {
    const angle = i * arcStep;
    const pivot = new THREE.Group();
    pivot.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius - radius);
    pivot.rotation.y = angle;

    const backing = new THREE.Mesh(backingGeo, i === activeIdx ? matBackingActive : matBacking);
    backing.position.z = -0.03;
    pivot.add(backing);

    // Top & bottom film sprocket bars
    const topBar = new THREE.Mesh(sprocketBarGeo, matSprocket);
    topBar.position.set(0, frameH / 2 + 0.065, 0.002);
    pivot.add(topBar);

    const botBar = new THREE.Mesh(sprocketBarGeo, matSprocket);
    botBar.position.set(0, -frameH / 2 - 0.065, 0.002);
    pivot.add(botBar);

    // Acid Lime active gate accent bar
    const gateAccent = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW + 0.04, 0.025),
      matLimeBar
    );
    gateAccent.position.set(0, frameH / 2 + 0.115, 0.005);
    gateAccent.visible = i === activeIdx;
    pivot.add(gateAccent);

    const stillMat = new THREE.MeshBasicMaterial({
      color: i === activeIdx ? 0xffffff : 0x77766f,
    });

    const stillUrl = clip.stillUrl;
    const stillTex = texLoader.load(stillUrl, (t) => {
      if (disposed) return;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      stillMat.map = t;
      stillMat.needsUpdate = true;
      if (i === 0) onReady?.();
    });
    loadedTextures.push(stillTex);

    const screen = new THREE.Mesh(frameGeo, stillMat);
    screen.position.z = 0.005;
    screen.userData.clipIndex = i;
    pivot.add(screen);

    rollerGroup.add(pivot);

    return {
      pivot,
      backing,
      screen,
      stillMat,
      stillTex,
      gateAccent,
      angle,
    };
  });

  // Curved brushed Titanium guide rails behind the film wall
  const railPts = [];
  const totalArc = Math.max(arcStep * (clips.length - 1) + 0.8, 1.8);
  for (let s = 0; s <= 48; s++) {
    const a = -0.4 + (s / 48) * totalArc;
    railPts.push(new THREE.Vector3(Math.sin(a) * (radius - 0.12), 0, Math.cos(a) * (radius - 0.12) - radius));
  }
  const railCurve = new THREE.CatmullRomCurve3(railPts);
  const railMat = new THREE.MeshStandardMaterial({
    color: STUDIO_PALETTE.titanium,
    metalness: 0.75,
    roughness: 0.3,
  });
  const topRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 48, 0.018, 6, false), railMat);
  topRail.position.y = frameH / 2 + 0.16;
  rollerGroup.add(topRail);

  const botRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 48, 0.018, 6, false), railMat);
  botRail.position.y = -frameH / 2 - 0.16;
  rollerGroup.add(botRail);

  // Manage single active video playback
  const syncActiveVideo = () => {
    const clip = clips[activeIdx];
    if (!clip) return;
    videoReadyForActive = false;

    // Reset all frames to crisp still texture first
    frameNodes.forEach((node, idx) => {
      node.backing.material = idx === activeIdx ? matBackingActive : matBacking;
      node.gateAccent.visible = idx === activeIdx;
      node.stillMat.map = node.stillTex;
      node.stillMat.color.set(idx === activeIdx ? 0xffffff : 0x706f68);
      node.stillMat.needsUpdate = true;
    });

    if (reduced || !isVisible) {
      videoEl.pause();
      return;
    }

    if (videoEl.getAttribute('data-src') !== clip.videoUrl) {
      videoEl.setAttribute('data-src', clip.videoUrl);
      videoEl.src = clip.videoUrl;
      videoEl.currentTime = 0;
    }

    const playAttempt = videoEl.play();
    if (playAttempt && typeof playAttempt.then === 'function') {
      playAttempt
        .then(() => {
          if (disposed || !isVisible) return;
          if (clips[activeIdx]?.videoUrl === clip.videoUrl) {
            videoReadyForActive = true;
            const activeNode = frameNodes[activeIdx];
            if (activeNode) {
              activeNode.stillMat.map = videoTex;
              activeNode.stillMat.needsUpdate = true;
            }
          }
        })
        .catch(() => {});
    }
  };

  // Set initial rotation immediately
  rollerGroup.rotation.y = -activeIdx * arcStep;

  const setIndex = (nextIdx, immediate = false) => {
    const clamped = Math.max(0, Math.min(clips.length - 1, nextIdx));
    activeIdx = clamped;
    const targetRot = -clamped * arcStep;

    if (reduced || immediate) {
      rollerGroup.rotation.y = targetRot;
    } else {
      gsap.to(rollerGroup.rotation, {
        y: targetRot,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }

    frameNodes.forEach((node, idx) => {
      const dist = Math.abs(idx - clamped);
      const targetZ = idx === clamped ? 0.28 : -Math.min(dist * 0.08, 0.3);
      const targetScale = idx === clamped ? 1.05 : 0.94;
      const pivotPos = node.pivot.position;
      const baseX = Math.sin(node.angle) * radius;
      const baseZ = Math.cos(node.angle) * radius - radius;
      const nx = Math.sin(node.angle) * targetZ;
      const nz = Math.cos(node.angle) * targetZ;

      if (reduced || immediate) {
        pivotPos.set(baseX + nx, 0, baseZ + nz);
        node.pivot.scale.setScalar(targetScale);
      } else {
        gsap.to(pivotPos, {
          x: baseX + nx,
          z: baseZ + nz,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(node.pivot.scale, {
          x: targetScale,
          y: targetScale,
          z: targetScale,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    });

    syncActiveVideo();
  };

  setIndex(activeIdx, true);

  // Responsive camera framing
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const compact = camera.aspect < 1.0;
    camera.position.z = compact ? 7.4 : camera.aspect < 1.45 ? 6.4 : 5.8;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Pointer drag + raycast click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const interactiveScreens = frameNodes.map((f) => f.screen);
  let dragStartX = 0;
  let dragActive = false;
  let dragMoved = false;
  let pointerTiltX = 0;
  let pointerTiltY = 0;

  const onPointerDown = (e) => {
    dragStartX = e.clientX;
    dragActive = true;
    dragMoved = false;
  };

  const onPointerMove = (e) => {
    const r = container.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    pointerTiltX = nx * 0.04;
    pointerTiltY = ny * 0.03;

    if (dragActive && Math.abs(e.clientX - dragStartX) > 28) {
      dragMoved = true;
      const step = e.clientX < dragStartX ? 1 : -1;
      dragStartX = e.clientX;
      const next = Math.max(0, Math.min(clips.length - 1, activeIdx + step));
      if (next !== activeIdx) {
        onSelectIndex?.(next);
      }
      return;
    }

    pointer.set(nx, ny);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveScreens);
    container.style.cursor = hits.length ? 'pointer' : 'grab';
  };

  const onPointerUp = (e) => {
    const wasMoved = dragMoved;
    dragActive = false;
    if (wasMoved) return;

    const r = container.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveScreens);
    if (hits.length) {
      const clickedIdx = hits[0].object.userData.clipIndex;
      if (clickedIdx === activeIdx) {
        onOpenViewfinder?.(clickedIdx);
      } else {
        onSelectIndex?.(clickedIdx);
      }
    }
  };

  const onPointerLeave = () => {
    dragActive = false;
    pointerTiltX = 0;
    pointerTiltY = 0;
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerup', onPointerUp);
  container.addEventListener('pointerleave', onPointerLeave);

  // Offscreen pause
  const io = new IntersectionObserver(
    ([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        syncActiveVideo();
      } else {
        videoEl.pause();
      }
    },
    { threshold: 0.15 }
  );
  io.observe(container);

  let rafId = 0;
  const renderLoop = () => {
    rafId = requestAnimationFrame(renderLoop);
    if (!isVisible || document.hidden) return;

    if (!reduced) {
      camera.position.x += (pointerTiltX * 2.5 - camera.position.x) * 0.06;
      camera.position.y += (0.08 + pointerTiltY * 1.6 - camera.position.y) * 0.06;
      camera.lookAt(0, 0, 0);
    }

    if (videoReadyForActive && videoEl.readyState >= 2) {
      videoTex.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(renderLoop);

  const cleanup = () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    io.disconnect();
    ro.disconnect();
    container.removeEventListener('pointerdown', onPointerDown);
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerup', onPointerUp);
    container.removeEventListener('pointerleave', onPointerLeave);
    videoEl.pause();
    videoEl.removeAttribute('src');
    videoEl.load();
    frameNodes.forEach((n) => {
      gsap.killTweensOf(n.pivot.position);
      gsap.killTweensOf(n.pivot.scale);
    });
    gsap.killTweensOf(rollerGroup.rotation);
    disposeSceneResources(scene, renderer, loadedTextures);
  };

  return { cleanup, setIndex };
}
