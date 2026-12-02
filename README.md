# rinkal.zala / RiiDesign — Ideas in Motion (V6)

React 19 + Vite 6 / GSAP + ScrollTrigger / Three.js 0.176 / Fontsource local fonts. The new portfolio is organized as a full-width opening artifact, Web Lab, Screening Room, Design Exhibition, pricing, and contact.

## Upgrade an existing V5 project

Back up or commit the existing files. Extract the **V6 Update ZIP** directly into the root of your current project, allowing replacement of the files it contains. It does not replace `src/portfolio.json`, your media, standalone website demos, or private owner editor. Your current configured prices, project ordering, visibility and descriptions are preserved. The previous V5 source files may remain but are no longer imported.

Run (Node 20.19+ or 22.12+ recommended):

```sh
npm install
npm run check
npm run dev
```

Open the URL Vite prints, normally `http://127.0.0.1:5173`. No server remains running in the creation environment. A complete ZIP is also supplied if you need a fresh project. `npm run build` generates the production `dist/` only after the dependencies are installed. Nothing was deployed or pushed.

## Experience

- **Creative Artifact:** one machined pedestal, three attached creative modules, real artwork textures, reflective studio environment and responsive camera. GSAP reveals the headline and drives the approach/explosion of the modules into the first chapter. Direct navigation lets clients skip the sequence.
- **Web Lab:** procedural Three.js laptop with modeled hinge, keyboard, trackpad, bezel and screen; phone with bezel, controls and camera cutout. GSAP drives hinge reveal; pointer/focus/inspection adjusts orientation. Actual responsive website screenshots populate each screen, with links to the full, pre-existing independent demo websites. Desktop images are not cropped to simulate mobile. If a future project has no mobile screenshot, the mobile button is disabled.
- **Screening Room:** a curved cylindrical arrangement of 9:16 reel surfaces, GSAP scroll-linked transport with controlled easing. Only the settled central reel starts a muted video texture; other surfaces display actual stills. Select a surrounding clip or use arrows/range/brand buttons; selecting the center opens a recording-inspired viewer. The full video has play/pause, mute, seek, timecode, keyboard arrows, next/previous clips and close. REC is only a playback design motif, not a camera or microphone capture function. Original frames (including baked-in black bars) are preserved in the full player. Preview stops offscreen, on tab hide, or when the focused player opens.
- **Exhibition:** spatial artwork displays, variable panel sizes, supporting views, camera movement and desktop scroll-linked selection. Filter, navigate, or open artwork in its original aspect ratio. The multi-page jewellery catalogue is retained.
- **Responsive fallback:** WebGL failure or reduced-motion preference shows interactive DOM/CSS stages using the same artwork, same navigation and same project viewer. Mobile uses touch/buttons rather than desktop pinning. The renderer initializes near the viewport, caps pixel ratio, reduces DPR on sustained slow frames, stops drawing offscreen, disposes textures/materials/geometries on teardown and uses procedural geometry without external model licenses.

## Owner editing

Open `owner/editor.html` locally, import current `src/portfolio.json`, edit and export JSON. Replace `src/portfolio.json` with the exported file. Add media in `public/assets/`, not inside `src/`. The update does not change your prices or data. The full project contains the existing 16 projects, 34 media entries, 12 videos and 3 rate ranges. Keep the owner editor outside production distribution; `.gitignore` now excludes `owner/`. If it was tracked previously, use `git rm -r --cached owner` only if you want to remove it from future commits. Public prices are necessarily readable by site visitors; the owner editor itself is local-only.

## Verification and limitations

- Existing project config and media paths: passed (`npm run check`). JSX transpilation and CSS syntax: passed. All 12 reel files were checked for 9:16 dimensions.
- A Chromium test harness rendered the actual React components with the available locally installed React 18 runtime, reduced-motion enabled, local media and a minimal import shim for the disabled GSAP/Three paths. At 1440, 1920, 768 and 390 px: no horizontal overflow or uncaught JS errors; device switching/inspect, brand selection, video load and mute, next/close, artwork filter, catalogue navigation, pricing and mailto verified. This is a real fallback-UI test, **not** a test of the React 19/Vite bundle, installed Fontsource fonts, GSAP timing or WebGL lighting. The screenshot captures show the fallback with system fonts.
- npm registry DNS failed (`EAI_AGAIN`); `npm run build` could not run because Vite is not installed in this environment. Therefore no claim is made that the complete GSAP/Three.js scene rendering is browser-verified or meets 60 FPS. There is no live dev-server URL from this environment. The full browser check requires local installation.
- Optional full browser validation: install Playwright with `npm install --no-save playwright`, then `npx playwright install chromium`. Start `npm run dev` in one terminal; in another run `npm run check:browser`. The script attempts the actual 3D scenes and records intermediate screenshots and console errors in `browser-checks/`. The script has not been executed against the real Vite build here. It assumes the original V5 sample project data/rates are present; adjust test selections if you customize content. For physical performance evaluation use Chrome DevTools on your actual device (software-rendered tests are not FPS benchmarks).

See `CREATIVE-AUDIT.md` for reference selection and remaining quality-gate items.
