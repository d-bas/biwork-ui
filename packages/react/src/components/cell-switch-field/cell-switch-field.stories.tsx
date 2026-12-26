import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconEye, IconSettings } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { CellSwitchField } from './cell-switch-field.js';

const meta = {
  title: 'Fields/CellSwitchField',
  component: CellSwitchField,
  tags: ['autodocs'],
  args: {
    label: 'Private',
    description: 'Toggle if a user needs to be authenticated to view form.',
    defaultChecked: true,
    size: 'md',
    color: 'primary',
    highlightWhenChecked: false,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    color: { control: 'select', options: ['primary', 'success', 'warning', 'error', 'neutral'] },
  },
} satisfies Meta<typeof CellSwitchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '28rem' }}>
      <CellSwitchField {...args} />
    </div>
  ),
};

export const ConceptRowAndVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '40rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.875rem' }}>
        <CellSwitchField
          label="Private"
          description="Require sign-in to view this form."
          defaultChecked
        />
        <CellSwitchField
          label="Save to documents"
          description="Attach PDF copy to grantee profile."
          highlightWhenChecked
        />
      </div>

      <CellSwitchField
        label="Compact single-line switch field"
        icon={<Icon icon={IconEye} />}
        onText="On"
        offText="Off"
        defaultChecked
      />

      <CellSwitchField
        label="Maintenance mode"
        description="Temporarily block new submissions."
        icon={<Icon icon={IconSettings} />}
        color="warning"
        error="Cannot disable while backup job is running."
      />
    </div>
  ),
};
