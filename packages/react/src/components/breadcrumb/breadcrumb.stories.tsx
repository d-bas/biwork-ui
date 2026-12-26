import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconEye, IconSettings } from '@tabler/icons-react';
import { Icon } from '../icon/index.js';
import { Breadcrumb, BreadcrumbItem } from './breadcrumb.js';

const meta = {
  title: 'Navigation/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
  args: {
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Breadcrumb {...args}>
      <BreadcrumbItem href="#home" onClick={(e) => e.preventDefault()} icon={<Icon icon={IconSettings} />}>
        Workspace
      </BreadcrumbItem>
      <BreadcrumbItem href="#forms" onClick={(e) => e.preventDefault()}>
        Forms
      </BreadcrumbItem>
      <BreadcrumbItem current icon={<Icon icon={IconEye} />}>
        Eligibility Quiz
      </BreadcrumbItem>
    </Breadcrumb>
  ),
};

export const CustomSeparatorAndCollapsed: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Breadcrumb separator="/">
        <BreadcrumbItem onClick={() => undefined}>Home</BreadcrumbItem>
        <BreadcrumbItem onClick={() => undefined}>Grants</BreadcrumbItem>
        <BreadcrumbItem current>Proposal 2026</BreadcrumbItem>
      </Breadcrumb>

      <Breadcrumb maxItems={3}>
        <BreadcrumbItem onClick={() => undefined}>Workspace</BreadcrumbItem>
        <BreadcrumbItem onClick={() => undefined}>Programs</BreadcrumbItem>
        <BreadcrumbItem onClick={() => undefined}>Education</BreadcrumbItem>
        <BreadcrumbItem onClick={() => undefined}>Forms</BreadcrumbItem>
        <BreadcrumbItem current>Eligibility Quiz</BreadcrumbItem>
      </Breadcrumb>
    </div>
  ),
};
