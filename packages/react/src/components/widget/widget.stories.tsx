import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart, LineChart, Sparkline } from '../chart/index.js';
import {
  Widget,
  WidgetDelta,
  WidgetGrid,
  WidgetMetric,
  WidgetMetrics,
} from './widget.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const meta = {
  title: 'Layout/Widget',
  component: Widget,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['framed', 'flat', 'bordered'] },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Widget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DashboardLayout: Story = {
  render: () => (
    <WidgetGrid columns={12} gap="1rem">
      <Widget title="Overview" colSpan={12}>
        <WidgetMetrics dividers={false}>
          <WidgetMetric
            label="Revenue"
            value="$228K"
            inlineDelta={<WidgetDelta direction="up" variant="pill">12.5%</WidgetDelta>}
          />
          <WidgetMetric
            label="Orders"
            value="1,234"
            inlineDelta={<WidgetDelta direction="up" variant="pill">8.2%</WidgetDelta>}
          />
          <WidgetMetric
            label="Customers"
            value="8,921"
            inlineDelta={<WidgetDelta direction="up" variant="pill">3.1%</WidgetDelta>}
          />
          <WidgetMetric
            label="Conversion"
            value="3.2%"
            inlineDelta={<WidgetDelta direction="down" variant="pill">0.4%</WidgetDelta>}
          />
        </WidgetMetrics>
      </Widget>

      <Widget
        title="Revenue"
        colSpan={6}
        headerEnd={<WidgetDelta direction="up">12.5%</WidgetDelta>}
      >
        <LineChart
          labels={MONTHS}
          series={[{ key: 'rev', label: 'Revenue', data: [4200, 5800, 4900, 7200, 6100, 8400, 7900, 9200, 8600, 10200, 9800, 11400] }]}
          area
          showDots={false}
          showLegend={false}
          height={210}
          formatValue={(v) => `$${Math.round(v / 1000)}k`}
        />
      </Widget>

      <Widget
        title="Traffic"
        colSpan={6}
        headerEnd={
          <span className="bw-chart__legend">
            <span className="bw-chart__legend-item">
              <span className="bw-chart__legend-dot" style={{ backgroundColor: 'var(--bw-color-primary)' }} />
              Organic
            </span>
            <span className="bw-chart__legend-item">
              <span className="bw-chart__legend-dot" style={{ backgroundColor: 'var(--bw-color-success)' }} />
              Paid
            </span>
          </span>
        }
      >
        <LineChart
          labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
          series={[
            { key: 'org', label: 'Organic', data: [2400, 5100, 8400, 7300, 9600, 8400] },
            { key: 'paid', label: 'Paid', data: [1200, 3400, 5000, 6100, 4200, 5600] },
          ]}
          showDots={false}
          showLegend={false}
          height={210}
        />
      </Widget>

      <Widget title="Monthly Sales" headerEnd="Units sold — Jan to Dec" colSpan={12}>
        <BarChart
          labels={MONTHS}
          series={[{ key: 'units', label: 'Units', data: [18, 32, 28, 46, 38, 52, 42, 56, 48, 60, 53, 58] }]}
          showLegend={false}
          height={220}
        />
      </Widget>
    </WidgetGrid>
  ),
};

export const KeyMetricsWithSparklines: Story = {
  render: () => (
    <Widget title="Key Metrics" headerEnd="Last 30 days">
      <WidgetMetrics dividers>
        <WidgetMetric
          label="Total Revenue"
          value="$228,451"
          meta={
            <>
              <WidgetDelta direction="up">3.3%</WidgetDelta>
              <span>last 30d</span>
            </>
          }
          visual={<Sparkline data={[20, 26, 23, 30, 28, 36, 42]} variant="area" tone="primary" width={92} height={38} showEndDot={false} />}
        />
        <WidgetMetric
          label="Bounce Rate"
          value="42.3%"
          meta={
            <>
              <WidgetDelta direction="down">5.9%</WidgetDelta>
              <span>vs last 7d</span>
            </>
          }
          visual={<Sparkline data={[52, 49, 50, 46, 45, 43, 42]} variant="area" tone="error" width={92} height={38} showEndDot={false} />}
        />
        <WidgetMetric
          label="Active Users"
          value="98K"
          meta={
            <>
              <WidgetDelta direction="up">10.9%</WidgetDelta>
              <span>this month</span>
            </>
          }
          visual={<Sparkline data={[40, 48, 44, 58, 66, 72, 78]} variant="area" tone="success" width={92} height={38} showEndDot={false} />}
        />
      </WidgetMetrics>
    </Widget>
  ),
};

export const TokensOverTime: Story = {
  render: () => (
    <Widget
      title="Tokens Over Time"
      headerEnd={
        <span className="bw-chart__legend">
          <span className="bw-chart__legend-item">
            <span className="bw-chart__legend-dot" style={{ backgroundColor: 'var(--bw-color-primary)' }} />
            Input
          </span>
          <span className="bw-chart__legend-item">
            <span className="bw-chart__legend-dot" style={{ backgroundColor: 'var(--bw-color-success)' }} />
            Output
          </span>
        </span>
      }
    >
      <LineChart
        labels={['09/03', '09/06', '09/09', '09/12', '09/15', '09/18', '09/21', '09/24', '09/27', '09/30']}
        series={[
          { key: 'in', label: 'Input', data: [132000, 52000, 68000, 74000, 91000, 62000, 70000, 54000, 44000, 31000] },
          { key: 'out', label: 'Output', data: [48000, 31000, 44000, 35000, 41000, 29000, 21000, 18000, 14000, 10000] },
        ]}
        showDots={false}
        showLegend={false}
        height={260}
      />
    </Widget>
  ),
};

export const States: Story = {
  render: () => (
    <WidgetGrid columns={2} gap="1rem">
      <Widget title="Loading Widget" headerEnd="Syncing..." loading />
      <Widget title="Empty Widget" headerEnd="Today" empty />
    </WidgetGrid>
  ),
};
