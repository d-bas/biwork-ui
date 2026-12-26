import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangePicker } from './date-range-picker.js';

const meta = {
  title: 'Fields/DateRangePicker',
  component: DateRangePicker,
  tags: ['autodocs'],
  args: {
    label: 'Grant period',
    initialMonth: '2026-12-01',
    defaultValue: { start: '2026-12-10', end: '2026-12-18' },
    weekStartsOn: 1,
    clearable: true,
    disabled: false,
    size: 'md',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 340 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithBlockedDates: Story = {
  args: {
    label: 'Booking window',
    disabledDates: ['2026-12-05', '2026-12-06', '2026-12-25'],
  },
};
