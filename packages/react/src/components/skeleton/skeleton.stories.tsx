import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardBody, CardHeader } from '../card/index.js';
import { Skeleton } from './skeleton.js';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  args: {
    variant: 'text',
    animated: true,
    lines: 1,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'rect', 'circle', 'button'],
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <Skeleton {...args} />
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 400 }}>
      <Skeleton variant="text" lines={3} />
      <Skeleton variant="rect" height={88} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Skeleton variant="circle" />
        <Skeleton variant="button" />
      </div>
    </div>
  ),
};

export const CardPlaceholder: Story = {
  render: () => (
    <div style={{ maxWidth: 460 }}>
      <Card>
        <CardHeader
          start={<Skeleton variant="circle" width={36} height={36} />}
          end={<Skeleton variant="button" width={72} height={30} />}
        >
          <Skeleton variant="text" width={180} height={16} />
        </CardHeader>
        <CardBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <Skeleton variant="text" lines={3} />
            <Skeleton variant="rect" height={36} />
          </div>
        </CardBody>
      </Card>
    </div>
  ),
};
