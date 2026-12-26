import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwCellSwitchFieldComponent } from './cell-switch-field.component';

const meta: Meta<BwCellSwitchFieldComponent> = {
  title: 'Fields/CellSwitchField',
  component: BwCellSwitchFieldComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwCellSwitchFieldComponent, BwIconComponent],
    }),
  ],
  args: {
    label: 'Private',
    description: 'Toggle if a user needs to be authenticated to view form.',
    checked: true,
    size: 'md',
    color: 'primary',
    highlightWhenChecked: false,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    color: { control: 'select', options: ['primary', 'success', 'warning', 'error', 'neutral'] },
  },
};

export default meta;
type Story = StoryObj<BwCellSwitchFieldComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 28rem;">
        <bw-cell-switch-field
          [label]="label"
          [description]="description"
          [(checked)]="checked"
          [size]="size"
          [color]="color"
          [highlightWhenChecked]="highlightWhenChecked"
          [disabled]="disabled"
        />
      </div>
    `,
  }),
};

export const ConceptRowAndVariants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 40rem;">
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.875rem;">
          <bw-cell-switch-field
            label="Private"
            description="Require sign-in to view this form."
            [checked]="true"
          />
          <bw-cell-switch-field
            label="Save to documents"
            description="Attach PDF copy to grantee profile."
            [highlightWhenChecked]="true"
          />
        </div>

        <bw-cell-switch-field
          label="Compact single-line switch field"
          onText="On"
          offText="Off"
          [checked]="true"
        >
          <bw-icon bwCellIcon name="eye" />
        </bw-cell-switch-field>

        <bw-cell-switch-field
          label="Maintenance mode"
          description="Temporarily block new submissions."
          color="warning"
          error="Cannot disable while backup job is running."
        >
          <bw-icon bwCellIcon name="settings" />
        </bw-cell-switch-field>
      </div>
    `,
  }),
};
