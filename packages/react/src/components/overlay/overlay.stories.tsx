import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconChevronDown, IconEye, IconSettings, IconTrash } from '@tabler/icons-react';
import type { OverlayBackdrop, OverlayPlacement, OverlayPosition } from '@biwork/core';
import { Button } from '../button/index.js';
import { Card, CardBody, CardFooter, CardHeader } from '../card/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { Overlay } from './overlay.js';

const meta = {
  title: 'Overlays/Overlay',
  component: Overlay,
  tags: ['autodocs'],
  args: {
    open: false,
    position: 'center',
    backdrop: 'dim',
    closeOnBackdropClick: true,
    closeOnEscape: true,
  },
} satisfies Meta<typeof Overlay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ModalWithBackdrops: Story = {
  render: () => {
    const [active, setActive] = useState<OverlayBackdrop | null>(null);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        {(['none', 'dim', 'glass', 'dim-glass'] as OverlayBackdrop[]).map((mode) => (
          <Button key={mode} variant="secondary" onClick={() => setActive(mode)}>
            Backdrop: {mode}
          </Button>
        ))}

        <Overlay
          open={active !== null}
          onOpenChange={(next) => !next && setActive(null)}
          position="center"
          backdrop={active ?? 'dim'}
        >
          <div style={{ width: 440, maxWidth: '100%' }}>
            <Card variant="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
              <CardHeader
                titleId="modal-title"
                subtitle={`Backdrop mode: ${active}`}
                closable
                onClose={() => setActive(null)}
              >
                Edit Field Configuration
              </CardHeader>
              <CardBody>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  <InputField label="Eligibility Quiz Name" defaultValue="HCPF Eligibility Quiz" />
                  <InputField label="Field Description" optional placeholder="Describe usage..." />
                </div>
              </CardBody>
              <CardFooter align="end" subtle>
                <Button variant="ghost" size="sm" onClick={() => setActive(null)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={() => setActive(null)}>
                  Save
                </Button>
              </CardFooter>
            </Card>
          </div>
        </Overlay>
      </div>
    );
  },
};

export const ViewportPositions: Story = {
  render: () => {
    const [pos, setPos] = useState<OverlayPosition | null>(null);
    const positions: OverlayPosition[] = [
      'top-left',
      'top',
      'top-right',
      'left',
      'center',
      'right',
      'bottom-left',
      'bottom',
      'bottom-right',
    ];
    const isSideDrawer = pos === 'left' || pos === 'right';

    return (
      <div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(110px, 140px))',
            gap: '0.5rem',
          }}
        >
          {positions.map((p) => (
            <Button key={p} variant="secondary" size="sm" onClick={() => setPos(p)}>
              {p}
            </Button>
          ))}
        </div>

        <Overlay
          open={pos !== null}
          onOpenChange={(next) => !next && setPos(null)}
          position={pos ?? 'center'}
          backdrop="dim-glass"
        >
          <div style={{ width: isSideDrawer ? 360 : 380, maxWidth: '100%' }}>
            <Card variant="dialog" scrollable>
              <CardHeader
                subtitle={isSideDrawer ? 'Pinned flush drawer panel' : `Position: ${pos}`}
                closable
                onClose={() => setPos(null)}
              >
                {isSideDrawer ? 'Side Panel' : 'Positioned Overlay'}
              </CardHeader>
              <CardBody>
                <p style={{ margin: 0 }}>
                  Rendered via <code>Overlay</code> with <code>position=&quot;{pos}&quot;</code>.
                  Press Escape or click outside to close.
                </p>
              </CardBody>
              <CardFooter align="end" subtle>
                <Button variant="primary" size="sm" onClick={() => setPos(null)}>
                  Done
                </Button>
              </CardFooter>
            </Card>
          </div>
        </Overlay>
      </div>
    );
  },
};

