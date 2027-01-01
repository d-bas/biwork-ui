import { Component, signal } from '@angular/core';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { GridColumnBase, GridDataSource } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwStatusComponent } from '@biwork/angular/status';
import { BwTableComponent } from '@biwork/angular/table';
import { BwGridDataComponent, type GridCellEditEvent } from './grid-data.component';

interface EmployeeRow {
  id: string;
  name: string;
  department: 'Engineering' | 'Product' | 'Design' | 'Finance';
  role: string;
  salary: number;
  active: boolean;
  hiredAt: string;
  lastLogin: string;
  notes: string;
  projects: Array<{ name: string; allocation: string }>;
}

const DEPARTMENT_OPTIONS = [
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Product', label: 'Product' },
  { value: 'Design', label: 'Design' },
  { value: 'Finance', label: 'Finance' },
];

const INITIAL_EMPLOYEES: EmployeeRow[] = [
  {
    id: 'EMP-01',
    name: 'Anna Petrova',
    department: 'Engineering',
    role: 'Staff Engineer',
    salary: 148000,
    active: true,
    hiredAt: '2022-03-14',
    lastLogin: '2026-12-26T09:15',
    notes: 'Leads UI library architecture',
    projects: [
      { name: 'BiWork Design System', allocation: '70%' },
      { name: 'Storybook Docs', allocation: '30%' },
    ],
  },
  {
    id: 'EMP-02',
    name: 'Dmitry Sokolov',
    department: 'Product',
    role: 'Product Manager',
    salary: 125000,
    active: true,
    hiredAt: '2021-11-02',
    lastLogin: '2026-12-25T17:40',
    notes: 'Owns enterprise roadmap',
    projects: [{ name: 'GridData Analytics', allocation: '100%' }],
  },
  {
    id: 'EMP-03',
    name: 'Elena Morozova',
    department: 'Design',
    role: 'Lead Designer',
    salary: 118000,
    active: true,
    hiredAt: '2023-01-20',
    lastLogin: '2026-12-26T08:50',
    notes: 'Maintains token scales',
    projects: [
      { name: 'Color Tokens v2', allocation: '60%' },
      { name: 'Mobile Specs', allocation: '40%' },
    ],
  },
  {
    id: 'EMP-04',
    name: 'Ivan Kozlov',
    department: 'Finance',
    role: 'Financial Analyst',
    salary: 96000,
    active: false,
    hiredAt: '2020-07-08',
    lastLogin: '2026-11-30T14:22',
    notes: 'On sabbatical leave',
    projects: [{ name: 'Q4 Audit', allocation: '100%' }],
  },
  {
    id: 'EMP-05',
    name: 'Maria Volkova',
    department: 'Engineering',
    role: 'Senior Frontend Dev',
    salary: 134000,
    active: true,
    hiredAt: '2022-09-01',
    lastLogin: '2026-12-26T10:02',
    notes: 'React & Angular parity owner',
    projects: [{ name: 'VirtualScroll Engine', allocation: '100%' }],
  },
  {
    id: 'EMP-06',
    name: 'Sergey Novikov',
    department: 'Engineering',
    role: 'Backend Architect',
    salary: 156000,
    active: true,
    hiredAt: '2019-04-12',
    lastLogin: '2026-12-26T09:44',
    notes: 'GraphQL gateway lead',
    projects: [{ name: 'API Federation', allocation: '100%' }],
  },
];

@Component({
  selector: 'bw-grid-data-demo',
  standalone: true,
  imports: [BwGridDataComponent, BwButtonComponent, BwStatusComponent, BwTableComponent],
  template: `
    <ng-template #expandedTpl let-row>
      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        <div style="font-size: 0.8125rem; color: var(--bw-color-foreground-secondary);">
          <strong>Notes:</strong> {{ row.notes }}
        </div>
        <bw-table variant="bordered" density="compact">
          <thead>
            <tr>
              <th>Assigned Project</th>
              <th data-align="end">Allocation</th>
            </tr>
          </thead>
          <tbody>
            @for (p of row.projects; track p.name) {
              <tr>
                <td>{{ p.name }}</td>
                <td data-align="end">{{ p.allocation }}</td>
              </tr>
            }
          </tbody>
        </bw-table>
      </div>
    </ng-template>

    <bw-grid-data
      [columns]="columns"
      [rows]="rows()"
      [getRowKey]="getRowKey"
      [selectable]="true"
      [expandable]="true"
      [editable]="true"
      [showSummary]="true"
      [height]="380"
      [expandedRowTemplate]="expandedTpl"
      [(selectedKeys)]="selectedKeys"
      (cellEdit)="onEdit($event)"
    >
      <ng-container bwGridSelectionActions>
        <bw-button variant="secondary" size="sm">Export CSV</bw-button>
        <bw-button variant="danger" size="sm" (clicked)="removeSelected()">Remove</bw-button>
      </ng-container>
    </bw-grid-data>
  `,
})
class GridDataDemoComponent {
  readonly rows = signal<EmployeeRow[]>(INITIAL_EMPLOYEES);
  readonly selectedKeys = signal<Array<string | number>>([]);
  readonly getRowKey = (row: EmployeeRow) => row.id;

