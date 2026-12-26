import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwIconComponent } from '@biwork/angular/icon';
import {
  BwTabComponent,
  BwTabListComponent,
  BwTabPanelComponent,
  BwTabsComponent,
} from './tabs.component';

const meta: Meta<BwTabsComponent> = {
  title: 'Layout/Tabs',
  component: BwTabsComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwTabsComponent,
        BwTabListComponent,
        BwTabComponent,
        BwTabPanelComponent,
        BwBadgeComponent,
        BwIconComponent,
      ],
    }),
  ],
  args: {
    value: 'questions',
    orientation: 'horizontal',
    variant: 'underline',
    size: 'md',
    fullWidth: false,
  },
  argTypes: {
    orientation: {
      control: 'radio',
      options: ['horizontal', 'vertical'],
    },
    variant: {
      control: 'select',
      options: ['underline', 'pill', 'segmented'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<BwTabsComponent>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <bw-tabs [(value)]="value" [orientation]="orientation" [variant]="variant" [size]="size" [fullWidth]="fullWidth">
        <bw-tab-list>
          <bw-tab value="questions">
            <bw-icon bwTabIcon name="eye" />
            Questions
          </bw-tab>
          <bw-tab value="logic">
            <bw-icon bwTabIcon name="bolt" />
            Logic
            <bw-badge bwTabEnd size="sm">3</bw-badge>
          </bw-tab>
          <bw-tab value="linking">
            <bw-icon bwTabIcon name="link" />
            Linking
          </bw-tab>
          <bw-tab value="settings">
            <bw-icon bwTabIcon name="settings" />
            Settings
          </bw-tab>
        </bw-tab-list>
        <bw-tab-panel value="questions">Build form fields and preview layout.</bw-tab-panel>
        <bw-tab-panel value="logic">Configure conditional visibility rules.</bw-tab-panel>
        <bw-tab-panel value="linking">Map answers to proposal records.</bw-tab-panel>
        <bw-tab-panel value="settings">Authentication, limits, and notifications.</bw-tab-panel>
      </bw-tabs>
    `,
  }),
};

export const ScrollableHorizontal: Story = {
  render: () => ({
    props: {
      active: 'tab-1',
      items: Array.from({ length: 14 }, (_, i) => ({
        value: `tab-${i + 1}`,
        label: `Section ${i + 1}`,
      })),
    },
    template: `
      <div style="max-width: 460px;">
        <bw-tabs [(value)]="active" variant="pill">
          <bw-tab-list>
            @for (item of items; track item.value) {
              <bw-tab [value]="item.value">
                <bw-icon bwTabIcon name="settings" />
                {{ item.label }}
              </bw-tab>
            }
          </bw-tab-list>
          @for (item of items; track item.value) {
            <bw-tab-panel [value]="item.value">
              Content for <strong>{{ item.label }}</strong>
            </bw-tab-panel>
          }
        </bw-tabs>
      </div>
    `,
  }),
};

export const VerticalAndSegmented: Story = {
  render: () => ({
    props: { vTab: 'general', sTab: 'day' },
    template: `
      <div style="display: flex; flex-direction: column; gap: 2rem;">
        <bw-tabs orientation="vertical" [(value)]="vTab" variant="underline">
          <bw-tab-list [maxHeight]="170">
            <bw-tab value="general">
              <bw-icon bwTabIcon name="settings" />
              General
            </bw-tab>
            <bw-tab value="logic">
              <bw-icon bwTabIcon name="bolt" />
              Conditional Logic
            </bw-tab>
            <bw-tab value="links">
              <bw-icon bwTabIcon name="link" />
              Linking
            </bw-tab>
            <bw-tab value="preview">
              <bw-icon bwTabIcon name="eye" />
              Preview
            </bw-tab>
            <bw-tab value="disabled" [disabled]="true">Locked</bw-tab>
          </bw-tab-list>
          <bw-tab-panel value="general">General workspace configuration.</bw-tab-panel>
          <bw-tab-panel value="logic">Conditional branching rules.</bw-tab-panel>
          <bw-tab-panel value="links">External data source linking.</bw-tab-panel>
          <bw-tab-panel value="preview">Live grantee preview.</bw-tab-panel>
        </bw-tabs>

        <div style="max-width: 420px;">
          <bw-tabs [(value)]="sTab" variant="segmented" [fullWidth]="true" size="sm">
            <bw-tab-list>
              <bw-tab value="day">Day</bw-tab>
              <bw-tab value="week">Week</bw-tab>
              <bw-tab value="month">Month</bw-tab>
            </bw-tab-list>
            <bw-tab-panel value="day">Daily analytics summary.</bw-tab-panel>
            <bw-tab-panel value="week">Weekly analytics summary.</bw-tab-panel>
            <bw-tab-panel value="month">Monthly analytics summary.</bw-tab-panel>
          </bw-tabs>
        </div>
      </div>
    `,
  }),
};