export const AnchoredPlacements: Story = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const [placement, setPlacement] = useState<OverlayPlacement | null>(null);
    const placements: OverlayPlacement[] = [
      'top-start',
      'top',
      'top-end',
      'right-start',
      'right',
      'right-end',
      'bottom-end',
      'bottom',
      'bottom-start',
      'left-end',
      'left',
      'left-start',
    ];

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          padding: '4.5rem 2rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.375rem', maxWidth: 520 }}>
          {placements.map((p) => (
            <Button
              key={p}
              size="sm"
              variant={placement === p ? 'primary' : 'secondary'}
              onClick={() => setPlacement(placement === p ? null : p)}
            >
              {p}
            </Button>
          ))}
        </div>

        <Button ref={anchorRef} variant="secondary" startIcon={<Icon icon={IconSettings} />}>
          Anchor element
        </Button>

        <Overlay
          open={placement !== null}
          onOpenChange={(next) => !next && setPlacement(null)}
          anchor={anchorRef}
          placement={placement ?? 'bottom-start'}
          backdrop="none"
          offset={8}
        >
          <div style={{ width: 220 }}>
            <Card variant="popover">
              <CardHeader divider={false} closable onClose={() => setPlacement(null)}>
                {placement}
              </CardHeader>
              <CardBody>Anchored smoothly with flip &amp; shift protection.</CardBody>
            </Card>
          </div>
        </Overlay>
      </div>
    );
  },
};

export const DropdownMatchWidth: Story = {
  render: () => {
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState('Single Response');
    const options = ['Single Response', 'Text Block', 'Multiple Choice', 'Date Picker', 'File Upload'];

    return (
      <div style={{ width: 280 }}>
        <Button
          ref={triggerRef}
          fullWidth
          endIcon={<Icon icon={IconChevronDown} />}
          style={{ justifyContent: 'space-between' }}
          onClick={() => setOpen((v) => !v)}
        >
          {selected}
        </Button>

        <Overlay
          open={open}
          onOpenChange={setOpen}
          anchor={triggerRef}
          placement="bottom-start"
          offset={4}
          matchAnchorWidth
          layer="dropdown"
          backdrop="none"
        >
          <Card variant="dropdown" padding="none" scrollable>
            <CardBody>
              {options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setSelected(opt);
                    setOpen(false);
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.5rem 0.75rem',
                    border: 0,
                    background:
                      opt === selected ? 'var(--bw-color-primary-soft)' : 'transparent',
                    color:
                      opt === selected
                        ? 'var(--bw-color-primary)'
                        : 'var(--bw-color-foreground)',
                    font: 'inherit',
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  {opt}
                </button>
              ))}
            </CardBody>
          </Card>
        </Overlay>
      </div>
    );
  },
};

export const ContextMenu: Story = {
  render: () => {
    const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
    return (
      <div
        onContextMenu={(e) => {
          e.preventDefault();
          setPoint({ x: e.clientX, y: e.clientY });
        }}
        style={{
          height: 220,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px dashed var(--bw-color-border)',
          borderRadius: 'var(--bw-radius-lg)',
          backgroundColor: 'var(--bw-color-surface)',
          color: 'var(--bw-color-foreground-secondary)',
          fontSize: 14,
          userSelect: 'none',
        }}
      >
        Right-click anywhere here to open Context Menu
        <Overlay
          open={point !== null}
          onOpenChange={(next) => !next && setPoint(null)}
          anchor={point}
          placement="right-start"
          offset={2}
          layer="dropdown"
          backdrop="none"
        >
          <div style={{ width: 200 }}>
            <Card variant="menu" role="menu">
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                style={{ justifyContent: 'flex-start' }}
                startIcon={<Icon icon={IconEye} />}
                onClick={() => setPoint(null)}
              >
                Preview
              </Button>
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                style={{ justifyContent: 'flex-start' }}
                startIcon={<Icon icon={IconSettings} />}
                onClick={() => setPoint(null)}
              >
                Configure
              </Button>
              <div
                style={{
                  height: 1,
                  margin: '0.25rem 0',
                  backgroundColor: 'var(--bw-color-border-subtle)',
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                fullWidth
                style={{ justifyContent: 'flex-start', color: 'var(--bw-color-danger)' }}
                startIcon={<Icon icon={IconTrash} />}
                onClick={() => setPoint(null)}
              >
                Delete
              </Button>
            </Card>
          </div>
        </Overlay>
      </div>
    );
  },
};
