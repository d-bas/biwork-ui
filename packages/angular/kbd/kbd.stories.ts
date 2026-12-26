import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwKbdComponent, BwKbdGroupComponent } from './kbd.component';

const meta: Meta<BwKbdComponent> = {
  title: 'Data Display/Kbd',
  component: BwKbdComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwKbdComponent, BwKbdGroupComponent],
    }),
  ],
  args: {
    size: 'sm',
    variant: 'default',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md'],
    },
    variant: {
      control: 'select',
      options: ['default', 'subtle', 'outline'],
    },
  },
};

export default meta;
type Story = StoryObj<BwKbdComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<bw-kbd [size]="size" [variant]="variant">K</bw-kbd>`,
  }),
};

export const CombinationsAndVariants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
          <bw-kbd-group shortcut="Ctrl+K" size="xs" />
          <bw-kbd-group shortcut="Ctrl+Shift+P" size="sm" />
          <bw-kbd-group shortcut="⌘+Enter" size="md" />
          <bw-kbd-group shortcut="Ctrl+D" separator="+" size="sm" />
        </div>

        <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <bw-kbd-group shortcut="Ctrl+C" variant="default" />
          <bw-kbd-group shortcut="Ctrl+V" variant="subtle" />
          <bw-kbd-group shortcut="Ctrl+X" variant="outline" />
          <bw-kbd-group [keys]="['G', 'D']" separator="then" variant="default" />
        </div>

        <div
          style="display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: var(--bw-color-foreground-secondary);"
        >
          <span>Press</span>
          <bw-kbd-group shortcut="Ctrl+/" size="xs" />
          <span>to open keyboard shortcuts, or</span>
          <bw-kbd size="xs">Esc</bw-kbd>
          <span>to close.</span>
        </div>
      </div>
    `,
  }),
};
