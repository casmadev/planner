import type { Item, Marker, PlannerData, Row } from '../types';
import {
  BAR_H,
  HEADER_H,
  INNER_PAD,
  MARKER_PAD_BOTTOM,
  MARKER_PAD_TOP,
  MARKER_ROW_H,
  ROW_BLOCK_GAP,
  ROW_GAP,
  TOP_PAD,
} from '../constants';
import { getOrderedRows, rowEnd, rowStart } from '../state/selectors';

/** A half-open column range `[start, end)` used by the packing helpers. */
export interface Interval {
  start: number;
  end: number;
}

/** Assign overlapping intervals to stacked lanes (greedy first-fit). Returns a
 *  lane index per input position and the total lane count. */
export function packIntervals(intervals: Interval[]): {
  laneOf: number[];
  laneCount: number;
} {
  const order = intervals
    .map((iv, idx) => ({ idx, start: iv.start, end: iv.end }))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const lanes: Interval[][] = [];
  const laneOf: number[] = new Array(intervals.length).fill(0);
  for (const o of order) {
    let placed = -1;
    for (let r = 0; r < lanes.length; r++) {
      if (lanes[r]!.every((iv) => o.start >= iv.end || o.end <= iv.start)) {
        placed = r;
        break;
      }
    }
    if (placed === -1) {
      placed = lanes.length;
      lanes.push([]);
    }
    lanes[placed]!.push({ start: o.start, end: o.end });
    laneOf[o.idx] = placed;
  }
  return { laneOf, laneCount: Math.max(lanes.length, 1) };
}

/** Stack row blocks by array order: earlier rows win the top lane; a later
 *  row that overlaps falls to a lower lane. */
export function packByOrder(blocks: Interval[]): {
  laneOf: number[];
  laneCount: number;
} {
  const lanes: Interval[][] = [];
  const laneOf: number[] = new Array(blocks.length).fill(0);
  blocks.forEach((iv, i) => {
    let placed = -1;
    for (let r = 0; r < lanes.length; r++) {
      if (lanes[r]!.every((x) => iv.start >= x.end || iv.end <= x.start)) {
        placed = r;
        break;
      }
    }
    if (placed === -1) {
      placed = lanes.length;
      lanes.push([]);
    }
    lanes[placed]!.push(iv);
    laneOf[i] = placed;
  });
  return { laneOf, laneCount: Math.max(lanes.length, 1) };
}

export interface RowInfo {
  /** First column the row occupies. */
  a: number;
  /** Last column (exclusive) the row reaches. */
  b: number;
  /** Lane index per item (within the row block). */
  itemLaneOf: number[];
  /** Number of stacked item lanes. */
  laneCount: number;
  /** Block height in px. */
  height: number;
  /** Body (below header) height in px. */
  bodyH: number;
}

export function rowInfo(row: Row): RowInfo {
  const items = row.items;
  let a: number;
  let b: number;
  if (items.length) {
    a = Math.min(...items.map((t) => t.start));
    b = Math.max(...items.map((t) => t.start + t.span));
  } else {
    a = 0;
    b = 2;
  }
  const pack = packIntervals(
    items.map((t) => ({ start: t.start, end: t.start + t.span })),
  );
  const bodyH = INNER_PAD * 2 + pack.laneCount * BAR_H + (pack.laneCount - 1) * ROW_GAP;
  return {
    a,
    b,
    itemLaneOf: pack.laneOf,
    laneCount: pack.laneCount,
    height: HEADER_H + bodyH,
    bodyH,
  };
}

export interface MarkerPlacement {
  id: string;
  /** The source marker (content, icon, …). */
  marker: Marker;
  /** The row hosting the marker (or hosting the marker's item). */
  row: Row;
  /** Set when the marker is attached to an item rather than the row. */
  item?: Item;
  /** Resolved color: marker → item → row. */
  color: string;
  /** Column index where the marker sits. */
  at: number;
  /** Stack row within the marker band (multiple markers at same column). */
  stack: number;
}

