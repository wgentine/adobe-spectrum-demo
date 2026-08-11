# Adobe Spectrum Demo

A front-end-only React + Vite + TypeScript demo. A Spectrum-inspired `Button`
(`src/components/Button/`) is consumed by two feature surfaces,
`DashboardHeader` and `SettingsForm` (`src/features/`). There is no backend,
database, or external service.

## Cursor Cloud specific instructions

- Single npm package. Dependencies are refreshed by the startup update script,
  so you normally do not need to run `npm install` yourself.
- Standard commands live in `package.json` and `README.md`; use those rather
  than duplicating them here:
  - `npm run dev` — Vite dev server on port `5173` (no custom port/host set in
    `vite.config.ts`; `curl http://localhost:5173/` should return HTTP 200).
  - `npm test` — Vitest run (jsdom); `npm run test:watch` for watch mode.
  - `npm run build` — typecheck (`tsc --noEmit`) then production build.
- Lint/typecheck: there is no separate lint script; `tsc --noEmit` (run directly
  or via `npm run build`) is the type/lint gate.
- No environment variables, secrets, or `.env` files are required to run or test.
