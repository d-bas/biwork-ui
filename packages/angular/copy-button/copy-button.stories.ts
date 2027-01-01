import type { Meta, StoryObj } from '@storybook/angular';
import { BwCopyButtonComponent } from './copy-button.component';

const meta: Meta<BwCopyButtonComponent> = {
  title: 'Actions/CopyButton',
  component: BwCopyButtonComponent,
  args: {
    value: 'https://biwork.app/portal/accept-invite?token=demo',
    label: 'Copy link',
    copiedLabel: 'Copied',
    variant: 'subtle',
    size: 'sm',
  },
};

export default meta;
type Story = StoryObj<BwCopyButtonComponent>;

export const Default: Story = {};
