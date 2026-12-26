import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwToggleButtonComponent, BwToggleButtonGroupComponent } from './toggle-button.component';

const meta: Meta<BwToggleButtonComponent> = {
  title: 'Actions/ToggleButton',
  component: BwToggleButtonComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwToggleButtonComponent, BwToggleButtonGroupComponent, BwIconComponent],
    }),
  ],
  args: {
    orientation: 'horizontal',
    variant: 'default',
    color: 'primary',
    size: 'md',
    disabled: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
    variant: {
      control: 'select',
      options: ['default', 'solid', 'ghost'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwToggleButtonComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, pressed: true },
    template: `
      <bw-toggle-button
        [(pressed)]="pressed"
        [orientation]="orientation"
        [variant]="variant"
        [color]="color"
        [size]="size"
        [disabled]="disabled"
      >
        <bw-icon bwStartIcon name="eye" />
        Preview
      </bw-toggle-button>
    `,
  }),
};

export const HorizontalAndVerticalGroups: Story = {
  render: () => ({
    props: { hValue: 'preview', vValue: 'settings' },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 2rem; align-items: flex-start;">
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">Horizontal group</span>
          <bw-toggle-button-group [(value)]="hValue" ariaLabel="View mode">
            <bw-toggle-button value="preview">
              <bw-icon bwStartIcon name="eye" />
              Preview
            </bw-toggle-button>
            <bw-toggle-button value="actions">
              <bw-icon bwStartIcon name="bolt" />
              Actions
            </bw-toggle-button>
            <bw-toggle-button value="settings">
              <bw-icon bwStartIcon name="settings" />
              Settings
            </bw-toggle-button>
          </bw-toggle-button-group>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">Vertical group</span>
          <bw-toggle-button-group orientation="vertical" [(value)]="vValue" ariaLabel="Sidebar mode">
            <bw-toggle-button value="preview">
              <bw-icon bwStartIcon name="eye" />
              Preview
            </bw-toggle-button>
            <bw-toggle-button value="actions">
              <bw-icon bwStartIcon name="bolt" />
              Actions
            </bw-toggle-button>
            <bw-toggle-button value="settings">
              <bw-icon bwStartIcon name="settings" />
              Settings
            </bw-toggle-button>
          </bw-toggle-button-group>
        </div>
      </div>
    `,
  }),
};

export const VerticalIconAboveText: Story = {
  render: () => ({
    props: { value: 'preview' },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 2rem; align-items: flex-start;">
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">Horizontal group with vertical items</span>
          <bw-toggle-button-group orientation="horizontal" itemOrientation="vertical" [(value)]="value" ariaLabel="Block tools">
            <bw-toggle-button value="preview">
              <bw-icon bwStartIcon name="eye" />
              Preview
            </bw-toggle-button>
            <bw-toggle-button value="actions">
              <bw-icon bwStartIcon name="bolt" />
              Actions
            </bw-toggle-button>
            <bw-toggle-button value="settings">
              <bw-icon bwStartIcon name="settings" />
              Settings
            </bw-toggle-button>
          </bw-toggle-button-group>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">Vertical group with vertical items</span>
          <bw-toggle-button-group orientation="vertical" itemOrientation="vertical" [(value)]="value" ariaLabel="Vertical rail">
            <bw-toggle-button value="preview">
              <bw-icon bwStartIcon name="eye" />
              Preview
            </bw-toggle-button>
            <bw-toggle-button value="actions">
              <bw-icon bwStartIcon name="bolt" />
              Actions
            </bw-toggle-button>
            <bw-toggle-button value="settings">
              <bw-icon bwStartIcon name="settings" />
              Settings
            </bw-toggle-button>
          </bw-toggle-button-group>
        </div>
      </div>
    `,
  }),
};

export const IconsOnlyAndMultiple: Story = {
  render: () => ({
    props: { selected: ['copy', 'link'] },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; align-items: flex-start;">
        <bw-toggle-button-group [multiple]="true" [(value)]="selected" ariaLabel="Toolbar actions">
          <bw-toggle-button value="copy" [iconOnly]="true" ariaLabel="Copy">
            <bw-icon name="copy" />
          </bw-toggle-button>
          <bw-toggle-button value="link" [iconOnly]="true" ariaLabel="Link">
            <bw-icon name="link" />
          </bw-toggle-button>
          <bw-toggle-button value="search" [iconOnly]="true" ariaLabel="Search">
            <bw-icon name="search" />
          </bw-toggle-button>
          <bw-toggle-button value="add" [iconOnly]="true" ariaLabel="Add">
            <bw-icon name="plus" />
          </bw-toggle-button>
        </bw-toggle-button-group>

        <bw-toggle-button-group [multiple]="true" [attached]="false" variant="solid" [(value)]="selected" ariaLabel="Detached solid pills">
          <bw-toggle-button value="copy">
            <bw-icon bwStartIcon name="copy" />
            Copy
          </bw-toggle-button>
          <bw-toggle-button value="link">
            <bw-icon bwStartIcon name="link" />
            Link
          </bw-toggle-button>
          <bw-toggle-button value="search">
            <bw-icon bwStartIcon name="search" />
            Search
          </bw-toggle-button>
        </bw-toggle-button-group>
      </div>
    `,
  }),
};

export const TextOnlyVariantsAndColors: Story = {
  render: () => ({
    props: { period: 'week', tab: 'b', p: true, s: true, w: true, e: true, n: true },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem; align-items: flex-start;">
        <bw-toggle-button-group size="sm" [(value)]="period" ariaLabel="Period small">
          <bw-toggle-button value="day">Day</bw-toggle-button>
          <bw-toggle-button value="week">Week</bw-toggle-button>
          <bw-toggle-button value="month">Month</bw-toggle-button>
        </bw-toggle-button-group>

        <bw-toggle-button-group variant="ghost" [(value)]="tab" ariaLabel="Ghost tabs">
          <bw-toggle-button value="a">Overview</bw-toggle-button>
          <bw-toggle-button value="b">Logic</bw-toggle-button>
          <bw-toggle-button value="c">Linking</bw-toggle-button>
        </bw-toggle-button-group>

        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          <bw-toggle-button color="primary" [(pressed)]="p">
            <bw-icon bwStartIcon name="check" />
            Primary
          </bw-toggle-button>
          <bw-toggle-button color="success" [(pressed)]="s">
            <bw-icon bwStartIcon name="check" />
            Success
          </bw-toggle-button>
          <bw-toggle-button color="warning" [(pressed)]="w">Warning</bw-toggle-button>
          <bw-toggle-button color="error" [(pressed)]="e">Error</bw-toggle-button>
          <bw-toggle-button color="neutral" [(pressed)]="n">Neutral</bw-toggle-button>
          <bw-toggle-button [disabled]="true">Disabled</bw-toggle-button>
        </div>
      </div>
    `,
  }),
};
