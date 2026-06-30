import type { ReactNode } from 'react';
import type { Slots } from '../types';

/** Renders provided slot content into seven fixed overlays anchored over the
 *  timeline viewport. Empty slots render nothing. */
export function SlotOverlays({ slots }: { slots: Slots }) {
  return (
    <>
      <Slot position="top-left" content={slots.topLeft} />
      <Slot position="top-center" content={slots.topCenter} />
      <Slot position="top-right" content={slots.topRight} />
      <Slot position="center" content={slots.center} />
      <Slot position="bottom-left" content={slots.bottomLeft} />
      <Slot position="bottom-center" content={slots.bottomCenter} />
      <Slot position="bottom-right" content={slots.bottomRight} />
    </>
  );
}

interface SlotProps {
  position:
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'center'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right';
  content: ReactNode;
}

function Slot({ position, content }: SlotProps) {
  if (content == null || content === false) return null;
  return <div className={`cp-slot cp-slot--${position}`}>{content}</div>;
}
