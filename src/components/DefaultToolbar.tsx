import { useCasmaPlanner } from '../context';
import { createRow } from '../state/reducer';

/**
 * Default toolbar (rendered in the `topLeft` slot when editable). Ships a
 * single "Add row" action; consumers wanting more can build their own toolbar
 * with `useCasmaPlanner()` and drop it into a slot.
 */
export function DefaultToolbar() {
  const { editable, addRow, generateId, messages } = useCasmaPlanner();
  if (!editable) return null;
  return (
    <div className="cp-toolbar">
      <button
        type="button"
        className="cp-toolbar__btn"
        onClick={() => addRow(createRow(generateId(), { label: 'New row' }))}
      >
        <span aria-hidden>＋</span> {messages.toolbar.addRow}
      </button>
    </div>
  );
}
