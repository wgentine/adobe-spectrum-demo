# Adobe Spectrum Demo

A minimal demo that simulates how Adobe engineering teams work with a shared design-system component and product surfaces that consume it.

The shared piece is a Spectrum-inspired `Button`. Two feature components — `DashboardHeader` and `SettingsForm` — use that button. This setup is ideal for demonstrating a cross-cutting API change (for example, adding a `size` prop) that touches the design-system component, both product usages, and tests.

### Button `size` prop

The shared `Button` accepts an optional `size` prop with three values: `sm`, `md` (default), and `lg`. Each size adjusts padding, font size, gap, and minimum height so action rows stay visually balanced. `DashboardHeader` uses `sm` for secondary actions and `lg` for the primary call-to-action; `SettingsForm` uses `sm` for Cancel and the default `md` for Save.

## Getting started

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm test` | Run Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run build` | Typecheck and build for production |
