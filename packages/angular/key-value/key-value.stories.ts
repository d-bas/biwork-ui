import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAvatarComponent } from '@biwork/angular/avatar';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwChipComponent } from '@biwork/angular/chip';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwStatusComponent } from '@biwork/angular/status';
import { BwKeyValueComponent, BwKeyValueGroupComponent } from './key-value.component';

const meta: Meta<BwKeyValueGroupComponent> = {
  title: 'Data Display/KeyValue',
  component: BwKeyValueGroupComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwKeyValueGroupComponent,
        BwKeyValueComponent,
        BwAvatarComponent,
        BwBadgeComponent,
        BwButtonComponent,
        BwChipComponent,
        BwIconComponent,
        BwStatusComponent,
      ],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwKeyValueGroupComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 640px;">
        <bw-key-value-group [columns]="columns" [orientation]="orientation" [variant]="variant" [size]="size">
          <bw-key-value label="Form Name">
            <bw-icon bwKeyIcon name="settings" />
            Eligibility Quiz
          </bw-key-value>
          <bw-key-value label="Status">
            <bw-icon bwKeyIcon name="bolt" />
            <bw-status tone="success" [pulse]="true">Live</bw-status>
          </bw-key-value>
          <bw-key-value label="Owner">
            <bw-icon bwKeyIcon name="eye" />
            <bw-avatar name="Alice Johnson" size="xs" status="online" />
            <span>Alice Johnson</span>
          </bw-key-value>
          <bw-key-value label="Tags">
            <bw-icon bwKeyIcon name="link" />
            <bw-chip size="sm" color="primary">Custom field</bw-chip>
            <bw-badge size="sm" color="neutral">Internal</bw-badge>
          </bw-key-value>
          <bw-key-value label="Public URL" [colSpan]="2">
            <bw-icon bwKeyIcon name="link" />
            <span style="color: var(--bw-color-primary);">https://biwork.app/forms/eligibility-quiz</span>
            <bw-button size="sm" variant="ghost" [iconOnly]="true" ariaLabel="Copy link">
              <bw-icon name="copy" />
            </bw-button>
          </bw-key-value>
        </bw-key-value-group>
      </div>
    `,
  }),
};

export const BorderedGrid: Story = {
  render: () => ({
    template: `
      <div style="max-width: 680px;">
        <bw-key-value-group [columns]="3" variant="bordered">
          <bw-key-value label="Created">2026-12-01</bw-key-value>
          <bw-key-value label="Updated">2026-12-25</bw-key-value>
          <bw-key-value label="Visibility">
            <bw-status variant="dot" tone="warning" size="sm">Authenticated</bw-status>
          </bw-key-value>
          <bw-key-value label="Responses">1 482</bw-key-value>
          <bw-key-value label="Completion">94.2%</bw-key-value>
          <bw-key-value label="Errors">
            <bw-badge color="error" size="sm">0</bw-badge>
          </bw-key-value>
        </bw-key-value-group>
      </div>
    `,
  }),
};

export const HorizontalSummary: Story = {
  render: () => ({
    template: `
      <div style="max-width: 440px;">
        <bw-key-value-group [columns]="1" orientation="horizontal" variant="card" [dividers]="true" keyWidth="8rem">
          <bw-key-value label="Proposal">
            <bw-icon bwKeyIcon name="eye" />
            College Intake Form
          </bw-key-value>
          <bw-key-value label="State">
            <bw-icon bwKeyIcon name="bolt" />
            <bw-status tone="info" size="sm">In review</bw-status>
          </bw-key-value>
          <bw-key-value label="Reviewer">
            <bw-icon bwKeyIcon name="settings" />
            <bw-avatar name="Daniel Levi" size="xs" color="success" />
            <span>Daniel Levi</span>
          </bw-key-value>
        </bw-key-value-group>
      </div>
    `,
  }),
};
