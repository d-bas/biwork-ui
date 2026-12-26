import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwCellSliderFieldComponent } from './cell-slider-field.component';

const meta: Meta<BwCellSliderFieldComponent> = {
  title: 'Fields/CellSliderField',
  component: BwCellSliderFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwCellSliderFieldComponent, BwIconComponent],
    }),
  ],
  args: {
    label: 'Opacity',
    value: 64,
    min: 0,
    max: 100,
    step: 1,
    suffix: '%',
    size: 'md',
    color: 'primary',
    thumbVisibility: 'dimmed',
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    color: { control: 'select', options: ['primary', 'success', 'warning', 'error', 'neutral'] },
    thumbVisibility: { control: 'select', options: ['dimmed', 'hidden', 'always'] },
  },
};

export default meta;
type Story = StoryObj<BwCellSliderFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 28rem;">
        <bw-cell-slider-field
          [label]="label"
          [(value)]="value"
          [min]="min"
          [max]="max"
          [step]="step"
          [suffix]="suffix"
          [size]="size"
          [color]="color"
          [thumbVisibility]="thumbVisibility"
          [disabled]="disabled"
          [readOnly]="readOnly"
        />
      </div>
    `,
  }),
};

export const ColorsAndFormats: Story = {
  render: () => ({
    props: {
      threshold: 72,
      cache: 48,
      cpu: 85,
      burn: 30,
      duration: 0.35,
      smVal: 35,
      mdVal: 50,
      lgVal: 75,
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem; max-width: 30rem;">
        <bw-cell-slider-field
          label="Confidence threshold"
          description="Minimum score required for auto-approval."
          [(value)]="threshold"
          suffix="%"
          color="primary"
        >
          <bw-icon bwCellIcon name="bolt" />
        </bw-cell-slider-field>

        <bw-cell-slider-field
          label="Cache allocation"
          [(value)]="cache"
          [min]="0"
          [max]="128"
          [step]="4"
          suffix=" GB"
          color="success"
        >
          <bw-icon bwCellIcon name="settings" />
        </bw-cell-slider-field>

        <bw-cell-slider-field
          label="CPU limit"
          [(value)]="cpu"
          suffix="%"
          color="warning"
        >
          <bw-icon bwCellIcon name="info-circle" />
        </bw-cell-slider-field>

        <bw-cell-slider-field
          label="Error budget burn"
          [(value)]="burn"
          suffix="%"
          color="error"
          error="Keep burn rate below 25% for production."
        >
          <bw-icon bwCellIcon name="eye" />
        </bw-cell-slider-field>

        <bw-cell-slider-field
          label="Animation duration"
          [(value)]="duration"
          [min]="0.1"
          [max]="2"
          [step]="0.05"
          [precision]="2"
          suffix=" s"
          color="neutral"
        />

        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.625rem;">
          <bw-cell-slider-field label="Small" [(value)]="smVal" suffix="%" size="sm" color="neutral" />
          <bw-cell-slider-field label="Medium" [(value)]="mdVal" suffix="%" size="md" color="primary" />
          <bw-cell-slider-field label="Large" [(value)]="lgVal" suffix="%" size="lg" color="success" />
        </div>

        <bw-cell-slider-field label="Disabled field" [value]="40" suffix="%" [disabled]="true" />
      </div>
    `,
  }),
};
