import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { FilterBarItem } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwFilterBarComponent } from './filter-bar.component';

const INITIAL_ITEMS: FilterBarItem[] = [
  { id: 'status', label: 'Status', value: 'Active' },
  { id: 'tag:vip', label: 'Tag', value: 'VIP', color: 'warning' },
  { id: 'group', label: 'Group', value: 'Regular', color: 'neutral' },
];

const meta: Meta<BwFilterBarComponent> = {
  title: 'Tables & Scheduling/FilterBar',
  component: BwFilterBarComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwFilterBarComponent, BwButtonComponent],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwFilterBarComponent>;

export const Default: Story = {
  render: (args) => ({
    props: {
      ...args,
      activeItems: [...INITIAL_ITEMS],
      removeItem(item: FilterBarItem) {
        this['activeItems'] = this['activeItems'].filter((x: FilterBarItem) => x.id !== item.id);
      },
      clearItems() {
        this['activeItems'] = [];
      },
      restore() {
        this['activeItems'] = [...INITIAL_ITEMS];
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <bw-filter-bar
          [items]="activeItems"
          [showLabel]="showLabel"
          [showClearAll]="showClearAll"
          [alwaysShowClearAll]="alwaysShowClearAll"
          [surface]="surface"
          [size]="size"
          [chipVariant]="chipVariant"
          [chipColor]="chipColor"
          [chipShape]="chipShape"
          (removed)="removeItem($event)"
          (clearAll)="clearItems()"
        />
        @if (activeItems.length === 0) {
          <div>
            <bw-button variant="secondary" size="sm" (click)="restore()">
              Restore filters
            </bw-button>
          </div>
        }
      </div>
    `,
  }),
};

export const SubtleSurface: Story = {
  render: () => ({
    props: {
      activeItems: [
        { id: 'search', label: 'Search', value: 'anna' },
        { id: 'status', label: 'Status', value: 'Active', color: 'success' },
        { id: 'tag:morning', label: 'Tag', value: 'Morning', color: 'primary' },
      ] as FilterBarItem[],
      removeItem(item: FilterBarItem) {
        this['activeItems'] = this['activeItems'].filter((x: FilterBarItem) => x.id !== item.id);
      },
      clearItems() {
        this['activeItems'] = [];
      },
    },
    template: `
      <bw-filter-bar
        [items]="activeItems"
        surface="subtle"
        [showLabel]="true"
        [alwaysShowClearAll]="true"
        (removed)="removeItem($event)"
        (clearAll)="clearItems()"
      />
    `,
  }),
};

export const LocalizedRtl: Story = {
  render: () => ({
    props: {
      activeItems: [
        { id: 'status', label: 'סטטוס', value: 'פעיל', color: 'success' },
        { id: 'tag:vip', label: 'תגית', value: 'VIP', color: 'warning' },
      ] as FilterBarItem[],
      labels: {
        title: 'מסננים פעילים',
        clearAll: 'נקה הכל',
        removeItem: 'הסר את {label}',
      },
      removeItem(item: FilterBarItem) {
        this['activeItems'] = this['activeItems'].filter((x: FilterBarItem) => x.id !== item.id);
      },
      clearItems() {
        this['activeItems'] = [];
      },
    },
    template: `
      <div dir="rtl" lang="he">
        <bw-filter-bar
          [items]="activeItems"
          surface="subtle"
          [showLabel]="true"
          chipVariant="outline"
          [labels]="labels"
          (removed)="removeItem($event)"
          (clearAll)="clearItems()"
        />
      </div>
    `,
  }),
};
