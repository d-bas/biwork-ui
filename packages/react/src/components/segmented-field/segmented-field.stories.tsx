import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconEye, IconSettings } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { SegmentedField } from './segmented-field.js';

const meta = {
  title: 'Fields/SegmentedField',
  component: SegmentedField,
  tags: ['autodocs'],
  args: {
    label: 'Billing cycle',
    variant: 'solid',
    size: 'md',
    orientation: 'horizontal',
    fullWidth: false,
    disabled: false,
    options: [
      { value: 'monthly', label: 'Monthly' },
      { value: 'quarterly', label: 'Quarterly' },
      { value: 'yearly', label: 'Yearly' },
    ],
  },
  argTypes: {
    variant: { control: 'select', options: ['solid', 'primary', 'outline'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
} satisfies Meta<typeof SegmentedField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [val, setVal] = useState('monthly');
    return <SegmentedField {...args} value={val} onValueChange={setVal} />;
  },
};

export const VariantsAndIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '28rem' }}>
      <SegmentedField
        label="Editor mode (solid + icons)"
        variant="solid"
        defaultValue="preview"
        options={[
          { value: 'build', label: 'Build', icon: <Icon icon={IconBolt} /> },
          { value: 'preview', label: 'Preview', icon: <Icon icon={IconEye} /> },
          { value: 'settings', label: 'Settings', icon: <Icon icon={IconSettings} /> },
        ]}
      />
      <SegmentedField
        label="Primary full width"
        variant="primary"
        fullWidth
        defaultValue="all"
        options={[
          { value: 'all', label: 'All' },
          { value: 'active', label: 'Active' },
          { value: 'archived', label: 'Archived', disabled: true },
        ]}
      />
      <SegmentedField
        label="Outline vertical"
        variant="outline"
        orientation="vertical"
        defaultValue="overview"
        options={[
          { value: 'overview', label: 'Overview', icon: <Icon icon={IconEye} /> },
          { value: 'rules', label: 'Rules', icon: <Icon icon={IconBolt} /> },
          { value: 'config', label: 'Configuration', icon: <Icon icon={IconSettings} /> },
        ]}
      />
    </div>
  ),
};
