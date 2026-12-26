import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress } from './progress.js';

const meta = {
  title: 'Feedback/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: {
    type: 'line',
    value: 60,
    max: 100,
    showValue: true,
    color: 'primary',
    size: 'md',
    label: 'Uploading documents',
    indeterminate: false,
  },
  argTypes: {
    type: {
      control: 'radio',
      options: ['line', 'circle'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    value: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
    },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
};

export const SegmentedLine: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 460 }}>
      <Progress
        label="Pipeline progress"
        segments={[
          { value: 20, label: 'Preparing', color: 'warning' },
          { value: 40, label: 'Progressing', color: 'primary' },
        ]}
      />
      <Progress
        label="Deployment stages (value hidden)"
        showValue={false}
        size="lg"
        segments={[
          { value: 25, label: 'Build', color: 'success' },
          { value: 35, label: 'Test', color: 'primary' },
          { value: 15, label: 'Verify', color: 'warning' },
        ]}
      />
    </div>
  ),
};

export const CircleAndSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
      <Progress type="circle" size="sm" value={35} color="warning" />
      <Progress type="circle" size="md" value={60} color="primary" label="Syncing" />
      <Progress type="circle" size="lg" value={100} color="success" label="Done" />
      <Progress type="circle" size="md" value={45} color="error" showValue={false} label="No value" />
      <Progress type="circle" size="md" indeterminate label="Loading" />
    </div>
  ),
};

export const ColorsAndIndeterminate: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 420 }}>
      <Progress value={40} color="primary" label="Primary" />
      <Progress value={85} color="success" label="Success" />
      <Progress value={55} color="warning" label="Warning" />
      <Progress value={25} color="error" label="Error" />
      <Progress value={70} color="neutral" showValue={false} label="Hidden value" />
      <Progress indeterminate label="Indeterminate" />
    </div>
  ),
};
