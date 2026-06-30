import type { Dispatch, SetStateAction } from 'react';
import type { PlannerData } from '../types';
import { emptyData } from '../state/reducer';
import { useControllable } from './useControllable';

export function useData(
  value: PlannerData | undefined,
  defaultValue: PlannerData | undefined,
  onChange?: (next: PlannerData) => void,
): [PlannerData, Dispatch<SetStateAction<PlannerData>>] {
  return useControllable<PlannerData>(value, defaultValue ?? emptyData, onChange);
}
