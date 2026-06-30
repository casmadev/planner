import type { PlannerData, Row } from '../types';

/** Rows in explicit `order`, skipping any dangling ids. */
export function getOrderedRows(data: PlannerData): Row[] {
  const out: Row[] = [];
  for (const id of data.order) {
    const row = data.rows[id];
    if (row) out.push(row);
  }
  return out;
}

/** First unit index a row occupies (min item start), or 0 when empty. */
export function rowStart(row: Row): number {
  if (!row.items.length) return 0;
  return Math.min(...row.items.map((it) => it.start));
}

/** Last unit index a row reaches (max item end), or 0 when empty. */
export function rowEnd(row: Row): number {
  if (!row.items.length) return 0;
  return Math.max(...row.items.map((it) => it.start + it.span));
}

/** Largest end across all rows — used to size the time axis. */
export function contentEnd(data: PlannerData): number {
  let end = 0;
  for (const id of data.order) {
    const row = data.rows[id];
    if (row) end = Math.max(end, rowEnd(row));
  }
  return end;
}
