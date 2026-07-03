import { CasmaPlanner, addMarker } from '@casmadev/planner';
import type { MarkerContentProps, PanelContentProps } from '@casmadev/planner';
import { buildSampleData } from './sampleData';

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

/** Rich marker content: any component works, in the pill and the panel. */
function ReleaseContent({ marker }: MarkerContentProps) {
  void marker;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4 }}>
      <strong>v2.0</strong>
      <span style={{ fontWeight: 500, color: '#7a7f90' }}>GA release</span>
    </span>
  );
}

function buildData() {
  // A component-content marker pinned to an absolute column via `at`.
  return addMarker(buildSampleData(), 'design', {
    id: 'm-v2',
    content: ReleaseContent,
    at: 16,
    icon: 'circle',
    color: '#7a5cf0',
  });
}

/** Configurable layout: markers moved to the RIGHT, a custom collapsible
 *  panel on the LEFT. Both are resizable + collapsible. */
export default function PanelsDemo() {
  return (
    <CasmaPlanner
      defaultData={buildData()}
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
        { id: 'markers', side: 'right', content: 'markers', width: 220 },
      ]}
    />
  );
}
