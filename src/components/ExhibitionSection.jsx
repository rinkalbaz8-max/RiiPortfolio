import React, { useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../data/portfolioData.js';
import { mountExhibitionScene } from '../scenes/ExhibitionScene.js';
import ArtworkLightbox from './ArtworkLightbox.jsx';

export default function ExhibitionSection({ designProjects }) {
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(designProjects[0]?.id || null);
  const [viewIndex, setViewIndex] = useState(0);
  const [lightboxTarget, setLightboxTarget] = useState(null);
  const [webglReady, setWebglReady] = useState(false);

  const stageRef = useRef(null);
  const sceneApiRef = useRef(null);

  const filteredList = useMemo(() => {
    return designProjects
      .filter((p) => filter === 'all' || p.category === filter)
      .map((p) => ({
        ...p,
        media: p.media.map((m) => ({
          ...m,
          srcUrl: assetUrl(m.src),
          posterUrl: assetUrl(m.poster || m.src),
        })),
      }));
  }, [designProjects, filter]);

  const activeProject = useMemo(
    () => filteredList.find((p) => p.id === selectedId) || filteredList[0],
    [filteredList, selectedId]
  );

  useEffect(() => {
    const host = stageRef.current;
    if (!host || !filteredList.length) return undefined;

    const initialId = filteredList.some((p) => p.id === selectedId)
      ? selectedId
      : filteredList[0].id;

    const api = mountExhibitionScene({
      container: host,
      projects: filteredList,
      initialProjectId: initialId,
      onSelectProject: (nextId) => {
        setSelectedId(nextId);
        setViewIndex(0);
      },
      onInspect: (proj, idx) => {
        setLightboxTarget({ project: proj, index: idx });
      },
      onReady: () => setWebglReady(true),
    });

    sceneApiRef.current = api;
    return () => {
      sceneApiRef.current = null;
      api.cleanup();
    };
  }, [filteredList]);

  useEffect(() => {
    if (activeProject) {
      sceneApiRef.current?.setSelectedProject(activeProject.id);
    }
  }, [activeProject?.id]);

  useEffect(() => {
    sceneApiRef.current?.setViewIndex(viewIndex);
  }, [viewIndex]);

  if (!activeProject) return null;

  const totalViews = activeProject.media.length;
  const currentMedia = activeProject.media[viewIndex % totalViews] || activeProject.media[0];

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setSelectedId(null);
    setViewIndex(0);
  };

  const handleSelectItem = (id) => {
    setSelectedId(id);
    setViewIndex(0);
  };

  return (
    <section
      id="exhibition"
      className="exhibition-section"
      aria-labelledby="exhibition-title"
    >
      <div className="section-shell">
        <div className="section-index-bar" data-reveal="rule">
          <span>03 / THE EXHIBITION</span>
          <span>IDENTITY · CAMPAIGNS · EDITORIAL</span>
        </div>

        <div className="section-intro-grid">
          <h2 id="exhibition-title" className="section-display" data-reveal="heading">
            Made to
            <br />
            <em>be seen.</em>
          </h2>
          <div className="section-intro-copy" data-reveal="meta">
            <p>
              Brand identities, promotional posters, and multi-page editorial spreads curated in a
              spatial gallery. Select any piece to bring it forward, or inspect it at full
              resolution.
            </p>
            <div className="filter-pills" role="group" aria-label="Filter design works">
              {[
                ['all', 'All works'],
                ['identity', 'Identity'],
                ['campaign', 'Campaigns'],
                ['editorial', 'Editorial'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => handleFilterChange(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="exhibition-layout">
          <div className="exhibition-stage-column">
            <div className="exhibition-stage-frame">
              <div className="exhibition-hud-top">
                <span>
                  CURATED PIECE // {String(filteredList.findIndex((x) => x.id === activeProject.id) + 1).padStart(2, '0')} OF{' '}
                  {String(filteredList.length).padStart(2, '0')}
                </span>
                <span>
                  {activeProject.category?.toUpperCase() || 'DESIGN'} ·{' '}
                  {totalViews > 1 ? `${totalViews} PLATES` : 'SINGLE PLATE'}
                </span>
              </div>

              <div
                ref={stageRef}
                className={`exhibition-canvas-host ${webglReady ? 'is-ready' : ''}`}
              >
                <div className="exhibition-fallback">
                  <img
                    src={currentMedia.posterUrl}
                    alt={`${activeProject.title} artwork`}
                  />
                </div>
              </div>

              <div className="exhibition-hud-bottom">
                <span>CLICK CENTER PIECE TO INSPECT FULL RESOLUTION</span>
                {totalViews > 1 && (
                  <div className="plate-stepper">
                    <button
                      type="button"
                      aria-label="Previous plate"
                      onClick={() => setViewIndex((v) => (v - 1 + totalViews) % totalViews)}
                    >
                      ←
                    </button>
                    <span>
                      PLATE {String((viewIndex % totalViews) + 1).padStart(2, '0')} /{' '}
                      {String(totalViews).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      aria-label="Next plate"
                      onClick={() => setViewIndex((v) => (v + 1) % totalViews)}
                    >
                      →
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="exhibition-caption-bar">
              <div>
                <span className="mono-meta">{activeProject.tag}</span>
                <h3>{activeProject.title}</h3>
                <p>{activeProject.description}</p>
              </div>
              <button
                type="button"
                className="btn-ink"
                onClick={() =>
                  setLightboxTarget({
                    project: activeProject,
                    index: viewIndex % totalViews,
                  })
                }
              >
                <span>Inspect full resolution</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>

          <aside className="exhibition-index-rail" aria-label="Exhibition catalogue index">
            <div className="index-rail-head">
              <span>CATALOGUE INDEX</span>
              <span>{String(filteredList.length).padStart(2, '0')} WORKS</span>
            </div>

            <div className="index-rail-list">
              {filteredList.map((item, idx) => {
                const isSelected = item.id === activeProject.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`index-rail-item ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectItem(item.id)}
                  >
                    <img
                      src={item.media[0].posterUrl}
                      alt=""
                      loading="lazy"
                    />
                    <span className="rail-item-text">
                      <small>
                        {String(idx + 1).padStart(2, '0')} / {(item.category || 'Design').toUpperCase()}
                      </small>
                      <strong>{item.title}</strong>
                    </span>
                    <span className="rail-item-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      <ArtworkLightbox
        project={lightboxTarget?.project || null}
        viewIndex={lightboxTarget?.index || 0}
        onClose={() => setLightboxTarget(null)}
        onChangeView={(nextIdx) =>
          setLightboxTarget((prev) => (prev ? { ...prev, index: nextIdx } : null))
        }
      />
    </section>
  );
}