/** A marker's column: explicit `at` wins; otherwise the host's start or end
 *  edge, anchored by `position` (default 'end'). */
export function markerAt(marker: Marker, row: Row, item?: Item): number {
  if (marker.at != null) return marker.at;
  if (item) return marker.position === 'start' ? item.start : item.start + item.span;
  return marker.position === 'start' ? rowStart(row) : rowEnd(row);
}

/** Place every row's and item's markers at their column position, stacking
 *  same-column collisions. */
export function placeMarkers(data: PlannerData): {
  placements: MarkerPlacement[];
  bandHeight: number;
} {
  const placements: MarkerPlacement[] = [];
  const stacksByColumn: Record<number, number> = {};
  let maxStack = 0;
  const push = (marker: Marker, row: Row, item?: Item) => {
    const at = markerAt(marker, row, item);
    const stack = stacksByColumn[at] ?? 0;
    placements.push({
      id: marker.id,
      marker,
      row,
      item,
      color: marker.color ?? item?.color ?? row.color,
      at,
      stack,
    });
    stacksByColumn[at] = stack + 1;
    maxStack = Math.max(maxStack, stack + 1);
  };
  for (const row of getOrderedRows(data)) {
    for (const m of row.markers ?? []) push(m, row);
    for (const item of row.items) {
      for (const m of item.markers ?? []) push(m, row, item);
    }
  }
  const bandHeight = maxStack
    ? MARKER_PAD_TOP + maxStack * MARKER_ROW_H + MARKER_PAD_BOTTOM
    : 0;
  return { placements, bandHeight };
}

export interface PlannerLayout {
  /** RowInfo keyed by row id. */
  rowInfos: Record<string, RowInfo>;
  /** Top Y (px) of each row block, keyed by row id. */
  rowY: Record<string, number>;
  /** Lane index of each row block, keyed by row id. */
  rowLane: Record<string, number>;
  /** Total canvas height in px. */
  canvasH: number;
  /** Marker band sitting above the first row. */
  markers: MarkerPlacement[];
  markerBandH: number;
}

/** Full vertical layout: row blocks packed into lanes, Y positions, canvas
 *  height, and the marker band. */
export function computeLayout(data: PlannerData): PlannerLayout {
  const rows = getOrderedRows(data);
  const rowInfos: Record<string, RowInfo> = {};
  const blocks: Interval[] = [];
  for (const row of rows) {
    const info = rowInfo(row);
    rowInfos[row.id] = info;
    blocks.push({ start: info.a, end: info.b });
  }
  const outer = packByOrder(blocks);
  const { placements, bandHeight } = placeMarkers(data);

  const laneHeights: number[] = [];
  rows.forEach((row, i) => {
    const lane = outer.laneOf[i]!;
    laneHeights[lane] = Math.max(laneHeights[lane] ?? 0, rowInfos[row.id]!.height);
  });
  for (let r = 0; r < outer.laneCount; r++) {
    if (!laneHeights[r]) laneHeights[r] = BAR_H;
  }

  const laneY: number[] = [];
  let acc = TOP_PAD + bandHeight;
  for (let r = 0; r < outer.laneCount; r++) {
    laneY[r] = acc;
    acc += laneHeights[r]! + ROW_BLOCK_GAP;
  }

  const rowY: Record<string, number> = {};
  const rowLane: Record<string, number> = {};
  rows.forEach((row, i) => {
    const lane = outer.laneOf[i]!;
    rowLane[row.id] = lane;
    rowY[row.id] = laneY[lane]!;
  });

  const canvasH = Math.max(acc - ROW_BLOCK_GAP + TOP_PAD, 160);
  return {
    rowInfos,
    rowY,
    rowLane,
    canvasH,
    markers: placements,
    markerBandH: bandHeight,
  };
}
