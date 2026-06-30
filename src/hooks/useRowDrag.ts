import { useCallback } from 'react';
import type React from 'react';
import { DRAG_THRESHOLD_PX } from '../constants';
import { clamp, type DragController } from './dragController';
import { rowEnd, rowStart } from '../state/selectors';

/** Drag a whole row block: slide all its items horizontally, and reorder it
 *  vertically among the other rows by pointer position. */
export function useRowDrag(ctrl: DragController) {
  const beginRowMove = useCallback(
    (e: React.PointerEvent<HTMLElement>, rowId: string) => {
      const row = ctrl.dataRef.current.rows[rowId];
      if (!row) return;
      e.preventDefault();
      const startX = e.clientX;
      const minStart = rowStart(row);
      const maxEnd = rowEnd(row);
      let appliedDelta = 0;
      let moved = false;
      let raf = false;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        if (Math.abs(dx) > DRAG_THRESHOLD_PX) moved = true;
        if (raf) return;
        raf = true;
        requestAnimationFrame(() => {
          raf = false;
          const n = ctrl.columnCountRef.current;
          const target = clamp(
            Math.round(dx / ctrl.unitWidthRef.current),
            -minStart,
            Math.max(0, n - maxEnd),
          );
          if (target !== appliedDelta) {
            ctrl.shiftRow(rowId, target - appliedDelta);
            appliedDelta = target;
          }
          reorder(ev.clientY);
        });
      };

      const reorder = (clientY: number) => {
        const canvas = ctrl.canvasRef.current;
        if (!canvas) return;
        const { rowY, rowInfos } = ctrl.layoutRef.current;
        const y = clientY - canvas.getBoundingClientRect().top;
        const others = ctrl.dataRef.current.order.filter((id) => id !== rowId);
        const sorted = others
          .map((id) => ({
            id,
            midY: (rowY[id] ?? 0) + (rowInfos[id]?.height ?? 0) / 2,
          }))
          .sort((a, b) => a.midY - b.midY);
        let pos = sorted.findIndex((o) => y < o.midY);
        if (pos === -1) pos = sorted.length;
        const newOrder = [
          ...sorted.slice(0, pos).map((o) => o.id),
          rowId,
          ...sorted.slice(pos).map((o) => o.id),
        ];
        const cur = ctrl.dataRef.current.order;
        if (newOrder.some((id, i) => id !== cur[i])) ctrl.reorderRows(newOrder);
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (!moved) ctrl.selectRow(rowId);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [ctrl],
  );

  return { beginRowMove };
}
