# rinkal.zala / RiiDesign — Motion portfolio

React + Vite, GSAP / ScrollTrigger, Three.js WebGL, locally served Fontsource variable fonts. No deployment, API key, external CDN, or backend required. Internet is required for the first npm install.

## Start on Windows

1. Install Node.js 20.19+ or 22.12+ (LTS recommended) from https://nodejs.org/. Restart your terminal after installation.
2. Extract the ZIP into a normal folder. Open that folder in VS Code. Open its terminal.
3. Run:

   ```powershell
   npm install
   npm run dev
   ```

4. Open the URL printed by Vite (usually http://127.0.0.1:5173). Do **not** double-click index.html: this is now a React application, not the previous single-file portfolio.

Alternatively, double-click `START-WINDOWS.bat`. It installs dependencies if needed, then starts the local server. Press Ctrl+C to stop it. The Vite dev URL is available only on your machine.

## Owner-only edits

Open `owner/editor.html` directly in Chrome (not via the public site). Import your current `src/portfolio.json` using the file picker before editing, especially after the first update. Update service rates, contact email, project metadata, category, visibility, order and media. Export `portfolio.json`, then replace `src/portfolio.json`. The running development site should refresh. For new media, put files in `public/assets/`, and use a path like `assets/my-video.mp4`; add a matching poster image for videos. The config has no public editing controls. Keep the owner folder and source files private; a production build only contains `dist/`, not the owner editor. Public rates and assets are naturally visible to visitors.

## Build locally (optional)

`npm run check` validates configuration and asset references. `npm run build` creates `dist/`. `npm run preview` serves the production build locally. Nothing is deployed automatically.

## Interaction and rendering

- Actual WebGL geometry and lights power the sculptural hero; mouse movement changes its orientation. On a machine without WebGL, an animated CSS sculpture is shown instead.
- GSAP drives the hero entrance, scroll-linked hero movement, heading and gallery entrances. Users with reduced-motion preferences receive a simpler experience.
- Hover over reels for muted previews; click to open a full player with audio controls. Keyboard arrows switch media in a project; Escape closes the viewer.
- The quote calculator uses configured min/max ranges. Email inquiry opens the visitor's mail app with a prefilled draft; it does not send email automatically.
- Fontsource packages are installed by npm and bundled locally. No Google Fonts requests at runtime.

## Verification and limits

All original retained assets are local and referenced by the configuration. Maison Lavaux and automotive film are excluded. The dependency registry was unreachable in the creation environment, so the React/GSAP/Three runtime and production build could not be executed there. Source JSX syntax and media references were checked; run the install and test in your browser before sharing. No npm lockfile is provided because dependencies could not be installed here.
