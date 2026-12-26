import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwEmptyStateComponent } from './empty-state.component';

const meta: Meta<BwEmptyStateComponent> = {
  title: 'Data Display/EmptyState',
  component: BwEmptyStateComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwEmptyStateComponent, BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    title: 'No records found',
    description: 'Try adjusting your filters or create a new entry to get started.',
    size: 'md',
    variant: 'bordered',
    tone: 'neutral',
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    variant: { control: 'select', options: ['plain', 'subtle', 'bordered'] },
    tone: { control: 'select', options: ['neutral', 'primary', 'success', 'warning', 'error'] },
  },
};

export default meta;
type Story = StoryObj<BwEmptyStateComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-empty-state
        [title]="title"
        [description]="description"
        [size]="size"
        [variant]="variant"
        [tone]="tone"
      >
        <bw-icon bwEmptyIcon name="search" />
        <ng-container bwEmptyActions>
          <bw-button variant="secondary" size="sm">Reset filters</bw-button>
          <bw-button variant="primary" size="sm">
            <bw-icon bwStart name="plus" />
            Add record
          </bw-button>
        </ng-container>
      </bw-empty-state>
    `,
  }),
};

export const VariantsAndTones: Story = {
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem;">
        <bw-empty-state
          variant="subtle"
          tone="primary"
          size="sm"
          title="No search matches"
          description="We couldn't find anything for your query."
        >
          <bw-icon bwEmptyIcon name="search" />
        </bw-empty-state>

        <bw-empty-state
          variant="bordered"
          tone="error"
          size="sm"
          title="Failed to load data"
          description="Please retry in a moment."
        >
          <bw-icon bwEmptyIcon name="alert-circle" />
          <bw-button bwEmptyActions variant="secondary" size="sm">Retry</bw-button>
        </bw-empty-state>
      </div>
    `,
  }),
};
