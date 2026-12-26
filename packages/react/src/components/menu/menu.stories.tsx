import { useState, type MouseEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconBolt,
  IconCheck,
  IconCopy,
  IconEye,
  IconLink,
  IconPlus,
  IconSettings,
  IconTrash,
} from '@tabler/icons-react';
import type { VirtualAnchorPoint } from '@biwork/core';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { Menu, MenuDivider, MenuItem, MenuLabel, MenuSubmenu } from './menu.js';

const meta = {
  title: 'Navigation/Menu',
  component: Menu,
  tags: ['autodocs'],
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSubmenus: Story = {
  render: () => {
    const [lastAction, setLastAction] = useState('None');
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Menu
          trigger={
            <Button variant="secondary" startIcon={<Icon icon={IconSettings} />}>
              Field Actions
            </Button>
          }
        >
          <MenuLabel>Actions</MenuLabel>
          <MenuItem icon={<Icon icon={IconEye} />} onSelect={() => setLastAction('Preview')}>
            Preview
          </MenuItem>
          <MenuItem
            icon={<Icon icon={IconCopy} />}
            shortcut="Ctrl+D"
            onSelect={() => setLastAction('Duplicate')}
          >
            Duplicate
          </MenuItem>

          <MenuSubmenu label="Insert field" icon={<Icon icon={IconPlus} />}>
            <MenuItem onSelect={() => setLastAction('Insert Text Block')}>Text Block</MenuItem>
            <MenuItem onSelect={() => setLastAction('Insert Single Response')}>
              Single Response
            </MenuItem>
            <MenuSubmenu label="Advanced" icon={<Icon icon={IconBolt} />}>
              <MenuItem icon={<Icon icon={IconLink} />} onSelect={() => setLastAction('Linked Field')}>
                Linked Field
              </MenuItem>
              <MenuItem icon={<Icon icon={IconCheck} />} onSelect={() => setLastAction('Validation Rule')}>
                Validation Rule
              </MenuItem>
            </MenuSubmenu>
          </MenuSubmenu>

          <MenuSubmenu label="Export as" icon={<Icon icon={IconLink} />}>
            <MenuItem onSelect={() => setLastAction('Export JSON')}>JSON</MenuItem>
            <MenuItem onSelect={() => setLastAction('Export CSV')}>CSV</MenuItem>
            <MenuItem disabled>PDF (soon)</MenuItem>
          </MenuSubmenu>

          <MenuDivider />
          <MenuItem
            variant="danger"
            icon={<Icon icon={IconTrash} />}
            shortcut="Del"
            onSelect={() => setLastAction('Delete')}
          >
            Delete field
          </MenuItem>
        </Menu>

        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Last action: <strong>{lastAction}</strong>
        </span>
      </div>
    );
  },
};

export const ContextMenu: Story = {
  render: () => {
    const [point, setPoint] = useState<VirtualAnchorPoint | null>(null);
    const [open, setOpen] = useState(false);

    const handleContextMenu = (e: MouseEvent<HTMLDivElement>) => {
      e.preventDefault();
      setPoint({ x: e.clientX, y: e.clientY });
      setOpen(true);
    };

    return (
      <>
        <div
          onContextMenu={handleContextMenu}
          style={{
            padding: '2.5rem',
            borderRadius: 'var(--bw-radius-lg)',
            border: '1px dashed var(--bw-color-border)',
            backgroundColor: 'var(--bw-color-surface-subtle)',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: 'var(--bw-color-foreground-secondary)',
            userSelect: 'none',
          }}
        >
          Right-click anywhere in this area to open the context menu.
        </div>

        <Menu open={open} onOpenChange={setOpen} anchor={point}>
          <MenuItem icon={<Icon icon={IconCopy} />} shortcut="Ctrl+C">
            Copy
          </MenuItem>
          <MenuSubmenu label="Move to" icon={<Icon icon={IconLink} />}>
            <MenuItem>Questions</MenuItem>
            <MenuItem>Configuration</MenuItem>
          </MenuSubmenu>
          <MenuDivider />
          <MenuItem variant="danger" icon={<Icon icon={IconTrash} />}>
            Remove
          </MenuItem>
        </Menu>
      </>
    );
  },
};
