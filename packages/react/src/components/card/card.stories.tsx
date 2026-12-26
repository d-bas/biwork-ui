import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconCheck,
  IconChevronDown,
  IconEye,
  IconLink,
  IconPlus,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { Card, CardBody, CardFooter, CardHeader } from './card.js';

const meta = {
  title: 'Layout/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    variant: 'default',
    clickable: false,
    selectable: false,
    disabled: false,
    bordered: true,
    scrollable: false,
    padding: 'md',
    elevation: 'sm',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'dialog', 'popover', 'dropdown', 'menu'],
    },
    padding: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg'],
    },
    elevation: {
      control: 'select',
      options: ['none', 'sm', 'md'],
    },
    state: {
      control: 'radio',
      options: ['open', 'closed'],
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 560 }}>
      <Card {...args}>
        <CardHeader
          start={<Icon icon={IconLink} color="var(--bw-color-primary)" />}
          end={
            <>
              <Button variant="secondary" size="sm" iconOnly aria-label="Settings">
                <Icon icon={IconSettings} />
              </Button>
              <Button variant="danger-outline" size="sm" iconOnly aria-label="Delete">
                <Icon icon={IconTrash} />
              </Button>
            </>
          }
          subtitle="Configure how this question behaves in your form."
        >
          Single Response
        </CardHeader>
        <CardBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <InputField label="Field Name" placeholder="Enter field name..." />
            <InputField
              label="Field Description"
              optional
              placeholder="Optional helper text..."
            />
          </div>
        </CardBody>
        <CardFooter subtle>
          <Button variant="link" startIcon={<Icon icon={IconPlus} />}>
            Add condition
          </Button>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <Button variant="primary" size="sm">
              Save
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  ),
};

export const HeaderSlots: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 560 }}>
      <Card>
        <CardHeader
          start={<Icon icon={IconChevronDown} />}
          end={
            <Button variant="secondary" size="sm" startIcon={<Icon icon={IconEye} />}>
              Preview Form
            </Button>
          }
        >
          Questions
        </CardHeader>
        <CardBody>Header with an icon before the title and a button after it.</CardBody>
      </Card>

      <Card>
        <CardHeader
          start={
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 'var(--bw-radius-md)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'var(--bw-color-primary-soft)',
                color: 'var(--bw-color-primary)',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              BW
            </div>
          }
          end={
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <span
                style={{
                  fontSize: 12,
                  padding: '0.1875rem 0.5rem',
                  borderRadius: 'var(--bw-radius-sm)',
                  backgroundColor: 'var(--bw-color-accent-soft)',
                  color: 'var(--bw-color-accent)',
                  fontWeight: 500,
                }}
              >
                Internal
              </span>
              <Button variant="secondary" size="sm" iconOnly aria-label="Settings">
                <Icon icon={IconSettings} />
              </Button>
            </div>
          }
          subtitle="Arbitrary container elements work in both start and end slots."
        >
          Custom Header Containers
        </CardHeader>
        <CardBody>Body content stays cleanly aligned with the header and footer.</CardBody>
      </Card>
    </div>
  ),
};

export const Clickable: Story = {
  render: () => {
    const [lastClicked, setLastClicked] = useState<string>('None');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 520 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <Card clickable onClick={() => setLastClicked('Single Response')}>
            <CardHeader divider={false} start={<Icon icon={IconCheck} color="var(--bw-color-primary)" />}>
              Single Response
            </CardHeader>
            <CardBody>Short or single-choice answer.</CardBody>
          </Card>
          <Card clickable onClick={() => setLastClicked('Text Block')}>
            <CardHeader divider={false} start={<Icon icon={IconLink} color="var(--bw-color-accent)" />}>
              Text Block
            </CardHeader>
            <CardBody>Rich formatted instruction text.</CardBody>
          </Card>
        </div>
        <div style={{ fontSize: 12, color: 'var(--bw-color-foreground-muted)' }}>
          Last clicked: <strong style={{ color: 'var(--bw-color-foreground)' }}>{lastClicked}</strong>
        </div>
      </div>
    );
  },
};

