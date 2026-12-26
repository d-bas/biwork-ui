import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconEye, IconSettings } from '@tabler/icons-react';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { Accordion, AccordionItem } from './accordion.js';

const meta = {
  title: 'Layout/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    variant: 'card',
    size: 'md',
    multiple: true,
    collapsible: true,
    chevronPosition: 'left',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['card', 'bordered', 'plain'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    chevronPosition: {
      control: 'radio',
      options: ['left', 'right'],
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ConceptSections: Story = {
  args: {
    defaultValue: ['questions'],
  },
  render: (args) => (
    <div style={{ maxWidth: 560 }}>
      <Accordion {...args}>
        <AccordionItem
          value="questions"
          title="Questions"
          end={
            <Button size="sm" variant="secondary" startIcon={<Icon icon={IconEye} />}>
              Preview Form
            </Button>
          }
        >
          Build out the form with conditional logic, text blocks, and single-response questions.
        </AccordionItem>
        <AccordionItem
          value="configuration"
          title="Configuration"
          subtitle="Name, proposal mapping & visibility"
          end={
            <Badge size="sm" color="primary">
              2 active
            </Badge>
          }
        >
          Configure Eligibility Quiz Name, associated grant proposal, and authentication settings.
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

export const BorderedSingleOpen: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Accordion variant="bordered" chevronPosition="right" defaultValue="step-1">
        <AccordionItem
          value="step-1"
          start={<Icon icon={IconBolt} />}
          title="Step 1 · Conditional Logic"
        >
          Define when fields should be revealed or hidden based on grantee answers.
        </AccordionItem>
        <AccordionItem
          value="step-2"
          start={<Icon icon={IconSettings} />}
          title="Step 2 · Permissions"
        >
          Restrict viewing and editing to authenticated reviewers.
        </AccordionItem>
        <AccordionItem value="step-3" title="Step 3 · Disabled Section" disabled>
          This section is currently locked.
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

export const Plain: Story = {
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <Accordion variant="plain" size="sm" defaultValue="faq-1">
        <AccordionItem value="faq-1" title="Can I share styles between React and Angular?">
          Yes — all BiWork component CSS lives in @biwork/tokens inside @layer components.
        </AccordionItem>
        <AccordionItem value="faq-2" title="Are nested components supported inside headers?">
          Yes — use the start and end slots for icons, badges, or action buttons.
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
