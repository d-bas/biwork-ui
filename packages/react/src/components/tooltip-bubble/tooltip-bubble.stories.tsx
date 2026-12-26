import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { OverlayPlacement, TooltipBubbleTone } from '@biwork/core';
import { Button } from '../button/index.js';
import { TooltipBubble } from './tooltip-bubble.js';

const ALL_PLACEMENTS: OverlayPlacement[] = [
  'top-start',
  'top',
  'top-end',
  'bottom-start',
  'bottom',
  'bottom-end',
  'left-start',
  'left',
  'left-end',
  'right-start',
  'right',
  'right-end',
];

const meta = {
  title: 'Overlays/TooltipBubble',
  component: TooltipBubble,
  tags: ['autodocs'],
  args: {
    children: 'Tooltip bubble content',
    placement: 'top',
    tone: 'inverse',
    size: 'md',
    arrow: true,
  },
  argTypes: {
    placement: {
      control: 'select',
      options: ALL_PLACEMENTS,
    },
    tone: {
      control: 'select',
      options: ['inverse', 'surface', 'primary', 'success', 'warning', 'error'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof TooltipBubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllDirections: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))',
        gap: '1.25rem',
        padding: '1rem',
      }}
    >
      {ALL_PLACEMENTS.map((p) => (
        <div key={p} style={{ display: 'flex', justifyContent: 'center' }}>
          <TooltipBubble placement={p}>{p}</TooltipBubble>
        </div>
      ))}
    </div>
  ),
};

export const TonesAndSizes: Story = {
  render: () => {
    const tones: TooltipBubbleTone[] = [
      'inverse',
      'surface',
      'primary',
      'success',
      'warning',
      'error',
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
          {tones.map((t) => (
            <TooltipBubble key={t} tone={t} placement="top">
              {t}
            </TooltipBubble>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <TooltipBubble size="sm" tone="primary">
            42%
          </TooltipBubble>
          <TooltipBubble size="md">Tooltip</TooltipBubble>
          <TooltipBubble size="lg" tone="surface">
            Detailed hint message for the field
          </TooltipBubble>
        </div>
      </div>
    );
  },
};

export const AnchoredInteractive: Story = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const [placement, setPlacement] = useState<OverlayPlacement>('top');
    const [open, setOpen] = useState(true);
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          padding: '4rem 2rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.375rem', maxWidth: 520 }}>
          {ALL_PLACEMENTS.map((p) => (
            <Button
              key={p}
              size="sm"
              variant={placement === p ? 'primary' : 'secondary'}
              onClick={() => {
                setPlacement(p);
                setOpen(true);
              }}
            >
              {p}
            </Button>
          ))}
        </div>

        <Button ref={anchorRef} variant="secondary" onClick={() => setOpen((v) => !v)}>
          Toggle bubble
        </Button>

        <TooltipBubble
          anchor={anchorRef}
          open={open}
          onOpenChange={setOpen}
          placement={placement}
          offset={10}
        >
          Anchored: {placement}
        </TooltipBubble>
      </div>
    );
  },
};
