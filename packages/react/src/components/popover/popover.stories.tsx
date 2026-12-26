import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconInfoCircle, IconSettings, IconSearch } from '@tabler/icons-react';
import type { OverlayPlacement } from '@biwork/core';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { Popover, PopoverBody, PopoverFooter, PopoverHeader } from './popover.js';

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  tags: ['autodocs'],
  args: {
    placement: 'bottom-start',
    offset: 8,
    flip: true,
    shift: true,
    backdrop: 'none',
    closeOnOutsideClick: true,
    closeOnEscape: true,
  },
  argTypes: {
    placement: {
      control: 'select',
      options: [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
        'left',
        'left-start',
        'left-end',
        'right',
        'right-start',
        'right-end',
      ],
    },
    backdrop: {
      control: 'select',
      options: ['none', 'dim', 'glass', 'dim-glass'],
    },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Popover
      {...args}
      width={300}
      trigger={
        <Button variant="secondary" startIcon={<Icon icon={IconSettings} />}>
          Configure field
        </Button>
      }
    >
      <PopoverHeader closable subtitle="Quickly update field settings.">
        Field Options
      </PopoverHeader>
      <PopoverBody>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          <InputField size="sm" label="Field Key" defaultValue="single_response" />
          <InputField size="sm" label="Placeholder" placeholder="Type here..." />
        </div>
      </PopoverBody>
      <PopoverFooter>
        <Button variant="primary" size="sm">
          Apply
        </Button>
      </PopoverFooter>
    </Popover>
  ),
};

export const ControlledFilter: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    return (
      <Popover
        open={open}
        onOpenChange={setOpen}
        width={280}
        trigger={
          <Button variant="secondary" startIcon={<Icon icon={IconSearch} />}>
            {query ? `Filter: ${query}` : 'Filter questions'}
          </Button>
        }
      >
        <PopoverHeader divider>Filter</PopoverHeader>
        <PopoverBody>
          <InputField
            size="sm"
            prefix={<Icon icon={IconSearch} />}
            placeholder="Search by label..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </PopoverBody>
        <PopoverFooter align="between" divider>
          <Button variant="ghost" size="sm" onClick={() => setQuery('')}>
            Clear
          </Button>
          <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
            Done
          </Button>
        </PopoverFooter>
      </Popover>
    );
  },
};

export const Placements: Story = {
  render: () => {
    const placements: OverlayPlacement[] = ['top', 'right', 'bottom', 'left'];
    return (
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0.75rem',
          padding: '4rem 2rem',
        }}
      >
        {placements.map((placement) => (
          <Popover
            key={placement}
            placement={placement}
            width={210}
            trigger={
              <Button variant="secondary" size="sm">
                {placement}
              </Button>
            }
          >
            <PopoverBody>
              Opened at <code>{placement}</code> relative to trigger.
            </PopoverBody>
          </Popover>
        ))}
      </div>
    );
  },
};

export const WithGlassBackdrop: Story = {
  render: () => (
    <Popover
      backdrop="glass"
      width={300}
      trigger={
        <Button variant="secondary" startIcon={<Icon icon={IconInfoCircle} />}>
          Info with glass backdrop
        </Button>
      }
    >
      <PopoverHeader start={<Icon icon={IconInfoCircle} color="var(--bw-color-primary)" />} closable>
        Dependency Note
      </PopoverHeader>
      <PopoverBody>
        This popover uses the subtle glass backdrop effect while staying anchored to its button.
      </PopoverBody>
    </Popover>
  ),
};

export const ExternalAnchor: Story = {
  render: () => {
    const anchorRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Button variant="primary" size="sm" onClick={() => setOpen((v) => !v)}>
          Toggle popover
        </Button>
        <Button ref={anchorRef} variant="secondary" size="sm">
          Target anchor
        </Button>
        <Popover
          open={open}
          onOpenChange={setOpen}
          anchor={anchorRef}
          placement="right"
          width={220}
        >
          <PopoverBody>Anchored to a separate element via ref.</PopoverBody>
        </Popover>
      </div>
    );
  },
};
