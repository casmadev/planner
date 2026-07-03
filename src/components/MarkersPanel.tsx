import type { PanelContentProps } from '../types';
import { useCasmaPlanner } from '../context';
import { placeMarkers } from '../geometry/layout';
import { MarkerSymbol } from './MarkerSymbol';
import { composeClassNames } from '../utils/classNames';

/** Built-in side-panel content: every row's and item's markers aggregated
 *  into a single chronological list. Hovering highlights the marker + row;
 *  clicking scrolls the row into view. */
export function MarkersPanel({ messages }: PanelContentProps) {
  const { data, scale, setHighlightRowId, scrollRowIntoView } = useCasmaPlanner();

  const entries = placeMarkers(data)
    .placements.slice()
    .sort((a, b) => a.at - b.at || a.row.label.localeCompare(b.row.label));

  if (!entries.length) {
    return <div className="cp-marker-list__empty">{messages.panels.noMarkers}</div>;
  }

  return (
    <div className="cp-marker-list">
      {entries.map((pl) => {
        const col = scale.columns[Math.min(pl.at, scale.columns.length - 1)];
        const Content =
          typeof pl.marker.content === 'string' ? null : pl.marker.content;
        return (
          <div
            key={pl.id}
            className={composeClassNames(
              'cp-marker-list__item',
              pl.marker.extraClassNames,
            )}
            style={{ ['--cp-marker-color' as string]: pl.color } as React.CSSProperties}
            onMouseEnter={() => setHighlightRowId(pl.row.id)}
            onMouseLeave={() => setHighlightRowId(null)}
            onClick={() => scrollRowIntoView(pl.row.id)}
          >
            <MarkerSymbol icon={pl.marker.icon} />
            <span className="cp-marker-list__text">
              <span className="cp-marker-list__name">
                {Content ? (
                  <Content
                    marker={pl.marker}
                    row={pl.row}
                    item={pl.item}
                    messages={messages}
                  />
                ) : (
                  (pl.marker.content as string)
                )}
              </span>
              <span className="cp-marker-list__date">{col?.title ?? ''}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
