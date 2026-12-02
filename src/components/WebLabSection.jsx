import React, { useEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../data/portfolioData.js';
import { mountWebLabScene } from '../scenes/WebLabScene.js';
import WebInspectModal from './WebInspectModal.jsx';

export default function WebLabSection({ projects }) {
  const [selectedId, setSelectedId] = useState(projects[0]?.id || null);
  const [mode, setMode] = useState('desktop');
  const [inspectOpen, setInspectOpen] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  const stageRef = useRef(null);
  const sceneApiRef = useRef(null);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedId) || projects[0],
    [projects, selectedId]
  );

  const activeTextures = useMemo(() => {
    if (!activeProject) return null;
    return {
      id: activeProject.id,
      desktopImg: assetUrl(activeProject.media[0]?.poster || activeProject.media[0]?.src),
      mobileImg: assetUrl(
        activeProject.mobilePreview ||
          activeProject.media[0]?.poster ||
          activeProject.media[0]?.src
      ),
    };
  }, [activeProject]);

  // Mount Three.js Web Lab once
  useEffect(() => {
    const host = stageRef.current;
    if (!host || !activeTextures) return undefined;

    const api = mountWebLabScene({
      container: host,
      initialProject: activeTextures,
      initialMode: mode,
      onInspect: () => setInspectOpen(true),
      onReady: () => setWebglReady(true),
    });

    sceneApiRef.current = api;
    return () => {
      sceneApiRef.current = null;
      api.cleanup();
    };
    // Intentionally mount once for continuous 3D device transitions; updates use imperative API
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneApiRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    if (activeTextures) {
      sceneApiRef.current?.setProject(activeTextures);
    }
  }, [activeTextures]);

  if (!activeProject) return null;

  const shortTitle = activeProject.title.split(' / ')[0];
  const fallbackSrc = assetUrl(
    mode === 'mobile'
      ? activeProject.mobilePreview || activeProject.media[0]?.src
      : activeProject.media[0]?.src
  );

  return (
    <section id="web-lab" className="web-lab-section" aria-labelledby="web-lab-title">
      <div className="section-shell">
        <div className="section-index-bar" data-reveal="rule">
          <span>01 / THE WEB LAB</span>
          <span>ENGINEERED DIGITAL PRODUCTS</span>
        </div>

        <div className="section-intro-grid">
          <h2 id="web-lab-title" className="section-display" data-reveal="heading">
            Beyond
            <br />
            <em>the pixels.</em>
          </h2>
          <div className="section-intro-copy" data-reveal="meta">
            <p>
              Responsive frontends built with deliberate architecture. Inspect each concept on
              an articulated 3D MacBook or iPhone, then launch the live interactive build.
            </p>
            <div className="project-selector-rail" role="tablist" aria-label="Web projects">
              {projects.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === activeProject.id}
                  className={`selector-pill ${item.id === activeProject.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="pill-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{item.title.split(' / ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="weblab-stage-grid">
          {/* Minimal Editorial Metadata Column */}
          <aside className="weblab-meta" data-reveal="meta">
            <div className="weblab-title-block">
              <span className="mono-meta">{activeProject.projectType}</span>
              <h3>
                {shortTitle}
                <span>.</span>
              </h3>
              <p>{activeProject.description}</p>
            </div>

            <dl className="editorial-spec-list">
              <div>
                <dt>CONTRIBUTION</dt>
                <dd>{activeProject.contribution}</dd>
              </div>
              <div>
                <dt>STACK & CRAFT</dt>
                <dd>{activeProject.technologies.join(' · ')}</dd>
              </div>
              <div>
                <dt>VIEWPORT MODE</dt>
                <dd className="device-switch-row">
                  <button
                    type="button"
                    aria-pressed={mode === 'desktop'}
                    onClick={() => setMode('desktop')}
                  >
                    MacBook Pro
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'mobile'}
                    onClick={() => setMode('mobile')}
                  >
                    iPhone
                  </button>
                </dd>
              </div>
            </dl>

            <div className="weblab-actions">
              <button
                type="button"
                className="btn-lime"
                onClick={() => setInspectOpen(true)}
              >
                <span>Inspect live website</span>
                <span aria-hidden="true">↗</span>
              </button>
              {activeProject.demoUrl && (
                <a
                  className="text-action-link"
                  href={activeProject.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open full build in new tab ↗
                </a>
              )}
            </div>
          </aside>

          {/* 3D Device Showcase Stage */}
          <div className="weblab-canvas-panel">
            <div className="stage-hud-bar">
              <span>{mode === 'desktop' ? '3D MACBOOK PRO // HINGE RIG' : '3D IPHONE // MOBILE RIG'}</span>
              <span>MOVE POINTER TO ORBIT · CLICK SCREEN TO INSPECT</span>
            </div>

            <div
              ref={stageRef}
              className={`weblab-canvas-host ${webglReady ? 'is-ready' : ''}`}
            >
              <div className="weblab-fallback">
                <img
                  src={fallbackSrc}
                  alt={`${shortTitle} ${mode} website preview`}
                  className={mode === 'mobile' ? 'is-phone' : 'is-laptop'}
                />
              </div>
            </div>

            <div className="stage-hud-foot">
              <span>ACTUAL RESPONSIVE CAPTURE</span>
              <button
                type="button"
                className="hud-inspect-trigger"
                onClick={() => setInspectOpen(true)}
              >
                Enter interactive mode ↗
              </button>
            </div>
          </div>
        </div>
      </div>

      <WebInspectModal
        project={inspectOpen ? activeProject : null}
        initialMode={mode}
        onClose={() => setInspectOpen(false)}
      />
    </section>
  );
}
