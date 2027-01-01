# BiWork Component Catalog

All components have 1:1 parity across `@biwork/tokens`, `@biwork/core`, `@biwork/react`, and `@biwork/angular`.
Groups match Storybook sidebar organization (alphabetical inside each group).

## Foundations (`Foundations/`)
- `Colors` (`packages/tokens/src/tokens.css`) — Primary, Success, Warning, Error, Neutral scales (`50–500`), semantic light/dark tokens, Hebrew-ready font stack
- `RTL (עברית)` (`packages/tokens/src/components/rtl.css`) — Hebrew right-to-left showcase and `:dir(rtl)` rules

## Actions (`Actions/`)
- `ActionBar` — Contextual bulk-selection bar (used in `GridData`)
- `Button` — Primary/secondary/ghost/danger actions
- `CloseButton` — Standardized dismiss/clear button with circular countdown timer
- `ElementsGroup` — Visually fuses adjacent inputs and buttons
- `ToggleButton` — Horizontal/vertical toggle button groups

## Forms (`Forms/`)
- `Form`, `Fieldset`, `FieldGroup`, `FieldLabel`, `FieldTip`, `FieldError`

## Fields (`Fields/`)
- `AutocompleteField` — Hybrid text input + searchable dropdown list
- `CellSelectField` — Input-styled row with label left and `InlineSelectField` right
- `CellSliderField` — Input-styled row with split background fill and draggable thumb
- `CellSwitchField` — Input-styled row with label/description and `Switch`
- `CheckboxField` — Checkbox + tri-state + `CheckboxGroup`
- `ColorField` — Color input backed by `ColorPicker`
- `ColorPicker` — Multi-mode color picker
- `DatePicker` — Single date / date-time picker
- `DateRangePicker` — Date range picker
- `FileUpload` — Drag & drop file uploader with progress and remove buttons
- `InlineSelectField` — Lightweight dropdown for prose, headers, and cell controls
- `InputField` — Standard text input
- `InputOtpField` — Multi-slot OTP / verification code input
- `JsonEditor` — Code + collapsible tree editor & viewer
- `NumberField` — Numeric input with stepper and precision helpers
- `NumberStepperField` — Compact increment/decrement numeric stepper
- `PasswordField` — Password input with show/hide visibility toggle button
- `RadioGroup` — Vertical, horizontal, and grid radio options
- `RichTextEditor` — Simple HTML & Markdown editor + split/preview/viewer modes
- `SegmentedField` — Segmented single-select with sliding indicator
- `SelectField` — Searchable, grouped, single & multiselect (`Chip`) dropdown
- `Slider` — Single & range slider with discrete values, marks, `TooltipBubble`, icons, and `NumberField` sync
- `Switch` — Toggle with inner On/Off labels and thumb icons
- `TextAreaField` — Multiline text field with clear button
- `TimePicker` — Time selector

## Layout (`Layout/`)
- `Accordion` — Collapsible content sections
- `Card` — Base surface (`default`, `dialog`, `popover`, `dropdown`, `menu`), clickable/selectable
- `Divider` — Structural horizontal/vertical divider
- `SideBar` — Collapsible navigation rail with icon collapse, hover-expand (`overlay`/`push`), resize handle, auto tooltips
- `Tabs` — Horizontal/vertical scrollable tabs
- `Widget` / `WidgetGrid` / `WidgetMetrics` / `WidgetMetric` / `WidgetDelta` — Dashboard widget frame, inset body, KPI strips, trend deltas, and 12-column grid

## Navigation (`Navigation/`)
- `Breadcrumb` — Hierarchical navigation trail
- `Command` / `CommandDialog` — Searchable command palette
- `ContextMenu` — Right-click context menu
- `Menu` — Menu with submenus and shortcuts
- `Pagination` — Page navigation control
- `Stepper` — Horizontal/vertical step progress

## Overlays (`Overlays/`)
- `Dialog` — Accessible modal dialog with focus trap
- `Drawer` — Side slide-over panel
- `Overlay` — Core anchored & viewport positioning primitive (dim/glass backdrop)
- `Popover` — Anchored floating card
- `Sheet` — Bottom/top slide-over modal sheet
- `Tooltip` — Hover/focus tooltip built on `TooltipBubble`
- `TooltipBubble` — Directional speech bubble primitive

## Data Display (`Data Display/`)
- `Avatar` / `AvatarGroup` — Images, smart initials, status dots, stacked groups
- `Badge` / `BadgeAnchor` — Soft/solid/outline tags and corner counters
- `Chip` — Selectable/removable tags
- `EmptyState` — Reusable zero-data / error / empty search placeholder
- `Icon` — Universal Tabler Icons wrapper
- `Kbd` / `KbdGroup` — Keyboard shortcut badges
- `KeyValue` — Grid-grouped key/value metadata display
- `List` / `ListItem` / `ListStickyHeader` — Flexible list with sticky headers, nesting, dividers
- `Stat` / `StatGroup` — Statistical KPI card with inline sparkline
- `Status` — Compact semantic table status indicator
- `StatusDot` — Standalone inline-centered dot with semantic tones or custom color, sizes, and optional pulse
- `Text` — Auto-detects RTL/LTR direction from text content with bidi isolation
- `Tree` — Hierarchical expandable tree view

## Tables & Scheduling (`Tables & Scheduling/`)
- `Agenda` — Day/Week/Month/List scheduler with dual-MIME drag & drop for events and participants, capacity guards, roster sidebar, detail `Dialog`
- `Calendar` — Single/range calendar with disabled dates, status dots, legend, week start (`Mon`/`Sun`), month/year picker, time slots
- `GridData` — Advanced data grid (header sort & typed filter dialogs, active filter `Chip` bar, virtual scroll + lazy load, REST/GraphQL adapters, inline edit, selection + `ActionBar`, collapsible nested `Table`, column resize, sticky left/right columns, column visibility/reorder editor, `EmptyState`, summary row)
- `Table` — Clean composable primitives for simple tables
- `Timeline` / `TimelineItem` — Audit/activity timeline with connected semantic markers, badges, timestamps
- `VirtualScroll` — Fixed-height virtualized list with lazy loading

## Feedback (`Feedback/`)
- `Alert` — Contextual alert banner
- `Loading` — Banter 3×3 animated loader
- `Progress` — Linear, circular, and segmented labeled progress bars
- `Skeleton` — Loading placeholder (`text | rect | circle | button`)
- `Toast` / `Toaster` — Notifications with countdown ring on `CloseButton`, persistent ack, and action-required modes
- `ToastManager` — Standalone notification center with unread badge counter

## Charts (`Charts/`)
Pure SVG, theme-aware, cursor-following tooltips with viewport + container edge flipping:
- `BarChart` — Vertical/horizontal, grouped/stacked bars
- `GaugeChart` — Radial widget gauge + compact table-cell ring
- `LineChart` — Multi-series smooth/straight line & area charts with crosshair
- `PieChart` — Donut & solid pie with interactive slice KPI center
- `Sparkline` — Inline `line | area | bar | winloss` chart with interactive hover tooltip
