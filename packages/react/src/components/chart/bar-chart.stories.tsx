import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardBody, CardHeader } from '../card/index.js';
import { BarChart } from './bar-chart.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const REVENUE_SERIES = [
  { key: 'revenue', label: 'Revenue', data: [42000, 48000, 51000, 47000, 62000, 74000] },
  { key: 'expenses', label: 'Expenses', data: [28000, 31000, 30000, 34000, 36000, 39000] },
];

const meta = {
  title: 'Charts/BarChart',
  component: BarChart,
  tags: ['autodocs'],
  args: {
    labels: MONTHS,
    series: REVENUE_SERIES,
    orientation: 'vertical',
    stacked: false,
    height: 240,
    showGrid: true,
    showLegend: true,
    showAxes: true,
  },
  argTypes: {
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
  },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const StackedHorizontal: Story = {
  render: () => (
    <Card style={{ maxWidth: '36rem' }}>
      <CardHeader title="Channel Breakdown" subtitle="Stacked horizontal bars" />
      <CardBody>
        <BarChart
          labels={['Q1', 'Q2', 'Q3', 'Q4']}
          series={[
            { key: 'web', label: 'Web', data: [42, 54, 61, 70] },
            { key: 'mobile', label: 'Mobile', data: [28, 34, 41, 48] },
            { key: 'api', label: 'API', data: [15, 22, 26, 31] },
          ]}
          orientation="horizontal"
          stacked
          height={220}
        />
      </CardBody>
    </Card>
  ),
};
