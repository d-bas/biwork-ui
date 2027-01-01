import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { createToastStore } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwToasterComponent } from '@biwork/angular/toast';
import { BwToastManagerComponent } from './toast-manager.component';

const meta: Meta<BwToastManagerComponent> = {
  title: 'Feedback/ToastManager',
  component: BwToastManagerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwToastManagerComponent, BwToasterComponent, BwButtonComponent],
    }),
  ],
};

export default meta;
type Story = StoryObj<BwToastManagerComponent>;

export const Default: Story = {
  render: () => {
    const store = createToastStore([
      {
        tone: 'info',
        variant: 'soft',
        title: 'Welcome back',
        description: 'This earlier toast expired from screen and stayed unread.',
        duration: 0,
      },
      {
        tone: 'warning',
        variant: 'accent',
        title: 'Action required',
        description: 'Allow external reviewers to comment on this proposal?',
        requireAction: true,
        actions: [
          { label: 'Allow', variant: 'primary' },
          { label: 'Decline', variant: 'secondary' },
        ],
      },
    ]);
    for (const item of store.getSnapshot()) {
      store.hide(item.id);
    }

    return {
      props: {
        store,
        addTimed() {
          store.show({
            tone: 'success',
            variant: 'surface',
            title: 'Auto-hide toast (4s)',
            description: 'Expires into the bell manager as unread.',
            duration: 4000,
            showTimer: true,
          });
        },
        addPersistent() {
          store.show({
            tone: 'warning',
            variant: 'accent',
            title: 'Manual ack required',
            description: 'Will not close automatically.',
            duration: 0,
            closable: true,
            actions: [{ label: 'Acknowledge', variant: 'primary' }],
          });
        },
        addDecision() {
          store.show({
            tone: 'error',
            variant: 'outline',
            title: 'Publish blocked',
            description: 'Choose whether to keep editing or discard changes.',
            requireAction: true,
            actions: [
              { label: 'Keep editing', variant: 'primary' },
              { label: 'Discard', variant: 'danger' },
            ],
          });
        },
      },
      template: `
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap;">
            <bw-button size="sm" variant="primary" (click)="addTimed()">+ Timed toast (4s)</bw-button>
            <bw-button size="sm" variant="secondary" (click)="addPersistent()">+ Persistent ack</bw-button>
            <bw-button size="sm" variant="danger-outline" (click)="addDecision()">+ Decision required</bw-button>
            <bw-toast-manager size="sm" [store]="store" />
          </div>

          <p style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted); margin: 0;">
            Click the bell icon to inspect unread and unclosed messages. Timed toasts disappear
            from the corner after 4 seconds and remain unread in the manager.
          </p>

          <bw-toaster [store]="store" position="bottom-right" />
        </div>
      `,
    };
  },
};

export const Empty: Story = {
  render: () => ({
    props: { store: createToastStore([]) },
    template: `<bw-toast-manager [store]="store" />`,
  }),
};
