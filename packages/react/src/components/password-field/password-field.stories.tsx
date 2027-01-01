import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconLock } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { PasswordField } from './password-field.js';

const meta = {
  title: 'Fields/PasswordField',
  component: PasswordField,
  tags: ['autodocs'],
  args: {
    label: 'Password',
    placeholder: 'Enter password...',
    size: 'md',
    disabled: false,
    readOnly: false,
    optional: false,
    required: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PasswordField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValueAndHelper: Story = {
  args: {
    label: 'New Password',
    required: true,
    defaultValue: 'Sup3rSecret!',
    helperText: 'Minimum 8 characters with letters and numbers.',
    autoComplete: 'new-password',
  },
};

export const WithPrefix: Story = {
  args: {
    label: 'Password',
    prefix: <Icon icon={IconLock} />,
    defaultValue: 'BiWork2026!',
  },
};

export const Invalid: Story = {
  args: {
    label: 'Current Password',
    defaultValue: '1234',
    error: 'Password must be at least 8 characters long.',
  },
};

export const ControlledVisibility: Story = {
  render: () => {
    const [visible, setVisible] = useState(false);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <PasswordField
          label="API Secret"
          defaultValue="sk_live_demo_value"
          visible={visible}
          onVisibleChange={setVisible}
        />
        <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
          Visibility: {visible ? 'shown' : 'hidden'}
        </span>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <PasswordField size="sm" label="Small" defaultValue="secret123" />
      <PasswordField size="md" label="Medium" defaultValue="secret123" />
      <PasswordField size="lg" label="Large" defaultValue="secret123" />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    label: 'Password',
    disabled: true,
    defaultValue: 'secret123',
  },
};
