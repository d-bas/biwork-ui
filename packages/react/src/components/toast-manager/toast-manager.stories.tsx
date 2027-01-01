import { useMemo } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { createToastStore } from '@biwork/core';
import { Button } from '../button/index.js';
import { Toaster } from '../toast/index.js';
import { ToastManager } from './toast-manager.js';

const meta = {
  title: 'Feedback/ToastManager',
  component: ToastManager,
  tags: ['autodocs'],
} satisfies Meta<typeof ToastManager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const store = useMemo(() => {
      const s = createToastStore([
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
      for (const item of s.getSnapshot()) {
        s.hide(item.id);
      }
      return s;
    }, []);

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
                description: 'Expires into the bell manager as unread.',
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

          <ToastManager size="sm" store={store} />
        </div>

        <p style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)', margin: 0 }}>
          Click the bell icon to inspect unread and unclosed messages. Timed toasts disappear from
          the corner after 4 seconds and remain unread in the manager.
        </p>

        <Toaster store={store} position="bottom-right" />
      </div>
    );
  },
};

export const Empty: Story = {
  render: () => {
    const store = useMemo(() => createToastStore([]), []);
    return <ToastManager store={store} />;
  },
};
