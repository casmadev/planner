import { CasmaPlanner } from '@casmadev/planner';
import type { PanelContentProps } from '@casmadev/planner';
import { buildSampleData } from './sampleData';
import { DemoNav } from './DemoNav';

function FiltersPanel({ messages }: PanelContentProps) {
  void messages;
  return (
    <div className="demo-legend">
      <strong style={{ fontSize: 12 }}>Custom panel</strong>
      <p style={{ fontSize: 12, color: '#5a6072', margin: 0 }}>
        Any React content can live in a panel. Panels collapse with the chevron
        and resize by dragging the inner edge.
      </p>
      <label className="demo-legend__item">
        <input type="checkbox" defaultChecked /> Show completed
      </label>
      <label className="demo-legend__item">
        <input type="checkbox" /> Only my rows
      </label>
    </div>
  );
}

/** Configurable layout: milestones moved to the RIGHT, a custom collapsible
 *  panel on the LEFT. Both are resizable + collapsible. */
export default function PanelsDemo() {
  return (
    <CasmaPlanner
      defaultData={buildSampleData()}
      timeAxis={{ unit: 'sprint', start: '2026-07' }}
      panels={[
        {
          id: 'filters',
          side: 'left',
          title: 'Filters',
          content: FiltersPanel,
          width: 220,
          defaultCollapsed: false,
        },
        { id: 'ms', side: 'right', content: 'milestones', width: 220 },
      ]}
      slots={{ topCenter: <DemoNav /> }}
    />
  );
}
