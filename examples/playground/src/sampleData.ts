import {
  addItem,
  addRow,
  createItem,
  createRow,
  emptyData,
} from '@casmadev/planner';
import type { Marker, PlannerData } from '@casmadev/planner';

interface Seed {
  id: string;
  label: string;
  color: string;
  type?: string;
  dependsOn?: string[];
  markers?: Marker[];
  tasks: Array<{ label: string; start: number; span: number; markers?: Marker[] }>;
}

// A neutral, generic product roadmap — purely illustrative sample data.
const SEEDS: Seed[] = [
  {
    id: 'platform',
    label: 'Platform Migration',
    color: '#ffba42',
    type: 'project',
    markers: [{ id: 'm-data', content: 'Data layer migrated' }],
    tasks: [
      { label: 'Migrate analytics store', start: 0, span: 2 },
      { label: 'Rewrite ingestion pipeline', start: 0, span: 2 },
      {
        label: 'Cutover & cleanup',
        start: 2,
        span: 1,
        // Item-level marker anchored to the task's start column.
        markers: [
          { id: 'm-freeze', content: 'Change freeze', position: 'start', icon: 'triangle-down', color: '#e0564f' },
        ],
      },
    ],
  },
  {
    id: 'core',
    label: 'Core Services',
    color: '#f4a259',
    type: 'project',
    markers: [{ id: 'm-core', content: 'Services in production', icon: 'circle' }],
    tasks: [
      { label: 'Recreate service database', start: 3, span: 2 },
      { label: 'Refactor service layer', start: 5, span: 1 },
    ],
  },
  {
    id: 'arch',
    label: 'New Architecture',
    color: '#5ed18a',
    type: 'project',
    tasks: [
      { label: 'Write & approve ADRs', start: 6, span: 2 },
      { label: 'Provision infrastructure', start: 8, span: 1 },
      { label: 'Orchestration logic', start: 9, span: 1 },
      { label: 'Identity integration', start: 10, span: 1 },
      { label: 'Internal tooling alpha', start: 11, span: 1 },
      { label: 'Network topology rework', start: 12, span: 1 },
    ],
  },
  {
    id: 'design',
    label: 'Design System',
    color: '#54c7c7',
    type: 'project',
    tasks: [
      { label: 'Component library', start: 13, span: 1 },
      { label: 'Tokenization', start: 14, span: 1 },
      { label: 'Docs site', start: 15, span: 1 },
    ],
  },
  {
    id: 'portal',
    label: 'Customer Portal',
    color: '#7ab7f0',
    type: 'project',
    dependsOn: ['arch'],
    markers: [{ id: 'm-portal', content: 'Portal launch', icon: 'triangle' }],
    tasks: [
      { label: 'Dashboard', start: 9, span: 1 },
      { label: 'Account management', start: 10, span: 1 },
      { label: 'Billing features', start: 11, span: 1 },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile App',
    color: '#9edfff',
    type: 'project',
    tasks: [
      { label: 'Location editing', start: 7, span: 1 },
      { label: 'Barcode scanner', start: 8, span: 1 },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    color: '#c08bf4',
    type: 'project',
    tasks: [
      { label: 'Insights dashboard', start: 3, span: 1 },
      { label: 'Automation rules', start: 4, span: 1 },
    ],
  },
  {
    id: 'reporting',
    label: 'Reporting',
    color: '#54c7c7',
    type: 'project',
    tasks: [
      { label: 'Rendering engine', start: 7, span: 1 },
      { label: 'Report generator', start: 8, span: 1 },
    ],
  },
  {
    id: 'integrations',
    label: 'Integrations',
    color: '#6391fd',
    type: 'project',
    markers: [{ id: 'm-market', content: 'Marketplace live', icon: 'square' }],
    tasks: [
      { label: 'Marketplace connector', start: 0, span: 2 },
      { label: 'Partner API', start: 2, span: 1 },
    ],
  },
  {
    id: 'reliability',
    label: 'Reliability',
    color: '#efe14e',
    type: 'project',
    markers: [{ id: 'm-legacy', content: 'Legacy decommissioned' }],
    tasks: [
      { label: 'Enable journaling', start: 16, span: 1 },
      { label: 'Refactor legacy ETL', start: 17, span: 1 },
    ],
  },
];

export function buildSampleData(): PlannerData {
  let data = emptyData;
  for (const seed of SEEDS) {
    data = addRow(data, {
      ...createRow(seed.id, {
        label: seed.label,
        color: seed.color,
        type: seed.type,
        markers: seed.markers,
      }),
      dependsOn: seed.dependsOn,
    });
    seed.tasks.forEach((t, i) => {
      data = addItem(
        data,
        seed.id,
        createItem(`${seed.id}-t${i}`, t.start, t.span, {
          label: t.label,
          markers: t.markers,
        }),
      );
    });
  }
  return data;
}
