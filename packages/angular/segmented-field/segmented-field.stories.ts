import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwSegmentedFieldComponent } from './segmented-field.component';

const meta: Meta<BwSegmentedFieldComponent> = {
  title: 'Fields/SegmentedField',
  component: BwSegmentedFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwSegmentedFieldComponent],
    }),
  ],
  args: {
    label: 'Billing cycle',
    variant: 'solid',
    size: 'md',
    orientation: 'horizontal',
    fullWidth: false,
    disabled: false,
    options: [
      { value: 'monthly', label: 'Monthly' },
      { value: 'quarterly', label: 'Quarterly' },
      { value: 'yearly', label: 'Yearly' },
    ],
  },
  argTypes: {
    variant: { control: 'select', options: ['solid', 'primary', 'outline'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
};

export default meta;
type Story = StoryObj<BwSegmentedFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, val: 'monthly' },
    template: `
      <bw-segmented-field
        [label]="label"
        [variant]="variant"
        [size]="size"
        [orientation]="orientation"
        [fullWidth]="fullWidth"
        [disabled]="disabled"
        [options]="options"
        [(value)]="val"
      />
    `,
  }),
};

export const VariantsAndIcons: Story = {
  render: () => ({
    props: {
      editorOptions: [
        { value: 'build', label: 'Build', iconName: 'bolt' },
        { value: 'preview', label: 'Preview', iconName: 'eye' },
        { value: 'settings', label: 'Settings', iconName: 'settings' },
      ],
      filterOptions: [
        { value: 'all', label: 'All' },
        { value: 'active', label: 'Active' },
        { value: 'archived', label: 'Archived', disabled: true },
      ],
      verticalOptions: [
        { value: 'overview', label: 'Overview', iconName: 'eye' },
        { value: 'rules', label: 'Rules', iconName: 'bolt' },
        { value: 'config', label: 'Configuration', iconName: 'settings' },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 28rem;">
        <bw-segmented-field
          label="Editor mode (solid + icons)"
          variant="solid"
          value="preview"
          [options]="editorOptions"
        />
        <bw-segmented-field
          label="Primary full width"
          variant="primary"
          [fullWidth]="true"
          value="all"
          [options]="filterOptions"
        />
        <bw-segmented-field
          label="Outline vertical"
          variant="outline"
          orientation="vertical"
          value="overview"
          [options]="verticalOptions"
        />
      </div>
    `,
  }),
};
