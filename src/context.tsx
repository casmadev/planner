import { createContext, useContext } from 'react';
import type { PlannerContextValue } from './types';

/**
 * React context exposing the live planner state + mutators. Custom UI rendered
 * into a slot or a custom side panel (or anywhere inside `<CasmaPlanner>`) can
 * read or change data/viewport/selection via `useCasmaPlanner()`.
 */
export const PlannerContext = createContext<PlannerContextValue | null>(null);

/**
 * Hook returning the surrounding `<CasmaPlanner>`'s context value. Throws when
 * called outside a planner — a friendlier failure than a null-destructure.
 */
export function useCasmaPlanner(): PlannerContextValue {
  const ctx = useContext(PlannerContext);
  if (!ctx) {
    throw new Error(
      'useCasmaPlanner() must be called from inside a <CasmaPlanner>. Pass your ' +
        'custom UI as a slot or panel, or render it as a child of <CasmaPlanner>.',
    );
  }
  return ctx;
}
