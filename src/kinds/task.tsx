import type { ItemKind, ItemRenderProps } from '../types';
import { textOn } from '../geometry/color';

/** Default render component for task bars. Fills the positioned wrapper the
 *  row provides; geometry (left/top/width) is owned by the row layout. */
export function TaskBar({
  item,
  color,
  editable,
  className,
  onMoveStart,
  onResizeStart,
  onSelect,
}: ItemRenderProps) {
  const interactive = editable && !item.locked;
  return (
    <div
      className={className}
      style={{ background: color, color: textOn(color) }}
      title={item.label}
      onPointerDown={interactive ? (e) => onMoveStart(e) : undefined}
      onClick={!editable ? onSelect : undefined}
    >
      {interactive && (
        <span
          className="cp-item__handle cp-item__handle--start"
          onPointerDown={(e) => onResizeStart(e, 'start')}
        />
      )}
      <span className="cp-item__label">{item.label}</span>
      {interactive && (
        <span
          className="cp-item__handle cp-item__handle--end"
          onPointerDown={(e) => onResizeStart(e, 'end')}
        />
      )}
    </div>
  );
}

export function TaskIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden focusable={false}>
      <rect x="2" y="6" width="16" height="8" rx="2" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

/** Default task item kind. */
export const taskKind: ItemKind = {
  type: 'task',
  defaultSpan: 1,
  create: (id, _rowId, start, span) => ({
    id,
    kind: 'task',
    label: 'New task',
    start,
    span,
  }),
  Component: TaskBar,
  toolButton: {
    toolId: 'task',
    icon: <TaskIcon />,
    label: (m) => m.toolbar.addTask,
  },
};
