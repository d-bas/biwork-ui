import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconLink, IconSettings } from '@tabler/icons-react';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { SelectField } from '../select-field/index.js';
import { Switch } from '../switch/index.js';
import { TextAreaField } from '../text-area-field/index.js';
import {
  FieldError,
  FieldGroup,
  FieldLabel,
  Fieldset,
  FieldTip,
  Form,
} from './form.js';

const meta = {
  title: 'Forms/Form',
  component: Form,
  tags: ['autodocs'],
  args: {
    layout: 'vertical',
    spacing: 'md',
    disabled: false,
  },
  argTypes: {
    layout: { control: 'select', options: ['vertical', 'horizontal', 'inline'] },
    spacing: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Form>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullFormBuilder: Story = {
  render: (args) => {
    const [submitted, setSubmitted] = useState(false);

    return (
      <div style={{ maxWidth: '40rem' }}>
        <Form {...args} onSubmit={() => setSubmitted(true)}>
          <Fieldset
            variant="card"
            collapsible
            legend="Configuration"
            description="Basic quiz metadata and access rules."
            icon={<Icon icon={IconSettings} />}
            end={
              <Badge size="sm" color="primary" variant="soft">
                Draft
              </Badge>
            }
          >
            <FieldGroup>
              <FieldLabel htmlFor="quiz-name" required tooltip="Shown to applicants at the top of the form.">
                Eligibility Quiz Name
              </FieldLabel>
              <InputField id="quiz-name" placeholder="HCPF Eligibility Quiz" />
              <FieldTip showIcon>Use a concise title that applicants recognize.</FieldTip>
            </FieldGroup>

            <FieldGroup orientation="grid" columns={2}>
              <FieldGroup>
                <FieldLabel htmlFor="grant-prop" required>
                  Associated Grant
                </FieldLabel>
                <SelectField
                  id="grant-prop"
                  placeholder="Select proposal..."
                  options={[
                    { value: 'college', label: 'College Intake Form' },
                    { value: 'health', label: 'Community Health Grant' },
                  ]}
                />
              </FieldGroup>

              <FieldGroup>
                <FieldLabel htmlFor="slug" optional icon={<Icon icon={IconLink} />}>
                  Public Slug
                </FieldLabel>
                <InputField id="slug" placeholder="hcpf-2026" />
                <FieldError>This slug is already reserved by another form.</FieldError>
              </FieldGroup>
            </FieldGroup>

            <FieldGroup>
              <FieldLabel htmlFor="summary" optional>
                Applicant Instructions
              </FieldLabel>
              <TextAreaField
                id="summary"
                rows={3}
                autoResize
                showCount
                maxLength={240}
                placeholder="Explain who should complete this quiz..."
              />
            </FieldGroup>
          </Fieldset>

          <Fieldset
            variant="subtle"
            legend="Validation Rules"
            description="Example multi-error summary rendered via FieldError."
          >
            <FieldGroup>
              <Switch label="Require authentication" description="Applicants must sign in before viewing." />
              <FieldError
                errors={[
                  'At least one question block is required before publishing.',
                  'Reviewer notification email is missing.',
                ]}
              />
            </FieldGroup>
          </Fieldset>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem' }}>
            <Button variant="secondary" type="button" onClick={() => setSubmitted(false)}>
              Reset
            </Button>
            <Button variant="primary" type="submit">
              {submitted ? 'Saved!' : 'Save Form'}
            </Button>
          </div>
        </Form>
      </div>
    );
  },
};

export const HorizontalLayout: Story = {
  render: () => (
    <div style={{ maxWidth: '38rem' }}>
      <Form layout="horizontal" labelWidth="11rem" spacing="md">
        <FieldGroup>
          <FieldLabel htmlFor="hz-name" required>
            Workspace Name
          </FieldLabel>
          <InputField id="hz-name" defaultValue="BiWork Design System" />
          <FieldTip>Displayed in the sidebar switcher.</FieldTip>
        </FieldGroup>

        <FieldGroup>
          <FieldLabel htmlFor="hz-domain" tooltip="Custom domain must point via CNAME.">
            Custom Domain
          </FieldLabel>
          <InputField id="hz-domain" placeholder="forms.example.com" />
          <FieldError>DNS record not verified yet.</FieldError>
        </FieldGroup>
      </Form>
    </div>
  ),
};
