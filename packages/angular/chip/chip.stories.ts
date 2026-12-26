import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAvatarComponent } from '@biwork/angular/avatar';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwChipComponent } from './chip.component';

const meta: Meta<BwChipComponent> = {
  title: 'Data Display/Chip',
  component: BwChipComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwChipComponent, BwAvatarComponent, BwIconComponent],
    }),
  ],
  args: {
    variant: 'soft',
    color: 'primary',
    size: 'md',
    shape: 'pill',
    selected: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['soft', 'outline', 'solid'],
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
      options: ['pill', 'rounded'],
    },
  },
};

export default meta;
type Story = StoryObj<BwChipComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-chip [variant]="variant" [color]="color" [size]="size" [shape]="shape" [selected]="selected" [disabled]="disabled">
        Filter chip
      </bw-chip>
    `,
  }),
};

export const SelectableFilters: Story = {
  render: () => ({
    props: {
      items: ['All', 'Active', 'Draft', 'Archived'],
      active: 'Active',
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        @for (item of items; track item) {
          <bw-chip
            variant="outline"
            color="primary"
            [clickable]="true"
            [selected]="active === item"
            (chipClick)="active = item"
          >
            @if (active === item) {
              <bw-icon bwStart name="check" [strokeWidth]="2.4" />
            }
            {{ item }}
          </bw-chip>
        }
      </div>
    `,
  }),
};

export const RemovableAndWithAvatar: Story = {
  render: () => ({
    props: {
      people: ['Alice Johnson', 'Daniel Levi', 'Maria Kim'],
      removePerson(name: string) {
        this['people'] = this['people'].filter((p: string) => p !== name);
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
          @for (name of people; track name) {
            <bw-chip variant="soft" color="primary" [removable]="true" (removed)="removePerson(name)">
              <bw-avatar bwStart [name]="name" size="xs" color="primary" />
              {{ name }}
            </bw-chip>
          }
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
          <bw-chip size="sm" color="success">
            <bw-icon bwStart name="bolt" />
            Small
          </bw-chip>
          <bw-chip size="md" color="warning" shape="rounded" variant="outline">Rounded</bw-chip>
          <bw-chip size="lg" color="error" variant="solid" [removable]="true">Solid Large</bw-chip>
          <bw-chip [disabled]="true" [removable]="true">Disabled</bw-chip>
        </div>
      </div>
    `,
  }),
};
