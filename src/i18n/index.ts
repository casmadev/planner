import type { DeepPartial } from '../types';

export interface Messages {
  toolbar: {
    addRow: string;
    addTask: string;
    edit: string;
    done: string;
  };
  panels: {
    milestones: string;
    noMilestones: string;
  };
  units: {
    day: string;
    week: string;
    sprint: string;
    month: string;
    quarter: string;
  };
  aria: {
    timeline: string;
    zoomIn: string;
    zoomOut: string;
    zoomReset: string;
    collapsePanel: string;
    expandPanel: string;
    resizePanel: string;
  };
  hints: {
    emptyTimeline: string;
  };
}

export const defaultMessages: Messages = {
  toolbar: {
    addRow: 'Add row',
    addTask: 'Add task',
    edit: 'Edit',
    done: 'Done',
  },
  panels: {
    milestones: 'Milestones',
    noMilestones: 'No milestones yet.',
  },
  units: {
    day: 'Day',
    week: 'Week',
    sprint: 'Sprint',
    month: 'Month',
    quarter: 'Quarter',
  },
  aria: {
    timeline: 'Planner timeline',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    zoomReset: 'Reset zoom to 100%',
    collapsePanel: 'Collapse panel',
    expandPanel: 'Expand panel',
    resizePanel: 'Resize panel',
  },
  hints: {
    emptyTimeline: 'No rows yet. Add a row to start planning.',
  },
};

export function mergeMessages(
  base: Messages,
  override?: DeepPartial<Messages>,
): Messages {
  if (!override) return base;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base) as Array<keyof Messages>) {
    const baseSection = base[key];
    const overrideSection = override[key];
    if (overrideSection && typeof baseSection === 'object') {
      out[key] = { ...baseSection, ...overrideSection };
    }
  }
  return out as unknown as Messages;
}
