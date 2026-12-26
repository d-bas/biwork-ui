import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextAreaField } from './text-area-field.js';

const meta = {
  title: 'Fields/TextAreaField',
  component: TextAreaField,
  tags: ['autodocs'],
  args: {
    label: 'Email message',
    placeholder: 'This text will be sent when answers do not match your own...',
    helperText: 'Supports plain text up to 240 characters.',
    size: 'md',
    rows: 3,
    autoResize: false,
    clearable: true,
    showCount: true,
    maxLength: 240,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    resize: { control: 'select', options: ['none', 'vertical', 'horizontal', 'both'] },
  },
} satisfies Meta<typeof TextAreaField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '32rem' }}>
      <TextAreaField {...args} />
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '32rem' }}>
      <TextAreaField
        label="Auto-resize notes"
        optional
        autoResize
        minRows={2}
        maxRows={6}
        defaultValue={'First line of notes.\nKeep typing to watch the field expand automatically.'}
        showCount
      />
      <TextAreaField
        label="Description with error"
        required
        rows={3}
        defaultValue="Too short"
        error="Please provide at least 20 characters."
        showCount
        maxLength={120}
      />
      <TextAreaField
        label="Disabled field"
        rows={2}
        disabled
        defaultValue="Read-only archived content."
      />
    </div>
  ),
};
