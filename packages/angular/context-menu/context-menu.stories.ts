import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import {
  BwMenuDividerComponent,
  BwMenuItemComponent,
  BwMenuLabelComponent,
  BwMenuSubmenuComponent,
} from '@biwork/angular/menu';
import { BwContextMenuComponent } from './context-menu.component';

const meta: Meta<BwContextMenuComponent> = {
  title: 'Navigation/ContextMenu',
  component: BwContextMenuComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwContextMenuComponent,
        BwMenuItemComponent,
        BwMenuSubmenuComponent,
        BwMenuDividerComponent,
        BwMenuLabelComponent,
        BwIconComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<BwContextMenuComponent>;

export const Default: Story = {
  render: () => ({
    props: { lastAction: 'None' },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 30rem;">
        <bw-context-menu minWidth="13.5rem">
          <div
            bwContextMenuTrigger
            tabindex="0"
            style="padding: 2.5rem 1.5rem; border-radius: var(--bw-radius-lg); border: 1px dashed var(--bw-color-border); background-color: var(--bw-color-surface-subtle); text-align: center; font-size: 0.875rem; color: var(--bw-color-foreground-secondary); user-select: none;"
          >
            Right-click anywhere here (or focus and press <strong>Shift+F10</strong>)
          </div>

          <bw-menu-label>Field Actions</bw-menu-label>
          <bw-menu-item shortcut="Ctrl+P" (selected)="lastAction = 'Preview'">
            <bw-icon bwMenuIcon name="eye" />
            Preview
          </bw-menu-item>
          <bw-menu-item shortcut="Ctrl+D" (selected)="lastAction = 'Duplicate'">
            <bw-icon bwMenuIcon name="copy" />
            Duplicate
          </bw-menu-item>
          <bw-menu-item (selected)="lastAction = 'Copy Link'">
            <bw-icon bwMenuIcon name="link" />
            Copy Link
          </bw-menu-item>

          <bw-menu-submenu label="Insert below">
            <bw-icon bwMenuIcon name="plus" />
            <bw-menu-item (selected)="lastAction = 'Insert Text Block'">Text Block</bw-menu-item>
            <bw-menu-item (selected)="lastAction = 'Insert Single Response'">Single Response</bw-menu-item>
            <bw-menu-submenu label="Advanced">
              <bw-icon bwMenuIcon name="bolt" />
              <bw-menu-item (selected)="lastAction = 'Validation Rule'">
                <bw-icon bwMenuIcon name="check" />
                Validation Rule
              </bw-menu-item>
              <bw-menu-item (selected)="lastAction = 'Conditional Logic'">
                <bw-icon bwMenuIcon name="settings" />
                Conditional Logic
              </bw-menu-item>
            </bw-menu-submenu>
          </bw-menu-submenu>

          <bw-menu-divider />

          <bw-menu-item variant="danger" shortcut="Del" (selected)="lastAction = 'Delete'">
            <bw-icon bwMenuIcon name="trash" />
            Delete
          </bw-menu-item>
        </bw-context-menu>

        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Last action: <strong>{{ lastAction }}</strong>
        </span>
      </div>
    `,
  }),
};
