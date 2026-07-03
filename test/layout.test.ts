import { describe, expect, it } from 'vitest';
import { computeLayout, packIntervals, placeMarkers } from '../src/geometry/layout';
import {
  addItem,
  addItemMarker,
  addMarker,
  addRow,
  createItem,
  createRow,
  emptyData,
} from '../src/state/reducer';

describe('layout', () => {
  it('packs non-overlapping intervals into one lane', () => {
    const { laneCount } = packIntervals([
      { start: 0, end: 2 },
      { start: 2, end: 4 },
    ]);
    expect(laneCount).toBe(1);
  });

  it('packs overlapping intervals into separate lanes', () => {
    const { laneCount, laneOf } = packIntervals([
      { start: 0, end: 3 },
      { start: 1, end: 4 },
    ]);
    expect(laneCount).toBe(2);
    expect(laneOf[0]).not.toBe(laneOf[1]);
  });

  it('computes row Y positions and canvas height', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addItem(d, 'a', createItem('i', 0, 2));
    d = addRow(d, createRow('b'));
    d = addItem(d, 'b', createItem('j', 5, 2)); // disjoint from a → same lane
    const layout = computeLayout(d);
    expect(Object.keys(layout.rowY)).toEqual(['a', 'b']);
    expect(layout.canvasH).toBeGreaterThan(0);
  });

  it('stacks overlapping rows into different lanes', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addItem(d, 'a', createItem('i', 0, 4));
    d = addRow(d, createRow('b'));
    d = addItem(d, 'b', createItem('j', 1, 4)); // overlaps a
    const layout = computeLayout(d);
    expect(layout.rowLane.a).not.toBe(layout.rowLane.b);
  });

  it('reserves a marker band when markers exist', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addItem(d, 'a', createItem('i', 0, 2));
    const before = computeLayout(d).markerBandH;
    d = addMarker(d, 'a', { id: 'm', content: 'M' });
    const after = computeLayout(d);
    expect(before).toBe(0);
    expect(after.markerBandH).toBeGreaterThan(0);
    expect(after.markers).toHaveLength(1);
    expect(after.markers[0]?.at).toBe(2); // defaults to row end
  });

  it('anchors markers by position and explicit at', () => {
    let d = addRow(emptyData, createRow('a', { color: '#111' }));
    d = addItem(d, 'a', createItem('i', 2, 3, { color: '#222' }));
    d = addMarker(d, 'a', { id: 'row-start', content: 'RS', position: 'start' });
    d = addMarker(d, 'a', { id: 'row-abs', content: 'RA', at: 9 });
    d = addItemMarker(d, 'a', 'i', { id: 'it-start', content: 'IS', position: 'start' });
    d = addItemMarker(d, 'a', 'i', { id: 'it-end', content: 'IE' });
    const { placements } = placeMarkers(d);
    const at = Object.fromEntries(placements.map((p) => [p.id, p.at]));
    expect(at['row-start']).toBe(2); // row's first column
    expect(at['row-abs']).toBe(9); // explicit at wins
    expect(at['it-start']).toBe(2); // item start
    expect(at['it-end']).toBe(5); // item end (start + span)
    // Item markers resolve color from the item before the row.
    expect(placements.find((p) => p.id === 'it-end')?.color).toBe('#222');
    expect(placements.find((p) => p.id === 'row-start')?.color).toBe('#111');
  });

  it('stacks same-column markers', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addItem(d, 'a', createItem('i', 0, 2));
    d = addMarker(d, 'a', { id: 'm1', content: 'One' });
    d = addMarker(d, 'a', { id: 'm2', content: 'Two' });
    const { placements } = placeMarkers(d);
    expect(placements.map((p) => p.stack).sort()).toEqual([0, 1]);
  });
});
