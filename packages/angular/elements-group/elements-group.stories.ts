import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwElementsGroupComponent } from './elements-group.component';

const meta: Meta<BwElementsGroupComponent> = {
  title: 'Actions/ElementsGroup',
  component: BwElementsGroupComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwElementsGroupComponent, BwInputFieldComponent, BwButtonComponent, BwIconComponent],
    }),
  ],
  args: {
    orientation: 'horizontal',
    fullWidth: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
  },
};

export default meta;
type Story = StoryObj<BwElementsGroupComponent>;

export const InputWithButton: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 460px;">
        <bw-elements-group [orientation]="orientation" [fullWidth]="true">
          <bw-input-field placeholder="Search questions..." />
          <bw-button variant="primary">Search</bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};

export const MultipleInputs: Story = {
  render: () => ({
    template: `
      <div style="max-width: 520px;">
        <bw-elements-group [fullWidth]="true">
          <bw-input-field placeholder="Field key" value="single_response" />
          <bw-input-field placeholder="Operator" value="equals" />
          <bw-input-field placeholder="Value" />
        </bw-elements-group>
      </div>
    `,
  }),
};

export const InputWithMultipleButtons: Story = {
  render: () => ({
    template: `
      <div style="max-width: 480px;">
        <bw-elements-group [fullWidth]="true">
          <bw-button variant="secondary">https://</bw-button>
          <bw-input-field placeholder="biwork.dev/forms/quiz" />
          <bw-button variant="secondary">Copy</bw-button>
          <bw-button variant="danger-outline" [iconOnly]="true" ariaLabel="Remove URL">
            <bw-icon name="trash" />
          </bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};

export const ToolbarButtons: Story = {
  render: () => ({
    template: `
      <bw-elements-group ariaLabel="Text formatting">
        <bw-button size="sm" [iconOnly]="true" ariaLabel="Bold"><strong>B</strong></bw-button>
        <bw-button size="sm" [iconOnly]="true" ariaLabel="Underline"><u>U</u></bw-button>
        <bw-button size="sm" [iconOnly]="true" ariaLabel="Italic"><em>i</em></bw-button>
        <bw-button size="sm" [iconOnly]="true" ariaLabel="Strikethrough"><s>S</s></bw-button>
        <bw-button size="sm">H1</bw-button>
        <bw-button size="sm">H2</bw-button>
      </bw-elements-group>
    `,
  }),
};

export const VerticalGroup: Story = {
  render: () => ({
    template: `
      <div style="max-width: 320px;">
        <bw-elements-group orientation="vertical" [fullWidth]="true">
          <bw-input-field placeholder="First name" />
          <bw-input-field placeholder="Last name" />
          <bw-input-field placeholder="Email address" type="email" />
          <bw-button variant="primary">Create contact</bw-button>
        </bw-elements-group>
      </div>
    `,
  }),
};