  readonly columns: ReadonlyArray<GridColumnBase<EmployeeRow>> = [
    {
      key: 'name',
      title: 'Employee',
      width: 190,
      sticky: 'left',
      filterType: 'text',
      editable: true,
      editorType: 'text',
      summary: 'count',
      summaryLabel: 'Count',
    },
    {
      key: 'department',
      title: 'Department',
      width: 150,
      filterType: 'select',
      filterOptions: DEPARTMENT_OPTIONS,
      editable: true,
      editorType: 'select',
      editorOptions: DEPARTMENT_OPTIONS,
    },
    { key: 'role', title: 'Role', width: 185, filterType: 'text', editable: true },
    {
      key: 'active',
      title: 'Active',
      width: 110,
      filterType: 'boolean',
      editable: true,
      editorType: 'boolean',
    },
    {
      key: 'hiredAt',
      title: 'Hired',
      width: 135,
      filterType: 'date',
      editable: true,
      editorType: 'date',
    },
    {
      key: 'lastLogin',
      title: 'Last Login',
      width: 165,
      filterType: 'datetime',
      format: (v) => String(v ?? '').replace('T', ' '),
    },
    {
      key: 'salary',
      title: 'Salary',
      width: 140,
      align: 'end',
      sticky: 'right',
      filterType: 'number',
      editable: true,
      editorType: 'number',
      summary: 'sum',
      summaryLabel: 'Sum',
      format: (v) => `$${Number(v ?? 0).toLocaleString()}`,
    },
  ];

  onEdit(event: GridCellEditEvent<EmployeeRow>): void {
    this.rows.update((prev) =>
      prev.map((r) => (r.id === event.row.id ? { ...r, [event.columnKey]: event.value } : r)),
    );
  }

  removeSelected(): void {
    const sel = new Set(this.selectedKeys());
    this.rows.update((prev) => prev.filter((r) => !sel.has(r.id)));
    this.selectedKeys.set([]);
  }
}

interface LogRow {
  id: string;
  service: string;
  latency: number;
  createdAt: string;
}

const ALL_LOGS: LogRow[] = Array.from({ length: 240 }, (_, i) => ({
  id: `LOG-${String(i + 1).padStart(4, '0')}`,
  service: ['api-gateway', 'auth-service', 'billing-worker', 'search-indexer'][i % 4],
  latency: 18 + ((i * 37) % 420),
  createdAt: `2026-12-${String((i % 26) + 1).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:15`,
}));

const LOG_DATA_SOURCE: GridDataSource<LogRow> = async (query) => {
  await new Promise((r) => setTimeout(r, 250));
  const filtered = query.search
    ? ALL_LOGS.filter(
        (row) =>
          row.id.toLowerCase().includes(query.search.toLowerCase()) ||
          row.service.toLowerCase().includes(query.search.toLowerCase()),
      )
    : ALL_LOGS;
  const slice = filtered.slice(query.offset, query.offset + query.limit);
  return {
    rows: slice,
    totalCount: filtered.length,
    hasMore: query.offset + slice.length < filtered.length,
  };
};

const meta: Meta<BwGridDataComponent<EmployeeRow>> = {
  title: 'Tables & Scheduling/GridData',
  component: BwGridDataComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwGridDataComponent, GridDataDemoComponent],
    }),
  ],
};

export default meta;
type Story = StoryObj<BwGridDataComponent<EmployeeRow>>;

export const FullFeatured: Story = {
  render: () => ({
    template: `<bw-grid-data-demo />`,
  }),
};

export const VirtualScrollAndRemote: Story = {
  render: () => ({
    props: {
      columns: [
        { key: 'id', title: 'Request ID', width: 140, filterable: false, sortable: false },
        { key: 'service', title: 'Service', width: 200, filterable: false, sortable: false },
        {
          key: 'latency',
          title: 'Latency (ms)',
          width: 150,
          align: 'end',
          filterable: false,
          sortable: false,
          summary: 'avg',
          summaryLabel: 'Avg',
        },
        {
          key: 'createdAt',
          title: 'Timestamp',
          width: 190,
          filterable: false,
          sortable: false,
          format: (v: unknown) => String(v ?? '').replace('T', ' '),
        },
      ],
      dataSource: LOG_DATA_SOURCE,
      getRowKey: (r: LogRow) => r.id,
    },
    template: `
      <bw-grid-data
        [columns]="columns"
        [dataSource]="dataSource"
        [getRowKey]="getRowKey"
        [pageSize]="40"
        [virtualized]="true"
        [rowHeight]="28"
        [height]="320"
        [showSummary]="true"
        [showColumnEditor]="false"
      />
    `,
  }),
};

export const Empty: Story = {
  render: () => ({
    props: {
      columns: [
        { key: 'name', title: 'Employee', width: 180 },
        { key: 'department', title: 'Department', width: 160 },
        { key: 'salary', title: 'Salary', width: 140, align: 'end' },
      ],
      getRowKey: (r: EmployeeRow) => r.id,
    },
    template: `
      <bw-grid-data
        [columns]="columns"
        [rows]="[]"
        [getRowKey]="getRowKey"
        emptyTitle="No employees matched"
        emptyDescription="Connect a REST API or GraphQL dataSource, or add your first employee."
      />
    `,
  }),
};
