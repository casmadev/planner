import { describe, expect, it } from 'vitest';
import {
  addItem,
  addItemMarker,
  addMarker,
  addRow,
  createItem,
  createRow,
  deleteItem,
  deleteItemMarker,
  deleteRow,
  emptyData,
  moveItem,
  reorderRows,
  updateItem,
  updateMarker,
  updateRow,
} from '../src/state/reducer';

describe('reducer', () => {
  it('adds and orders rows', () => {
    let d = emptyData;
    d = addRow(d, createRow('a', { label: 'A', color: '#111' }));
    d = addRow(d, createRow('b', { label: 'B', color: '#222' }));
    expect(d.order).toEqual(['a', 'b']);
    expect(d.rows.a?.label).toBe('A');
  });

  it('ignores duplicate row ids', () => {
    let d = addRow(emptyData, createRow('a'));
    const same = addRow(d, createRow('a'));
    expect(same).toBe(d);
  });

  it('adds, updates, moves and deletes items', () => {
    let d = addRow(emptyData, createRow('r'));
    d = addItem(d, 'r', createItem('i1', 2, 3, { label: 'Task' }));
    expect(d.rows.r?.items).toHaveLength(1);

    d = updateItem(d, 'r', 'i1', { label: 'Renamed' });
    expect(d.rows.r?.items[0]?.label).toBe('Renamed');

    d = moveItem(d, 'r', 'i1', 5);
    expect(d.rows.r?.items[0]?.start).toBe(5);

    d = deleteItem(d, 'r', 'i1');
    expect(d.rows.r?.items).toHaveLength(0);
  });

  it('clamps item span and start on creation', () => {
    const it = createItem('x', -4, 0);
    expect(it.start).toBe(0);
    expect(it.span).toBe(1);
  });

  it('reorders rows keeping only valid ids', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addRow(d, createRow('b'));
    d = addRow(d, createRow('c'));
    d = reorderRows(d, ['c', 'a']); // b omitted → appended
    expect(d.order).toEqual(['c', 'a', 'b']);
  });

  it('attaches markers to a row', () => {
    let d = addRow(emptyData, createRow('r'));
    d = addMarker(d, 'r', { id: 'm1', content: 'Launch' });
    expect(d.rows.r?.markers).toHaveLength(1);

    d = updateMarker(d, 'r', 'm1', { icon: 'circle', color: '#123456' });
    expect(d.rows.r?.markers?.[0]?.icon).toBe('circle');
    expect(d.rows.r?.markers?.[0]?.content).toBe('Launch');
  });

  it('attaches markers to an item', () => {
    let d = addRow(emptyData, createRow('r'));
    d = addItem(d, 'r', createItem('i1', 1, 2));
    d = addItemMarker(d, 'r', 'i1', { id: 'm1', content: 'Code freeze', position: 'start' });
    expect(d.rows.r?.items[0]?.markers).toHaveLength(1);

    d = deleteItemMarker(d, 'r', 'i1', 'm1');
    expect(d.rows.r?.items[0]?.markers).toHaveLength(0);
  });

  it('is immutable — original state untouched', () => {
    const d0 = addRow(emptyData, createRow('a'));
    const d1 = updateRow(d0, 'a', { label: 'Changed' });
    expect(d0.rows.a?.label).not.toBe('Changed');
    expect(d1).not.toBe(d0);
  });

  it('deleteRow drops the row and its order entry', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addRow(d, createRow('b'));
    d = deleteRow(d, 'a');
    expect(d.order).toEqual(['b']);
    expect(d.rows.a).toBeUndefined();
  });
});
