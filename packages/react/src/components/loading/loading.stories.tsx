import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardBody, CardHeader } from '../card/index.js';
import { Loading } from './loading.js';

const meta = {
  title: 'Feedback/Loading',
  component: Loading,
  tags: ['autodocs'],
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
} satisfies Meta<typeof Loading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Loading workspace...',
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2rem' }}>
      <Loading size="sm" label="sm" />
      <Loading size="md" label="md" />
      <Loading size="lg" label="lg" />
      <Loading size="xl" label="xl" />
    </div>
  ),
};

export const SpinnerVariant: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
      <Loading variant="spinner" size="sm" inline label="Syncing..." />
      <Loading variant="spinner" size="md" label="Processing" />
    </div>
  ),
};

export const OverlayOnCard: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <Card style={{ position: 'relative' }}>
        <CardHeader subtitle="Eligibility configuration">Questions</CardHeader>
        <CardBody>
          <p style={{ margin: 0 }}>
            Content behind the loader stays visible underneath the soft translucent veil.
          </p>
          <p style={{ margin: '0.5rem 0 0' }}>
            Useful for tables, cards, and form sections during async fetches.
          </p>
        </CardBody>
        <Loading overlay size="md" label="Updating..." />
      </Card>
    </div>
  ),
};
