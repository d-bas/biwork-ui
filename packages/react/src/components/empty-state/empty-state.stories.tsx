import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconAlertCircle, IconPlus, IconSearch } from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { EmptyState } from './empty-state.js';

const meta = {
  title: 'Data Display/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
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
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <EmptyState
      {...args}
      icon={<Icon icon={IconSearch} />}
      actions={
        <>
          <Button variant="secondary" size="sm">
            Reset filters
          </Button>
          <Button variant="primary" size="sm" iconStart={<Icon icon={IconPlus} />}>
            Add record
          </Button>
        </>
      }
    />
  ),
};

export const VariantsAndTones: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
      <EmptyState
        variant="subtle"
        tone="primary"
        size="sm"
        icon={<Icon icon={IconSearch} />}
        title="No search matches"
        description="We couldn't find anything for your query."
      />
      <EmptyState
        variant="bordered"
        tone="error"
        size="sm"
        icon={<Icon icon={IconAlertCircle} />}
        title="Failed to load data"
        description="Please retry in a moment."
        actions={<Button variant="secondary" size="sm">Retry</Button>}
      />
    </div>
  ),
};
