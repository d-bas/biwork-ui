import type { Meta, StoryObj } from '@storybook/react-vite';
import { RichTextEditor } from './rich-text-editor.js';

const SAMPLE_HTML = `<h2>Eligibility Notice</h2><p>This text will be sent in an email to the grantee when their answers <strong>do not match</strong> your own.</p><ul><li>Verify applicant status</li><li>Attach supporting PDF</li></ul>`;

const SAMPLE_MD = `# Release Notes

Updated **BiWork UI** with new editor primitives:

- Supports \`simple HTML\` and \`Markdown\`
- Safe sanitized **viewer** mode
- Live *split* preview

> Tip: Select text and click any toolbar icon above.`;

const meta = {
  title: 'Fields/RichTextEditor',
  component: RichTextEditor,
  tags: ['autodocs'],
  args: {
    format: 'html',
    defaultMode: 'edit',
    readOnly: false,
    bordered: true,
    label: 'Message Template',
    helperText: 'This text will be sent to the applicant when answers do not match.',
    defaultValue: SAMPLE_HTML,
  },
  argTypes: {
    format: { control: 'select', options: ['html', 'markdown'] },
    defaultMode: { control: 'select', options: ['edit', 'split', 'preview'] },
  },
} satisfies Meta<typeof RichTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HtmlEditor: Story = {};

export const MarkdownSplit: Story = {
  args: {
    format: 'markdown',
    defaultMode: 'split',
    label: 'Markdown Document',
    helperText: 'Supports headings, lists, links, blockquotes, and fenced code blocks.',
    defaultValue: SAMPLE_MD,
  },
};

export const ViewerMode: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '40rem' }}>
      <RichTextEditor
        label="HTML Viewer (bordered)"
        format="html"
        readOnly
        value={SAMPLE_HTML}
      />
      <RichTextEditor
        label="Markdown Viewer (borderless)"
        format="markdown"
        readOnly
        bordered={false}
        value={SAMPLE_MD}
      />
    </div>
  ),
};
