import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwElementsGroupComponent } from '@biwork/angular/elements-group';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwIconComponent } from './icon.component';

const GALLERY = [
  'eye',
  'plus',
  'trash',
  'settings',
  'search',
  'arrow-right',
  'chevron-down',
  'check',
  'x',
  'alert-circle',
  'info-circle',
  'copy',
  'link',
  'bolt',
  'loader-2',
];

const meta: Meta<BwIconComponent> = {
  title: 'Data Display/Icon',
  component: BwIconComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwIconComponent, BwButtonComponent, BwInputFieldComponent, BwElementsGroupComponent],
    }),
  ],
  args: {
    name: 'settings',
    size: 'lg',
    strokeWidth: 1.75,
    inline: false,
    spin: false,
  },
  argTypes: {
    name: {
      control: 'select',
      options: GALLERY,
    },
    size: {
      control: 'select',
      options: ['auto', 'xs', 'sm', 'md', 'lg', 'xl', 28, 36],
    },
    strokeWidth: {
      control: { type: 'range', min: 1, max: 2.5, step: 0.25 },
    },
    color: {
      control: 'color',
    },
  },
};

export default meta;
type Story = StoryObj<BwIconComponent>;

export const Default: Story = {};

export const InButtons: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
        <bw-button variant="secondary">
          <bw-icon bwStartIcon name="eye" />
          Preview Form
        </bw-button>
        <bw-button variant="primary">
          Continue
          <bw-icon bwEndIcon name="arrow-right" />
        </bw-button>
        <bw-button variant="secondary">
          <bw-icon bwStartIcon name="link" />
          Connect
          <bw-icon bwEndIcon name="chevron-down" />
        </bw-button>
        <bw-button variant="link">
          <bw-icon bwStartIcon name="plus" />
          Add condition
        </bw-button>
        <bw-button variant="danger-outline" [iconOnly]="true" ariaLabel="Delete">
          <bw-icon name="trash" />
        </bw-button>
        <bw-button variant="secondary" size="sm" [iconOnly]="true" ariaLabel="Settings">
          <bw-icon name="settings" />
        </bw-button>
      </div>
    `,
  }),
};

export const InInputFields: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 420px;">
        <bw-input-field label="Left icon (prefix)" placeholder="Search questions...">
          <bw-icon bwPrefix name="search" />
        </bw-input-field>
        <bw-input-field label="Right icon (suffix)" placeholder="Select option...">
          <bw-icon bwSuffix name="chevron-down" />
        </bw-input-field>
        <bw-input-field label="Both sides" value="https://biwork.dev/forms/quiz">
          <bw-icon bwPrefix name="link" />
          <bw-icon bwSuffix name="x" />
        </bw-input-field>
        <bw-elements-group [fullWidth]="true">
          <bw-input-field placeholder="Filter...">
            <bw-icon bwPrefix name="search" />
          </bw-input-field>
          <bw-button variant="primary">
            Go
            <bw-icon bwEndIcon name="arrow-right" />
          </bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};

export const InlineInText: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; font-size: 14px;">
        <p style="margin: 0;">
          <bw-icon name="info-circle" [inline]="true" color="var(--bw-color-primary)" />
          The following field depends on <strong style="font-weight: 500;">Text Block</strong>.
        </p>
        <p style="margin: 0;">
          Press <bw-icon name="settings" [inline]="true" /> to open settings or
          <bw-icon name="trash" [inline]="true" color="var(--bw-color-danger)" /> to delete this item.
        </p>
        <h3 style="margin: 0; font-size: 20px; font-weight: 600;">
          <bw-icon name="bolt" [inline]="true" color="var(--bw-color-accent)" />
          Conditional Logic
        </h3>
        <p style="margin: 0; font-size: 12px; color: var(--bw-color-foreground-muted);">
          <bw-icon name="check" [inline]="true" color="var(--bw-color-primary)" />
          Saved automatically
        </p>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    props: {
      sizes: [
        { label: 'xs', value: 'xs' },
        { label: 'sm', value: 'sm' },
        { label: 'md', value: 'md' },
        { label: 'lg', value: 'lg' },
        { label: 'xl', value: 'xl' },
        { label: '32px', value: 32 },
      ],
    },
    template: `
      <div style="display: flex; align-items: center; gap: 1rem;">
        @for (sz of sizes; track sz.label) {
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.375rem;">
            <bw-icon name="eye" [size]="$any(sz.value)" />
            <span style="font-size: 11px; color: var(--bw-color-foreground-muted);">
              {{ sz.label }}
            </span>
          </div>
        }
      </div>
    `,
  }),
};

export const SpinAndStroke: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 1.25rem;">
        <bw-icon name="loader-2" size="lg" [spin]="true" color="var(--bw-color-primary)" label="Loading" />
        <bw-icon name="settings" size="lg" [strokeWidth]="1.25" />
        <bw-icon name="settings" size="lg" [strokeWidth]="1.75" />
        <bw-icon name="settings" size="lg" [strokeWidth]="2.25" />
      </div>
    `,
  }),
};

export const Gallery: Story = {
  render: () => ({
    props: { icons: GALLERY },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 0.75rem;">
        @for (name of icons; track name) {
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 0.875rem 0.5rem; border: 1px solid var(--bw-color-border); border-radius: var(--bw-radius-md); background-color: var(--bw-color-surface);">
            <bw-icon [name]="name" size="lg" />
            <span style="font-size: 11px; color: var(--bw-color-foreground-secondary);">{{ name }}</span>
          </div>
        }
      </div>
    `,
  }),
};
