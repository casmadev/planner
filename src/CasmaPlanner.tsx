import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  CasmaPlannerProps,
  Item,
  ItemCallbacks,
  ItemKind,
  PanelConfig,
  PlannerContextValue,
  Row,
  RowCallbacks,
  Slots,
  TimeAxis,
} from './types';
import { PlannerContext } from './context';
import { useData } from './hooks/useData';
import { useViewport } from './hooks/useViewport';
import { useMessages } from './hooks/useMessages';
import { usePanZoom } from './hooks/usePanZoom';
import { useItemDrag } from './hooks/useItemDrag';
import { useRowDrag } from './hooks/useRowDrag';
import { useItemCreationDrag } from './hooks/useItemCreationDrag';
import type { DragController, ItemDragPhase } from './hooks/dragController';
import {
  addItem as addItemReducer,
  addRow as addRowReducer,
  deleteItem,
  deleteRow,
  reorderRows as reorderRowsReducer,
  updateItem,
  updateRow,
} from './state/reducer';
import { contentEnd, getOrderedRows } from './state/selectors';
import { buildTimeScale, headerGroups, todayStart } from './geometry/timeScale';
import { computeLayout, type PlannerLayout } from './geometry/layout';
import { defaultItemKinds } from './kinds';
import { TimeHeader } from './components/TimeHeader';
import { Row as RowView } from './components/Row';
import { MarkerOverlay } from './components/MarkerOverlay';
import { SidePanel } from './components/SidePanel';
import { SlotOverlays } from './components/Slots';
import { DefaultZoomWidget } from './components/DefaultZoomWidget';
import { DefaultToolbar } from './components/DefaultToolbar';
import { DefaultEmptyHint } from './components/DefaultEmptyHint';

const fallbackId = (() => {
  let n = 0;
  return () => `cp-${Date.now().toString(36)}-${(n++).toString(36)}`;
})();

const defaultIdGen = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return fallbackId();
};

const DEFAULT_PANELS: PanelConfig[] = [
  { id: 'markers', side: 'left', content: 'markers' },
];

