import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwStatusComponent } from './status.component';

const meta: Meta<BwStatusComponent> = {
  title: 'Data Display/Status',
  component: BwStatusComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwStatusComponent, BwIconComponent],
    }),
  ],
  args: {
    tone: 'success',
    variant: 'soft',
    size: 'md',
    pulse: false,
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['success', 'warning', 'error', 'info', 'primary', 'neutral'],
    },
    variant: {
      control: 'select',
      options: ['soft', 'dot', 'outline', 'plain'],
    },
    size: {
      control: 'radio',
      options: ['sm', 'md'],
    },
  },
};

export default meta;
type Story = StoryObj<BwStatusComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-status [tone]="tone" [variant]="variant" [size]="size" [pulse]="pulse">Active</bw-status>
    `,
  }),
};

export const VariantsAndTones: Story = {
  render: () => ({
    props: { variants: ['soft', 'dot', 'outline', 'plain'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem;">
        @for (variant of variants; track variant) {
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center;">
            <bw-status [variant]="variant" tone="success">Approved</bw-status>
            <bw-status [variant]="variant" tone="info" [pulse]="true">Running</bw-status>
            <bw-status [variant]="variant" tone="warning">Pending</bw-status>
            <bw-status [variant]="variant" tone="error">Failed</bw-status>
            <bw-status [variant]="variant" tone="neutral">Draft</bw-status>
          </div>
        }
      </div>
    `,
  }),
};

export const InTableRows: Story = {
  render: () => ({
    props: {
      rows: [
        { name: 'Eligibility Quiz', owner: 'Alice Johnson', tone: 'success', status: 'Live', pulse: true },
        { name: 'College Intake', owner: 'Daniel Levi', tone: 'warning', status: 'In review', pulse: false },
        { name: 'Budget Webhook', owner: 'Maria Kim', tone: 'error', status: 'Error', pulse: false },
        { name: 'Archive 2025', owner: 'David Chen', tone: 'neutral', status: 'Archived', pulse: false },
      ],
    },
    template: `
      <table style="width: 100%; max-width: 560px; border-collapse: collapse; font-size: 0.8125rem; font-family: var(--bw-font-sans);">
        <thead>
          <tr style="border-bottom: 1px solid var(--bw-color-border-subtle); text-align: left; color: var(--bw-color-foreground-muted);">
            <th style="padding: 0.5rem 0.75rem;">Form</th>
            <th style="padding: 0.5rem 0.75rem;">Owner</th>
            <th style="padding: 0.5rem 0.75rem;">Status</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.name) {
            <tr style="border-bottom: 1px solid var(--bw-color-border-subtle);">
              <td style="padding: 0.625rem 0.75rem; font-weight: 500;">{{ row.name }}</td>
              <td style="padding: 0.625rem 0.75rem; color: var(--bw-color-foreground-secondary);">{{ row.owner }}</td>
              <td style="padding: 0.625rem 0.75rem;">
                <bw-status [tone]="row.tone" [pulse]="row.pulse" size="sm">{{ row.status }}</bw-status>
              </td>
            </tr>
          }
        </tbody>
      </table>
    `,
  }),
};

export const WithCustomIcons: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 0.75rem; align-items: center;">
        <bw-status tone="success" variant="soft">
          <bw-icon bwStatusIcon name="check" [strokeWidth]="2.4" />
          Completed
        </bw-status>
        <bw-status tone="info" variant="outline">
          <bw-icon bwStatusIcon name="loader-2" [spin]="true" />
          Syncing...
        </bw-status>
      </div>
    `,
  }),
};
