import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwInputOtpFieldComponent } from './input-otp-field.component';

const meta: Meta<BwInputOtpFieldComponent> = {
  title: 'Fields/InputOtpField',
  component: BwInputOtpFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwInputOtpFieldComponent],
    }),
  ],
  args: {
    label: 'Verification code',
    helperText: 'Enter the 6-digit code sent to your email.',
    length: 6,
    type: 'numeric',
    variant: 'default',
    size: 'md',
    separatorAfter: 3,
    masked: false,
    disabled: false,
  },
  argTypes: {
    type: { control: 'select', options: ['numeric', 'alphanumeric', 'alpha'] },
    variant: { control: 'select', options: ['default', 'grouped'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwInputOtpFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, completedCode: '' },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <bw-input-otp-field
          [label]="label"
          [helperText]="helperText"
          [length]="length"
          [type]="type"
          [variant]="variant"
          [size]="size"
          [separatorAfter]="separatorAfter"
          [masked]="masked"
          [disabled]="disabled"
          (completed)="completedCode = $event"
        />
        @if (completedCode) {
          <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
            Completed code: <strong>{{ completedCode }}</strong>
          </span>
        }
      </div>
    `,
  }),
};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <bw-input-otp-field
          label="Grouped 6-digit code"
          variant="grouped"
          [separatorAfter]="3"
          value="482"
        />
        <bw-input-otp-field
          label="PIN code (masked)"
          [length]="4"
          [masked]="true"
          value="1234"
        />
        <bw-input-otp-field
          label="Invite code (alphanumeric)"
          type="alphanumeric"
          [uppercase]="true"
          [length]="6"
          [separatorAfter]="3"
          value="AB7"
        />
        <bw-input-otp-field
          label="Invalid code"
          [length]="4"
          value="90"
          error="Code has expired. Please request a new one."
        />
      </div>
    `,
  }),
};
