import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconEye, IconInfoCircle, IconSettings } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { CellSliderField } from './cell-slider-field.js';

const meta = {
  title: 'Fields/CellSliderField',
  component: CellSliderField,
  tags: ['autodocs'],
  args: {
    label: 'Opacity',
    defaultValue: 64,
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
} satisfies Meta<typeof CellSliderField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '28rem' }}>
      <CellSliderField {...args} />
    </div>
  ),
};

export const ColorsAndFormats: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', maxWidth: '30rem' }}>
      <CellSliderField
        label="Confidence threshold"
        description="Minimum score required for auto-approval."
        icon={<Icon icon={IconBolt} />}
        defaultValue={72}
        suffix="%"
        color="primary"
      />
      <CellSliderField
        label="Cache allocation"
        icon={<Icon icon={IconSettings} />}
        defaultValue={48}
        min={0}
        max={128}
        step={4}
        suffix=" GB"
        color="success"
      />
      <CellSliderField
        label="CPU limit"
        icon={<Icon icon={IconInfoCircle} />}
        defaultValue={85}
        suffix="%"
        color="warning"
      />
      <CellSliderField
        label="Error budget burn"
        icon={<Icon icon={IconEye} />}
        defaultValue={30}
        suffix="%"
        color="error"
        error="Keep burn rate below 25% for production."
      />
      <CellSliderField
        label="Animation duration"
        defaultValue={0.35}
        min={0.1}
        max={2}
        step={0.05}
        precision={2}
        suffix=" s"
        color="neutral"
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.625rem' }}>
        <CellSliderField label="Small" defaultValue={35} suffix="%" size="sm" color="neutral" />
        <CellSliderField label="Medium" defaultValue={50} suffix="%" size="md" color="primary" />
        <CellSliderField label="Large" defaultValue={75} suffix="%" size="lg" color="success" />
      </div>
      <CellSliderField label="Disabled field" defaultValue={40} suffix="%" disabled />
    </div>
  ),
};
