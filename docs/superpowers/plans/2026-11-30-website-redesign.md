# Website Redesign Implementation Plan

> **For agentic workers:** Executing inline in this session via `executing-plans`, with fresh verification of production builds and visual browser inspection on both branches.

**Goal:** Redesign `giodivino.dev` for fast loading, consistent cross-section alignment, and disciplined responsive sizing, delivering two comparable hero centerpiece branches (`redesign/systems-topology` and `redesign/halftone-portrait`) off a shared foundation.

**Architecture:** Single-page React 17 + Vite + SCSS site using CSS custom properties (`tokens.scss`), one `1120px` layout container across all sections, native HTML controls + `IntersectionObserver`, optimized WebP imagery, and a zero-dependency `<canvas>` interactive hero centerpiece swapped cleanly between the two branches.

**Tech Stack:** React 17, Vite 2, Sass, HTML5 Canvas 2D, Pillow (`python3`) for image optimization.

**Spec:** `docs/superpowers/specs/2026-11-30-website-redesign-design.md`

## Global Constraints
- Preserve all user content, links, Experience entries (`ExperienceObjects.js`), Projects links, and Contact form `formsubmit.co` action URL.
- Palette: `#F7F8FC`, `#EEF0F9`, `#161824`, `#555A70`, `#3B1FA8`, `#2E1787`, `#DCDFF0`.
- Typography: `Space Grotesk` (500, 600) + `IBM Plex Sans` (400, 500, 600), single `<link>` in `index.html`.
- Shared `1120px` container with `clamp(1.25rem, 4vw, 3rem)` horizontal padding across all 6 regions.
- Leave `main` untouched; commit shared foundation once, then branch `redesign/systems-topology` and `redesign/halftone-portrait` from that foundation.

## Review Focus
1. EXIF orientation of `Idpic_final.jpg` — verify Gio's portrait renders upright on both About and the Halftone Portrait canvas.
2. Zero horizontal overflow at desktop (`1440px`), tablet (`768px`), and mobile (`375px`).
3. Contrast & sizing — dates, muted copy, form labels, and focus outlines remain readable and proportional across breakpoints.
4. Canvas lifecycle — `requestAnimationFrame` pauses when off-screen, cleans up listeners/observers on unmount, and respects `prefers-reduced-motion: reduce`.
5. Production bundle & build pipeline — `npm run build` and `./build.sh` succeed with zero errors and drastically reduced asset weight.

---

### Task 1: Optimize Media Assets & Clean Up Obsolete Files
- Extract embedded PNGs from `pavilion-img.svg`, `dean-img.svg`, `sus-img.svg`, crop/resize cleanly, and export optimized WebP (`src/static/projects/*.webp`).
- Auto-orient `Idpic_final.jpg` via `PIL.ImageOps.exif_transpose`, crop cleanly to 3:4 portrait, and export `src/static/about/portrait.webp` (plus compact square face-centered crop `src/static/about/portrait-hero.webp` for crisp halftone sampling).
- Replace oversized 279 KB `favicon.ico` with lean SVG/PNG favicon in `index.html`.
- Remove Spline 3D assets (`src/components/landing/face/`, `prod_files/`, `src/components/loading/`, `src/styles/face.scss`, `src/styles/loading.scss`) and stray `:Zone.Identifier` files.
- Update `build.sh`, `netlify.toml`, and `package.json` (remove `@mui/material`, `@emotion/*`, `aos`, `react-scroll`, `@gltf-transform/*`, `draco3dgltf`), run `npm install` to refresh `package-lock.json`.
- Verify image dimensions/sizes and commit.

### Task 2: Build Shared Design System, `index.html`, and Global Styles
- Update `index.html` with Google Fonts preconnect (`Space Grotesk` 500/600, `IBM Plex Sans` 400/500/600), lean favicon, and clean meta tags (no Spline `scene.json` preload).
- Create `src/styles/tokens.scss` and rewrite `src/styles/index.scss` with global reset, fluid typography tokens, `.page-container`, shared button/link styles, and `:focus-visible` accessibility styles.
- Update `src/main.jsx` to import `src/styles/index.scss` once, and simplify `src/components/App.jsx` (remove AOS, add semantic `<main>` landmark and footer).

### Task 3: Rebuild Shared Sections (Nav, About, Experience, Projects, Contact, Landing Shell)
- Rebuild `Navigation` + `navigation.scss` with shared `1120px` container, `IntersectionObserver` scroll spy, and accessible mobile drawer (`Escape` + click-outside/link close).
- Rebuild `Landing` + `landing.scss` with immediate render, balanced 2-column grid, and a clean `<HeroVisual />` slot (`src/components/landing/HeroVisual.jsx`).
- Rebuild `About` + `about.scss` with real lazy-loaded upright portrait `<img>`, 62ch measure, and structured 2-column skills list.
- Rebuild `Experience`, `Cards` + `experience.scss` with accessible tablist (`role="tablist"`), crisp mobile scroll strip, and high-contrast dates.
- Rebuild `Projects` + `projects.scss` with 3 aligned split rows showing optimized WebP visuals at all viewports + aligned GitHub CTA.
- Rebuild `Contact` + `contact.scss` with 2-column layout and native styled accessible form keeping the `formsubmit.co` endpoint.
- Run `npm run build` and verify clean production bundle; commit shared foundation and record its commit SHA (`BASE_SHA`).

### Task 4: Implement Systems Topology Hero on `redesign/systems-topology`
- Implement `src/components/landing/SystemsTopology.jsx` and wire into `HeroVisual.jsx`.
- Features: 3D-projected architectural node clusters (Edge, API, CI/CD, Terraform, K8s, Cloud, Telemetry) with routed edges, live signal pulses, smooth cursor-driven 3D rotation, hover node callout/highlight, click-to-deploy ripple wave, DPR scaling, `IntersectionObserver` pause, and `prefers-reduced-motion` static frame.
- Run `./build.sh` and commit on `redesign/systems-topology`.

### Task 5: Implement Halftone Portrait Hero on `redesign/halftone-portrait`
- Create branch `redesign/halftone-portrait` from `BASE_SHA` (the shared foundation commit).
- Implement `src/components/landing/HalftonePortrait.jsx` and wire into `HeroVisual.jsx`.
- Features: samples Gio's upright face-centered portrait onto an offscreen grid, maps pixel luminance to crisp indigo/slate halftone dots, adds subtle cursor 3D perspective tilt + smooth pointer-brush displacement with spring physics, DPR scaling, `IntersectionObserver` pause, and `prefers-reduced-motion` static render.
- Run `./build.sh` and commit on `redesign/halftone-portrait`.

### Task 6: Verification & Visual Inspection of Both Branches
- Verify `npm run build` and `./build.sh` bundle sizes and zero warnings/errors on both branches.
- Run Vite preview server and inspect both `redesign/systems-topology` and `redesign/halftone-portrait` in the browser (desktop + mobile screenshots, console errors, alignment, portrait orientation, interactive hover/click).
- Verify `git diff redesign/systems-topology..redesign/halftone-portrait --stat` confirms only the hero centerpiece differs and `main` is untouched.
