import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconPlus } from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { Divider } from './divider.js';

const meta = {
  title: 'Layout/Divider',
  component: Divider,
  tags: ['autodocs'],
  args: {
    orientation: 'horizontal',
    variant: 'solid',
    tone: 'default',
    spacing: 'md',
    align: 'center',
    inset: false,
  },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    variant: { control: 'select', options: ['solid', 'dashed', 'dotted'] },
    tone: { control: 'select', options: ['subtle', 'default', 'strong'] },
    spacing: { control: 'select', options: ['none', 'xs', 'sm', 'md', 'lg'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const VariantsAndLabels: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '34rem' }}>
      <Divider tone="subtle" />
      <Divider tone="default" variant="dashed" />
      <Divider tone="strong" variant="dotted" />

      <Divider tone="default" align="start">
        Conditional Logic
      </Divider>
      <Divider tone="default" align="center">
        OR
      </Divider>
      <Divider tone="default" align="end">
        End of section
      </Divider>

      <Divider tone="default">
        <Button size="sm" variant="secondary" startIcon={<Icon icon={IconPlus} />}>
          Add Single Response
        </Button>
        <span style={{ fontSize: '0.6875rem', fontWeight: 600 }}>OR</span>
        <Button size="sm" variant="secondary" startIcon={<Icon icon={IconPlus} />}>
          Add Text Block
        </Button>
      </Divider>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', height: '1.75rem' }}>
      <span style={{ fontSize: '0.875rem' }}>Draft</span>
      <Divider orientation="vertical" tone="default" />
      <span style={{ fontSize: '0.875rem' }}>Review</span>
      <Divider orientation="vertical" tone="default" variant="dashed" />
      <span style={{ fontSize: '0.875rem' }}>Published</span>
    </div>
  ),
};
