import type { Meta, StoryObj } from '@storybook/react-vite';
import { BIWORK_PALETTE, type BiWorkColorShade, type BiWorkPaletteName } from '@biwork/tokens';

const GROUPS: Array<{ name: BiWorkPaletteName; title: string; prefix: string }> = [
  { name: 'primary', title: 'Primary', prefix: 'P' },
  { name: 'success', title: 'Success', prefix: 'S' },
  { name: 'warning', title: 'Warning', prefix: 'W' },
  { name: 'error', title: 'Error', prefix: 'E' },
  { name: 'neutral', title: 'Neutral', prefix: 'N' },
];

const SHADES: BiWorkColorShade[] = [50, 75, 100, 200, 300, 400, 500];

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

const meta = {
  title: 'Foundations/Colors',
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Palette: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
      }}
    >
      {GROUPS.map((group) => (
        <div
          key={group.name}
          style={{
            padding: '1.125rem',
            borderRadius: 'var(--bw-radius-xl)',
            backgroundColor: 'var(--bw-color-surface)',
            border: '1px solid var(--bw-color-border-subtle)',
            boxShadow: 'var(--bw-shadow-card)',
          }}
        >
          <h3
            style={{
              margin: '0 0 0.875rem',
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--bw-color-foreground)',
            }}
          >
            {group.title}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {SHADES.map((shade) => {
              const hex = BIWORK_PALETTE[group.name][shade];
              return (
                <div
                  key={shade}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 36,
                      flexShrink: 0,
                      borderRadius: 'var(--bw-radius-md)',
                      backgroundColor: `var(--bw-${group.name}-${shade})`,
                      border: '1px solid rgb(15 23 42 / 0.06)',
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'var(--bw-color-foreground)',
                      }}
                    >
                      {group.prefix}
                      {shade}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--bw-color-foreground-muted)' }}>
                      {hex}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--bw-color-foreground-muted)' }}>
                      {hexToRgb(hex)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  ),
};
