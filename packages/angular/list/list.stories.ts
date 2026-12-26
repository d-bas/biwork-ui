import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAvatarComponent } from '@biwork/angular/avatar';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCheckboxFieldComponent } from '@biwork/angular/checkbox-field';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwSwitchComponent } from '@biwork/angular/switch';
import {
  BwListComponent,
  BwListDividerComponent,
  BwListItemComponent,
  BwListNestedDirective,
  BwListStickyHeaderComponent,
  BwListVerticalDividerComponent,
} from './list.component';

const meta: Meta<BwListComponent> = {
  title: 'Data Display/List',
  component: BwListComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwListComponent,
        BwListItemComponent,
        BwListNestedDirective,
        BwListStickyHeaderComponent,
        BwListDividerComponent,
        BwListVerticalDividerComponent,
        BwAvatarComponent,
        BwCheckboxFieldComponent,
        BwSwitchComponent,
        BwButtonComponent,
        BwIconComponent,
      ],
    }),
  ],
  args: {
    variant: 'bordered',
    size: 'md',
    dividers: true,
    verticalDividers: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'bordered', 'plain'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwListComponent>;

export const ControlsAndSlots: Story = {
  render: (args) => ({
    props: { ...args, checked: true, enabled: true, radio: 'a' },
    template: `
      <div style="max-width: 440px;">
        <bw-list [variant]="variant" [size]="size" [dividers]="dividers" [verticalDividers]="verticalDividers">
          <bw-list-item title="Require approval" description="Reviewer must sign off before publishing">
            <bw-checkbox-field bwListStart [(checked)]="checked" />
            <bw-button bwListEnd size="sm" variant="ghost" [iconOnly]="true" ariaLabel="Settings">
              <bw-icon name="settings" />
            </bw-button>
          </bw-list-item>
          <bw-list-item title="Automations" description="Trigger webhooks on submit">
            <bw-icon bwListStart name="bolt" />
            <bw-switch bwListEnd [(checked)]="enabled" onText="On" offText="Off" />
          </bw-list-item>
          <bw-list-divider [inset]="true" />
          <bw-list-item title="Public access" [selected]="radio === 'a'" [clickable]="true" (itemClick)="radio = 'a'">
            <input bwListStart type="radio" name="list-radio" [checked]="radio === 'a'" (change)="radio = 'a'" aria-label="Option A" />
            <bw-icon bwListEnd name="eye" />
          </bw-list-item>
          <bw-list-item title="Private access" [selected]="radio === 'b'" [clickable]="true" (itemClick)="radio = 'b'">
            <input bwListStart type="radio" name="list-radio" [checked]="radio === 'b'" (change)="radio = 'b'" aria-label="Option B" />
            <bw-button bwListEnd size="sm" variant="danger-outline" [iconOnly]="true" ariaLabel="Delete">
              <bw-icon name="trash" />
            </bw-button>
          </bw-list-item>
        </bw-list>
      </div>
    `,
  }),
};

export const CollapsibleNestedList: Story = {
  render: () => ({
    props: { openConfig: true, openLinks: false, openLogic: false },
    template: `
      <div style="max-width: 440px;">
        <bw-list variant="bordered" [dividers]="true">
          <bw-list-item title="Form Configuration" description="General settings & permissions" [(expanded)]="openConfig">
            <bw-icon bwListStart name="settings" />
            <bw-list bwListNested variant="plain" [dividers]="true">
              <bw-list-item title="Preview Mode" [clickable]="true">
                <bw-icon bwListStart name="eye" />
                <bw-icon bwListEnd name="check" />
              </bw-list-item>
              <bw-list-item title="Shareable Links" [(expanded)]="openLinks">
                <bw-icon bwListStart name="link" />
                <bw-list bwListNested variant="plain">
                  <bw-list-item title="Public link" [clickable]="true">
                    <bw-icon bwListEnd name="copy" />
                  </bw-list-item>
                  <bw-list-item title="Internal link" [clickable]="true">
                    <bw-icon bwListEnd name="copy" />
                  </bw-list-item>
                </bw-list>
              </bw-list-item>
            </bw-list>
          </bw-list-item>

          <bw-list-item title="Conditional Logic" description="Rules for showing or hiding fields" [(expanded)]="openLogic">
            <bw-icon bwListStart name="bolt" />
            <bw-list bwListNested variant="plain" [dividers]="true">
              <bw-list-item title="When Single Response equals Yes" [clickable]="true" />
              <bw-list-item title="Show Text Block" [clickable]="true" />
            </bw-list>
          </bw-list-item>
        </bw-list>
      </div>
    `,
  }),
};

export const StickySections: Story = {
  render: () => ({
    props: {
      sections: [
        { title: 'General', items: ['Quiz Name', 'Description', 'Category', 'Language'] },
        { title: 'Permissions', items: ['Public View', 'Authenticated Only', 'Admin Edit', 'Export PDF'] },
        { title: 'Notifications', items: ['Email Digest', 'Slack Webhook', 'SMS Alerts', 'Daily Report'] },
        { title: 'Integrations', items: ['CRM Sync', 'Analytics', 'Zapier', 'Custom API'] },
      ],
    },
    template: `
      <div style="max-width: 400px;">
        <bw-list variant="bordered" [maxHeight]="260">
          @for (section of sections; track section.title) {
            <bw-list-sticky>
              {{ section.title }}
              <span bwListEnd style="font-size: 0.6875rem;">{{ section.items.length }}</span>
            </bw-list-sticky>
            @for (item of section.items; track item) {
              <bw-list-item [title]="item" [clickable]="true" [divider]="true" />
            }
          }
        </bw-list>
      </div>
    `,
  }),
};

export const VerticalDividers: Story = {
  render: () => ({
    props: { c1: true, c2: false, s1: true },
    template: `
      <div style="max-width: 460px; display: flex; flex-direction: column; gap: 1rem;">
        <bw-list variant="bordered" [dividers]="true" [verticalDividers]="true">
          <bw-list-item title="Eligibility Quiz" description="Updated 2 minutes ago">
            <bw-checkbox-field bwListStart [(checked)]="c1" />
            <bw-button bwListEnd size="sm" variant="ghost" [iconOnly]="true" ariaLabel="Copy">
              <bw-icon name="copy" />
            </bw-button>
          </bw-list-item>
          <bw-list-item title="College Intake Form" description="Draft · 6 fields">
            <bw-checkbox-field bwListStart [(checked)]="c2" />
            <bw-button bwListEnd size="sm" variant="ghost" [iconOnly]="true" ariaLabel="Settings">
              <bw-icon name="settings" />
            </bw-button>
          </bw-list-item>
          <bw-list-item title="External Webhook">
            <bw-icon bwListStart name="link" />
            <bw-switch bwListEnd size="sm" [(checked)]="s1" />
          </bw-list-item>
        </bw-list>

        <bw-list variant="bordered">
          <bw-list-item>
            <bw-icon bwListStart name="bolt" />
            Inline vertical dividers inside end slot
            <div bwListEnd style="display: inline-flex; align-items: center; gap: 0.5rem; height: 100%;">
              <bw-list-vertical-divider />
              <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">Ctrl+K</span>
              <bw-list-vertical-divider />
              <bw-icon name="settings" />
            </div>
          </bw-list-item>
        </bw-list>
      </div>
    `,
  }),
};

export const WithAvatars: Story = {
  render: () => ({
    props: { s1: true, c1: true },
    template: `
      <div style="max-width: 440px;">
        <bw-list variant="bordered" [dividers]="true">
          <bw-list-item title="Alice Johnson" description="Product Designer · Online" [clickable]="true">
            <bw-avatar bwListStart name="Alice Johnson" status="online" color="primary" />
            <bw-button bwListEnd size="sm" variant="ghost" [iconOnly]="true" ariaLabel="Settings">
              <bw-icon name="settings" />
            </bw-button>
          </bw-list-item>
          <bw-list-item title="Daniel Levi" description="Frontend Engineer · Away" [clickable]="true">
            <bw-avatar bwListStart name="Daniel Levi" status="away" color="success" />
            <bw-switch bwListEnd size="sm" [(checked)]="s1" />
          </bw-list-item>
          <bw-list-item title="Maria Kim" description="QA Lead · In a meeting" [clickable]="true">
            <bw-avatar bwListStart name="Maria Kim" status="busy" color="error" shape="rounded" />
            <bw-checkbox-field bwListEnd [(checked)]="c1" />
          </bw-list-item>
          <bw-list-item title="David Chen" description="Reviewer · Offline" [clickable]="true">
            <bw-avatar bwListStart name="David Chen" status="offline" color="neutral" />
            <bw-icon bwListEnd name="eye" />
          </bw-list-item>
        </bw-list>
      </div>
    `,
  }),
};
