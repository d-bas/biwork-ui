import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwSliderComponent } from './slider.component';

const meta: Meta<BwSliderComponent> = {
  title: 'Fields/Slider',
  component: BwSliderComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwSliderComponent, BwIconComponent],
    }),
  ],
  args: {
    label: 'Threshold',
    min: 0,
    max: 100,
    step: 1,
    valueDisplay: 'bubble',
    alwaysShowValue: false,
    range: false,
    withInput: false,
    disabled: false,
    size: 'md',
  },
  argTypes: {
    valueDisplay: {
      control: 'radio',
      options: ['bubble', 'text', 'none'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwSliderComponent>;

export const Default: Story = {
  render: (args) => ({
    props: {
      ...args,
      val: 40,
      fmt: (v: number) => `${v}%`,
    },
    template: `
      <div style="max-width: 460px;">
        <bw-slider
          [label]="label"
          [(value)]="val"
          [min]="min"
          [max]="max"
          [step]="step"
          [valueDisplay]="valueDisplay"
          [alwaysShowValue]="true"
          [formatValue]="fmt"
          [withInput]="withInput"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const DiscreteValuesAndMarks: Story = {
  render: () => ({
    props: {
      val: 25,
      values: [0, 10, 25, 50, 75, 100],
      marks: [
        { value: 0, label: '0' },
        { value: 10, label: '10' },
        { value: 25, label: '25' },
        { value: 50, label: '50' },
        { value: 75, label: '75' },
        { value: 100, label: 'Max' },
      ],
    },
    template: `
      <div style="max-width: 460px;">
        <bw-slider
          label="Response Limit"
          [values]="values"
          [marks]="marks"
          [(value)]="val"
          [alwaysShowValue]="true"
        />
      </div>
    `,
  }),
};

export const RangeMode: Story = {
  render: () => ({
    props: {
      val: [20, 75] as [number, number],
      fmt: (v: number) => `$${v}k`,
      marks: [
        { value: 0, label: '$0' },
        { value: 50, label: '$50k' },
        { value: 100, label: '$100k' },
      ],
    },
    template: `
      <div style="max-width: 460px;">
        <bw-slider
          label="Budget Range ($k)"
          [range]="true"
          [min]="0"
          [max]="100"
          [step]="5"
          [(value)]="val"
          valueDisplay="text"
          [formatValue]="fmt"
          [marks]="marks"
        />
      </div>
    `,
  }),
};

export const WithIcons: Story = {
  render: () => ({
    props: { val: 60, fmt: (v: number) => `${v}%` },
    template: `
      <div style="max-width: 460px;">
        <bw-slider label="Sensitivity" [(value)]="val" valueDisplay="text" [formatValue]="fmt">
          <bw-icon bwStartIcon name="settings" />
          <bw-icon bwEndIcon name="plus" />
        </bw-slider>
      </div>
    `,
  }),
};

export const WithNumberField: Story = {
  render: () => ({
    props: {
      single: 35,
      pair: [20, 80] as [number, number],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.75rem; max-width: 460px;">
        <bw-slider label="Single Slider + NumberField" [(value)]="single" [withInput]="true" valueDisplay="none" />
        <bw-slider label="Range Slider + Min/Max NumberFields" [range]="true" [(value)]="pair" [withInput]="true" valueDisplay="bubble" [step]="5" />
      </div>
    `,
  }),
};

export const Disabled: Story = {
  render: () => ({
    template: `
      <div style="max-width: 460px;">
        <bw-slider label="Disabled Slider" [value]="50" [disabled]="true" valueDisplay="text" />
      </div>
    `,
  }),
};
