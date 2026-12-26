import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwCardBodyComponent, BwCardComponent, BwCardHeaderComponent } from '@biwork/angular/card';
import { BwBarChartComponent } from './bar-chart.component';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const REVENUE_SERIES = [
  { key: 'revenue', label: 'Revenue', data: [42000, 48000, 51000, 47000, 62000, 74000] },
  { key: 'expenses', label: 'Expenses', data: [28000, 31000, 30000, 34000, 36000, 39000] },
];

const meta: Meta<BwBarChartComponent> = {
  title: 'Charts/BarChart',
  component: BwBarChartComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwBarChartComponent, BwCardComponent, BwCardHeaderComponent, BwCardBodyComponent],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwBarChartComponent>;

export const Default: Story = {};

export const StackedHorizontal: Story = {
  render: () => ({
    props: {
      quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
      stackedSeries: [
        { key: 'web', label: 'Web', data: [42, 54, 61, 70] },
        { key: 'mobile', label: 'Mobile', data: [28, 34, 41, 48] },
        { key: 'api', label: 'API', data: [15, 22, 26, 31] },
      ],
    },
    template: `
      <bw-card style="max-width: 36rem; display: block;">
        <bw-card-header title="Channel Breakdown" subtitle="Stacked horizontal bars" />
        <bw-card-body>
          <bw-bar-chart
            [labels]="quarters"
            [series]="stackedSeries"
            orientation="horizontal"
            [stacked]="true"
            [height]="220"
          />
        </bw-card-body>
      </bw-card>
    `,
  }),
};
