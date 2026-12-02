import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../data/portfolioData.js';
import { ScrollTrigger, prefersReducedMotion } from '../motion/motionSystem.js';
import { mountScreeningRollerScene } from '../scenes/ScreeningRollerScene.js';
import ViewfinderModal from './ViewfinderModal.jsx';

export default function ScreeningRoomSection({ motionProjects }) {
  const [filter, setFilter] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewfinderOpen, setViewfinderOpen] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  const runwayRef = useRef(null);
  const stageRef = useRef(null);
  const rollerApiRef = useRef(null);
  const manualOverrideUntilRef = useRef(0);

  const filteredClips = useMemo(() => {
    return motionProjects
      .filter((p) => filter === 'all' || p.group === filter)
      .flatMap((project) =>
        project.media
          .map((media, mediaIndex) => ({
            id: `${project.id}-${mediaIndex}`,
            project,
            media,
            mediaIndex,
            stillUrl: assetUrl(media.preview || media.poster || media.src),
            videoUrl: assetUrl(media.src),
          }))
          .filter((entry) => entry.media.type === 'video')
      );
  }, [motionProjects, filter]);

  const collections = useMemo(() => {
    const map = new Map();
    filteredClips.forEach((clip, idx) => {
      if (!map.has(clip.project.id)) {
        map.set(clip.project.id, {
          id: clip.project.id,
          title: clip.project.title,
          startIndex: idx,
        });
      }
    });
    return Array.from(map.values());
  }, [filteredClips]);

  // Reset index cleanly when filter changes
  useEffect(() => {
    setActiveIndex(0);
  }, [filter]);

  // Mount Three.js curved 3D film roller whenever filtered pool changes
  useEffect(() => {
    const host = stageRef.current;
    if (!host || !filteredClips.length) return undefined;

    const api = mountScreeningRollerScene({
      container: host,
      clips: filteredClips,
      initialIndex: 0,
      onSelectIndex: (idx) => {
        manualOverrideUntilRef.current = Date.now() + 1800;
        setActiveIndex(idx);
      },
      onOpenViewfinder: (idx) => {
        manualOverrideUntilRef.current = Date.now() + 1800;
        setActiveIndex(idx);
        setViewfinderOpen(true);
      },
      onReady: () => setWebglReady(true),
    });

    rollerApiRef.current = api;
    return () => {
      rollerApiRef.current = null;
      api.cleanup();
    };
  }, [filteredClips]);

  // Sync roller rotation when activeIndex updates
  useEffect(() => {
    rollerApiRef.current?.setIndex(activeIndex);
  }, [activeIndex]);

  // Natural non-trapping scroll choreography along the screening runway on desktop
  useLayoutEffect(() => {
    const runway = runwayRef.current;
    if (!runway || filteredClips.length <= 1 || prefersReducedMotion()) return undefined;
    if (window.innerWidth < 1024) return undefined;

    const st = ScrollTrigger.create({
      trigger: runway,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (Date.now() < manualOverrideUntilRef.current) return;
        const idx = Math.min(
          filteredClips.length - 1,
          Math.max(0, Math.round(self.progress * (filteredClips.length - 1)))
        );
        setActiveIndex((prev) => (prev === idx ? prev : idx));
      },
    });

    return () => st.kill();
  }, [filteredClips]);

  const activeClip = filteredClips[activeIndex] || filteredClips[0];

  const selectClip = (idx) => {
    manualOverrideUntilRef.current = Date.now() + 2500;
    const clamped = Math.max(0, Math.min(filteredClips.length - 1, idx));
    setActiveIndex(clamped);
  };

  return (
    <section
      id="screening-room"
      className="screening-section"
      aria-labelledby="screening-room-title"
    >
      <div className="section-shell screening-header-shell">
        <div className="section-index-bar" data-reveal="rule">
          <span>02 / THE SCREENING ROOM</span>
          <span>REELS · MOTION · PACING</span>
        </div>

        <div className="section-intro-grid">
          <h2 id="screening-room-title" className="section-display" data-reveal="heading">
            Every frame
            <br />
            <em>has a pulse.</em>
          </h2>
          <div className="section-intro-copy" data-reveal="meta">
            <p>
              Brand reels, architectural walkthroughs, and motion explainers mounted on a curved
              film roller. Scroll or drag to advance the strip; click any active frame to enter
              the camera viewfinder.
            </p>
            <div className="filter-pills" role="group" aria-label="Filter films">
              {[
                ['all', 'All films'],
                ['client', 'Client work'],
                ['motion', 'Independent'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {activeClip && (
        <div className="screening-runway" ref={runwayRef}>
          <div className="screening-sticky-frame">
            <div className="screening-hud-top">
              <span className="rec-status">
                <i aria-hidden="true" />
                SCREENING GATE // {String(activeIndex + 1).padStart(2, '0')} OF{' '}
                {String(filteredClips.length).padStart(2, '0')}
              </span>
              <span className="hud-hint">DRAG OR SCROLL FILM ROLLER · CLICK FRAME TO PLAY</span>
              <span>9:16 VERTICAL MASTER</span>
            </div>

            <div className="screening-canvas-wrap">
              <div
                ref={stageRef}
                className={`screening-canvas-host ${webglReady ? 'is-ready' : ''}`}
              >
                {/* Graceful touch / fallback contact sheet if WebGL unavailable */}
                <div className="screening-fallback-strip">
                  {filteredClips.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`fallback-reel-card ${idx === activeIndex ? 'is-active' : ''}`}
                      onClick={() => {
                        selectClip(idx);
                        setViewfinderOpen(true);
                      }}
                    >
                      <img src={c.stillUrl} alt={`${c.project.title} edit ${c.mediaIndex + 1}`} />
                      <span>{String(idx + 1).padStart(2, '0')}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Framing gate brackets around centered film slot */}
              <div className="screening-gate-overlay" aria-hidden="true">
                <span className="gate-tl" />
                <span className="gate-tr" />
                <span className="gate-bl" />
                <span className="gate-br" />
              </div>
            </div>

            <div className="screening-deck">
              <div className="screening-clip-info">
                <span className="mono-meta">
                  {activeClip.project.tag} · EDIT{' '}
                  {String(activeClip.mediaIndex + 1).padStart(2, '0')}
                </span>
                <h3>{activeClip.project.title}</h3>
                <p>{activeClip.project.description}</p>
              </div>

              <div className="screening-transport-controls">
                <div className="roller-progress-track">
                  <span>{String(activeIndex + 1).padStart(2, '0')}</span>
                  <div className="roller-bar">
                    <div
                      className="roller-bar-fill"
                      style={{
                        width: `${((activeIndex + 1) / filteredClips.length) * 100}%`,
                      }}
                    />
                  </div>
                  <span>{String(filteredClips.length).padStart(2, '0')}</span>
                </div>

                <div className="roller-buttons">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    aria-label="Previous clip"
                    onClick={() => selectClip(activeIndex - 1)}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="btn-lime-watch"
                    onClick={() => setViewfinderOpen(true)}
                  >
                    ▶ Open in viewfinder
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= filteredClips.length - 1}
                    aria-label="Next clip"
                    onClick={() => selectClip(activeIndex + 1)}
                  >
                    →
                  </button>
                </div>
              </div>
            </div>

            <div className="screening-collection-bar" aria-label="Jump to film series">
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  className={activeClip.project.id === col.id ? 'is-current' : ''}
                  onClick={() => selectClip(col.startIndex)}
                >
                  {col.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ViewfinderModal
        clips={filteredClips}
        activeIndex={activeIndex}
        isOpen={viewfinderOpen}
        onClose={() => setViewfinderOpen(false)}
        onChangeIndex={(nextIdx) => selectClip(nextIdx)}
      />
    </section>
  );
}
