import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwTextComponent } from './text.component';

const meta: Meta<BwTextComponent> = {
  title: 'Data Display/Text',
  component: BwTextComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwTextComponent],
    }),
  ],
  args: {
    dir: 'auto',
    block: false,
    truncate: false,
  },
  argTypes: {
    dir: {
      control: 'radio',
      options: ['auto', 'ltr', 'rtl'],
    },
    block: { control: 'boolean' },
    truncate: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<BwTextComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-text [dir]="dir" [block]="block" [truncate]="truncate">שלום עולם (BiWork 2026)</bw-text>
    `,
  }),
};

export const AutoDetection: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 420px; font-family: var(--bw-font-sans); font-size: 0.9375rem;">
        <bw-text [block]="true">English text flows left-to-right automatically (123).</bw-text>
        <bw-text [block]="true">טקסט בעברית זורם מימין לשמאל באופן אוטומטי (123).</bw-text>
        <bw-text [block]="true">123 — פיתוח תוכנה (Software Development)</bw-text>
        <bw-text [block]="true">123 — Software Development (פיתוח תוכנה)</bw-text>
        <bw-text [block]="true">مرحبا بالعالم — Arabic RTL auto-detection</bw-text>
      </div>
    `,
  }),
};

export const InTableCells: Story = {
  render: () => ({
    props: {
      rows: [
        { code: '1', en: 'Other', he: 'אחר (1)' },
        { code: 'software_development', en: 'Software Development', he: 'פיתוח תוכנה' },
        { code: 'kids_activities', en: 'Kids Activities & Clubs', he: 'חוגים ופנאי לילדים' },
        { code: 'IL', en: 'Israel', he: 'ישראל' },
      ],
    },
    template: `
      <table style="width: 100%; max-width: 560px; border-collapse: collapse; font-size: 0.875rem; font-family: var(--bw-font-sans);">
        <thead>
          <tr style="border-bottom: 1px solid var(--bw-color-border-subtle); text-align: start;">
            <th style="padding: 0.5rem 0.75rem;">Code</th>
            <th style="padding: 0.5rem 0.75rem;">EN</th>
            <th style="padding: 0.5rem 0.75rem;">HE (auto)</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows; track row.code) {
            <tr style="border-bottom: 1px solid var(--bw-color-border-subtle);">
              <td style="padding: 0.5rem 0.75rem;">{{ row.code }}</td>
              <td style="padding: 0.5rem 0.75rem;"><bw-text>{{ row.en }}</bw-text></td>
              <td style="padding: 0.5rem 0.75rem;"><bw-text>{{ row.he }}</bw-text></td>
            </tr>
          }
        </tbody>
      </table>
    `,
  }),
};
