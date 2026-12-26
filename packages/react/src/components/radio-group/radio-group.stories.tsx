import type { Meta, StoryObj } from '@storybook/react-vite';
import type { RadioOption } from '@biwork/core';
import { RadioGroup } from './radio-group.js';

const FIELD_TYPES: RadioOption[] = [
  { value: 'single', label: 'Single Response', description: 'Short answer or choice' },
  { value: 'text', label: 'Text Block', description: 'Rich formatted text' },
  { value: 'number', label: 'Number', description: 'Numeric value with bounds' },
  { value: 'date', label: 'Date Picker', description: 'Calendar date selection' },
  { value: 'file', label: 'File Upload', description: 'Attach PDF or images', disabled: true },
  { value: 'sign', label: 'Signature', description: 'Electronic confirmation' },
];

const meta = {
  title: 'Fields/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  args: {
    label: 'Question Type',
    options: FIELD_TYPES,
    defaultValue: 'single',
    orientation: 'vertical',
    variant: 'default',
    columns: 2,
    size: 'md',
    disabled: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['vertical', 'horizontal', 'grid'],
    },
    variant: {
      control: 'radio',
      options: ['default', 'card'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    columns: {
      control: { type: 'number', min: 1, max: 4 },
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
  },
};

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
    label: 'Visibility',
    defaultValue: 'internal',
    options: [
      { value: 'public', label: 'Public' },
      { value: 'authenticated', label: 'Authenticated only' },
      { value: 'internal', label: 'Internal' },
    ],
  },
};

export const Grid: Story = {
  render: () => (
    <div style={{ maxWidth: 620 }}>
      <RadioGroup
        label="Field Type (Grid, 2 columns)"
        orientation="grid"
        columns={2}
        defaultValue="single"
        options={FIELD_TYPES}
      />
    </div>
  ),
};

export const GridCards: Story = {
  render: () => (
    <div style={{ maxWidth: 720 }}>
      <RadioGroup
        label="Choose Question Format (Grid + Card variant, 3 columns)"
        orientation="grid"
        columns={3}
        variant="card"
        defaultValue="single"
        options={FIELD_TYPES}
      />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: 420 }}>
      <RadioGroup
        label="Invalid"
        error="Please select one option."
        options={[
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ]}
      />
      <RadioGroup
        label="Disabled group"
        disabled
        defaultValue="a"
        options={[
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ]}
      />
    </div>
  ),
};
