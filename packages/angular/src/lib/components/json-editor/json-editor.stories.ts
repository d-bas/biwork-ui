import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwJsonEditorComponent } from './json-editor.component';

const SAMPLE_JSON = JSON.stringify(
  {
    name: 'BiWork UI',
    version: '1.0.0',
    stable: true,
    deprecated: null,
    frameworks: ['react', 'angular'],
    stats: {
      components: 45,
      tokens: 120,
      themes: ['light', 'dark'],
    },
  },
  null,
  2,
);

const meta: Meta<BwJsonEditorComponent> = {
  title: 'Fields/JsonEditor',
  component: BwJsonEditorComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwJsonEditorComponent],
    }),
  ],
  args: {
    label: 'Configuration JSON',
    helperText: 'Supports Tab indentation, live validation, Format, Minify, and Tree viewer.',
    mode: 'code',
    readOnly: false,
    showLineNumbers: true,
    value: SAMPLE_JSON,
  },
  argTypes: {
    mode: { control: 'select', options: ['code', 'tree'] },
  },
};

export default meta;
type Story = StoryObj<BwJsonEditorComponent>;

export const Editor: Story = {};

export const TreeViewer: Story = {
  args: {
    label: 'JSON Tree Viewer (read-only)',
    mode: 'tree',
    readOnly: true,
    defaultExpandDepth: 2,
    value: SAMPLE_JSON,
  },
};

export const HighlightedCodeViewer: Story = {
  args: {
    label: 'Syntax-Highlighted Viewer (read-only)',
    mode: 'code',
    readOnly: true,
    value: SAMPLE_JSON,
  },
};
