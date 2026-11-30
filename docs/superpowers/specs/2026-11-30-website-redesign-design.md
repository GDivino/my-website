# Website Redesign Design Spec

**Date:** 2026-11-30
**Site:** `giodivino.dev` (Gio Divino — Manila-based Platform / DevOps Engineer)
**Goals:**
1. Make the website load significantly faster (eliminate blocking 3D runtime, oversized images, redundant CSS/fonts, and heavy single-use dependencies).
2. Realign all sections and components onto one consistent layout grid.
3. Enforce proper, disciplined typographic, spatial, and responsive sizing across all viewports.

## Visual Direction & Tokens

Refines Gio's existing indigo-on-light identity (`#4120A9` on `#F8F9FE`) into a crisp architectural blueprint aesthetic — light, high-contrast, restrained, with one memorable interactive kinetic centerpiece in the hero.

### Color Palette
- `--surface: #F7F8FC` — primary canvas
- `--surface-subtle: #EEF0F9` — subtle panel surface (project frames, form surface, active nav pill/tab fill)
- `--ink: #161824` — primary headings and body copy
- `--ink-muted: #555A70` — secondary descriptions, dates, captions (WCAG AA compliant on both `--surface` and `--surface-subtle`)
- `--accent: #3B1FA8` — signature indigo for interactive accents, links, active borders, and primary CTA
- `--accent-hover: #2E1787` — hover state for solid accent buttons
- `--border: #DCDFF0` — structural hairline rules and input borders

### Typography
- **Display & Headings:** `'Space Grotesk', sans-serif` (weights 500, 600)
- **Body & UI Controls:** `'IBM Plex Sans', sans-serif` (weights 400, 500, 600)
- Loaded once in `index.html` via `<link rel="preconnect">` + Google Fonts CSS2 with `display=swap` (5 weights total instead of 21 duplicated across every SCSS file).
- **Fluid Type Scale (`clamp()`):**
  - Hero `h1`: `clamp(2.5rem, 5vw, 4rem)`, `line-height: 1.05`, `letter-spacing: -0.03em`
  - Hero subtitle: `clamp(1.25rem, 2.2vw, 1.75rem)`, `line-height: 1.25`
  - Section `h2`: `clamp(1.75rem, 3vw, 2.35rem)`, `line-height: 1.15`, `letter-spacing: -0.02em`
  - Subsection `h3`: `clamp(1.2rem, 1.6vw, 1.4rem)`, `line-height: 1.3`
  - Body: `1rem` (`16px`), `line-height: 1.65`, line lengths capped at `55–65ch`
  - Meta / dates / captions: `0.875rem` (`14px`)

### Spacing & Layout Grid
- Single shared page container across **all** regions (Navigation, Landing, About, Experience, Projects, Contact):
  - `max-width: 1120px`
  - `margin-inline: auto`
  - `padding-inline: clamp(1.25rem, 4vw, 3rem)`
- Consistent section vertical spacing: `--space-section: clamp(4.5rem, 9vw, 7.5rem)`
- No `100vw` widths (prevents horizontal scrollbar overflow), no negative `translateX` overlap hacks, no `aos` scroll-hide animations.
- Interactive elements have crisp `2px` focus rings (`:focus-visible`), accessible labels, and respect `prefers-reduced-motion`.

## Section Architecture

1. **Navigation (`src/components/navigation/index.jsx`)**
   - Sticky top bar (`64px` tall, translucent `--surface` with subtle bottom hairline border on scroll) inside the shared `1120px` container.
   - `GD` logo flush-left (`38×38px`), 4 semantic `<a href="#...">` links flush-right (`About`, `Experience`, `Projects`, `Contact`).
   - Active section tracked via lightweight `IntersectionObserver` (replaces `react-scroll`).
   - Accessible mobile menu toggle button + clean full-width drawer below `768px` (closes on link click or `Escape`).

2. **Landing / Hero (`src/components/landing/index.jsx`)**
   - Immediate first paint — zero blocking spinner.
   - Two-column CSS Grid (`minmax(0, 1.1fr) minmax(0, 0.9fr)` on desktop `>= 900px`, single-column stacked on smaller screens) inside the shared `1120px` container.
   - Left column: greeting, `h1` name (`Gio Divino.`), value prop (`I make Software Delivery a breeze`), bio (`max-width: 52ch`), primary CTA `<a href="#contact">` (`Get in touch`).
   - Right column: bounded `1 / 1` (`max-width: 460px`, responsive on mobile) interactive canvas showcase — swapped per branch:
     - **Branch `redesign/systems-topology`:** `SystemsTopology` — cursor-reactive 3D-projected isometric/perspective node-and-pipeline topology with glowing signal packets, subtle pointer tilt, hover node highlights, and click-to-deploy wave ripple across connected edges.
     - **Branch `redesign/halftone-portrait`:** `HalftonePortrait` — interactive dot-matrix/halftone canvas sampled directly from Gio's upright optimized portrait, responding to pointer movement with subtle 3D parallax tilt and fluid dot repulsion/springback.
   - Both canvases pause `requestAnimationFrame` when off-screen (`IntersectionObserver`), handle DPR crispness + resize via `ResizeObserver`, and render a clean static high-craft frame under `prefers-reduced-motion: reduce`.

