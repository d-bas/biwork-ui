import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwLineChartComponent } from './line-chart.component';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const REVENUE_SERIES = [
  { key: 'revenue', label: 'Revenue', data: [42000, 48000, 51000, 47000, 62000, 74000] },
  { key: 'expenses', label: 'Expenses', data: [28000, 31000, 30000, 34000, 36000, 39000] },
];

const meta: Meta<BwLineChartComponent> = {
  title: 'Charts/LineChart',
  component: BwLineChartComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwLineChartComponent],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwLineChartComponent>;

export const Default: Story = {};

export const StraightLineNoArea: Story = {
  args: {
    smooth: false,
    area: false,
    showDots: true,
  },
};
