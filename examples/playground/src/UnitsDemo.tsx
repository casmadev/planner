import { useState } from 'react';
import { CasmaPlanner } from '@casmadev/planner';
import type { TimeUnit } from '@casmadev/planner';
import { buildSampleData } from './sampleData';
import { DemoNav } from './DemoNav';

const UNITS: TimeUnit[] = ['day', 'week', 'sprint', 'month', 'quarter'];

/** Same data, switchable time-axis granularity. */
export default function UnitsDemo() {
  const [unit, setUnit] = useState<TimeUnit>('sprint');
  return (
    <CasmaPlanner
      defaultData={buildSampleData()}
      timeAxis={{ unit, start: '2026-07' }}
      slots={{
        topCenter: <DemoNav />,
        topRight: (
          <div className="demo-toolbar">
            <label>Unit</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value as TimeUnit)}>
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        ),
      }}
    />
  );
}
