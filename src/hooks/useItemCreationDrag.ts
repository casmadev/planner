import { useCallback } from 'react';
import type React from 'react';
import { clamp, type DragController } from './dragController';

/** Inclusive column range previewed while drag-creating. */
export interface CreateRange {
  a: number;
  b: number;
}

/** Drag across an empty row body to create a new item spanning the swept
 *  columns. `onPreview` lets the caller render a live preview rectangle. */
export function useItemCreationDrag(ctrl: DragController) {
  const beginCreate = useCallback(
    (
      e: React.PointerEvent<HTMLElement>,
      rowId: string,
      onPreview?: (range: CreateRange | null) => void,
    ) => {
      const canvas = ctrl.canvasRef.current;
      if (!canvas) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const n = ctrl.columnCountRef.current;
      const uw = ctrl.unitWidthRef.current;
      const s0 = clamp(Math.floor((e.clientX - rect.left) / uw), 0, n - 1);
      let a = s0;
      let b = s0;
      onPreview?.({ a, b });

      const onMove = (ev: PointerEvent) => {
        const cur = clamp(Math.floor((ev.clientX - rect.left) / uw), 0, n - 1);
        a = Math.min(s0, cur);
        b = Math.max(s0, cur);
        onPreview?.({ a, b });
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        onPreview?.(null);
        ctrl.createItem(rowId, a, b - a + 1);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    },
    [ctrl],
  );

  return { beginCreate };
}
