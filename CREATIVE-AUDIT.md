# Creative direction / implementation audit

## Existing project audited

V5 React/Vite project: `App.jsx`, `Hero.jsx`, `Work.jsx`, scene files, CSS, `portfolio.json`, owner editor, `public/assets`, two standalone `public/demos` sites, validation and migration scripts. The source used a split-screen hero, a straight DOM film transport, CSS-only device mockups and a selected artwork CSS stage. Those patterns have been replaced in the imported V6 components under `src/studio/`; existing content and functionality remain.

## Reference selection

Public pages were retrieved using web search/open. I could not navigate/operate the actual external interactive sites in Chromium due network restrictions. These are principles inferred from accessible descriptions, not claims of having tested their visual behavior on desktop/mobile. No template code or commercial assets were copied.

| Reference | Principle adopted |
|---|---|
| https://www.talizen.com/templates/monolith-3d-cube-hero | One strong physical object instead of scattered decorations; responsive material treatment. |
| https://www.talizen.com/templates/fennec-perspective-video-wall | Spatial film surfaces and an actual work-led presentation; adapted to one active video to keep decoding manageable. |
| https://www.talizen.com/templates/sphere-portfolio | Curvature and orientation communicate the selection position. Not a globe clone. |
| https://www.talizen.com/templates/pantry-3d-scroll-studio | Object choreography links the narrative chapters. |
| https://www.talizen.com/templates/design-engineer-3d-portfolio | Spatial gallery with a readable index and full-resolution detail. |
| https://www.talizen.com/templates/facet-spectral-glass-landing | Material and lighting as part of interaction. No heavy dispersion shader, because it would obscure work. |
| https://www.talizen.com/blog/add-webgl-3d-hero-effects-without-writing-shaders | Silk Wave described as folded material with grain. Only the restrained texture principle is used, not the effect or asset. |
| https://mesh3d.gallery/ | WebGL as a meaningful navigation/presentation medium. |
| https://lusion.co/ | Combine 3D, motion and design as one coherent experience. |
| https://bruno-simon.com/ | Interactive discovery with visible controls and alternative navigation; no driving/game interface. |
| https://60fps.design/ | Motion details communicate state, selection and control feedback. |
| https://grainient.supply/ | Subtle grain and lighting gradients, no downloaded commercial assets. |
| https://godly.website/ (redirects to recent.design) and https://www.awwwards.com/ | Editorial hierarchy, navigation and intentional compositions as design criteria. |

Direct `motion.talizen.com` access failed; Talizen's main template pages were accessible instead. Active Theory required JavaScript; Henry Heffernan had no readable page content, so neither was used as an independently inspected interaction reference.

## Art direction decisions

Ink #141413, ivory #F2EFE8, titanium #B9B5AB, graphite #373832 and acid lime #D4FA56; lime signals actions/active states rather than decorating every element. The opening artifact uses three modules mounted to a single procedural plinth. Web comes first after the opening, then motion, design, pricing and contact. Space Grotesk Variable and Manrope Variable remain npm-managed local fonts; the fallback test used system fonts because npm installation was blocked. Original artwork is not recolored. Web and design previews are screenshots and original assets, not invented client results.

## Quality gate

First impression and typography were inspected via actual browser fallback screenshots, and letter spacing was relaxed after seeing the initial capture. The mobile fallback has direct chapter links and no required hover. UI controls and data preservation passed. The full WebGL art direction, animation timing, lighting, actual pointer response, scroll pinning, camera path and performance remain to be validated after local dependency installation. No invented numeric score or award claim.
