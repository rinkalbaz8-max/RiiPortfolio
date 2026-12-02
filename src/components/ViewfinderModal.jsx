import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../data/portfolioData.js';

function formatTimecode(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const frames = Math.floor((seconds % 1) * 24);
  return [mins, secs, frames].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function ViewfinderModal({ clips, activeIndex, isOpen, onClose, onChangeIndex }) {
  const dialogRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const clip = isOpen && clips.length ? clips[activeIndex] || clips[0] : null;

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!clip || !dlg) return undefined;
    if (!dlg.open) dlg.showModal();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      if (dlg.open) dlg.close();
    };
  }, [clip]);

  useEffect(() => {
    if (!clip) return;
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);
    const v = videoRef.current;
    if (v) {
      v.muted = isMuted;
      v.currentTime = 0;
      v.play().catch(() => setIsPlaying(false));
    }
  }, [clip?.id]);

  if (!clip) return null;

  const total = clips.length;
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (v) v.muted = nextMuted;
  };

  const handleSeek = (e) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const nextTime = (Number(e.target.value) / 100) * duration;
    v.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const stepClip = (delta) => {
    const nextIdx = (activeIndex + delta + total) % total;
    onChangeIndex(nextIdx);
  };

  return (
    <dialog
      ref={dialogRef}
      className="studio-modal viewfinder-modal"
      aria-label={`Viewfinder playback: ${clip.project.title}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') stepClip(1);
        if (e.key === 'ArrowLeft') stepClip(-1);
        if (e.key === ' ') {
          e.preventDefault();
          togglePlay();
        }
      }}
    >
      <div className="vf-topbar">
        <div className="vf-rec-badge">
          <span className="vf-rec-dot" aria-hidden="true" />
          <span>REC // PLAYBACK MONITOR</span>
          <span className="vf-clip-id">
            CLIP {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>

        <div className="vf-timecode" aria-live="off">
          <span>TC {formatTimecode(currentTime)}</span>
          <span className="vf-tc-sep">/</span>
          <span>{formatTimecode(duration)}</span>
        </div>

        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close viewfinder"
          onClick={onClose}
        >
          CLOSE ×
        </button>
      </div>

      <div className="vf-monitor-stage">
        <div className="vf-frame-box">
          <video
            key={clip.media.src}
            ref={videoRef}
            src={assetUrl(clip.media.src)}
            poster={assetUrl(clip.media.poster)}
            muted={isMuted}
            playsInline
            loop
            autoPlay
            onClick={togglePlay}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />

          {/* Camera framing guides & focus markers (visual monitor overlay only) */}
          <div className="vf-guides" aria-hidden="true">
            <span className="vf-corner tl" />
            <span className="vf-corner tr" />
            <span className="vf-corner bl" />
            <span className="vf-corner br" />
            <span className="vf-reticle" />
            <span className="vf-safe-label">9:16 SAFE FRAME · 24FPS</span>
          </div>
        </div>
      </div>

      <div className="vf-controls-deck">
        <div className="vf-scrubber-row">
          <input
            type="range"
            min="0"
            max="100"
            step="0.2"
            value={progressPct}
            aria-label="Playback progress"
            onChange={handleSeek}
          />
        </div>

        <div className="vf-bottom-bar">
          <div className="vf-meta">
            <span className="mono-meta">{clip.project.tag}</span>
            <h3>
              {clip.project.title} · Edit {String(clip.mediaIndex + 1).padStart(2, '0')}
            </h3>
            <p>{clip.project.description}</p>
          </div>

          <div className="vf-buttons">
            <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? 'PAUSE ❚❚' : 'PLAY ▶'}
            </button>
            <button
              type="button"
              className={!isMuted ? 'is-unmuted' : ''}
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {isMuted ? 'UNMUTE 🔇' : 'SOUND ON 🔊'}
            </button>
            <button type="button" onClick={() => stepClip(-1)} aria-label="Previous reel">
              ← PREV
            </button>
            <button type="button" onClick={() => stepClip(1)} aria-label="Next reel">
              NEXT →
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
