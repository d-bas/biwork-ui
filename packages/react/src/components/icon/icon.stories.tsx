import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconAlertCircle,
  IconArrowRight,
  IconBolt,
  IconCheck,
  IconChevronDown,
  IconCopy,
  IconEye,
  IconInfoCircle,
  IconLink,
  IconLoader2,
  IconPlus,
  IconSearch,
  IconSettings,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { ElementsGroup } from '../elements-group/index.js';
import { InputField } from '../input-field/index.js';
import { Icon } from './icon.js';

const GALLERY = [
  { label: 'eye', icon: IconEye },
  { label: 'plus', icon: IconPlus },
  { label: 'trash', icon: IconTrash },
  { label: 'settings', icon: IconSettings },
  { label: 'search', icon: IconSearch },
  { label: 'arrow-right', icon: IconArrowRight },
  { label: 'chevron-down', icon: IconChevronDown },
  { label: 'check', icon: IconCheck },
  { label: 'x', icon: IconX },
  { label: 'alert-circle', icon: IconAlertCircle },
  { label: 'info-circle', icon: IconInfoCircle },
  { label: 'copy', icon: IconCopy },
  { label: 'link', icon: IconLink },
  { label: 'bolt', icon: IconBolt },
  { label: 'loader-2', icon: IconLoader2 },
];

const meta = {
  title: 'Data Display/Icon',
  component: Icon,
  tags: ['autodocs'],
  args: {
    size: 'md',
    strokeWidth: 1.75,
    inline: false,
    spin: false,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['auto', 'xs', 'sm', 'md', 'lg', 'xl', 28, 36],
    },
    strokeWidth: {
      control: { type: 'range', min: 1, max: 2.5, step: 0.25 },
    },
    color: {
      control: 'color',
    },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    icon: IconSettings,
    size: 'lg',
  },
};

export const InButtons: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
      <Button variant="secondary" startIcon={<Icon icon={IconEye} />}>
        Preview Form
      </Button>
      <Button variant="primary" endIcon={<Icon icon={IconArrowRight} />}>
        Continue
      </Button>
      <Button
        variant="secondary"
        startIcon={<Icon icon={IconLink} />}
        endIcon={<Icon icon={IconChevronDown} />}
      >
        Connect
      </Button>
      <Button variant="link" startIcon={<Icon icon={IconPlus} />}>
        Add condition
      </Button>
      <Button variant="danger-outline" iconOnly aria-label="Delete">
        <Icon icon={IconTrash} />
      </Button>
      <Button variant="secondary" iconOnly size="sm" aria-label="Settings">
        <Icon icon={IconSettings} />
      </Button>
    </div>
  ),
};

export const InInputFields: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 420 }}>
      <InputField
        label="Left icon (prefix)"
        prefix={<Icon icon={IconSearch} />}
        placeholder="Search questions..."
      />
      <InputField
        label="Right icon (suffix)"
        suffix={<Icon icon={IconChevronDown} />}
        placeholder="Select option..."
      />
      <InputField
        label="Both sides"
        prefix={<Icon icon={IconLink} />}
        suffix={<Icon icon={IconX} />}
        defaultValue="https://biwork.dev/forms/quiz"
      />
      <ElementsGroup fullWidth>
        <InputField prefix={<Icon icon={IconSearch} />} placeholder="Filter..." />
        <Button variant="primary" endIcon={<Icon icon={IconArrowRight} />}>
          Go
        </Button>
      </ElementsGroup>
    </div>
  ),
};

export const InlineInText: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: 14 }}>
      <p style={{ margin: 0 }}>
        <Icon icon={IconInfoCircle} inline color="var(--bw-color-primary)" /> The following field
        depends on <strong style={{ fontWeight: 500 }}>Text Block</strong>.
      </p>
      <p style={{ margin: 0 }}>
        Press <Icon icon={IconSettings} inline /> to open settings or{' '}
        <Icon icon={IconTrash} inline color="var(--bw-color-danger)" /> to delete this item.
      </p>
      <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
        <Icon icon={IconBolt} inline color="var(--bw-color-accent)" /> Conditional Logic
      </h3>
      <p style={{ margin: 0, fontSize: 12, color: 'var(--bw-color-foreground-muted)' }}>
        <Icon icon={IconCheck} inline color="var(--bw-color-primary)" /> Saved automatically
      </p>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      {(['xs', 'sm', 'md', 'lg', 'xl', 32] as const).map((sz) => (
        <div
          key={String(sz)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.375rem',
          }}
        >
          <Icon icon={IconEye} size={sz} />
          <span style={{ fontSize: 11, color: 'var(--bw-color-foreground-muted)' }}>
            {typeof sz === 'number' ? `${sz}px` : sz}
          </span>
        </div>
      ))}
    </div>
  ),
};

export const SpinAndStroke: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
      <Icon icon={IconLoader2} size="lg" spin color="var(--bw-color-primary)" label="Loading" />
      <Icon icon={IconSettings} size="lg" strokeWidth={1.25} />
      <Icon icon={IconSettings} size="lg" strokeWidth={1.75} />
      <Icon icon={IconSettings} size="lg" strokeWidth={2.25} />
    </div>
  ),
};

export const Gallery: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))',
        gap: '0.75rem',
      }}
    >
      {GALLERY.map((item) => (
        <div
          key={item.label}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.875rem 0.5rem',
            border: '1px solid var(--bw-color-border)',
            borderRadius: 'var(--bw-radius-md)',
            backgroundColor: 'var(--bw-color-surface)',
          }}
        >
          <Icon icon={item.icon} size="lg" />
          <span style={{ fontSize: 11, color: 'var(--bw-color-foreground-secondary)' }}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  ),
};
