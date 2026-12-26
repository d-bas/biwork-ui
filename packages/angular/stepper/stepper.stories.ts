import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwStepComponent, BwStepperComponent } from './stepper.component';

const meta: Meta<BwStepperComponent> = {
  title: 'Navigation/Stepper',
  component: BwStepperComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwStepperComponent, BwStepComponent, BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    activeStep: 1,
    orientation: 'horizontal',
    size: 'md',
    showNumbers: true,
    showCheckOnComplete: true,
    clickable: true,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwStepperComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, step: args.activeStep ?? 1 },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 680px;">
        <bw-stepper
          [(activeStep)]="step"
          [orientation]="orientation"
          [size]="size"
          [showNumbers]="showNumbers"
          [showCheckOnComplete]="showCheckOnComplete"
          [clickable]="clickable"
        >
          <bw-step title="Details" description="Quiz name & category" />
          <bw-step title="Questions" description="Add form fields" />
          <bw-step title="Logic" description="Conditional rules" />
          <bw-step title="Publish" description="Go live" />
        </bw-stepper>
        <div style="display: flex; gap: 0.5rem;">
          <bw-button size="sm" [disabled]="step <= 0" (click)="step = step - 1">Back</bw-button>
          <bw-button size="sm" variant="primary" [disabled]="step >= 3" (click)="step = step + 1">Next</bw-button>
        </div>
      </div>
    `,
  }),
};

export const VerticalWithStatuses: Story = {
  render: () => ({
    template: `
      <div style="max-width: 360px;">
        <bw-stepper orientation="vertical" [activeStep]="2">
          <bw-step title="Account created" description="Verified email address" status="completed" />
          <bw-step title="Profile review" description="Minor fields need attention" status="warning" />
          <bw-step title="Billing setup" description="Payment method declined" status="error" />
          <bw-step title="Launch workspace" description="Ready once resolved" status="pending" />
        </bw-stepper>
      </div>
    `,
  }),
};

export const WithIconsAndDotMode: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 2rem; max-width: 680px;">
        <bw-stepper [activeStep]="2">
          <bw-step title="Setup">
            <bw-icon bwStepIcon name="settings" />
          </bw-step>
          <bw-step title="Automate">
            <bw-icon bwStepIcon name="bolt" />
          </bw-step>
          <bw-step title="Connect">
            <bw-icon bwStepIcon name="link" />
          </bw-step>
          <bw-step title="Preview">
            <bw-icon bwStepIcon name="eye" />
          </bw-step>
        </bw-stepper>

        <bw-stepper [activeStep]="1" [showNumbers]="false" size="sm">
          <bw-step title="Draft" />
          <bw-step title="Review" />
          <bw-step title="Approved" />
          <bw-step title="Live" />
        </bw-stepper>
      </div>
    `,
  }),
};
