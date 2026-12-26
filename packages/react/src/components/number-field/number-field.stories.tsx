import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/index.js';
import { ElementsGroup } from '../elements-group/index.js';
import { NumberField } from './number-field.js';

const meta = {
  title: 'Fields/NumberField',
  component: NumberField,
  tags: ['autodocs'],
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
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: 10,
  },
};

export const MinMaxDecimal: Story = {
  args: {
    label: 'Score (0.0 – 5.0)',
    defaultValue: 2.5,
    min: 0,
    max: 5,
    step: 0.1,
    precision: 1,
    helperText: 'Use ArrowUp/Down (Shift × 10) or stepper buttons.',
  },
};

export const CurrencyAndClearable: Story = {
  args: {
    label: 'Budget Limit',
    prefix: '$',
    suffix: 'USD',
    defaultValue: 1250,
    min: 0,
    step: 50,
    clearable: true,
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <NumberField label="Disabled" defaultValue={42} disabled />
      <NumberField label="Read only" defaultValue={100} readOnly />
      <NumberField label="Invalid" defaultValue={-5} error="Value must be at least 0." />
      <NumberField label="Without stepper" defaultValue={7} showStepper={false} />
    </div>
  ),
};

export const InsideElementsGroup: Story = {
  render: () => (
    <div style={{ maxWidth: 440 }}>
      <ElementsGroup fullWidth>
        <NumberField placeholder="Min" defaultValue={10} showStepper={false} />
        <NumberField placeholder="Max" defaultValue={100} showStepper={false} />
        <Button variant="primary">Apply</Button>
      </ElementsGroup>
    </div>
  ),
};
