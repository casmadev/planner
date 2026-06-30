import type { PlannerData, Row } from '../types';
import {
  BAR_H,
  HEADER_H,
  INNER_PAD,
  MS_PAD_BOTTOM,
  MS_PAD_TOP,
  MS_ROW_H,
  ROW_BLOCK_GAP,
  ROW_GAP,
  TOP_PAD,
} from '../constants';
import { getOrderedRows, rowEnd } from '../state/selectors';

interface Interval {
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

export interface MilestonePlacement {
  id: string;
  rowId: string;
  label: string;
  color: string;
  /** Column index where the marker sits. */
  at: number;
  /** Stack row within the milestone band (multiple markers at same column). */
  stack: number;
}

/** Place every row's milestones at its column position, stacking collisions. */
export function placeMilestones(data: PlannerData): {
  placements: MilestonePlacement[];
  bandHeight: number;
} {
  const placements: MilestonePlacement[] = [];
  const stacksByColumn: Record<number, number> = {};
  let maxStack = 0;
  for (const row of getOrderedRows(data)) {
    const end = rowEnd(row);
    for (const ms of row.milestones ?? []) {
      const at = ms.at ?? end;
      const stack = stacksByColumn[at] ?? 0;
      placements.push({
        id: ms.id,
        rowId: row.id,
        label: ms.label,
        color: ms.color ?? row.color,
        at,
        stack,
      });
      stacksByColumn[at] = stack + 1;
      maxStack = Math.max(maxStack, stack + 1);
    }
  }
  const bandHeight = maxStack
    ? MS_PAD_TOP + maxStack * MS_ROW_H + MS_PAD_BOTTOM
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
  /** Milestone band sitting above the first row. */
  milestones: MilestonePlacement[];
  milestoneBandH: number;
}

/** Full vertical layout: row blocks packed into lanes, Y positions, canvas
 *  height, and the milestone band. */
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
  const { placements, bandHeight } = placeMilestones(data);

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
    milestones: placements,
    milestoneBandH: bandHeight,
  };
}
