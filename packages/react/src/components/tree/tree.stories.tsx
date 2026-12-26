import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconEye, IconLink, IconSettings } from '@tabler/icons-react';
import type { TreeNode } from '@biwork/core';
import { Icon } from '../icon/index.js';
import { Tree } from './tree.js';

const SAMPLE_TREE: TreeNode[] = [
  {
    id: 'questions',
    label: 'Questions',
    icon: 'settings',
    badge: '3',
    children: [
      { id: 'text-block', label: 'Text Block', description: 'Custom field · Internal', icon: 'eye' },
      {
        id: 'single-response',
        label: 'Single Response',
        icon: 'bolt',
        children: [
          { id: 'rule-1', label: 'When equals Yes → Reveal', icon: 'link' },
          { id: 'rule-2', label: 'When equals No → Skip', icon: 'link' },
        ],
      },
      { id: 'locked', label: 'System Field (disabled)', disabled: true },
    ],
  },
  {
    id: 'config',
    label: 'Configuration',
    icon: 'settings',
    children: [
      { id: 'quiz-name', label: 'Eligibility Quiz Name', icon: 'eye' },
      { id: 'proposal', label: 'Associated Grant Proposal', icon: 'link' },
    ],
  },
];

const iconMap = {
  settings: <Icon icon={IconSettings} />,
  eye: <Icon icon={IconEye} />,
  bolt: <Icon icon={IconBolt} />,
  link: <Icon icon={IconLink} />,
};

const meta = {
  title: 'Data Display/Tree',
  component: Tree,
  tags: ['autodocs'],
  args: {
    nodes: SAMPLE_TREE,
    selectionMode: 'single',
    showLines: true,
    searchable: false,
    defaultExpandedIds: ['questions', 'single-response'],
  },
  argTypes: {
    selectionMode: {
      control: 'radio',
      options: ['none', 'single', 'multiple'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tree>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultSelectedId: 'text-block',
    renderIcon: (node) => (node.icon ? iconMap[node.icon as keyof typeof iconMap] : null),
  },
};

export const MultiSelectWithCheckboxes: Story = {
  render: () => {
    const [selectedIds, setSelectedIds] = useState<string[]>(['rule-1', 'quiz-name']);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <Tree
          nodes={SAMPLE_TREE}
          selectionMode="multiple"
          searchable
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          defaultExpandedIds={['questions', 'single-response', 'config']}
          renderIcon={(node) => (node.icon ? iconMap[node.icon as keyof typeof iconMap] : null)}
        />
        <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>
          Selected IDs: <strong>{selectedIds.join(', ') || 'none'}</strong>
        </span>
      </div>
    );
  },
};
