import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from './text.js';

const meta = {
  title: 'Data Display/Text',
  component: Text,
  tags: ['autodocs'],
  args: {
    children: 'שלום עולם (BiWork 2026)',
    as: 'span',
    dir: 'auto',
    block: false,
    truncate: false,
  },
  argTypes: {
    as: {
      control: 'select',
      options: ['span', 'p', 'div', 'strong', 'em', 'small', 'label'],
    },
    dir: {
      control: 'radio',
      options: ['auto', 'ltr', 'rtl'],
    },
    block: { control: 'boolean' },
    truncate: { control: 'boolean' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AutoDetection: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        maxWidth: 420,
        fontFamily: 'var(--bw-font-sans)',
        fontSize: '0.9375rem',
      }}
    >
      <Text block>English text flows left-to-right automatically (123).</Text>
      <Text block>טקסט בעברית זורם מימין לשמאל באופן אוטומטי (123).</Text>
      <Text block>123 — פיתוח תוכנה (Software Development)</Text>
      <Text block>123 — Software Development (פיתוח תוכנה)</Text>
      <Text block>مرحبا بالعالم — Arabic RTL auto-detection</Text>
    </div>
  ),
};

export const InTableCells: Story = {
  render: () => {
    const rows = [
      { code: '1', en: 'Other', he: 'אחר (1)' },
      { code: 'software_development', en: 'Software Development', he: 'פיתוח תוכנה' },
      { code: 'kids_activities', en: 'Kids Activities & Clubs', he: 'חוגים ופנאי לילדים' },
      { code: 'IL', en: 'Israel', he: 'ישראל' },
    ];
    return (
      <table
        style={{
          width: '100%',
          maxWidth: 560,
          borderCollapse: 'collapse',
          fontSize: '0.875rem',
          fontFamily: 'var(--bw-font-sans)',
        }}
      >
        <thead>
          <tr style={{ borderBottom: '1px solid var(--bw-color-border-subtle)', textAlign: 'start' }}>
            <th style={{ padding: '0.5rem 0.75rem' }}>Code</th>
            <th style={{ padding: '0.5rem 0.75rem' }}>EN</th>
            <th style={{ padding: '0.5rem 0.75rem' }}>HE (auto)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.code} style={{ borderBottom: '1px solid var(--bw-color-border-subtle)' }}>
              <td style={{ padding: '0.5rem 0.75rem' }}>{row.code}</td>
              <td style={{ padding: '0.5rem 0.75rem' }}>
                <Text>{row.en}</Text>
              </td>
              <td style={{ padding: '0.5rem 0.75rem' }}>
                <Text>{row.he}</Text>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  },
};
