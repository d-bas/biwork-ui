import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwButtonComponent } from './button.component';

const meta: Meta<BwButtonComponent> = {
  title: 'Actions/Button',
  component: BwButtonComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    variant: 'secondary',
    size: 'md',
    disabled: false,
    loading: false,
    iconOnly: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['secondary', 'primary', 'ghost', 'link', 'danger', 'danger-outline'],
    },
    color: {
      control: 'select',
      options: [undefined, 'primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <bw-button
        [variant]="variant"
        [color]="color"
        [size]="size"
        [disabled]="disabled"
        [loading]="loading"
        [iconOnly]="iconOnly"
      >
        <bw-icon bwStartIcon name="eye" />
        Preview Form
      </bw-button>
    `,
  }),
};

export default meta;
type Story = StoryObj<BwButtonComponent>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem;">
        <bw-button variant="secondary">
          <bw-icon bwStartIcon name="eye" />
          Preview Form
        </bw-button>
        <bw-button variant="primary">
          Save changes
          <bw-icon bwEndIcon name="arrow-right" />
        </bw-button>
        <bw-button variant="ghost">Cancel</bw-button>
        <bw-button variant="link">
          <bw-icon bwStartIcon name="plus" />
          Add condition
        </bw-button>
        <bw-button variant="danger">Delete</bw-button>
        <bw-button variant="danger-outline" [iconOnly]="true" ariaLabel="Delete field">
          <bw-icon name="trash" />
        </bw-button>
        <bw-button variant="secondary" [iconOnly]="true" ariaLabel="Field settings">
          <bw-icon name="settings" />
        </bw-button>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <bw-button size="sm"><bw-icon bwStartIcon name="eye" />Small</bw-button>
        <bw-button size="md"><bw-icon bwStartIcon name="eye" />Medium</bw-button>
        <bw-button size="lg"><bw-icon bwStartIcon name="eye" />Large</bw-button>
      </div>
    `,
  }),
};

export const Colors: Story = {
  render: () => ({
    props: {
      colors: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem;">
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          @for (c of colors; track c) {
            <bw-button variant="primary" [color]="c">{{ c }}</bw-button>
          }
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          @for (c of colors; track c) {
            <bw-button variant="secondary" [color]="c">{{ c }}</bw-button>
          }
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          @for (c of colors; track c) {
            <bw-button variant="ghost" [color]="c">{{ c }}</bw-button>
          }
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          @for (c of colors; track c) {
            <bw-button variant="link" [color]="c">{{ c }}</bw-button>
          }
        </div>
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <bw-button [loading]="true">Saving...</bw-button>
        <bw-button variant="primary" [loading]="true">Publishing...</bw-button>
        <bw-button [disabled]="true">Disabled</bw-button>
      </div>
    `,
  }),
};
