import type { Meta, StoryObj } from '@storybook/react';
import { SignaturePad } from './signature-pad.js';

const meta: Meta<typeof SignaturePad> = {
  title: 'Fields/SignaturePad',
  component: SignaturePad,
};

export default meta;
type Story = StoryObj<typeof SignaturePad>;

export const Default: Story = {};
