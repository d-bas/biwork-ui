import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { OverlayPlacement, TooltipBubbleTone } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwTooltipBubbleComponent } from './tooltip-bubble.component';

const ALL_PLACEMENTS: OverlayPlacement[] = [
  'top-start',
  'top',
  'top-end',
  'bottom-start',
  'bottom',
  'bottom-end',
  'left-start',
  'left',
  'left-end',
  'right-start',
  'right',
  'right-end',
];

const meta: Meta<BwTooltipBubbleComponent> = {
  title: 'Overlays/TooltipBubble',
  component: BwTooltipBubbleComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTooltipBubbleComponent, BwButtonComponent],
    }),
  ],
  args: {
    placement: 'top',
    tone: 'inverse',
    size: 'md',
    arrow: true,
  },
  argTypes: {
    placement: {
      control: 'select',
      options: ALL_PLACEMENTS,
    },
    tone: {
      control: 'select',
      options: ['inverse', 'surface', 'primary', 'success', 'warning', 'error'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <bw-tooltip-bubble [placement]="placement" [tone]="tone" [size]="size" [arrow]="arrow">
        Tooltip bubble content
      </bw-tooltip-bubble>
    `,
  }),
};

export default meta;
type Story = StoryObj<BwTooltipBubbleComponent>;

export const Default: Story = {};

export const AllDirections: Story = {
  render: () => ({
    props: { placements: ALL_PLACEMENTS },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, minmax(120px, 1fr)); gap: 1.25rem; padding: 1rem;">
        @for (p of placements; track p) {
          <div style="display: flex; justify-content: center;">
            <bw-tooltip-bubble [placement]="p">{{ p }}</bw-tooltip-bubble>
          </div>
        }
      </div>
    `,
  }),
};

export const TonesAndSizes: Story = {
  render: () => ({
    props: {
      tones: ['inverse', 'surface', 'primary', 'success', 'warning', 'error'] as TooltipBubbleTone[],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <div style="display: flex; flex-wrap: wrap; gap: 0.875rem;">
          @for (t of tones; track t) {
            <bw-tooltip-bubble [tone]="t" placement="top">{{ t }}</bw-tooltip-bubble>
          }
        </div>
        <div style="display: flex; align-items: center; gap: 1rem;">
          <bw-tooltip-bubble size="sm" tone="primary">42%</bw-tooltip-bubble>
          <bw-tooltip-bubble size="md">Tooltip</bw-tooltip-bubble>
          <bw-tooltip-bubble size="lg" tone="surface">Detailed hint message for the field</bw-tooltip-bubble>
        </div>
      </div>
    `,
  }),
};

export const AnchoredInteractive: Story = {
  render: () => ({
    props: {
      placements: ALL_PLACEMENTS,
      placement: 'top' as OverlayPlacement,
      isOpen: true,
      select(p: OverlayPlacement) {
        this['placement'] = p;
        this['isOpen'] = true;
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; align-items: center; gap: 1.25rem; padding: 4rem 2rem;">
        <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.375rem; max-width: 520px;">
          @for (p of placements; track p) {
            <bw-button size="sm" [variant]="placement === p ? 'primary' : 'secondary'" (click)="select(p)">
              {{ p }}
            </bw-button>
          }
        </div>

        <button #anchorBtn type="button" class="bw-button" data-variant="secondary" data-size="md" (click)="isOpen = !isOpen">
          <span class="bw-button__content">Toggle bubble</span>
        </button>

        <bw-tooltip-bubble [anchor]="anchorBtn" [(open)]="isOpen" [placement]="placement" [offset]="10">
          Anchored: {{ placement }}
        </bw-tooltip-bubble>
      </div>
    `,
  }),
};
