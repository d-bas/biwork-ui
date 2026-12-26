import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { RadioOption } from '@biwork/core';
import { BwRadioGroupComponent } from './radio-group.component';

const FIELD_TYPES: RadioOption[] = [
  { value: 'single', label: 'Single Response', description: 'Short answer or choice' },
  { value: 'text', label: 'Text Block', description: 'Rich formatted text' },
  { value: 'number', label: 'Number', description: 'Numeric value with bounds' },
  { value: 'date', label: 'Date Picker', description: 'Calendar date selection' },
  { value: 'file', label: 'File Upload', description: 'Attach PDF or images', disabled: true },
  { value: 'sign', label: 'Signature', description: 'Electronic confirmation' },
];

const meta: Meta<BwRadioGroupComponent> = {
  title: 'Fields/RadioGroup',
  component: BwRadioGroupComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwRadioGroupComponent],
    }),
  ],
  args: {
    label: 'Question Type',
    options: FIELD_TYPES,
    orientation: 'vertical',
    variant: 'default',
    columns: 2,
    size: 'md',
    disabled: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['vertical', 'horizontal', 'grid'],
    },
    variant: {
      control: 'radio',
      options: ['default', 'card'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    columns: {
      control: { type: 'number', min: 1, max: 4 },
    },
  },
};

export default meta;
type Story = StoryObj<BwRadioGroupComponent>;

export const Vertical: Story = {
  render: (args) => ({
    props: { ...args, selected: 'single' },
    template: `
      <bw-radio-group
        [label]="label"
        [options]="options"
        [(value)]="selected"
        [orientation]="orientation"
        [variant]="variant"
        [columns]="columns"
        [size]="size"
        [disabled]="disabled"
      />
    `,
  }),
};

export const Horizontal: Story = {
  render: () => ({
    props: {
      selected: 'internal',
      options: [
        { value: 'public', label: 'Public' },
        { value: 'authenticated', label: 'Authenticated only' },
        { value: 'internal', label: 'Internal' },
      ],
    },
    template: `
      <bw-radio-group
        label="Visibility"
        orientation="horizontal"
        [options]="options"
        [(value)]="selected"
      />
    `,
  }),
};

export const Grid: Story = {
  render: () => ({
    props: { options: FIELD_TYPES, selected: 'single' },
    template: `
      <div style="max-width: 620px;">
        <bw-radio-group
          label="Field Type (Grid, 2 columns)"
          orientation="grid"
          [columns]="2"
          [options]="options"
          [(value)]="selected"
        />
      </div>
    `,
  }),
};

export const GridCards: Story = {
  render: () => ({
    props: { options: FIELD_TYPES, selected: 'single' },
    template: `
      <div style="max-width: 720px;">
        <bw-radio-group
          label="Choose Question Format (Grid + Card variant, 3 columns)"
          orientation="grid"
          [columns]="3"
          variant="card"
          [options]="options"
          [(value)]="selected"
        />
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    props: {
      opts: [
        { value: 'a', label: 'Option A' },
        { value: 'b', label: 'Option B' },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 420px;">
        <bw-radio-group label="Invalid" error="Please select one option." [options]="opts" />
        <bw-radio-group label="Disabled group" [disabled]="true" value="a" [options]="opts" />
      </div>
    `,
  }),
};
