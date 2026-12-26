import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwCalendarComponent } from './calendar.component';

const meta: Meta<BwCalendarComponent> = {
  title: 'Tables & Scheduling/Calendar',
  component: BwCalendarComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwCalendarComponent],
    }),
  ],
  args: {
    mode: 'single',
    weekStartsOn: 1,
    initialMonth: '2026-12-01',
    value: '2026-12-15',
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
};

export default meta;
type Story = StoryObj<BwCalendarComponent>;

export const Default: Story = {};

export const RangeWithBlockedDates: Story = {
  render: () => ({
    props: {
      range: { start: '2026-12-10', end: '2026-12-18' },
      blocked: ['2026-12-05', '2026-12-06', '2026-12-25'],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start;">
        <bw-calendar
          mode="range"
          initialMonth="2026-12-01"
          [(rangeValue)]="range"
          [disabledDates]="blocked"
        />
        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Range: <strong>{{ range.start || '—' }}</strong> → <strong>{{ range.end || '—' }}</strong>
        </span>
      </div>
    `,
  }),
};

export const StatusesDotsAndLegend: Story = {
  render: () => ({
    props: {
      statuses: {
        '2026-12-03': 'success',
        '2026-12-09': 'warning',
        '2026-12-16': 'error',
        '2026-12-22': 'info',
      },
      dots: {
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
      },
      legend: [
        { color: 'success', label: 'Approved' },
        { color: 'warning', label: 'Review' },
        { color: 'error', label: 'Deadline' },
        { color: 'info', label: 'Meeting' },
      ],
    },
    template: `
      <bw-calendar
        initialMonth="2026-12-01"
        value="2026-12-14"
        [weekStartsOn]="0"
        [dayStatuses]="statuses"
        [dayDots]="dots"
        [legend]="legend"
      />
    `,
  }),
};

export const WithTimePickerAndBlockedIntervals: Story = {
  render: () => ({
    props: {
      date: '2026-12-15',
      selectedTime: '10:00',
      blockedRanges: [
        { start: '00:00', end: '08:30' },
        { start: '12:00', end: '13:30' },
        { start: '18:00', end: '23:59' },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start;">
        <bw-calendar
          initialMonth="2026-12-01"
          [(value)]="date"
          [showTime]="true"
          [(time)]="selectedTime"
          [timeStep]="30"
          [disabledTimeRanges]="blockedRanges"
        />
        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Selected: <strong>{{ date }}</strong> at <strong>{{ selectedTime }}</strong>
        </span>
      </div>
    `,
  }),
};

export const CustomTimeList: Story = {
  render: () => ({
    props: {
      date: '2026-12-15',
      selectedTime: '10:15',
      timeList: ['09:00', '10:15', '11:30', '12:45', '14:00', '16:45'],
      blockedRanges: [{ start: '12:00', end: '13:00' }],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start;">
        <bw-calendar
          initialMonth="2026-12-01"
          [(value)]="date"
          [showTime]="true"
          [(time)]="selectedTime"
          [timeOptions]="timeList"
          [disabledTimeRanges]="blockedRanges"
        />
        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Click <strong>December</strong> or <strong>2026</strong> to pick month/year. Selected: <strong>{{ date }} {{ selectedTime }}</strong>
        </span>
      </div>
    `,
  }),
};
