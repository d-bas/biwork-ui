import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FileUploadItem } from '@biwork/core';
import { FileUpload } from './file-upload.js';

function makeDemoFile(name: string, sizeBytes: number, type: string): File {
  const file = new File(['demo'], name, { type });
  Object.defineProperty(file, 'size', { value: sizeBytes });
  return file;
}

const DEMO_ITEMS: FileUploadItem[] = [
  {
    id: 'demo-1',
    file: makeDemoFile('proposal-summary.pdf', 1_480_000, 'application/pdf'),
    status: 'success',
    progress: 100,
  },
  {
    id: 'demo-2',
    file: makeDemoFile('campus-map.png', 620_000, 'image/png'),
    status: 'uploading',
    progress: 64,
  },
  {
    id: 'demo-3',
    file: makeDemoFile('archive-old.zip', 24_000_000, 'application/zip'),
    status: 'error',
    error: 'File exceeds the 10 MB upload limit.',
  },
];

const meta = {
  title: 'Fields/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],
  args: {
    variant: 'dropzone',
    size: 'md',
    label: 'Attachments',
    optional: true,
    accept: '.pdf,.png,.jpg',
    maxSize: 10 * 1024 * 1024,
    multiple: true,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: ['dropzone', 'compact', 'button'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: '30rem' }}>
      <FileUpload {...args} />
    </div>
  ),
};

export const WithStatuses: Story = {
  render: () => (
    <div style={{ maxWidth: '30rem' }}>
      <FileUpload
        label="Supporting Documents"
        accept=".pdf,.png,.jpg"
        maxSize={10 * 1024 * 1024}
        defaultFiles={DEMO_ITEMS}
      />
    </div>
  ),
};

export const CompactAndButton: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '30rem' }}>
      <FileUpload
        variant="compact"
        label="Inline dropzone"
        accept=".csv,.xlsx"
        buttonLabel="Browse"
      />
      <FileUpload
        variant="button"
        label="Avatar or logo"
        accept="image/*"
        multiple={false}
        buttonLabel="Upload image"
      />
    </div>
  ),
};
