import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconArrowRight,
  IconEye,
  IconPlus,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Button } from './button.js';

const meta = {
  title: 'Actions/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: 'Preview Form',
    variant: 'secondary',
    size: 'md',
    disabled: false,
    loading: false,
    iconOnly: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['secondary', 'primary', 'ghost', 'link', 'danger', 'danger-outline'],
    },
    color: {
      control: 'select',
      options: [undefined, 'primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    startIcon: <Icon icon={IconEye} />,
  },
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
      <Button variant="secondary" startIcon={<Icon icon={IconEye} />}>
        Preview Form
      </Button>
      <Button variant="primary" endIcon={<Icon icon={IconArrowRight} />}>
        Save changes
      </Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="link" startIcon={<Icon icon={IconPlus} />}>
        Add condition
      </Button>
      <Button variant="danger">Delete</Button>
      <Button variant="danger-outline" iconOnly aria-label="Delete field">
        <Icon icon={IconTrash} />
      </Button>
      <Button variant="secondary" iconOnly aria-label="Field settings">
        <Icon icon={IconSettings} />
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <Button size="sm" startIcon={<Icon icon={IconEye} />}>
        Small
      </Button>
      <Button size="md" startIcon={<Icon icon={IconEye} />}>
        Medium
      </Button>
      <Button size="lg" startIcon={<Icon icon={IconEye} />}>
        Large
      </Button>
    </div>
  ),
};

export const Colors: Story = {
  render: () => {
    const colors = ['primary', 'success', 'warning', 'error', 'neutral'] as const;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {colors.map((c) => (
            <Button key={`solid-${c}`} variant="primary" color={c}>
              {c}
            </Button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {colors.map((c) => (
            <Button key={`outline-${c}`} variant="secondary" color={c}>
              {c}
            </Button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {colors.map((c) => (
            <Button key={`ghost-${c}`} variant="ghost" color={c}>
              {c}
            </Button>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {colors.map((c) => (
            <Button key={`link-${c}`} variant="link" color={c}>
              {c}
            </Button>
          ))}
        </div>
      </div>
    );
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <Button loading>Saving...</Button>
      <Button variant="primary" loading>
        Publishing...
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
};

export const TailwindOverride: Story = {
  args: {
    variant: 'primary',
    className: 'rounded-full bg-emerald-600 border-emerald-600 hover:bg-emerald-700 px-6',
    children: 'Overridden with Tailwind',
  },
};
