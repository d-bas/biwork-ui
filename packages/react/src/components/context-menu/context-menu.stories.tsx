import { useState } from 'react';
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
import { Icon } from '../icon/index.js';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuDivider,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSubmenu,
  ContextMenuTrigger,
} from './context-menu.js';

const meta = {
  title: 'Navigation/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [lastAction, setLastAction] = useState('None');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '30rem' }}>
        <ContextMenu>
          <ContextMenuTrigger
            tabIndex={0}
            style={{
              padding: '2.5rem 1.5rem',
              borderRadius: 'var(--bw-radius-lg)',
              border: '1px dashed var(--bw-color-border)',
              backgroundColor: 'var(--bw-color-surface-subtle)',
              textAlign: 'center',
              fontSize: '0.875rem',
              color: 'var(--bw-color-foreground-secondary)',
              userSelect: 'none',
            }}
          >
            Right-click anywhere here (or focus and press <strong>Shift+F10</strong>)
          </ContextMenuTrigger>

          <ContextMenuContent minWidth="13.5rem">
            <ContextMenuLabel>Field Actions</ContextMenuLabel>
            <ContextMenuItem
              icon={<Icon icon={IconEye} />}
              shortcut="Ctrl+P"
              onSelect={() => setLastAction('Preview')}
            >
              Preview
            </ContextMenuItem>
            <ContextMenuItem
              icon={<Icon icon={IconCopy} />}
              shortcut="Ctrl+D"
              onSelect={() => setLastAction('Duplicate')}
            >
              Duplicate
            </ContextMenuItem>
            <ContextMenuItem
              icon={<Icon icon={IconLink} />}
              onSelect={() => setLastAction('Copy Link')}
            >
              Copy Link
            </ContextMenuItem>

            <ContextMenuSubmenu label="Insert below" icon={<Icon icon={IconPlus} />}>
              <ContextMenuItem onSelect={() => setLastAction('Insert Text Block')}>
                Text Block
              </ContextMenuItem>
              <ContextMenuItem onSelect={() => setLastAction('Insert Single Response')}>
                Single Response
              </ContextMenuItem>
              <ContextMenuSubmenu label="Advanced" icon={<Icon icon={IconBolt} />}>
                <ContextMenuItem
                  icon={<Icon icon={IconCheck} />}
                  onSelect={() => setLastAction('Validation Rule')}
                >
                  Validation Rule
                </ContextMenuItem>
                <ContextMenuItem
                  icon={<Icon icon={IconSettings} />}
                  onSelect={() => setLastAction('Conditional Logic')}
                >
                  Conditional Logic
                </ContextMenuItem>
              </ContextMenuSubmenu>
            </ContextMenuSubmenu>

            <ContextMenuDivider />

            <ContextMenuItem
              variant="danger"
              icon={<Icon icon={IconTrash} />}
              shortcut="Del"
              onSelect={() => setLastAction('Delete')}
            >
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>

        <span style={{ fontSize: '0.8125rem', color: 'var(--bw-color-foreground-muted)' }}>
          Last action: <strong>{lastAction}</strong>
        </span>
      </div>
    );
  },
};
