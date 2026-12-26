import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import {
  BwSheetBodyComponent,
  BwSheetComponent,
  BwSheetFooterComponent,
  BwSheetHeaderComponent,
} from './sheet.component';

const meta: Meta<BwSheetComponent> = {
  title: 'Overlays/Sheet',
  component: BwSheetComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwSheetComponent,
        BwSheetHeaderComponent,
        BwSheetBodyComponent,
        BwSheetFooterComponent,
        BwButtonComponent,
        BwInputFieldComponent,
      ],
    }),
  ],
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
};

export default meta;
type Story = StoryObj<BwSheetComponent>;

export const BottomAndTop: Story = {
  render: (args) => ({
    props: { ...args, openBottom: false, openTop: false },
    template: `
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <bw-button variant="primary" (click)="openBottom = true">Open Bottom Sheet</bw-button>
        <bw-button variant="secondary" (click)="openTop = true">Open Top Sheet</bw-button>

        <bw-sheet [(open)]="openBottom" side="bottom" [size]="size" [showHandle]="showHandle" maxWidth="42rem">
          <bw-sheet-header subtitle="Quickly adjust proposal settings without leaving the list.">
            Configure Eligibility Rule
          </bw-sheet-header>
          <bw-sheet-body>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <bw-input-field label="Rule Name" placeholder="Minimum GPA threshold" />
              <bw-input-field label="Description" [optional]="true" placeholder="Internal reviewer note" />
            </div>
          </bw-sheet-body>
          <bw-sheet-footer>
            <bw-button variant="secondary" (click)="openBottom = false">Cancel</bw-button>
            <bw-button variant="primary" (click)="openBottom = false">Save rule</bw-button>
          </bw-sheet-footer>
        </bw-sheet>

        <bw-sheet [(open)]="openTop" side="top" size="sm" backdrop="dim-glass" maxWidth="48rem">
          <bw-sheet-header subtitle="Global workspace announcement or quick filter bar.">
            Top Command Sheet
          </bw-sheet-header>
          <bw-sheet-body>
            <p style="margin: 0; font-size: 0.875rem; color: var(--bw-color-foreground-secondary);">
              Slides smoothly down from the top edge with optional glass backdrop and centered maxWidth.
            </p>
          </bw-sheet-body>
          <bw-sheet-footer>
            <bw-button variant="primary" (click)="openTop = false">Got it</bw-button>
          </bw-sheet-footer>
        </bw-sheet>
      </div>
    `,
  }),
};
