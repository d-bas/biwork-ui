import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CalendarRange } from '@biwork/core';
import { Calendar } from './calendar.js';

const meta = {
  title: 'Tables & Scheduling/Calendar',
  component: Calendar,
  tags: ['autodocs'],
  args: {
    mode: 'single',
    weekStartsOn: 1,
    initialMonth: '2026-12-01',
    defaultValue: '2026-12-15',
    showTime: false,
    timeStep: 30,
  },
  argTypes: {
    mode: {
      control: 'radio',
      options: ['single', 'range'],
    },
    weekStartsOn: {
      control: 'radio',
      options: [1, 0],
    },
    timeStep: {
      control: 'select',
      options: [15, 30, 60],
    },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const RangeWithBlockedDates: Story = {
  render: () => {
    const [range, setRange] = useState<CalendarRange>({
      start: '2026-12-10',
      end: '2026-12-18',
    });
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Calendar
          mode="range"
          initialMonth="2026-12-01"
          rangeValue={range}
          onRangeChange={setRange}
          disabledDates={['2026-12-05', '2026-12-06', '2026-12-25']}
        />
        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Range: <strong>{range.start ?? '—'}</strong> → <strong>{range.end ?? '—'}</strong>
        </span>
      </div>
    );
  },
};

export const StatusesDotsAndLegend: Story = {
  render: () => (
    <Calendar
      initialMonth="2026-12-01"
      defaultValue="2026-12-14"
      weekStartsOn={0}
      dayStatuses={{
        '2026-12-03': 'success',
        '2026-12-09': 'warning',
        '2026-12-16': 'error',
        '2026-12-22': 'info',
      }}
      dayDots={{
        '2026-12-04': [{ color: 'info', label: 'Meeting' }],
        '2026-12-10': [
          { color: 'success', label: 'Approved' },
          { color: 'warning', label: 'Review' },
        ],
        '2026-12-14': [
          { color: 'error', label: 'Deadline' },
          { color: 'info', label: 'Demo' },
          { color: '#9c27b0', label: 'Custom' },
        ],
        '2026-12-20': [{ color: 'success' }],
      }}
      legend={[
        { color: 'success', label: 'Approved' },
        { color: 'warning', label: 'Review' },
        { color: 'error', label: 'Deadline' },
        { color: 'info', label: 'Meeting' },
      ]}
    />
  ),
};

export const WithTimePickerAndBlockedIntervals: Story = {
  render: () => {
    const [date, setDate] = useState('2026-12-15');
    const [time, setTime] = useState('10:00');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Calendar
          initialMonth="2026-12-01"
          value={date}
          onChange={setDate}
          showTime
          time={time}
          onTimeChange={setTime}
          timeStep={30}
          disabledTimeRanges={[
            { start: '00:00', end: '08:30' },
            { start: '12:00', end: '13:30' },
            { start: '18:00', end: '23:59' },
          ]}
        />
        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Selected: <strong>{date}</strong> at <strong>{time}</strong>
        </span>
      </div>
    );
  },
};

export const CustomTimeList: Story = {
  render: () => {
    const [date, setDate] = useState('2026-12-15');
    const [time, setTime] = useState('10:15');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Calendar
          initialMonth="2026-12-01"
          value={date}
          onChange={setDate}
          showTime
          time={time}
          onTimeChange={setTime}
          timeOptions={['09:00', '10:15', '11:30', '12:45', '14:00', '16:45']}
          disabledTimeRanges={[{ start: '12:00', end: '13:00' }]}
        />
        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Click <strong>December</strong> or <strong>2026</strong> to pick month/year. Selected: <strong>{date} {time}</strong>
        </span>
      </div>
    );
  },
};
