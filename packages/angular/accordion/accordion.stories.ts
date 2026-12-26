import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwAccordionComponent, BwAccordionItemComponent } from './accordion.component';

const meta: Meta<BwAccordionComponent> = {
  title: 'Layout/Accordion',
  component: BwAccordionComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwAccordionComponent,
        BwAccordionItemComponent,
        BwBadgeComponent,
        BwButtonComponent,
        BwIconComponent,
      ],
    }),
  ],
  args: {
    variant: 'card',
    size: 'md',
    multiple: true,
    collapsible: true,
    chevronPosition: 'left',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['card', 'bordered', 'plain'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    chevronPosition: {
      control: 'radio',
      options: ['left', 'right'],
    },
  },
};

export default meta;
type Story = StoryObj<BwAccordionComponent>;

export const ConceptSections: Story = {
  render: (args) => ({
    props: { ...args, openItems: ['questions'] },
    template: `
      <div style="max-width: 560px;">
        <bw-accordion
          [variant]="variant"
          [size]="size"
          [multiple]="multiple"
          [collapsible]="collapsible"
          [chevronPosition]="chevronPosition"
          [(value)]="openItems"
        >
          <bw-accordion-item value="questions" title="Questions">
            <bw-button bwAccordionEnd size="sm" variant="secondary">
              <bw-icon bwStartIcon name="eye" />
              Preview Form
            </bw-button>
            Build out the form with conditional logic, text blocks, and single-response questions.
          </bw-accordion-item>
          <bw-accordion-item value="configuration" title="Configuration" subtitle="Name, proposal mapping & visibility">
            <bw-badge bwAccordionEnd size="sm" color="primary">2 active</bw-badge>
            Configure Eligibility Quiz Name, associated grant proposal, and authentication settings.
          </bw-accordion-item>
        </bw-accordion>
      </div>
    `,
  }),
};

export const BorderedSingleOpen: Story = {
  render: () => ({
    props: { active: 'step-1' },
    template: `
      <div style="max-width: 520px;">
        <bw-accordion variant="bordered" chevronPosition="right" [(value)]="active">
          <bw-accordion-item value="step-1" title="Step 1 · Conditional Logic">
            <bw-icon bwAccordionStart name="bolt" />
            Define when fields should be revealed or hidden based on grantee answers.
          </bw-accordion-item>
          <bw-accordion-item value="step-2" title="Step 2 · Permissions">
            <bw-icon bwAccordionStart name="settings" />
            Restrict viewing and editing to authenticated reviewers.
          </bw-accordion-item>
          <bw-accordion-item value="step-3" title="Step 3 · Disabled Section" [disabled]="true">
            This section is currently locked.
          </bw-accordion-item>
        </bw-accordion>
      </div>
    `,
  }),
};

export const Plain: Story = {
  render: () => ({
    props: { active: 'faq-1' },
    template: `
      <div style="max-width: 520px;">
        <bw-accordion variant="plain" size="sm" [(value)]="active">
          <bw-accordion-item value="faq-1" title="Can I share styles between React and Angular?">
            Yes — all BiWork component CSS lives in @biwork/tokens inside @layer components.
          </bw-accordion-item>
          <bw-accordion-item value="faq-2" title="Are nested components supported inside headers?">
            Yes — use the start and end slots for icons, badges, or action buttons.
          </bw-accordion-item>
        </bw-accordion>
      </div>
    `,
  }),
};
