import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwInlineSelectFieldComponent } from './inline-select-field.component';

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

const meta: Meta<BwInlineSelectFieldComponent> = {
  title: 'Fields/InlineSelectField',
  component: BwInlineSelectFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwInlineSelectFieldComponent],
    }),
  ],
  args: {
    variant: 'soft',
    tone: 'primary',
    size: 'md',
    options: STATUS_OPTIONS,
    value: 'all',
    clearable: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['ghost', 'underline', 'soft', 'plain'] },
    tone: { control: 'select', options: ['default', 'primary', 'muted'] },
    size: { control: 'select', options: ['inherit', 'sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwInlineSelectFieldComponent>;

export const Default: Story = {};

export const InSentenceAndFilters: Story = {
  render: () => ({
    props: {
      status: 'review',
      range: '30d',
      op: 'equals',
      statusOptions: STATUS_OPTIONS,
      rangeOptions: RANGE_OPTIONS,
      opOptions: [
        { value: 'equals', label: 'Equals' },
        { value: 'not_equals', label: 'Does not equal' },
        { value: 'contains', label: 'Contains' },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <p style="margin: 0; font-size: 0.9375rem; line-height: 1.6;">
          Show proposals with status
          <bw-inline-select-field
            variant="underline"
            tone="primary"
            [options]="statusOptions"
            [(value)]="status"
          />
          created in the
          <bw-inline-select-field
            variant="soft"
            tone="primary"
            [options]="rangeOptions"
            [(value)]="range"
          />.
        </p>

        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <bw-inline-select-field
            prefix="Status:"
            variant="soft"
            tone="default"
            size="sm"
            [clearable]="true"
            [options]="statusOptions"
            [(value)]="status"
          />
          <bw-inline-select-field
            variant="ghost"
            tone="muted"
            size="sm"
            [options]="opOptions"
            [(value)]="op"
          />
        </div>
      </div>
    `,
  }),
};
