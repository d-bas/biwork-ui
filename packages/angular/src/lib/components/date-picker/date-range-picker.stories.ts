import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwDateRangePickerComponent } from './date-range-picker.component';

const meta: Meta<BwDateRangePickerComponent> = {
  title: 'Fields/DateRangePicker',
  component: BwDateRangePickerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwDateRangePickerComponent],
    }),
  ],
  args: {
    label: 'Grant period',
    initialMonth: '2026-12-01',
    value: { start: '2026-12-10', end: '2026-12-18' },
    weekStartsOn: 1,
    clearable: true,
    disabled: false,
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<BwDateRangePickerComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <div style="max-width: 340px;">
        <bw-date-range-picker
          [label]="label"
          [initialMonth]="initialMonth"
          [(value)]="value"
          [weekStartsOn]="weekStartsOn"
          [clearable]="clearable"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const WithBlockedDates: Story = {
  render: () => ({
    props: {
      range: { start: '2026-12-10', end: '2026-12-18' },
      blocked: ['2026-12-05', '2026-12-06', '2026-12-25'],
    },
    template: `
      <div style="max-width: 340px;">
        <bw-date-range-picker
          label="Booking window"
          initialMonth="2026-12-01"
          [(value)]="range"
          [disabledDates]="blocked"
        />
      </div>
    `,
  }),
};
