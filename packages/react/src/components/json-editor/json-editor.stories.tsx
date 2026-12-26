import type { Meta, StoryObj } from '@storybook/react-vite';
import { JsonEditor } from './json-editor.js';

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

const meta = {
  title: 'Fields/JsonEditor',
  component: JsonEditor,
  tags: ['autodocs'],
  args: {
    label: 'Configuration JSON',
    helperText: 'Supports Tab indentation, live validation, Format, Minify, and Tree viewer.',
    defaultMode: 'code',
    readOnly: false,
    showLineNumbers: true,
    defaultValue: SAMPLE_JSON,
  },
  argTypes: {
    defaultMode: { control: 'select', options: ['code', 'tree'] },
  },
} satisfies Meta<typeof JsonEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editor: Story = {};

export const TreeViewer: Story = {
  args: {
    label: 'JSON Tree Viewer (read-only)',
    defaultMode: 'tree',
    readOnly: true,
    defaultExpandDepth: 2,
    defaultValue: SAMPLE_JSON,
  },
};

export const HighlightedCodeViewer: Story = {
  args: {
    label: 'Syntax-Highlighted Viewer (read-only)',
    defaultMode: 'code',
    readOnly: true,
    defaultValue: SAMPLE_JSON,
  },
};
