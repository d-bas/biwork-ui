import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwCloseButtonComponent } from './close-button.component';

const meta: Meta<BwCloseButtonComponent> = {
  title: 'Actions/CloseButton',
  component: BwCloseButtonComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwCloseButtonComponent],
    }),
  ],
  args: {
    size: 'md',
    variant: 'ghost',
    shape: 'rounded',
    tone: 'neutral',
    disabled: false,
    label: 'Close',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg'],
    },
    variant: {
      control: 'select',
      options: ['ghost', 'subtle', 'outline'],
    },
    shape: {
      control: 'select',
      options: ['rounded', 'circle'],
    },
    tone: {
      control: 'select',
      options: ['neutral', 'inherit'],
    },
  },
};

export default meta;
type Story = StoryObj<BwCloseButtonComponent>;

export const Default: Story = {};

export const SizesAndVariants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <bw-close-button size="xs" label="Close xs" />
          <bw-close-button size="sm" label="Close sm" />
          <bw-close-button size="md" label="Close md" />
          <bw-close-button size="lg" label="Close lg" />
        </div>

        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <bw-close-button variant="ghost" />
          <bw-close-button variant="subtle" />
          <bw-close-button variant="outline" />
          <bw-close-button variant="subtle" shape="circle" />
          <bw-close-button variant="outline" shape="circle" />
          <bw-close-button variant="subtle" [disabled]="true" />
        </div>

        <div
          style="display: inline-flex; align-items: center; gap: 0.75rem; padding: 0.5rem 0.875rem; border-radius: 0.5rem; background-color: var(--bw-color-primary); color: #ffffff; width: fit-content;"
        >
          <span style="font-size: 0.875rem;">Inherit tone on solid surface</span>
          <bw-close-button tone="inherit" size="sm" shape="circle" variant="ghost" />
          <bw-close-button tone="inherit" size="sm" shape="circle" variant="subtle" />
          <bw-close-button tone="inherit" size="sm" shape="circle" variant="outline" />
        </div>
      </div>
    `,
  }),
};

export const CountdownTimer: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap;">
        <bw-close-button size="sm" [progress]="75" label="75% remaining" />
        <bw-close-button size="md" [progress]="40" label="40% remaining" />
        <bw-close-button size="lg" [duration]="5000" label="Auto-close in 5s" />
        <bw-close-button size="md" [duration]="5000" [paused]="true" label="Paused timer" />
        <div
          style="display: inline-flex; align-items: center; gap: 0.75rem; padding: 0.5rem 0.75rem; border-radius: 0.5rem; background-color: var(--bw-color-primary); color: #ffffff;"
        >
          <span style="font-size: 0.8125rem;">Solid surface</span>
          <bw-close-button size="md" tone="inherit" [duration]="5000" label="Auto-close in 5s" />
        </div>
      </div>
    `,
  }),
};
