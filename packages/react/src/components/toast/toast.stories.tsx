import { useMemo } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { createToastStore } from '@biwork/core';
import { Button } from '../button/index.js';
import { Toast, Toaster } from './toast.js';

const meta = {
  title: 'Feedback/Toast',
  component: Toast,
  tags: ['autodocs'],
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
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '24rem' }}>
      <Toast {...args} timerProgress={args.showTimer ? 68 : undefined} />
    </div>
  ),
};

export const AllVariantsAndTones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', maxWidth: '25rem' }}>
      <Toast tone="info" variant="surface" title="Surface info" description="Clean bordered notification." showTimer timerProgress={72} />
      <Toast tone="success" variant="soft" title="Soft success" description="Form published successfully." showTimer timerProgress={55} />
      <Toast tone="warning" variant="accent" title="Accent warning" description="Quota usage reached 85%." showTimer timerProgress={40} />
      <Toast tone="error" variant="outline" title="Outline error" description="Failed to sync external API." showTimer timerProgress={25} />
      <Toast tone="error" variant="solid" title="Solid error" description="Critical connection failure." showTimer timerProgress={80} />
      <Toast tone="neutral" variant="soft" loading title="Uploading files..." description="Please wait while processing completes." closable={false} />
    </div>
  ),
};

export const TimerAndConfirmationModes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '26rem' }}>
      <Toast
        tone="info"
        variant="surface"
        title="Auto-hide with circular + bar timer"
        description="Hover to pause the countdown."
        duration={8000}
        showTimer
        showProgressBar
      />

      <Toast
        tone="warning"
        variant="accent"
        title="Persistent — awaiting acknowledgment"
        description="This message stays open until you click Got it or close it."
        duration={0}
        closable
        actions={[{ label: 'Got it', variant: 'primary' }]}
      />

      <Toast
        tone="info"
        variant="outline"
        title="Decision required"
        description="Allow external reviewers to comment on this proposal?"
        requireAction
        actions={[
          { label: 'Allow', variant: 'primary' },
          { label: 'Decline', variant: 'secondary' },
        ]}
      />
    </div>
  ),
};

export const LiveToaster: Story = {
  render: () => {
    const store = useMemo(() => createToastStore(), []);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
          <Button
            size="sm"
            variant="primary"
            onClick={() =>
              store.show({
                tone: 'success',
                variant: 'surface',
                title: 'Auto-hide toast (4s)',
                description: 'Hover to pause the circular countdown.',
                duration: 4000,
                showTimer: true,
              })
            }
          >
            + Timed toast (4s)
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              store.show({
                tone: 'warning',
                variant: 'accent',
                title: 'Manual ack required',
                description: 'Will not close automatically.',
                duration: 0,
                closable: true,
                actions: [{ label: 'Acknowledge', variant: 'primary' }],
              })
            }
          >
            + Persistent ack
          </Button>
          <Button
            size="sm"
            variant="danger-outline"
            onClick={() =>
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
              })
            }
          >
            + Decision required
          </Button>
        </div>

        <Toaster store={store} position="bottom-right" />
      </div>
    );
  },
};
