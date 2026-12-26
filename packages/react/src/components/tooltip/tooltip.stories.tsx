import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconInfoCircle, IconSettings, IconTrash } from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { Tooltip } from './tooltip.js';

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: {
    content: 'Additional details about this action',
    placement: 'top',
    tone: 'inverse',
    size: 'md',
    arrow: true,
    trigger: 'hover',
    openDelay: 150,
    closeDelay: 80,
    interactive: false,
    disabled: false,
  },
  argTypes: {
    placement: {
      control: 'select',
      options: [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
        'left',
        'left-start',
        'left-end',
        'right',
        'right-start',
        'right-end',
      ],
    },
    tone: {
      control: 'select',
      options: ['inverse', 'surface', 'primary', 'success', 'warning', 'error'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    trigger: {
      control: 'radio',
      options: ['hover', 'focus', 'click'],
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <Button variant="secondary" startIcon={<Icon icon={IconSettings} />}>
        Hover me
      </Button>
    ),
  },
  render: (args) => (
    <div style={{ padding: '4rem', display: 'flex', justifyContent: 'center' }}>
      <Tooltip {...args}>
        <Button variant="secondary">Hover or focus me</Button>
      </Tooltip>
    </div>
  ),
};

export const Placements: Story = {
  args: {
    children: null,
  },
  render: () => (
    <div
      style={{
        padding: '4rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, auto)',
        gap: '1rem',
        justifyContent: 'center',
      }}
    >
      <Tooltip content="Top start" placement="top-start">
        <Button size="sm">top-start</Button>
      </Tooltip>
      <Tooltip content="Top" placement="top">
        <Button size="sm">top</Button>
      </Tooltip>
      <Tooltip content="Top end" placement="top-end">
        <Button size="sm">top-end</Button>
      </Tooltip>

      <Tooltip content="Left" placement="left">
        <Button size="sm">left</Button>
      </Tooltip>
      <div />
      <Tooltip content="Right" placement="right">
        <Button size="sm">right</Button>
      </Tooltip>

      <Tooltip content="Bottom start" placement="bottom-start">
        <Button size="sm">bottom-start</Button>
      </Tooltip>
      <Tooltip content="Bottom" placement="bottom">
        <Button size="sm">bottom</Button>
      </Tooltip>
      <Tooltip content="Bottom end" placement="bottom-end">
        <Button size="sm">bottom-end</Button>
      </Tooltip>
    </div>
  ),
};

export const TonesAndTriggers: Story = {
  args: {
    children: null,
  },
  render: () => (
    <div
      style={{
        padding: '3rem',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        justifyContent: 'center',
      }}
    >
      <Tooltip content="Inverse (default)" tone="inverse">
        <Button variant="secondary">Inverse</Button>
      </Tooltip>
      <Tooltip content="Surface card style" tone="surface">
        <Button variant="secondary">Surface</Button>
      </Tooltip>
      <Tooltip content="Primary tooltip" tone="primary">
        <Button variant="primary">Primary</Button>
      </Tooltip>
      <Tooltip content="Saved successfully" tone="success">
        <Button color="success">Success</Button>
      </Tooltip>
      <Tooltip content="Check your input" tone="warning">
        <Button color="warning">Warning</Button>
      </Tooltip>
      <Tooltip content="Delete permanently" tone="error">
        <Button variant="danger-outline" iconOnly aria-label="Delete">
          <Icon icon={IconTrash} />
        </Button>
      </Tooltip>
      <Tooltip
        trigger="click"
        interactive
        tone="surface"
        size="lg"
        content={
          <div className="bw-tooltip__rich">
            <strong>Click trigger</strong>
            <span style={{ color: 'var(--bw-color-foreground-muted)' }}>
              Stays open while you interact with it.
            </span>
          </div>
        }
      >
        <Button variant="ghost" startIcon={<Icon icon={IconInfoCircle} />}>
          Click me
        </Button>
      </Tooltip>
    </div>
  ),
};
