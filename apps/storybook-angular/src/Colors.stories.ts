import { type Meta, type StoryObj } from '@storybook/angular';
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

const meta: Meta = {
  title: 'Foundations/Colors',
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj;

export const Palette: Story = {
  render: () => ({
    props: {
      groups: GROUPS.map((g) => ({
        ...g,
        swatches: SHADES.map((shade) => {
          const hex = BIWORK_PALETTE[g.name][shade];
          return {
            token: `${g.prefix}${shade}`,
            cssVar: `var(--bw-${g.name}-${shade})`,
            hex,
            rgb: hexToRgb(hex),
          };
        }),
      })),
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
        @for (group of groups; track group.name) {
          <div style="padding: 1.125rem; border-radius: var(--bw-radius-xl); background-color: var(--bw-color-surface); border: 1px solid var(--bw-color-border-subtle); box-shadow: var(--bw-shadow-card);">
            <h3 style="margin: 0 0 0.875rem; font-size: 16px; font-weight: 600; color: var(--bw-color-foreground);">
              {{ group.title }}
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.625rem;">
              @for (sw of group.swatches; track sw.token) {
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <div
                    [style.background-color]="sw.cssVar"
                    style="width: 64px; height: 36px; flex-shrink: 0; border-radius: var(--bw-radius-md); border: 1px solid rgb(15 23 42 / 0.06);"
                  ></div>
                  <div style="display: flex; flex-direction: column; min-width: 0;">
                    <span style="font-size: 12px; font-weight: 600; color: var(--bw-color-foreground);">{{ sw.token }}</span>
                    <span style="font-size: 11px; color: var(--bw-color-foreground-muted);">{{ sw.hex }}</span>
                    <span style="font-size: 10px; color: var(--bw-color-foreground-muted);">{{ sw.rgb }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </div>
    `,
  }),
};
