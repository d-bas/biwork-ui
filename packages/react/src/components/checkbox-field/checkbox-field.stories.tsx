import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CheckboxGroupOption, CheckboxState } from '@biwork/core';
import { CheckboxField, CheckboxGroup } from './checkbox-field.js';

const PERMISSIONS: CheckboxGroupOption[] = [
  { value: 'view', label: 'View responses', description: 'Read submitted entries' },
  { value: 'edit', label: 'Edit fields', description: 'Modify form schema and rules' },
  { value: 'export', label: 'Export data', description: 'Download CSV / JSON reports' },
  { value: 'admin', label: 'Manage billing', disabled: true },
];

const meta = {
  title: 'Fields/CheckboxField',
  component: CheckboxField,
  tags: ['autodocs'],
  args: {
    label: 'Required field',
    size: 'md',
    disabled: false,
    indeterminate: false,
    triState: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof CheckboxField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <CheckboxField label="Unchecked" defaultChecked={false} />
      <CheckboxField label="Checked" defaultChecked />
      <CheckboxField label="Indeterminate" indeterminate />
      <CheckboxField label="Disabled unchecked" disabled />
      <CheckboxField label="Disabled checked" defaultChecked disabled />
      <CheckboxField label="Invalid" error="Please accept the terms." />
    </div>
  ),
};

export const TriStateCycle: Story = {
  render: () => {
    const [state, setState] = useState<CheckboxState>('indeterminate');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <CheckboxField
          label="Three-state filter (click to cycle)"
          description="Cycles: unchecked → checked → indeterminate → unchecked"
          triState
          state={state}
          onStateChange={setState}
        />
        <span style={{ fontSize: 12, color: 'var(--bw-color-foreground-muted)' }}>
          Current state: <strong style={{ color: 'var(--bw-color-foreground)' }}>{state}</strong>
        </span>
      </div>
    );
  },
};

export const GroupWithIndeterminateParent: Story = {
  render: () => {
    const [values, setValues] = useState<string[]>(['view']);
    return (
      <div style={{ maxWidth: 360 }}>
        <CheckboxGroup
          label="Permissions"
          selectAllLabel="Select all permissions"
          options={PERMISSIONS}
          value={values}
          onChange={setValues}
          helperText={`Selected: ${values.length > 0 ? values.join(', ') : 'none'}`}
        />
      </div>
    );
  },
};

export const HorizontalGroup: Story = {
  render: () => (
    <CheckboxGroup
      label="Notification channels"
      orientation="horizontal"
      defaultValue={['email']}
      options={[
        { value: 'email', label: 'Email' },
        { value: 'slack', label: 'Slack' },
        { value: 'sms', label: 'SMS' },
      ]}
    />
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <CheckboxField size="sm" label="Small checkbox" defaultChecked />
      <CheckboxField size="md" label="Medium checkbox" defaultChecked />
      <CheckboxField size="lg" label="Large checkbox" defaultChecked />
    </div>
  ),
};
