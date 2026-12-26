import { useCallback, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconSearch } from '@tabler/icons-react';
import type { SelectOption } from '@biwork/core';
import { Button } from '../button/index.js';
import { ElementsGroup } from '../elements-group/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { SelectField } from './select-field.js';

const GROUPED_OPTIONS: SelectOption[] = [
  { value: 'single_response', label: 'Single Response', group: 'Basic Fields' },
  { value: 'text_block', label: 'Text Block', group: 'Basic Fields' },
  { value: 'number', label: 'Number', group: 'Basic Fields' },
  { value: 'equals', label: 'Equals', group: 'Conditions' },
  { value: 'not_equals', label: 'Does not equal', group: 'Conditions' },
  { value: 'contains', label: 'Contains', group: 'Conditions' },
  { value: 'save_if_filled', label: 'Save if filled', group: 'Linking', disabled: true },
];

const meta = {
  title: 'Fields/SelectField',
  component: SelectField,
  tags: ['autodocs'],
  args: {
    label: 'Question Field',
    placeholder: 'Select field...',
    options: GROUPED_OPTIONS,
    clearable: true,
    searchable: false,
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
      <div style={{ maxWidth: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SelectField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: 'single_response',
  },
};

export const GroupedWithClientSearch: Story = {
  args: {
    label: 'Select Field (Grouped + Search)',
    searchable: true,
    searchMode: 'client',
    defaultValue: 'equals',
  },
};

export const RemoteBackendSearch: Story = {
  render: () => {
    const allOptions = useMemo(
      () =>
        Array.from({ length: 200 }, (_, i) => ({
          value: `item_${i + 1}`,
          label: `Grant Proposal #${i + 1}`,
          group: i % 2 === 0 ? 'Active' : 'Archived',
        })),
      [],
    );
    const [options, setOptions] = useState<SelectOption[]>(allOptions.slice(0, 20));
    const [loading, setLoading] = useState(false);

    const handleSearch = useCallback(
      (query: string) => {
        setLoading(true);
        window.setTimeout(() => {
          const q = query.trim().toLowerCase();
          const filtered = q
            ? allOptions.filter((o) => o.label.toLowerCase().includes(q))
            : allOptions.slice(0, 20);
          setOptions(filtered);
          setLoading(false);
        }, 350);
      },
      [allOptions],
    );

    return (
      <SelectField
        label="Remote Search (simulated API)"
        prefix={<Icon icon={IconSearch} />}
        searchable
        searchMode="remote"
        searchPlaceholder="Type e.g. 42..."
        loading={loading}
        options={options}
        onSearch={handleSearch}
      />
    );
  },
};

export const DisabledAndInvalid: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <SelectField
        label="Disabled Select"
        options={GROUPED_OPTIONS}
        defaultValue="single_response"
        disabled
      />
      <SelectField
        label="Invalid Select"
        options={GROUPED_OPTIONS}
        error="Please choose a field."
      />
    </div>
  ),
};

export const MultiselectWithChips: Story = {
  render: () => {
    const [selected, setSelected] = useState<string[]>(['single_response', 'equals']);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <SelectField
          label="Multiselect with Chip tags"
          placeholder="Select fields..."
          options={GROUPED_OPTIONS}
          multiple
          searchable
          clearable
          values={selected}
          onValuesChange={setSelected}
        />
        <SelectField
          label="Multiselect (maxVisibleChips = 2)"
          placeholder="Select fields..."
          options={GROUPED_OPTIONS}
          multiple
          maxVisibleChips={2}
          defaultValues={['single_response', 'text_block', 'equals']}
        />
      </div>
    );
  },
};

export const InsideElementsGroup: Story = {
  render: () => (
    <div style={{ maxWidth: 580 }}>
      <ElementsGroup fullWidth>
        <SelectField options={GROUPED_OPTIONS} defaultValue="single_response" clearable />
        <SelectField options={GROUPED_OPTIONS} defaultValue="equals" clearable />
        <InputField placeholder="Value" />
        <Button variant="primary">Apply</Button>
      </ElementsGroup>
    </div>
  ),
};
