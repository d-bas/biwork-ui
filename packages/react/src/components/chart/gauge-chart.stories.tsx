import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../table/index.js';
import { GaugeChart } from './gauge-chart.js';

const meta = {
  title: 'Charts/GaugeChart',
  component: GaugeChart,
  tags: ['autodocs'],
  args: {
    value: 76,
    min: 0,
    max: 100,
    size: 140,
    strokeWidth: 10,
    tone: 'primary',
    label: 'Completion',
    compact: false,
  },
  argTypes: {
    tone: { control: 'select', options: ['primary', 'success', 'warning', 'error', 'neutral'] },
  },
} satisfies Meta<typeof GaugeChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TonesAndTableCell: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
        <GaugeChart value={92} label="Uptime" tone="success" />
        <GaugeChart value={68} label="CPU Load" tone="warning" />
        <GaugeChart value={34} label="Error Rate" tone="error" />
        <GaugeChart value={55} label="Capacity" tone="neutral" />
      </div>

      <Table style={{ maxWidth: '28rem' }}>
        <TableHeader>
          <TableRow>
            <TableHead>Service</TableHead>
            <TableHead align="center">SLA</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>api-gateway</TableCell>
            <TableCell align="center">
              <GaugeChart value={99} size={38} strokeWidth={4} tone="success" compact />
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>auth-service</TableCell>
            <TableCell align="center">
              <GaugeChart value={84} size={38} strokeWidth={4} tone="warning" compact />
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell>billing-worker</TableCell>
            <TableCell align="center">
              <GaugeChart value={61} size={38} strokeWidth={4} tone="error" compact />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};
