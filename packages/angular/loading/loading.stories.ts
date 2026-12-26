import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwCardBodyComponent, BwCardComponent, BwCardHeaderComponent } from '@biwork/angular/card';
import { BwLoadingComponent } from './loading.component';

const meta: Meta<BwLoadingComponent> = {
  title: 'Feedback/Loading',
  component: BwLoadingComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwLoadingComponent, BwCardComponent, BwCardHeaderComponent, BwCardBodyComponent],
    }),
  ],
  args: {
    variant: 'banter',
    size: 'md',
    inline: false,
    overlay: false,
  },
  argTypes: {
    variant: {
      control: 'radio',
      options: ['banter', 'spinner'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 48, 64],
    },
    color: {
      control: 'color',
    },
  },
};

export default meta;
type Story = StoryObj<BwLoadingComponent>;

export const Default: Story = {
  args: {
    label: 'Loading workspace...',
  },
};

export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 2rem;">
        <bw-loading size="sm" label="sm" />
        <bw-loading size="md" label="md" />
        <bw-loading size="lg" label="lg" />
        <bw-loading size="xl" label="xl" />
      </div>
    `,
  }),
};

export const SpinnerVariant: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 2rem;">
        <bw-loading variant="spinner" size="sm" [inline]="true" label="Syncing..." />
        <bw-loading variant="spinner" size="md" label="Processing" />
      </div>
    `,
  }),
};

export const OverlayOnCard: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px;">
        <bw-card style="position: relative; display: block;">
          <bw-card-header subtitle="Eligibility configuration">Questions</bw-card-header>
          <bw-card-body>
            <p style="margin: 0;">
              Content behind the loader stays visible underneath the soft translucent veil.
            </p>
            <p style="margin: 0.5rem 0 0;">
              Useful for tables, cards, and form sections during async fetches.
            </p>
          </bw-card-body>
          <bw-loading [overlay]="true" size="md" label="Updating..." />
        </bw-card>
      </div>
    `,
  }),
};
