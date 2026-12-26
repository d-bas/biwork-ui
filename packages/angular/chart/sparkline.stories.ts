import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwTableComponent } from '@biwork/angular/table';
import { BwSparklineComponent } from './sparkline.component';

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

const meta: Meta<BwSparklineComponent> = {
  title: 'Charts/Sparkline',
  component: BwSparklineComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwSparklineComponent, BwTableComponent],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwSparklineComponent>;

export const Default: Story = {};

export const InsideTableCells: Story = {
  render: () => ({
    props: { services: SERVICE_METRICS },
    template: `
      <bw-table>
        <thead>
          <tr>
            <th>Service</th>
            <th>Line</th>
            <th>Area</th>
            <th>Bars</th>
            <th>Win / Loss</th>
          </tr>
        </thead>
        <tbody>
          @for (svc of services; track svc.name) {
            <tr>
              <td style="font-weight: 500;">{{ svc.name }}</td>
              <td>
                <bw-sparkline [data]="svc.trend" variant="line" [tone]="svc.tone" />
              </td>
              <td>
                <bw-sparkline
                  [data]="svc.trend"
                  variant="area"
                  [tone]="svc.tone"
                  [valueLabel]="svc.trend[svc.trend.length - 1]"
                />
              </td>
              <td>
                <bw-sparkline [data]="svc.bars" variant="bar" tone="primary" [width]="76" [height]="22" />
              </td>
              <td>
                <bw-sparkline [data]="svc.winloss" variant="winloss" [width]="72" [height]="20" />
              </td>
            </tr>
          }
        </tbody>
      </bw-table>
    `,
  }),
};
