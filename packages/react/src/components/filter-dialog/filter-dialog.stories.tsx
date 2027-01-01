import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FilterFieldDef, FilterValues } from '@biwork/core';
import { IconFilter } from '@tabler/icons-react';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { FilterBar } from '../filter-bar/index.js';
import { FilterDialog } from './filter-dialog.js';

const DEMO_FIELDS: FilterFieldDef[] = [
  {
    id: 'tags',
    label: 'Tags',
    type: 'multiselect',
    options: [
      { value: 'vip', label: 'VIP', color: '#7c3aed', count: 12 },
      { value: 'morning', label: 'Morning', color: '#0891b2', count: 24 },
      { value: 'evening', label: 'Evening', color: '#2563eb', count: 18 },
      { value: 'promo', label: 'Promo', color: '#16a34a', count: 9 },
      { value: 'callback', label: 'Callback', color: '#d97706', count: 4 },
    ],
  },
  {
    id: 'status',
    label: 'Status',
    type: 'select',
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
      { value: 'archived', label: 'Archived' },
    ],
  },
  {
    id: 'created',
    label: 'Created date',
    type: 'date-range',
  },
  {
    id: 'hasEmail',
    label: 'Has email',
    type: 'boolean',
  },
  {
    id: 'attributes',
    label: 'Characteristics',
    type: 'attributes',
    attributes: [
      { id: 'height', label: 'Height', dataType: 'number', unit: 'cm', groupLabel: 'Body' },
      {
        id: 'goal',
        label: 'Goal',
        dataType: 'select',
        groupLabel: 'Body',
        options: [
          { value: 'strength', label: 'Strength' },
          { value: 'flexibility', label: 'Flexibility' },
        ],
      },
      { id: 'firstAid', label: 'First aid', dataType: 'boolean', groupLabel: 'Work' },
    ],
  },
];

const meta = {
  title: 'Tables & Scheduling/FilterDialog',
  component: FilterDialog,
  tags: ['autodocs'],
  args: {
    open: false,
    fields: DEMO_FIELDS,
    values: { tags: ['vip'], status: 'active' },
    onOpenChange: () => undefined,
    onApply: () => undefined,
  },
} satisfies Meta<typeof FilterDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [values, setValues] = useState<FilterValues>({
      tags: ['vip', 'morning'],
      status: 'active',
    });

    const tags = Array.isArray(values.tags) ? (values.tags as string[]) : [];
    const barItems = [
      ...(typeof values.status === 'string' && values.status
        ? [{ id: 'status', label: 'Status', value: values.status, color: 'success' as const }]
        : []),
      ...tags.map((tid) => ({
        id: `tag:${tid}`,
        label: 'Tag',
        value: tid.toUpperCase(),
        color: 'primary' as const,
      })),
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Button
            variant="secondary"
            startIcon={<IconFilter size={16} />}
            onClick={() => setOpen(true)}
          >
            Filters
            {barItems.length > 0 && (
              <Badge color="primary" variant="soft" size="sm">
                {barItems.length}
              </Badge>
            )}
          </Button>
        </div>

        <FilterBar
          items={barItems}
          showLabel
          onRemove={(id) => {
            if (id === 'status') setValues((prev) => ({ ...prev, status: null }));
            else if (id.startsWith('tag:')) {
              const target = id.slice(4);
              setValues((prev) => ({
                ...prev,
                tags: tags.filter((x) => x !== target),
              }));
            }
          }}
          onClearAll={() => setValues({ tags: [], status: null })}
        />

        <FilterDialog
          open={open}
          onOpenChange={setOpen}
          fields={DEMO_FIELDS}
          values={values}
          onApply={setValues}
        />
      </div>
    );
  },
};
