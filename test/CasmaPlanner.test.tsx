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

  it('renders rows, items and the milestones panel by default', () => {
    render(<CasmaPlanner defaultData={sample()} />);
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
    expect(screen.getByText('Milestones')).toBeInTheDocument();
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

  it('places a milestone in the side panel', () => {
    let d = sample();
    d = {
      ...d,
      rows: {
        ...d.rows,
        r1: { ...d.rows.r1!, milestones: [{ id: 'm1', label: 'Launch' }] },
      },
    };
    render(<CasmaPlanner defaultData={d} />);
    // Appears both in the milestones panel and as an on-timeline pill.
    expect(screen.getAllByText('Launch').length).toBeGreaterThanOrEqual(1);
  });

  it('renders custom panels on the right side', () => {
    render(
      <CasmaPlanner
        defaultData={sample()}
        panels={[
          { id: 'ms', side: 'right', content: 'milestones' },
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
