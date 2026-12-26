import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwTooltipComponent, BwTooltipContentDirective } from './tooltip.component';

const meta: Meta<BwTooltipComponent> = {
  title: 'Overlays/Tooltip',
  component: BwTooltipComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTooltipComponent, BwTooltipContentDirective, BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    content: 'Additional details about this action',
    placement: 'top',
    tone: 'inverse',
    size: 'md',
    arrow: true,
    trigger: 'hover',
    openDelay: 150,
    closeDelay: 80,
    interactive: false,
    disabled: false,
  },
  argTypes: {
    placement: {
      control: 'select',
      options: [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
        'left',
        'left-start',
        'left-end',
        'right',
        'right-start',
        'right-end',
      ],
    },
    tone: {
      control: 'select',
      options: ['inverse', 'surface', 'primary', 'success', 'warning', 'error'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    trigger: {
      control: 'radio',
      options: ['hover', 'focus', 'click'],
    },
  },
};

export default meta;
type Story = StoryObj<BwTooltipComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="padding: 4rem; display: flex; justify-content: center;">
        <bw-tooltip
          [content]="content"
          [placement]="placement"
          [tone]="tone"
          [size]="size"
          [arrow]="arrow"
          [trigger]="trigger"
          [openDelay]="openDelay"
          [closeDelay]="closeDelay"
          [interactive]="interactive"
          [disabled]="disabled"
        >
          <bw-button variant="secondary">Hover or focus me</bw-button>
        </bw-tooltip>
      </div>
    `,
  }),
};

export const Placements: Story = {
  render: () => ({
    template: `
      <div style="padding: 4rem; display: grid; grid-template-columns: repeat(3, auto); gap: 1rem; justify-content: center;">
        <bw-tooltip content="Top start" placement="top-start">
          <bw-button size="sm">top-start</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Top" placement="top">
          <bw-button size="sm">top</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Top end" placement="top-end">
          <bw-button size="sm">top-end</bw-button>
        </bw-tooltip>

        <bw-tooltip content="Left" placement="left">
          <bw-button size="sm">left</bw-button>
        </bw-tooltip>
        <div></div>
        <bw-tooltip content="Right" placement="right">
          <bw-button size="sm">right</bw-button>
        </bw-tooltip>

        <bw-tooltip content="Bottom start" placement="bottom-start">
          <bw-button size="sm">bottom-start</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Bottom" placement="bottom">
          <bw-button size="sm">bottom</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Bottom end" placement="bottom-end">
          <bw-button size="sm">bottom-end</bw-button>
        </bw-tooltip>
      </div>
    `,
  }),
};

export const TonesAndTriggers: Story = {
  render: () => ({
    template: `
      <div style="padding: 3rem; display: flex; flex-wrap: wrap; gap: 1rem; justify-content: center;">
        <bw-tooltip content="Inverse (default)" tone="inverse">
          <bw-button variant="secondary">Inverse</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Surface card style" tone="surface">
          <bw-button variant="secondary">Surface</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Primary tooltip" tone="primary">
          <bw-button variant="primary">Primary</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Saved successfully" tone="success">
          <bw-button color="success">Success</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Check your input" tone="warning">
          <bw-button color="warning">Warning</bw-button>
        </bw-tooltip>
        <bw-tooltip content="Delete permanently" tone="error">
          <bw-button variant="danger-outline" [iconOnly]="true" ariaLabel="Delete">
            <bw-icon name="trash" />
          </bw-button>
        </bw-tooltip>
        <bw-tooltip trigger="click" [interactive]="true" tone="surface" size="lg">
          <bw-button variant="ghost">
            <bw-icon bwStartIcon name="info-circle" />
            Click me
          </bw-button>
          <ng-template bwTooltipContent>
            <div class="bw-tooltip__rich">
              <strong>Click trigger</strong>
              <span style="color: var(--bw-color-foreground-muted);">Stays open while you interact with it.</span>
            </div>
          </ng-template>
        </bw-tooltip>
      </div>
    `,
  }),
};
