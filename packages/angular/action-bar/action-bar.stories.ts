import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwCheckboxFieldComponent } from '@biwork/angular/checkbox-field';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwStatusComponent } from '@biwork/angular/status';
import { BwActionBarComponent } from './action-bar.component';

const meta: Meta<BwActionBarComponent> = {
  title: 'Actions/ActionBar',
  component: BwActionBarComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwActionBarComponent,
        BwButtonComponent,
        BwCheckboxFieldComponent,
        BwIconComponent,
        BwStatusComponent,
      ],
    }),
  ],
  args: {
    selectedCount: 3,
    selectionLabel: 'selected',
    placement: 'inline',
    variant: 'surface',
    clearable: true,
  },
  argTypes: {
    placement: {
      control: 'radio',
      options: ['inline', 'sticky', 'floating'],
    },
    variant: {
      control: 'radio',
      options: ['surface', 'inverse'],
    },
  },
};

export default meta;
type Story = StoryObj<BwActionBarComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 620px;">
        <bw-action-bar
          [selectedCount]="selectedCount"
          [selectionLabel]="selectionLabel"
          [placement]="placement"
          [variant]="variant"
          [clearable]="clearable"
        >
          <bw-button size="sm" variant="secondary">
            <bw-icon bwStartIcon name="copy" />
            Duplicate
          </bw-button>
          <bw-button size="sm" variant="secondary">
            <bw-icon bwStartIcon name="settings" />
            Archive
          </bw-button>
          <bw-button size="sm" variant="danger-outline">
            <bw-icon bwStartIcon name="trash" />
            Delete
          </bw-button>
        </bw-action-bar>
      </div>
    `,
  }),
};

export const UnderTableSelection: Story = {
  render: () => ({
    props: {
      rows: [
        { id: '1', name: 'Eligibility Quiz', status: 'Live', tone: 'success' },
        { id: '2', name: 'College Intake', status: 'In review', tone: 'warning' },
        { id: '3', name: 'Grant Proposal', status: 'Draft', tone: 'neutral' },
      ],
      selected: ['1', '2'],
      isSelected(id: string) {
        return this['selected'].includes(id);
      },
      toggle(id: string) {
        this['selected'] = this['selected'].includes(id)
          ? this['selected'].filter((x: string) => x !== id)
          : [...this['selected'], id];
      },
      clear() {
        this['selected'] = [];
      },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 0.75rem; max-width: 600px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.8125rem; font-family: var(--bw-font-sans); border: 1px solid var(--bw-color-border-subtle);">
          <tbody>
            @for (row of rows; track row.id) {
              <tr
                style="border-bottom: 1px solid var(--bw-color-border-subtle);"
                [style.background-color]="isSelected(row.id) ? 'var(--bw-color-primary-soft)' : 'var(--bw-color-surface)'"
              >
                <td style="width: 40px; padding: 0.625rem 0.75rem;">
                  <bw-checkbox-field size="sm" [checked]="isSelected(row.id)" (checkedChange)="toggle(row.id)" />
                </td>
                <td style="padding: 0.625rem 0.75rem; font-weight: 500;">{{ row.name }}</td>
                <td style="padding: 0.625rem 0.75rem; text-align: right;">
                  <bw-status [tone]="row.tone" size="sm">{{ row.status }}</bw-status>
                </td>
              </tr>
            }
          </tbody>
        </table>

        <bw-action-bar
          [selectedCount]="selected.length"
          [selectionLabel]="selected.length === 1 ? 'row selected' : 'rows selected'"
          (cleared)="clear()"
        >
          <bw-button size="sm" variant="secondary">
            <bw-icon bwStartIcon name="copy" />
            Export
          </bw-button>
          <bw-button size="sm" variant="danger">
            <bw-icon bwStartIcon name="trash" />
            Delete
          </bw-button>
        </bw-action-bar>
      </div>
    `,
  }),
};

export const InverseVariant: Story = {
  render: () => ({
    template: `
      <div style="max-width: 560px;">
        <bw-action-bar [selectedCount]="5" variant="inverse">
          <bw-button size="sm" variant="primary">Publish</bw-button>
          <bw-button size="sm" variant="danger">Delete</bw-button>
        </bw-action-bar>
      </div>
    `,
  }),
};
