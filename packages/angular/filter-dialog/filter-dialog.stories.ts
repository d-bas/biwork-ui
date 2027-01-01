import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { FilterBarItem, FilterFieldDef, FilterValues } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwFilterBarComponent } from '@biwork/angular/filter-bar';
import { BwFilterDialogComponent } from './filter-dialog.component';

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

const meta: Meta<BwFilterDialogComponent> = {
  title: 'Tables & Scheduling/FilterDialog',
  component: BwFilterDialogComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwFilterDialogComponent, BwFilterBarComponent, BwButtonComponent],
    }),
  ],
  args: {
    open: true,
    fields: DEMO_FIELDS,
    values: { tags: ['vip', 'morning'], status: 'active' },
  },
};

export default meta;
type Story = StoryObj<BwFilterDialogComponent>;

export const Default: Story = {
  render: (args) => ({
    props: {
      ...args,
      dialogOpen: true,
      currentValues: { tags: ['vip', 'morning'], status: 'active' } as FilterValues,
      get barItems(): FilterBarItem[] {
        const v = this['currentValues'] as FilterValues;
        const tags = Array.isArray(v['tags']) ? (v['tags'] as string[]) : [];
        return [
          ...(typeof v['status'] === 'string' && v['status']
            ? [{ id: 'status', label: 'Status', value: v['status'], color: 'success' as const }]
            : []),
          ...tags.map((tid) => ({
            id: `tag:${tid}`,
            label: 'Tag',
            value: tid.toUpperCase(),
            color: 'primary' as const,
          })),
        ];
      },
      onApplyFilters(next: FilterValues) {
        this['currentValues'] = next;
      },
      onRemoveChip(item: FilterBarItem) {
        const v = { ...(this['currentValues'] as FilterValues) };
        if (item.id === 'status') {
          v['status'] = null;
        } else if (item.id.startsWith('tag:')) {
          const target = item.id.slice(4);
          const tags = Array.isArray(v['tags']) ? (v['tags'] as string[]) : [];
          v['tags'] = tags.filter((x) => x !== target);
        }
        this['currentValues'] = v;
      },
      onClearChips() {
        this['currentValues'] = { tags: [], status: null };
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <div>
          <bw-button variant="secondary" (click)="dialogOpen = true">Filters</bw-button>
        </div>

        <bw-filter-bar
          [items]="barItems"
          [showLabel]="true"
          (removed)="onRemoveChip($event)"
          (clearAll)="onClearChips()"
        />

        <bw-filter-dialog
          [(open)]="dialogOpen"
          [fields]="fields"
          [values]="currentValues"
          (apply)="onApplyFilters($event)"
        />
      </div>
    `,
  }),
};
