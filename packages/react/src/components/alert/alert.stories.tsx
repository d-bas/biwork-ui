import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/index.js';
import { Alert } from './alert.js';

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    tone: 'info',
    variant: 'soft',
    size: 'md',
    title: 'Dependency notice',
    children: 'The following field depends on this field: Text Block.',
    hideIcon: false,
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error', 'neutral'],
    },
    variant: {
      control: 'select',
      options: ['soft', 'outline', 'accent', 'solid'],
    },
    size: {
      control: 'radio',
      options: ['sm', 'md'],
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 560 }}>
      <Alert tone="info" title="Info">
        Changes will take effect immediately after saving.
      </Alert>
      <Alert tone="success" title="Published">
        Your eligibility quiz is now live and accepting responses.
      </Alert>
      <Alert tone="warning" title="Unsaved changes">
        You have 2 pending condition updates that have not been applied.
      </Alert>
      <Alert tone="error" title="Validation failed">
        Please resolve the highlighted fields before continuing.
      </Alert>
      <Alert tone="neutral" title="Note">
        Internal fields are hidden from grantees.
      </Alert>
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 560 }}>
      <Alert variant="soft" tone="info" size="sm">
        Soft compact callout — matches inline dependency notice in the concept.
      </Alert>
      <Alert variant="outline" tone="success" title="Outline variant">
        Crisp bordered surface with semantic accent icon.
      </Alert>
      <Alert variant="accent" tone="warning" title="Accent border variant">
        Left accent bar highlights important inline guidance.
      </Alert>
      <Alert variant="solid" tone="error" title="Solid variant">
        High-emphasis banner for critical blocking errors.
      </Alert>
    </div>
  ),
};

export const WithActionsAndDismiss: Story = {
  render: () => {
    const [visible, setVisible] = useState(true);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 560 }}>
        {visible ? (
          <Alert
            tone="warning"
            variant="accent"
            title="API quota approaching limit"
            actions={
              <Button size="sm" variant="secondary">
                Upgrade
              </Button>
            }
            onClose={() => setVisible(false)}
          >
            You have used 90% of your monthly webhook invocations.
          </Alert>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setVisible(true)}>
            Restore alert
          </Button>
        )}
      </div>
    );
  },
};
