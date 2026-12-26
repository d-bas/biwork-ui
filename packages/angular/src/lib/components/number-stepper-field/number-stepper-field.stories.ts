import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwNumberStepperFieldComponent } from './number-stepper-field.component';

const meta: Meta<BwNumberStepperFieldComponent> = {
  title: 'Fields/NumberStepperField',
  component: BwNumberStepperFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwNumberStepperFieldComponent],
    }),
  ],
  args: {
    label: 'Seats',
    helperText: 'Hold − or + for continuous stepping.',
    value: 3,
    min: 1,
    max: 20,
    step: 1,
    variant: 'joined',
    size: 'md',
    fullWidth: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['joined', 'separated'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwNumberStepperFieldComponent>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 18rem;">
        <bw-number-stepper-field
          label="Separated quantity"
          variant="separated"
          [value]="2"
          [min]="0"
          [max]="10"
        />
        <bw-number-stepper-field
          label="Timeout (decimal step)"
          [value]="1.5"
          [min]="0.5"
          [max]="10"
          [step]="0.5"
          [precision]="1"
          suffix="sec"
        />
        <bw-number-stepper-field
          label="Discount"
          variant="joined"
          [value]="15"
          [min]="0"
          [max]="100"
          [step]="5"
          suffix="%"
          [fullWidth]="true"
        />
        <bw-number-stepper-field
          label="Invalid allocation"
          [value]="12"
          [max]="10"
          error="Maximum allowed is 10."
        />
      </div>
    `,
  }),
};
