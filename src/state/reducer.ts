import type { Item, Milestone, PlannerData, Row } from '../types';
import { ROW_PALETTE } from '../constants';

export const emptyData: PlannerData = { rows: {}, order: [] };

export function createRow(
  id: string,
  init?: Partial<Pick<Row, 'label' | 'color' | 'type' | 'items' | 'milestones'>>,
): Row {
  const color =
    init?.color ?? ROW_PALETTE[Math.floor(Math.random() * ROW_PALETTE.length)]!;
  return {
    id,
    type: init?.type,
    label: init?.label ?? 'New row',
    color,
    items: init?.items ?? [],
    milestones: init?.milestones ?? [],
  };
}

export function createItem(
  id: string,
  start: number,
  span: number,
  init?: Partial<Pick<Item, 'label' | 'color' | 'kind' | 'meta'>>,
): Item {
  return {
    id,
    kind: init?.kind ?? 'task',
    label: init?.label ?? 'New task',
    start: Math.max(0, Math.round(start)),
    span: Math.max(1, Math.round(span)),
    color: init?.color,
    meta: init?.meta,
  };
}

export function addRow(state: PlannerData, row: Row): PlannerData {
  if (state.rows[row.id]) return state;
  return {
    rows: { ...state.rows, [row.id]: row },
    order: [...state.order, row.id],
  };
}

export function updateRow(
  state: PlannerData,
  id: string,
  patch: Partial<Row>,
): PlannerData {
  const existing = state.rows[id];
  if (!existing) return state;
  return {
    ...state,
    rows: { ...state.rows, [id]: { ...existing, ...patch } },
  };
}

export function deleteRow(state: PlannerData, id: string): PlannerData {
  if (!state.rows[id]) return state;
  const rows = { ...state.rows };
  delete rows[id];
  return { rows, order: state.order.filter((x) => x !== id) };
}

export function reorderRows(state: PlannerData, order: string[]): PlannerData {
  // Keep only ids that still exist; append any missing ids to stay consistent.
  const valid = order.filter((id) => state.rows[id]);
  const missing = state.order.filter((id) => !valid.includes(id));
  return { ...state, order: [...valid, ...missing] };
}

export function addItem(
  state: PlannerData,
  rowId: string,
  item: Item,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  return updateRow(state, rowId, { items: [...row.items, item] });
}

export function updateItem(
  state: PlannerData,
  rowId: string,
  itemId: string,
  patch: Partial<Item>,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  let changed = false;
  const items = row.items.map((it) => {
    if (it.id !== itemId) return it;
    changed = true;
    return { ...it, ...patch };
  });
  if (!changed) return state;
  return updateRow(state, rowId, { items });
}

export function deleteItem(
  state: PlannerData,
  rowId: string,
  itemId: string,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  const items = row.items.filter((it) => it.id !== itemId);
  if (items.length === row.items.length) return state;
  return updateRow(state, rowId, { items });
}

export function moveItem(
  state: PlannerData,
  rowId: string,
  itemId: string,
  start: number,
): PlannerData {
  return updateItem(state, rowId, itemId, { start: Math.max(0, Math.round(start)) });
}

export function addMilestone(
  state: PlannerData,
  rowId: string,
  milestone: Milestone,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  return updateRow(state, rowId, {
    milestones: [...(row.milestones ?? []), milestone],
  });
}

export function updateMilestone(
  state: PlannerData,
  rowId: string,
  milestoneId: string,
  patch: Partial<Milestone>,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  const milestones = (row.milestones ?? []).map((ms) =>
    ms.id === milestoneId ? { ...ms, ...patch } : ms,
  );
  return updateRow(state, rowId, { milestones });
}

export function deleteMilestone(
  state: PlannerData,
  rowId: string,
  milestoneId: string,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  const milestones = (row.milestones ?? []).filter((ms) => ms.id !== milestoneId);
  return updateRow(state, rowId, { milestones });
}
