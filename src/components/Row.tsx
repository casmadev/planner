import { useState } from 'react';
import type React from 'react';
import type { Item, ItemKind, Messages, Row as RowType } from '../types';
import type { RowInfo } from '../geometry/layout';
import { BAR_H, INNER_PAD } from '../constants';
import { tint, textOn } from '../geometry/color';
import { composeClassNames } from '../utils/classNames';
import { ItemBar } from './ItemBar';
import type { CreateRange } from '../hooks/useItemCreationDrag';

interface RowProps {
  row: RowType;
  info: RowInfo;
  top: number;
  unitWidth: number;
  editable: boolean;
  highlighted: boolean;
  selectedItemId: string | null;
  messages: Messages;
  kindFor: (item: Item) => ItemKind<any>;
  beginMove: (e: React.PointerEvent<HTMLElement>, rowId: string, itemId: string) => void;
  beginResize: (
    e: React.PointerEvent<HTMLElement>,
    rowId: string,
    itemId: string,
    edge: 'start' | 'end',
  ) => void;
  beginRowMove: (e: React.PointerEvent<HTMLElement>, rowId: string) => void;
  beginCreate: (
    e: React.PointerEvent<HTMLElement>,
    rowId: string,
    onPreview?: (range: CreateRange | null) => void,
  ) => void;
  selectItem: (rowId: string, itemId: string) => void;
  patchItem: (rowId: string, itemId: string, patch: Partial<Item>) => void;
}

export function Row({
  row,
  info,
  top,
  unitWidth,
  editable,
  highlighted,
  selectedItemId,
  messages,
  kindFor,
  beginMove,
  beginResize,
  beginRowMove,
  beginCreate,
  selectItem,
  patchItem,
}: RowProps) {
  const [preview, setPreview] = useState<CreateRange | null>(null);

  const left = info.a * unitWidth;
  const width = Math.max((info.b - info.a) * unitWidth, unitWidth);
  const span = info.b - info.a;

  return (
    <div
      className={composeClassNames(
        `cp-row${highlighted ? ' cp-row--hl' : ''}`,
        row.extraClassNames,
      )}
      data-row-id={row.id}
      data-row-type={row.type}
      style={{
        left,
        top,
        width,
        height: info.height,
        background: tint(row.color),
        boxShadow: `inset 0 0 0 1.5px ${row.color}`,
      }}
    >
      {/* internal column gridlines */}
      <div className="cp-row__grid" aria-hidden>
        {Array.from({ length: Math.max(0, span - 1) }, (_, i) => (
          <span key={i} className="cp-row__gl" style={{ left: (i + 1) * unitWidth - 1 }} />
        ))}
      </div>

      <div
        className="cp-row__header"
        style={{ background: row.color, color: textOn(row.color) }}
        onPointerDown={
          editable ? (e) => { if (e.button === 0) beginRowMove(e, row.id); } : undefined
        }
      >
        {editable && <span className="cp-row__grip" aria-hidden>⠿</span>}
        <span className="cp-row__name">{row.label}</span>
      </div>

      <div
        className="cp-row__body"
        style={{ height: info.bodyH }}
        onPointerDown={
          editable
            ? (e) => {
                if (e.target === e.currentTarget && e.button === 0) {
                  beginCreate(e, row.id, setPreview);
                }
              }
            : undefined
        }
      >
        {row.items.map((item, i) => (
          <ItemBar
            key={item.id}
            item={item}
            row={row}
            kind={kindFor(item)}
            lane={info.itemLaneOf[i] ?? 0}
            offsetA={info.a}
            unitWidth={unitWidth}
            editable={editable}
            selected={selectedItemId === item.id}
            messages={messages}
            beginMove={beginMove}
            beginResize={beginResize}
            onSelect={() => selectItem(row.id, item.id)}
            patch={(next) => patchItem(row.id, item.id, next)}
          />
        ))}

        {preview && (
          <div
            className="cp-create-preview"
            style={{
              left: (preview.a - info.a) * unitWidth + 2,
              width: (preview.b - preview.a + 1) * unitWidth - 4,
              top: INNER_PAD,
              height: BAR_H,
            }}
          />
        )}
      </div>
    </div>
  );
}
