import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './pagination.js';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: {
    totalPages: 12,
    defaultPage: 5,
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
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSummaryAndPageSize: Story = {
  render: () => {
    const [page, setPage] = useState(2);
    const [pageSize, setPageSize] = useState(10);
    return (
      <Pagination
        page={page}
        onChange={setPage}
        totalItems={142}
        pageSize={pageSize}
        showSummary
        showFirstLast
        showPageSize
        onPageSizeChange={(next) => {
          setPageSize(next);
          setPage(1);
        }}
      />
    );
  },
};

export const VariantsSizesAndCompact: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Pagination totalPages={10} defaultPage={4} variant="soft" size="sm" />
      <Pagination totalPages={10} defaultPage={4} variant="ghost" color="neutral" />
      <Pagination totalPages={12} defaultPage={3} compact showFirstLast />
      <Pagination totalPages={8} defaultPage={2} disabled />
    </div>
  ),
};
