import type { Meta, StoryObj } from '@storybook/react-vite';
import { LineChart } from './line-chart.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const REVENUE_SERIES = [
  { key: 'revenue', label: 'Revenue', data: [42000, 48000, 51000, 47000, 62000, 74000] },
  { key: 'expenses', label: 'Expenses', data: [28000, 31000, 30000, 34000, 36000, 39000] },
];

const meta = {
  title: 'Charts/LineChart',
  component: LineChart,
  tags: ['autodocs'],
  args: {
    labels: MONTHS,
    series: REVENUE_SERIES,
    height: 240,
    smooth: true,
    area: true,
    showDots: true,
    showGrid: true,
    showLegend: true,
    showAxes: true,
  },
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const StraightLineNoArea: Story = {
  args: {
    smooth: false,
    area: false,
    showDots: true,
  },
};
