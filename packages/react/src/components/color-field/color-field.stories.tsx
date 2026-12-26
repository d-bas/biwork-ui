import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorField } from './color-field.js';

const meta = {
  title: 'Fields/ColorField',
  component: ColorField,
  tags: ['autodocs'],
  args: {
    label: 'Brand Color',
    defaultValue: '#3241ff',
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
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAlphaAndSpectrumDefault: Story = {
  args: {
    label: 'Overlay tint',
    defaultValue: '#4caf50cc',
    defaultView: 'spectrum',
    showAlpha: true,
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <ColorField label="Disabled" defaultValue="#607d8b" disabled />
      <ColorField label="Error" defaultValue={null} error="Color is required." />
    </div>
  ),
};
