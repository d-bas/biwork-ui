import type { Meta, StoryObj } from '@storybook/angular';
import { BwSignaturePadComponent } from './signature-pad.component';

const meta: Meta<BwSignaturePadComponent> = {
  title: 'Fields/SignaturePad',
  component: BwSignaturePadComponent,
};

export default meta;
type Story = StoryObj<BwSignaturePadComponent>;

export const Default: Story = {};
