import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconAlertCircle, IconBolt, IconCheck, IconEye } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Stat, StatGroup } from './stat.js';

const meta = {
  title: 'Data Display/Stat',
  component: Stat,
  tags: ['autodocs'],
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
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '19rem' }}>
      <Stat
        {...args}
        icon={<Icon icon={IconEye} />}
        sparkline={[18, 22, 20, 29, 31, 35, 34, 44]}
      />
    </div>
  ),
};

export const DashboardGrid: Story = {
  render: () => (
    <StatGroup columns={4}>
      <Stat
        label="Total Submissions"
        value="8,420"
        delta="+18.4%"
        trend="up"
        helperText="last 30 days"
        tone="primary"
        icon={<Icon icon={IconBolt} />}
        sparkline={[12, 18, 15, 22, 28, 26, 35, 42]}
      />
      <Stat
        label="Approval Rate"
        value="94.6"
        suffix="%"
        delta="+2.1%"
        trend="up"
        helperText="target 92%"
        tone="success"
        variant="accent"
        icon={<Icon icon={IconCheck} />}
        progress={94.6}
      />
      <Stat
        label="Error Rate"
        value="0.42"
        suffix="%"
        delta="-0.18%"
        trend="down"
        invertTrend
        helperText="improved"
        tone="warning"
        icon={<Icon icon={IconAlertCircle} />}
        sparkline={[45, 40, 38, 30, 26, 22, 19, 15]}
      />
      <Stat
        label="Avg. Review Time"
        value="3.2"
        suffix="days"
        delta="0.0%"
        trend="flat"
        helperText="unchanged"
        tone="neutral"
        variant="soft"
      />
    </StatGroup>
  ),
};

export const LoadingAndClickable: Story = {
  render: () => (
    <StatGroup columns={3}>
      <Stat label="Pending Grants" value="0" loading tone="primary" />
      <Stat
        label="Budget Utilized"
        value="48.2K"
        prefix="$"
        progress={68}
        progressLabel="Annual goal"
        tone="primary"
        clickable
        onClick={() => undefined}
      />
      <Stat
        label="Overdue Reviews"
        value="19"
        delta="+5"
        trend="up"
        invertTrend
        helperText="requires attention"
        tone="error"
        variant="accent"
        clickable
      />
    </StatGroup>
  ),
};
