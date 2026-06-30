import { useCasmaPlanner } from '../context';

/** Centered hint shown while the planner has no rows. Self-suppresses once any
 *  row exists. Rendered in the `center` slot unless overridden. */
export function DefaultEmptyHint() {
  const { data, messages } = useCasmaPlanner();
  if (data.order.length > 0) return null;
  return <div className="cp-empty-hint">{messages.hints.emptyTimeline}</div>;
}
