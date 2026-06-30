import {
  CasmaPlanner,
  addItem,
  addRow,
  createItem,
  createRow,
  emptyData,
  useCasmaPlanner,
} from '@casmadev/planner';
import type { PanelContentProps, PlannerData } from '@casmadev/planner';
import { DemoNav } from './DemoNav';

function buildTypedData(): PlannerData {
  const rows: Array<{ id: string; label: string; color: string; type: string; tasks: Array<[string, number, number]> }> = [
    { id: 'p-web', label: 'Web App', color: '#6aa9f4', type: 'project', tasks: [['Checkout v2', 0, 2], ['Search revamp', 2, 2]] },
    { id: 'p-api', label: 'Public API', color: '#f4a259', type: 'project', tasks: [['Rate limiting', 1, 1], ['Webhooks', 2, 2]] },
    { id: 't-fe', label: 'Frontend Guild', color: '#5ed18a', type: 'team', tasks: [['Capacity', 0, 4]] },
    { id: 't-be', label: 'Backend Guild', color: '#c08bf4', type: 'team', tasks: [['Capacity', 0, 4]] },
  ];
  let data = emptyData;
  for (const r of rows) {
    data = addRow(data, createRow(r.id, { label: r.label, color: r.color, type: r.type }));
    r.tasks.forEach((t, i) =>
      (data = addItem(data, r.id, createItem(`${r.id}-${i}`, t[1], t[2], { label: t[0] }))),
    );
  }
  return data;
}

/** Side panel that lists the distinct row `type`s present in the planner. */
function TypesLegend({ messages }: PanelContentProps) {
  void messages;
  const { data } = useCasmaPlanner();
  const types = Array.from(
    new Map(
      Object.values(data.rows).map((r) => [r.type ?? 'untyped', r.color]),
    ).entries(),
  );
  return (
    <div className="demo-legend">
      {types.map(([type, color]) => (
        <div key={type} className="demo-legend__item">
          <span className="demo-legend__swatch" style={{ background: color }} />
          {type}
        </div>
      ))}
    </div>
  );
}

/** Generic typed rows: 'project' and 'team' lanes coexist; a custom panel reads
 *  the live data via the context hook. */
export default function TypedRowsDemo() {
  return (
    <CasmaPlanner
      defaultData={buildTypedData()}
      timeAxis={{ unit: 'sprint', start: '2026-07' }}
      editable
      panels={[
        { id: 'types', side: 'left', title: 'Row types', content: TypesLegend, width: 170 },
        { id: 'ms', side: 'right', content: 'milestones' },
      ]}
      slots={{ topCenter: <DemoNav /> }}
    />
  );
}
