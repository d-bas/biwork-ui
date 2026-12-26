import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd, KbdGroup } from './kbd.js';

const meta = {
  title: 'Data Display/Kbd',
  component: Kbd,
  tags: ['autodocs'],
  args: {
    size: 'sm',
    variant: 'default',
    children: 'K',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md'],
    },
    variant: {
      control: 'select',
      options: ['default', 'subtle', 'outline'],
    },
  },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CombinationsAndVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <KbdGroup shortcut="Ctrl+K" size="xs" />
        <KbdGroup shortcut="Ctrl+Shift+P" size="sm" />
        <KbdGroup shortcut="⌘+Enter" size="md" />
        <KbdGroup shortcut="Ctrl+D" separator="+" size="sm" />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <KbdGroup shortcut="Ctrl+C" variant="default" />
        <KbdGroup shortcut="Ctrl+V" variant="subtle" />
        <KbdGroup shortcut="Ctrl+X" variant="outline" />
        <KbdGroup keys={['G', 'D']} separator="then" variant="default" />
      </div>

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.875rem',
          color: 'var(--bw-color-foreground-secondary)',
        }}
      >
        <span>Press</span>
        <KbdGroup shortcut="Ctrl+/" size="xs" />
        <span>to open keyboard shortcuts, or</span>
        <Kbd size="xs">Esc</Kbd>
        <span>to close.</span>
      </div>
    </div>
  ),
};
