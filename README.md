# BiWork UI

Multi-framework UI component library monorepo for **React** and **Angular**, powered by a **unified pure CSS design system** (`@biwork/tokens`), framework-agnostic headless logic (`@biwork/core`), **light/dark theming**, and full **RTL (Hebrew `עברית`)** support.

[![Docs](https://img.shields.io/badge/Docs-framework.biwork.app-3241ff)](https://framework.biwork.app)
[![Repository](https://img.shields.io/badge/GitHub-d--bas%2Fbiwork--ui-181717?logo=github)](https://github.com/d-bas/biwork-ui)
[![License: MIT](https://img.shields.io/badge/License-MIT-3241ff.svg)](./LICENSE)

Live documentation & interactive Storybooks: **[framework.biwork.app](https://framework.biwork.app)** ([React](https://framework.biwork.app/react/) · [Angular](https://framework.biwork.app/angular/)).

## Highlights

- **1:1 Parity Across React & Angular** — 80 Storybook pages across 12 organized groups, sharing a single pure CSS layer with zero style duplication.
- **Pure CSS + Optional Tailwind CSS v4** — Component styles live inside `@layer components` in `@biwork/tokens`. React apps using Tailwind v4 can override styles cleanly without `!important` and optionally import `@biwork/tokens/theme.css`.
- **Light & Dark Themes** — Two-tier design tokens (Primary, Success, Warning, Error, Neutral `50–500` mapped to semantic variables) switch seamlessly via `data-theme="dark"`.
- **First-Class RTL (Hebrew `עברית`)** — Built with CSS logical properties, `:dir(rtl)` mirroring rules (`packages/tokens/src/components/rtl.css`), Hebrew-ready font stack (`Inter`, `Heebo`, `Rubik`, `Noto Sans Hebrew`), and `isRtlElement()` for JS drag/resize/keyboard interactions.
- **Zero-Dependency SVG Charts & Enterprise Grid/Agenda** — Pure SVG charts (`BarChart`, `LineChart`, `PieChart`, `GaugeChart`, `Sparkline`), full-featured `GridData` (filters, sorting, inline edit, sticky columns, resizing, virtual scroll, REST/GraphQL adapters), and `Agenda` (`day | week | month | list` with event & participant drag-and-drop).
- **AI-Assisted UI/UX Skill** — Includes a workspace skill at [`.agents/skills/biwork-ui-ux/`](./.agents/skills/biwork-ui-ux/SKILL.md) documenting design rules and the full component catalog.

## Architecture

```text
biwork-ui/
├── apps/
│   ├── storybook-react/     # Storybook 11 for @biwork/react (port 6006, Tailwind v4)
│   └── storybook-angular/   # Storybook 11 for @biwork/angular (port 6007, pure CSS)
├── packages/
│   ├── tokens/              # @biwork/tokens  — CSS custom properties, 70 component CSS files & Tailwind v4 bridge
│   │   └── src/
│   │       ├── tokens.css       # Light/dark palettes, typography, radii, elevation, focus rings
│   │       ├── components/      # Modular pure CSS files inside @layer components (./components/*.css)
│   │       ├── components.css   # Component stylesheet barrel
│   │       ├── styles.css       # Unified pure CSS entry point (tokens + components)
│   │       └── theme.css        # Optional Tailwind v4 bridge (@theme inline)
│   ├── core/                # @biwork/core    — framework-agnostic headless core (69 subpath modules + ./utils)
│   │   └── src/
│   │       ├── components/      # Per-component logic, types, math, ARIA & data adapters
│   │       └── utils/           # Shared helpers (cn, isRtlElement)
│   ├── react/               # @biwork/react   — React 19 components (multi-entry Vite 8 ESM + .d.ts, 71 subpaths)
│   │   └── src/components/      # One directory per component exported via @biwork/react/<name>
│   └── angular/             # @biwork/angular — Angular 22 standalone components (ng-packagr APF)
│       ├── <component>/         # 71 secondary entrypoints (@biwork/angular/<name>) with ng-package.json
│       └── src/
│           ├── public-api.ts    # Primary entrypoint (BIWORK_ANGULAR_VERSION)
│           └── stories/         # Cross-component Storybook showcases (e.g., RTL)
├── scripts/
│   ├── sync-entrypoints.mjs # Regenerates package.json exports, metadata & tsconfig.base.json paths
│   ├── prepare-dist.mjs     # Rewrites workspace:* -> semver and copies README/LICENSE into dist/
│   └── publish-all.mjs      # Publishes tokens -> core -> react -> angular in dependency order
└── .agents/
    └── skills/biwork-ui-ux/ # Workspace UI/UX builder skill & component catalog
```

Dependency graph:

- `@biwork/tokens` — standalone tokens and pure CSS component styles
- `@biwork/core` — standalone headless utilities and types
- `@biwork/react` → `@biwork/core`, `@biwork/tokens`
- `@biwork/angular` → `@biwork/core`, `@biwork/tokens`

## Component Groups (80 Storybook Pages)

| Group | Components |
| :--- | :--- |
| **Foundations** (2) | Colors, RTL (`עברית`) |
| **Actions** (5) | `ActionBar`, `Button`, `CloseButton`, `ElementsGroup`, `ToggleButton` |
| **Forms** (1) | `Form` (`Fieldset`, `FieldGroup`, `FieldLabel`, `FieldTip`, `FieldError`) |
| **Fields** (24) | `AutocompleteField`, `CellSelectField`, `CellSliderField`, `CellSwitchField`, `CheckboxField`, `ColorField`, `ColorPicker`, `DatePicker`, `DateRangePicker`, `FileUpload`, `InlineSelectField`, `InputField`, `InputOtpField`, `JsonEditor`, `NumberField`, `NumberStepperField`, `RadioGroup`, `RichTextEditor`, `SegmentedField`, `SelectField`, `Slider`, `Switch`, `TextAreaField`, `TimePicker` |
| **Layout** (6) | `Accordion`, `Card`, `Divider`, `SideBar`, `Tabs`, `Widget` (`WidgetGrid`, `WidgetMetrics`, `WidgetMetric`, `WidgetDelta`) |
| **Navigation** (6) | `Breadcrumb`, `Command`, `ContextMenu`, `Menu`, `Pagination`, `Stepper` |
| **Overlays** (7) | `Dialog`, `Drawer`, `Overlay`, `Popover`, `Sheet`, `Tooltip`, `TooltipBubble` |
| **Data Display** (11) | `Avatar`, `Badge`, `Chip`, `EmptyState`, `Icon`, `Kbd`, `KeyValue`, `List`, `Stat`, `Status`, `Tree` |
| **Tables & Scheduling** (6) | `Agenda`, `Calendar`, `GridData`, `Table`, `Timeline`, `VirtualScroll` |
| **Feedback** (6) | `Alert`, `Loading`, `Progress`, `Skeleton`, `Toast`, `ToastManager` |
| **Charts** (5) | `BarChart`, `GaugeChart`, `LineChart`, `PieChart`, `Sparkline` |

See the complete reference in [`.agents/skills/biwork-ui-ux/references/catalog.md`](./.agents/skills/biwork-ui-ux/references/catalog.md).

## Per-Component Imports (Secondary Entrypoints)

All 4 packages expose tree-shakable per-component entrypoints (`v0.1.0`), following the Angular Material secondary entrypoint convention:

- **`@biwork/tokens`** — 70 component CSS subpaths (`@biwork/tokens/components/<name>.css`) + `styles.css`, `tokens.css`, `components.css`, `theme.css`
- **`@biwork/core`** — 69 headless modules (`@biwork/core/<name>`) + `@biwork/core/utils`
- **`@biwork/react`** — 71 multi-entry ESM bundles (`@biwork/react/<name>`) + root barrel (`@biwork/react`)
- **`@biwork/angular`** — 71 `ng-packagr` secondary entrypoints (`@biwork/angular/<name>`) with explicit inter-entrypoint dependencies (e.g., `@biwork/angular/agenda` imports `@biwork/angular/dialog`, `@biwork/angular/avatar`, `@biwork/angular/chip`, etc.)

```ts
// React (subpath or root barrel)
import { Button } from '@biwork/react/button';
import { Agenda } from '@biwork/react/agenda';

// Angular (import directly from secondary entrypoints)
import { BwButtonComponent } from '@biwork/angular/button';
import { BwAgendaComponent } from '@biwork/angular/agenda';

// Core helpers
import { computeChartTooltipPosition } from '@biwork/core/chart';
import { isRtlElement } from '@biwork/core/utils';
```

```css
/* Full stylesheet or individual component CSS */
@import '@biwork/tokens/styles.css';
@import '@biwork/tokens/components/button.css';
```

> **Note:** In `@biwork/angular`, components live directly under `packages/angular/<component>/` as isolated `ng-packagr` secondary entrypoints (`src/public-api.ts` exports `BIWORK_ANGULAR_VERSION`). Always import Angular components from `@biwork/angular/<component>`.

## Publishing to npmjs.com

```bash
npm login                    # authenticate with npmjs.org (scope @biwork)
pnpm sync:entrypoints        # regenerate exports & metadata after adding components
pnpm build                   # build all 4 packages into dist/packages/*
pnpm typecheck               # verify types
pnpm publish:dry-run         # validate tarballs without publishing
pnpm publish:all             # publish tokens -> core -> react -> angular (--access public)
```

## Using Styles

### Angular or React (Pure CSS)

```css
@import '@biwork/tokens/styles.css';
```

### React with Tailwind CSS v4

```css
@import 'tailwindcss';
@import '@biwork/tokens/styles.css';
@import '@biwork/tokens/theme.css';
```

Because `styles.css` declares `@layer theme, base, components, utilities;` and keeps all component rules inside `@layer components`, Tailwind utility classes override BiWork defaults cleanly without `!important`.

## Theme & RTL

Both Storybooks include live toolbar toggles:

- **Theme:** `Light` / `Dark` (`data-theme="light" | "dark"` on `<html>`)
- **Dir:** `LTR` / `RTL (עברית)` (`dir="ltr" | "rtl"` and `lang="en" | "he"` on `<html>`)

## Tech Stack

- **Node.js** `>=22`, **pnpm** `12.30.1`, **Nx** `24.2.1`
- **TypeScript** `6.0.3`
- **React** `19.3.1` + **Vite** `8.4.6`
- **Angular** `22.3.4` + **ng-packagr** `22.3.0`
- **Tailwind CSS** `4.3.5`
- **Storybook** `11.1.0` (`react-vite`, `angular`, `addon-docs`, `addon-a11y`)
- **Tabler Icons** `3.62.0`
- **Vitest** `5.1.2`

## Getting Started

```bash
git clone https://github.com/d-bas/biwork-ui.git
cd biwork-ui
pnpm install
pnpm build
```

## Scripts

```bash
pnpm build                    # Build all packages (tokens, core, react, angular)
pnpm build:tokens             # Build @biwork/tokens
pnpm build:core               # Build @biwork/core
pnpm build:react              # Build @biwork/react
pnpm build:angular            # Build @biwork/angular
pnpm typecheck                # Typecheck all packages and apps
pnpm storybook:react          # Start React Storybook (http://localhost:6006)
pnpm storybook:angular        # Start Angular Storybook (http://localhost:6007)
pnpm build-storybook          # Build both Storybooks into dist/apps/
pnpm build-storybook:react    # Build React Storybook
pnpm build-storybook:angular  # Build Angular Storybook
pnpm format                   # Format code with Prettier
pnpm graph                    # Open Nx dependency graph
pnpm sync:entrypoints         # Sync package.json exports, metadata & tsconfig paths
pnpm publish:dry-run          # Dry-run npm publish for all 4 built packages
pnpm publish:all              # Publish tokens -> core -> react -> angular (--access public)
```

> On Windows, if PowerShell blocks `.ps1` shims (`ExecutionPolicy`), invoke `pnpm.cmd` or `.\node_modules\.bin\nx.cmd`.

## Contributing

Issues and pull requests are welcome at [github.com/d-bas/biwork-ui](https://github.com/d-bas/biwork-ui). When adding or updating a component, keep parity across `@biwork/tokens`, `@biwork/core`, `@biwork/react`, and `@biwork/angular`, use CSS logical properties for RTL support, add new Angular components under `packages/angular/<component>/` with an `ng-package.json`, run `pnpm sync:entrypoints`, and verify with `pnpm build`, `pnpm typecheck`, and `pnpm build-storybook`.

## License

[MIT](./LICENSE) © 2026 Dmitry Bas
