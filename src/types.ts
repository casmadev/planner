import type {
  ComponentType,
  Dispatch,
  ReactNode,
  RefObject,
  SetStateAction,
} from 'react';
import type { Messages } from './i18n';

/* ------------------------------------------------------------------ */
/* Extra class names                                                  */
/* ------------------------------------------------------------------ */

/** One extra class entry. Non-string values (and empty strings) are ignored
 *  at runtime — numbers are cast — so conditional entries like
 *  `active && 'is-active'` are safe. */
export type ExtraClassName = string | number | false | null | undefined;

/** Extra CSS class(es): a space-separated string, or an array of entries
 *  concatenated at runtime. */
export type ExtraClassNames = string | ReadonlyArray<ExtraClassName>;

/** Shared shape for entities that accept extra CSS classes. The classes are
 *  appended after the component's own `cp-*` classes on its root element(s) —
 *  they never replace them. */
export interface WithExtraClassNames {
  extraClassNames?: ExtraClassNames;
}

/* ------------------------------------------------------------------ */
/* Core data model                                                    */
/* ------------------------------------------------------------------ */

/** Symbol shown inside a marker's pill and its panel entry. The set mirrors
 *  the classic chart-tooltip symbols; 'none' hides the icon entirely. */
export type MarkerIcon =
  | 'diamond'
  | 'circle'
  | 'square'
  | 'triangle'
  | 'triangle-down'
  | 'none';

/** Where a marker anchors on its host (row or item). */
export type MarkerPosition = 'start' | 'end';

/** Props handed to a component used as rich marker content. */
export interface MarkerContentProps {
  marker: Marker;
  /** The row hosting the marker (or hosting the marker's item). */
  row: Row;
  /** Set when the marker is attached to an item rather than the row. */
  item?: Item;
  messages: Messages;
}

/** A point-in-time marker attached to a row or an item. Rendered both in the
 *  built-in markers panel and as a pill on the timeline. Extra classes land on
 *  the on-timeline `.cp-marker` and its `.cp-marker-list__item` panel entry. */
export interface Marker extends WithExtraClassNames {
  id: string;
  /** Plain text, or a component for richer content (receives
   *  `MarkerContentProps`). */
  content: string | ComponentType<MarkerContentProps>;
  /** Anchor on the host: the row's / item's first or last column.
   *  Default: 'end'. */
  position?: MarkerPosition;
  /** Absolute column override. When set, `position` is ignored. */
  at?: number;
  /** Used for the pill border, the connector line and the icon.
   *  Defaults to the host item's color, then the row's color. */
  color?: string;
  /** Symbol rendered before the content. Default: 'diamond'. */
  icon?: MarkerIcon;
}

/** A single bar on the timeline. Positions are expressed in whole **unit
 *  indices** along the configured time axis (sprint / week / month / …), so
 *  `start: 2, span: 3` means "starts at column 2, three columns wide". The
 *  planner only reads the positional fields plus `kind`; everything else
 *  (story points, assignees, …) rides opaquely in `meta` for consumers and
 *  future modules. Extra classes land on the `.cp-item` bar. */
export interface Item extends WithExtraClassNames {
  id: string;
  /** Routes render + creation to a registered `ItemKind`. Default: 'task'. */
  kind: string;
  label: string;
  /** Start column (unit index, >= 0). */
  start: number;
  /** Width in columns (>= 1). */
  span: number;
  /** Override color. Defaults to the owning row's color. */
  color?: string;
  /** When `true`, the item is rendered but inert (not draggable/resizable). */
  locked?: boolean;
  /** Point-in-time markers anchored to this item. */
  markers?: Marker[];
  /** Opaque consumer data — story points, assignees, dependency hints, etc.
   *  Deferred planner modules (allocation, team) read from here without
   *  changing the core API. */
  meta?: Record<string, unknown>;
}

/** A horizontal lane. Generic and typed: `type` is a free-form string the
 *  consumer assigns ('project' | 'team' | 'category' | …) for styling /
 *  filtering. A row owns its items and markers. Extra classes land on the
 *  `.cp-row` block. */
export interface Row extends WithExtraClassNames {
  id: string;
  /** Free-form classification, surfaced as a `data-row-type` attribute. */
  type?: string;
  label: string;
  color: string;
  items: Item[];
  /** Point-in-time markers anchored to this row. */
  markers?: Marker[];
  /** Ids of rows this one depends on. Carried for consumers and a future
   *  dependency module; not enforced by the core. */
  dependsOn?: string[];
  /** Opaque consumer data. */
  meta?: Record<string, unknown>;
}

/** The full planner document: a row map plus an explicit order. Mirrors the
 *  record+order shape so updates stay cheap and stable. */
export interface PlannerData {
  rows: Record<string, Row>;
  order: string[];
}

/* ------------------------------------------------------------------ */
/* Time axis                                                          */
/* ------------------------------------------------------------------ */

