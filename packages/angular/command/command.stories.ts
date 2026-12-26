import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwKbdGroupComponent } from '@biwork/angular/kbd';
import { BwPopoverComponent } from '@biwork/angular/popover';
import {
  BwCommandComponent,
  BwCommandDialogComponent,
  BwCommandEmptyComponent,
  BwCommandFooterComponent,
  BwCommandGroupComponent,
  BwCommandInputComponent,
  BwCommandItemComponent,
  BwCommandListComponent,
  BwCommandSeparatorComponent,
} from './command.component';

const COMMAND_IMPORTS = [
  BwCommandComponent,
  BwCommandDialogComponent,
  BwCommandInputComponent,
  BwCommandListComponent,
  BwCommandGroupComponent,
  BwCommandItemComponent,
  BwCommandSeparatorComponent,
  BwCommandEmptyComponent,
  BwCommandFooterComponent,
  BwButtonComponent,
  BwIconComponent,
  BwKbdGroupComponent,
  BwPopoverComponent,
];

const SAMPLE_ITEMS = `
  <bw-command-input placeholder="Search commands or fields..." />
  <bw-command-list>
    <bw-command-empty>No matching commands found.</bw-command-empty>
    <bw-command-group heading="Actions">
      <bw-command-item
        description="Open interactive form preview"
        shortcut="Ctrl+P"
        [keywords]="['open', 'view']"
        (selected)="last = 'Preview Form'"
      >
        <bw-icon bwCommandIcon name="eye" />
        Preview Form
      </bw-command-item>
      <bw-command-item
        shortcut="Ctrl+N"
        [keywords]="['create', 'new', 'text']"
        (selected)="last = 'Add Text Block'"
      >
        <bw-icon bwCommandIcon name="plus" />
        Add Text Block
      </bw-command-item>
      <bw-command-item
        shortcut="Ctrl+D"
        [keywords]="['clone']"
        (selected)="last = 'Duplicate Field'"
      >
        <bw-icon bwCommandIcon name="copy" />
        Duplicate Field
      </bw-command-item>
    </bw-command-group>

    <bw-command-separator />

    <bw-command-group heading="Navigation">
      <bw-command-item shortcut="G+S" (selected)="last = 'Settings'">
        <bw-icon bwCommandIcon name="settings" />
        Settings
      </bw-command-item>
      <bw-command-item (selected)="last = 'Copy Share Link'">
        <bw-icon bwCommandIcon name="link" />
        Copy Share Link
      </bw-command-item>
      <bw-command-item [disabled]="true">
        <bw-icon bwCommandIcon name="bolt" />
        Run Automation (Pro)
      </bw-command-item>
    </bw-command-group>

    <bw-command-separator />

    <bw-command-group heading="Danger Zone">
      <bw-command-item variant="danger" shortcut="Del" (selected)="last = 'Delete Form'">
        <bw-icon bwCommandIcon name="trash" />
        Delete Form
      </bw-command-item>
    </bw-command-group>
  </bw-command-list>
  <bw-command-footer />
`;

const meta: Meta<BwCommandComponent> = {
  title: 'Navigation/Command',
  component: BwCommandComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: COMMAND_IMPORTS,
    }),
  ],
};

export default meta;
type Story = StoryObj<BwCommandComponent>;

export const Inline: Story = {
  render: () => ({
    props: { last: 'None' },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 30rem;">
        <div
          style="border: 1px solid var(--bw-color-border); border-radius: var(--bw-radius-lg); box-shadow: var(--bw-shadow-popover); overflow: hidden;"
        >
          <bw-command>
            ${SAMPLE_ITEMS}
          </bw-command>
        </div>
        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Last executed: <strong>{{ last }}</strong>
        </span>
      </div>
    `,
  }),
};

export const DialogPalette: Story = {
  render: () => ({
    props: { open: false, last: 'None' },
    template: `
      <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
        <bw-button variant="secondary" (click)="open = true">
          Open Command Palette
          <bw-kbd-group bwEndIcon shortcut="Ctrl+K" size="xs" variant="subtle" />
        </bw-button>

        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Last executed: <strong>{{ last }}</strong>
        </span>

        <bw-command-dialog [(open)]="open" [bindGlobalShortcut]="true">
          ${SAMPLE_ITEMS}
        </bw-command-dialog>
      </div>
    `,
  }),
};

export const InPopover: Story = {
  render: () => ({
    props: { open: false, last: 'None' },
    template: `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <bw-popover [(open)]="open" placement="bottom-start" padding="none" width="22rem">
          <bw-button bwPopoverTrigger variant="secondary">
            <bw-icon bwStartIcon name="bolt" />
            Quick Command
          </bw-button>
          <bw-command (executed)="open = false">
            ${SAMPLE_ITEMS}
          </bw-command>
        </bw-popover>

        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Last executed: <strong>{{ last }}</strong>
        </span>
      </div>
    `,
  }),
};
