import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwStatComponent, BwStatGroupComponent } from './stat.component';

const meta: Meta<BwStatComponent> = {
  title: 'Data Display/Stat',
  component: BwStatComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwStatComponent, BwStatGroupComponent, BwIconComponent],
    }),
  ],
  args: {
    label: 'Active Applicants',
    value: '12,480',
    delta: '+14.2%',
    trend: 'up',
    helperText: 'vs. last month',
    variant: 'card',
    tone: 'primary',
    size: 'md',
    loading: false,
    clickable: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['card', 'soft', 'accent', 'plain'] },
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'error'] },
    trend: { control: 'select', options: ['up', 'down', 'flat'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwStatComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, spark: [18, 22, 20, 29, 31, 35, 34, 44] },
    template: `
      <div style="max-width: 19rem;">
        <bw-stat
          [label]="label"
          [value]="value"
          [delta]="delta"
          [trend]="trend"
          [helperText]="helperText"
          [variant]="variant"
          [tone]="tone"
          [size]="size"
          [loading]="loading"
          [clickable]="clickable"
          [sparkline]="spark"
        >
          <bw-icon bwStatIcon name="eye" />
        </bw-stat>
      </div>
    `,
  }),
};

export const DashboardGrid: Story = {
  render: () => ({
    props: {
      sparkUp: [12, 18, 15, 22, 28, 26, 35, 42],
      sparkDown: [45, 40, 38, 30, 26, 22, 19, 15],
    },
    template: `
      <bw-stat-group [columns]="4">
        <bw-stat
          label="Total Submissions"
          value="8,420"
          delta="+18.4%"
          trend="up"
          helperText="last 30 days"
          tone="primary"
          [sparkline]="sparkUp"
        >
          <bw-icon bwStatIcon name="bolt" />
        </bw-stat>
        <bw-stat
          label="Approval Rate"
          value="94.6"
          suffix="%"
          delta="+2.1%"
          trend="up"
          helperText="target 92%"
          tone="success"
          variant="accent"
          [progress]="94.6"
        >
          <bw-icon bwStatIcon name="check" />
        </bw-stat>
        <bw-stat
          label="Error Rate"
          value="0.42"
          suffix="%"
          delta="-0.18%"
          trend="down"
          [invertTrend]="true"
          helperText="improved"
          tone="warning"
          [sparkline]="sparkDown"
        >
          <bw-icon bwStatIcon name="alert-circle" />
        </bw-stat>
        <bw-stat
          label="Avg. Review Time"
          value="3.2"
          suffix="days"
          delta="0.0%"
          trend="flat"
          helperText="unchanged"
          tone="neutral"
          variant="soft"
        />
      </bw-stat-group>
    `,
  }),
};

export const LoadingAndClickable: Story = {
  render: () => ({
    template: `
      <bw-stat-group [columns]="3">
        <bw-stat label="Pending Grants" value="0" [loading]="true" tone="primary" />
        <bw-stat
          label="Budget Utilized"
          value="48.2K"
          prefix="$"
          [progress]="68"
          progressLabel="Annual goal"
          tone="primary"
          [clickable]="true"
        />
        <bw-stat
          label="Overdue Reviews"
          value="19"
          delta="+5"
          trend="up"
          [invertTrend]="true"
          helperText="requires attention"
          tone="error"
          variant="accent"
          [clickable]="true"
        />
      </bw-stat-group>
    `,
  }),
};