export const Selectable: Story = {
  render: () => {
    const [selectedId, setSelectedId] = useState<string | null>('quiz');
    const items = [
      { id: 'quiz', title: 'Eligibility Quiz', desc: 'Checks applicant eligibility criteria.' },
      { id: 'intake', title: 'Grant Intake Form', desc: 'Collects basic proposal metadata.' },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 520 }}>
        {items.map((item) => {
          const isSelected = selectedId === item.id;
          return (
            <Card
              key={item.id}
              selectable
              selected={isSelected}
              onSelectedChange={() => setSelectedId(isSelected ? null : item.id)}
            >
              <CardHeader
                start={
                  <Icon
                    icon={IconCheck}
                    color={isSelected ? 'var(--bw-color-primary)' : 'var(--bw-color-foreground-muted)'}
                  />
                }
                end={
                  <Button
                    variant="danger-outline"
                    size="sm"
                    iconOnly
                    aria-label={`Delete ${item.title}`}
                    onClick={() => alert(`Delete clicked for "${item.title}" (selection unchanged)`)}
                  >
                    <Icon icon={IconTrash} />
                  </Button>
                }
              >
                {item.title}
              </CardHeader>
              <CardBody>{item.desc}</CardBody>
              <CardFooter subtle>
                <span style={{ fontSize: 12, color: 'var(--bw-color-foreground-muted)' }}>
                  {isSelected ? 'Selected' : 'Click card to select'}
                </span>
                <span style={{ fontSize: 12, color: 'var(--bw-color-foreground-secondary)' }}>
                  ID: {item.id}
                </span>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    );
  },
};

export const DisabledAndElevations: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', maxWidth: 680 }}>
      <Card elevation="none">
        <CardHeader>Flat (none)</CardHeader>
        <CardBody>No drop shadow.</CardBody>
      </Card>
      <Card elevation="sm">
        <CardHeader>Subtle (sm)</CardHeader>
        <CardBody>Default concept card.</CardBody>
      </Card>
      <Card selectable disabled>
        <CardHeader>Disabled</CardHeader>
        <CardBody>Cannot be clicked or selected.</CardBody>
      </Card>
    </div>
  ),
};

export const OverlayDialog: Story = {
  render: () => (
    <div style={{ maxWidth: 460, maxHeight: 280, display: 'flex', flexDirection: 'column' }}>
      <Card
        variant="dialog"
        scrollable
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-dialog-title"
      >
        <CardHeader
          titleId="demo-dialog-title"
          subtitle="Header and footer stay pinned while body scrolls."
          closable
          onClose={() => alert('Dialog close clicked')}
        >
          Edit Field Settings
        </CardHeader>
        <CardBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <InputField label="Field Name" defaultValue="Eligibility Quiz" />
            <InputField label="Field Description" optional placeholder="Describe this field..." />
            <InputField label="Default Value" placeholder="Optional default..." />
            <InputField label="Validation Message" placeholder="Custom error message..." />
          </div>
        </CardBody>
        <CardFooter align="end" subtle>
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
          <Button variant="primary" size="sm">
            Save changes
          </Button>
        </CardFooter>
      </Card>
    </div>
  ),
};

export const OverlayPopoverAndMenu: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '1.5rem' }}>
      <div style={{ width: 280 }}>
        <Card variant="popover">
          <CardHeader divider={false} closable onClose={() => alert('Popover closed')}>
            Quick filter
          </CardHeader>
          <CardBody>
            <InputField size="sm" placeholder="Filter options..." />
          </CardBody>
          <CardFooter align="end" divider={false}>
            <Button variant="primary" size="sm">
              Apply
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div style={{ width: 220 }}>
        <Card variant="menu" role="menu" aria-label="Field actions">
          <Button variant="ghost" size="sm" fullWidth style={{ justifyContent: 'flex-start' }} startIcon={<Icon icon={IconEye} />}>
            Preview
          </Button>
          <Button variant="ghost" size="sm" fullWidth style={{ justifyContent: 'flex-start' }} startIcon={<Icon icon={IconSettings} />}>
            Configure
          </Button>
          <div style={{ height: 1, margin: '0.25rem 0', backgroundColor: 'var(--bw-color-border-subtle)' }} />
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            style={{ justifyContent: 'flex-start', color: 'var(--bw-color-danger)' }}
            startIcon={<Icon icon={IconTrash} />}
          >
            Delete
          </Button>
        </Card>
      </div>

      <div style={{ width: 260, maxHeight: 160, display: 'flex', flexDirection: 'column' }}>
        <Card variant="dropdown" scrollable padding="none">
          <CardBody>
            {['Single Response', 'Text Block', 'Multiple Choice', 'Date Picker', 'File Upload', 'Signature'].map(
              (item) => (
                <div
                  key={item}
                  style={{
                    padding: '0.5rem 0.75rem',
                    fontSize: 13,
                    borderBottom: '1px solid var(--bw-color-border-subtle)',
                  }}
                >
                  {item}
                </div>
              ),
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  ),
};

export const TailwindOverride: Story = {
  render: () => (
    <div style={{ maxWidth: 460 }}>
      <Card className="border-bw-primary/40 bg-bw-primary-soft/40">
        <CardHeader divider={false}>Tailwind-styled Card</CardHeader>
        <CardBody>Overridden cleanly with Tailwind utility classes and no !important.</CardBody>
      </Card>
    </div>
  ),
};
