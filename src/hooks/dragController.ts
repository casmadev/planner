import type { MutableRefObject, RefObject } from 'react';
import type { Item, PlannerData } from '../types';
import type { PlannerLayout } from '../geometry/layout';

export type ItemDragPhase = 'moveStart' | 'move' | 'moveEnd' | 'resize';

/** Shared state + commit surface the drag hooks operate against. Built once by
 *  `CasmaPlanner`; refs keep the pointer listeners reading fresh values without
 *  re-binding on every render. */
export interface DragController {
  dataRef: MutableRefObject<PlannerData>;
  unitWidthRef: MutableRefObject<number>;
  columnCountRef: MutableRefObject<number>;
  layoutRef: MutableRefObject<PlannerLayout>;
  /** The timeline canvas element — used to map pointer Y to row lanes. */
  canvasRef: RefObject<HTMLDivElement>;
  /** Commit an item patch through the callback pipeline. `phase` selects which
   *  drag/resize callback (if any) runs before `onItemPatch`. */
  applyItemPatch: (
    rowId: string,
    itemId: string,
    patch: Partial<Item>,
    phase?: ItemDragPhase,
  ) => void;
  /** Shift every item in a row by `deltaStart` columns (clamped). */
  shiftRow: (rowId: string, deltaStart: number) => void;
  /** Commit a new row order. */
  reorderRows: (order: string[]) => void;
  /** Create an item on a row spanning [start, start+span). */
  createItem: (rowId: string, start: number, span: number) => void;
  selectItem: (rowId: string, itemId: string) => void;
  selectRow: (rowId: string) => void;
}

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

export function findItem(
  data: PlannerData,
  rowId: string,
  itemId: string,
): Item | undefined {
  return data.rows[rowId]?.items.find((it) => it.id === itemId);
}
