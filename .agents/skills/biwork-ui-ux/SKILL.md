---
name: biwork-ui-ux
description: >-
  Guides UI/UX design, composition, styling, theming, RTL (Hebrew) support, and
  component selection using the BiWork design system (@biwork/tokens, @biwork/core,
  @biwork/react, @biwork/angular). Use this skill whenever building pages, widgets,
  forms, tables, schedules, charts, or new components inside the BiWork monorepo
  or in apps consuming BiWork.
---

# BiWork UI/UX Builder

Use this skill to design and assemble consistent, accessible, theme-aware, and
RTL-ready interfaces with **BiWork** across both **React** (`@biwork/react`) and
**Angular** (`@biwork/angular`).

## Core Architecture Rules

1. **Pure Shared CSS:** All component styling lives in `packages/tokens/src/components/*.css`
   inside `@layer components` using `--bw-*` design tokens. Never duplicate or split
   component CSS between React and Angular. Tailwind CSS v4 is optional in React
   and cleanly overrides `@layer components` without `!important`.
2. **1:1 Framework Parity:** Every component ships simultaneously in:
   - `@biwork/tokens` (pure CSS)
   - `@biwork/core` (framework-agnostic types, helpers, state logic)
   - `@biwork/react` (native React components + stories)
   - `@biwork/angular` (standalone signal-based Angular components + `ControlValueAccessor` + stories)
3. **Language Policy:** All library code, comments, defaults, and documentation use
   **English** (with **Hebrew `עברית`** supported for RTL showcases and localization).
   Do **not** introduce Cyrillic text anywhere in the repository.
4. **Reuse Existing Primitives First:** Before creating custom markup or controls,
   compose existing BiWork primitives:
   - Icons via `Icon` / `bw-icon` (Tabler Icons)
   - Dismiss / clear buttons via `CloseButton` / `bw-close-button`
   - Structural dividers via `Divider` / `bw-divider`
   - Keyboard shortcuts via `Kbd` / `KbdGroup`
   - Zero-data placeholders via `EmptyState` / `bw-empty-state`
   - Popovers, dropdowns, dialogs, sheets, drawers via `Overlay` + `Card`
5. **Theme & RTL Readiness:**
   - Support both light (`:root`) and dark (`[data-theme='dark']`) themes using semantic
     tokens (`--bw-color-surface`, `--bw-color-foreground`, `--bw-color-border`,
     `--bw-color-primary`, `--bw-color-success`, `--bw-color-warning`, `--bw-color-danger`).
   - Always use CSS **logical properties** (`inset-inline-start`, `inset-inline-end`,
     `padding-inline`, `margin-inline`, `border-inline-start`, `text-align: start/end`).
   - For JS drag/resize/arrow interactions, read `isRtlElement(el)` from `@biwork/core`.
   - Mirror directional chevrons/arrows under `:dir(rtl)` in `packages/tokens/src/components/rtl.css`.
   - Test Hebrew (`dir="rtl" lang="he"`) using the **Dir** toolbar switcher in Storybook.

## Workflow: Composing a New Screen or Feature

1. **Choose components from the catalog:**
   Read [catalog.md](./references/catalog.md) for the complete list of BiWork
   components organized by Storybook section (`Forms`, `Fields`, `Feedback`,
   `Components`, `Charts`).
2. **Apply standard layout patterns:**
   - **App shell:** `SideBarLayout` (`SideBar` with pinned header/footer, collapse to icons, hover-expand) + main content area + `Breadcrumb`.
   - **Dashboards:** `WidgetGrid` (12-column responsive grid) containing `Widget` frames (`framed` | `flat` | `bordered`), `WidgetMetrics` / `WidgetMetric` / `WidgetDelta`, `Stat` / `StatGroup`, and `Charts` (`LineChart`, `BarChart`, `PieChart`, `GaugeChart`, `Sparkline`).
   - **Data views:**
     - Simple read-only tables: `Table` (with `EmptyState` and optional `Sparkline` / `GaugeChart` cells).
     - Enterprise tables: `GridData` (header sort & typed filter dialogs, active filter `Chip` bar, column resize, sticky left/right columns, column picker, row selection + `ActionBar`, collapsible nested `Table`, inline edit, summary row, virtual scroll, REST/GraphQL `dataSource`).
   - **Forms & settings:**
     - Traditional forms: `Form`, `Fieldset`, `FieldGroup`, `FieldLabel`, `FieldTip`, `FieldError` + `Fields/*`.
     - Compact settings cards: `CellSwitchField`, `CellSliderField`, `CellSelectField`.
   - **Scheduling & activity:**
     - Audit / activity logs: `Timeline` + `TimelineItem` (with `Badge`, timestamps, semantic markers).
     - Calendars, group lessons, and 1:1 appointments: `Agenda` (`day | week | month | list` views, drag & drop for events and participants, capacity guards, roster sidebar).
   - **Overlays & feedback:** `Dialog` (confirmations/forms), `Sheet` (`bottom | top`), `Drawer` (side panels), `Popover`, `Command`, `ContextMenu`, `Alert`, `Progress`, `Toast` + `ToastManager`.
3. **Follow UX quality checklist:**
   - Every async view provides `loading` (`Loading` / `Skeleton`) and `empty` (`EmptyState`) states.
   - Numeric readouts use `font-variant-numeric: tabular-nums`.
   - Contrast stays high across both light and dark themes (especially split fills like `CellSliderField`).
   - Interactive tooltips follow the cursor and flip inside viewport + container bounds (`computeChartTooltipPosition`).
   - Provide `aria-*` roles/labels and keyboard navigation (`Escape`, `Enter`, `Arrow*`, focus trap in modals).

## Adding a New Library Component

1. Add pure CSS in `packages/tokens/src/components/<name>.css` (`@layer components`) and import it in `packages/tokens/src/components.css`.
2. Add framework-agnostic types and pure helpers in `packages/core/src/components/<name>/index.ts` and export from `packages/core/src/components/index.ts`.
3. Implement React component + `*.stories.tsx` in `packages/react/src/components/<name>/` and export from `packages/react/src/components/index.ts`.
4. Implement Angular standalone component + `*.stories.ts` + `ng-package.json` (`{ "lib": { "entryFile": "index.ts" } }`) in `packages/angular/<name>/`, import siblings via `@biwork/angular/<sibling>`, and run `pnpm sync:entrypoints`.
5. Keep Storybook `title` under the right group (`Foundations/`, `Actions/`, `Forms/`, `Fields/`, `Layout/`, `Navigation/`, `Overlays/`, `Data Display/`, `Tables & Scheduling/`, `Feedback/`, `Charts/`).
6. For Angular stories, use only Tabler icon names registered in `apps/storybook-angular/.storybook/register-icons.ts` (or register new ones there first).

## Verification Commands

Run from the monorepo root (Windows PowerShell):

```powershell
$env:Path = "C:\Program Files\nodejs;$env:APPDATA\npm;$env:Path"
.\node_modules\.bin\nx.cmd run-many -t build
.\node_modules\.bin\nx.cmd run-many -t typecheck
.\node_modules\.bin\nx.cmd run-many -t build-storybook
```

Confirm new stories appear in both:
- `dist/apps/storybook-react/index.json`
- `dist/apps/storybook-angular/index.json`

Verify both **Theme** (`light` / `dark`) and **Dir** (`ltr` / `rtl`) in Storybook.
