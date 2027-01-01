import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FilterBarItem } from '@biwork/core';
import { Button } from '../button/index.js';
import { FilterBar } from './filter-bar.js';

const INITIAL_ITEMS: FilterBarItem[] = [
  { id: 'status', label: 'Status', value: 'Active' },
  { id: 'tag:vip', label: 'Tag', value: 'VIP', color: 'warning' },
  { id: 'group', label: 'Group', value: 'Regular', color: 'neutral' },
];

const meta = {
  title: 'Tables & Scheduling/FilterBar',
  component: FilterBar,
  tags: ['autodocs'],
  args: {
    items: INITIAL_ITEMS,
    showLabel: true,
    showClearAll: true,
    alwaysShowClearAll: false,
    surface: 'plain',
    size: 'sm',
    chipVariant: 'soft',
    chipColor: 'primary',
    chipShape: 'pill',
  },
  argTypes: {
    surface: {
      control: 'radio',
      options: ['plain', 'subtle'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    chipVariant: {
      control: 'select',
      options: ['soft', 'outline', 'solid'],
    },
    chipColor: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    chipShape: {
      control: 'radio',
      options: ['pill', 'rounded'],
    },
  },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [items, setItems] = useState<FilterBarItem[]>(INITIAL_ITEMS);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <FilterBar
          {...args}
          items={items}
          onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
          onClearAll={() => setItems([])}
        />
        {items.length === 0 && (
          <div>
            <Button variant="secondary" size="sm" onClick={() => setItems(INITIAL_ITEMS)}>
              Restore filters
            </Button>
          </div>
        )}
      </div>
    );
  },
};

export const SubtleSurface: Story = {
  render: () => {
    const [items, setItems] = useState<FilterBarItem[]>([
      { id: 'search', label: 'Search', value: 'anna' },
      { id: 'status', label: 'Status', value: 'Active', color: 'success' },
      { id: 'tag:morning', label: 'Tag', value: 'Morning', color: 'primary' },
    ]);
    return (
      <FilterBar
        items={items}
        surface="subtle"
        showLabel
        alwaysShowClearAll
        onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => setItems([])}
      />
    );
  },
};

export const LocalizedRtl: Story = {
  render: () => {
    const [items, setItems] = useState<FilterBarItem[]>([
      { id: 'status', label: 'סטטוס', value: 'פעיל', color: 'success' },
      { id: 'tag:vip', label: 'תגית', value: 'VIP', color: 'warning' },
    ]);
    return (
      <div dir="rtl" lang="he">
        <FilterBar
          items={items}
          surface="subtle"
          showLabel
          chipVariant="outline"
          labels={{
            title: 'מסננים פעילים',
            clearAll: 'נקה הכל',
            removeItem: 'הסר את {label}',
          }}
          onRemove={(id) => setItems((prev) => prev.filter((item) => item.id !== id))}
          onClearAll={() => setItems([])}
        />
      </div>
    );
  },
};
