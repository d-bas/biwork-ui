import type { Meta, StoryObj } from '@storybook/react';
import { QrCode } from './qr-code.js';

const meta: Meta<typeof QrCode> = {
  title: 'Data Display/QrCode',
  component: QrCode,
  args: {
    value: 'https://biwork.app/checkin/demo-client-123',
    size: 160,
    caption: 'Scan to check in',
  },
};

export default meta;
type Story = StoryObj<typeof QrCode>;

export const Default: Story = {};
