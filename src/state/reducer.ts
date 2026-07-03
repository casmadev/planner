import type { Item, Marker, PlannerData, Row } from '../types';
import { ROW_PALETTE } from '../constants';

export const emptyData: PlannerData = { rows: {}, order: [] };

export function createRow(
  id: string,
  init?: Partial<
    Pick<Row, 'label' | 'color' | 'type' | 'items' | 'markers' | 'extraClassNames'>
  >,
): Row {
  const color =
    init?.color ?? ROW_PALETTE[Math.floor(Math.random() * ROW_PALETTE.length)]!;
  return {
    id,
    type: init?.type,
    label: init?.label ?? 'New row',
    color,
    items: init?.items ?? [],
    markers: init?.markers ?? [],
    extraClassNames: init?.extraClassNames,
  };
}

export function createItem(
  id: string,
  start: number,
  span: number,
  init?: Partial<
    Pick<Item, 'label' | 'color' | 'kind' | 'meta' | 'markers' | 'extraClassNames'>
  >,
): Item {
  return {
    id,
    kind: init?.kind ?? 'task',
    label: init?.label ?? 'New task',
    start: Math.max(0, Math.round(start)),
    span: Math.max(1, Math.round(span)),
    color: init?.color,
    meta: init?.meta,
    markers: init?.markers,
    extraClassNames: init?.extraClassNames,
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

/* ---- Row-level markers ---- */

export function addMarker(
  state: PlannerData,
  rowId: string,
  marker: Marker,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  return updateRow(state, rowId, {
    markers: [...(row.markers ?? []), marker],
  });
}

export function updateMarker(
  state: PlannerData,
  rowId: string,
  markerId: string,
  patch: Partial<Marker>,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  const markers = (row.markers ?? []).map((m) =>
    m.id === markerId ? { ...m, ...patch } : m,
  );
  return updateRow(state, rowId, { markers });
}

export function deleteMarker(
  state: PlannerData,
  rowId: string,
  markerId: string,
): PlannerData {
  const row = state.rows[rowId];
  if (!row) return state;
  const markers = (row.markers ?? []).filter((m) => m.id !== markerId);
  return updateRow(state, rowId, { markers });
}

/* ---- Item-level markers ---- */

export function addItemMarker(
  state: PlannerData,
  rowId: string,
  itemId: string,
  marker: Marker,
): PlannerData {
  const item = state.rows[rowId]?.items.find((it) => it.id === itemId);
  if (!item) return state;
  return updateItem(state, rowId, itemId, {
    markers: [...(item.markers ?? []), marker],
  });
}

export function updateItemMarker(
  state: PlannerData,
  rowId: string,
  itemId: string,
  markerId: string,
  patch: Partial<Marker>,
): PlannerData {
  const item = state.rows[rowId]?.items.find((it) => it.id === itemId);
  if (!item) return state;
  const markers = (item.markers ?? []).map((m) =>
    m.id === markerId ? { ...m, ...patch } : m,
  );
  return updateItem(state, rowId, itemId, { markers });
}

export function deleteItemMarker(
  state: PlannerData,
  rowId: string,
  itemId: string,
  markerId: string,
): PlannerData {
  const item = state.rows[rowId]?.items.find((it) => it.id === itemId);
  if (!item) return state;
  const markers = (item.markers ?? []).filter((m) => m.id !== markerId);
  return updateItem(state, rowId, itemId, { markers });
}
