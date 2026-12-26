import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwBarChartComponent, BwLineChartComponent, BwSparklineComponent } from '@biwork/angular/chart';
import {
  BwWidgetComponent,
  BwWidgetDeltaComponent,
  BwWidgetGridComponent,
  BwWidgetMetricComponent,
  BwWidgetMetricsComponent,
} from './widget.component';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const meta: Meta<BwWidgetComponent> = {
  title: 'Layout/Widget',
  component: BwWidgetComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwWidgetComponent,
        BwWidgetDeltaComponent,
        BwWidgetGridComponent,
        BwWidgetMetricComponent,
        BwWidgetMetricsComponent,
        BwBarChartComponent,
        BwLineChartComponent,
        BwSparklineComponent,
      ],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: ['framed', 'flat', 'bordered'] },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwWidgetComponent>;

export const DashboardLayout: Story = {
  render: () => ({
    props: {
      months: MONTHS,
      shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      revSeries: [
        { key: 'rev', label: 'Revenue', data: [4200, 5800, 4900, 7200, 6100, 8400, 7900, 9200, 8600, 10200, 9800, 11400] },
      ],
      trafficSeries: [
        { key: 'org', label: 'Organic', data: [2400, 5100, 8400, 7300, 9600, 8400] },
        { key: 'paid', label: 'Paid', data: [1200, 3400, 5000, 6100, 4200, 5600] },
      ],
      salesSeries: [
        { key: 'units', label: 'Units', data: [18, 32, 28, 46, 38, 52, 42, 56, 48, 60, 53, 58] },
      ],
      fmtK: (v: number) => `$${Math.round(v / 1000)}k`,
    },
    template: `
      <bw-widget-grid [columns]="12" gap="1rem">
        <bw-widget title="Overview" [colSpan]="12">
          <bw-widget-metrics [dividers]="false">
            <bw-widget-metric label="Revenue" value="$228K">
              <bw-widget-delta bwMetricDelta direction="up" variant="pill">12.5%</bw-widget-delta>
            </bw-widget-metric>
            <bw-widget-metric label="Orders" value="1,234">
              <bw-widget-delta bwMetricDelta direction="up" variant="pill">8.2%</bw-widget-delta>
            </bw-widget-metric>
            <bw-widget-metric label="Customers" value="8,921">
              <bw-widget-delta bwMetricDelta direction="up" variant="pill">3.1%</bw-widget-delta>
            </bw-widget-metric>
            <bw-widget-metric label="Conversion" value="3.2%">
              <bw-widget-delta bwMetricDelta direction="down" variant="pill">0.4%</bw-widget-delta>
            </bw-widget-metric>
          </bw-widget-metrics>
        </bw-widget>

        <bw-widget title="Revenue" [colSpan]="6">
          <bw-widget-delta bwWidgetHeaderEnd direction="up">12.5%</bw-widget-delta>
          <bw-line-chart
            [labels]="months"
            [series]="revSeries"
            [area]="true"
            [showDots]="false"
            [showLegend]="false"
            [height]="210"
            [formatValue]="fmtK"
          />
        </bw-widget>

        <bw-widget title="Traffic" [colSpan]="6">
          <span bwWidgetHeaderEnd class="bw-chart__legend">
            <span class="bw-chart__legend-item">
              <span class="bw-chart__legend-dot" style="background-color: var(--bw-color-primary);"></span>
              Organic
            </span>
            <span class="bw-chart__legend-item">
              <span class="bw-chart__legend-dot" style="background-color: var(--bw-color-success);"></span>
              Paid
            </span>
          </span>
          <bw-line-chart
            [labels]="shortMonths"
            [series]="trafficSeries"
            [showDots]="false"
            [showLegend]="false"
            [height]="210"
          />
        </bw-widget>

        <bw-widget title="Monthly Sales" meta="Units sold — Jan to Dec" [colSpan]="12">
          <bw-bar-chart
            [labels]="months"
            [series]="salesSeries"
            [showLegend]="false"
            [height]="220"
          />
        </bw-widget>
      </bw-widget-grid>
    `,
  }),
};

export const KeyMetricsWithSparklines: Story = {
  render: () => ({
    props: {
      rev: [20, 26, 23, 30, 28, 36, 42],
      bounce: [52, 49, 50, 46, 45, 43, 42],
      users: [40, 48, 44, 58, 66, 72, 78],
    },
    template: `
      <bw-widget title="Key Metrics" meta="Last 30 days">
        <bw-widget-metrics [dividers]="true">
          <bw-widget-metric label="Total Revenue" value="$228,451">
            <ng-container bwMetricMeta>
              <bw-widget-delta direction="up">3.3%</bw-widget-delta>
              <span>last 30d</span>
            </ng-container>
            <bw-sparkline bwMetricVisual [data]="rev" variant="area" tone="primary" [width]="92" [height]="38" [showEndDot]="false" />
          </bw-widget-metric>
          <bw-widget-metric label="Bounce Rate" value="42.3%">
            <ng-container bwMetricMeta>
              <bw-widget-delta direction="down">5.9%</bw-widget-delta>
              <span>vs last 7d</span>
            </ng-container>
            <bw-sparkline bwMetricVisual [data]="bounce" variant="area" tone="error" [width]="92" [height]="38" [showEndDot]="false" />
          </bw-widget-metric>
          <bw-widget-metric label="Active Users" value="98K">
            <ng-container bwMetricMeta>
              <bw-widget-delta direction="up">10.9%</bw-widget-delta>
              <span>this month</span>
            </ng-container>
            <bw-sparkline bwMetricVisual [data]="users" variant="area" tone="success" [width]="92" [height]="38" [showEndDot]="false" />
          </bw-widget-metric>
        </bw-widget-metrics>
      </bw-widget>
    `,
  }),
};

export const TokensOverTime: Story = {
  render: () => ({
    props: {
      dates: ['09/03', '09/06', '09/09', '09/12', '09/15', '09/18', '09/21', '09/24', '09/27', '09/30'],
      series: [
        { key: 'in', label: 'Input', data: [132000, 52000, 68000, 74000, 91000, 62000, 70000, 54000, 44000, 31000] },
        { key: 'out', label: 'Output', data: [48000, 31000, 44000, 35000, 41000, 29000, 21000, 18000, 14000, 10000] },
      ],
    },
    template: `
      <bw-widget title="Tokens Over Time">
        <span bwWidgetHeaderEnd class="bw-chart__legend">
          <span class="bw-chart__legend-item">
            <span class="bw-chart__legend-dot" style="background-color: var(--bw-color-primary);"></span>
            Input
          </span>
          <span class="bw-chart__legend-item">
            <span class="bw-chart__legend-dot" style="background-color: var(--bw-color-success);"></span>
            Output
          </span>
        </span>
        <bw-line-chart
          [labels]="dates"
          [series]="series"
          [showDots]="false"
          [showLegend]="false"
          [height]="260"
        />
      </bw-widget>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    template: `
      <bw-widget-grid [columns]="2" gap="1rem">
        <bw-widget title="Loading Widget" meta="Syncing..." [loading]="true" />
        <bw-widget title="Empty Widget" meta="Today" [empty]="true" />
      </bw-widget-grid>
    `,
  }),
};
