import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconCheck, IconLoader2 } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Status } from './status.js';

const meta = {
  title: 'Data Display/Status',
  component: Status,
  tags: ['autodocs'],
  args: {
    children: 'Active',
    tone: 'success',
    variant: 'soft',
    size: 'md',
    pulse: false,
  },
  argTypes: {
    tone: {
      control: 'select',
      options: ['success', 'warning', 'error', 'info', 'primary', 'neutral'],
    },
    variant: {
      control: 'select',
      options: ['soft', 'dot', 'outline', 'plain'],
    },
    size: {
      control: 'radio',
      options: ['sm', 'md'],
    },
  },
} satisfies Meta<typeof Status>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const VariantsAndTones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
      {(['soft', 'dot', 'outline', 'plain'] as const).map((variant) => (
        <div key={variant} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <Status variant={variant} tone="success">Approved</Status>
          <Status variant={variant} tone="info" pulse>Running</Status>
          <Status variant={variant} tone="warning">Pending</Status>
          <Status variant={variant} tone="error">Failed</Status>
          <Status variant={variant} tone="neutral">Draft</Status>
        </div>
      ))}
    </div>
  ),
};

export const InTableRows: Story = {
  render: () => {
    const rows = [
      { name: 'Eligibility Quiz', owner: 'Alice Johnson', tone: 'success' as const, status: 'Live', pulse: true },
      { name: 'College Intake', owner: 'Daniel Levi', tone: 'warning' as const, status: 'In review', pulse: false },
      { name: 'Budget Webhook', owner: 'Maria Kim', tone: 'error' as const, status: 'Error', pulse: false },
      { name: 'Archive 2025', owner: 'David Chen', tone: 'neutral' as const, status: 'Archived', pulse: false },
    ];
    return (
      <table
        style={{
          width: '100%',
          maxWidth: 560,
          borderCollapse: 'collapse',
          fontSize: '0.8125rem',
          fontFamily: 'var(--bw-font-sans)',
        }}
      >
        <thead>
          <tr style={{ borderBottom: '1px solid var(--bw-color-border-subtle)', textAlign: 'left', color: 'var(--bw-color-foreground-muted)' }}>
            <th style={{ padding: '0.5rem 0.75rem' }}>Form</th>
            <th style={{ padding: '0.5rem 0.75rem' }}>Owner</th>
            <th style={{ padding: '0.5rem 0.75rem' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} style={{ borderBottom: '1px solid var(--bw-color-border-subtle)' }}>
              <td style={{ padding: '0.625rem 0.75rem', fontWeight: 500 }}>{row.name}</td>
              <td style={{ padding: '0.625rem 0.75rem', color: 'var(--bw-color-foreground-secondary)' }}>{row.owner}</td>
              <td style={{ padding: '0.625rem 0.75rem' }}>
                <Status tone={row.tone} pulse={row.pulse} size="sm">
                  {row.status}
                </Status>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
};

export const WithCustomIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
      <Status tone="success" variant="soft" icon={<Icon icon={IconCheck} strokeWidth={2.4} />}>
        Completed
      </Status>
      <Status tone="info" variant="outline" icon={<Icon icon={IconLoader2} spin />}>
        Syncing...
      </Status>
    </div>
  ),
};
