import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconSearch, IconTrash } from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { ElementsGroup } from './elements-group.js';

const meta = {
  title: 'Actions/ElementsGroup',
  component: ElementsGroup,
  tags: ['autodocs'],
  args: {
    orientation: 'horizontal',
    fullWidth: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
  },
} satisfies Meta<typeof ElementsGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InputWithButton: Story = {
  render: (args) => (
    <div style={{ maxWidth: 460 }}>
      <ElementsGroup {...args} fullWidth>
        <InputField prefix={<Icon icon={IconSearch} />} placeholder="Search questions..." />
        <Button variant="primary">Search</Button>
      </ElementsGroup>
    </div>
  ),
};

export const MultipleInputs: Story = {
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <ElementsGroup {...args} fullWidth>
        <InputField placeholder="Field key" defaultValue="single_response" />
        <InputField placeholder="Operator" defaultValue="equals" />
        <InputField placeholder="Value" />
      </ElementsGroup>
    </div>
  ),
};

export const InputWithMultipleButtons: Story = {
  render: (args) => (
    <div style={{ maxWidth: 480 }}>
      <ElementsGroup {...args} fullWidth>
        <Button variant="secondary">https://</Button>
        <InputField placeholder="biwork.dev/forms/quiz" />
        <Button variant="secondary">Copy</Button>
        <Button variant="danger-outline" iconOnly aria-label="Remove URL">
          <Icon icon={IconTrash} />
        </Button>
      </ElementsGroup>
    </div>
  ),
};

export const ToolbarButtons: Story = {
  render: () => (
    <ElementsGroup aria-label="Text formatting">
      <Button size="sm" iconOnly aria-label="Bold">
        <strong>B</strong>
      </Button>
      <Button size="sm" iconOnly aria-label="Underline">
        <u>U</u>
      </Button>
      <Button size="sm" iconOnly aria-label="Italic">
        <em>i</em>
      </Button>
      <Button size="sm" iconOnly aria-label="Strikethrough">
        <s>S</s>
      </Button>
      <Button size="sm" iconOnly aria-label="Code">
        {'</>'}
      </Button>
      <Button size="sm">H1</Button>
      <Button size="sm">H2</Button>
    </ElementsGroup>
  ),
};

export const VerticalGroup: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ElementsGroup orientation="vertical" fullWidth>
        <InputField placeholder="First name" />
        <InputField placeholder="Last name" />
        <InputField placeholder="Email address" type="email" />
        <Button variant="primary">Create contact</Button>
      </ElementsGroup>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 440 }}>
      <ElementsGroup fullWidth>
        <InputField size="sm" placeholder="Small input" />
        <Button size="sm">Apply</Button>
      </ElementsGroup>
      <ElementsGroup fullWidth>
        <InputField size="md" placeholder="Medium input" />
        <Button size="md">Apply</Button>
      </ElementsGroup>
      <ElementsGroup fullWidth>
        <InputField size="lg" placeholder="Large input" />
        <Button size="lg">Apply</Button>
      </ElementsGroup>
    </div>
  ),
};

export const TailwindOverride: Story = {
  render: () => (
    <div style={{ maxWidth: 460 }}>
      <ElementsGroup fullWidth className="shadow-md">
        <InputField placeholder="Enter invite email..." />
        <Button
          variant="primary"
          className="bg-bw-accent border-bw-accent hover:opacity-90 px-5"
        >
          Invite
        </Button>
      </ElementsGroup>
    </div>
  ),
};
