import { useCallback } from 'react';
import type React from 'react';
import { DRAG_THRESHOLD_PX } from '../constants';
import { clamp, findItem, type DragController } from './dragController';

/** Move + resize gestures for item bars. Returns begin-handlers the item kind
 *  wires onto its root / edge handles. */
export function useItemDrag(ctrl: DragController) {
  const beginMove = useCallback(
    (e: React.PointerEvent<HTMLElement>, rowId: string, itemId: string) => {
      const item = findItem(ctrl.dataRef.current, rowId, itemId);
      if (!item || item.locked) return;
      e.preventDefault();
      e.stopPropagation();
      const origStart = item.start;
      const startX = e.clientX;
      let moved = false;
      let raf = false;
      ctrl.applyItemPatch(rowId, itemId, {}, 'moveStart');

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        if (Math.abs(dx) > DRAG_THRESHOLD_PX) moved = true;
        if (raf) return;
        raf = true;
        requestAnimationFrame(() => {
          raf = false;
          const cur = findItem(ctrl.dataRef.current, rowId, itemId);
          if (!cur) return;
          const n = ctrl.columnCountRef.current;
          const steps = Math.round(dx / ctrl.unitWidthRef.current);
          const start = clamp(origStart + steps, 0, Math.max(0, n - cur.span));
          if (start !== cur.start) ctrl.applyItemPatch(rowId, itemId, { start }, 'move');
        });
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        ctrl.applyItemPatch(rowId, itemId, {}, 'moveEnd');
        if (!moved) ctrl.selectItem(rowId, itemId);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [ctrl],
  );

  const beginResize = useCallback(
    (
      e: React.PointerEvent<HTMLElement>,
      rowId: string,
      itemId: string,
      edge: 'start' | 'end',
    ) => {
      const item = findItem(ctrl.dataRef.current, rowId, itemId);
      if (!item || item.locked) return;
      e.preventDefault();
      e.stopPropagation();
      const origStart = item.start;
      const origSpan = item.span;
      const startX = e.clientX;
      let raf = false;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        if (raf) return;
        raf = true;
        requestAnimationFrame(() => {
          raf = false;
          const n = ctrl.columnCountRef.current;
          const steps = Math.round(dx / ctrl.unitWidthRef.current);
          if (edge === 'end') {
            const span = clamp(origSpan + steps, 1, n - origStart);
            ctrl.applyItemPatch(rowId, itemId, { span }, 'resize');
          } else {
            const start = clamp(origStart + steps, 0, origStart + origSpan - 1);
            const span = origStart + origSpan - start;
            ctrl.applyItemPatch(rowId, itemId, { start, span }, 'resize');
          }
        });
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        ctrl.applyItemPatch(rowId, itemId, {}, 'moveEnd');
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [ctrl],
  );

  return { beginMove, beginResize };
}
