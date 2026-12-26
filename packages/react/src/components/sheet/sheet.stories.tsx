import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/index.js';
import { InputField } from '../input-field/index.js';
import { Sheet, SheetBody, SheetFooter, SheetHeader } from './sheet.js';

const meta = {
  title: 'Overlays/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  args: {
    open: false,
    side: 'bottom',
    size: 'auto',
    backdrop: 'dim',
    showHandle: true,
  },
  argTypes: {
    side: { control: 'select', options: ['bottom', 'top'] },
    size: { control: 'select', options: ['auto', 'sm', 'md', 'lg', 'full'] },
    backdrop: { control: 'select', options: ['none', 'dim', 'glass', 'dim-glass'] },
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BottomAndTop: Story = {
  render: (args) => {
    const [openBottom, setOpenBottom] = useState(false);
    const [openTop, setOpenTop] = useState(false);

    return (
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Button variant="primary" onClick={() => setOpenBottom(true)}>
          Open Bottom Sheet
        </Button>
        <Button variant="secondary" onClick={() => setOpenTop(true)}>
          Open Top Sheet
        </Button>

        <Sheet
          {...args}
          open={openBottom}
          onOpenChange={setOpenBottom}
          side="bottom"
          maxWidth="42rem"
        >
          <SheetHeader subtitle="Quickly adjust proposal settings without leaving the list.">
            Configure Eligibility Rule
          </SheetHeader>
          <SheetBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <InputField label="Rule Name" placeholder="Minimum GPA threshold" />
              <InputField label="Description" optional placeholder="Internal reviewer note" />
            </div>
          </SheetBody>
          <SheetFooter>
            <Button variant="secondary" onClick={() => setOpenBottom(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setOpenBottom(false)}>
              Save rule
            </Button>
          </SheetFooter>
        </Sheet>

        <Sheet
          open={openTop}
          onOpenChange={setOpenTop}
          side="top"
          size="sm"
          backdrop="dim-glass"
          maxWidth="48rem"
        >
          <SheetHeader subtitle="Global workspace announcement or quick filter bar.">
            Top Command Sheet
          </SheetHeader>
          <SheetBody>
            <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--bw-color-foreground-secondary)' }}>
              Slides smoothly down from the top edge with optional glass backdrop and centered maxWidth.
            </p>
          </SheetBody>
          <SheetFooter>
            <Button variant="primary" onClick={() => setOpenTop(false)}>
              Got it
            </Button>
          </SheetFooter>
        </Sheet>
      </div>
    );
  },
};
