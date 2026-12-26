import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwTextAreaFieldComponent } from './text-area-field.component';

const meta: Meta<BwTextAreaFieldComponent> = {
  title: 'Fields/TextAreaField',
  component: BwTextAreaFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTextAreaFieldComponent],
    }),
  ],
  args: {
    label: 'Email message',
    placeholder: 'This text will be sent when answers do not match your own...',
    helperText: 'Supports plain text up to 240 characters.',
    size: 'md',
    rows: 3,
    autoResize: false,
    clearable: true,
    showCount: true,
    maxLength: 240,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    resize: { control: 'select', options: ['none', 'vertical', 'horizontal', 'both'] },
  },
};

export default meta;
type Story = StoryObj<BwTextAreaFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 32rem;">
        <bw-text-area-field
          [label]="label"
          [placeholder]="placeholder"
          [helperText]="helperText"
          [size]="size"
          [rows]="rows"
          [autoResize]="autoResize"
          [clearable]="clearable"
          [showCount]="showCount"
          [maxLength]="maxLength"
          [disabled]="disabled"
        />
      </div>
    `,
  }),
};

export const Variants: Story = {
  render: () => ({
    props: {
      notes: 'First line of notes.\nKeep typing to watch the field expand automatically.',
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 32rem;">
        <bw-text-area-field
          label="Auto-resize notes"
          [optional]="true"
          [autoResize]="true"
          [minRows]="2"
          [maxRows]="6"
          [value]="notes"
          [showCount]="true"
        />
        <bw-text-area-field
          label="Description with error"
          [required]="true"
          [rows]="3"
          value="Too short"
          error="Please provide at least 20 characters."
          [showCount]="true"
          [maxLength]="120"
        />
        <bw-text-area-field
          label="Disabled field"
          [rows]="2"
          [disabled]="true"
          value="Read-only archived content."
        />
      </div>
    `,
  }),
};
