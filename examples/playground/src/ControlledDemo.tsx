import { useState } from 'react';
import {
  CasmaPlanner,
  addRow,
  createItem,
  createRow,
  ROW_PALETTE,
} from '@casmadev/planner';
import type { PlannerData } from '@casmadev/planner';
import { buildSampleData } from './sampleData';
import { DemoNav } from './DemoNav';

/** Fully controlled: `data` + `onDataChange` are owned by this component, so
 *  external buttons can mutate the same state the planner edits. */
export default function ControlledDemo() {
  const [data, setData] = useState<PlannerData>(() => buildSampleData());

  const addExternalRow = () => {
    const id = `ext-${data.order.length}`;
    const color = ROW_PALETTE[data.order.length % ROW_PALETTE.length]!;
    const row = createRow(id, { label: `External row ${data.order.length}`, color });
    row.items = [createItem(`${id}-t`, 0, 2, { label: 'Seeded task' })];
    setData((prev) => addRow(prev, row));
  };

  return (
    <CasmaPlanner
      data={data}
      onDataChange={setData}
      timeAxis={{ unit: 'sprint', start: '2026-07' }}
      editable
      slots={{
        topCenter: <DemoNav />,
        topRight: (
          <div className="demo-toolbar">
            <span>{data.order.length} rows</span>
            <button onClick={addExternalRow}>+ Add row externally</button>
          </div>
        ),
      }}
    />
  );
}
