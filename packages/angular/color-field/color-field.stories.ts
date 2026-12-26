import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwColorFieldComponent } from './color-field.component';

const meta: Meta<BwColorFieldComponent> = {
  title: 'Fields/ColorField',
  component: BwColorFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwColorFieldComponent],
    }),
  ],
  args: {
    label: 'Brand Color',
    value: '#3241ff',
    views: ['swatches', 'spectrum', 'sliders'],
    showAlpha: false,
    clearable: true,
    disabled: false,
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwColorFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <div style="max-width: 280px;">
        <bw-color-field
          [label]="label"
          [(value)]="value"
          [views]="views"
          [showAlpha]="showAlpha"
          [clearable]="clearable"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const WithAlphaAndSpectrumDefault: Story = {
  render: () => ({
    props: { tint: '#4caf50cc' },
    template: `
      <div style="max-width: 280px;">
        <bw-color-field
          label="Overlay tint"
          [(value)]="tint"
          defaultView="spectrum"
          [showAlpha]="true"
        />
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 280px;">
        <bw-color-field label="Disabled" value="#607d8b" [disabled]="true" />
        <bw-color-field label="Error" [value]="null" error="Color is required." />
      </div>
    `,
  }),
};
