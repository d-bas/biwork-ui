import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorPicker, ColorPickerField } from './color-picker.js';

const meta = {
  title: 'Fields/ColorPicker',
  component: ColorPicker,
  tags: ['autodocs'],
  args: {
    defaultValue: '#3241ff',
    views: ['swatches', 'spectrum', 'sliders'],
    showAlpha: false,
    showInput: true,
    bordered: true,
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [color, setColor] = useState(args.defaultValue ?? '#3241ff');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
        <ColorPicker {...args} value={color} onChange={setColor} />
        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Selected: <strong>{color}</strong>
        </span>
      </div>
    );
  },
};

export const AllViewsSideBySide: Story = {
  render: () => {
    const [color, setColor] = useState('#4caf50');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
        <ColorPicker views={['swatches']} value={color} onChange={setColor} />
        <ColorPicker views={['spectrum']} showAlpha value={color} onChange={setColor} />
        <ColorPicker views={['sliders']} showAlpha value={color} onChange={setColor} />
      </div>
    );
  },
};

export const FieldDropdown: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <ColorPickerField label="Accent Color" defaultValue="#3241ff" showAlpha />
    </div>
  ),
};
