import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwStatusDotComponent } from './status-dot.component';

const meta: Meta<BwStatusDotComponent> = {
  title: 'Data Display/StatusDot',
  component: BwStatusDotComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwStatusDotComponent],
    }),
  ],
  args: {
    tone: 'success',
    size: 'md',
    pulse: false,
    ring: false,
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['success', 'warning', 'error', 'info', 'primary', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    color: { control: 'color' },
    pulse: { control: 'boolean' },
    ring: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<BwStatusDotComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-status-dot [tone]="tone" [color]="color" [size]="size" [pulse]="pulse" [ring]="ring" />
    `,
  }),
};

export const TonesAndCustomColors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
        <bw-status-dot tone="success" label="Success" />
        <bw-status-dot tone="warning" label="Warning" />
        <bw-status-dot tone="error" label="Error" />
        <bw-status-dot tone="info" label="Info" />
        <bw-status-dot tone="primary" label="Primary" />
        <bw-status-dot tone="neutral" label="Neutral" />
        <bw-status-dot color="#9333ea" label="Custom purple" />
        <bw-status-dot color="#ec4899" [pulse]="true" label="Custom pulsing pink" />
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <bw-status-dot tone="primary" size="xs" label="xs" />
        <bw-status-dot tone="primary" size="sm" label="sm" />
        <bw-status-dot tone="primary" size="md" label="md" />
        <bw-status-dot tone="primary" size="lg" label="lg" />
        <bw-status-dot tone="primary" size="xl" label="xl" />
        <bw-status-dot color="#0ea5e9" [size]="22" label="22px" />
      </div>
    `,
  }),
};

export const InlineWithTextSizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; font-family: var(--bw-font-sans);">
        <div style="font-size: 11px;">
          <bw-status-dot tone="success" size="xs" /> EN · Small uppercase code (11px)
        </div>
        <div style="font-size: 14px;">
          <bw-status-dot tone="warning" size="sm" /> Service sync pending (14px)
        </div>
        <div style="font-size: 20px;">
          <bw-status-dot tone="info" size="md" [pulse]="true" /> Live stream active (20px)
        </div>
        <div style="font-size: 32px; font-weight: 600;">
          <bw-status-dot color="#10b981" size="lg" /> Heading alignment (32px)
        </div>
      </div>
    `,
  }),
};

export const TranslationBadges: Story = {
  render: () => ({
    props: {
      langs: [
        { code: 'EN', filled: true },
        { code: 'RU', filled: true },
        { code: 'HE', filled: false },
        { code: 'DE', filled: true },
        { code: 'ES', filled: false },
        { code: 'IT', filled: true },
      ],
    },
    template: `
      <div style="display: inline-flex; flex-wrap: wrap; gap: 0.625rem; font-size: 0.75rem; font-family: var(--bw-font-sans);">
        @for (l of langs; track l.code) {
          <span style="display: inline-flex; align-items: center; gap: 0.25rem;">
            <bw-status-dot
              size="xs"
              [tone]="l.filled ? 'success' : 'error'"
              [label]="l.code + ': ' + (l.filled ? 'Translated' : 'Missing')"
            />
            {{ l.code }}
          </span>
        }
      </div>
    `,
  }),
};
