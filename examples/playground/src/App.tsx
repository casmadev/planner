import '@casmadev/planner/styles.css';
import './demo.css';
import MainDemo from './MainDemo';
import UnitsDemo from './UnitsDemo';
import TypedRowsDemo from './TypedRowsDemo';
import PanelsDemo from './PanelsDemo';
import CallbacksDemo from './CallbacksDemo';
import ControlledDemo from './ControlledDemo';
import { DemoNav, useDemoRoute } from './DemoNav';

/**
 * Tiny hash-based router. A playground top bar holds the demo navigation; each
 * demo renders its own <CasmaPlanner> below it — no router library needed.
 */
export default function App() {
  const { hash } = useDemoRoute();
  return (
    <div className="demo-app">
      <header className="demo-topbar">
        <span className="demo-topbar__brand">CasmaPlanner</span>
        <span className="demo-topbar__sub">playground</span>
        <DemoNav />
      </header>
      <main className="demo-app__body">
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
      </main>
    </div>
  );
}
