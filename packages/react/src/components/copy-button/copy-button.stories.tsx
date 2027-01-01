import type { Meta, StoryObj } from '@storybook/react';
import { CopyButton } from './copy-button.js';

const meta: Meta<typeof CopyButton> = {
  title: 'Actions/CopyButton',
  component: CopyButton,
  args: {
    value: 'https://biwork.app/portal/accept-invite?token=demo',
    label: 'Copy link',
    copiedLabel: 'Copied',
    variant: 'subtle',
    size: 'sm',
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const Default: Story = {};

export const IconOnly: Story = {
  args: {
    label: undefined,
    variant: 'ghost',
  },
};
