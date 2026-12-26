import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwProgressComponent } from './progress.component';

const meta: Meta<BwProgressComponent> = {
  title: 'Feedback/Progress',
  component: BwProgressComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwProgressComponent],
    }),
  ],
  args: {
    type: 'line',
    value: 60,
    max: 100,
    showValue: true,
    color: 'primary',
    size: 'md',
    label: 'Uploading documents',
    indeterminate: false,
  },
  argTypes: {
    type: {
      control: 'radio',
      options: ['line', 'circle'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    value: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
    },
  },
};

export default meta;
type Story = StoryObj<BwProgressComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px;">
        <bw-progress
          [type]="type"
          [value]="value"
          [max]="max"
          [showValue]="showValue"
          [color]="color"
          [size]="size"
          [label]="label"
          [indeterminate]="indeterminate"
        />
      </div>
    `,
  }),
};

export const SegmentedLine: Story = {
  render: () => ({
    props: {
      pipeline: [
        { value: 20, label: 'Preparing', color: 'warning' },
        { value: 40, label: 'Progressing', color: 'primary' },
      ],
      deploy: [
        { value: 25, label: 'Build', color: 'success' },
        { value: 35, label: 'Test', color: 'primary' },
        { value: 15, label: 'Verify', color: 'warning' },
      ],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 460px;">
        <bw-progress label="Pipeline progress" [segments]="pipeline" />
        <bw-progress label="Deployment stages (value hidden)" [showValue]="false" size="lg" [segments]="deploy" />
      </div>
    `,
  }),
};

export const CircleAndSizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 2rem; align-items: center;">
        <bw-progress type="circle" size="sm" [value]="35" color="warning" />
        <bw-progress type="circle" size="md" [value]="60" color="primary" label="Syncing" />
        <bw-progress type="circle" size="lg" [value]="100" color="success" label="Done" />
        <bw-progress type="circle" size="md" [value]="45" color="error" [showValue]="false" label="No value" />
        <bw-progress type="circle" size="md" [indeterminate]="true" label="Loading" />
      </div>
    `,
  }),
};

export const ColorsAndIndeterminate: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 420px;">
        <bw-progress [value]="40" color="primary" label="Primary" />
        <bw-progress [value]="85" color="success" label="Success" />
        <bw-progress [value]="55" color="warning" label="Warning" />
        <bw-progress [value]="25" color="error" label="Error" />
        <bw-progress [value]="70" color="neutral" [showValue]="false" label="Hidden value" />
        <bw-progress [indeterminate]="true" label="Indeterminate" />
      </div>
    `,
  }),
};
