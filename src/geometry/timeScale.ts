import type { TimeAxis, TimeColumn, TimeScale, TimeUnit } from '../types';
import { COLUMN_BUFFER, MIN_COLUMNS } from '../constants';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Current month as a 'YYYY-MM' string — the default axis start. */
export function todayStart(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

/** Parse a 'YYYY-MM' or 'YYYY-MM-DD' start into a local Date. */
function parseStart(start: string): Date {
  const [y, m, d] = start.split('-').map(Number);
  return new Date(y ?? new Date().getFullYear(), (m ?? 1) - 1, d ?? 1);
}

const addDays = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number): Date =>
  new Date(d.getFullYear(), d.getMonth() + n, 1);

/** ISO 8601 week number for a date. */
export function isoWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = d.getTime();
  d.setUTCMonth(0, 1);
  if (d.getUTCDay() !== 4) {
    d.setUTCMonth(0, 1 + ((4 - d.getUTCDay()) + 7) % 7);
  }
  return 1 + Math.ceil((firstThursday - d.getTime()) / 604800000);
}

/** Days advanced per column for fixed-length units. Month/quarter advance by
 *  calendar month instead and are handled separately. */
function fixedStep(unit: TimeUnit): number | null {
  switch (unit) {
    case 'day': return 1;
    case 'week': return 7;
    case 'sprint': return 14;
    default: return null;
  }
}

/** Date at the start of column `index`. Exported for hit-testing / tooltips. */
export function columnDate(axis: TimeAxis, index: number): Date {
  const start = parseStart(axis.start || todayStart());
  const step = fixedStep(axis.unit);
  if (step != null) return addDays(start, index * step);
  if (axis.unit === 'quarter') return addMonths(new Date(start.getFullYear(), Math.floor(start.getMonth() / 3) * 3, 1), index * 3);
  return addMonths(new Date(start.getFullYear(), start.getMonth(), 1), index);
}

function buildColumn(axis: TimeAxis, index: number): TimeColumn {
  const date = columnDate(axis, index);
  const year = date.getFullYear();
  const month = date.getMonth();

  switch (axis.unit) {
    case 'day': {
      const label = String(date.getDate());
      return {
        index, date, label,
        title: `${MONTHS[month]} ${date.getDate()}, ${year}`,
        groupKey: `${year}-${pad2(month + 1)}`,
        groupLabel: MONTHS[month]!,
        groupSubLabel: String(year),
      };
    }
    case 'week': {
      const w = isoWeek(date);
      return {
        index, date, label: `W${w}`,
        title: `Week ${w}, ${year}`,
        groupKey: `${year}-${pad2(month + 1)}`,
        groupLabel: MONTHS[month]!,
        groupSubLabel: String(year),
      };
    }
    case 'sprint': {
      const w1 = isoWeek(date);
      const w2 = isoWeek(addDays(date, 7));
      return {
        index, date, label: `W${w1}–${w2}`,
        title: `Weeks ${w1}–${w2}, ${year}`,
        groupKey: `${year}-${pad2(month + 1)}`,
        groupLabel: MONTHS[month]!,
        groupSubLabel: String(year),
      };
    }
    case 'quarter': {
      const q = Math.floor(month / 3) + 1;
      return {
        index, date, label: `Q${q}`,
        title: `Q${q} ${year}`,
        groupKey: String(year),
        groupLabel: String(year),
      };
    }
    case 'month':
    default: {
      return {
        index, date, label: MONTHS[month]!,
        title: `${MONTHS[month]} ${year}`,
        groupKey: String(year),
        groupLabel: String(year),
      };
    }
  }
}

/** Resolve a `TimeAxis` + content extent into concrete columns. `contentEnd`
 *  is the largest item end (unit index); the axis is padded past it so there's
 *  room to drag, unless `axis.count` pins an explicit count. */
export function buildTimeScale(axis: TimeAxis, contentEnd: number): TimeScale {
  const resolved: TimeAxis = { ...axis, start: axis.start || todayStart() };
  const count = Math.max(
    1,
    resolved.count ?? Math.max(MIN_COLUMNS, contentEnd + COLUMN_BUFFER),
  );
  const columns: TimeColumn[] = [];
  for (let i = 0; i < count; i++) columns.push(buildColumn(resolved, i));
  return { unit: resolved.unit, count, columns };
}

/** Contiguous header groups (merged top-band cells) derived from columns. */
export interface HeaderGroup {
  key: string;
  label: string;
  subLabel?: string;
  /** First column index in the group. */
  startIndex: number;
  /** Number of columns spanned. */
  span: number;
  /** Whether the super-period (e.g. year) changed at this group — header can
   *  use this to decide when to show `subLabel`. */
  showSub: boolean;
}

export function headerGroups(scale: TimeScale): HeaderGroup[] {
  const groups: HeaderGroup[] = [];
  let prevSub: string | undefined;
  for (const col of scale.columns) {
    const last = groups[groups.length - 1];
    if (last && last.key === col.groupKey) {
      last.span++;
    } else {
      const showSub = col.groupSubLabel != null && col.groupSubLabel !== prevSub;
      groups.push({
        key: col.groupKey,
        label: col.groupLabel,
        subLabel: col.groupSubLabel,
        startIndex: col.index,
        span: 1,
        showSub,
      });
      if (col.groupSubLabel != null) prevSub = col.groupSubLabel;
    }
  }
  return groups;
}
