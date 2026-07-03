import type React from 'react';
import type { Item, ItemKind, Messages, Row } from '../types';
import { BAR_H, INNER_PAD, ROW_GAP } from '../constants';
import { composeClassNames } from '../utils/classNames';

interface ItemBarProps {
  item: Item;
  row: Row;
  kind: ItemKind<any>;
  /** Item lane within the row block. */
  lane: number;
  /** Row's first column (offset so bars are relative to the block). */
  offsetA: number;
  unitWidth: number;
  editable: boolean;
  selected: boolean;
  messages: Messages;
  beginMove: (e: React.PointerEvent<HTMLElement>, rowId: string, itemId: string) => void;
  beginResize: (
    e: React.PointerEvent<HTMLElement>,
    rowId: string,
    itemId: string,
    edge: 'start' | 'end',
  ) => void;
  onSelect: () => void;
  patch: (next: Partial<Item>) => void;
}

/** Positions an item within its row block and delegates visuals to the item
 *  kind's component. Geometry lives here; the kind only renders content. */
export function ItemBar({
  item,
  row,
  kind,
  lane,
  offsetA,
  unitWidth,
  editable,
  selected,
  messages,
  beginMove,
  beginResize,
  onSelect,
  patch,
}: ItemBarProps) {
  const color = item.color ?? row.color;
  const left = (item.start - offsetA) * unitWidth + 2;
  const top = INNER_PAD + lane * (BAR_H + ROW_GAP);
  const width = item.span * unitWidth - 4;

  const className = composeClassNames(
    `cp-item${selected ? ' cp-item--selected' : ''}${
      item.locked ? ' cp-item--locked' : ''
    }`,
    item.extraClassNames,
  );

  const Component = kind.Component;
  return (
    <div
      className="cp-item-wrap"
      style={{ left, top, width, height: BAR_H }}
      data-item-id={item.id}
    >
      <Component
        item={item}
        row={row}
        selected={selected}
        color={color}
        editable={editable}
        messages={messages}
        className={className}
        onMoveStart={(e) => beginMove(e, row.id, item.id)}
        onResizeStart={(e, edge) => beginResize(e, row.id, item.id, edge)}
        onSelect={onSelect}
        patch={patch}
      />
    </div>
  );
}
