import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwSwitchComponent } from './switch.component';

const meta: Meta<BwSwitchComponent> = {
  title: 'Fields/Switch',
  component: BwSwitchComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwSwitchComponent, BwIconComponent],
    }),
  ],
  args: {
    label: 'Required field',
    size: 'md',
    color: 'primary',
    labelPosition: 'right',
    disabled: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    labelPosition: {
      control: 'radio',
      options: ['right', 'left'],
    },
  },
};

export default meta;
type Story = StoryObj<BwSwitchComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, isOn: true },
    template: `
      <bw-switch
        [label]="label"
        [(checked)]="isOn"
        [size]="size"
        [color]="color"
        [labelPosition]="labelPosition"
        [disabled]="disabled"
      />
    `,
  }),
};

export const WithOnOffText: Story = {
  render: () => ({
    props: { a: true, b: false, c: true },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <bw-switch label="Email notifications" onText="On" offText="Off" [(checked)]="a" />
        <bw-switch label="Auto-save drafts" onText="On" offText="Off" [(checked)]="b" />
        <bw-switch label="Large Hebrew text" size="lg" color="success" onText="פועל" offText="כבוי" [(checked)]="c" />
      </div>
    `,
  }),
};

export const WithThumbIcon: Story = {
  render: () => ({
    props: { a: true, b: true },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <bw-switch label="Checked / Unchecked icons" [(checked)]="a">
          <bw-icon bwCheckedIcon name="check" [strokeWidth]="2.5" />
          <bw-icon bwUncheckedIcon name="x" [strokeWidth]="2.5" />
        </bw-switch>
        <bw-switch size="lg" color="success" label="Icon + On/Off text" onText="On" offText="Off" [(checked)]="b">
          <bw-icon bwCheckedIcon name="check" [strokeWidth]="2.5" />
          <bw-icon bwUncheckedIcon name="x" [strokeWidth]="2.5" />
        </bw-switch>
      </div>
    `,
  }),
};

export const ConceptCardStyle: Story = {
  render: () => ({
    props: { isPrivate: true },
    template: `
      <div style="max-width: 340px; padding: 0.875rem 1rem; border-radius: var(--bw-radius-lg); border: 1px solid var(--bw-color-border-subtle); background-color: var(--bw-color-surface); box-shadow: var(--bw-shadow-card);">
        <bw-switch
          label="Private"
          description="Toggle if a user needs to be authenticated to view form."
          labelPosition="left"
          [(checked)]="isPrivate"
        />
      </div>
    `,
  }),
};

export const SizesColorsAndStates: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem;">
        <div style="display: flex; align-items: center; gap: 1.25rem;">
          <bw-switch size="sm" label="Small" [checked]="true" />
          <bw-switch size="md" label="Medium" [checked]="true" />
          <bw-switch size="lg" label="Large" [checked]="true" />
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 1rem;">
          <bw-switch color="primary" label="primary" [checked]="true" />
          <bw-switch color="success" label="success" [checked]="true" />
          <bw-switch color="warning" label="warning" [checked]="true" />
          <bw-switch color="error" label="error" [checked]="true" />
          <bw-switch color="neutral" label="neutral" [checked]="true" />
        </div>
        <div style="display: flex; align-items: center; gap: 1.25rem;">
          <bw-switch label="Disabled off" [disabled]="true" />
          <bw-switch label="Disabled on" [checked]="true" [disabled]="true" />
        </div>
      </div>
    `,
  }),
};
