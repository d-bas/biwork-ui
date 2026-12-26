import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconSearch } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { InputField } from './input-field.js';

const meta = {
  title: 'Fields/InputField',
  component: InputField,
  tags: ['autodocs'],
  args: {
    label: 'Field Name',
    placeholder: 'Enter field name...',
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
} satisfies Meta<typeof InputField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OptionalWithHelper: Story = {
  args: {
    label: 'Field Description',
    optional: true,
    placeholder: 'Describe how this field is used',
    helperText: 'This text will be sent in an email when answers do not match your criteria.',
  },
};

export const Required: Story = {
  args: {
    label: 'Eligibility Quiz Name',
    required: true,
    defaultValue: 'HCPF Eligibility Quiz',
  },
};

export const ReadOnly: Story = {
  args: {
    label: 'Action',
    readOnly: true,
    defaultValue: 'Reveal this field',
  },
};

export const Invalid: Story = {
  args: {
    label: 'Associated Grant Proposal',
    defaultValue: '',
    placeholder: 'College Intake Form',
    error: 'Please enter a grant proposal name.',
  },
};

export const WithPrefixAndSuffix: Story = {
  args: {
    label: 'Search Fields',
    prefix: <Icon icon={IconSearch} />,
    suffix: '⌘K',
    placeholder: 'Find a field...',
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <InputField size="sm" label="Small" placeholder="Value" />
      <InputField size="md" label="Medium" placeholder="Value" />
      <InputField size="lg" label="Large" placeholder="Value" />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    label: 'Field ID',
    disabled: true,
    defaultValue: 'fld_01hq9x7m2',
  },
};
