import { useState } from 'react';
import { CasmaPlanner } from '@casmadev/planner';
import { buildSampleData } from './sampleData';
import { DemoNav } from './DemoNav';

/** Logs item/row lifecycle callbacks into a slot panel. Try dragging a bar,
 *  resizing it, or drag-creating a new one on an empty row body. */
export default function CallbacksDemo() {
  const [log, setLog] = useState<string[]>([]);
  const push = (line: string) =>
    setLog((prev) => [`${new Date().toLocaleTimeString()}  ${line}`, ...prev].slice(0, 40));

  return (
    <CasmaPlanner
      defaultData={buildSampleData()}
      timeAxis={{ unit: 'sprint', start: '2026-07' }}
      editable
      onItemMoveEnd={(item, row) => push(`move end · ${row.label} / ${item.label} → ${item.start}`)}
      onItemResize={(item) => push(`resize · ${item.label} span=${item.span}`)}
      onItemAdd={(item, row) => push(`add · ${row.label} / ${item.label}`)}
      onItemSelect={(item) => push(`select · ${item.label}`)}
      onRowReorder={(order) => push(`reorder · ${order.join(', ')}`)}
      slots={{
        topCenter: <DemoNav />,
        bottomLeft: (
          <div className="demo-toolbar" style={{ display: 'block' }}>
            <div style={{ marginBottom: 6, fontWeight: 700 }}>Event log</div>
            <div className="demo-log">
              {log.length === 0 ? (
                <div className="demo-log__line">Drag, resize or create a bar…</div>
              ) : (
                log.map((l, i) => (
                  <div key={i} className="demo-log__line">
                    {l}
                  </div>
                ))
              )}
            </div>
          </div>
        ),
      }}
    />
  );
}
