import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwCardBodyComponent, BwCardComponent, BwCardHeaderComponent } from '@biwork/angular/card';
import { BwSkeletonComponent } from './skeleton.component';

const meta: Meta<BwSkeletonComponent> = {
  title: 'Feedback/Skeleton',
  component: BwSkeletonComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwSkeletonComponent, BwCardComponent, BwCardHeaderComponent, BwCardBodyComponent],
    }),
  ],
  args: {
    variant: 'text',
    animated: true,
    lines: 1,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'rect', 'circle', 'button'],
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px;">
        <bw-skeleton [variant]="variant" [animated]="animated" [lines]="lines" />
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<BwSkeletonComponent>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
        <bw-skeleton variant="text" [lines]="3" />
        <bw-skeleton variant="rect" [height]="88" />
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <bw-skeleton variant="circle" />
          <bw-skeleton variant="button" />
        </div>
      </div>
    `,
  }),
};

export const CardPlaceholder: Story = {
  render: () => ({
    template: `
      <div style="max-width: 460px;">
        <bw-card>
          <bw-card-header>
            <bw-skeleton bwCardHeaderStart variant="circle" [width]="36" [height]="36" />
            <bw-skeleton variant="text" [width]="180" [height]="16" />
            <bw-skeleton bwCardHeaderEnd variant="button" [width]="72" [height]="30" />
          </bw-card-header>
          <bw-card-body>
            <div style="display: flex; flex-direction: column; gap: 0.875rem;">
              <bw-skeleton variant="text" [lines]="3" />
              <bw-skeleton variant="rect" [height]="36" />
            </div>
          </bw-card-body>
        </bw-card>
      </div>
    `,
  }),
};
