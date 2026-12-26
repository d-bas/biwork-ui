import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwElementsGroupComponent } from '@biwork/angular/elements-group';
import { BwNumberFieldComponent } from './number-field.component';

const meta: Meta<BwNumberFieldComponent> = {
  title: 'Fields/NumberField',
  component: BwNumberFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwNumberFieldComponent, BwElementsGroupComponent, BwButtonComponent],
    }),
  ],
  args: {
    label: 'Quantity',
    placeholder: '0',
    step: 1,
    showStepper: true,
    clearable: false,
    disabled: false,
    readOnly: false,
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
type Story = StoryObj<BwNumberFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, val: 10 },
    template: `
      <div style="max-width: 320px;">
        <bw-number-field
          [label]="label"
          [placeholder]="placeholder"
          [(value)]="val"
          [step]="step"
          [showStepper]="showStepper"
          [clearable]="clearable"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const MinMaxDecimal: Story = {
  render: () => ({
    props: { val: 2.5 },
    template: `
      <div style="max-width: 320px;">
        <bw-number-field
          label="Score (0.0 – 5.0)"
          [(value)]="val"
          [min]="0"
          [max]="5"
          [step]="0.1"
          [precision]="1"
          helperText="Use ArrowUp/Down (Shift × 10) or stepper buttons."
        />
      </div>
    `,
  }),
};

export const CurrencyAndClearable: Story = {
  render: () => ({
    props: { val: 1250 },
    template: `
      <div style="max-width: 320px;">
        <bw-number-field label="Budget Limit" [(value)]="val" [min]="0" [step]="50" [clearable]="true">
          <span bwPrefix>$</span>
          <span bwSuffix>USD</span>
        </bw-number-field>
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
        <bw-number-field label="Disabled" [value]="42" [disabled]="true" />
        <bw-number-field label="Read only" [value]="100" [readOnly]="true" />
        <bw-number-field label="Invalid" [value]="-5" error="Value must be at least 0." />
        <bw-number-field label="Without stepper" [value]="7" [showStepper]="false" />
      </div>
    `,
  }),
};

export const InsideElementsGroup: Story = {
  render: () => ({
    template: `
      <div style="max-width: 440px;">
        <bw-elements-group [fullWidth]="true">
          <bw-number-field placeholder="Min" [value]="10" [showStepper]="false" />
          <bw-number-field placeholder="Max" [value]="100" [showStepper]="false" />
          <bw-button variant="primary">Apply</bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};
