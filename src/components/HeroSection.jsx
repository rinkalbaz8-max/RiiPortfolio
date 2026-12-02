import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { assetUrl } from '../data/portfolioData.js';
import { gsap, prefersReducedMotion } from '../motion/motionSystem.js';
import { mountHeroArtifactScene } from '../scenes/HeroArtifactScene.js';

const DISCIPLINE_LABELS = {
  web: 'ACTIVE LAYER // 01 WEB ARCHITECTURE',
  motion: 'ACTIVE LAYER // 02 MOTION & FILM REEL',
  graphic: 'ACTIVE LAYER // 03 GRAPHIC & PRINT',
};

export default function HeroSection({ projects, webProjects, designProjects }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);
  const [hoveredDiscipline, setHoveredDiscipline] = useState(null);

  const sceneAssets = useMemo(() => {
    const webImg = assetUrl(
      webProjects[0]?.media[0]?.poster ||
        webProjects[0]?.media[0]?.src ||
        'assets/sproute-web-preview.webp'
    );

    const motionPicks = projects
      .filter((p) => p.group === 'client' || p.group === 'motion')
      .flatMap((p) => p.media)
      .slice(0, 6)
      .map((m) => assetUrl(m.preview || m.poster || m.src));

    const graphicPicks = [
      designProjects.find((p) => p.id === 'nova')?.media[0]?.src,
      designProjects.find((p) => p.id === 'goa')?.media[0]?.src ||
        designProjects[0]?.media[0]?.src,
    ]
      .filter(Boolean)
      .map(assetUrl);

    return { webImg, motionPicks, graphicPicks };
  }, [projects, webProjects, designProjects]);

  useEffect(() => {
    const host = stageRef.current;
    const section = sectionRef.current;
    if (!host) return undefined;

    const cleanup = mountHeroArtifactScene({
      container: host,
      scrollSection: section,
      webImageUrl: sceneAssets.webImg,
      filmFrameUrls: sceneAssets.motionPicks,
      graphicImageUrls: sceneAssets.graphicPicks,
      onReady: () => setWebglReady(true),
      onDisciplineHover: (disc) => setHoveredDiscipline(disc),
    });

    return cleanup;
  }, [sceneAssets]);

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return undefined;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero-line-inner', {
        yPercent: 108,
        duration: 1.05,
        stagger: 0.09,
      })
        .from(
          '.hero-stagger',
          {
            y: 20,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
          },
          '-=0.58'
        )
        .from(
          '.hero-telemetry',
          {
            opacity: 0,
            duration: 0.6,
          },
          '-=0.4'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="hero" className="hero-section" ref={sectionRef} aria-labelledby="hero-headline">
      <div className="hero-topbar hero-stagger">
        <span className="status-pill">
          <span className="status-dot" aria-hidden="true" />
          IDEAS IN MOTION — OPEN FOR SELECT COMMISSIONS
        </span>
        <span className="mono-meta">WEB / GRAPHIC / MOTION STUDIO</span>
      </div>

      <div className="hero-grid">
        <div className="hero-copy">
          <div className="hero-kicker hero-stagger">
            <span className="accent-num">00</span>
            <span>RINKAL ZALA · RIIDESIGN</span>
          </div>

          <h1 id="hero-headline" className="hero-headline">
            <span className="hero-line">
              <span className="hero-line-inner">Digital experiences,</span>
            </span>
            <span className="hero-line">
              <span className="hero-line-inner">
                built to be <em>felt.</em>
              </span>
            </span>
          </h1>

          <p className="hero-lead hero-stagger">
            An interactive studio uniting web engineering, spatial visual systems, and rhythmic
            short-form motion — built to hold attention from the first frame.
          </p>

          <div className="hero-actions hero-stagger">
            <a className="btn-primary" href="#web-lab">
              <span>Enter the studio</span>
              <span aria-hidden="true">↘</span>
            </a>
            <a className="btn-ghost" href="#contact">
              <span>Start a project</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="hero-stage-wrap">
          <div className="hero-stage-header hero-telemetry">
            <span>FIG. 00 / THE CREATIVE ARTIFACT</span>
            <span className={hoveredDiscipline ? 'is-highlighted' : ''}>
              {hoveredDiscipline
                ? DISCIPLINE_LABELS[hoveredDiscipline]
                : 'POINTER TO INSPECT · SCROLL TO ENTER'}
            </span>
          </div>

          <div
            ref={stageRef}
            className={`hero-canvas-host ${webglReady ? 'is-ready' : ''}`}
            aria-hidden="true"
          >
            <div className="hero-fallback">
              {sceneAssets.graphicPicks[0] && (
                <img
                  src={sceneAssets.graphicPicks[0]}
                  alt=""
                  className="fallback-card fallback-left"
                />
              )}
              <img
                src={sceneAssets.webImg}
                alt=""
                className="fallback-card fallback-center"
              />
              {sceneAssets.motionPicks[0] && (
                <img
                  src={sceneAssets.motionPicks[0]}
                  alt=""
                  className="fallback-card fallback-right"
                />
              )}
            </div>
          </div>

          <div className="hero-stage-footer hero-telemetry">
            <span>01 WEB LAB · 02 SCREENING · 03 EXHIBITION</span>
            <span>REAL-TIME WEBGL</span>
          </div>
        </div>
      </div>

      <nav className="studio-portals" aria-label="Exhibition spaces">
        <a href="#web-lab" className="portal-link">
          <span className="portal-num">01</span>
          <span className="portal-info">
            <strong>The Web Lab</strong>
            <small>Interactive 3D devices & responsive builds</small>
          </span>
          <span className="portal-arrow" aria-hidden="true">
            ↘
          </span>
        </a>
        <a href="#screening-room" className="portal-link">
          <span className="portal-num">02</span>
          <span className="portal-info">
            <strong>The Screening Room</strong>
            <small>Curved film roller & camera viewfinder</small>
          </span>
          <span className="portal-arrow" aria-hidden="true">
            ↘
          </span>
        </a>
        <a href="#exhibition" className="portal-link">
          <span className="portal-num">03</span>
          <span className="portal-info">
            <strong>The Exhibition</strong>
            <small>Spatial identity, campaign & editorial gallery</small>
          </span>
          <span className="portal-arrow" aria-hidden="true">
            ↘
          </span>
        </a>
      </nav>
    </section>
  );
}
