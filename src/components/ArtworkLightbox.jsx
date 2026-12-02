import React, { useEffect, useRef } from 'react';
import { assetUrl } from '../data/portfolioData.js';

export default function ArtworkLightbox({ project, viewIndex = 0, onClose, onChangeView }) {
  const dialogRef = useRef(null);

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

  const total = project.media.length;
  const safeIdx = ((viewIndex % total) + total) % total;
  const currentMedia = project.media[safeIdx];

  return (
    <dialog
      ref={dialogRef}
      className="studio-modal artwork-lightbox"
      aria-label={`Full resolution artwork: ${project.title}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' && total > 1) onChangeView((safeIdx + 1) % total);
        if (e.key === 'ArrowLeft' && total > 1) onChangeView((safeIdx - 1 + total) % total);
      }}
    >
      <header className="lightbox-header">
        <div>
          <span className="mono-meta">
            {project.tag} · VIEW {String(safeIdx + 1).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
          </span>
          <h2>{project.title}</h2>
        </div>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          ← Back to exhibition
        </button>
      </header>

      <div className="lightbox-canvas">
        <img
          src={assetUrl(currentMedia.src)}
          alt={`${project.title} — artwork view ${safeIdx + 1}`}
        />
      </div>

      <footer className="lightbox-footer">
        <p>{project.description}</p>
        {total > 1 && (
          <div className="lightbox-nav">
            <button
              type="button"
              onClick={() => onChangeView((safeIdx - 1 + total) % total)}
              aria-label="Previous artwork view"
            >
              ← Prev
            </button>
            <span>
              {String(safeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => onChangeView((safeIdx + 1) % total)}
              aria-label="Next artwork view"
            >
              Next →
            </button>
          </div>
        )}
      </footer>

      {total > 1 && (
        <div className="lightbox-thumbs" role="list" aria-label="Artwork views">
          {project.media.map((m, idx) => (
            <button
              key={m.src}
              type="button"
              className={idx === safeIdx ? 'is-active' : ''}
              aria-label={`Open view ${idx + 1}`}
              onClick={() => onChangeView(idx)}
            >
              <img src={assetUrl(m.poster || m.src)} alt="" />
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}