export type TimeUnit = 'day' | 'week' | 'sprint' | 'month' | 'quarter';

/** Describes how the horizontal axis is divided into columns. */
export interface TimeAxis {
  /** Column granularity. 'sprint' = fixed 2-week periods with ISO-week labels. */
  unit: TimeUnit;
  /** First column's date. Accepts 'YYYY-MM' or 'YYYY-MM-DD'. */
  start: string;
  /** Explicit column count. When omitted, derived from content + a buffer. */
  count?: number;
}

/** One generated column of the time axis. */
export interface TimeColumn {
  index: number;
  /** Start date of the period. */
  date: Date;
  /** Per-column label (e.g. 'W30–31', '5', 'Jan', 'Q1'). */
  label: string;
  /** Title attribute / long form for the column. */
  title: string;
  /** Key used to merge the top header band (e.g. '2026-07' or '2026'). */
  groupKey: string;
  /** Primary header-band label (month name, or year for month/quarter units). */
  groupLabel: string;
  /** Secondary header label shown when the group's super-period changes
   *  (e.g. the year alongside a month name). */
  groupSubLabel?: string;
}

/** A fully resolved time axis: the columns plus the source unit/count. */
export interface TimeScale {
  unit: TimeUnit;
  count: number;
  columns: TimeColumn[];
}

/* ------------------------------------------------------------------ */
/* Viewport (zoom)                                                    */
/* ------------------------------------------------------------------ */

/** Zoom state. `unitWidth` is the pixel width of one column; horizontal /
 *  vertical scroll is native DOM overflow, not tracked here. */
export interface Viewport {
  unitWidth: number;
}

export type Direction = 'ltr' | 'rtl';

/** Backdrop style behind the timeline canvas. */
export type BackgroundStyle = 'grid' | 'none';

/* ------------------------------------------------------------------ */
/* Pluggable item kinds                                               */
/* ------------------------------------------------------------------ */

/** Pointer handlers wired into an item so the planner can drive selection +
 *  drag/resize. The kind's renderer spreads `pointerHandlers` onto its root
 *  and the two `resizeHandle*` factories onto its edge handles. */
export interface ItemPointerHandlers {
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
}

/** Everything an item kind's render component receives. */
export interface ItemRenderProps<I extends Item = Item> {
  item: I;
  row: Row;
  selected: boolean;
  /** Resolved fill color (item.color ?? row.color). */
  color: string;
  /** Whether the planner is in editable mode. */
  editable: boolean;
  messages: Messages;
  /** Pre-composed `cp-item` class plus active modifiers. Spread onto the root. */
  className: string;
  /** Start a move drag (pass the originating pointer event). */
  onMoveStart: (e: React.PointerEvent<HTMLElement>) => void;
  /** Start a resize drag from an edge. */
  onResizeStart: (
    e: React.PointerEvent<HTMLElement>,
    edge: 'start' | 'end',
  ) => void;
  /** Select this item. */
  onSelect: () => void;
  /** Patch this item's data. */
  patch: (next: Partial<I>) => void;
}

/** Toolbar button registered by an item kind. */
export interface ItemKindToolButton {
  toolId?: string;
  icon: ReactNode;
  label: string | ((messages: Messages) => string);
}

/** Definition of an item type the planner knows how to render and create. */
export interface ItemKind<I extends Item = Item> {
  /** Matched against `item.kind`. */
  type: I['kind'];
  /** Default span (in columns) for newly created items of this kind. */
  defaultSpan?: number;
  /** Factory invoked when a new item is created at `start` on `rowId`. */
  create: (id: string, rowId: string, start: number, span: number) => I;
  /** Component rendering one instance. */
  Component: ComponentType<ItemRenderProps<I>>;
  /** When set, the default toolbar renders a creation button for this kind. */
  toolButton?: ItemKindToolButton;
}

/* ------------------------------------------------------------------ */
/* Side panels                                                        */
/* ------------------------------------------------------------------ */

/** Props handed to a custom panel content component. */
export interface PanelContentProps {
  messages: Messages;
}

/** Configures one collapsible side panel. Panels live to the left or right of
 *  the timeline and host either the built-in markers list or arbitrary
 *  consumer content. Extra classes land on the `.cp-panel` root. */
export interface PanelConfig extends WithExtraClassNames {
  id: string;
  side: 'left' | 'right';
  /** Header title. Defaults to a sensible label for built-in content. */
  title?: string;
  /** Default width in px (resizable at runtime). Default: 200. */
  width?: number;
  /** Min / max resize bounds in px. */
  minWidth?: number;
  maxWidth?: number;
  /** Whether the panel can collapse. Default: true. */
  collapsible?: boolean;
  /** Initial collapsed state. Default: false. */
  defaultCollapsed?: boolean;
  /** 'markers' renders the built-in markers list; otherwise a consumer
   *  component receiving `PanelContentProps`. */
  content: 'markers' | ComponentType<PanelContentProps>;
}

