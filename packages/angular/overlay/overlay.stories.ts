import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { OverlayBackdrop, OverlayPlacement, OverlayPosition } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import {
  BwCardBodyComponent,
  BwCardComponent,
  BwCardFooterComponent,
  BwCardHeaderComponent,
} from '@biwork/angular/card';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwOverlayComponent } from './overlay.component';

const meta: Meta<BwOverlayComponent> = {
  title: 'Overlays/Overlay',
  component: BwOverlayComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwOverlayComponent,
        BwCardComponent,
        BwCardHeaderComponent,
        BwCardBodyComponent,
        BwCardFooterComponent,
        BwButtonComponent,
        BwIconComponent,
        BwInputFieldComponent,
      ],
    }),
  ],
  args: {
    open: false,
    position: 'center',
    backdrop: 'dim',
    closeOnBackdropClick: true,
    closeOnEscape: true,
  },
};

export default meta;
type Story = StoryObj<BwOverlayComponent>;

export const ModalWithBackdrops: Story = {
  render: () => ({
    props: {
      modes: ['none', 'dim', 'glass', 'dim-glass'] as OverlayBackdrop[],
      active: null as OverlayBackdrop | null,
      open(mode: OverlayBackdrop) {
        this['active'] = mode;
      },
      close() {
        this['active'] = null;
      },
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
        @for (mode of modes; track mode) {
          <bw-button variant="secondary" (click)="open(mode)">Backdrop: {{ mode }}</bw-button>
        }

        <bw-overlay
          [open]="active !== null"
          (closed)="close()"
          position="center"
          [backdrop]="active ?? 'dim'"
        >
          <div style="width: 440px; max-width: 100%;">
            <bw-card variant="dialog" role="dialog" [ariaModal]="true" ariaLabelledBy="ng-modal-title">
              <bw-card-header
                titleId="ng-modal-title"
                [subtitle]="'Backdrop mode: ' + active"
                [closable]="true"
                (closed)="close()"
              >
                Edit Field Configuration
              </bw-card-header>
              <bw-card-body>
                <div style="display: flex; flex-direction: column; gap: 0.875rem;">
                  <bw-input-field label="Eligibility Quiz Name" value="HCPF Eligibility Quiz" />
                  <bw-input-field label="Field Description" [optional]="true" placeholder="Describe usage..." />
                </div>
              </bw-card-body>
              <bw-card-footer align="end" [subtle]="true">
                <bw-button variant="ghost" size="sm" (click)="close()">Cancel</bw-button>
                <bw-button variant="primary" size="sm" (click)="close()">Save</bw-button>
              </bw-card-footer>
            </bw-card>
          </div>
        </bw-overlay>
      </div>
    `,
  }),
};

export const ViewportPositions: Story = {
  render: () => ({
    props: {
      positions: [
        'top-left',
        'top',
        'top-right',
        'left',
        'center',
        'right',
        'bottom-left',
        'bottom',
        'bottom-right',
      ] as OverlayPosition[],
      pos: null as OverlayPosition | null,
      openPos(p: OverlayPosition) {
        this['pos'] = p;
      },
      close() {
        this['pos'] = null;
      },
      get isDrawer() {
        return this['pos'] === 'left' || this['pos'] === 'right';
      },
    },
    template: `
      <div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(110px, 140px)); gap: 0.5rem;">
          @for (p of positions; track p) {
            <bw-button variant="secondary" size="sm" (click)="openPos(p)">{{ p }}</bw-button>
          }
        </div>

        <bw-overlay
          [open]="pos !== null"
          (closed)="close()"
          [position]="pos ?? 'center'"
          backdrop="dim-glass"
        >
          <div [style.width.px]="isDrawer ? 360 : 380" style="max-width: 100%;">
            <bw-card variant="dialog" [scrollable]="true">
              <bw-card-header
                [subtitle]="isDrawer ? 'Pinned flush drawer panel' : 'Position: ' + pos"
                [closable]="true"
                (closed)="close()"
              >
                {{ isDrawer ? 'Side Panel' : 'Positioned Overlay' }}
              </bw-card-header>
              <bw-card-body>
                <p style="margin: 0;">Press Escape or click outside to close.</p>
              </bw-card-body>
              <bw-card-footer align="end" [subtle]="true">
                <bw-button variant="primary" size="sm" (click)="close()">Done</bw-button>
              </bw-card-footer>
            </bw-card>
          </div>
        </bw-overlay>
      </div>
    `,
  }),
};

export const AnchoredPlacements: Story = {
  render: () => ({
    props: {
      placements: [
        'top-start',
        'top',
        'top-end',
        'right-start',
        'right',
        'right-end',
        'bottom-end',
        'bottom',
        'bottom-start',
        'left-end',
        'left',
        'left-start',
      ] as OverlayPlacement[],
      placement: null as OverlayPlacement | null,
      toggle(p: OverlayPlacement) {
        this['placement'] = this['placement'] === p ? null : p;
      },
      close() {
        this['placement'] = null;
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; align-items: center; gap: 1.25rem; padding: 4.5rem 2rem;">
        <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.375rem; max-width: 520px;">
          @for (p of placements; track p) {
            <bw-button
              size="sm"
              [variant]="placement === p ? 'primary' : 'secondary'"
              (click)="toggle(p)"
            >
              {{ p }}
            </bw-button>
          }
        </div>

        <button #anchorBtn type="button" class="bw-button" data-variant="secondary" data-size="md">
          <bw-icon name="settings" />
          <span class="bw-button__content">Anchor element</span>
        </button>

        <bw-overlay
          [open]="placement !== null"
          (closed)="close()"
          [anchor]="anchorBtn"
          [placement]="placement ?? 'bottom-start'"
          backdrop="none"
          [offset]="8"
        >
          <div style="width: 220px;">
            <bw-card variant="popover">
              <bw-card-header [divider]="false" [closable]="true" (closed)="close()">
                {{ placement }}
              </bw-card-header>
              <bw-card-body>Anchored smoothly with flip &amp; shift protection.</bw-card-body>
            </bw-card>
          </div>
        </bw-overlay>
      </div>
    `,
  }),
};

