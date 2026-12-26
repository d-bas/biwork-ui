import type { Meta, StoryObj } from '@storybook/react-vite';
import { TimePicker } from './time-picker.js';

const meta = {
  title: 'Fields/TimePicker',
  component: TimePicker,
  tags: ['autodocs'],
  args: {
    label: 'Start time',
    defaultValue: '10:00',
    timeStep: 30,
    clearable: true,
    disabled: false,
    size: 'md',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 260 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CustomListAndBlockedRanges: Story = {
  args: {
    label: 'Interview slot',
    defaultValue: '10:15',
    timeOptions: ['09:00', '10:15', '11:30', '12:45', '14:00', '16:45'],
    disabledTimeRanges: [{ start: '12:00', end: '13:00' }],
  },
};
