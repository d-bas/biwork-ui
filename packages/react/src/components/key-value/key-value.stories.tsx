import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconCopy, IconEye, IconLink, IconSettings } from '@tabler/icons-react';
import { Avatar } from '../avatar/index.js';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { Chip } from '../chip/index.js';
import { Icon } from '../icon/index.js';
import { Status } from '../status/index.js';
import { KeyValue, KeyValueGroup } from './key-value.js';

const meta = {
  title: 'Data Display/KeyValue',
  component: KeyValueGroup,
  tags: ['autodocs'],
  args: {
    columns: 2,
    orientation: 'vertical',
    variant: 'card',
    size: 'md',
  },
  argTypes: {
    columns: {
      control: 'select',
      options: [1, 2, 3, 4, 'auto'],
    },
    orientation: {
      control: 'radio',
      options: ['vertical', 'horizontal'],
    },
    variant: {
      control: 'select',
      options: ['plain', 'card', 'bordered'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof KeyValueGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 640 }}>
      <KeyValueGroup {...args}>
        <KeyValue label="Form Name" icon={<Icon icon={IconSettings} />}>
          Eligibility Quiz
        </KeyValue>
        <KeyValue label="Status" icon={<Icon icon={IconBolt} />}>
          <Status tone="success" pulse>
            Live
          </Status>
        </KeyValue>
        <KeyValue label="Owner" icon={<Icon icon={IconEye} />}>
          <Avatar name="Alice Johnson" size="xs" status="online" />
          <span>Alice Johnson</span>
        </KeyValue>
        <KeyValue label="Tags" icon={<Icon icon={IconLink} />}>
          <Chip size="sm" color="primary">
            Custom field
          </Chip>
          <Badge size="sm" color="neutral">
            Internal
          </Badge>
        </KeyValue>
        <KeyValue label="Public URL" icon={<Icon icon={IconLink} />} colSpan={2}>
          <span style={{ color: 'var(--bw-color-primary)' }}>https://biwork.app/forms/eligibility-quiz</span>
          <Button size="sm" variant="ghost" iconOnly aria-label="Copy link">
            <Icon icon={IconCopy} />
          </Button>
        </KeyValue>
      </KeyValueGroup>
    </div>
  ),
};

export const BorderedGrid: Story = {
  render: () => (
    <div style={{ maxWidth: 680 }}>
      <KeyValueGroup columns={3} variant="bordered">
        <KeyValue label="Created">2026-12-01</KeyValue>
        <KeyValue label="Updated">2026-12-25</KeyValue>
        <KeyValue label="Visibility">
          <Status variant="dot" tone="warning" size="sm">
            Authenticated
          </Status>
        </KeyValue>
        <KeyValue label="Responses">1 482</KeyValue>
        <KeyValue label="Completion">94.2%</KeyValue>
        <KeyValue label="Errors">
          <Badge color="error" size="sm">
            0
          </Badge>
        </KeyValue>
      </KeyValueGroup>
    </div>
  ),
};

export const HorizontalSummary: Story = {
  render: () => (
    <div style={{ maxWidth: 440 }}>
      <KeyValueGroup columns={1} orientation="horizontal" variant="card" dividers keyWidth="8rem">
        <KeyValue label="Proposal" icon={<Icon icon={IconEye} />}>
          College Intake Form
        </KeyValue>
        <KeyValue label="State" icon={<Icon icon={IconBolt} />}>
          <Status tone="info" size="sm">
            In review
          </Status>
        </KeyValue>
        <KeyValue label="Reviewer" icon={<Icon icon={IconSettings} />}>
          <Avatar name="Daniel Levi" size="xs" color="success" />
          <span>Daniel Levi</span>
        </KeyValue>
      </KeyValueGroup>
    </div>
  ),
};
