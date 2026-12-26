import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwColorPickerComponent, BwColorPickerFieldComponent } from './color-picker.component';

const meta: Meta<BwColorPickerComponent> = {
  title: 'Fields/ColorPicker',
  component: BwColorPickerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwColorPickerComponent, BwColorPickerFieldComponent],
    }),
  ],
  args: {
    value: '#3241ff',
    views: ['swatches', 'spectrum', 'sliders'],
    showAlpha: false,
    showInput: true,
    bordered: true,
  },
};

export default meta;
type Story = StoryObj<BwColorPickerComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start;">
        <bw-color-picker
          [(value)]="value"
          [views]="views"
          [showAlpha]="showAlpha"
          [showInput]="showInput"
          [bordered]="bordered"
        />
        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Selected: <strong>{{ value }}</strong>
        </span>
      </div>
    `,
  }),
};

export const AllViewsSideBySide: Story = {
  render: () => ({
    props: { color: '#4caf50' },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: flex-start;">
        <bw-color-picker [views]="['swatches']" [(value)]="color" />
        <bw-color-picker [views]="['spectrum']" [showAlpha]="true" [(value)]="color" />
        <bw-color-picker [views]="['sliders']" [showAlpha]="true" [(value)]="color" />
      </div>
    `,
  }),
};

export const FieldDropdown: Story = {
  render: () => ({
    props: { accent: '#3241ff' },
    template: `
      <div style="max-width: 260px;">
        <bw-color-picker-field label="Accent Color" [(value)]="accent" [showAlpha]="true" />
      </div>
    `,
  }),
};
