# Adobe Spectrum Demo — Bugbot Review Rules

This repository simulates Adobe engineering workflows: a shared design-system `Button` consumed by product feature surfaces (`DashboardHeader`, `SettingsForm`).

## Design-system boundary

- Treat `src/components/Button/` as the shared design-system API surface.
- If `Button` props, variants, exports, or behavior change, require updates to:
  - `src/components/Button/Button.test.tsx`
  - `src/components/Button/index.ts` (barrel exports)
  - Both feature consumers: `src/features/DashboardHeader.tsx` and `src/features/SettingsForm.tsx`
- Flag cross-cutting API changes that only update the component without updating tests and consumers.

## React and accessibility

- Buttons must keep `type="button"` unless they intentionally submit a form.
- Preserve disabled semantics (`disabled` prop and styling) for interactive controls.
- Flag deprecated React lifecycle methods and unsafe patterns (`componentWillMount`, etc.).
- Prefer accessible labels and role-based testing patterns consistent with `@testing-library/react`.

## Styling conventions

- Components use co-located CSS modules (`*.module.css` next to each component).
- Use Spectrum CSS custom properties from `src/index.css` (`--spectrum-*`); avoid hardcoded hex colors in module CSS.
- New shared components should follow the `Button/` folder layout: component, module CSS, barrel `index.ts`, and co-located tests.

## Testing expectations

- Changes under `src/components/**` should include or update co-located Vitest tests.
- Feature components should continue importing shared components via `../components/<Name>`.

## Security and quality

- Flag `eval`, `dangerouslySetInnerHTML`, inline secrets, or credentials in frontend code.
- Flag missing error handling for user-visible failure paths when introducing async behavior.
- Be explicit and actionable in review comments — this repo is used for live customer demos.

## Demo autofix readiness

- When reporting bugs, include concrete fix suggestions that preserve the design-system → feature consumer contract.
- Prefer minimal, focused fixes that keep tests and both feature surfaces in sync.
