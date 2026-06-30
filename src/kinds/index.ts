import type { ItemKind } from '../types';
import { taskKind } from './task';
import { milestoneKind } from './milestone';

export { taskKind, TaskBar, TaskIcon } from './task';
export { milestoneKind, MilestoneBar, MilestoneIcon } from './milestone';

/**
 * Out-of-the-box item kinds. Spread to extend:
 *
 * ```ts
 * <CasmaPlanner itemKinds={[...defaultItemKinds, myKind]} />
 * ```
 */
export const defaultItemKinds: ItemKind<any>[] = [taskKind, milestoneKind];
