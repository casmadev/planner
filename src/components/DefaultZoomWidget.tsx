import { useCallback } from 'react';
import { useCasmaPlanner } from '../context';
import {
  UNIT_WIDTH_BASE,
  UNIT_WIDTH_MAX,
  UNIT_WIDTH_MIN,
  ZOOM_STEP,
} from '../constants';

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

/**
 * Default zoom widget (rendered in the `bottomRight` slot). − / + step the
 * column width by 1.2× anchored on the viewport center; the percentage resets
 * to 100%. A pure consumer of `useCasmaPlanner()` — drop it in any slot.
 */
export function DefaultZoomWidget() {
  const { viewport, setViewport, viewportRef, messages } = useCasmaPlanner();

  const setUnitWidth = useCallback(
    (nextRaw: number) => {
      const next = clamp(Math.round(nextRaw), UNIT_WIDTH_MIN, UNIT_WIDTH_MAX);
      const cur = viewport.unitWidth;
      if (next === cur) return;
      const el = viewportRef.current;
      let ax = 0;
      let contentX = 0;
      if (el) {
        const rect = el.getBoundingClientRect();
        ax = rect.width / 2;
        contentX = el.scrollLeft + ax;
      }
      const ratio = next / cur;
      setViewport({ unitWidth: next });
      if (el) requestAnimationFrame(() => { el.scrollLeft = contentX * ratio - ax; });
    },
    [viewport.unitWidth, setViewport, viewportRef],
  );

  const pct = Math.round((viewport.unitWidth / UNIT_WIDTH_BASE) * 100);

  return (
    <div className="cp-zoom" role="group" aria-label={`${pct}%`}>
      <button
        type="button"
        className="cp-zoom__btn"
        onClick={() => setUnitWidth(viewport.unitWidth / ZOOM_STEP)}
        aria-label={messages.aria.zoomOut}
      >
        −
      </button>
      <button
        type="button"
        className="cp-zoom__pct"
        onClick={() => setUnitWidth(UNIT_WIDTH_BASE)}
        aria-label={messages.aria.zoomReset}
      >
        {pct}%
      </button>
      <button
        type="button"
        className="cp-zoom__btn"
        onClick={() => setUnitWidth(viewport.unitWidth * ZOOM_STEP)}
        aria-label={messages.aria.zoomIn}
      >
        +
      </button>
    </div>
  );
}
