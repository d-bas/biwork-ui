import { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { GridDataSource } from '@biwork/core';
import { Button } from '../button/index.js';
import { Status } from '../status/index.js';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../table/index.js';
import { GridData, type GridColumn } from './grid-data.js';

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

const DEPARTMENT_OPTIONS = [
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Product', label: 'Product' },
  { value: 'Design', label: 'Design' },
  { value: 'Finance', label: 'Finance' },
];

const meta = {
  title: 'Tables & Scheduling/GridData',
  component: GridData,
  tags: ['autodocs'],
} satisfies Meta<typeof GridData>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullFeatured: Story = {
  args: {
    columns: [],
    getRowKey: (row: unknown) => (row as EmployeeRow).id,
  },
  render: () => {
    const [data, setData] = useState<EmployeeRow[]>(INITIAL_EMPLOYEES);

    const columns = useMemo<ReadonlyArray<GridColumn<EmployeeRow>>>(
      () => [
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
        {
          key: 'role',
          title: 'Role',
          width: 185,
          filterType: 'text',
          editable: true,
        },
        {
          key: 'active',
          title: 'Status',
          width: 120,
          filterType: 'boolean',
          editable: true,
          editorType: 'boolean',
          renderCell: (val) => (
            <Status tone={val ? 'success' : 'neutral'}>{val ? 'Active' : 'Inactive'}</Status>
          ),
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
          format: (val) => String(val ?? '').replace('T', ' '),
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
          format: (val) => `$${Number(val ?? 0).toLocaleString()}`,
        },
      ],
      [],
    );

    const handleEdit = (row: EmployeeRow, key: string, value: unknown) => {
      setData((prev) => prev.map((r) => (r.id === row.id ? { ...r, [key]: value } : r)));
    };

    return (
      <GridData<EmployeeRow>
        columns={columns}
        rows={data}
        getRowKey={(r) => r.id}
        selectable
        expandable
        showSummary
        height={380}
        onCellEdit={handleEdit}
        selectionActions={(keys) => (
          <>
            <Button variant="secondary" size="sm" onClick={() => console.log('Export', keys)}>
              Export CSV
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setData((prev) => prev.filter((r) => !keys.includes(r.id)))}
            >
              Remove
            </Button>
          </>
        )}
        renderExpandedRow={(row) => (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-secondary)' }}>
              <strong>Notes:</strong> {row.notes}
            </div>
            <Table variant="bordered" density="compact">
              <TableHeader>
                <TableRow>
                  <TableHead>Assigned Project</TableHead>
                  <TableHead align="end">Allocation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {row.projects.map((p) => (
                  <TableRow key={p.name}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell align="end">{p.allocation}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      />
    );
  },
};

export const VirtualScrollAndRemote: Story = {
  args: {
    columns: [],
    getRowKey: (row: unknown) => (row as { id: string }).id,
  },
  render: () => {
    interface LogRow {
      id: string;
      service: string;
      latency: number;
      createdAt: string;
    }

    const ALL_ROWS = useMemo<LogRow[]>(
      () =>
        Array.from({ length: 240 }, (_, i) => ({
          id: `LOG-${String(i + 1).padStart(4, '0')}`,
          service: ['api-gateway', 'auth-service', 'billing-worker', 'search-indexer'][i % 4],
          latency: 18 + ((i * 37) % 420),
          createdAt: `2026-12-${String((i % 26) + 1).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:15`,
        })),
      [],
    );

    const dataSource = useMemo<GridDataSource<LogRow>>(
      () => async (query) => {
        await new Promise((r) => setTimeout(r, 250));
        const filtered = query.search
          ? ALL_ROWS.filter(
              (row) =>
                row.id.toLowerCase().includes(query.search.toLowerCase()) ||
                row.service.toLowerCase().includes(query.search.toLowerCase()),
            )
          : ALL_ROWS;
        const slice = filtered.slice(query.offset, query.offset + query.limit);
        return {
          rows: slice,
          totalCount: filtered.length,
          hasMore: query.offset + slice.length < filtered.length,
        };
      },
      [ALL_ROWS],
    );

    const columns: ReadonlyArray<GridColumn<LogRow>> = [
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
        format: (v) => String(v ?? '').replace('T', ' '),
      },
    ];

    return (
      <GridData<LogRow>
        columns={columns}
        dataSource={dataSource}
        getRowKey={(r) => r.id}
        pageSize={40}
        virtualized
        rowHeight={38}
        height={320}
        showSummary
        showColumnEditor={false}
      />
    );
  },
};

export const Empty: Story = {
  args: {
    columns: [],
    getRowKey: (row: unknown) => (row as { id: string }).id,
  },
  render: () => (
    <GridData<EmployeeRow>
      columns={[
        { key: 'name', title: 'Employee', width: 180 },
        { key: 'department', title: 'Department', width: 160 },
        { key: 'salary', title: 'Salary', width: 140, align: 'end' },
      ]}
      rows={[]}
      getRowKey={(r) => r.id}
      emptyTitle="No employees matched"
      emptyDescription="Connect a REST API or GraphQL dataSource, or add your first employee."
    />
  ),
};
