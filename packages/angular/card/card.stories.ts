import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import {
  BwCardBodyComponent,
  BwCardComponent,
  BwCardFooterComponent,
  BwCardHeaderComponent,
} from './card.component';

const meta: Meta<BwCardComponent> = {
  title: 'Layout/Card',
  component: BwCardComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwCardComponent,
        BwCardHeaderComponent,
        BwCardBodyComponent,
        BwCardFooterComponent,
        BwButtonComponent,
        BwIconComponent,
        BwInputFieldComponent,
      ],
    }),
  ],
  args: {
    variant: 'default',
    clickable: false,
    selectable: false,
    disabled: false,
    bordered: true,
    scrollable: false,
    elevation: 'sm',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'dialog', 'popover', 'dropdown', 'menu'],
    },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
    },
    elevation: {
      control: 'select',
      options: ['none', 'sm', 'md'],
    },
    state: {
      control: 'radio',
      options: ['open', 'closed'],
    },
  },
};

export default meta;
type Story = StoryObj<BwCardComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px;">
        <bw-card
          [variant]="variant"
          [clickable]="clickable"
          [selectable]="selectable"
          [disabled]="disabled"
          [bordered]="bordered"
          [scrollable]="scrollable"
          [elevation]="elevation"
        >
          <bw-card-header subtitle="Configure how this question behaves in your form.">
            <bw-icon bwCardHeaderStart name="link" color="var(--bw-color-primary)" />
            Single Response
            <div bwCardHeaderEnd style="display: inline-flex; gap: 0.375rem;">
              <bw-button variant="secondary" size="sm" [iconOnly]="true" ariaLabel="Settings">
                <bw-icon name="settings" />
              </bw-button>
              <bw-button variant="danger-outline" size="sm" [iconOnly]="true" ariaLabel="Delete">
                <bw-icon name="trash" />
              </bw-button>
            </div>
          </bw-card-header>
          <bw-card-body>
            <div style="display: flex; flex-direction: column; gap: 0.875rem;">
              <bw-input-field label="Field Name" placeholder="Enter field name..." />
              <bw-input-field label="Field Description" [optional]="true" placeholder="Optional helper text..." />
            </div>
          </bw-card-body>
          <bw-card-footer [subtle]="true">
            <bw-button variant="link">
              <bw-icon bwStartIcon name="plus" />
              Add condition
            </bw-button>
            <div style="display: flex; gap: 0.5rem;">
              <bw-button variant="ghost" size="sm">Cancel</bw-button>
              <bw-button variant="primary" size="sm">Save</bw-button>
            </div>
          </bw-card-footer>
        </bw-card>
      </div>
    `,
  }),
};

export const HeaderSlots: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 560px;">
        <bw-card>
          <bw-card-header>
            <bw-icon bwCardHeaderStart name="chevron-down" />
            Questions
            <bw-button bwCardHeaderEnd variant="secondary" size="sm">
              <bw-icon bwStartIcon name="eye" />
              Preview Form
            </bw-button>
          </bw-card-header>
          <bw-card-body>Header with an icon before the title and a button after it.</bw-card-body>
        </bw-card>

        <bw-card>
          <bw-card-header subtitle="Arbitrary container elements work in both start and end slots.">
            <div bwCardHeaderStart style="width: 34px; height: 34px; border-radius: var(--bw-radius-md); display: inline-flex; align-items: center; justify-content: center; background-color: var(--bw-color-primary-soft); color: var(--bw-color-primary); font-weight: 600; font-size: 13px;">
              BW
            </div>
            Custom Header Containers
            <div bwCardHeaderEnd style="display: inline-flex; align-items: center; gap: 0.375rem;">
              <span style="font-size: 12px; padding: 0.1875rem 0.5rem; border-radius: var(--bw-radius-sm); background-color: var(--bw-color-accent-soft); color: var(--bw-color-accent); font-weight: 500;">
                Internal
              </span>
              <bw-button variant="secondary" size="sm" [iconOnly]="true" ariaLabel="Settings">
                <bw-icon name="settings" />
              </bw-button>
            </div>
          </bw-card-header>
          <bw-card-body>Body content stays cleanly aligned with the header and footer.</bw-card-body>
        </bw-card>
      </div>
    `,
  }),
};