export const ContextMenu: Story = {
  render: () => ({
    props: {
      point: null as { x: number; y: number } | null,
      onContext(event: MouseEvent) {
        event.preventDefault();
        this['point'] = { x: event.clientX, y: event.clientY };
      },
      close() {
        this['point'] = null;
      },
    },
    template: `
      <div
        (contextmenu)="onContext($event)"
        style="height: 220px; display: flex; align-items: center; justify-content: center; border: 1px dashed var(--bw-color-border); border-radius: var(--bw-radius-lg); background-color: var(--bw-color-surface); color: var(--bw-color-foreground-secondary); font-size: 14px; user-select: none;"
      >
        Right-click anywhere here to open Context Menu

        <bw-overlay
          [open]="point !== null"
          (closed)="close()"
          [anchor]="point"
          placement="right-start"
          [offset]="2"
          layer="dropdown"
          backdrop="none"
        >
          <div style="width: 200px;">
            <bw-card variant="menu" role="menu">
              <bw-button variant="ghost" size="sm" [fullWidth]="true" (click)="close()">
                <bw-icon bwStartIcon name="eye" />
                Preview
              </bw-button>
              <bw-button variant="ghost" size="sm" [fullWidth]="true" (click)="close()">
                <bw-icon bwStartIcon name="settings" />
                Configure
              </bw-button>
              <div style="height: 1px; margin: 0.25rem 0; background-color: var(--bw-color-border-subtle);"></div>
              <bw-button variant="ghost" size="sm" [fullWidth]="true" (click)="close()">
                <bw-icon bwStartIcon name="trash" color="var(--bw-color-danger)" />
                Delete
              </bw-button>
            </bw-card>
          </div>
        </bw-overlay>
      </div>
    `,
  }),
};