3. **About (`src/components/about/index.jsx`)**
   - Two-column CSS Grid (`minmax(0, 1.35fr) minmax(0, 0.65fr)` on desktop, stacked on mobile).
   - Left column: `About Me`, existing narrative copy (`max-width: 62ch`, `rel="noopener noreferrer"` on external links), clean 2-column technology grid (`Kubernetes`, `Terraform`, `AWS`, `GCP`, `Docker`, `CI/CD`, `IAM`, `Golang`, `Bash`, `TypeScript`).
   - Right column: real `<img>` element (`loading="lazy"`, `decoding="async"`, `width`/`height` attributes) displaying the EXIF-corrected upright, cropped, WebP-optimized portrait inside a crisp `3 / 4` frame (no `translateY(80px)` hack).

4. **Experience (`src/components/experience/index.jsx`)**
   - Shared `1120px` container, `Experience` heading aligned to the left spine.
   - Master-detail grid (`240px 1fr` on desktop `>= 768px`; clean horizontally scrollable tab strip above content on mobile).
   - Semantic `role="tablist"` / `role="tab"` / `role="tabpanel"` with keyboard focus and clean left/bottom indigo active indicator.
   - Preserves all 6 companies and role cards from `ExperienceObjects.js` with proper WCAG-compliant date contrast.

5. **Projects (`src/components/projects/index.jsx`)**
   - Shared `1120px` container, `Projects` heading aligned to the left spine.
   - Vertical stack of 3 clean two-column project rows (`1fr 1fr`, consistent gap and radius) — visual media stays visible on **all** viewports (stacks cleanly on mobile instead of `display: none`).
   - Project screenshots extracted from bloated base64-in-SVG wrappers into cropped WebP/PNG assets with `loading="lazy"` and explicit dimensions.
   - Clean GitHub CTA footer block aligned to the container grid.

6. **Contact (`src/components/contact/index.jsx`)**
   - Two-column grid (`minmax(0, 0.85fr) minmax(0, 1.15fr)` on desktop, single column on mobile).
   - Left column: `Contact Me` heading + DevOps collaboration intro copy.
   - Right column: clean native HTML `<form>` pointing to `https://formsubmit.co/77dad057a76794f5a701327436e6e08f` with accessible `<label>` + `<input>`/`<textarea>` + `<button type="submit">` (completely removing `@mui/material` and `@emotion/*`).

## Performance & Cleanup Requirements
- Remove Spline 3D assets (`src/components/landing/face/*`, `prod_files/*`, `src/components/loading/*`, `src/styles/face.scss`, `src/styles/loading.scss`).
- Simplify `build.sh` to `npm run build` and remove obsolete face redirect rules from `netlify.toml`.
- Remove unused packages from `package.json`: `@mui/material`, `@emotion/react`, `@emotion/styled`, `aos`, `react-scroll`, `@gltf-transform/*`, `draco3dgltf`.
- Remove stray Windows `:Zone.Identifier` files under `src/static/projects/`.
- Optimize images:
  - Portrait (`Idpic_final.jpg`, 3.6 MB) → EXIF-transposed upright WebP (`about-portrait.webp`, ~30–60 KB) + compact hero crop for halftone sampling if needed.
  - Project visuals (`pavilion-img.svg`, `dean-img.svg`, `sus-img.svg`, 2.3 MB total) → extracted & cropped WebP (`pavilion.webp`, `dean.webp`, `startup-summit.webp`, ~100–180 KB total).
  - Favicon (`favicon.ico`, 279 KB) → lean `favicon.png` / `favicon.svg` (< 10 KB).
- Deduplicate SCSS: import design tokens once in `src/main.jsx` (CSS custom properties in `src/styles/tokens.scss` + `src/styles/global.scss`), so component stylesheets never re-import Google Fonts or global resets.

## Branch Strategy
- `main` remains untouched.
- Shared redesign foundation built as clean commits on `redesign/systems-topology`.
- `redesign/systems-topology` adds `SystemsTopology.jsx` as the hero centerpiece.
- `redesign/halftone-portrait` branches from the shared foundation commit and adds `HalftonePortrait.jsx` as the hero centerpiece.
