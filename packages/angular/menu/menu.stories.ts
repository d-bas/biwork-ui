import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import {
  BwMenuComponent,
  BwMenuDividerComponent,
  BwMenuItemComponent,
  BwMenuLabelComponent,
  BwMenuSubmenuComponent,
} from './menu.component';

const meta: Meta<BwMenuComponent> = {
  title: 'Navigation/Menu',
  component: BwMenuComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwMenuComponent,
        BwMenuItemComponent,
        BwMenuSubmenuComponent,
        BwMenuDividerComponent,
        BwMenuLabelComponent,
        BwButtonComponent,
        BwIconComponent,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<BwMenuComponent>;

export const WithSubmenus: Story = {
  render: () => ({
    props: { lastAction: 'None' },
    template: `
      <div style="display: flex; align-items: center; gap: 1rem;">
        <bw-menu>
          <bw-button bwMenuTrigger variant="secondary">
            <bw-icon bwStartIcon name="settings" />
            Field Actions
          </bw-button>

          <bw-menu-label>Actions</bw-menu-label>
          <bw-menu-item (selected)="lastAction = 'Preview'">
            <bw-icon bwMenuIcon name="eye" />
            Preview
          </bw-menu-item>
          <bw-menu-item shortcut="Ctrl+D" (selected)="lastAction = 'Duplicate'">
            <bw-icon bwMenuIcon name="copy" />
            Duplicate
          </bw-menu-item>

          <bw-menu-submenu label="Insert field">
            <bw-icon bwMenuIcon name="plus" />
            <bw-menu-item (selected)="lastAction = 'Insert Text Block'">Text Block</bw-menu-item>
            <bw-menu-item (selected)="lastAction = 'Insert Single Response'">Single Response</bw-menu-item>
            <bw-menu-submenu label="Advanced">
              <bw-icon bwMenuIcon name="bolt" />
              <bw-menu-item (selected)="lastAction = 'Linked Field'">
                <bw-icon bwMenuIcon name="link" />
                Linked Field
              </bw-menu-item>
              <bw-menu-item (selected)="lastAction = 'Validation Rule'">
                <bw-icon bwMenuIcon name="check" />
                Validation Rule
              </bw-menu-item>
            </bw-menu-submenu>
          </bw-menu-submenu>

          <bw-menu-submenu label="Export as">
            <bw-icon bwMenuIcon name="link" />
            <bw-menu-item (selected)="lastAction = 'Export JSON'">JSON</bw-menu-item>
            <bw-menu-item (selected)="lastAction = 'Export CSV'">CSV</bw-menu-item>
            <bw-menu-item [disabled]="true">PDF (soon)</bw-menu-item>
          </bw-menu-submenu>

          <bw-menu-divider />
          <bw-menu-item variant="danger" shortcut="Del" (selected)="lastAction = 'Delete'">
            <bw-icon bwMenuIcon name="trash" />
            Delete field
          </bw-menu-item>
        </bw-menu>

        <span style="font-size: 0.8125rem; color: var(--bw-color-foreground-muted);">
          Last action: <strong>{{ lastAction }}</strong>
        </span>
      </div>
    `,
  }),
};

export const ContextMenu: Story = {
  render: () => ({
    props: {
      open: false,
      point: null as { x: number; y: number } | null,
      openAt(e: MouseEvent) {
        e.preventDefault();
        this['point'] = { x: e.clientX, y: e.clientY };
        this['open'] = true;
      },
    },
    template: `
      <div
        (contextmenu)="openAt($event)"
        style="padding: 2.5rem; border-radius: var(--bw-radius-lg); border: 1px dashed var(--bw-color-border); background-color: var(--bw-color-surface-subtle); text-align: center; font-size: 0.875rem; color: var(--bw-color-foreground-secondary); user-select: none;"
      >
        Right-click anywhere in this area to open the context menu.
      </div>

      <bw-menu [(open)]="open" [anchor]="point">
        <bw-menu-item shortcut="Ctrl+C">
          <bw-icon bwMenuIcon name="copy" />
          Copy
        </bw-menu-item>
        <bw-menu-submenu label="Move to">
          <bw-icon bwMenuIcon name="link" />
          <bw-menu-item>Questions</bw-menu-item>
          <bw-menu-item>Configuration</bw-menu-item>
        </bw-menu-submenu>
        <bw-menu-divider />
        <bw-menu-item variant="danger">
          <bw-icon bwMenuIcon name="trash" />
          Remove
        </bw-menu-item>
      </bw-menu>
    `,
  }),
};
