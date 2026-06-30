import type { ItemKind, ItemRenderProps } from '../types';

/** Render component for a milestone item — a diamond marker plus a label.
 *  This is an alternative to row-level milestones: place a milestone *as an
 *  item* on a row when you want it to participate in the bar layout. */
export function MilestoneBar({
  item,
  color,
  editable,
  className,
  onMoveStart,
  onSelect,
}: ItemRenderProps) {
  const interactive = editable && !item.locked;
  return (
    <div
      className={`${className} cp-item--milestone`}
      title={item.label}
      onPointerDown={interactive ? (e) => onMoveStart(e) : undefined}
      onClick={!editable ? onSelect : undefined}
    >
      <span className="cp-item__diamond" style={{ background: color }} />
      <span className="cp-item__label cp-item__label--milestone">{item.label}</span>
    </div>
  );
}

export function MilestoneIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden focusable={false}>
      <rect x="6" y="6" width="8" height="8" transform="rotate(45 10 10)" fill="currentColor" />
    </svg>
  );
}

export const milestoneKind: ItemKind = {
  type: 'milestone',
  defaultSpan: 1,
  create: (id, _rowId, start) => ({
    id,
    kind: 'milestone',
    label: 'Milestone',
    start,
    span: 1,
  }),
  Component: MilestoneBar,
  toolButton: {
    toolId: 'milestone',
    icon: <MilestoneIcon />,
    label: () => 'Milestone',
  },
};
