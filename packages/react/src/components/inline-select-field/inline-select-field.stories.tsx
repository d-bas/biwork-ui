import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { InlineSelectField } from './inline-select-field.js';

const STATUS_OPTIONS = [
  { value: 'all', label: 'all statuses' },
  { value: 'draft', label: 'draft', description: 'Not yet published' },
  { value: 'review', label: 'in review', description: 'Awaiting approval' },
  { value: 'published', label: 'published' },
];

const RANGE_OPTIONS = [
  { value: '7d', label: 'last 7 days' },
  { value: '30d', label: 'last 30 days' },
  { value: '90d', label: 'last 90 days' },
  { value: 'all', label: 'all time' },
];

const meta = {
  title: 'Fields/InlineSelectField',
  component: InlineSelectField,
  tags: ['autodocs'],
  args: {
    variant: 'soft',
    tone: 'primary',
    size: 'md',
    options: STATUS_OPTIONS,
    defaultValue: 'all',
    clearable: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['ghost', 'underline', 'soft', 'plain'] },
    tone: { control: 'select', options: ['default', 'primary', 'muted'] },
    size: { control: 'select', options: ['inherit', 'sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof InlineSelectField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InSentenceAndFilters: Story = {
  render: () => {
    const [status, setStatus] = useState<string | null>('review');
    const [range, setRange] = useState<string | null>('30d');
    const [op, setOp] = useState<string | null>('equals');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <p style={{ margin: 0, fontSize: '0.9375rem', lineHeight: 1.6 }}>
          Show proposals with status{' '}
          <InlineSelectField
            variant="underline"
            tone="primary"
            options={STATUS_OPTIONS}
            value={status}
            onValueChange={setStatus}
          />{' '}
          created in the{' '}
          <InlineSelectField
            variant="soft"
            tone="primary"
            options={RANGE_OPTIONS}
            value={range}
            onValueChange={setRange}
          />
          .
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <InlineSelectField
            prefix="Status:"
            variant="soft"
            tone="default"
            size="sm"
            clearable
            options={STATUS_OPTIONS}
            value={status}
            onValueChange={setStatus}
          />
          <InlineSelectField
            variant="ghost"
            tone="muted"
            size="sm"
            options={[
              { value: 'equals', label: 'Equals' },
              { value: 'not_equals', label: 'Does not equal' },
              { value: 'contains', label: 'Contains' },
            ]}
            value={op}
            onValueChange={setOp}
          />
        </div>
      </div>
    );
  },
};
