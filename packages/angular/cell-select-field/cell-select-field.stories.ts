import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { SelectOption } from '@biwork/core';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwCellSelectFieldComponent } from './cell-select-field.component';

const VISIBILITY_OPTIONS: ReadonlyArray<SelectOption> = [
  { value: 'public', label: 'Public', description: 'Visible to everyone' },
  { value: 'workspace', label: 'Workspace', description: 'Signed-in members only' },
  { value: 'private', label: 'Private', description: 'Only invited editors' },
];

const FREQUENCY_OPTIONS: ReadonlyArray<SelectOption> = [
  { value: 'instant', label: 'Instant' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'daily', label: 'Daily digest' },
  { value: 'weekly', label: 'Weekly summary' },
];

const RETENTION_OPTIONS: ReadonlyArray<SelectOption> = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '1y', label: '1 year' },
];

const meta: Meta<BwCellSelectFieldComponent> = {
  title: 'Fields/CellSelectField',
  component: BwCellSelectFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwCellSelectFieldComponent, BwIconComponent],
    }),
  ],
  args: {
    label: 'Visibility',
    description: 'Control who can view and submit this form.',
    options: VISIBILITY_OPTIONS,
    value: 'workspace',
    size: 'md',
    variant: 'ghost',
    tone: 'default',
    clearable: false,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    variant: { control: 'select', options: ['ghost', 'soft', 'underline', 'plain'] },
    tone: { control: 'select', options: ['default', 'primary', 'muted'] },
  },
};

export default meta;
type Story = StoryObj<BwCellSelectFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 28rem;">
        <bw-cell-select-field
          [label]="label"
          [description]="description"
          [options]="options"
          [(value)]="value"
          [size]="size"
          [variant]="variant"
          [tone]="tone"
          [clearable]="clearable"
          [disabled]="disabled"
        />
      </div>
    `,
  }),
};

export const VariantsAndStates: Story = {
  render: () => ({
    props: {
      visibilityOptions: VISIBILITY_OPTIONS,
      frequencyOptions: FREQUENCY_OPTIONS,
      retentionOptions: RETENTION_OPTIONS,
      visibility: 'workspace',
      frequency: 'daily',
      retention: '90d',
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem; max-width: 32rem;">
        <bw-cell-select-field
          label="Visibility"
          description="Control who can view this resource."
          [options]="visibilityOptions"
          [(value)]="visibility"
          variant="soft"
          tone="primary"
        >
          <bw-icon bwCellIcon name="eye" />
        </bw-cell-select-field>

        <bw-cell-select-field
          label="Notification cadence"
          [options]="frequencyOptions"
          [(value)]="frequency"
          [clearable]="true"
        >
          <bw-icon bwCellIcon name="settings" />
        </bw-cell-select-field>

        <bw-cell-select-field
          label="Audit retention"
          description="Logs older than this period are archived."
          [options]="retentionOptions"
          [(value)]="retention"
          variant="underline"
          error="Enterprise plan requires at least 30 days."
        />

        <bw-cell-select-field
          label="Disabled setting"
          [options]="retentionOptions"
          value="30d"
          [disabled]="true"
        />
      </div>
    `,
  }),
};
