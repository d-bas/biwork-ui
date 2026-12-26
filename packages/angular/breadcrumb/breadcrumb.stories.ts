import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwBreadcrumbComponent, BwBreadcrumbItemComponent } from './breadcrumb.component';

const meta: Meta<BwBreadcrumbComponent> = {
  title: 'Navigation/Breadcrumb',
  component: BwBreadcrumbComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [BwBreadcrumbComponent, BwBreadcrumbItemComponent, BwIconComponent],
    }),
  ],
  args: {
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
type Story = StoryObj<BwBreadcrumbComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <bw-breadcrumb [size]="size">
        <bw-breadcrumb-item href="#home">
          <bw-icon bwBreadcrumbIcon name="settings" />
          Workspace
        </bw-breadcrumb-item>
        <bw-breadcrumb-item href="#forms">Forms</bw-breadcrumb-item>
        <bw-breadcrumb-item [current]="true">
          <bw-icon bwBreadcrumbIcon name="eye" />
          Eligibility Quiz
        </bw-breadcrumb-item>
      </bw-breadcrumb>
    `,
  }),
};

export const CustomSeparatorAndCollapsed: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <bw-breadcrumb separator="/">
          <bw-breadcrumb-item>Home</bw-breadcrumb-item>
          <bw-breadcrumb-item>Grants</bw-breadcrumb-item>
          <bw-breadcrumb-item [current]="true">Proposal 2026</bw-breadcrumb-item>
        </bw-breadcrumb>

        <bw-breadcrumb [maxItems]="3">
          <bw-breadcrumb-item>Workspace</bw-breadcrumb-item>
          <bw-breadcrumb-item>Programs</bw-breadcrumb-item>
          <bw-breadcrumb-item>Education</bw-breadcrumb-item>
          <bw-breadcrumb-item>Forms</bw-breadcrumb-item>
          <bw-breadcrumb-item [current]="true">Eligibility Quiz</bw-breadcrumb-item>
        </bw-breadcrumb>
      </div>
    `,
  }),
};
