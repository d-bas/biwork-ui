import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { FileUploadItem } from '@biwork/core';
import { BwFileUploadComponent } from './file-upload.component';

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

const meta: Meta<BwFileUploadComponent> = {
  title: 'Fields/FileUpload',
  component: BwFileUploadComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwFileUploadComponent],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwFileUploadComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 30rem;">
        <bw-file-upload
          [variant]="variant"
          [size]="size"
          [label]="label"
          [optional]="optional"
          [accept]="accept"
          [maxSize]="maxSize"
          [multiple]="multiple"
          [disabled]="disabled"
        />
      </div>
    `,
  }),
};

export const WithStatuses: Story = {
  render: () => ({
    props: { items: DEMO_ITEMS, maxSize: 10 * 1024 * 1024 },
    template: `
      <div style="max-width: 30rem;">
        <bw-file-upload
          label="Supporting Documents"
          accept=".pdf,.png,.jpg"
          [maxSize]="maxSize"
          [files]="items"
        />
      </div>
    `,
  }),
};

export const CompactAndButton: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 30rem;">
        <bw-file-upload
          variant="compact"
          label="Inline dropzone"
          accept=".csv,.xlsx"
          buttonLabel="Browse"
        />
        <bw-file-upload
          variant="button"
          label="Avatar or logo"
          accept="image/*"
          [multiple]="false"
          buttonLabel="Upload image"
        />
      </div>
    `,
  }),
};
