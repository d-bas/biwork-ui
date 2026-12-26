import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InputOtpField } from './input-otp-field.js';

const meta = {
  title: 'Fields/InputOtpField',
  component: InputOtpField,
  tags: ['autodocs'],
  args: {
    label: 'Verification code',
    helperText: 'Enter the 6-digit code sent to your email.',
    length: 6,
    type: 'numeric',
    variant: 'default',
    size: 'md',
    separatorAfter: 3,
    masked: false,
    disabled: false,
  },
  argTypes: {
    type: { control: 'select', options: ['numeric', 'alphanumeric', 'alpha'] },
    variant: { control: 'select', options: ['default', 'grouped'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof InputOtpField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [completed, setCompleted] = useState('');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <InputOtpField {...args} onComplete={setCompleted} />
        {completed && (
          <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
            Completed code: <strong>{completed}</strong>
          </span>
        )}
      </div>
    );
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <InputOtpField
        label="Grouped 6-digit code"
        variant="grouped"
        separatorAfter={3}
        defaultValue="482"
      />
      <InputOtpField
        label="PIN code (masked)"
        length={4}
        masked
        defaultValue="1234"
      />
      <InputOtpField
        label="Invite code (alphanumeric)"
        type="alphanumeric"
        uppercase
        length={6}
        separatorAfter={3}
        defaultValue="AB7"
      />
      <InputOtpField
        label="Invalid code"
        length={4}
        defaultValue="90"
        error="Code has expired. Please request a new one."
      />
    </div>
  ),
};
