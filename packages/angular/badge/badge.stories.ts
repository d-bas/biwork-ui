import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAvatarComponent } from '@biwork/angular/avatar';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwBadgeAnchorComponent, BwBadgeComponent } from './badge.component';

const meta: Meta<BwBadgeComponent> = {
  title: 'Data Display/Badge',
  component: BwBadgeComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwBadgeComponent, BwBadgeAnchorComponent, BwAvatarComponent, BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    variant: 'soft',
    color: 'primary',
    size: 'md',
    shape: 'rounded',
    dot: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['soft', 'solid', 'outline'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    shape: {
      control: 'radio',
      options: ['rounded', 'pill'],
    },
  },
};

export default meta;
type Story = StoryObj<BwBadgeComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-badge [variant]="variant" [color]="color" [size]="size" [shape]="shape" [dot]="dot">
        Custom field
      </bw-badge>
    `,
  }),
};

export const VariantsAndColors: Story = {
  render: () => ({
    props: {
      variants: ['soft', 'solid', 'outline'],
      colors: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.875rem;">
        @for (variant of variants; track variant) {
          <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
            @for (color of colors; track color) {
              <bw-badge [variant]="variant" [color]="color">{{ color }}</bw-badge>
            }
          </div>
        }
      </div>
    `,
  }),
};

export const IconsDotsAndRemovable: Story = {
  render: () => ({
    props: {
      tags: ['Custom field', 'Internal', 'Required'],
      removeTag(tag: string) {
        this['tags'] = this['tags'].filter((t: string) => t !== tag);
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
          <bw-badge color="success" shape="pill" [dot]="true">Online</bw-badge>
          <bw-badge color="warning" shape="pill" [dot]="true">Pending</bw-badge>
          <bw-badge color="error" shape="pill" [dot]="true">Blocked</bw-badge>
          <bw-badge color="primary">
            <bw-icon bwStartIcon name="bolt" />
            Automated
          </bw-badge>
          <bw-badge color="success" variant="outline">
            <bw-icon bwStartIcon name="check" />
            Verified
          </bw-badge>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
          @for (tag of tags; track tag) {
            <bw-badge color="primary" [removable]="true" (removed)="removeTag(tag)">
              {{ tag }}
            </bw-badge>
          }
        </div>
      </div>
    `,
  }),
};

export const CornerCounters: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 2rem; align-items: center; padding: 0.75rem;">
        <bw-badge-anchor [content]="4">
          <bw-button [iconOnly]="true" ariaLabel="Preview">
            <bw-icon name="eye" />
          </bw-button>
        </bw-badge-anchor>

        <bw-badge-anchor [content]="128" [max]="99" color="primary">
          <bw-button [iconOnly]="true" ariaLabel="Settings">
            <bw-icon name="settings" />
          </bw-button>
        </bw-badge-anchor>

        <bw-badge-anchor [dot]="true" color="success" position="bottom-right">
          <bw-avatar name="Alice Johnson" color="primary" />
        </bw-badge-anchor>

        <bw-badge-anchor content="NEW" color="warning" position="top-left">
          <bw-button variant="secondary">Updates</bw-button>
        </bw-badge-anchor>
      </div>
    `,
  }),
};
