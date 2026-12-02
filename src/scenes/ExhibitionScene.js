import * as THREE from 'three';
import { gsap, prefersReducedMotion } from '../motion/motionSystem.js';
import {
  STUDIO_PALETTE,
  createStudioRenderer,
  disposeSceneResources,
} from '../three/studioMaterials.js';

/**
 * Mounts "The Exhibition" — spatial 3D contemporary graphic design gallery.
 * Preserves natural artwork aspect ratios and colors, varies physical framing
 * by discipline (identity twin-cards, campaign posters, editorial spreads),
 * and supports pointer perspective, raycast selection, and page/view switching.
 */
export function mountExhibitionScene({
  container,
  projects,
  initialProjectId,
  onSelectProject,
  onInspect,
  onReady,
}) {
  if (!container || !projects.length) {
    return { cleanup: () => {}, setSelectedProject: () => {}, setViewIndex: () => {} };
  }

  const renderer = createStudioRenderer(container, {
    alpha: true,
    antialias: true,
    exposure: 1.05,
    shadows: true,
  });

  if (!renderer) {
    return { cleanup: () => {}, setSelectedProject: () => {}, setViewIndex: () => {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 70);
  camera.position.set(0, 0.12, 6.4);

  // Clean, color-accurate gallery lighting (neutral white so original artwork colors stay true)
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8d3c8, 1.55);
  scene.add(hemi);

  const overheadSpot = new THREE.DirectionalLight(0xfffdf8, 1.25);
  overheadSpot.position.set(-2.5, 5.5, 5.2);
  overheadSpot.castShadow = true;
  overheadSpot.shadow.mapSize.set(1024, 1024);
  overheadSpot.shadow.bias = -0.0005;
  scene.add(overheadSpot);

  // Subtle architectural gallery floor shadow plane
  const floorShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 12),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.y = -1.65;
  floorShadow.receiveShadow = true;
  scene.add(floorShadow);

  const galleryGroup = new THREE.Group();
  scene.add(galleryGroup);

  const matIvoryMount = new THREE.MeshStandardMaterial({
    color: STUDIO_PALETTE.ivory,
    roughness: 0.72,
    metalness: 0.04,
  });
  const matGraphiteEdge = new THREE.MeshStandardMaterial({
    color: STUDIO_PALETTE.graphite,
    roughness: 0.55,
    metalness: 0.15,
  });

  const texLoader = new THREE.TextureLoader();
  const textureCache = new Map();
  let disposed = false;
  const reduced = prefersReducedMotion();

  const loadTexture = (url, cb) => {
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

  const fitSize = (imgW, imgH, maxW = 2.45, maxH = 2.55) => {
    const ratio = imgW / Math.max(1, imgH);
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { w, h };
  };

  const entries = projects.map((project, idx) => {
    const root = new THREE.Group();
    root.userData.projectId = project.id;
    galleryGroup.add(root);

    // Primary artwork mount
    const primaryGroup = new THREE.Group();
    root.add(primaryGroup);

    const mountMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.055), matIvoryMount);
    mountMesh.castShadow = true;
    primaryGroup.add(mountMesh);

    const backingMesh = new THREE.Mesh(new THREE.BoxGeometry(1.03, 1.03, 0.025), matGraphiteEdge);
    backingMesh.position.z = -0.02;
    primaryGroup.add(backingMesh);

    // Unlit MeshBasicMaterial preserves exact artwork colors & typography without washout
    const artMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), artMat);
    artPlane.position.z = 0.031;
    artPlane.userData.projectId = project.id;
    artPlane.userData.isPrimary = true;
    primaryGroup.add(artPlane);

    const applyPrimaryImage = (url) => {
      loadTexture(url, (t) => {
        const { w, h } = fitSize(
          t.image?.width || 1200,
          t.image?.height || 1500,
          project.category === 'editorial' ? 2.15 : 2.45,
          2.55
        );
        artPlane.scale.set(w, h, 1);
        const pad = project.category === 'campaign' ? 0.08 : 0.14;
        mountMesh.scale.set(w + pad, h + pad, 1);
        backingMesh.scale.set(w + pad + 0.03, h + pad + 0.03, 1);
        artMat.map = t;
        artMat.needsUpdate = true;
      });
    };

    applyPrimaryImage(project.media[0]?.posterUrl || project.media[0]?.srcUrl);

    // Secondary angled card for multi-view identity/editorial pieces
    let secondaryGroup = null;
    let secondaryPlane = null;
    let secondaryMat = null;
    let secondaryMount = null;

    if (project.media.length > 1) {
      secondaryGroup = new THREE.Group();
      secondaryGroup.position.set(0.95, -0.35, -0.26);
      secondaryGroup.rotation.set(0.02, -0.08, -0.11);
      root.add(secondaryGroup);

      secondaryMount = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.04), matIvoryMount);
      secondaryMount.castShadow = true;
      secondaryGroup.add(secondaryMount);

      secondaryMat = new THREE.MeshBasicMaterial({ color: 0xf4f2ec });
      secondaryPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), secondaryMat);
      secondaryPlane.position.z = 0.024;
      secondaryPlane.userData.projectId = project.id;
      secondaryGroup.add(secondaryPlane);

      const secondUrl = project.media[1]?.posterUrl || project.media[1]?.srcUrl;
      loadTexture(secondUrl, (t) => {
        const { w, h } = fitSize(t.image?.width || 1000, t.image?.height || 1000, 1.35, 1.45);
        secondaryPlane.scale.set(w, h, 1);
        secondaryMount.scale.set(w + 0.09, h + 0.09, 1);
        secondaryMat.map = t;
        secondaryMat.needsUpdate = true;
      });
    }

    return {
      project,
      idx,
      root,
      primaryGroup,
      artPlane,
      secondaryGroup,
      secondaryPlane,
      secondaryMat,
      secondaryMount,
      applyPrimaryImage,
      currentView: 0,
    };
  });

  let selectedId = initialProjectId || projects[0].id;
  let currentViewIndex = 0;

  const layoutGallery = (immediate = false) => {
    const activeIdx = Math.max(
      0,
      entries.findIndex((e) => e.project.id === selectedId)
    );

    entries.forEach((entry, i) => {
      const d = i - activeIdx;
      const isCurrent = d === 0;
      const targetX = d * 2.95;
      const targetZ = isCurrent ? 0.55 : -Math.abs(d) * 1.15 - 0.35;
      const targetY = isCurrent ? 0.04 : -Math.abs(d) * 0.12;
      const targetRotY = isCurrent ? 0 : -Math.sign(d) * 0.34;
      const targetScale = isCurrent ? 1 : 0.84;

      if (entry.secondaryGroup) {
        entry.secondaryGroup.visible = isCurrent || Math.abs(d) <= 1;
      }

      if (reduced || immediate) {
        entry.root.position.set(targetX, targetY, targetZ);
        entry.root.rotation.set(0, targetRotY, 0);
        entry.root.scale.setScalar(targetScale);
      } else {
        gsap.to(entry.root.position, {
          x: targetX,
          y: targetY,
          z: targetZ,
          duration: 0.82,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(entry.root.rotation, {
          y: targetRotY,
          duration: 0.82,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(entry.root.scale, {
          x: targetScale,
          y: targetScale,
          z: targetScale,
          duration: 0.82,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    });
  };

  layoutGallery(true);

  const setSelectedProject = (nextId) => {
    if (!nextId) return;
    selectedId = nextId;
    currentViewIndex = 0;
    const entry = entries.find((e) => e.project.id === nextId);
    if (entry) {
      entry.applyPrimaryImage(entry.project.media[0]?.posterUrl || entry.project.media[0]?.srcUrl);
    }
    layoutGallery(false);
  };

  const setViewIndex = (viewIdx) => {
    const entry = entries.find((e) => e.project.id === selectedId);
    if (!entry) return;
    const safeIdx = ((viewIdx % entry.project.media.length) + entry.project.media.length) % entry.project.media.length;
    currentViewIndex = safeIdx;
    const m = entry.project.media[safeIdx];
    if (m) {
      entry.applyPrimaryImage(m.posterUrl || m.srcUrl);
      if (!reduced) {
        gsap.fromTo(
          entry.primaryGroup.rotation,
          { y: -0.18 },
          { y: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
        );
      }
    }
    if (entry.secondaryGroup && entry.project.media.length > 1) {
      const alt = entry.project.media[(safeIdx + 1) % entry.project.media.length];
      loadTexture(alt.posterUrl || alt.srcUrl, (t) => {
        const { w, h } = fitSize(t.image?.width || 1000, t.image?.height || 1000, 1.35, 1.45);
        entry.secondaryPlane.scale.set(w, h, 1);
        entry.secondaryMount.scale.set(w + 0.09, h + 0.09, 1);
        entry.secondaryMat.map = t;
        entry.secondaryMat.needsUpdate = true;
      });
    }
  };

  // Responsive camera framing
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const compact = camera.aspect < 1.0;
    camera.position.z = compact ? 7.6 : camera.aspect < 1.35 ? 6.8 : 6.1;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Pointer perspective + Raycaster selection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clickMeshes = entries.flatMap((e) =>
    e.secondaryPlane ? [e.artPlane, e.secondaryPlane] : [e.artPlane]
  );

  let targetMX = 0;
  let targetMY = 0;

  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const r = container.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    targetMX = nx;
    targetMY = ny;

    pointer.set(nx, ny);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickMeshes);
    container.style.cursor = hits.length ? 'pointer' : 'default';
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
    const hits = raycaster.intersectObjects(clickMeshes);
    if (!hits.length) return;
    const hitId = hits[0].object.userData.projectId;
    if (hitId === selectedId) {
      const proj = projects.find((p) => p.id === selectedId);
      if (proj) onInspect?.(proj, currentViewIndex);
    } else {
      onSelectProject?.(hitId);
    }
  };

  container.addEventListener('pointermove', onPointerMove);
  container.addEventListener('pointerleave', onPointerLeave);
  container.addEventListener('click', onClick);

  let visible = true;
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
    },
    { threshold: 0.1 }
  );
  io.observe(container);

  let rafId = 0;
  const renderLoop = () => {
    rafId = requestAnimationFrame(renderLoop);
    if (!visible || document.hidden) return;

    if (!reduced) {
      galleryGroup.rotation.y += (targetMX * 0.11 - galleryGroup.rotation.y) * 0.06;
      galleryGroup.rotation.x += (-targetMY * 0.06 - galleryGroup.rotation.x) * 0.06;
      overheadSpot.position.x += (-2.5 + targetMX * 1.4 - overheadSpot.position.x) * 0.05;
    }

    renderer.render(scene, camera);
  };
  rafId = requestAnimationFrame(renderLoop);

  const cleanup = () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    io.disconnect();
    ro.disconnect();
    container.removeEventListener('pointermove', onPointerMove);
    container.removeEventListener('pointerleave', onPointerLeave);
    container.removeEventListener('click', onClick);
    entries.forEach((e) => {
      gsap.killTweensOf(e.root.position);
      gsap.killTweensOf(e.root.rotation);
      gsap.killTweensOf(e.root.scale);
      gsap.killTweensOf(e.primaryGroup.rotation);
    });
    disposeSceneResources(scene, renderer, [...textureCache.values()]);
  };

  return { cleanup, setSelectedProject, setViewIndex };
}
