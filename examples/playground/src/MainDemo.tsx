import { CasmaPlanner } from '@casmadev/planner';
import { buildSampleData } from './sampleData';
import { DemoNav } from './DemoNav';

/** The flagship demo: an editable sprint roadmap with a milestones panel. */
export default function MainDemo() {
  return (
    <CasmaPlanner
      defaultData={buildSampleData()}
      timeAxis={{ unit: 'sprint', start: '2026-07' }}
      editable
      slots={{ topCenter: <DemoNav /> }}
    />
  );
}
