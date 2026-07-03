export { CasmaPlanner } from './CasmaPlanner';

// Default UI surfaces — compose these into your own slots/panels.
export { DefaultToolbar } from './components/DefaultToolbar';
export { DefaultZoomWidget } from './components/DefaultZoomWidget';
export { DefaultEmptyHint } from './components/DefaultEmptyHint';
export { SidePanel } from './components/SidePanel';
export type { SidePanelProps } from './components/SidePanel';
export { MarkersPanel } from './components/MarkersPanel';
export { MarkerSymbol } from './components/MarkerSymbol';

// Item kinds. `defaultItemKinds` is the task + milestone set used by default.
export {
  defaultItemKinds,
  taskKind,
  TaskBar,
  TaskIcon,
  milestoneKind,
  MilestoneBar,
  MilestoneIcon,
} from './kinds';

// Context — for custom slot / panel UI to read live planner state.
export { PlannerContext, useCasmaPlanner } from './context';

// Hooks for advanced custom UI.
export { useControllable } from './hooks/useControllable';

// State helpers — for consumers driving the planner in controlled mode.
export {
  emptyData,
  createRow,
  createItem,
  addRow,
  updateRow,
  deleteRow,
  reorderRows,
  addItem,
  updateItem,
  deleteItem,
  moveItem,
  addMarker,
  updateMarker,
  deleteMarker,
  addItemMarker,
  updateItemMarker,
  deleteItemMarker,
} from './state/reducer';
export {
  getOrderedRows,
  rowStart,
  rowEnd,
  contentEnd,
} from './state/selectors';

// Geometry helpers — time scale + layout, for custom overlays / tooling.
export {
  buildTimeScale,
  headerGroups,
  columnDate,
  isoWeek,
  todayStart,
} from './geometry/timeScale';
export type { HeaderGroup } from './geometry/timeScale';
export {
  computeLayout,
  rowInfo,
  packIntervals,
  packByOrder,
  placeMarkers,
  markerAt,
} from './geometry/layout';
export type {
  Interval,
  PlannerLayout,
  RowInfo,
  MarkerPlacement,
} from './geometry/layout';
export { tint, textOn } from './geometry/color';
export {
  composeClassNames,
  normalizeExtraClassNames,
} from './utils/classNames';

// Constants the average consumer is likely to need.
export {
  UNIT_WIDTH_BASE,
  UNIT_WIDTH_MIN,
  UNIT_WIDTH_MAX,
  ROW_PALETTE,
} from './constants';

// i18n
export { defaultMessages, mergeMessages } from './i18n';

// Types
export type { Messages } from './i18n';
export type {
  BackgroundStyle,
  CasmaPlannerProps,
  DeepPartial,
  Direction,
  ExtraClassName,
  ExtraClassNames,
  Item,
  ItemCallbacks,
  ItemKind,
  ItemKindToolButton,
  ItemMutationReturn,
  ItemPointerHandlers,
  ItemRenderProps,
  Marker,
  MarkerContentProps,
  MarkerIcon,
  MarkerPosition,
  PanelConfig,
  PanelContentProps,
  PlannerContextValue,
  PlannerData,
  Row,
  RowCallbacks,
  RowMutationReturn,
  Slots,
  TimeAxis,
  TimeColumn,
  TimeScale,
  TimeUnit,
  Viewport,
  WithExtraClassNames,
} from './types';
