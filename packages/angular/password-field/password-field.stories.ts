import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwPasswordFieldComponent } from './password-field.component';

const meta: Meta<BwPasswordFieldComponent> = {
  title: 'Fields/PasswordField',
  component: BwPasswordFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwPasswordFieldComponent],
    }),
  ],
  args: {
    label: 'Password',
    placeholder: 'Enter password...',
    size: 'md',
    disabled: false,
    readOnly: false,
    optional: false,
    required: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px;">
        <bw-password-field
          [label]="label"
          [placeholder]="placeholder"
          [size]="size"
          [disabled]="disabled"
          [readOnly]="readOnly"
          [optional]="optional"
          [required]="required"
          [helperText]="helperText"
          [error]="error"
        />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<BwPasswordFieldComponent>;

export const Default: Story = {};

export const WithValueAndHelper: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-password-field
          label="New Password"
          [required]="true"
          value="Sup3rSecret!"
          helperText="Minimum 8 characters with letters and numbers."
          autocomplete="new-password"
        />
      </div>
    `,
  }),
};

export const Invalid: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-password-field
          label="Current Password"
          value="1234"
          error="Password must be at least 8 characters long."
        />
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 420px;">
        <bw-password-field size="sm" label="Small" value="secret123" />
        <bw-password-field size="md" label="Medium" value="secret123" />
        <bw-password-field size="lg" label="Large" value="secret123" />
      </div>
    `,
  }),
};

export const Disabled: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-password-field label="Password" [disabled]="true" value="secret123" />
      </div>
    `,
  }),
};
