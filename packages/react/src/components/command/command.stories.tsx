import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconBolt,
  IconCopy,
  IconEye,
  IconLink,
  IconPlus,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { KbdGroup } from '../kbd/index.js';
import { Popover } from '../popover/index.js';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from './command.js';

const meta = {
  title: 'Navigation/Command',
  component: Command,
  tags: ['autodocs'],
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

function SampleItems({ onPick }: { onPick: (label: string) => void }) {
  return (
    <>
      <CommandInput placeholder="Search commands or fields..." />
      <CommandList>
        <CommandEmpty>No matching commands found.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem
            icon={<Icon icon={IconEye} />}
            description="Open interactive form preview"
            shortcut="Ctrl+P"
            keywords={['open', 'view']}
            onSelect={() => onPick('Preview Form')}
          >
            Preview Form
          </CommandItem>
          <CommandItem
            icon={<Icon icon={IconPlus} />}
            shortcut="Ctrl+N"
            keywords={['create', 'new', 'text']}
            onSelect={() => onPick('Add Text Block')}
          >
            Add Text Block
          </CommandItem>
          <CommandItem
            icon={<Icon icon={IconCopy} />}
            shortcut="Ctrl+D"
            keywords={['clone']}
            onSelect={() => onPick('Duplicate Field')}
          >
            Duplicate Field
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Navigation">
          <CommandItem
            icon={<Icon icon={IconSettings} />}
            shortcut="G+S"
            onSelect={() => onPick('Settings')}
          >
            Settings
          </CommandItem>
          <CommandItem
            icon={<Icon icon={IconLink} />}
            onSelect={() => onPick('Copy Share Link')}
          >
            Copy Share Link
          </CommandItem>
          <CommandItem
            icon={<Icon icon={IconBolt} />}
            disabled
          >
            Run Automation (Pro)
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Danger Zone">
          <CommandItem
            variant="danger"
            icon={<Icon icon={IconTrash} />}
            shortcut="Del"
            onSelect={() => onPick('Delete Form')}
          >
            Delete Form
          </CommandItem>
        </CommandGroup>
      </CommandList>
      <CommandFooter />
    </>
  );
}

export const Inline: Story = {
  render: () => {
    const [last, setLast] = useState('None');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '30rem' }}>
        <div
          style={{
            border: '1px solid var(--bw-color-border)',
            borderRadius: 'var(--bw-radius-lg)',
            boxShadow: 'var(--bw-shadow-popover)',
            overflow: 'hidden',
          }}
        >
          <Command>
            <SampleItems onPick={setLast} />
          </Command>
        </div>
        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Last executed: <strong>{last}</strong>
        </span>
      </div>
    );
  },
};

export const DialogPalette: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [last, setLast] = useState('None');

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <Button
          variant="secondary"
          endIcon={<KbdGroup shortcut="Ctrl+K" size="xs" variant="subtle" />}
          onClick={() => setOpen(true)}
        >
          Open Command Palette
        </Button>

        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Last executed: <strong>{last}</strong>
        </span>

        <CommandDialog open={open} onOpenChange={setOpen} bindGlobalShortcut>
          <SampleItems onPick={setLast} />
        </CommandDialog>
      </div>
    );
  },
};

export const InPopover: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [last, setLast] = useState('None');

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Popover
          open={open}
          onOpenChange={setOpen}
          placement="bottom-start"
          padding="none"
          width="22rem"
          trigger={
            <Button variant="secondary" startIcon={<Icon icon={IconBolt} />}>
              Quick Command
            </Button>
          }
        >
          <Command onExecute={() => setOpen(false)}>
            <SampleItems onPick={setLast} />
          </Command>
        </Popover>

        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Last executed: <strong>{last}</strong>
        </span>
      </div>
    );
  },
};
