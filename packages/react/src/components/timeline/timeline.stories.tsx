import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconAlertCircle,
  IconBolt,
  IconCheck,
  IconCopy,
  IconInfoCircle,
  IconSettings,
} from '@tabler/icons-react';
import { Badge } from '../badge/index.js';
import { Card, CardBody } from '../card/index.js';
import { Icon } from '../icon/index.js';
import { Timeline, TimelineItem } from './timeline.js';

const meta = {
  title: 'Tables & Scheduling/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Rollout audit',
    title: 'Checkout redesign',
    density: 'normal',
    connector: 'solid',
  },
  argTypes: {
    density: { control: 'select', options: ['compact', 'normal', 'comfortable'] },
    connector: { control: 'select', options: ['solid', 'dashed'] },
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '42rem' }}>
      <Timeline {...args}>
        <TimelineItem
          title="Feature flag created"
          badge={<Badge shape="pill" color="neutral" size="sm">Owner assigned</Badge>}
          description={<>Created <strong>checkout-redesign</strong> for the billing workspace.</>}
          timestamp="09:12"
          icon={<Icon icon={IconSettings} />}
          tone="neutral"
        />
        <TimelineItem
          title="Canary rollout started"
          badge={<Badge shape="pill" color="primary" size="sm">Canary</Badge>}
          description={<>Enabled for <strong>5% of workspaces</strong> with session replay sampling on.</>}
          timestamp="09:34"
          icon={<Icon icon={IconBolt} />}
          tone="primary"
        />
        <TimelineItem
          title="Regional guardrail tripped"
          badge={<Badge shape="pill" color="warning" size="sm">Paused</Badge>}
          description={<>Latency climbed in <strong>eu-central-1</strong>; rollout is holding while routing warms.</>}
          timestamp="09:51"
          icon={<Icon icon={IconAlertCircle} />}
          tone="warning"
        />
        <TimelineItem
          title="Customer messaging prepared"
          badge={<Badge shape="pill" color="neutral" size="sm">Docs</Badge>}
          description={<>Support macro and changelog draft are ready in <strong>Launch notes</strong>.</>}
          timestamp="10:05"
          icon={<Icon icon={IconCopy} />}
          tone="neutral"
        />
        <TimelineItem
          title="Launch window scheduled"
          badge={<Badge shape="pill" color="neutral" size="sm">Queued</Badge>}
          description="Full rollout waits for the next error-budget sweep."
          timestamp="10:30"
          icon={<Icon icon={IconInfoCircle} />}
          tone="neutral"
        />
        <TimelineItem
          title="Release checklist verified"
          badge={<Badge shape="pill" color="success" size="sm">Ready</Badge>}
          description="Rollback owner and dashboard checks are recorded in the release audit."
          timestamp="10:42"
          icon={<Icon icon={IconCheck} />}
          tone="success"
          markerVariant="solid"
        />
      </Timeline>
    </div>
  ),
};

export const CompactAndCustomContent: Story = {
  render: () => (
    <div style={{ maxWidth: '34rem' }}>
      <Timeline title="Order #4821" density="compact" connector="dashed">
        <TimelineItem title="Order placed" timestamp="14:02" tone="primary" />
        <TimelineItem title="Payment confirmed" timestamp="14:03" tone="success">
          <Card padding="sm" elevation="none">
            <CardBody style={{ fontSize: '0.8125rem' }}>
              Visa ending in <strong>4242</strong> · <strong>$128.00</strong>
            </CardBody>
          </Card>
        </TimelineItem>
        <TimelineItem title="Preparing shipment" timestamp="15:10" tone="warning" />
      </Timeline>
    </div>
  ),
};
