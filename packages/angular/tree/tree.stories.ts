import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { TreeNode } from '@biwork/core';
import { BwTreeComponent } from './tree.component';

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

const meta: Meta<BwTreeComponent> = {
  title: 'Data Display/Tree',
  component: BwTreeComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTreeComponent],
    }),
  ],
  args: {
    nodes: SAMPLE_TREE,
    selectionMode: 'single',
    showLines: true,
    searchable: false,
    expandedIds: ['questions', 'single-response'],
  },
  argTypes: {
    selectionMode: {
      control: 'radio',
      options: ['none', 'single', 'multiple'],
    },
  },
};

export default meta;
type Story = StoryObj<BwTreeComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, selected: 'text-block' },
    template: `
      <div style="max-width: 420px;">
        <bw-tree
          [nodes]="nodes"
          [selectionMode]="selectionMode"
          [showLines]="showLines"
          [searchable]="searchable"
          [(expandedIds)]="expandedIds"
          [(selectedId)]="selected"
        />
      </div>
    `,
  }),
};

export const MultiSelectWithCheckboxes: Story = {
  render: () => ({
    props: {
      nodes: SAMPLE_TREE,
      selected: ['rule-1', 'quiz-name'],
      expanded: ['questions', 'single-response', 'config'],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 420px;">
        <bw-tree
          [nodes]="nodes"
          selectionMode="multiple"
          [searchable]="true"
          [(selectedIds)]="selected"
          [(expandedIds)]="expanded"
        />
        <span style="font-size: 0.75rem; color: var(--bw-color-foreground-muted);">
          Selected IDs: <strong>{{ selected.join(', ') || 'none' }}</strong>
        </span>
      </div>
    `,
  }),
};
