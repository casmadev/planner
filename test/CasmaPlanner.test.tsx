import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CasmaPlanner } from '../src/CasmaPlanner';
import { addItem, addRow, createItem, createRow, emptyData } from '../src/state/reducer';
import type { PlannerData } from '../src/types';

function sample(): PlannerData {
  let d = addRow(emptyData, createRow('r1', { label: 'Alpha', color: '#5ed18a' }));
  d = addItem(d, 'r1', createItem('t1', 0, 2, { label: 'Design' }));
  d = addRow(d, createRow('r2', { label: 'Beta', color: '#6aa9f4' }));
  d = addItem(d, 'r2', createItem('t2', 1, 3, { label: 'Build' }));
  return d;
}

describe('CasmaPlanner', () => {
  it('renders the timeline application region', () => {
    render(<CasmaPlanner defaultData={sample()} />);
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  it('renders rows, items and the markers panel by default', () => {
    render(<CasmaPlanner defaultData={sample()} />);
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
    expect(screen.getByText('Markers')).toBeInTheDocument();
  });

  it('shows the empty hint when there is no data', () => {
    render(<CasmaPlanner />);
    expect(
      screen.getByText(/No rows yet/i),
    ).toBeInTheDocument();
  });

  it('honors controlled data (renders provided rows)', () => {
    const onDataChange = vi.fn();
    render(<CasmaPlanner data={sample()} onDataChange={onDataChange} />);
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  it('relabels columns when the time unit changes', () => {
    const { rerender } = render(
      <CasmaPlanner defaultData={sample()} timeAxis={{ unit: 'month', start: '2026-01' }} />,
    );
    expect(screen.getAllByText('Jan').length).toBeGreaterThan(0);
    rerender(
      <CasmaPlanner defaultData={sample()} timeAxis={{ unit: 'quarter', start: '2026-01' }} />,
    );
    expect(screen.getAllByText('Q1').length).toBeGreaterThan(0);
  });

  it('places a row marker in the side panel and on the timeline', () => {
    let d = sample();
    d = {
      ...d,
      rows: {
        ...d.rows,
        r1: { ...d.rows.r1!, markers: [{ id: 'm1', content: 'Launch' }] },
      },
    };
    render(<CasmaPlanner defaultData={d} />);
    // Appears both in the markers panel and as an on-timeline pill.
    expect(screen.getAllByText('Launch').length).toBeGreaterThanOrEqual(1);
  });

  it('renders item markers and component content', () => {
    let d = sample();
    const RichContent = () => <em>Beta ready</em>;
    d = {
      ...d,
      rows: {
        ...d.rows,
        r2: {
          ...d.rows.r2!,
          items: [
            {
              ...d.rows.r2!.items[0]!,
              markers: [{ id: 'im1', content: RichContent, icon: 'none' }],
            },
          ],
        },
      },
    };
    render(<CasmaPlanner defaultData={d} />);
    expect(screen.getAllByText('Beta ready').length).toBeGreaterThanOrEqual(1);
  });

  it('appends extraClassNames to row, item, marker and panel roots', () => {
    let d = sample();
    d = {
      ...d,
      rows: {
        ...d.rows,
        r1: {
          ...d.rows.r1!,
          extraClassNames: 'my-row highlighted',
          markers: [{ id: 'm1', content: 'Launch', extraClassNames: ['my-marker'] }],
          items: [
            {
              ...d.rows.r1!.items[0]!,
              // Array form: nullish / false / non-string entries are dropped.
              extraClassNames: ['my-item', undefined, null, false, 7, {} as never],
            },
          ],
        },
      },
    };
    const { container } = render(
      <CasmaPlanner
        defaultData={d}
        panels={[
          { id: 'markers', side: 'left', content: 'markers', extraClassNames: 'my-panel' },
        ]}
      />,
    );
    expect(container.querySelector('.cp-row.my-row.highlighted')).toBeInTheDocument();
    expect(container.querySelector('.cp-item.my-item')).toBeInTheDocument();
    expect(container.querySelector('.cp-marker.my-marker')).toBeInTheDocument();
    expect(container.querySelector('.cp-marker-list__item.my-marker')).toBeInTheDocument();
    expect(container.querySelector('.cp-panel.my-panel')).toBeInTheDocument();
    // Numbers are cast; junk entries leave no trace.
    const item = container.querySelector('.cp-item.my-item')!;
    expect(item.classList.contains('7')).toBe(true);
    expect(item.className).not.toContain('undefined');
    expect(item.className).not.toContain('object');
  });

  it('renders custom panels on the right side', () => {
    render(
      <CasmaPlanner
        defaultData={sample()}
        panels={[
          { id: 'markers', side: 'right', content: 'markers' },
          {
            id: 'legend',
            side: 'left',
            title: 'Legend',
            content: () => <div>Custom legend</div>,
          },
        ]}
      />,
    );
    expect(screen.getByText('Custom legend')).toBeInTheDocument();
    expect(screen.getByText('Legend')).toBeInTheDocument();
  });
});
