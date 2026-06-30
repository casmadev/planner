import type { TimeScale } from '../types';
import { headerGroups } from '../geometry/timeScale';

interface TimeHeaderProps {
  scale: TimeScale;
  unitWidth: number;
}

/** Sticky two-row header: a merged top band (month / year groups) over a
 *  per-column label row. */
export function TimeHeader({ scale, unitWidth }: TimeHeaderProps) {
  const groups = headerGroups(scale);
  const laneW = scale.count * unitWidth;
  return (
    <div className="cp-head" style={{ width: laneW }}>
      <div className="cp-head__groups">
        {groups.map((g) => (
          <div
            key={g.key}
            className="cp-head__group"
            style={{ width: g.span * unitWidth }}
          >
            <span className="cp-head__group-label">{g.label}</span>
            {g.showSub && g.subLabel ? (
              <span className="cp-head__group-sub">{g.subLabel}</span>
            ) : null}
          </div>
        ))}
      </div>
      <div className="cp-head__cols">
        {scale.columns.map((c) => (
          <div
            key={c.index}
            className="cp-head__col"
            style={{ width: unitWidth }}
            title={c.title}
          >
            {c.label}
          </div>
        ))}
      </div>
    </div>
  );
}
