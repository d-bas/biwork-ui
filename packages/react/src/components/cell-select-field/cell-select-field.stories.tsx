import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconEye, IconSettings } from '@tabler/icons-react';
import type { SelectOption } from '@biwork/core';
import { Icon } from '../icon/index.js';
import { CellSelectField } from './cell-select-field.js';

const VISIBILITY_OPTIONS: ReadonlyArray<SelectOption> = [
  { value: 'public', label: 'Public', description: 'Visible to everyone' },
  { value: 'workspace', label: 'Workspace', description: 'Signed-in members only' },
  { value: 'private', label: 'Private', description: 'Only invited editors' },
];

const FREQUENCY_OPTIONS: ReadonlyArray<SelectOption> = [
  { value: 'instant', label: 'Instant' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily digest' },
  { value: 'weekly', label: 'Weekly summary' },
];

const RETENTION_OPTIONS: ReadonlyArray<SelectOption> = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '1y', label: '1 year' },
];

const meta = {
  title: 'Fields/CellSelectField',
  component: CellSelectField,
  tags: ['autodocs'],
  args: {
    label: 'Visibility',
    description: 'Control who can view and submit this form.',
    options: VISIBILITY_OPTIONS,
    defaultValue: 'workspace',
    size: 'md',
    variant: 'ghost',
    tone: 'default',
    clearable: false,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    variant: { control: 'select', options: ['ghost', 'soft', 'underline', 'plain'] },
    tone: { control: 'select', options: ['default', 'primary', 'muted'] },
  },
} satisfies Meta<typeof CellSelectField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '28rem' }}>
      <CellSelectField {...args} />
    </div>
  ),
};

export const VariantsAndStates: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', maxWidth: '32rem' }}>
      <CellSelectField
        label="Visibility"
        description="Control who can view this resource."
        icon={<Icon icon={IconEye} />}
        options={VISIBILITY_OPTIONS}
        defaultValue="workspace"
        variant="soft"
        tone="primary"
      />

      <CellSelectField
        label="Notification cadence"
        icon={<Icon icon={IconSettings} />}
        options={FREQUENCY_OPTIONS}
        defaultValue="daily"
        clearable
      />

      <CellSelectField
        label="Audit retention"
        description="Logs older than this period are archived."
        options={RETENTION_OPTIONS}
        defaultValue="90d"
        variant="underline"
        error="Enterprise plan requires at least 30 days."
      />

      <CellSelectField
        label="Disabled setting"
        options={RETENTION_OPTIONS}
        defaultValue="30d"
        disabled
      />
    </div>
  ),
};
