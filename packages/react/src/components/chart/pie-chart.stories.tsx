import type { Meta, StoryObj } from '@storybook/react-vite';
import { PieChart } from './pie-chart.js';

const TRAFFIC_SLICES = [
  { label: 'Organic Search', value: 4200 },
  { label: 'Direct', value: 2800 },
  { label: 'Referral', value: 1650 },
  { label: 'Social', value: 980 },
];

const meta = {
  title: 'Charts/PieChart',
  component: PieChart,
  tags: ['autodocs'],
  args: {
    data: TRAFFIC_SLICES,
    size: 180,
    innerRatio: 0.62,
    centerLabel: 'Visits',
    showLegend: true,
    legendPosition: 'right',
  },
  argTypes: {
    legendPosition: { control: 'select', options: ['right', 'bottom'] },
    innerRatio: { control: { type: 'range', min: 0, max: 0.85, step: 0.05 } },
  },
} satisfies Meta<typeof PieChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SolidPie: Story = {
  args: {
    innerRatio: 0,
    legendPosition: 'bottom',
  },
};
