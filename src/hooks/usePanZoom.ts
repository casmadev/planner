import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, RefObject, SetStateAction } from 'react';
import type { Viewport } from '../types';
import { UNIT_WIDTH_MAX, UNIT_WIDTH_MIN } from '../constants';

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

interface PanZoomOptions {
  viewportRef: RefObject<HTMLDivElement>;
  /** Kept current by the caller so the listener reads fresh zoom. */
  unitWidthRef: MutableRefObject<number>;
  setViewport: Dispatch<SetStateAction<Viewport>>;
}

/**
 * Wheel-to-zoom (anchored on the cursor) + middle-button drag-to-pan, bound to
 * the scrolling viewport element. Mirrors the proof-of-concept gestures:
 *  - plain vertical wheel zooms; Shift+wheel keeps native horizontal scroll.
 *  - middle-button drag pans both axes.
 */
export function usePanZoom({ viewportRef, unitWidthRef, setViewport }: PanZoomOptions) {
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (e.shiftKey) return; // let the browser scroll horizontally
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const ax = e.clientX - rect.left;
      const contentX = el.scrollLeft + ax;
      const cur = unitWidthRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      const next = clamp(Math.round(cur * factor), UNIT_WIDTH_MIN, UNIT_WIDTH_MAX);
      if (next === cur) return;
      const ratio = next / cur;
      unitWidthRef.current = next;
      setViewport({ unitWidth: next });
      // Re-anchor the column under the cursor after the new width lays out.
      requestAnimationFrame(() => {
        el.scrollLeft = contentX * ratio - ax;
      });
    };

    let pan: { x: number; y: number; sl: number; st: number; id: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 1) return; // middle button only
      e.preventDefault();
      pan = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop, id: e.pointerId };
      el.setPointerCapture(e.pointerId);
      el.classList.add('cp-panning');
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!pan || e.pointerId !== pan.id) return;
      el.scrollLeft = pan.sl - (e.clientX - pan.x);
      el.scrollTop = pan.st - (e.clientY - pan.y);
    };
    const endPan = (e: PointerEvent) => {
      if (!pan) return;
      try {
        el.releasePointerCapture(pan.id);
      } catch {
        /* noop */
      }
      pan = null;
      el.classList.remove('cp-panning');
      void e;
    };
    const onAuxClick = (e: MouseEvent) => {
      if (e.button === 1) e.preventDefault();
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', endPan);
    el.addEventListener('pointercancel', endPan);
    el.addEventListener('auxclick', onAuxClick);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', endPan);
      el.removeEventListener('pointercancel', endPan);
      el.removeEventListener('auxclick', onAuxClick);
    };
  }, [viewportRef, unitWidthRef, setViewport]);
}
