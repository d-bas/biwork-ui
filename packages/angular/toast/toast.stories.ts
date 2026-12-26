import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { createToastStore } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwToastComponent, BwToasterComponent } from './toast.component';

const meta: Meta<BwToastComponent> = {
  title: 'Feedback/Toast',
  component: BwToastComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwToastComponent, BwToasterComponent, BwButtonComponent],
    }),
  ],
  args: {
    tone: 'info',
    variant: 'surface',
    size: 'md',
    title: 'Draft saved',
    description: 'Your latest changes were saved to the workspace.',
    closable: true,
    requireAction: false,
    showTimer: true,
    showProgressBar: false,
    loading: false,
  },
  argTypes: {
    tone: { control: 'select', options: ['info', 'success', 'warning', 'error', 'neutral'] },
    variant: { control: 'select', options: ['surface', 'soft', 'solid', 'accent', 'outline'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwToastComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 24rem;">
        <bw-toast
          [tone]="tone"
          [variant]="variant"
          [size]="size"
          [title]="title"
          [description]="description"
          [closable]="closable"
          [requireAction]="requireAction"
          [showTimer]="showTimer"
          [showProgressBar]="showProgressBar"
          [loading]="loading"
          [timerProgress]="showTimer ? 68 : undefined"
        />
      </div>
    `,
  }),
};

export const AllVariantsAndTones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem; max-width: 25rem;">
        <bw-toast tone="info" variant="surface" title="Surface info" description="Clean bordered notification." [showTimer]="true" [timerProgress]="72" />
        <bw-toast tone="success" variant="soft" title="Soft success" description="Form published successfully." [showTimer]="true" [timerProgress]="55" />
        <bw-toast tone="warning" variant="accent" title="Accent warning" description="Quota usage reached 85%." [showTimer]="true" [timerProgress]="40" />
        <bw-toast tone="error" variant="outline" title="Outline error" description="Failed to sync external API." [showTimer]="true" [timerProgress]="25" />
        <bw-toast tone="error" variant="solid" title="Solid error" description="Critical connection failure." [showTimer]="true" [timerProgress]="80" />
        <bw-toast tone="neutral" variant="soft" [loading]="true" title="Uploading files..." description="Please wait while processing completes." [closable]="false" />
      </div>
    `,
  }),
};

export const TimerAndConfirmationModes: Story = {
  render: () => ({
    props: {
      ackActions: [{ label: 'Got it', variant: 'primary' as const }],
      decisionActions: [
        { label: 'Allow', variant: 'primary' as const },
        { label: 'Decline', variant: 'secondary' as const },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 26rem;">
        <bw-toast
          tone="info"
          variant="surface"
          title="Auto-hide with circular + bar timer"
          description="Hover to pause the countdown."
          [duration]="8000"
          [showTimer]="true"
          [showProgressBar]="true"
        />

        <bw-toast
          tone="warning"
          variant="accent"
          title="Persistent — awaiting acknowledgment"
          description="This message stays open until you click Got it or close it."
          [duration]="0"
          [closable]="true"
          [actions]="ackActions"
        />

        <bw-toast
          tone="info"
          variant="outline"
          title="Decision required"
          description="Allow external reviewers to comment on this proposal?"
          [requireAction]="true"
          [actions]="decisionActions"
        />
      </div>
    `,
  }),
};

export const LiveToaster: Story = {
  render: () => {
    const store = createToastStore();

    return {
      props: {
        store,
        addTimed() {
          store.show({
            tone: 'success',
            variant: 'surface',
            title: 'Auto-hide toast (4s)',
            description: 'Hover to pause the circular countdown.',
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
          </div>

          <bw-toaster [store]="store" position="bottom-right" />
        </div>
      `,
    };
  },
};