export const ClickableAndSelectable: Story = {
  render: () => ({
    props: {
      selectedA: true,
      selectedB: false,
      lastClicked: 'None',
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 520px;">
        <bw-card [clickable]="true" [selectable]="true" [(selected)]="selectedA" (cardClick)="lastClicked = 'Eligibility Quiz'">
          <bw-card-header>
            <bw-icon bwCardHeaderStart name="check" [color]="selectedA ? 'var(--bw-color-primary)' : 'var(--bw-color-foreground-muted)'" />
            Eligibility Quiz
            <bw-button bwCardHeaderEnd variant="danger-outline" size="sm" [iconOnly]="true" ariaLabel="Delete">
              <bw-icon name="trash" />
            </bw-button>
          </bw-card-header>
          <bw-card-body>Click card to toggle selection. Header button does not toggle it.</bw-card-body>
          <bw-card-footer [subtle]="true">
            <span style="font-size: 12px; color: var(--bw-color-foreground-muted);">
              {{ selectedA ? 'Selected' : 'Not selected' }}
            </span>
          </bw-card-footer>
        </bw-card>

        <bw-card [clickable]="true" [selectable]="true" [(selected)]="selectedB" (cardClick)="lastClicked = 'Grant Intake Form'">
          <bw-card-header>
            <bw-icon bwCardHeaderStart name="check" [color]="selectedB ? 'var(--bw-color-primary)' : 'var(--bw-color-foreground-muted)'" />
            Grant Intake Form
          </bw-card-header>
          <bw-card-body>Collects basic proposal metadata.</bw-card-body>
        </bw-card>
      </div>
    `,
  }),
};

export const OverlayDialog: Story = {
  render: () => ({
    template: `
      <div style="max-width: 460px; max-height: 280px; display: flex; flex-direction: column;">
        <bw-card variant="dialog" [scrollable]="true" role="dialog" [ariaModal]="true" ariaLabelledBy="ng-dialog-title">
          <bw-card-header titleId="ng-dialog-title" subtitle="Header and footer stay pinned while body scrolls." [closable]="true">
            Edit Field Settings
          </bw-card-header>
          <bw-card-body>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <bw-input-field label="Field Name" value="Eligibility Quiz" />
              <bw-input-field label="Field Description" [optional]="true" placeholder="Describe this field..." />
              <bw-input-field label="Default Value" placeholder="Optional default..." />
              <bw-input-field label="Validation Message" placeholder="Custom error message..." />
            </div>
          </bw-card-body>
          <bw-card-footer align="end" [subtle]="true">
            <bw-button variant="ghost" size="sm">Cancel</bw-button>
            <bw-button variant="primary" size="sm">Save changes</bw-button>
          </bw-card-footer>
        </bw-card>
      </div>
    `,
  }),
};

export const OverlayPopoverAndMenu: Story = {
  render: () => ({
    props: {
      options: ['Single Response', 'Text Block', 'Multiple Choice', 'Date Picker', 'File Upload', 'Signature'],
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 1.5rem;">
        <div style="width: 280px;">
          <bw-card variant="popover">
            <bw-card-header [divider]="false" [closable]="true">Quick filter</bw-card-header>
            <bw-card-body>
              <bw-input-field size="sm" placeholder="Filter options..." />
            </bw-card-body>
            <bw-card-footer align="end" [divider]="false">
              <bw-button variant="primary" size="sm">Apply</bw-button>
            </bw-card-footer>
          </bw-card>
        </div>

        <div style="width: 220px;">
          <bw-card variant="menu" role="menu" ariaLabel="Field actions">
            <bw-button variant="ghost" size="sm" [fullWidth]="true">
              <bw-icon bwStartIcon name="eye" />
              Preview
            </bw-button>
            <bw-button variant="ghost" size="sm" [fullWidth]="true">
              <bw-icon bwStartIcon name="settings" />
              Configure
            </bw-button>
            <div style="height: 1px; margin: 0.25rem 0; background-color: var(--bw-color-border-subtle);"></div>
            <bw-button variant="ghost" size="sm" [fullWidth]="true">
              <bw-icon bwStartIcon name="trash" color="var(--bw-color-danger)" />
              Delete
            </bw-button>
          </bw-card>
        </div>

        <div style="width: 260px; max-height: 160px; display: flex; flex-direction: column;">
          <bw-card variant="dropdown" [scrollable]="true" padding="none">
            <bw-card-body>
              @for (item of options; track item) {
                <div style="padding: 0.5rem 0.75rem; font-size: 13px; border-bottom: 1px solid var(--bw-color-border-subtle);">
                  {{ item }}
                </div>
              }
            </bw-card-body>
          </bw-card>
        </div>
      </div>
    `,
  }),
};
