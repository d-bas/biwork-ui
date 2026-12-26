import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwSwitchComponent } from '@biwork/angular/switch';
import {
  BwDrawerBodyComponent,
  BwDrawerComponent,
  BwDrawerFooterComponent,
  BwDrawerHeaderComponent,
} from './drawer.component';

const meta: Meta<BwDrawerComponent> = {
  title: 'Overlays/Drawer',
  component: BwDrawerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwDrawerComponent,
        BwDrawerHeaderComponent,
        BwDrawerBodyComponent,
        BwDrawerFooterComponent,
        BwButtonComponent,
        BwInputFieldComponent,
        BwSwitchComponent,
      ],
    }),
  ],
  args: {
    open: false,
    side: 'right',
    size: 'md',
    backdrop: 'dim',
  },
  argTypes: {
    side: {
      control: 'radio',
      options: ['right', 'left', 'top', 'bottom'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
    },
    backdrop: {
      control: 'select',
      options: ['none', 'dim', 'glass', 'dim-glass'],
    },
  },
};

export default meta;
type Story = StoryObj<BwDrawerComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, isOpen: false, required: true, isPrivate: false },
    template: `
      <bw-button variant="primary" (click)="isOpen = true">Open Drawer</bw-button>
      <bw-drawer [(open)]="isOpen" [side]="side" [size]="size" [backdrop]="backdrop">
        <bw-drawer-header subtitle="Edit field configuration">Field Settings</bw-drawer-header>
        <bw-drawer-body>
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <bw-input-field label="Field Name" value="Eligibility Quiz" />
            <bw-input-field label="Description" [optional]="true" placeholder="Short description..." />
            <bw-switch label="Required field" [(checked)]="required" />
            <bw-switch label="Private" description="Require authentication to view." [(checked)]="isPrivate" />
          </div>
        </bw-drawer-body>
        <bw-drawer-footer>
          <bw-button variant="secondary" (click)="isOpen = false">Cancel</bw-button>
          <bw-button variant="primary" (click)="isOpen = false">Save changes</bw-button>
        </bw-drawer-footer>
      </bw-drawer>
    `,
  }),
};

export const AllSides: Story = {
  render: () => ({
    props: {
      isOpen: false,
      activeSide: 'right',
      openSide(s: string) {
        this['activeSide'] = s;
        this['isOpen'] = true;
      },
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        <bw-button variant="secondary" (click)="openSide('left')">Open left</bw-button>
        <bw-button variant="secondary" (click)="openSide('right')">Open right</bw-button>
        <bw-button variant="secondary" (click)="openSide('top')">Open top</bw-button>
        <bw-button variant="secondary" (click)="openSide('bottom')">Open bottom</bw-button>

        <bw-drawer [(open)]="isOpen" [side]="activeSide" size="sm" backdrop="dim-glass">
          <bw-drawer-header>Drawer ({{ activeSide }})</bw-drawer-header>
          <bw-drawer-body>
            Docked flush to the <strong>{{ activeSide }}</strong> viewport edge with a dim-glass backdrop.
          </bw-drawer-body>
          <bw-drawer-footer>
            <bw-button variant="primary" (click)="isOpen = false">Done</bw-button>
          </bw-drawer-footer>
        </bw-drawer>
      </div>
    `,
  }),
};
