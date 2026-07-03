import { useState } from 'react';
import type React from 'react';
import type { Messages, PanelConfig } from '../types';
import { PANEL_WIDTH_DEFAULT, PANEL_WIDTH_MAX, PANEL_WIDTH_MIN } from '../constants';
import { composeClassNames } from '../utils/classNames';
import { MarkersPanel } from './MarkersPanel';

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

export interface SidePanelProps {
  config: PanelConfig;
  messages: Messages;
}

/** Generic collapsible + resizable panel host. Lives left or right of the
 *  timeline and renders either the built-in markers list or arbitrary
 *  consumer content. */
export function SidePanel({ config, messages }: SidePanelProps) {
  const { side, content } = config;
  const collapsible = config.collapsible ?? true;
  const minW = config.minWidth ?? PANEL_WIDTH_MIN;
  const maxW = config.maxWidth ?? PANEL_WIDTH_MAX;
  const [collapsed, setCollapsed] = useState(config.defaultCollapsed ?? false);
  const [width, setWidth] = useState(config.width ?? PANEL_WIDTH_DEFAULT);

  const title =
    config.title ?? (content === 'markers' ? messages.panels.markers : '');

  if (collapsed) {
    return (
      <div
        className={composeClassNames(
          `cp-panel cp-panel--collapsed cp-panel--${side}`,
          config.extraClassNames,
        )}
      >
        <button
          type="button"
          className="cp-panel__toggle"
          onClick={() => setCollapsed(false)}
          aria-label={messages.aria.expandPanel}
          title={title}
        >
          {side === 'left' ? '›' : '‹'}
        </button>
      </div>
    );
  }

  const beginResize = (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const orig = width;
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const delta = side === 'left' ? dx : -dx;
      setWidth(clamp(orig + delta, minW, maxW));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.classList.remove('cp-col-resizing');
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    document.body.classList.add('cp-col-resizing');
  };

  const Content = content === 'markers' ? null : content;

  return (
    <div
      className={composeClassNames(
        `cp-panel cp-panel--${side}`,
        config.extraClassNames,
      )}
      style={{ width }}
    >
      <div className="cp-panel__head">
        <span className="cp-panel__title">{title}</span>
        {collapsible && (
          <button
            type="button"
            className="cp-panel__toggle"
            onClick={() => setCollapsed(true)}
            aria-label={messages.aria.collapsePanel}
          >
            {side === 'left' ? '‹' : '›'}
          </button>
        )}
      </div>
      <div className="cp-panel__body">
        {Content ? <Content messages={messages} /> : <MarkersPanel messages={messages} />}
      </div>
      <div
        className={`cp-panel__resizer cp-panel__resizer--${side}`}
        role="separator"
        aria-label={messages.aria.resizePanel}
        onPointerDown={beginResize}
      />
    </div>
  );
}
