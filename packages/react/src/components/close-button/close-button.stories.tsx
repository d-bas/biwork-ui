import type { Meta, StoryObj } from '@storybook/react-vite';
import { CloseButton } from './close-button.js';

const meta = {
  title: 'Actions/CloseButton',
  component: CloseButton,
  tags: ['autodocs'],
  args: {
    size: 'md',
    variant: 'ghost',
    shape: 'rounded',
    tone: 'neutral',
    disabled: false,
    label: 'Close',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
    },
    variant: {
      control: 'select',
      options: ['ghost', 'subtle', 'outline'],
    },
    shape: {
      control: 'select',
      options: ['rounded', 'circle'],
    },
    tone: {
      control: 'select',
      options: ['neutral', 'inherit'],
    },
  },
} satisfies Meta<typeof CloseButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SizesAndVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <CloseButton size="xs" label="Close xs" />
        <CloseButton size="sm" label="Close sm" />
        <CloseButton size="md" label="Close md" />
        <CloseButton size="lg" label="Close lg" />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <CloseButton variant="ghost" />
        <CloseButton variant="subtle" />
        <CloseButton variant="outline" />
        <CloseButton variant="subtle" shape="circle" />
        <CloseButton variant="outline" shape="circle" />
        <CloseButton variant="subtle" disabled />
      </div>

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.5rem 0.875rem',
          borderRadius: '0.5rem',
          backgroundColor: 'var(--bw-color-primary)',
          color: '#ffffff',
          width: 'fit-content',
        }}
      >
        <span style={{ fontSize: '0.875rem' }}>Inherit tone on solid surface</span>
        <CloseButton tone="inherit" size="sm" shape="circle" variant="ghost" />
        <CloseButton tone="inherit" size="sm" shape="circle" variant="subtle" />
        <CloseButton tone="inherit" size="sm" shape="circle" variant="outline" />
      </div>
    </div>
  ),
};

export const CountdownTimer: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
      <CloseButton size="sm" progress={75} label="75% remaining" />
      <CloseButton size="md" progress={40} label="40% remaining" />
      <CloseButton size="lg" duration={5000} label="Auto-close in 5s" />
      <CloseButton size="md" duration={5000} paused label="Paused timer" />
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.5rem 0.75rem',
          borderRadius: '0.5rem',
          backgroundColor: 'var(--bw-color-primary)',
          color: '#ffffff',
        }}
      >
        <span style={{ fontSize: '0.8125rem' }}>Solid surface</span>
        <CloseButton size="md" tone="inherit" duration={5000} label="Auto-close in 5s" />
      </div>
    </div>
  ),
};
