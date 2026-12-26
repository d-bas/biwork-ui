import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { CheckboxGroupOption, CheckboxState } from '@biwork/core';
import { BwCheckboxFieldComponent, BwCheckboxGroupComponent } from './checkbox-field.component';

const PERMISSIONS: CheckboxGroupOption[] = [
  { value: 'view', label: 'View responses', description: 'Read submitted entries' },
  { value: 'edit', label: 'Edit fields', description: 'Modify form schema and rules' },
  { value: 'export', label: 'Export data', description: 'Download CSV / JSON reports' },
  { value: 'admin', label: 'Manage billing', disabled: true },
];

const meta: Meta<BwCheckboxFieldComponent> = {
  title: 'Fields/CheckboxField',
  component: BwCheckboxFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwCheckboxFieldComponent, BwCheckboxGroupComponent],
    }),
  ],
  args: {
    label: 'Required field',
    size: 'md',
    disabled: false,
    indeterminate: false,
    triState: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwCheckboxFieldComponent>;

export const Default: Story = {};

export const States: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <bw-checkbox-field label="Unchecked" [checked]="false" />
        <bw-checkbox-field label="Checked" [checked]="true" />
        <bw-checkbox-field label="Indeterminate" [indeterminate]="true" />
        <bw-checkbox-field label="Disabled unchecked" [disabled]="true" />
        <bw-checkbox-field label="Disabled checked" [checked]="true" [disabled]="true" />
        <bw-checkbox-field label="Invalid" error="Please accept the terms." />
      </div>
    `,
  }),
};

export const TriStateCycle: Story = {
  render: () => ({
    props: {
      current: 'indeterminate' as CheckboxState,
      onState(next: CheckboxState) {
        this['current'] = next;
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        <bw-checkbox-field
          label="Three-state filter (click to cycle)"
          description="Cycles: unchecked → checked → indeterminate → unchecked"
          [triState]="true"
          [indeterminate]="true"
          (stateChange)="onState($event)"
        />
        <span style="font-size: 12px; color: var(--bw-color-foreground-muted);">
          Current state: <strong style="color: var(--bw-color-foreground);">{{ current }}</strong>
        </span>
      </div>
    `,
  }),
};

export const GroupWithIndeterminateParent: Story = {
  render: () => ({
    props: {
      options: PERMISSIONS,
      values: ['view'],
    },
    template: `
      <div style="max-width: 360px;">
        <bw-checkbox-group
          label="Permissions"
          selectAllLabel="Select all permissions"
          [options]="options"
          [(value)]="values"
          [helperText]="'Selected: ' + (values.length > 0 ? values.join(', ') : 'none')"
        />
      </div>
    `,
  }),
};

export const HorizontalGroup: Story = {
  render: () => ({
    props: {
      options: [
        { value: 'email', label: 'Email' },
        { value: 'slack', label: 'Slack' },
        { value: 'sms', label: 'SMS' },
      ],
      values: ['email'],
    },
    template: `
      <bw-checkbox-group
        label="Notification channels"
        orientation="horizontal"
        [options]="options"
        [(value)]="values"
      />
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <bw-checkbox-field size="sm" label="Small checkbox" [checked]="true" />
        <bw-checkbox-field size="md" label="Medium checkbox" [checked]="true" />
        <bw-checkbox-field size="lg" label="Large checkbox" [checked]="true" />
      </div>
    `,
  }),
};
