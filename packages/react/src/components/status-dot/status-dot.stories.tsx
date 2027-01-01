import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusDot } from './status-dot.js';

const meta = {
  title: 'Data Display/StatusDot',
  component: StatusDot,
  tags: ['autodocs'],
  args: {
    tone: 'success',
    size: 'md',
    pulse: false,
    ring: false,
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['success', 'warning', 'error', 'info', 'primary', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    color: { control: 'color' },
    pulse: { control: 'boolean' },
    ring: { control: 'boolean' },
  },
} satisfies Meta<typeof StatusDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TonesAndCustomColors: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
      <StatusDot tone="success" label="Success" />
      <StatusDot tone="warning" label="Warning" />
      <StatusDot tone="error" label="Error" />
      <StatusDot tone="info" label="Info" />
      <StatusDot tone="primary" label="Primary" />
      <StatusDot tone="neutral" label="Neutral" />
      <StatusDot color="#9333ea" label="Custom purple" />
      <StatusDot color="#ec4899" pulse label="Custom pulsing pink" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <StatusDot tone="primary" size="xs" label="xs" />
      <StatusDot tone="primary" size="sm" label="sm" />
      <StatusDot tone="primary" size="md" label="md" />
      <StatusDot tone="primary" size="lg" label="lg" />
      <StatusDot tone="primary" size="xl" label="xl" />
      <StatusDot color="#0ea5e9" size={22} label="22px" />
    </div>
  ),
};

export const InlineWithTextSizes: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        fontFamily: 'var(--bw-font-sans)',
      }}
    >
      <div style={{ fontSize: 11 }}>
        <StatusDot tone="success" size="xs" /> EN · Small uppercase code (11px)
      </div>
      <div style={{ fontSize: 14 }}>
        <StatusDot tone="warning" size="sm" /> Service sync pending (14px)
      </div>
      <div style={{ fontSize: 20 }}>
        <StatusDot tone="info" size="md" pulse /> Live stream active (20px)
      </div>
      <div style={{ fontSize: 32, fontWeight: 600 }}>
        <StatusDot color="#10b981" size="lg" /> Heading alignment (32px)
      </div>
    </div>
  ),
};

export const TranslationBadges: Story = {
  render: () => {
    const langs = [
      { code: 'EN', filled: true },
      { code: 'RU', filled: true },
      { code: 'HE', filled: false },
      { code: 'DE', filled: true },
      { code: 'ES', filled: false },
      { code: 'IT', filled: true },
    ];
    return (
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          gap: '0.625rem',
          fontSize: '0.75rem',
          fontFamily: 'var(--bw-font-sans)',
        }}
      >
        {langs.map((l) => (
          <span
            key={l.code}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
          >
            <StatusDot
              size="xs"
              tone={l.filled ? 'success' : 'error'}
              label={`${l.code}: ${l.filled ? 'Translated' : 'Missing'}`}
            />
            {l.code}
          </span>
        ))}
      </div>
    );
  },
};
