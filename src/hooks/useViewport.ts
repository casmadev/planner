import type { Dispatch, SetStateAction } from 'react';
import type { Viewport } from '../types';
import { UNIT_WIDTH_BASE } from '../constants';
import { useControllable } from './useControllable';

export function useViewport(
  value: Viewport | undefined,
  defaultValue: Viewport | undefined,
  onChange?: (next: Viewport) => void,
): [Viewport, Dispatch<SetStateAction<Viewport>>] {
  return useControllable<Viewport>(
    value,
    defaultValue ?? { unitWidth: UNIT_WIDTH_BASE },
    onChange,
  );
}
