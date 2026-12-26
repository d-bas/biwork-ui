import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwDividerComponent } from './divider.component';

const meta: Meta<BwDividerComponent> = {
  title: 'Layout/Divider',
  component: BwDividerComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwDividerComponent, BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    orientation: 'horizontal',
    variant: 'solid',
    tone: 'default',
    spacing: 'md',
    align: 'center',
    inset: false,
  },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    variant: { control: 'select', options: ['solid', 'dashed', 'dotted'] },
    tone: { control: 'select', options: ['subtle', 'default', 'strong'] },
    spacing: { control: 'select', options: ['none', 'xs', 'sm', 'md', 'lg'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
};

export default meta;
type Story = StoryObj<BwDividerComponent>;

export const Default: Story = {};

export const VariantsAndLabels: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 34rem;">
        <bw-divider tone="subtle" />
        <bw-divider tone="default" variant="dashed" />
        <bw-divider tone="strong" variant="dotted" />

        <bw-divider tone="default" align="start" label="Conditional Logic" />
        <bw-divider tone="default" align="center" label="OR" />
        <bw-divider tone="default" align="end" label="End of section" />

        <bw-divider tone="default" [hasContent]="true">
          <bw-button size="sm" variant="secondary">
            <bw-icon bwStartIcon name="plus" />
            Add Single Response
          </bw-button>
          <span style="font-size: 0.6875rem; font-weight: 600;">OR</span>
          <bw-button size="sm" variant="secondary">
            <bw-icon bwStartIcon name="plus" />
            Add Text Block
          </bw-button>
        </bw-divider>
      </div>
    `,
  }),
};

export const Vertical: Story = {
  render: () => ({
    template: `
      <div style="display: inline-flex; align-items: center; gap: 0.75rem; height: 1.75rem;">
        <span style="font-size: 0.875rem;">Draft</span>
        <bw-divider orientation="vertical" tone="default" />
        <span style="font-size: 0.875rem;">Review</span>
        <bw-divider orientation="vertical" tone="default" variant="dashed" />
        <span style="font-size: 0.875rem;">Published</span>
      </div>
    `,
  }),
};
