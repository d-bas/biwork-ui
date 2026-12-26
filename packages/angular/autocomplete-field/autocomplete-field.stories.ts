import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { SelectOption } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwElementsGroupComponent } from '@biwork/angular/elements-group';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwAutocompleteFieldComponent } from './autocomplete-field.component';

const SUGGESTIONS: SelectOption[] = [
  { value: 'single_response', label: 'Single Response', group: 'Question Types' },
  { value: 'text_block', label: 'Text Block', group: 'Question Types' },
  { value: 'multiple_choice', label: 'Multiple Choice', group: 'Question Types' },
  { value: 'date_picker', label: 'Date Picker', group: 'Question Types' },
  { value: 'eligibility_quiz', label: 'HCPF Eligibility Quiz', group: 'Templates' },
  { value: 'grant_intake', label: 'College Intake Form', group: 'Templates' },
];

const meta: Meta<BwAutocompleteFieldComponent> = {
  title: 'Fields/AutocompleteField',
  component: BwAutocompleteFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwAutocompleteFieldComponent,
        BwButtonComponent,
        BwElementsGroupComponent,
        BwIconComponent,
      ],
    }),
  ],
  args: {
    label: 'Field Name',
    placeholder: 'Type to search or enter custom value...',
    options: SUGGESTIONS,
    minChars: 1,
    openOnFocus: true,
    clearable: true,
    disabled: false,
    size: 'md',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwAutocompleteFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 380px;">
        <bw-autocomplete-field
          [label]="label"
          [placeholder]="placeholder"
          [options]="options"
          [minChars]="minChars"
          [openOnFocus]="openOnFocus"
          [clearable]="clearable"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const OpenImmediatelyOnFocus: Story = {
  render: () => ({
    props: { options: SUGGESTIONS },
    template: `
      <div style="max-width: 380px;">
        <bw-autocomplete-field label="Question Type" [options]="options" [minChars]="0" [openOnFocus]="true">
          <bw-icon bwPrefix name="search" />
        </bw-autocomplete-field>
      </div>
    `,
  }),
};

export const RemoteBackendSearch: Story = {
  render: () => {
    const allOptions: SelectOption[] = Array.from({ length: 200 }, (_, i) => ({
      value: `grant_${i + 1}`,
      label: `Grant Proposal #${i + 1}`,
      group: i % 2 === 0 ? 'Active' : 'Archived',
    }));
    return {
      props: {
        allOptions,
        options: [] as SelectOption[],
        loading: false,
        onSearch(query: string) {
          if (!query.trim()) {
            this['options'] = [];
            return;
          }
          this['loading'] = true;
          setTimeout(() => {
            const q = query.trim().toLowerCase();
            this['options'] = this['allOptions'].filter((o: SelectOption) =>
              o.label.toLowerCase().includes(q),
            );
            this['loading'] = false;
          }, 300);
        },
      },
      template: `
        <div style="max-width: 380px;">
          <bw-autocomplete-field
            label="Remote Autocomplete (simulated API)"
            placeholder="Type e.g. 42..."
            searchMode="remote"
            [loading]="loading"
            [options]="options"
            (searchChange)="onSearch($event)"
          >
            <bw-icon bwPrefix name="search" />
          </bw-autocomplete-field>
        </div>
      `,
    };
  },
};

export const DisabledAndError: Story = {
  render: () => ({
    props: { options: SUGGESTIONS },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 380px;">
        <bw-autocomplete-field label="Disabled" [options]="options" value="Single Response" [disabled]="true" />
        <bw-autocomplete-field label="Invalid" [options]="options" error="Please enter or select a value." />
      </div>
    `,
  }),
};

export const InsideElementsGroup: Story = {
  render: () => ({
    props: { options: SUGGESTIONS },
    template: `
      <div style="max-width: 480px;">
        <bw-elements-group [fullWidth]="true">
          <bw-autocomplete-field [options]="options" [minChars]="0" placeholder="Search field...">
            <bw-icon bwPrefix name="search" />
          </bw-autocomplete-field>
          <bw-button variant="primary">Open</bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};
