import { describe, expect, it } from 'vitest';
import { computeLayout, packIntervals } from '../src/geometry/layout';
import { addItem, addMilestone, addRow, createItem, createRow, emptyData } from '../src/state/reducer';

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

  it('reserves a milestone band when milestones exist', () => {
    let d = addRow(emptyData, createRow('a'));
    d = addItem(d, 'a', createItem('i', 0, 2));
    const before = computeLayout(d).milestoneBandH;
    d = addMilestone(d, 'a', { id: 'm', label: 'M' });
    const after = computeLayout(d);
    expect(before).toBe(0);
    expect(after.milestoneBandH).toBeGreaterThan(0);
    expect(after.milestones).toHaveLength(1);
    expect(after.milestones[0]?.at).toBe(2); // defaults to row end
  });
});
