import type { TimeAxis } from './types';

/* ---- Zoom (column width in px) ---- */
export const UNIT_WIDTH_BASE = 78;
export const UNIT_WIDTH_MIN = 34;
export const UNIT_WIDTH_MAX = 160;
export const ZOOM_STEP = 1.2;
/** Wheel delta → zoom factor sensitivity. */
export const ZOOM_WHEEL_STEP = 0.0015;

/* ---- Row / item geometry (px) ---- */
export const BAR_H = 42;
export const ROW_GAP = 6;
export const HEADER_H = 24;
export const INNER_PAD = 6;
export const ROW_BLOCK_GAP = 12;
export const TOP_PAD = 14;

/* ---- Marker band (px) ---- */
export const MARKER_ROW_H = 24;
export const MARKER_PAD_TOP = 8;
export const MARKER_PAD_BOTTOM = 10;
export const MARKER_PILL_H = 21;

/* ---- Time axis column count ---- */
export const MIN_COLUMNS = 14;
export const COLUMN_BUFFER = 8;

/* ---- Drag ---- */
export const DRAG_THRESHOLD_PX = 4;

/* ---- Side panel ---- */
export const PANEL_WIDTH_DEFAULT = 200;
export const PANEL_WIDTH_MIN = 140;
export const PANEL_WIDTH_MAX = 460;

/** Default fill palette used when a new row is created without a color. */
export const ROW_PALETTE: readonly string[] = [
  '#5ed18a',
  '#6aa9f4',
  '#f4a259',
  '#c08bf4',
  '#f47b9c',
  '#54c7c7',
  '#efe14e',
  '#7ab7f0',
];

/** Default time axis: 2-week sprints starting at the current month. An empty
 *  `start` is resolved to the current month at runtime via `todayStart()`. */
export const DEFAULT_TIME_AXIS: TimeAxis = {
  unit: 'sprint',
  start: '',
};
