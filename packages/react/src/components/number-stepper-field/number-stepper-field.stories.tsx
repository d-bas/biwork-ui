import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberStepperField } from './number-stepper-field.js';

const meta = {
  title: 'Fields/NumberStepperField',
  component: NumberStepperField,
  tags: ['autodocs'],
  args: {
    label: 'Seats',
    helperText: 'Hold − or + for continuous stepping.',
    defaultValue: 3,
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
} satisfies Meta<typeof NumberStepperField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '18rem' }}>
      <NumberStepperField
        label="Separated quantity"
        variant="separated"
        defaultValue={2}
        min={0}
        max={10}
      />
      <NumberStepperField
        label="Timeout (decimal step)"
        defaultValue={1.5}
        min={0.5}
        max={10}
        step={0.5}
        precision={1}
        suffix="sec"
      />
      <NumberStepperField
        label="Discount"
        variant="joined"
        defaultValue={15}
        min={0}
        max={100}
        step={5}
        suffix="%"
        fullWidth
      />
      <NumberStepperField
        label="Invalid allocation"
        defaultValue={12}
        max={10}
        error="Maximum allowed is 10."
      />
    </div>
  ),
};
