import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../data/portfolioData.js';

export default function WebInspectModal({ project, initialMode = 'desktop', onClose }) {
  const dialogRef = useRef(null);
  const [viewportMode, setViewportMode] = useState(initialMode);
  const [iframeFailed, setIframeFailed] = useState(false);

  useEffect(() => {
    setViewportMode(initialMode);
    setIframeFailed(false);
  }, [project, initialMode]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!project || !dlg) return undefined;
    if (!dlg.open) dlg.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (dlg.open) dlg.close();
    };
  }, [project]);

  if (!project) return null;

  const canEmbedLive = Boolean(project.demoUrl && project.isLocalDemo && !iframeFailed);
  const fallbackImg = assetUrl(
    viewportMode === 'mobile'
      ? project.mobilePreview || project.media[0]?.poster || project.media[0]?.src
      : project.media[0]?.poster || project.media[0]?.src
  );

  return (
    <dialog
      ref={dialogRef}
      className="studio-modal web-inspect-modal"
      aria-label={`Inspect ${project.title}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <header className="inspect-header">
        <div>
          <span className="mono-meta">{project.projectType}</span>
          <h2>{project.title.split(' / ')[0]}</h2>
        </div>

        <div className="inspect-controls">
          <div className="segmented-toggle" role="group" aria-label="Preview viewport">
            <button
              type="button"
              aria-pressed={viewportMode === 'desktop'}
              onClick={() => setViewportMode('desktop')}
            >
              Desktop
            </button>
            <button
              type="button"
              aria-pressed={viewportMode === 'mobile'}
              onClick={() => setViewportMode('mobile')}
            >
              Mobile
            </button>
          </div>
          {project.demoUrl && (
            <a
              className="btn-lime-sm"
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open full tab ↗
            </a>
          )}
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close inspection view"
            onClick={onClose}
          >
            ×
          </button>
        </div>
      </header>

      <div className={`inspect-stage ${viewportMode === 'mobile' ? 'is-mobile' : 'is-desktop'}`}>
        <div className="inspect-device-shell">
          <div className="inspect-chrome">
            <span className="chrome-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="chrome-url">
              {project.demoUrl || `rii.design/${project.id}`}
            </span>
            <span className="chrome-status">
              {canEmbedLive ? 'LIVE INTERACTIVE DEMO' : 'HIGH-RES CAPTURE'}
            </span>
          </div>

          {canEmbedLive ? (
            <iframe
              key={`${project.id}-${viewportMode}`}
              src={project.demoUrl}
              title={`${project.title} interactive preview`}
              className="inspect-iframe"
              onError={() => setIframeFailed(true)}
            />
          ) : (
            <div className="inspect-fallback-frame">
              <img src={fallbackImg} alt={`${project.title} ${viewportMode} preview`} />
              {project.demoUrl && (
                <div className="inspect-fallback-note">
                  <span>Embedded preview unavailable for this external host.</span>
                  <a href={project.demoUrl} target="_blank" rel="noreferrer">
                    Open live website ↗
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <footer className="inspect-footer">
        <p>{project.description}</p>
        <div className="inspect-tech">
          {project.technologies?.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>
      </footer>
    </dialog>
  );
}
