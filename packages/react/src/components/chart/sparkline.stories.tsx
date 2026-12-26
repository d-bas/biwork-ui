import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../table/index.js';
import { Sparkline } from './sparkline.js';

const SERVICE_METRICS = [
  {
    name: 'api-gateway',
    trend: [120, 134, 128, 145, 160, 152, 168],
    bars: [22, 34, 28, 41, 36, 48, 44],
    winloss: [1, 1, -1, 1, 1, 1, -1, 1],
    tone: 'success' as const,
  },
  {
    name: 'auth-service',
    trend: [88, 82, 91, 86, 79, 83, 74],
    bars: [18, 25, 14, 22, 19, 16, 12],
    winloss: [1, -1, 1, -1, -1, 1, 1, 1],
    tone: 'warning' as const,
  },
  {
    name: 'billing-worker',
    trend: [44, 58, 52, 69, 77, 81, 95],
    bars: [12, 18, 24, 29, 32, 41, 46],
    winloss: [1, 1, 1, 1, -1, 1, 1, 1],
    tone: 'error' as const,
  },
];

const meta = {
  title: 'Charts/Sparkline',
  component: Sparkline,
  tags: ['autodocs'],
  args: {
    data: [12, 18, 15, 24, 22, 31, 29, 38],
    variant: 'area',
    tone: 'primary',
    width: 112,
    height: 28,
    smooth: true,
    showEndDot: true,
    valueLabel: '+18%',
  },
  argTypes: {
    variant: { control: 'select', options: ['line', 'area', 'bar', 'winloss'] },
    tone: { control: 'select', options: ['primary', 'success', 'warning', 'error', 'neutral'] },
  },
} satisfies Meta<typeof Sparkline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InsideTableCells: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Service</TableHead>
          <TableHead>Line</TableHead>
          <TableHead>Area</TableHead>
          <TableHead>Bars</TableHead>
          <TableHead>Win / Loss</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {SERVICE_METRICS.map((svc) => (
          <TableRow key={svc.name}>
            <TableCell style={{ fontWeight: 500 }}>{svc.name}</TableCell>
            <TableCell>
              <Sparkline data={svc.trend} variant="line" tone={svc.tone} />
            </TableCell>
            <TableCell>
              <Sparkline
                data={svc.trend}
                variant="area"
                tone={svc.tone}
                valueLabel={`${svc.trend[svc.trend.length - 1]}`}
              />
            </TableCell>
            <TableCell>
              <Sparkline data={svc.bars} variant="bar" tone="primary" width={76} height={22} />
            </TableCell>
            <TableCell>
              <Sparkline data={svc.winloss} variant="winloss" width={72} height={20} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};
