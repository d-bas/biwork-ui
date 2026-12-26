import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwAvatarComponent, BwAvatarGroupComponent } from './avatar.component';

const DEMO_PHOTO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%235561ff'/><stop offset='1' stop-color='%234caf50'/></linearGradient></defs><rect width='128' height='128' fill='url(%23g)'/><circle cx='64' cy='48' r='22' fill='%23fff' fill-opacity='.9'/><path d='M26 114a38 38 0 0 1 76 0' fill='%23fff' fill-opacity='.9'/></svg>";

const meta: Meta<BwAvatarComponent> = {
  title: 'Data Display/Avatar',
  component: BwAvatarComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwAvatarComponent, BwAvatarGroupComponent, BwIconComponent],
    }),
  ],
  args: {
    name: 'Alice Johnson',
    size: 'md',
    shape: 'circle',
    color: 'primary',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    shape: {
      control: 'radio',
      options: ['circle', 'rounded', 'square'],
    },
    color: {
      control: 'select',
      options: ['primary', 'neutral', 'success', 'warning', 'error'],
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'away', 'busy', 'offline'],
    },
  },
};

export default meta;
type Story = StoryObj<BwAvatarComponent>;

export const Default: Story = {
  args: {
    status: 'online',
  },
};

export const SizesShapesAndFallbacks: Story = {
  render: () => ({
    props: { photo: DEMO_PHOTO },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <bw-avatar size="xs" name="Alice Johnson" />
          <bw-avatar size="sm" name="Alice Johnson" />
          <bw-avatar size="md" [src]="photo" alt="Profile photo" status="online" />
          <bw-avatar size="lg" name="Daniel Levi" color="success" status="away" />
          <bw-avatar size="xl" name="Maria Kim" color="error" status="busy" />
        </div>

        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <bw-avatar shape="circle" name="Circle" color="primary" />
          <bw-avatar shape="rounded" name="Rounded" color="warning" status="online" />
          <bw-avatar shape="square" name="Square" color="neutral" />
          <bw-avatar color="neutral" />
          <bw-avatar color="primary">
            <bw-icon name="bolt" />
          </bw-avatar>
          <bw-avatar src="https://invalid.example.test/broken.png" name="Broken Image" color="error" />
        </div>
      </div>
    `,
  }),
};

export const Group: Story = {
  render: () => ({
    props: { photo: DEMO_PHOTO },
    template: `
      <bw-avatar-group [overflowCount]="2">
        <bw-avatar [src]="photo" alt="Anna" />
        <bw-avatar name="Boris Smirnov" color="success" />
        <bw-avatar name="Clara Lee" color="warning" />
        <bw-avatar name="David Chen" color="error" />
      </bw-avatar-group>
    `,
  }),
};
