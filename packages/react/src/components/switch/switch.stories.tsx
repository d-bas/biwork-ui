import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconCheck, IconX } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Switch } from './switch.js';

const meta = {
  title: 'Fields/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    label: 'Required field',
    size: 'md',
    color: 'primary',
    labelPosition: 'right',
    disabled: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    labelPosition: {
      control: 'radio',
      options: ['right', 'left'],
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultChecked: true,
  },
};

export const WithOnOffText: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Switch label="Email notifications" onText="On" offText="Off" defaultChecked />
      <Switch label="Auto-save drafts" onText="On" offText="Off" defaultChecked={false} />
      <Switch
        label="Large Hebrew text"
        size="lg"
        color="success"
        onText="פועל"
        offText="כבוי"
        defaultChecked
      />
    </div>
  ),
};

export const WithThumbIcon: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Switch
        label="Checked / Unchecked icons"
        defaultChecked
        checkedIcon={<Icon icon={IconCheck} strokeWidth={2.5} />}
        uncheckedIcon={<Icon icon={IconX} strokeWidth={2.5} />}
      />
      <Switch
        size="lg"
        color="success"
        label="Icon + On/Off text"
        onText="On"
        offText="Off"
        defaultChecked
        checkedIcon={<Icon icon={IconCheck} strokeWidth={2.5} />}
        uncheckedIcon={<Icon icon={IconX} strokeWidth={2.5} />}
      />
    </div>
  ),
};

export const ConceptCardStyle: Story = {
  render: () => (
    <div
      style={{
        maxWidth: 340,
        padding: '0.875rem 1rem',
        borderRadius: 'var(--bw-radius-lg)',
        border: '1px solid var(--bw-color-border-subtle)',
        backgroundColor: 'var(--bw-color-surface)',
        boxShadow: 'var(--bw-shadow-card)',
      }}
    >
      <Switch
        label="Private"
        description="Toggle if a user needs to be authenticated to view form."
        labelPosition="left"
        defaultChecked
      />
    </div>
  ),
};

export const SizesColorsAndStates: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Switch size="sm" label="Small" defaultChecked />
        <Switch size="md" label="Medium" defaultChecked />
        <Switch size="lg" label="Large" defaultChecked />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem' }}>
        <Switch color="primary" label="primary" defaultChecked />
        <Switch color="success" label="success" defaultChecked />
        <Switch color="warning" label="warning" defaultChecked />
        <Switch color="error" label="error" defaultChecked />
        <Switch color="neutral" label="neutral" defaultChecked />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Switch label="Disabled off" disabled />
        <Switch label="Disabled on" defaultChecked disabled />
      </div>
    </div>
  ),
};
