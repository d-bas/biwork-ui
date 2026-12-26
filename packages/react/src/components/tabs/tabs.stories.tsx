import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconBolt, IconEye, IconLink, IconSettings } from '@tabler/icons-react';
import { Badge } from '../badge/index.js';
import { Icon } from '../icon/index.js';
import { Tab, TabList, TabPanel, Tabs } from './tabs.js';

const meta = {
  title: 'Layout/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    defaultValue: 'questions',
    orientation: 'horizontal',
    variant: 'underline',
    size: 'md',
    fullWidth: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
    variant: {
      control: 'select',
      options: ['underline', 'pill', 'segmented'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabList>
        <Tab value="questions" icon={<Icon icon={IconEye} />}>
          Questions
        </Tab>
        <Tab value="logic" icon={<Icon icon={IconBolt} />} end={<Badge size="sm">3</Badge>}>
          Logic
        </Tab>
        <Tab value="linking" icon={<Icon icon={IconLink} />}>
          Linking
        </Tab>
        <Tab value="settings" icon={<Icon icon={IconSettings} />}>
          Settings
        </Tab>
      </TabList>
      <TabPanel value="questions">Build form fields and preview layout.</TabPanel>
      <TabPanel value="logic">Configure conditional visibility rules.</TabPanel>
      <TabPanel value="linking">Map answers to proposal records.</TabPanel>
      <TabPanel value="settings">Authentication, limits, and notifications.</TabPanel>
    </Tabs>
  ),
};

export const ScrollableHorizontal: Story = {
  render: () => {
    const items = Array.from({ length: 14 }, (_, i) => ({
      value: `tab-${i + 1}`,
      label: `Section ${i + 1}`,
    }));
    return (
      <div style={{ maxWidth: 460 }}>
        <Tabs defaultValue="tab-1" variant="pill">
          <TabList>
            {items.map((item) => (
              <Tab key={item.value} value={item.value} icon={<Icon icon={IconSettings} />}>
                {item.label}
              </Tab>
            ))}
          </TabList>
          {items.map((item) => (
            <TabPanel key={item.value} value={item.value}>
              Content for <strong>{item.label}</strong>
            </TabPanel>
          ))}
        </Tabs>
      </div>
    );
  },
};

export const VerticalAndSegmented: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Tabs orientation="vertical" defaultValue="general" variant="underline">
        <TabList maxHeight={170}>
          <Tab value="general" icon={<Icon icon={IconSettings} />}>
            General
          </Tab>
          <Tab value="logic" icon={<Icon icon={IconBolt} />}>
            Conditional Logic
          </Tab>
          <Tab value="links" icon={<Icon icon={IconLink} />}>
            Linking
          </Tab>
          <Tab value="preview" icon={<Icon icon={IconEye} />}>
            Preview
          </Tab>
          <Tab value="disabled" disabled>
            Locked
          </Tab>
        </TabList>
        <TabPanel value="general">General workspace configuration.</TabPanel>
        <TabPanel value="logic">Conditional branching rules.</TabPanel>
        <TabPanel value="links">External data source linking.</TabPanel>
        <TabPanel value="preview">Live grantee preview.</TabPanel>
      </Tabs>

      <div style={{ maxWidth: 420 }}>
        <Tabs defaultValue="day" variant="segmented" fullWidth size="sm">
          <TabList>
            <Tab value="day">Day</Tab>
            <Tab value="week">Week</Tab>
            <Tab value="month">Month</Tab>
          </TabList>
          <TabPanel value="day">Daily analytics summary.</TabPanel>
          <TabPanel value="week">Weekly analytics summary.</TabPanel>
          <TabPanel value="month">Monthly analytics summary.</TabPanel>
        </Tabs>
      </div>
    </div>
  ),
};
