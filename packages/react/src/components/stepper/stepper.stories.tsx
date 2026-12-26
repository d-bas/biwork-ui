import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconEye, IconLink, IconSettings } from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { Step, Stepper } from './stepper.js';

const meta = {
  title: 'Navigation/Stepper',
  component: Stepper,
  tags: ['autodocs'],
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
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [step, setStep] = useState(args.activeStep ?? 1);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 680 }}>
        <Stepper {...args} activeStep={step} onStepChange={setStep}>
          <Step title="Details" description="Quiz name & category" />
          <Step title="Questions" description="Add form fields" />
          <Step title="Logic" description="Conditional rules" />
          <Step title="Publish" description="Go live" />
        </Stepper>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button size="sm" disabled={step <= 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            Back
          </Button>
          <Button size="sm" variant="primary" disabled={step >= 3} onClick={() => setStep((s) => Math.min(3, s + 1))}>
            Next
          </Button>
        </div>
      </div>
    );
  },
};

export const VerticalWithStatuses: Story = {
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <Stepper orientation="vertical" activeStep={2}>
        <Step title="Account created" description="Verified email address" status="completed" />
        <Step title="Profile review" description="Minor fields need attention" status="warning" />
        <Step title="Billing setup" description="Payment method declined" status="error" />
        <Step title="Launch workspace" description="Ready once resolved" status="pending" />
      </Stepper>
    </div>
  ),
};

export const WithIconsAndDotMode: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: 680 }}>
      <Stepper activeStep={2}>
        <Step title="Setup" icon={<Icon icon={IconSettings} />} />
        <Step title="Automate" icon={<Icon icon={IconBolt} />} />
        <Step title="Connect" icon={<Icon icon={IconLink} />} />
        <Step title="Preview" icon={<Icon icon={IconEye} />} />
      </Stepper>

      <Stepper activeStep={1} showNumbers={false} size="sm">
        <Step title="Draft" />
        <Step title="Review" />
        <Step title="Approved" />
        <Step title="Live" />
      </Stepper>
    </div>
  ),
};
