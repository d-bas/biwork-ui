import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwPaginationComponent } from './pagination.component';

const meta: Meta<BwPaginationComponent> = {
  title: 'Navigation/Pagination',
  component: BwPaginationComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwPaginationComponent],
    }),
  ],
  args: {
    totalPages: 12,
    page: 5,
    variant: 'default',
    color: 'primary',
    size: 'md',
    showFirstLast: false,
    compact: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'soft', 'ghost'],
    },
    color: {
      control: 'radio',
      options: ['primary', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwPaginationComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <bw-pagination
        [(page)]="page"
        [totalPages]="totalPages"
        [variant]="variant"
        [color]="color"
        [size]="size"
        [showFirstLast]="showFirstLast"
        [compact]="compact"
        [disabled]="disabled"
      />
    `,
  }),
};

export const WithSummaryAndPageSize: Story = {
  render: () => ({
    props: {
      page: 2,
      pageSize: 10,
      changeSize(next: number) {
        this['pageSize'] = next;
        this['page'] = 1;
      },
    },
    template: `
      <bw-pagination
        [(page)]="page"
        [totalItems]="142"
        [pageSize]="pageSize"
        [showSummary]="true"
        [showFirstLast]="true"
        [showPageSize]="true"
        (pageSizeChange)="changeSize($event)"
      />
    `,
  }),
};

export const VariantsSizesAndCompact: Story = {
  render: () => ({
    props: { p1: 4, p2: 4, p3: 3 },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <bw-pagination [(page)]="p1" [totalPages]="10" variant="soft" size="sm" />
        <bw-pagination [(page)]="p2" [totalPages]="10" variant="ghost" color="neutral" />
        <bw-pagination [(page)]="p3" [totalPages]="12" [compact]="true" [showFirstLast]="true" />
        <bw-pagination [page]="2" [totalPages]="8" [disabled]="true" />
      </div>
    `,
  }),
};
