import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwCardBodyComponent, BwCardComponent } from '@biwork/angular/card';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwTimelineComponent, BwTimelineItemComponent } from './timeline.component';

const meta: Meta<BwTimelineComponent> = {
  title: 'Tables & Scheduling/Timeline',
  component: BwTimelineComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwTimelineComponent,
        BwTimelineItemComponent,
        BwBadgeComponent,
        BwCardComponent,
        BwCardBodyComponent,
        BwIconComponent,
      ],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwTimelineComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 42rem;">
        <bw-timeline [eyebrow]="eyebrow" [title]="title" [density]="density" [connector]="connector">
          <bw-timeline-item
            title="Feature flag created"
            description="Created checkout-redesign for the billing workspace."
            timestamp="09:12"
            tone="neutral"
            [hasIcon]="true"
          >
            <bw-icon bwTimelineIcon name="settings" />
            <bw-badge bwTimelineBadge shape="pill" color="neutral" size="sm">Owner assigned</bw-badge>
          </bw-timeline-item>

          <bw-timeline-item
            title="Canary rollout started"
            description="Enabled for 5% of workspaces with session replay sampling on."
            timestamp="09:34"
            tone="primary"
            [hasIcon]="true"
          >
            <bw-icon bwTimelineIcon name="bolt" />
            <bw-badge bwTimelineBadge shape="pill" color="primary" size="sm">Canary</bw-badge>
          </bw-timeline-item>

          <bw-timeline-item
            title="Regional guardrail tripped"
            description="Latency climbed in eu-central-1; rollout is holding while routing warms."
            timestamp="09:51"
            tone="warning"
            [hasIcon]="true"
          >
            <bw-icon bwTimelineIcon name="alert-circle" />
            <bw-badge bwTimelineBadge shape="pill" color="warning" size="sm">Paused</bw-badge>
          </bw-timeline-item>

          <bw-timeline-item
            title="Customer messaging prepared"
            description="Support macro and changelog draft are ready in Launch notes."
            timestamp="10:05"
            tone="neutral"
            [hasIcon]="true"
          >
            <bw-icon bwTimelineIcon name="copy" />
            <bw-badge bwTimelineBadge shape="pill" color="neutral" size="sm">Docs</bw-badge>
          </bw-timeline-item>

          <bw-timeline-item
            title="Launch window scheduled"
            description="Full rollout waits for the next error-budget sweep."
            timestamp="10:30"
            tone="neutral"
            [hasIcon]="true"
          >
            <bw-icon bwTimelineIcon name="info-circle" />
            <bw-badge bwTimelineBadge shape="pill" color="neutral" size="sm">Queued</bw-badge>
          </bw-timeline-item>

          <bw-timeline-item
            title="Release checklist verified"
            description="Rollback owner and dashboard checks are recorded in the release audit."
            timestamp="10:42"
            tone="success"
            markerVariant="solid"
            [hasIcon]="true"
          >
            <bw-icon bwTimelineIcon name="check" />
            <bw-badge bwTimelineBadge shape="pill" color="success" size="sm">Ready</bw-badge>
          </bw-timeline-item>
        </bw-timeline>
      </div>
    `,
  }),
};

export const CompactAndCustomContent: Story = {
  render: () => ({
    template: `
      <div style="max-width: 34rem;">
        <bw-timeline title="Order #4821" density="compact" connector="dashed">
          <bw-timeline-item title="Order placed" timestamp="14:02" tone="primary" />
          <bw-timeline-item title="Payment confirmed" timestamp="14:03" tone="success">
            <bw-card padding="sm" elevation="none">
              <bw-card-body style="font-size: 0.8125rem;">
                Visa ending in <strong>4242</strong> · <strong>$128.00</strong>
              </bw-card-body>
            </bw-card>
          </bw-timeline-item>
          <bw-timeline-item title="Preparing shipment" timestamp="15:10" tone="warning" />
        </bw-timeline>
      </div>
    `,
  }),
};
