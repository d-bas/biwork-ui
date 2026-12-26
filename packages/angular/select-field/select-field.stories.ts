import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import type { SelectOption } from '@biwork/core';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwElementsGroupComponent } from '@biwork/angular/elements-group';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwSelectFieldComponent } from './select-field.component';

const GROUPED_OPTIONS: SelectOption[] = [
  { value: 'single_response', label: 'Single Response', group: 'Basic Fields' },
  { value: 'text_block', label: 'Text Block', group: 'Basic Fields' },
  { value: 'number', label: 'Number', group: 'Basic Fields' },
  { value: 'equals', label: 'Equals', group: 'Conditions' },
  { value: 'not_equals', label: 'Does not equal', group: 'Conditions' },
  { value: 'contains', label: 'Contains', group: 'Conditions' },
  { value: 'save_if_filled', label: 'Save if filled', group: 'Linking', disabled: true },
];

const meta: Meta<BwSelectFieldComponent> = {
  title: 'Fields/SelectField',
  component: BwSelectFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwSelectFieldComponent,
        BwInputFieldComponent,
        BwButtonComponent,
        BwElementsGroupComponent,
        BwIconComponent,
      ],
    }),
  ],
  args: {
    label: 'Question Field',
    placeholder: 'Select field...',
    options: GROUPED_OPTIONS,
    clearable: true,
    searchable: false,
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
type Story = StoryObj<BwSelectFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, selected: 'single_response' },
    template: `
      <div style="max-width: 360px;">
        <bw-select-field
          [label]="label"
          [placeholder]="placeholder"
          [options]="options"
          [(value)]="selected"
          [clearable]="clearable"
          [searchable]="searchable"
          [disabled]="disabled"
          [size]="size"
        />
      </div>
    `,
  }),
};

export const GroupedWithClientSearch: Story = {
  render: () => ({
    props: {
      options: GROUPED_OPTIONS,
      selected: 'equals',
    },
    template: `
      <div style="max-width: 360px;">
        <bw-select-field
          label="Select Field (Grouped + Search)"
          [options]="options"
          [(value)]="selected"
          [searchable]="true"
          searchMode="client"
        />
      </div>
    `,
  }),
};

export const RemoteBackendSearch: Story = {
  render: () => {
    const allOptions: SelectOption[] = Array.from({ length: 200 }, (_, i) => ({
      value: `item_${i + 1}`,
      label: `Grant Proposal #${i + 1}`,
      group: i % 2 === 0 ? 'Active' : 'Archived',
    }));
    return {
      props: {
        allOptions,
        options: allOptions.slice(0, 20),
        loading: false,
        onSearch(query: string) {
          this['loading'] = true;
          setTimeout(() => {
            const q = query.trim().toLowerCase();
            this['options'] = q
              ? this['allOptions'].filter((o: SelectOption) => o.label.toLowerCase().includes(q))
              : this['allOptions'].slice(0, 20);
            this['loading'] = false;
          }, 350);
        },
      },
      template: `
        <div style="max-width: 360px;">
          <bw-select-field
            label="Remote Search (simulated API)"
            [searchable]="true"
            searchMode="remote"
            searchPlaceholder="Type e.g. 42..."
            [loading]="loading"
            [options]="options"
            (searchChange)="onSearch($event)"
          >
            <bw-icon bwPrefix name="search" />
          </bw-select-field>
        </div>
      `,
    };
  },
};

export const DisabledAndInvalid: Story = {
  render: () => ({
    props: { options: GROUPED_OPTIONS },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 360px;">
        <bw-select-field label="Disabled Select" [options]="options" value="single_response" [disabled]="true" />
        <bw-select-field label="Invalid Select" [options]="options" error="Please choose a field." />
      </div>
    `,
  }),
};

export const MultiselectWithChips: Story = {
  render: () => ({
    props: {
      options: GROUPED_OPTIONS,
      selected: ['single_response', 'equals'],
      capped: ['single_response', 'text_block', 'equals'],
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem; max-width: 360px;">
        <bw-select-field
          label="Multiselect with Chip tags"
          placeholder="Select fields..."
          [options]="options"
          [multiple]="true"
          [searchable]="true"
          [clearable]="true"
          [(values)]="selected"
        />
        <bw-select-field
          label="Multiselect (maxVisibleChips = 2)"
          placeholder="Select fields..."
          [options]="options"
          [multiple]="true"
          [maxVisibleChips]="2"
          [(values)]="capped"
        />
      </div>
    `,
  }),
};

export const InsideElementsGroup: Story = {
  render: () => ({
    props: { options: GROUPED_OPTIONS },
    template: `
      <div style="max-width: 580px;">
        <bw-elements-group [fullWidth]="true">
          <bw-select-field [options]="options" value="single_response" [clearable]="true" />
          <bw-select-field [options]="options" value="equals" [clearable]="true" />
          <bw-input-field placeholder="Value" />
          <bw-button variant="primary">Apply</bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};
