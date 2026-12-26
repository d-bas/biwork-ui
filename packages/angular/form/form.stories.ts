import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwSelectFieldComponent } from '@biwork/angular/select-field';
import { BwSwitchComponent } from '@biwork/angular/switch';
import { BwTextAreaFieldComponent } from '@biwork/angular/text-area-field';
import {
  BwFieldErrorComponent,
  BwFieldGroupComponent,
  BwFieldLabelComponent,
  BwFieldsetComponent,
  BwFieldTipComponent,
  BwFormComponent,
} from './form.component';

const meta: Meta<BwFormComponent> = {
  title: 'Forms/Form',
  component: BwFormComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwFormComponent,
        BwFieldsetComponent,
        BwFieldGroupComponent,
        BwFieldLabelComponent,
        BwFieldTipComponent,
        BwFieldErrorComponent,
        BwBadgeComponent,
        BwButtonComponent,
        BwIconComponent,
        BwInputFieldComponent,
        BwSelectFieldComponent,
        BwSwitchComponent,
        BwTextAreaFieldComponent,
      ],
    }),
  ],
  args: {
    layout: 'vertical',
    spacing: 'md',
    disabled: false,
  },
  argTypes: {
    layout: { control: 'select', options: ['vertical', 'horizontal', 'inline'] },
    spacing: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<BwFormComponent>;

export const FullFormBuilder: Story = {
  render: (args) => ({
    props: {
      ...args,
      submitted: false,
      grants: [
        { value: 'college', label: 'College Intake Form' },
        { value: 'health', label: 'Community Health Grant' },
      ],
      validationErrors: [
        'At least one question block is required before publishing.',
        'Reviewer notification email is missing.',
      ],
    },
    template: `
      <div style="max-width: 40rem;">
        <bw-form [layout]="layout" [spacing]="spacing" [disabled]="disabled" (formSubmit)="submitted = true">
          <bw-fieldset
            variant="card"
            [collapsible]="true"
            legend="Configuration"
            description="Basic quiz metadata and access rules."
          >
            <bw-icon bwFieldsetIcon name="settings" />
            <bw-badge bwFieldsetEnd size="sm" color="primary" variant="soft">Draft</bw-badge>

            <bw-field-group>
              <bw-field-label for="quiz-name" [required]="true" tooltip="Shown to applicants at the top of the form.">
                Eligibility Quiz Name
              </bw-field-label>
              <bw-input-field id="quiz-name" placeholder="HCPF Eligibility Quiz" />
              <bw-field-tip [showIcon]="true">Use a concise title that applicants recognize.</bw-field-tip>
            </bw-field-group>

            <bw-field-group orientation="grid" [columns]="2">
              <bw-field-group>
                <bw-field-label for="grant-prop" [required]="true">Associated Grant</bw-field-label>
                <bw-select-field id="grant-prop" placeholder="Select proposal..." [options]="grants" />
              </bw-field-group>

              <bw-field-group>
                <bw-field-label for="slug" [optional]="true">
                  <bw-icon bwLabelIcon name="link" />
                  Public Slug
                </bw-field-label>
                <bw-input-field id="slug" placeholder="hcpf-2026" />
                <bw-field-error>This slug is already reserved by another form.</bw-field-error>
              </bw-field-group>
            </bw-field-group>

            <bw-field-group>
              <bw-field-label for="summary" [optional]="true">Applicant Instructions</bw-field-label>
              <bw-text-area-field
                id="summary"
                [rows]="3"
                [autoResize]="true"
                [showCount]="true"
                [maxLength]="240"
                placeholder="Explain who should complete this quiz..."
              />
            </bw-field-group>
          </bw-fieldset>

          <bw-fieldset
            variant="subtle"
            legend="Validation Rules"
            description="Example multi-error summary rendered via FieldError."
          >
            <bw-field-group>
              <bw-switch label="Require authentication" description="Applicants must sign in before viewing." />
              <bw-field-error [errors]="validationErrors" />
            </bw-field-group>
          </bw-fieldset>

          <div style="display: flex; justify-content: flex-end; gap: 0.625rem;">
            <bw-button variant="secondary" type="button" (click)="submitted = false">Reset</bw-button>
            <bw-button variant="primary" type="submit">{{ submitted ? 'Saved!' : 'Save Form' }}</bw-button>
          </div>
        </bw-form>
      </div>
    `,
  }),
};

export const HorizontalLayout: Story = {
  render: () => ({
    template: `
      <div style="max-width: 38rem;">
        <bw-form layout="horizontal" labelWidth="11rem" spacing="md">
          <bw-field-group>
            <bw-field-label for="hz-name" [required]="true">Workspace Name</bw-field-label>
            <bw-input-field id="hz-name" value="BiWork Design System" />
            <bw-field-tip>Displayed in the sidebar switcher.</bw-field-tip>
          </bw-field-group>

          <bw-field-group>
            <bw-field-label for="hz-domain" tooltip="Custom domain must point via CNAME.">
              Custom Domain
            </bw-field-label>
            <bw-input-field id="hz-domain" placeholder="forms.example.com" />
            <bw-field-error>DNS record not verified yet.</bw-field-error>
          </bw-field-group>
        </bw-form>
      </div>
    `,
  }),
};
