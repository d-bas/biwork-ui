import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconSearch } from '@tabler/icons-react';
import { EmptyState } from '../empty-state/index.js';
import { Icon } from '../icon/index.js';
import { Status } from '../status/index.js';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './table.js';

const INVOICES = [
  { id: 'INV-1042', client: 'Northwind Labs', status: 'paid' as const, amount: 4250 },
  { id: 'INV-1043', client: 'Acme Corp', status: 'pending' as const, amount: 1890 },
  { id: 'INV-1044', client: 'Globex Studio', status: 'paid' as const, amount: 7400 },
  { id: 'INV-1045', client: 'Umbrella Health', status: 'overdue' as const, amount: 960 },
];

const meta = {
  title: 'Tables & Scheduling/Table',
  component: Table,
  tags: ['autodocs'],
  args: {
    variant: 'default',
    density: 'normal',
    striped: false,
    hoverable: true,
    stickyHeader: false,
    loading: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'bordered', 'minimal'] },
    density: { control: 'select', options: ['compact', 'normal', 'comfortable'] },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Table {...args}>
      <TableCaption>Q4 billing invoices summary</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {INVOICES.map((inv) => (
          <TableRow key={inv.id} selected={inv.id === 'INV-1044'}>
            <TableCell style={{ fontWeight: 500 }}>{inv.id}</TableCell>
            <TableCell>{inv.client}</TableCell>
            <TableCell>
              <Status
                tone={inv.status === 'paid' ? 'success' : inv.status === 'pending' ? 'warning' : 'error'}
              >
                {inv.status}
              </Status>
            </TableCell>
            <TableCell align="end">${inv.amount.toLocaleString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell align="end">
            ${INVOICES.reduce((sum, i) => sum + i.amount, 0).toLocaleString()}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const EmptyAndBordered: Story = {
  render: () => (
    <Table variant="bordered" density="compact">
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Client</TableHead>
          <TableHead align="end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={3}>
            <EmptyState
              size="sm"
              icon={<Icon icon={IconSearch} />}
              title="No invoices yet"
              description="Create your first invoice to see it listed here."
            />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
