import { useCallback, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconSearch } from '@tabler/icons-react';
import type { SelectOption } from '@biwork/core';
import { Button } from '../button/index.js';
import { ElementsGroup } from '../elements-group/index.js';
import { Icon } from '../icon/index.js';
import { AutocompleteField } from './autocomplete-field.js';

const SUGGESTIONS: SelectOption[] = [
  { value: 'single_response', label: 'Single Response', group: 'Question Types' },
  { value: 'text_block', label: 'Text Block', group: 'Question Types' },
  { value: 'multiple_choice', label: 'Multiple Choice', group: 'Question Types' },
  { value: 'date_picker', label: 'Date Picker', group: 'Question Types' },
  { value: 'eligibility_quiz', label: 'HCPF Eligibility Quiz', group: 'Templates' },
  { value: 'grant_intake', label: 'College Intake Form', group: 'Templates' },
];

const meta = {
  title: 'Fields/AutocompleteField',
  component: AutocompleteField,
  tags: ['autodocs'],
  args: {
    label: 'Field Name',
    placeholder: 'Type to search or enter custom value...',
    options: SUGGESTIONS,
    minChars: 1,
    openOnFocus: true,
    clearable: true,
    disabled: false,
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 380 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AutocompleteField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenImmediatelyOnFocus: Story = {
  args: {
    label: 'Question Type',
    minChars: 0,
    openOnFocus: true,
    prefix: <Icon icon={IconSearch} />,
  },
};

export const RemoteBackendSearch: Story = {
  render: () => {
    const allOptions = useMemo(
      () =>
        Array.from({ length: 200 }, (_, i) => ({
          value: `grant_${i + 1}`,
          label: `Grant Proposal #${i + 1}`,
          group: i % 2 === 0 ? 'Active' : 'Archived',
        })),
      [],
    );
    const [options, setOptions] = useState<SelectOption[]>([]);
    const [loading, setLoading] = useState(false);

    const handleSearch = useCallback(
      (query: string) => {
        if (!query.trim()) {
          setOptions([]);
          return;
        }
        setLoading(true);
        window.setTimeout(() => {
          const q = query.trim().toLowerCase();
          setOptions(allOptions.filter((o) => o.label.toLowerCase().includes(q)));
          setLoading(false);
        }, 300);
      },
      [allOptions],
    );

    return (
      <AutocompleteField
        label="Remote Autocomplete (simulated API)"
        prefix={<Icon icon={IconSearch} />}
        placeholder="Type e.g. 42..."
        searchMode="remote"
        loading={loading}
        options={options}
        onSearch={handleSearch}
      />
    );
  },
};

export const DisabledAndError: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <AutocompleteField
        label="Disabled"
        options={SUGGESTIONS}
        defaultValue="Single Response"
        disabled
      />
      <AutocompleteField
        label="Invalid"
        options={SUGGESTIONS}
        defaultValue=""
        error="Please enter or select a value."
      />
    </div>
  ),
};

export const InsideElementsGroup: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <ElementsGroup fullWidth>
        <AutocompleteField
          options={SUGGESTIONS}
          minChars={0}
          prefix={<Icon icon={IconSearch} />}
          placeholder="Search field..."
        />
        <Button variant="primary">Open</Button>
      </ElementsGroup>
    </div>
  ),
};
