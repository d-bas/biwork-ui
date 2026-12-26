import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwDatePickerComponent } from './date-picker.component';

const meta: Meta<BwDatePickerComponent> = {
  title: 'Fields/DatePicker',
  component: BwDatePickerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwDatePickerComponent],
    }),
  ],
  args: {
    label: 'Submission deadline',
    initialMonth: '2026-12-01',
    value: '2026-12-15',
    weekStartsOn: 1,
    showTime: false,
    clearable: true,
    disabled: false,
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<BwDatePickerComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <div style="max-width: 320px;">
        <bw-date-picker
          [label]="label"
          [initialMonth]="initialMonth"
          [(value)]="value"
          [weekStartsOn]="weekStartsOn"
          [showTime]="showTime"
          [clearable]="clearable"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const WithTimeAndBlockedDates: Story = {
  render: () => ({
    props: {
      date: '2026-12-15',
      selectedTime: '10:00',
      blockedDates: ['2026-12-05', '2026-12-06', '2026-12-25'],
      blockedRanges: [
        { start: '00:00', end: '08:30' },
        { start: '12:00', end: '13:30' },
        { start: '18:00', end: '23:59' },
      ],
    },
    template: `
      <div style="max-width: 320px;">
        <bw-date-picker
          label="Schedule call"
          initialMonth="2026-12-01"
          [(value)]="date"
          [showTime]="true"
          [(time)]="selectedTime"
          [timeStep]="30"
          [disabledDates]="blockedDates"
          [disabledTimeRanges]="blockedRanges"
        />
      </div>
    `,
  }),
};

export const DisabledAndError: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
        <bw-date-picker label="Disabled" value="2026-12-15" [disabled]="true" />
        <bw-date-picker label="Required Date" error="Please pick a valid date." />
      </div>
    `,
  }),
};
