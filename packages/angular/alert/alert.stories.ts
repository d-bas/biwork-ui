import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwAlertComponent } from './alert.component';

const meta: Meta<BwAlertComponent> = {
  title: 'Feedback/Alert',
  component: BwAlertComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwAlertComponent, BwButtonComponent],
    }),
  ],
  args: {
    tone: 'info',
    variant: 'soft',
    size: 'md',
    title: 'Dependency notice',
    hideIcon: false,
    closable: false,
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error', 'neutral'],
    },
    variant: {
      control: 'select',
      options: ['soft', 'outline', 'accent', 'solid'],
    },
    size: {
      control: 'radio',
      options: ['sm', 'md'],
    },
  },
};

export default meta;
type Story = StoryObj<BwAlertComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px;">
        <bw-alert [tone]="tone" [variant]="variant" [size]="size" [title]="title" [hideIcon]="hideIcon" [closable]="closable">
          The following field depends on this field: Text Block.
        </bw-alert>
      </div>
    `,
  }),
};

export const Tones: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 560px;">
        <bw-alert tone="info" title="Info">Changes will take effect immediately after saving.</bw-alert>
        <bw-alert tone="success" title="Published">Your eligibility quiz is now live and accepting responses.</bw-alert>
        <bw-alert tone="warning" title="Unsaved changes">You have 2 pending condition updates that have not been applied.</bw-alert>
        <bw-alert tone="error" title="Validation failed">Please resolve the highlighted fields before continuing.</bw-alert>
        <bw-alert tone="neutral" title="Note">Internal fields are hidden from grantees.</bw-alert>
      </div>
    `,
  }),
};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 560px;">
        <bw-alert variant="soft" tone="info" size="sm">Soft compact callout — matches inline dependency notice in the concept.</bw-alert>
        <bw-alert variant="outline" tone="success" title="Outline variant">Crisp bordered surface with semantic accent icon.</bw-alert>
        <bw-alert variant="accent" tone="warning" title="Accent border variant">Left accent bar highlights important inline guidance.</bw-alert>
        <bw-alert variant="solid" tone="error" title="Solid variant">High-emphasis banner for critical blocking errors.</bw-alert>
      </div>
    `,
  }),
};

export const WithActionsAndDismiss: Story = {
  render: () => ({
    props: { visible: true },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 560px;">
        @if (visible) {
          <bw-alert tone="warning" variant="accent" title="API quota approaching limit" [closable]="true" (closed)="visible = false">
            You have used 90% of your monthly webhook invocations.
            <bw-button bwActions size="sm" variant="secondary">Upgrade</bw-button>
          </bw-alert>
        } @else {
          <bw-button size="sm" variant="secondary" (click)="visible = true">Restore alert</bw-button>
        }
      </div>
    `,
  }),
};