/* ------------------------------------------------------------------ */
/* Slots                                                              */
/* ------------------------------------------------------------------ */

/** Fixed overlays positioned over the timeline viewport. */
export interface Slots {
  topLeft?: ReactNode;
  topCenter?: ReactNode;
  topRight?: ReactNode;
  center?: ReactNode;
  bottomLeft?: ReactNode;
  bottomCenter?: ReactNode;
  bottomRight?: ReactNode;
}

/* ------------------------------------------------------------------ */
/* Context                                                            */
/* ------------------------------------------------------------------ */

export interface PlannerContextValue {
  data: PlannerData;
  setData: Dispatch<SetStateAction<PlannerData>>;
  viewport: Viewport;
  setViewport: Dispatch<SetStateAction<Viewport>>;
  /** Resolved time scale (columns) for the current data + axis. */
  scale: TimeScale;
  itemKinds: ItemKind<any>[];
  messages: Messages;
  direction: Direction;
  editable: boolean;
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;
  selectedRowId: string | null;
  setSelectedRowId: (id: string | null) => void;
  /** Row-scoped item mutators. */
  patchItem: (rowId: string, itemId: string, next: Partial<Item>) => void;
  removeItem: (rowId: string, itemId: string) => void;
  addItem: (rowId: string, item: Item) => void;
  /** Row mutators. */
  patchRow: (rowId: string, next: Partial<Row>) => void;
  removeRow: (rowId: string) => void;
  addRow: (row: Row) => void;
  generateId: () => string;
  /** Smoothly scroll a row's block into view (used by the markers panel). */
  scrollRowIntoView: (rowId: string) => void;
  /** Transient row-highlight id, e.g. from a marker hover. */
  highlightRowId: string | null;
  setHighlightRowId: (id: string | null) => void;
  viewportRef: RefObject<HTMLDivElement>;
}

/* ------------------------------------------------------------------ */
/* Callbacks                                                          */
/* ------------------------------------------------------------------ */

/** Override return: a partial merged into the proposed item in the same state
 *  update (no flash), or void to accept the proposal unchanged. */
export type ItemMutationReturn = Partial<Item> | void;
export type RowMutationReturn = Partial<Row> | void;

export interface ItemCallbacks {
  onItemAdd?: (item: Item, row: Row) => ItemMutationReturn;
  onItemPatch?: (item: Item, patch: Partial<Item>, row: Row) => ItemMutationReturn;
  onItemRemove?: (item: Item, row: Row) => void;
  onItemSelect?: (item: Item, row: Row) => void;
  onItemMoveStart?: (item: Item, row: Row) => ItemMutationReturn;
  onItemMove?: (item: Item, row: Row) => ItemMutationReturn;
  onItemMoveEnd?: (item: Item, row: Row) => ItemMutationReturn;
  onItemResize?: (item: Item, row: Row) => ItemMutationReturn;
}

export interface RowCallbacks {
  onRowAdd?: (row: Row) => RowMutationReturn;
  onRowPatch?: (row: Row, patch: Partial<Row>) => RowMutationReturn;
  onRowRemove?: (row: Row) => void;
  onRowReorder?: (order: string[]) => void;
}

/* ------------------------------------------------------------------ */
/* Top-level component props                                          */
/* ------------------------------------------------------------------ */

export interface CasmaPlannerProps extends ItemCallbacks, RowCallbacks {
  /** Controlled data. */
  data?: PlannerData;
  /** Initial data for uncontrolled mode. */
  defaultData?: PlannerData;
  onDataChange?: (next: PlannerData) => void;

  /** Controlled zoom. */
  viewport?: Viewport;
  defaultViewport?: Viewport;
  onViewportChange?: (next: Viewport) => void;

  /** Column granularity + start. Default: sprint, current month. */
  timeAxis?: TimeAxis;

  /** Enable drag / resize / create / reorder interactions. Default: false. */
  editable?: boolean;

  messages?: DeepPartial<Messages>;
  direction?: Direction;

  /** Suppress every default UI surface (panels, zoom widget, toolbar). */
  hideUI?: boolean;
  className?: string;
  style?: React.CSSProperties;

  /** Backdrop behind the canvas. Default: 'grid'. */
  background?: BackgroundStyle;

  generateId?: () => string;

  /* ---- Customization ---- */

  /** Item kinds the planner can render + create. Default: `defaultItemKinds`
   *  (task + milestone). */
  itemKinds?: ItemKind<any>[];

  /** Side panels. When omitted, a single left 'markers' panel is shown.
   *  Pass `[]` to render none. */
  panels?: PanelConfig[];

  /** Overlay slots anchored over the timeline viewport. */
  slots?: Slots;
}

export type DeepPartial<T> = T extends object
  ? { [K in keyof T]?: DeepPartial<T[K]> }
  : T;

export type { Messages } from './i18n';
