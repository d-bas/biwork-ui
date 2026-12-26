import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from './date-picker.js';

const meta = {
  title: 'Fields/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  args: {
    label: 'Submission deadline',
    initialMonth: '2026-12-01',
    defaultValue: '2026-12-15',
    weekStartsOn: 1,
    showTime: false,
    clearable: true,
    disabled: false,
    size: 'md',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithTimeAndBlockedDates: Story = {
  args: {
    label: 'Schedule call',
    showTime: true,
    timeStep: 30,
    disabledDates: ['2026-12-05', '2026-12-06', '2026-12-25'],
    disabledTimeRanges: [
      { start: '00:00', end: '08:30' },
      { start: '12:00', end: '13:30' },
      { start: '18:00', end: '23:59' },
    ],
  },
};

export const DisabledAndError: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <DatePicker label="Disabled" defaultValue="2026-12-15" disabled />
      <DatePicker label="Required Date" error="Please pick a valid date." />
    </div>
  ),
};
