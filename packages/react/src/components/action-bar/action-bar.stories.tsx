import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconCopy, IconSettings, IconTrash } from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { CheckboxField } from '../checkbox-field/index.js';
import { Icon } from '../icon/index.js';
import { Status } from '../status/index.js';
import { ActionBar } from './action-bar.js';

const ROWS = [
  { id: '1', name: 'Eligibility Quiz', status: 'Live' as const, tone: 'success' as const },
  { id: '2', name: 'College Intake', status: 'In review' as const, tone: 'warning' as const },
  { id: '3', name: 'Grant Proposal', status: 'Draft' as const, tone: 'neutral' as const },
];

const meta = {
  title: 'Actions/ActionBar',
  component: ActionBar,
  tags: ['autodocs'],
  args: {
    selectedCount: 3,
    selectionLabel: 'selected',
    placement: 'inline',
    variant: 'surface',
  },
  argTypes: {
    placement: {
      control: 'radio',
      options: ['inline', 'sticky', 'floating'],
    },
    variant: {
      control: 'radio',
      options: ['surface', 'inverse'],
    },
  },
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 620 }}>
      <ActionBar {...args} onClear={() => undefined}>
        <Button size="sm" variant="secondary" startIcon={<Icon icon={IconCopy} />}>
          Duplicate
        </Button>
        <Button size="sm" variant="secondary" startIcon={<Icon icon={IconSettings} />}>
          Archive
        </Button>
        <Button size="sm" variant="danger-outline" startIcon={<Icon icon={IconTrash} />}>
          Delete
        </Button>
      </ActionBar>
    </div>
  ),
};

export const UnderTableSelection: Story = {
  render: () => {
    const [selected, setSelected] = useState<string[]>(['1', '2']);
    const toggle = (id: string) =>
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 600 }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '0.8125rem',
            fontFamily: 'var(--bw-font-sans)',
            border: '1px solid var(--bw-color-border-subtle)',
            borderRadius: 'var(--bw-radius-lg)',
          }}
        >
          <tbody>
            {ROWS.map((row) => (
              <tr
                key={row.id}
                style={{
                  borderBottom: '1px solid var(--bw-color-border-subtle)',
                  backgroundColor: selected.includes(row.id)
                    ? 'var(--bw-color-primary-soft)'
                    : 'var(--bw-color-surface)',
                }}
              >
                <td style={{ width: 40, padding: '0.625rem 0.75rem' }}>
                  <CheckboxField
                    size="sm"
                    checked={selected.includes(row.id)}
                    onChange={() => toggle(row.id)}
                  />
                </td>
                <td style={{ padding: '0.625rem 0.75rem', fontWeight: 500 }}>{row.name}</td>
                <td style={{ padding: '0.625rem 0.75rem', textAlign: 'right' }}>
                  <Status tone={row.tone} size="sm">
                    {row.status}
                  </Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ActionBar
          selectedCount={selected.length}
          selectionLabel={selected.length === 1 ? 'row selected' : 'rows selected'}
          onClear={() => setSelected([])}
        >
          <Button size="sm" variant="secondary" startIcon={<Icon icon={IconCopy} />}>
            Export
          </Button>
          <Button size="sm" variant="danger" startIcon={<Icon icon={IconTrash} />}>
            Delete
          </Button>
        </ActionBar>
      </div>
    );
  },
};

export const InverseVariant: Story = {
  render: () => (
    <div style={{ maxWidth: 560 }}>
      <ActionBar selectedCount={5} variant="inverse" onClear={() => undefined}>
        <Button size="sm" variant="primary">
          Publish
        </Button>
        <Button size="sm" variant="danger">
          Delete
        </Button>
      </ActionBar>
    </div>
  ),
};
