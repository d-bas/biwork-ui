import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconCheck, IconEye, IconSettings } from '@tabler/icons-react';
import { Avatar } from '../avatar/index.js';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { Badge, BadgeAnchor } from './badge.js';

const meta = {
  title: 'Data Display/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: {
    children: 'Custom field',
    variant: 'soft',
    color: 'primary',
    size: 'md',
    shape: 'rounded',
    dot: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['soft', 'solid', 'outline'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    shape: {
      control: 'radio',
      options: ['rounded', 'pill'],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const VariantsAndColors: Story = {
  render: () => {
    const colors = ['primary', 'success', 'warning', 'error', 'neutral'] as const;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        {(['soft', 'solid', 'outline'] as const).map((variant) => (
          <div key={variant} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            {colors.map((color) => (
              <Badge key={color} variant={variant} color={color}>
                {color}
              </Badge>
            ))}
          </div>
        ))}
      </div>
    );
  },
};

export const IconsDotsAndRemovable: Story = {
  render: () => {
    const [tags, setTags] = useState(['Custom field', 'Internal', 'Required']);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <Badge color="success" shape="pill" dot>
            Online
          </Badge>
          <Badge color="warning" shape="pill" dot>
            Pending
          </Badge>
          <Badge color="error" shape="pill" dot>
            Blocked
          </Badge>
          <Badge color="primary" startIcon={<Icon icon={IconBolt} />}>
            Automated
          </Badge>
          <Badge color="success" variant="outline" startIcon={<Icon icon={IconCheck} />}>
            Verified
          </Badge>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          {tags.map((tag) => (
            <Badge
              key={tag}
              color="primary"
              size="md"
              onRemove={() => setTags((prev) => prev.filter((t) => t !== tag))}
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    );
  },
};

export const CornerCounters: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', padding: '0.75rem' }}>
      <BadgeAnchor content={4}>
        <Button iconOnly aria-label="Preview">
          <Icon icon={IconEye} />
        </Button>
      </BadgeAnchor>

      <BadgeAnchor content={128} max={99} color="primary">
        <Button iconOnly aria-label="Settings">
          <Icon icon={IconSettings} />
        </Button>
      </BadgeAnchor>

      <BadgeAnchor dot color="success" position="bottom-right">
        <Avatar name="Alice Johnson" color="primary" />
      </BadgeAnchor>

      <BadgeAnchor content="NEW" color="warning" position="top-left">
        <Button variant="secondary">Updates</Button>
      </BadgeAnchor>
    </div>
  ),
};
