import '@casmadev/planner/styles.css';
import './demo.css';
import MainDemo from './MainDemo';
import UnitsDemo from './UnitsDemo';
import TypedRowsDemo from './TypedRowsDemo';
import PanelsDemo from './PanelsDemo';
import CallbacksDemo from './CallbacksDemo';
import ControlledDemo from './ControlledDemo';
import { useDemoRoute } from './DemoNav';

/**
 * Tiny hash-based router. Each demo renders its own <CasmaPlanner> with a
 * <DemoNav /> slot for switching between them — no router library needed.
 */
export default function App() {
  const { hash } = useDemoRoute();
  return (
    <div style={{ height: '100%' }}>
      {hash === '#/units' ? (
        <UnitsDemo />
      ) : hash === '#/typed' ? (
        <TypedRowsDemo />
      ) : hash === '#/panels' ? (
        <PanelsDemo />
      ) : hash === '#/callbacks' ? (
        <CallbacksDemo />
      ) : hash === '#/controlled' ? (
        <ControlledDemo />
      ) : (
        <MainDemo />
      )}
    </div>
  );
}
