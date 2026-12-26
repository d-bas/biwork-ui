import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwTimePickerComponent } from './time-picker.component';

const meta: Meta<BwTimePickerComponent> = {
  title: 'Fields/TimePicker',
  component: BwTimePickerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTimePickerComponent],
    }),
  ],
  args: {
    label: 'Start time',
    value: '10:00',
    timeStep: 30,
    clearable: true,
    disabled: false,
    size: 'md',
  },
};

export default meta;
type Story = StoryObj<BwTimePickerComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <div style="max-width: 260px;">
        <bw-time-picker
          [label]="label"
          [(value)]="value"
          [timeStep]="timeStep"
          [clearable]="clearable"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const CustomListAndBlockedRanges: Story = {
  render: () => ({
    props: {
      selected: '10:15',
      options: ['09:00', '10:15', '11:30', '12:45', '14:00', '16:45'],
      blocked: [{ start: '12:00', end: '13:00' }],
    },
    template: `
      <div style="max-width: 260px;">
        <bw-time-picker
          label="Interview slot"
          [(value)]="selected"
          [timeOptions]="options"
          [disabledTimeRanges]="blocked"
        />
      </div>
    `,
  }),
};
