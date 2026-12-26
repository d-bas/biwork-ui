import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconAlertCircle, IconSettings, IconTrash } from '@tabler/icons-react';
import type { DialogSize } from '@biwork/core';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from './dialog.js';

const meta = {
  title: 'Overlays/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: {
    open: false,
    size: 'md',
    position: 'center',
    backdrop: 'dim',
    scrollable: true,
    closeOnBackdropClick: true,
    closeOnEscape: true,
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
    },
    backdrop: {
      control: 'select',
      options: ['dim', 'glass', 'dim-glass', 'none'],
    },
    position: {
      control: 'select',
      options: ['center', 'top', 'bottom', 'left', 'right'],
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="primary" startIcon={<Icon icon={IconSettings} />} onClick={() => setOpen(true)}>
          Open Dialog
        </Button>
        <Dialog {...args} open={open} onOpenChange={setOpen}>
          <DialogHeader
            start={<Icon icon={IconSettings} color="var(--bw-color-primary)" />}
            subtitle="Configure quiz metadata and visibility."
          >
            Edit Quiz Settings
          </DialogHeader>
          <DialogBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <InputField
                label="Eligibility Quiz Name"
                defaultValue="HCPF Eligibility Quiz"
                data-autofocus
              />
              <InputField
                label="Field Description"
                optional
                placeholder="Describe how this field is used..."
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
              Save changes
            </Button>
          </DialogFooter>
        </Dialog>
      </>
    );
  },
};

export const ConfirmDelete: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="danger-outline" startIcon={<Icon icon={IconTrash} />} onClick={() => setOpen(true)}>
          Delete field
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          size="sm"
          role="alertdialog"
          backdrop="dim-glass"
          closeOnBackdropClick={false}
        >
          <DialogHeader start={<Icon icon={IconAlertCircle} color="var(--bw-color-danger)" />}>
            Delete this field?
          </DialogHeader>
          <DialogBody>
            This will remove <strong>Single Response</strong> and any conditional rules referencing
            it. This action cannot be undone.
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)} data-autofocus>
              Keep field
            </Button>
            <Button variant="danger" size="sm" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </DialogFooter>
        </Dialog>
      </>
    );
  },
};

export const Sizes: Story = {
  render: () => {
    const [size, setSize] = useState<DialogSize | null>(null);
    const sizes: DialogSize[] = ['sm', 'md', 'lg', 'xl', 'full'];
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {sizes.map((s) => (
          <Button key={s} variant="secondary" onClick={() => setSize(s)}>
            Size: {s}
          </Button>
        ))}
        <Dialog open={size !== null} onOpenChange={(v) => !v && setSize(null)} size={size ?? 'md'}>
          <DialogHeader subtitle={`Width preset: ${size}`}>Modal Dialog ({size})</DialogHeader>
          <DialogBody>
            Dialog width adapts smoothly to smaller viewports using CSS <code>min()</code>.
          </DialogBody>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setSize(null)}>
              Close
            </Button>
          </DialogFooter>
        </Dialog>
      </div>
    );
  },
};

export const ScrollableLongContent: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open Scrollable Dialog
        </Button>
        <Dialog open={open} onOpenChange={setOpen} size="md" backdrop="glass">
          <DialogHeader subtitle="Header and footer stay pinned while body scrolls.">
            Terms &amp; Form Policies
          </DialogHeader>
          <DialogBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Array.from({ length: 14 }, (_, i) => (
                <p key={i} style={{ margin: 0 }}>
                  <strong>Section {i + 1}.</strong> Applicants must review and acknowledge all
                  eligibility requirements before submitting their grant proposal intake form.
                </p>
              ))}
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Decline
            </Button>
            <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
              Accept
            </Button>
          </DialogFooter>
        </Dialog>
      </>
    );
  },
};

export const StackedDialogs: Story = {
  render: () => {
    const [outerOpen, setOuterOpen] = useState(false);
    const [innerOpen, setInnerOpen] = useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOuterOpen(true)}>
          Open Parent Dialog
        </Button>
        <Dialog open={outerOpen} onOpenChange={setOuterOpen} size="md">
          <DialogHeader subtitle="Press Escape inside the nested dialog — only the top one closes.">
            Parent Dialog
          </DialogHeader>
          <DialogBody>
            <Button variant="danger-outline" size="sm" onClick={() => setInnerOpen(true)}>
              Open Nested Confirm
            </Button>
          </DialogBody>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setOuterOpen(false)}>
              Done
            </Button>
          </DialogFooter>
        </Dialog>

        <Dialog open={innerOpen} onOpenChange={setInnerOpen} size="sm" role="alertdialog">
          <DialogHeader>Nested Confirmation</DialogHeader>
          <DialogBody>Pressing Escape closes only this dialog, leaving the parent open.</DialogBody>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setInnerOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={() => setInnerOpen(false)}>
              Confirm
            </Button>
          </DialogFooter>
        </Dialog>
      </>
    );
  },
};
