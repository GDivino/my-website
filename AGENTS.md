# AGENTS.md

## Build & Dev Commands

- `npm run dev` — start Vite dev server
- `npm run build` — build for production (Vite only, no lint/test/typecheck)
- `npm run preview` — preview production build locally

## Build & Deployment

`build.sh` (called by Netlify via `netlify.toml`) runs `npm run build` and publishes `dist/`.

## Architecture

- Single-page React 17 app, entry point `src/main.jsx`
- Main component `src/components/App.jsx`
- Shared design tokens and global styles in `src/styles/tokens.scss` and `src/styles/index.scss`
- Section components and scoped SCSS under `src/components/` and `src/styles/`
- Interactive hero canvas visual in `src/components/landing/HeroVisual.jsx`

## Toolchain

Vite with `@vitejs/plugin-react` and Sass. No lint, test, or typecheck scripts configured.
