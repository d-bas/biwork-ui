import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconBolt,
  IconCheck,
  IconCopy,
  IconEye,
  IconLink,
  IconPlus,
  IconSearch,
  IconSettings,
} from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { ToggleButton, ToggleButtonGroup } from './toggle-button.js';

const meta = {
  title: 'Actions/ToggleButton',
  component: ToggleButton,
  tags: ['autodocs'],
  args: {
    children: 'Preview',
    orientation: 'horizontal',
    variant: 'default',
    color: 'primary',
    size: 'md',
    disabled: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
    variant: {
      control: 'select',
      options: ['default', 'solid', 'ghost'],
    },
    color: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'error', 'neutral'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof ToggleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultPressed: true,
    startIcon: <Icon icon={IconEye} />,
  },
};

export const HorizontalAndVerticalGroups: Story = {
  render: () => {
    const [hValue, setHValue] = useState<string | string[] | null>('preview');
    const [vValue, setVValue] = useState<string | string[] | null>('settings');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>
            Horizontal group
          </span>
          <ToggleButtonGroup value={hValue} onChange={setHValue} aria-label="View mode">
            <ToggleButton value="preview" startIcon={<Icon icon={IconEye} />}>
              Preview
            </ToggleButton>
            <ToggleButton value="actions" startIcon={<Icon icon={IconBolt} />}>
              Actions
            </ToggleButton>
            <ToggleButton value="settings" startIcon={<Icon icon={IconSettings} />}>
              Settings
            </ToggleButton>
          </ToggleButtonGroup>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>
            Vertical group
          </span>
          <ToggleButtonGroup
            orientation="vertical"
            value={vValue}
            onChange={setVValue}
            aria-label="Sidebar mode"
          >
            <ToggleButton value="preview" startIcon={<Icon icon={IconEye} />}>
              Preview
            </ToggleButton>
            <ToggleButton value="actions" startIcon={<Icon icon={IconBolt} />}>
              Actions
            </ToggleButton>
            <ToggleButton value="settings" startIcon={<Icon icon={IconSettings} />}>
              Settings
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
      </div>
    );
  },
};

export const VerticalIconAboveText: Story = {
  render: () => {
    const [value, setValue] = useState<string | string[] | null>('preview');
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>
            Horizontal group with vertical items
          </span>
          <ToggleButtonGroup
            orientation="horizontal"
            itemOrientation="vertical"
            value={value}
            onChange={setValue}
            aria-label="Block tools"
          >
            <ToggleButton value="preview" startIcon={<Icon icon={IconEye} />}>
              Preview
            </ToggleButton>
            <ToggleButton value="actions" startIcon={<Icon icon={IconBolt} />}>
              Actions
            </ToggleButton>
            <ToggleButton value="settings" startIcon={<Icon icon={IconSettings} />}>
              Settings
            </ToggleButton>
          </ToggleButtonGroup>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>
            Vertical group with vertical items
          </span>
          <ToggleButtonGroup
            orientation="vertical"
            itemOrientation="vertical"
            value={value}
            onChange={setValue}
            aria-label="Vertical rail"
          >
            <ToggleButton value="preview" startIcon={<Icon icon={IconEye} />}>
              Preview
            </ToggleButton>
            <ToggleButton value="actions" startIcon={<Icon icon={IconBolt} />}>
              Actions
            </ToggleButton>
            <ToggleButton value="settings" startIcon={<Icon icon={IconSettings} />}>
              Settings
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
      </div>
    );
  },
};

export const IconsOnlyAndMultiple: Story = {
  render: () => {
    const [selected, setSelected] = useState<string | string[] | null>(['copy', 'link']);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
        <ToggleButtonGroup
          multiple
          value={selected}
          onChange={setSelected}
          aria-label="Toolbar actions"
        >
          <ToggleButton value="copy" iconOnly aria-label="Copy">
            <Icon icon={IconCopy} />
          </ToggleButton>
          <ToggleButton value="link" iconOnly aria-label="Link">
            <Icon icon={IconLink} />
          </ToggleButton>
          <ToggleButton value="search" iconOnly aria-label="Search">
            <Icon icon={IconSearch} />
          </ToggleButton>
          <ToggleButton value="add" iconOnly aria-label="Add">
            <Icon icon={IconPlus} />
          </ToggleButton>
        </ToggleButtonGroup>

        <ToggleButtonGroup
          multiple
          attached={false}
          variant="solid"
          value={selected}
          onChange={setSelected}
          aria-label="Detached solid pills"
        >
          <ToggleButton value="copy" startIcon={<Icon icon={IconCopy} />}>
            Copy
          </ToggleButton>
          <ToggleButton value="link" startIcon={<Icon icon={IconLink} />}>
            Link
          </ToggleButton>
          <ToggleButton value="search" startIcon={<Icon icon={IconSearch} />}>
            Search
          </ToggleButton>
        </ToggleButtonGroup>
      </div>
    );
  },
};

export const TextOnlyVariantsAndColors: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'flex-start' }}>
      <ToggleButtonGroup defaultValue="week" size="sm" aria-label="Period small">
        <ToggleButton value="day">Day</ToggleButton>
        <ToggleButton value="week">Week</ToggleButton>
        <ToggleButton value="month">Month</ToggleButton>
      </ToggleButtonGroup>

      <ToggleButtonGroup defaultValue="b" variant="ghost" aria-label="Ghost tabs">
        <ToggleButton value="a">Overview</ToggleButton>
        <ToggleButton value="b">Logic</ToggleButton>
        <ToggleButton value="c">Linking</ToggleButton>
      </ToggleButtonGroup>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <ToggleButton color="primary" defaultPressed startIcon={<Icon icon={IconCheck} />}>
          Primary
        </ToggleButton>
        <ToggleButton color="success" defaultPressed startIcon={<Icon icon={IconCheck} />}>
          Success
        </ToggleButton>
        <ToggleButton color="warning" defaultPressed>
          Warning
        </ToggleButton>
        <ToggleButton color="error" defaultPressed>
          Error
        </ToggleButton>
        <ToggleButton color="neutral" defaultPressed>
          Neutral
        </ToggleButton>
        <ToggleButton disabled>Disabled</ToggleButton>
      </div>
    </div>
  ),
};
