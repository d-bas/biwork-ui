import type { Meta, StoryObj } from '@storybook/angular';
import { BwInlineEditTextComponent } from './inline-edit-text.component';

const meta: Meta<BwInlineEditTextComponent> = {
  title: 'Fields/InlineEditText',
  component: BwInlineEditTextComponent,
  args: {
    value: 'Quarterly Revenue Plan',
    placeholder: 'Click to edit',
  },
};

export default meta;
type Story = StoryObj<BwInlineEditTextComponent>;

export const Default: Story = {};
