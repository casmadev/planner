import type { PanelContentProps } from '../types';
import { useCasmaPlanner } from '../context';
import { getOrderedRows, rowEnd } from '../state/selectors';

/** Built-in side-panel content: every row's milestones aggregated into a
 *  single chronological list. Hovering highlights the marker + row; clicking
 *  scrolls the row into view. */
export function MilestonesPanel({ messages }: PanelContentProps) {
  const { data, scale, setHighlightRowId, scrollRowIntoView } = useCasmaPlanner();

  const items = getOrderedRows(data)
    .flatMap((row) =>
      (row.milestones ?? []).map((ms) => ({
        ms,
        row,
        at: ms.at ?? rowEnd(row),
      })),
    )
    .sort((a, b) => a.at - b.at || a.row.label.localeCompare(b.row.label));

  if (!items.length) {
    return <div className="cp-ms-list__empty">{messages.panels.noMilestones}</div>;
  }

  return (
    <div className="cp-ms-list">
      {items.map(({ ms, row, at }) => {
        const col = scale.columns[Math.min(at, scale.columns.length - 1)];
        return (
          <div
            key={ms.id}
            className="cp-ms-list__item"
            onMouseEnter={() => setHighlightRowId(row.id)}
            onMouseLeave={() => setHighlightRowId(null)}
            onClick={() => scrollRowIntoView(row.id)}
          >
            <span
              className="cp-ms-list__dot"
              style={{ background: ms.color ?? row.color }}
            />
            <span className="cp-ms-list__text">
              <span className="cp-ms-list__name">{ms.label}</span>
              <span className="cp-ms-list__date">{col?.title ?? ''}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
