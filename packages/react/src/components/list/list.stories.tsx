import { Fragment, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconBolt,
  IconCheck,
  IconCopy,
  IconEye,
  IconLink,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import { Avatar } from '../avatar/index.js';
import { Button } from '../button/index.js';
import { CheckboxField } from '../checkbox-field/index.js';
import { Icon } from '../icon/index.js';
import { Switch } from '../switch/index.js';
import {
  List,
  ListDivider,
  ListItem,
  ListStickyHeader,
  ListVerticalDivider,
} from './list.js';

const meta = {
  title: 'Data Display/List',
  component: List,
  tags: ['autodocs'],
  args: {
    variant: 'bordered',
    size: 'md',
    dividers: true,
    verticalDividers: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'bordered', 'plain'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ControlsAndSlots: Story = {
  render: (args) => {
    const [checked, setChecked] = useState(true);
    const [enabled, setEnabled] = useState(true);
    const [radio, setRadio] = useState<'a' | 'b'>('a');
    return (
      <div style={{ maxWidth: 440 }}>
        <List {...args}>
          <ListItem
            start={<CheckboxField checked={checked} onChange={setChecked} />}
            title="Require approval"
            description="Reviewer must sign off before publishing"
            end={
              <Button size="sm" variant="ghost" iconOnly aria-label="Settings">
                <Icon icon={IconSettings} />
              </Button>
            }
          />
          <ListItem
            start={<Icon icon={IconBolt} />}
            title="Automations"
            description="Trigger webhooks on submit"
            end={<Switch checked={enabled} onChange={setEnabled} onText="On" offText="Off" />}
          />
          <ListDivider inset />
          <ListItem
            start={
              <input
                type="radio"
                name="list-radio"
                checked={radio === 'a'}
                onChange={() => setRadio('a')}
                aria-label="Option A"
              />
            }
            title="Public access"
            selected={radio === 'a'}
            clickable
            onClick={() => setRadio('a')}
            end={<Icon icon={IconEye} />}
          />
          <ListItem
            start={
              <input
                type="radio"
                name="list-radio"
                checked={radio === 'b'}
                onChange={() => setRadio('b')}
                aria-label="Option B"
              />
            }
            title="Private access"
            selected={radio === 'b'}
            clickable
            onClick={() => setRadio('b')}
            end={
              <Button size="sm" variant="danger-outline" iconOnly aria-label="Delete">
                <Icon icon={IconTrash} />
              </Button>
            }
          />
        </List>
      </div>
    );
  },
};

export const CollapsibleNestedList: Story = {
  render: () => (
    <div style={{ maxWidth: 440 }}>
      <List variant="bordered" dividers>
        <ListItem
          start={<Icon icon={IconSettings} />}
          title="Form Configuration"
          description="General settings & permissions"
          defaultExpanded
          nested={
            <List variant="plain" dividers>
              <ListItem
                start={<Icon icon={IconEye} />}
                title="Preview Mode"
                clickable
                end={<Icon icon={IconCheck} />}
              />
              <ListItem
                start={<Icon icon={IconLink} />}
                title="Shareable Links"
                nested={
                  <List variant="plain">
                    <ListItem title="Public link" clickable end={<Icon icon={IconCopy} />} />
                    <ListItem title="Internal link" clickable end={<Icon icon={IconCopy} />} />
                  </List>
                }
              />
            </List>
          }
        />
        <ListItem
          start={<Icon icon={IconBolt} />}
          title="Conditional Logic"
          description="Rules for showing or hiding fields"
          nested={
            <List variant="plain" dividers>
              <ListItem title="When Single Response equals Yes" clickable />
              <ListItem title="Show Text Block" clickable />
            </List>
          }
        />
      </List>
    </div>
  ),
};

export const StickySections: Story = {
  render: () => {
    const sections = [
      { title: 'General', items: ['Quiz Name', 'Description', 'Category', 'Language'] },
      { title: 'Permissions', items: ['Public View', 'Authenticated Only', 'Admin Edit', 'Export PDF'] },
      { title: 'Notifications', items: ['Email Digest', 'Slack Webhook', 'SMS Alerts', 'Daily Report'] },
      { title: 'Integrations', items: ['CRM Sync', 'Analytics', 'Zapier', 'Custom API'] },
    ];

    return (
      <div style={{ maxWidth: 400 }}>
        <List variant="bordered" maxHeight={260}>
          {sections.map((section) => (
            <Fragment key={section.title}>
              <ListStickyHeader end={<span style={{ fontSize: '0.6875rem' }}>{section.items.length}</span>}>
                {section.title}
              </ListStickyHeader>
              {section.items.map((item) => (
                <ListItem key={item} title={item} clickable divider />
              ))}
            </Fragment>
          ))}
        </List>
      </div>
    );
  },
};

export const VerticalDividers: Story = {
  render: () => (
    <div style={{ maxWidth: 460, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <List variant="bordered" dividers verticalDividers>
        <ListItem
          start={<CheckboxField defaultChecked />}
          title="Eligibility Quiz"
          description="Updated 2 minutes ago"
          end={<Button size="sm" variant="ghost" iconOnly aria-label="Copy"><Icon icon={IconCopy} /></Button>}
        />
        <ListItem
          start={<CheckboxField />}
          title="College Intake Form"
          description="Draft · 6 fields"
          end={<Button size="sm" variant="ghost" iconOnly aria-label="Settings"><Icon icon={IconSettings} /></Button>}
        />
        <ListItem
          start={<Icon icon={IconLink} />}
          title="External Webhook"
          end={<Switch defaultChecked size="sm" />}
        />
      </List>

      <List variant="bordered">
        <ListItem
          start={<Icon icon={IconBolt} />}
          end={
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', height: '100%' }}>
              <ListVerticalDivider />
              <span style={{ fontSize: '0.75rem', color: 'var(--bw-color-foreground-muted)' }}>Ctrl+K</span>
              <ListVerticalDivider />
              <Icon icon={IconSettings} />
            </div>
          }
        >
          Inline vertical dividers inside end slot
        </ListItem>
      </List>
    </div>
  ),
};

export const WithAvatars: Story = {
  render: () => (
    <div style={{ maxWidth: 440 }}>
      <List variant="bordered" dividers>
        <ListItem
          start={<Avatar name="Alice Johnson" status="online" color="primary" />}
          title="Alice Johnson"
          description="Product Designer · Online"
          clickable
          end={<Button size="sm" variant="ghost" iconOnly aria-label="Settings"><Icon icon={IconSettings} /></Button>}
        />
        <ListItem
          start={<Avatar name="Daniel Levi" status="away" color="success" />}
          title="Daniel Levi"
          description="Frontend Engineer · Away"
          clickable
          end={<Switch size="sm" defaultChecked />}
        />
        <ListItem
          start={<Avatar name="Maria Kim" status="busy" color="error" shape="rounded" />}
          title="Maria Kim"
          description="QA Lead · In a meeting"
          clickable
          end={<CheckboxField defaultChecked />}
        />
        <ListItem
          start={<Avatar name="David Chen" status="offline" color="neutral" />}
          title="David Chen"
          description="Reviewer · Offline"
          clickable
          end={<Icon icon={IconEye} />}
        />
      </List>
    </div>
  ),
};
