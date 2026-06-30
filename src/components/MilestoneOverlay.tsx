import type { MilestonePlacement, RowInfo } from '../geometry/layout';
import { MS_PAD_TOP, MS_PILL_H, MS_ROW_H } from '../constants';

interface MilestoneOverlayProps {
  placements: MilestonePlacement[];
  rowY: Record<string, number>;
  rowInfos: Record<string, RowInfo>;
  unitWidth: number;
  highlightRowId: string | null;
  onHover: (rowId: string | null) => void;
  onActivate: (rowId: string) => void;
}

/** On-timeline milestone markers: a right-aligned pill at the column position
 *  plus a connector line down to the owning row's block. */
export function MilestoneOverlay({
  placements,
  rowY,
  rowInfos,
  unitWidth,
  highlightRowId,
  onHover,
  onActivate,
}: MilestoneOverlayProps) {
  return (
    <div className="cp-ms-overlay">
      {placements.map((pl) => {
        const x = pl.at * unitWidth;
        const pillTop = MS_PAD_TOP + pl.stack * MS_ROW_H;
        const lineStart = pillTop + MS_PILL_H / 2;
        const lineEnd = (rowY[pl.rowId] ?? 0) + (rowInfos[pl.rowId]?.height ?? 0);
        const lineH = Math.max(0, lineEnd - lineStart);
        const hl = highlightRowId === pl.rowId;
        return (
          <div
            key={pl.id}
            className={`cp-ms${hl ? ' cp-ms--hl' : ''}`}
            style={
              {
                left: x,
                top: pillTop,
                ['--cp-ms-color' as string]: pl.color,
              } as React.CSSProperties
            }
            title={pl.label}
            onMouseEnter={() => onHover(pl.rowId)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onActivate(pl.rowId)}
          >
            <div className="cp-ms__pill">
              <span className="cp-ms__diamond" />
              <span className="cp-ms__name">{pl.label}</span>
            </div>
            <div className="cp-ms__line" style={{ height: lineH }} />
          </div>
        );
      })}
    </div>
  );
}
