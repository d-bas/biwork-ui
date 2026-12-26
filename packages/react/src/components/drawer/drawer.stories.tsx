import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { DrawerSide } from '@biwork/core';
import { Button } from '../button/index.js';
import { InputField } from '../input-field/index.js';
import { Switch } from '../switch/index.js';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from './drawer.js';

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  tags: ['autodocs'],
  args: {
    open: false,
    side: 'right',
    size: 'md',
    backdrop: 'dim',
  },
  argTypes: {
    side: {
      control: 'radio',
      options: ['right', 'left', 'top', 'bottom'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
    },
    backdrop: {
      control: 'select',
      options: ['none', 'dim', 'glass', 'dim-glass'],
    },
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="primary" onClick={() => setOpen(true)}>
          Open Drawer
        </Button>
        <Drawer {...args} open={open} onOpenChange={setOpen}>
          <DrawerHeader subtitle="Edit field configuration">Field Settings</DrawerHeader>
          <DrawerBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <InputField label="Field Name" defaultValue="Eligibility Quiz" />
              <InputField label="Description" optional placeholder="Short description..." />
              <Switch label="Required field" defaultChecked />
              <Switch label="Private" description="Require authentication to view." />
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              Save changes
            </Button>
          </DrawerFooter>
        </Drawer>
      </>
    );
  },
};

export const AllSides: Story = {
  render: () => {
    const [side, setSide] = useState<DrawerSide | null>(null);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {(['left', 'right', 'top', 'bottom'] as const).map((s) => (
          <Button key={s} variant="secondary" onClick={() => setSide(s)}>
            Open {s}
          </Button>
        ))}

        <Drawer
          open={side !== null}
          onOpenChange={(next) => {
            if (!next) setSide(null);
          }}
          side={side ?? 'right'}
          size="sm"
          backdrop="dim-glass"
        >
          <DrawerHeader>Drawer ({side})</DrawerHeader>
          <DrawerBody>
            Docked flush to the <strong>{side}</strong> viewport edge with a dim-glass backdrop.
          </DrawerBody>
          <DrawerFooter>
            <Button variant="primary" onClick={() => setSide(null)}>
              Done
            </Button>
          </DrawerFooter>
        </Drawer>
      </div>
    );
  },
};
