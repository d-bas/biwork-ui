import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { DialogSize } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import {
  BwDialogBodyComponent,
  BwDialogComponent,
  BwDialogFooterComponent,
  BwDialogHeaderComponent,
} from './dialog.component';

const meta: Meta<BwDialogComponent> = {
  title: 'Overlays/Dialog',
  component: BwDialogComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwDialogComponent,
        BwDialogHeaderComponent,
        BwDialogBodyComponent,
        BwDialogFooterComponent,
        BwButtonComponent,
        BwIconComponent,
        BwInputFieldComponent,
      ],
    }),
  ],
  args: {
    open: false,
    size: 'md',
    position: 'center',
    backdrop: 'dim',
    scrollable: true,
    closeOnBackdropClick: true,
    closeOnEscape: true,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
    },
    backdrop: {
      control: 'select',
      options: ['dim', 'glass', 'dim-glass', 'none'],
    },
    position: {
      control: 'select',
      options: ['center', 'top', 'bottom', 'left', 'right'],
    },
  },
};

export default meta;
type Story = StoryObj<BwDialogComponent>;

export const Default: Story = {
  render: (args) => ({
    props: {
      ...args,
      isOpen: false,
      openDialog() {
        this['isOpen'] = true;
      },
      closeDialog() {
        this['isOpen'] = false;
      },
    },
    template: `
      <bw-button variant="primary" (click)="openDialog()">
        <bw-icon bwStartIcon name="settings" />
        Open Dialog
      </bw-button>
      <bw-dialog
        [(open)]="isOpen"
        [size]="size"
        [position]="position"
        [backdrop]="backdrop"
        [scrollable]="scrollable"
        [closeOnBackdropClick]="closeOnBackdropClick"
        [closeOnEscape]="closeOnEscape"
      >
        <bw-dialog-header subtitle="Configure quiz metadata and visibility.">
          <bw-icon bwCardHeaderStart name="settings" color="var(--bw-color-primary)" />
          Edit Quiz Settings
        </bw-dialog-header>
        <bw-dialog-body>
          <div style="display: flex; flex-direction: column; gap: 0.875rem;">
            <bw-input-field label="Eligibility Quiz Name" value="HCPF Eligibility Quiz" />
            <bw-input-field label="Field Description" [optional]="true" placeholder="Describe how this field is used..." />
          </div>
        </bw-dialog-body>
        <bw-dialog-footer>
          <bw-button variant="ghost" size="sm" (click)="closeDialog()">Cancel</bw-button>
          <bw-button variant="primary" size="sm" (click)="closeDialog()">Save changes</bw-button>
        </bw-dialog-footer>
      </bw-dialog>
    `,
  }),
};

export const ConfirmDelete: Story = {
  render: () => ({
    props: {
      isOpen: false,
      openDialog() {
        this['isOpen'] = true;
      },
      closeDialog() {
        this['isOpen'] = false;
      },
    },
    template: `
      <bw-button variant="danger-outline" (click)="openDialog()">
        <bw-icon bwStartIcon name="trash" />
        Delete field
      </bw-button>
      <bw-dialog [(open)]="isOpen" size="sm" role="alertdialog" backdrop="dim-glass" [closeOnBackdropClick]="false">
        <bw-dialog-header>
          <bw-icon bwCardHeaderStart name="alert-circle" color="var(--bw-color-danger)" />
          Delete this field?
        </bw-dialog-header>
        <bw-dialog-body>
          This will remove <strong>Single Response</strong> and any conditional rules referencing it.
        </bw-dialog-body>
        <bw-dialog-footer>
          <bw-button variant="secondary" size="sm" (click)="closeDialog()">Keep field</bw-button>
          <bw-button variant="danger" size="sm" (click)="closeDialog()">Delete</bw-button>
        </bw-dialog-footer>
      </bw-dialog>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    props: {
      sizes: ['sm', 'md', 'lg', 'xl', 'full'] as DialogSize[],
      activeSize: null as DialogSize | null,
      openSize(s: DialogSize) {
        this['activeSize'] = s;
      },
      close() {
        this['activeSize'] = null;
      },
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        @for (s of sizes; track s) {
          <bw-button variant="secondary" (click)="openSize(s)">Size: {{ s }}</bw-button>
        }
        <bw-dialog [open]="activeSize !== null" (closed)="close()" [size]="activeSize ?? 'md'">
          <bw-dialog-header [subtitle]="'Width preset: ' + activeSize">
            Modal Dialog ({{ activeSize }})
          </bw-dialog-header>
          <bw-dialog-body>
            Dialog width adapts smoothly to smaller viewports using CSS <code>min()</code>.
          </bw-dialog-body>
          <bw-dialog-footer>
            <bw-button variant="primary" size="sm" (click)="close()">Close</bw-button>
          </bw-dialog-footer>
        </bw-dialog>
      </div>
    `,
  }),
};

export const ScrollableLongContent: Story = {
  render: () => ({
    props: {
      isOpen: false,
      sections: Array.from({ length: 14 }, (_, i) => i + 1),
      openDialog() {
        this['isOpen'] = true;
      },
      closeDialog() {
        this['isOpen'] = false;
      },
    },
    template: `
      <bw-button variant="secondary" (click)="openDialog()">Open Scrollable Dialog</bw-button>
      <bw-dialog [(open)]="isOpen" size="md" backdrop="glass">
        <bw-dialog-header subtitle="Header and footer stay pinned while body scrolls.">
          Terms &amp; Form Policies
        </bw-dialog-header>
        <bw-dialog-body>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            @for (n of sections; track n) {
              <p style="margin: 0;">
                <strong>Section {{ n }}.</strong> Applicants must review and acknowledge all eligibility requirements before submitting their grant proposal intake form.
              </p>
            }
          </div>
        </bw-dialog-body>
        <bw-dialog-footer>
          <bw-button variant="ghost" size="sm" (click)="closeDialog()">Decline</bw-button>
          <bw-button variant="primary" size="sm" (click)="closeDialog()">Accept</bw-button>
        </bw-dialog-footer>
      </bw-dialog>
    `,
  }),
};

export const StackedDialogs: Story = {
  render: () => ({
    props: {
      outerOpen: false,
      innerOpen: false,
    },
    template: `
      <bw-button variant="secondary" (click)="outerOpen = true">Open Parent Dialog</bw-button>
      <bw-dialog [(open)]="outerOpen" size="md">
        <bw-dialog-header subtitle="Press Escape inside the nested dialog — only the top one closes.">
          Parent Dialog
        </bw-dialog-header>
        <bw-dialog-body>
          <bw-button variant="danger-outline" size="sm" (click)="innerOpen = true">Open Nested Confirm</bw-button>
        </bw-dialog-body>
        <bw-dialog-footer>
          <bw-button variant="primary" size="sm" (click)="outerOpen = false">Done</bw-button>
        </bw-dialog-footer>
      </bw-dialog>

      <bw-dialog [(open)]="innerOpen" size="sm" role="alertdialog">
        <bw-dialog-header>Nested Confirmation</bw-dialog-header>
        <bw-dialog-body>Pressing Escape closes only this dialog, leaving the parent open.</bw-dialog-body>
        <bw-dialog-footer>
          <bw-button variant="ghost" size="sm" (click)="innerOpen = false">Cancel</bw-button>
          <bw-button variant="danger" size="sm" (click)="innerOpen = false">Confirm</bw-button>
        </bw-dialog-footer>
      </bw-dialog>
    `,
  }),
};
