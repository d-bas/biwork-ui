import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconPlus, IconSettings } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Slider } from './slider.js';

const meta = {
  title: 'Fields/Slider',
  component: Slider,
  tags: ['autodocs'],
  args: {
    label: 'Threshold',
    min: 0,
    max: 100,
    step: 1,
    valueDisplay: 'bubble',
    alwaysShowValue: false,
    range: false,
    withInput: false,
    disabled: false,
    size: 'md',
  },
  argTypes: {
    valueDisplay: {
      control: 'radio',
      options: ['bubble', 'text', 'none'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 460 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: 40,
    alwaysShowValue: true,
    formatValue: (v) => `${v}%`,
  },
};

export const DiscreteValuesAndMarks: Story = {
  args: {
    label: 'Response Limit',
    values: [0, 10, 25, 50, 75, 100],
    defaultValue: 25,
    alwaysShowValue: true,
    marks: [
      { value: 0, label: '0' },
      { value: 10, label: '10' },
      { value: 25, label: '25' },
      { value: 50, label: '50' },
      { value: 75, label: '75' },
      { value: 100, label: 'Max' },
    ],
  },
};

export const RangeMode: Story = {
  args: {
    label: 'Budget Range ($k)',
    range: true,
    min: 0,
    max: 100,
    step: 5,
    defaultValue: [20, 75],
    valueDisplay: 'text',
    formatValue: (v) => `$${v}k`,
    marks: [
      { value: 0, label: '$0' },
      { value: 50, label: '$50k' },
      { value: 100, label: '$100k' },
    ],
  },
};

export const WithIcons: Story = {
  args: {
    label: 'Sensitivity',
    defaultValue: 60,
    startIcon: <Icon icon={IconSettings} />,
    endIcon: <Icon icon={IconPlus} />,
    valueDisplay: 'text',
    formatValue: (v) => `${v}%`,
  },
};

export const WithNumberField: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      <Slider
        label="Single Slider + NumberField"
        defaultValue={35}
        withInput
        valueDisplay="none"
        min={0}
        max={100}
      />
      <Slider
        label="Range Slider + Min/Max NumberFields"
        range
        defaultValue={[20, 80]}
        withInput
        valueDisplay="bubble"
        min={0}
        max={100}
        step={5}
      />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    label: 'Disabled Slider',
    defaultValue: 50,
    disabled: true,
    valueDisplay: 'text',
  },
};
