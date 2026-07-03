# @casmadev/planner

A flexible React **timeline / roadmap** component, built with DOM + CSS. Typed
rows, draggable task bars, markers, configurable time units, collapsible side
panels, and a multilingual UI — no canvas, no heavy dependencies.

```bash
npm install @casmadev/planner
```

`react` and `react-dom` (v18+) are peer dependencies.

## Quick start

```tsx
import { CasmaPlanner, emptyData, addRow, addItem, createRow, createItem } from '@casmadev/planner';
import '@casmadev/planner/styles.css';

let data = addRow(emptyData, createRow('platform', { label: 'Platform', color: '#ffba42' }));
data = addItem(data, 'platform', createItem('t1', 0, 2, { label: 'Migrate store' }));

export function App() {
  return (
    <div style={{ height: '100vh' }}>
      <CasmaPlanner defaultData={data} timeAxis={{ unit: 'sprint', start: '2026-07' }} editable />
    </div>
  );
}
```

The planner fills its parent — give the container a height.

## Data model

One generic, typed **row** primitive holds **items** (bars) and **markers**.
Positions are whole **unit indices** along the time axis (`start: 2, span: 3` =
starts at column 2, three columns wide).

```ts
interface PlannerData { rows: Record<string, Row>; order: string[] }
interface Row  { id; type?; label; color; items: Item[]; markers?: Marker[]; dependsOn?: string[]; meta? }
interface Item { id; kind; label; start: number; span: number; color?; locked?; markers?: Marker[]; meta? }
interface Marker {
  id;
  content: string | ComponentType<MarkerContentProps>;  // plain text or rich content
  position?: 'start' | 'end';   // anchor on the host row/item — default 'end'
  at?: number;                  // absolute column override
  color?;                       // pill border + connector line + icon
  icon?: MarkerIcon;            // 'diamond' (default) | 'circle' | 'square' |
}                               // 'triangle' | 'triangle-down' | 'none'
```

`type` is free-form (`'project' | 'team' | 'category' | …`) for styling/filtering.
Anything extra (story points, assignees) rides in `meta`.

### Markers

A **marker** is a point-in-time annotation attached to a **row or an item**. It
renders as a pill in the band above the timeline (with a connector line down to
its row) and as an entry in the built-in markers panel. By default it anchors to
its host's **end**; use `position: 'start'` for the other edge, or pin it to an
absolute column with `at`. `content` takes a string or a component for rich
content, and `icon` picks the symbol (or `'none'` to hide it).

```tsx
addMarker(data, 'platform', { id: 'm1', content: 'Data layer migrated' });
addItemMarker(data, 'platform', 't1', {
  id: 'm2',
  content: 'Change freeze',
  position: 'start',
  icon: 'triangle-down',
  color: '#e0564f',
});
```

## Controlled or uncontrolled

Like a native input, the planner works either way:

```tsx
// Uncontrolled — seed and forget
<CasmaPlanner defaultData={data} />

// Controlled — you own the state
const [data, setData] = useState(initial);
<CasmaPlanner data={data} onDataChange={setData} />
```

The same applies to zoom via `viewport` / `defaultViewport` / `onViewportChange`.

## Configurable time axis

```tsx
<CasmaPlanner timeAxis={{ unit: 'month', start: '2026-01' }} />
```

`unit` is `'day' | 'week' | 'sprint' | 'month' | 'quarter'`. `sprint` (the
default) renders fixed 2-week columns with ISO-week labels grouped by month.
`start` accepts `'YYYY-MM'` or `'YYYY-MM-DD'`. `count` pins an explicit column
count; otherwise the axis is sized from your content plus a buffer.

## Collapsible side panels

The layout is fully configurable. Panels sit on the **left or right**, collapse,
resize, and host the built-in markers list or any React component:

```tsx
<CasmaPlanner
  panels={[
    { id: 'markers', side: 'right', content: 'markers' },
    { id: 'filters', side: 'left', title: 'Filters', content: MyFiltersPanel },
  ]}
/>
```

