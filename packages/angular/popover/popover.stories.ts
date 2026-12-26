import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { OverlayPlacement } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import {
  BwPopoverBodyComponent,
  BwPopoverComponent,
  BwPopoverFooterComponent,
  BwPopoverHeaderComponent,
} from './popover.component';

const meta: Meta<BwPopoverComponent> = {
  title: 'Overlays/Popover',
  component: BwPopoverComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwPopoverComponent,
        BwPopoverHeaderComponent,
        BwPopoverBodyComponent,
        BwPopoverFooterComponent,
        BwButtonComponent,
        BwIconComponent,
        BwInputFieldComponent,
      ],
    }),
  ],
  args: {
    placement: 'bottom-start',
    offset: 8,
    flip: true,
    shift: true,
    backdrop: 'none',
    closeOnOutsideClick: true,
    closeOnEscape: true,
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
    backdrop: {
      control: 'select',
      options: ['none', 'dim', 'glass', 'dim-glass'],
    },
  },
};

export default meta;
type Story = StoryObj<BwPopoverComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-popover
        [placement]="placement"
        [offset]="offset"
        [flip]="flip"
        [shift]="shift"
        [backdrop]="backdrop"
        [closeOnOutsideClick]="closeOnOutsideClick"
        [closeOnEscape]="closeOnEscape"
        [width]="300"
      >
        <bw-button bwPopoverTrigger variant="secondary">
          <bw-icon bwStartIcon name="settings" />
          Configure field
        </bw-button>
        <bw-popover-header [closable]="true" subtitle="Quickly update field settings.">
          Field Options
        </bw-popover-header>
        <bw-popover-body>
          <div style="display: flex; flex-direction: column; gap: 0.625rem;">
            <bw-input-field size="sm" label="Field Key" value="single_response" />
            <bw-input-field size="sm" label="Placeholder" placeholder="Type here..." />
          </div>
        </bw-popover-body>
        <bw-popover-footer>
          <bw-button variant="primary" size="sm">Apply</bw-button>
        </bw-popover-footer>
      </bw-popover>
    `,
  }),
};

export const Placements: Story = {
  render: () => ({
    props: {
      placements: ['top', 'right', 'bottom', 'left'] as OverlayPlacement[],
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; padding: 4rem 2rem;">
        @for (p of placements; track p) {
          <bw-popover [placement]="p" [width]="210">
            <bw-button bwPopoverTrigger variant="secondary" size="sm">{{ p }}</bw-button>
            <bw-popover-body>
              Opened at <code>{{ p }}</code> relative to trigger.
            </bw-popover-body>
          </bw-popover>
        }
      </div>
    `,
  }),
};

export const WithGlassBackdrop: Story = {
  render: () => ({
    template: `
      <bw-popover backdrop="glass" [width]="300">
        <bw-button bwPopoverTrigger variant="secondary">
          <bw-icon bwStartIcon name="info-circle" />
          Info with glass backdrop
        </bw-button>
        <bw-popover-header [closable]="true">
          <bw-icon bwCardHeaderStart name="info-circle" color="var(--bw-color-primary)" />
          Dependency Note
        </bw-popover-header>
        <bw-popover-body>
          This popover uses the subtle glass backdrop effect while staying anchored to its button.
        </bw-popover-body>
      </bw-popover>
    `,
  }),
};

export const ExternalAnchor: Story = {
  render: () => ({
    props: {
      isOpen: false,
    },
    template: `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <bw-button variant="primary" size="sm" (click)="isOpen = !isOpen">Toggle popover</bw-button>
        <button #anchorBtn type="button" class="bw-button" data-variant="secondary" data-size="sm">
          <span class="bw-button__content">Target anchor</span>
        </button>
        <bw-popover [(open)]="isOpen" [anchor]="anchorBtn" placement="right" [width]="220">
          <bw-popover-body>Anchored to a separate element via template ref.</bw-popover-body>
        </bw-popover>
      </div>
    `,
  }),
};