export function CasmaPlanner(props: CasmaPlannerProps) {
  const {
    data: dataProp,
    defaultData,
    onDataChange,
    viewport: viewportProp,
    defaultViewport,
    onViewportChange,
    timeAxis,
    editable = false,
    messages: messagesOverride,
    direction = 'ltr',
    hideUI = false,
    className,
    style,
    background = 'grid',
    generateId: generateIdProp,
    itemKinds: itemKindsProp,
    panels: panelsProp,
    slots,
    // item callbacks
    onItemAdd,
    onItemPatch,
    onItemRemove,
    onItemSelect,
    onItemMoveStart,
    onItemMove,
    onItemMoveEnd,
    onItemResize,
    // row callbacks
    onRowAdd,
    onRowPatch,
    onRowRemove,
    onRowReorder,
  } = props;

  const [data, setData] = useData(dataProp, defaultData, onDataChange);
  const [viewport, setViewport] = useViewport(
    viewportProp,
    defaultViewport,
    onViewportChange,
  );
  const messages = useMessages(messagesOverride);
  const generateId = generateIdProp ?? defaultIdGen;
  const itemKinds: ItemKind<any>[] = itemKindsProp ?? defaultItemKinds;

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [highlightRowId, setHighlightRowId] = useState<string | null>(null);

  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const axis: TimeAxis = useMemo(
    () => ({
      unit: timeAxis?.unit ?? 'sprint',
      start: timeAxis?.start || todayStart(),
      count: timeAxis?.count,
    }),
    [timeAxis?.unit, timeAxis?.start, timeAxis?.count],
  );

  const cEnd = contentEnd(data);
  const scale = useMemo(() => buildTimeScale(axis, cEnd), [axis, cEnd]);
  const layout = useMemo(() => computeLayout(data), [data]);

  /* ---- Refs kept fresh for pointer-driven drags ---- */
  const dataRef = useRef(data);
  dataRef.current = data;
  const unitWidthRef = useRef(viewport.unitWidth);
  unitWidthRef.current = viewport.unitWidth;
  const columnCountRef = useRef(scale.count);
  columnCountRef.current = scale.count;
  const layoutRef = useRef<PlannerLayout>(layout);
  layoutRef.current = layout;

  const callbacksRef = useRef<ItemCallbacks & RowCallbacks>({});
  callbacksRef.current = {
    onItemAdd,
    onItemPatch,
    onItemRemove,
    onItemSelect,
    onItemMoveStart,
    onItemMove,
    onItemMoveEnd,
    onItemResize,
    onRowAdd,
    onRowPatch,
    onRowRemove,
    onRowReorder,
  };

  usePanZoom({ viewportRef, unitWidthRef, setViewport });

  /* ---- Mutators (callback pipeline → single state update) ---- */
  const applyItemPatch = useCallback(
    (rowId: string, itemId: string, patch: Partial<Item>, phase?: ItemDragPhase) => {
      const prev = dataRef.current;
      const row = prev.rows[rowId];
      const item = row?.items.find((it) => it.id === itemId);
      if (!row || !item) return;
      const cb = callbacksRef.current;
      let effective: Partial<Item> = { ...patch };

      const phaseCb =
        phase === 'moveStart' ? cb.onItemMoveStart
        : phase === 'move' ? cb.onItemMove
        : phase === 'moveEnd' ? cb.onItemMoveEnd
        : phase === 'resize' ? cb.onItemResize
        : undefined;
      if (phaseCb) {
        const o = phaseCb({ ...item, ...effective }, row);
        if (o) effective = { ...effective, ...o };
      }
      if (cb.onItemPatch && Object.keys(effective).length) {
        const o = cb.onItemPatch({ ...item, ...effective }, effective, row);
        if (o) effective = { ...effective, ...o };
      }
      if (!Object.keys(effective).length) return;
      setData(updateItem(prev, rowId, itemId, effective));
    },
    [setData],
  );

  const patchItem = useCallback(
    (rowId: string, itemId: string, patch: Partial<Item>) =>
      applyItemPatch(rowId, itemId, patch),
    [applyItemPatch],
  );

  const addItem = useCallback(
    (rowId: string, item: Item) => {
      const prev = dataRef.current;
      const row = prev.rows[rowId];
      if (!row) return;
      const cb = callbacksRef.current;
      let it = item;
      if (cb.onItemAdd) {
        const o = cb.onItemAdd(it, row);
        if (o) it = { ...it, ...o };
      }
      setData(addItemReducer(prev, rowId, it));
      setSelectedItemId(it.id);
    },
    [setData],
  );

  const removeItem = useCallback(
    (rowId: string, itemId: string) => {
      const prev = dataRef.current;
      const row = prev.rows[rowId];
      const item = row?.items.find((it) => it.id === itemId);
      if (!row || !item) return;
      callbacksRef.current.onItemRemove?.(item, row);
      setData(deleteItem(prev, rowId, itemId));
      setSelectedItemId((cur) => (cur === itemId ? null : cur));
    },
    [setData],
  );

  const addRow = useCallback(
    (row: Row) => {
      const prev = dataRef.current;
      const cb = callbacksRef.current;
      let r = row;
      if (cb.onRowAdd) {
        const o = cb.onRowAdd(r);
        if (o) r = { ...r, ...o };
      }
      setData(addRowReducer(prev, r));
      setSelectedRowId(r.id);
    },
    [setData],
  );

  const patchRow = useCallback(
    (rowId: string, patch: Partial<Row>) => {
      const prev = dataRef.current;
      const row = prev.rows[rowId];
      if (!row) return;
      const cb = callbacksRef.current;
      let effective = { ...patch };
      if (cb.onRowPatch) {
        const o = cb.onRowPatch({ ...row, ...effective }, effective);
        if (o) effective = { ...effective, ...o };
      }
      setData(updateRow(prev, rowId, effective));
    },
    [setData],
  );

  const removeRow = useCallback(
    (rowId: string) => {
      const prev = dataRef.current;
      const row = prev.rows[rowId];
      if (!row) return;
      callbacksRef.current.onRowRemove?.(row);
      setData(deleteRow(prev, rowId));
      setSelectedRowId((cur) => (cur === rowId ? null : cur));
    },
    [setData],
  );

  const reorderRows = useCallback(
    (order: string[]) => {
      setData(reorderRowsReducer(dataRef.current, order));
      callbacksRef.current.onRowReorder?.(order);
    },
    [setData],
  );

  const shiftRow = useCallback(
    (rowId: string, delta: number) => {
      const prev = dataRef.current;
      const row = prev.rows[rowId];
      if (!row) return;
      const items = row.items.map((t) => ({ ...t, start: Math.max(0, t.start + delta) }));
      setData(updateRow(prev, rowId, { items }));
    },
    [setData],
  );

  const createItemAt = useCallback(
    (rowId: string, start: number, span: number) => {
      const kind = itemKinds.find((k) => k.type === 'task') ?? itemKinds[0];
      if (!kind) return;
      addItem(rowId, kind.create(generateId(), rowId, start, span));
    },
    [itemKinds, addItem, generateId],
  );

  const selectItem = useCallback(
    (rowId: string, itemId: string) => {
      setSelectedItemId(itemId);
      const row = dataRef.current.rows[rowId];
      const item = row?.items.find((it) => it.id === itemId);
      if (row && item) callbacksRef.current.onItemSelect?.(item, row);
    },
    [],
  );

  const scrollRowIntoView = useCallback((rowId: string) => {
    const el = canvasRef.current?.querySelector<HTMLElement>(
      `[data-row-id="${rowId}"]`,
    );
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'center' });
    setHighlightRowId(rowId);
    window.setTimeout(() => {
      setHighlightRowId((cur) => (cur === rowId ? null : cur));
    }, 900);
  }, []);

  /* ---- Drag controller + hooks ---- */
  const ctrl: DragController = useMemo(
    () => ({
      dataRef,
      unitWidthRef,
      columnCountRef,
      layoutRef,
      canvasRef,
      applyItemPatch,
      shiftRow,
      reorderRows,
      createItem: createItemAt,
      selectItem,
      selectRow: setSelectedRowId,
    }),
    [applyItemPatch, shiftRow, reorderRows, createItemAt, selectItem],
  );

  const { beginMove, beginResize } = useItemDrag(ctrl);
  const { beginRowMove } = useRowDrag(ctrl);
  const { beginCreate } = useItemCreationDrag(ctrl);

  const kindFor = useCallback(
    (item: Item): ItemKind<any> =>
      itemKinds.find((k) => k.type === item.kind) ?? itemKinds[0]!,
    [itemKinds],
  );

  /* ---- Context ---- */
  const ctx: PlannerContextValue = useMemo(
    () => ({
      data,
      setData,
      viewport,
      setViewport,
      scale,
      itemKinds,
      messages,
      direction,
      editable,
      selectedItemId,
      setSelectedItemId,
      selectedRowId,
      setSelectedRowId,
      patchItem,
      removeItem,
      addItem,
      patchRow,
      removeRow,
      addRow,
      generateId,
      scrollRowIntoView,
      highlightRowId,
      setHighlightRowId,
      viewportRef,
    }),
    [
      data, setData, viewport, setViewport, scale, itemKinds, messages, direction,
      editable, selectedItemId, selectedRowId, patchItem, removeItem, addItem,
      patchRow, removeRow, addRow, generateId, scrollRowIntoView, highlightRowId,
    ],
  );

  /* ---- Panels ---- */
  const panelList = panelsProp ?? (hideUI ? [] : DEFAULT_PANELS);
  const leftPanels = panelList.filter((p) => p.side === 'left');
  const rightPanels = panelList.filter((p) => p.side === 'right');

  /* ---- Slots ---- */
  const mergedSlots: Slots = hideUI
    ? slots ?? {}
    : {
        topLeft: slots?.topLeft ?? <DefaultToolbar />,
        topCenter: slots?.topCenter,
        topRight: slots?.topRight,
        center: slots && 'center' in slots ? slots.center : <DefaultEmptyHint />,
        bottomLeft: slots?.bottomLeft,
        bottomCenter: slots?.bottomCenter,
        bottomRight: slots?.bottomRight ?? <DefaultZoomWidget />,
      };

  const laneW = scale.count * viewport.unitWidth;
  const rows = getOrderedRows(data);
  const groupStarts = useMemo(
    () => new Set(headerGroups(scale).map((g) => g.startIndex)),
    [scale],
  );

  return (
    <div
      className={`cp-root${editable ? ' cp-root--editable' : ''}${
        className ? ` ${className}` : ''
      }`}
      dir={direction}
      style={style}
    >
      <PlannerContext.Provider value={ctx}>
        {leftPanels.map((p) => (
          <SidePanel key={p.id} config={p} messages={messages} />
        ))}

        <div className="cp-main">
          <div className="cp-viewport" ref={viewportRef} role="application" aria-label={messages.aria.timeline}>
            <div className="cp-timeline" style={{ width: laneW }}>
              <TimeHeader scale={scale} unitWidth={viewport.unitWidth} />
              <div
                className="cp-canvas"
                ref={canvasRef}
                data-bg={background}
                style={{ width: laneW, height: layout.canvasH }}
              >
                <div className="cp-gridlines" aria-hidden>
                  {scale.columns.slice(1).map((c) => (
                    <span
                      key={c.index}
                      className={`cp-gl${groupStarts.has(c.index) ? ' cp-gl--major' : ''}`}
                      style={{ left: c.index * viewport.unitWidth - 1 }}
                    />
                  ))}
                </div>

                <MarkerOverlay
                  placements={layout.markers}
                  rowY={layout.rowY}
                  rowInfos={layout.rowInfos}
                  unitWidth={viewport.unitWidth}
                  messages={messages}
                  highlightRowId={highlightRowId}
                  onHover={setHighlightRowId}
                  onActivate={scrollRowIntoView}
                />

                {rows.map((row) => (
                  <RowView
                    key={row.id}
                    row={row}
                    info={layout.rowInfos[row.id]!}
                    top={layout.rowY[row.id]!}
                    unitWidth={viewport.unitWidth}
                    editable={editable}
                    highlighted={highlightRowId === row.id}
                    selectedItemId={selectedItemId}
                    messages={messages}
                    kindFor={kindFor}
                    beginMove={beginMove}
                    beginResize={beginResize}
                    beginRowMove={beginRowMove}
                    beginCreate={beginCreate}
                    selectItem={selectItem}
                    patchItem={patchItem}
                  />
                ))}
              </div>
            </div>
          </div>
          <SlotOverlays slots={mergedSlots} />
        </div>

        {rightPanels.map((p) => (
          <SidePanel key={p.id} config={p} messages={messages} />
        ))}
      </PlannerContext.Provider>
    </div>
  );
}
