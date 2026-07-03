import type { MarkerPlacement, RowInfo } from '../geometry/layout';
import type { Messages } from '../i18n';
import { MARKER_PAD_TOP, MARKER_PILL_H, MARKER_ROW_H } from '../constants';
import { MarkerSymbol } from './MarkerSymbol';
import { composeClassNames } from '../utils/classNames';

interface MarkerOverlayProps {
  placements: MarkerPlacement[];
  rowY: Record<string, number>;
  rowInfos: Record<string, RowInfo>;
  unitWidth: number;
  messages: Messages;
  highlightRowId: string | null;
  onHover: (rowId: string | null) => void;
  onActivate: (rowId: string) => void;
}

/** On-timeline markers: a right-aligned pill at the column position plus a
 *  connector line down to the owning row's block. The marker color drives the
 *  pill border, the line and the symbol. */
export function MarkerOverlay({
  placements,
  rowY,
  rowInfos,
  unitWidth,
  messages,
  highlightRowId,
  onHover,
  onActivate,
}: MarkerOverlayProps) {
  return (
    <div className="cp-marker-overlay">
      {placements.map((pl) => {
        const rowId = pl.row.id;
        const x = pl.at * unitWidth;
        const pillTop = MARKER_PAD_TOP + pl.stack * MARKER_ROW_H;
        const lineStart = pillTop + MARKER_PILL_H / 2;
        const lineEnd = (rowY[rowId] ?? 0) + (rowInfos[rowId]?.height ?? 0);
        const lineH = Math.max(0, lineEnd - lineStart);
        const hl = highlightRowId === rowId;
        const text =
          typeof pl.marker.content === 'string' ? pl.marker.content : undefined;
        const Content = typeof pl.marker.content === 'string' ? null : pl.marker.content;
        return (
          <div
            key={pl.id}
            className={composeClassNames(
              `cp-marker${hl ? ' cp-marker--hl' : ''}`,
              pl.marker.extraClassNames,
            )}
            style={
              {
                left: x,
                top: pillTop,
                ['--cp-marker-color' as string]: pl.color,
              } as React.CSSProperties
            }
            title={text}
            onMouseEnter={() => onHover(rowId)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onActivate(rowId)}
          >
            <div className="cp-marker__pill">
              <MarkerSymbol icon={pl.marker.icon} />
              <span className="cp-marker__content">
                {Content ? (
                  <Content
                    marker={pl.marker}
                    row={pl.row}
                    item={pl.item}
                    messages={messages}
                  />
                ) : (
                  text
                )}
              </span>
            </div>
            <div className="cp-marker__line" style={{ height: lineH }} />
          </div>
        );
      })}
    </div>
  );
}
