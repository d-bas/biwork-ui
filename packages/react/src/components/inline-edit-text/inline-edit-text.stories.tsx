import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { InlineEditText } from './inline-edit-text.js';

const meta: Meta<typeof InlineEditText> = {
  title: 'Fields/InlineEditText',
  component: InlineEditText,
};

export default meta;
type Story = StoryObj<typeof InlineEditText>;

export const Default: Story = {
  render: () => {
    const [val, setVal] = useState('Quarterly Revenue Plan');
    return <InlineEditText value={val} onCommit={setVal} />;
  },
};