A custom panel receives `PanelContentProps` and can read live state via
`useCasmaPlanner()`. Omit `panels` for a single left markers panel; pass `[]`
for none.

## Editing

With `editable`, users can drag bars to move them, drag edges to resize, drag
across an empty row body to create a bar, and drag a row header to slide it
horizontally or reorder it vertically. Set `locked: true` on an item to exempt it.

## Callbacks

Mutation callbacks fire with the proposed result and may return a partial to
override it — merged into the **same** state update (no flash):

```tsx
<CasmaPlanner
  editable
  onItemMoveEnd={(item, row) => { /* persist */ }}
  onItemResize={(item) => ({ span: Math.min(item.span, 4) })}  // clamp
  onRowReorder={(order) => {}}
/>
```

Item: `onItemAdd`, `onItemPatch`, `onItemRemove`, `onItemSelect`,
`onItemMoveStart`, `onItemMove`, `onItemMoveEnd`, `onItemResize`.
Row: `onRowAdd`, `onRowPatch`, `onRowRemove`, `onRowReorder`.

## Theming

All styling is driven by CSS custom properties on `.cp-root` — override to
restyle without forking:

```css
.cp-root {
  --cp-bg: #1a1a1a;
  --cp-panel: #232323;
  --cp-text: #f5f5f5;
  --cp-accent: #22d3ee;
  --cp-line: #333;
}
```

### Custom CSS classes

Core entities share the `WithExtraClassNames` interface: an optional
`extraClassNames` appended after the component's own `cp-*` classes on its root
DOM element — the standard hook for extending any part of the UI with your own
CSS. It takes a space-separated string or an array (nullish / non-string
entries are ignored, so conditional entries like `urgent && 'urgent'` are safe):

| Where                        | Lands on                                                               |
| ---------------------------- | ---------------------------------------------------------------------- |
| `Row.extraClassNames`        | the `.cp-row` block                                                     |
| `Item.extraClassNames`       | the `.cp-item` bar (composed with state modifiers)                      |
| `Marker.extraClassNames`     | the `.cp-marker` pill **and** its `.cp-marker-list__item` panel entry   |
| `PanelConfig.extraClassNames`| the `.cp-panel` root (expanded and collapsed)                           |
| root `className` prop        | the `.cp-root` container                                                |

```tsx
addMarker(data, 'platform', {
  id: 'm1',
  content: 'Freeze',
  extraClassNames: ['critical', isBlocking && 'blocking'],
});
```

```css
.cp-marker.critical .cp-marker__pill { border-width: 2px; }
.cp-marker-list__item.critical { background: #fff5f5; }
```

## Internationalization

Ships 8 locales (`en, es, fr, pt-BR, de, ja, ar, he`) with zero i18n framework.
Pass a (deep-partial) `messages` override and `direction` for RTL:

```tsx
import { ptBR } from '@casmadev/planner/locales';
<CasmaPlanner messages={ptBR} direction="ltr" />
```

## Customization

- **Item kinds** — register custom bar types via `itemKinds` (defaults:
  `taskKind`, `milestoneKind`). Each kind defines a `create` factory and a render
  `Component`.
- **Slots** — seven overlay positions (`topLeft`, `topCenter`, …, `bottomRight`)
  for custom chrome. Defaults render a toolbar, a zoom widget, and an empty hint.
- **`useCasmaPlanner()`** — read live data/viewport/selection and call mutators
  from any custom slot or panel.
- **`hideUI`** — suppress all default surfaces and build your own.

## Development

```bash
npm install
npm run playground:install
npm run dev        # playground at http://localhost:5173
npm test           # vitest
npm run build      # dist/ — ESM + CJS + types + CSS
```

The `examples/playground` sandbox showcases the roadmap, switchable time units,
typed rows, configurable panels, callbacks, and controlled mode.

## License

MIT
