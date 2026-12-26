import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Avatar, AvatarGroup } from './avatar.js';

const DEMO_PHOTO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%235561ff'/><stop offset='1' stop-color='%234caf50'/></linearGradient></defs><rect width='128' height='128' fill='url(%23g)'/><circle cx='64' cy='48' r='22' fill='%23fff' fill-opacity='.9'/><path d='M26 114a38 38 0 0 1 76 0' fill='%23fff' fill-opacity='.9'/></svg>";

const meta = {
  title: 'Data Display/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: {
    name: 'Alice Johnson',
    size: 'md',
    shape: 'circle',
    color: 'primary',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    shape: {
      control: 'radio',
      options: ['circle', 'rounded', 'square'],
    },
    color: {
      control: 'select',
      options: ['primary', 'neutral', 'success', 'warning', 'error'],
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'away', 'busy', 'offline'],
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    status: 'online',
  },
};

export const SizesShapesAndFallbacks: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Avatar size="xs" name="Alice Johnson" />
        <Avatar size="sm" name="Alice Johnson" />
        <Avatar size="md" src={DEMO_PHOTO} alt="Profile photo" status="online" />
        <Avatar size="lg" name="Daniel Levi" color="success" status="away" />
        <Avatar size="xl" name="Maria Kim" color="error" status="busy" />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Avatar shape="circle" name="Circle" color="primary" />
        <Avatar shape="rounded" name="Rounded" color="warning" status="online" />
        <Avatar shape="square" name="Square" color="neutral" />
        <Avatar color="neutral" />
        <Avatar color="primary" fallback={<Icon icon={IconBolt} />} />
        <Avatar src="https://invalid.example.test/broken.png" name="Broken Image" color="error" />
      </div>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <AvatarGroup max={4}>
      <Avatar src={DEMO_PHOTO} alt="Anna" />
      <Avatar name="Boris Smirnov" color="success" />
      <Avatar name="Clara Lee" color="warning" />
      <Avatar name="David Chen" color="error" />
      <Avatar name="Elena Volkov" color="primary" />
      <Avatar name="Frank Wu" color="neutral" />
    </AvatarGroup>
  ),
};
