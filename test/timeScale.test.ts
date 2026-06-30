import { describe, expect, it } from 'vitest';
import {
  buildTimeScale,
  columnDate,
  headerGroups,
  isoWeek,
} from '../src/geometry/timeScale';

describe('timeScale', () => {
  it('computes ISO week numbers', () => {
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1);
    expect(isoWeek(new Date(2026, 6, 1))).toBeGreaterThan(20);
  });

  it('builds sprint columns 14 days apart', () => {
    const scale = buildTimeScale({ unit: 'sprint', start: '2026-07' }, 0);
    expect(scale.unit).toBe('sprint');
    const d0 = columnDate({ unit: 'sprint', start: '2026-07' }, 0);
    const d1 = columnDate({ unit: 'sprint', start: '2026-07' }, 1);
    expect((d1.getTime() - d0.getTime()) / 86400000).toBe(14);
    expect(scale.columns[0]?.label).toMatch(/^W\d+–\d+$/);
  });

  it('honors an explicit column count', () => {
    const scale = buildTimeScale({ unit: 'week', start: '2026-01', count: 5 }, 0);
    expect(scale.count).toBe(5);
    expect(scale.columns).toHaveLength(5);
  });

  it('pads past content end by the buffer when count is omitted', () => {
    const scale = buildTimeScale({ unit: 'sprint', start: '2026-07' }, 20);
    expect(scale.count).toBeGreaterThanOrEqual(20);
  });

  it('labels months and groups by year for the month unit', () => {
    const scale = buildTimeScale({ unit: 'month', start: '2026-11', count: 4 }, 0);
    expect(scale.columns[0]?.label).toBe('Nov');
    const groups = headerGroups(scale);
    // Nov+Dec 2026 then Jan+Feb 2027 → two year groups.
    expect(groups).toHaveLength(2);
    expect(groups[0]?.label).toBe('2026');
    expect(groups[1]?.label).toBe('2027');
  });

  it('labels quarters', () => {
    const scale = buildTimeScale({ unit: 'quarter', start: '2026-01', count: 4 }, 0);
    expect(scale.columns.map((c) => c.label)).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
  });

  it('merges sprint columns into month header groups', () => {
    const scale = buildTimeScale({ unit: 'sprint', start: '2026-07', count: 4 }, 0);
    const groups = headerGroups(scale);
    expect(groups.length).toBeGreaterThanOrEqual(1);
    const totalSpan = groups.reduce((s, g) => s + g.span, 0);
    expect(totalSpan).toBe(4);
  });
});
