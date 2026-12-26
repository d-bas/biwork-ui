import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconCheck } from '@tabler/icons-react';
import { Avatar } from '../avatar/index.js';
import { Icon } from '../icon/index.js';
import { Chip } from './chip.js';

const meta = {
  title: 'Data Display/Chip',
  component: Chip,
  tags: ['autodocs'],
  args: {
    children: 'Filter chip',
    variant: 'soft',
    color: 'primary',
    size: 'md',
    shape: 'pill',
    selected: false,
    disabled: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['soft', 'outline', 'solid'],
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
      options: ['pill', 'rounded'],
    },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SelectableFilters: Story = {
  render: () => {
    const items = ['All', 'Active', 'Draft', 'Archived'];
    const [active, setActive] = useState('Active');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {items.map((item) => (
          <Chip
            key={item}
            variant="outline"
            color="primary"
            selected={active === item}
            start={active === item ? <Icon icon={IconCheck} strokeWidth={2.4} /> : undefined}
            onClick={() => setActive(item)}
          >
            {item}
          </Chip>
        ))}
      </div>
    );
  },
};

export const RemovableAndWithAvatar: Story = {
  render: () => {
    const [people, setPeople] = useState(['Alice Johnson', 'Daniel Levi', 'Maria Kim']);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          {people.map((name) => (
            <Chip
              key={name}
              variant="soft"
              color="primary"
              start={<Avatar name={name} size="xs" color="primary" />}
              onRemove={() => setPeople((prev) => prev.filter((p) => p !== name))}
            >
              {name}
            </Chip>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <Chip size="sm" color="success" start={<Icon icon={IconBolt} />}>
            Small
          </Chip>
          <Chip size="md" color="warning" shape="rounded" variant="outline">
            Rounded
          </Chip>
          <Chip size="lg" color="error" variant="solid" onRemove={() => undefined}>
            Solid Large
          </Chip>
          <Chip disabled onRemove={() => undefined}>
            Disabled
          </Chip>
        </div>
      </div>
    );
  },
};
