import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwRichTextEditorComponent } from './rich-text-editor.component';

const SAMPLE_HTML = `<h2>Eligibility Notice</h2><p>This text will be sent in an email to the grantee when their answers <strong>do not match</strong> your own.</p><ul><li>Verify applicant status</li><li>Attach supporting PDF</li></ul>`;

const SAMPLE_MD = `# Release Notes

Updated **BiWork UI** with new editor primitives:

- Supports \`simple HTML\` and \`Markdown\`
- Safe sanitized **viewer** mode
- Live *split* preview

> Tip: Select text and click any toolbar icon above.`;

const meta: Meta<BwRichTextEditorComponent> = {
  title: 'Fields/RichTextEditor',
  component: BwRichTextEditorComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwRichTextEditorComponent],
    }),
  ],
  args: {
    format: 'html',
    mode: 'edit',
    readOnly: false,
    bordered: true,
    label: 'Message Template',
    helperText: 'This text will be sent to the applicant when answers do not match.',
    value: SAMPLE_HTML,
  },
  argTypes: {
    format: { control: 'select', options: ['html', 'markdown'] },
    mode: { control: 'select', options: ['edit', 'split', 'preview'] },
  },
};

export default meta;
type Story = StoryObj<BwRichTextEditorComponent>;

export const HtmlEditor: Story = {};

export const MarkdownSplit: Story = {
  args: {
    format: 'markdown',
    mode: 'split',
    label: 'Markdown Document',
    helperText: 'Supports headings, lists, links, blockquotes, and fenced code blocks.',
    value: SAMPLE_MD,
  },
};

export const ViewerMode: Story = {
  render: () => ({
    props: { html: SAMPLE_HTML, md: SAMPLE_MD },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 40rem;">
        <bw-rich-text-editor label="HTML Viewer (bordered)" format="html" [readOnly]="true" [value]="html" />
        <bw-rich-text-editor label="Markdown Viewer (borderless)" format="markdown" [readOnly]="true" [bordered]="false" [value]="md" />
      </div>
    `,
  }),
};
