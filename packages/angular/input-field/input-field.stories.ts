import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from './input-field.component';

const meta: Meta<BwInputFieldComponent> = {
  title: 'Fields/InputField',
  component: BwInputFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwInputFieldComponent, BwIconComponent],
    }),
  ],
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
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px;">
        <bw-input-field
          [label]="label"
          [placeholder]="placeholder"
          [size]="size"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [optional]="optional"
          [required]="required"
          [helperText]="helperText"
          [error]="error"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<BwInputFieldComponent>;

export const Default: Story = {};

export const OptionalWithHelper: Story = {
  args: {
    label: 'Field Description',
    optional: true,
    placeholder: 'Describe how this field is used',
    helperText: 'This text will be sent in an email when answers do not match your criteria.',
  },
};

export const ReadOnly: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-input-field label="Action" [readOnly]="true" value="Reveal this field" />
      </div>
    `,
  }),
};

export const Invalid: Story = {
  args: {
    label: 'Associated Grant Proposal',
    placeholder: 'College Intake Form',
    error: 'Please enter a grant proposal name.',
  },
};

export const WithPrefixAndSuffix: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-input-field label="Search Fields" placeholder="Find a field...">
          <bw-icon bwPrefix name="search" />
          <span bwSuffix>⌘K</span>
        </bw-input-field>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-input-field label="Field ID" [disabled]="true" value="fld_01hq9x7m2" />
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 420px;">
        <bw-input-field size="sm" label="Small" placeholder="Value" />
        <bw-input-field size="md" label="Medium" placeholder="Value" />
        <bw-input-field size="lg" label="Large" placeholder="Value" />
      </div>
    `,
  }),
};
