import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const STUDIO_EASE = {
  engineered: 'power3.out',
  cinematic: 'expo.out',
  settle: 'power2.out',
  scrub: 0.75,
};

export function initSectionChoreography(rootEl) {
  if (!rootEl || prefersReducedMotion()) return () => {};

  const ctx = gsap.context(() => {
    // Editorial line-by-line headline reveals
    gsap.utils.toArray('[data-reveal="heading"]').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 36, opacity: 0.15 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: STUDIO_EASE.engineered,
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });

    // Hairline architectural rules draw across
    gsap.utils.toArray('[data-reveal="rule"]').forEach((el) => {
      gsap.fromTo(
        el,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 0.9,
          ease: STUDIO_EASE.cinematic,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        }
      );
    });

    // Staggered metadata rows
    gsap.utils.toArray('[data-reveal="meta"]').forEach((el) => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: STUDIO_EASE.settle,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        }
      );
    });
  }, rootEl);

  return () => ctx.revert();
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };
