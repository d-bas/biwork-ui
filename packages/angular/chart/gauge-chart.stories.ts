import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwTableComponent } from '@biwork/angular/table';
import { BwGaugeChartComponent } from './gauge-chart.component';

const meta: Meta<BwGaugeChartComponent> = {
  title: 'Charts/GaugeChart',
  component: BwGaugeChartComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwGaugeChartComponent, BwTableComponent],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwGaugeChartComponent>;

export const Default: Story = {};

export const TonesAndTableCell: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 1.5rem;">
          <bw-gauge-chart [value]="92" label="Uptime" tone="success" />
          <bw-gauge-chart [value]="68" label="CPU Load" tone="warning" />
          <bw-gauge-chart [value]="34" label="Error Rate" tone="error" />
          <bw-gauge-chart [value]="55" label="Capacity" tone="neutral" />
        </div>

        <bw-table style="max-width: 28rem;">
          <thead>
            <tr>
              <th>Service</th>
              <th data-align="center">SLA</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>api-gateway</td>
              <td data-align="center">
                <bw-gauge-chart [value]="99" [size]="38" [strokeWidth]="4" tone="success" [compact]="true" />
              </td>
            </tr>
            <tr>
              <td>auth-service</td>
              <td data-align="center">
                <bw-gauge-chart [value]="84" [size]="38" [strokeWidth]="4" tone="warning" [compact]="true" />
              </td>
            </tr>
            <tr>
              <td>billing-worker</td>
              <td data-align="center">
                <bw-gauge-chart [value]="61" [size]="38" [strokeWidth]="4" tone="error" [compact]="true" />
              </td>
            </tr>
          </tbody>
        </bw-table>
      </div>
    `,
  }),
};
