import type { Meta, StoryObj } from '@storybook/angular';
import { BwQrCodeComponent } from './qr-code.component';

const meta: Meta<BwQrCodeComponent> = {
  title: 'Data Display/QrCode',
  component: BwQrCodeComponent,
  args: {
    value: 'https://biwork.app/checkin/demo-client-123',
    size: 160,
    caption: 'Scan to check in',
  },
};

export default meta;
type Story = StoryObj<BwQrCodeComponent>;

export const Default: Story = {};
