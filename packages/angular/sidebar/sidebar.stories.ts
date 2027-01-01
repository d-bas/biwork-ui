import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAvatarComponent } from '@biwork/angular/avatar';
import { BwIconComponent } from '@biwork/angular/icon';
import {
  BwSideBarComponent,
  BwSideBarContentComponent,
  BwSideBarDividerComponent,
  BwSideBarFooterComponent,
  BwSideBarGroupComponent,
  BwSideBarHeaderComponent,
  BwSideBarItemComponent,
  BwSideBarLayoutComponent,
  BwSideBarMainComponent,
  BwSideBarToggleComponent,
} from './sidebar.component';

const meta: Meta<BwSideBarComponent> = {
  title: 'Layout/SideBar',
  component: BwSideBarComponent,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({
      imports: [
        BwSideBarLayoutComponent,
        BwSideBarMainComponent,
        BwSideBarComponent,
        BwSideBarHeaderComponent,
        BwSideBarContentComponent,
        BwSideBarFooterComponent,
        BwSideBarGroupComponent,
        BwSideBarItemComponent,
        BwSideBarDividerComponent,
        BwSideBarToggleComponent,
        BwAvatarComponent,
        BwIconComponent,
      ],
    }),
  ],
  args: {
    side: 'left',
    variant: 'surface',
    hoverMode: 'overlay',
    expandOnHover: true,
    showToggle: false,
    resizable: true,
  },
  argTypes: {
    side: { control: 'select', options: ['left', 'right'] },
    variant: { control: 'select', options: ['surface', 'subtle', 'floating', 'bordered'] },
    hoverMode: { control: 'select', options: ['overlay', 'push'] },
  },
};

export default meta;
type Story = StoryObj<BwSideBarComponent>;

export const FullFeatured: Story = {
  render: (args) => ({
    props: { ...args, active: 'dashboard', collapsed: false },
    template: `
      <div
        style="height: 32rem; border: 1px solid var(--bw-color-border); border-radius: var(--bw-radius-xl); overflow: hidden; background-color: var(--bw-color-background);"
      >
        <bw-sidebar-layout>
          <bw-sidebar
            [side]="side"
            [variant]="variant"
            [hoverMode]="hoverMode"
            [expandOnHover]="expandOnHover"
            [showToggle]="showToggle"
            [resizable]="resizable"
            [(collapsed)]="collapsed"
          >
            <bw-sidebar-header>
              <div
                style="width: 1.875rem; height: 1.875rem; border-radius: 0.5rem; background-color: var(--bw-color-primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; flex-shrink: 0;"
              >
                B
              </div>
              <div class="bw-sidebar__hide-collapsed" style="flex: 1; min-width: 0;">
                <div style="font-weight: 600; font-size: 0.875rem;">BiWork</div>
                <div style="font-size: 0.6875rem; color: var(--bw-color-foreground-muted);">Design System</div>
              </div>
              <div class="bw-sidebar__hide-collapsed">
                <bw-sidebar-toggle />
              </div>
            </bw-sidebar-header>

            <bw-sidebar-content>
              <bw-sidebar-group heading="Workspace">
                <bw-sidebar-item label="Overview" [active]="active === 'dashboard'" (itemClick)="active = 'dashboard'">
                  <bw-icon bwSideBarIcon name="eye" />
                </bw-sidebar-item>
                <bw-sidebar-item label="Search" [active]="active === 'search'" (itemClick)="active = 'search'">
                  <bw-icon bwSideBarIcon name="search" />
                </bw-sidebar-item>
                <bw-sidebar-item label="Forms" [badge]="12" [expanded]="true">
                  <bw-icon bwSideBarIcon name="copy" />
                  <bw-sidebar-item label="Eligibility Quiz" [active]="active === 'quiz'" (itemClick)="active = 'quiz'" />
                  <bw-sidebar-item label="Grant Proposal" [active]="active === 'grant'" (itemClick)="active = 'grant'" />
                </bw-sidebar-item>
              </bw-sidebar-group>

              <bw-sidebar-divider />

              <bw-sidebar-group heading="Automation" [collapsible]="true">
                <bw-sidebar-item label="Rules" [badge]="3" [active]="active === 'rules'" (itemClick)="active = 'rules'">
                  <bw-icon bwSideBarIcon name="bolt" />
                </bw-sidebar-item>
                <bw-sidebar-item label="Integrations" [active]="active === 'integrations'" (itemClick)="active = 'integrations'">
                  <bw-icon bwSideBarIcon name="link" />
                </bw-sidebar-item>
                <bw-sidebar-item label="New Flow" [disabled]="true">
                  <bw-icon bwSideBarIcon name="plus" />
                </bw-sidebar-item>
              </bw-sidebar-group>
            </bw-sidebar-content>

            <bw-sidebar-footer>
              <bw-sidebar-item label="Settings" [active]="active === 'settings'" (itemClick)="active = 'settings'">
                <bw-icon bwSideBarIcon name="settings" />
              </bw-sidebar-item>
              <div style="display: flex; align-items: center; gap: 0.625rem; padding: 0.375rem 0.5rem;">
                <bw-avatar name="Alex Morgan" size="sm" status="online" />
                <div class="bw-sidebar__hide-collapsed" style="min-width: 0;">
                  <div style="font-size: 0.8125rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    Alex Morgan
                  </div>
                  <div style="font-size: 0.6875rem; color: var(--bw-color-foreground-muted);">Admin</div>
                </div>
              </div>
            </bw-sidebar-footer>
          </bw-sidebar>

          <bw-sidebar-main style="padding: 1.5rem;">
            <h3 style="margin: 0 0 0.5rem; font-size: 1.125rem;">Active route: {{ active }}</h3>
            <p style="margin: 0; font-size: 0.875rem; color: var(--bw-color-foreground-secondary);">
              Collapse the sidebar using the edge button or header toggle. With
              <code>expandOnHover</code> enabled, moving your cursor over the collapsed icon rail
              smoothly expands it in <strong>{{ hoverMode }}</strong> mode. Drag the inner border
              to resize when expanded.
            </p>
          </bw-sidebar-main>
        </bw-sidebar-layout>
      </div>
    `,
  }),
};

export const CollapsedWithHoverExpand: Story = {
  render: () => ({
    template: `
      <div
        style="height: 24rem; border: 1px solid var(--bw-color-border); border-radius: var(--bw-radius-xl); overflow: hidden; background-color: var(--bw-color-background);"
      >
        <bw-sidebar-layout>
          <bw-sidebar [collapsed]="true" [expandOnHover]="true" hoverMode="overlay" variant="floating">
            <bw-sidebar-header>
              <div
                style="width: 1.75rem; height: 1.75rem; border-radius: 0.5rem; background-color: var(--bw-color-primary); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8125rem; flex-shrink: 0;"
              >
                B
              </div>
              <span class="bw-sidebar__hide-collapsed" style="font-weight: 600;">BiWork</span>
            </bw-sidebar-header>
            <bw-sidebar-content>
              <bw-sidebar-item label="Overview" [active]="true">
                <bw-icon bwSideBarIcon name="eye" />
              </bw-sidebar-item>
              <bw-sidebar-item label="Automation" [badge]="4">
                <bw-icon bwSideBarIcon name="bolt" />
              </bw-sidebar-item>
              <bw-sidebar-item label="Integrations">
                <bw-icon bwSideBarIcon name="link" />
              </bw-sidebar-item>
            </bw-sidebar-content>
            <bw-sidebar-footer>
              <bw-sidebar-item label="Settings">
                <bw-icon bwSideBarIcon name="settings" />
              </bw-sidebar-item>
            </bw-sidebar-footer>
          </bw-sidebar>
          <bw-sidebar-main style="padding: 1.5rem;">
            <p style="margin: 0; font-size: 0.875rem; color: var(--bw-color-foreground-secondary);">
              Hover over the floating icon rail on the left to expand it smoothly over this content.
            </p>
          </bw-sidebar-main>
        </bw-sidebar-layout>
      </div>
    `,
  }),
};

export const AccordionNested: Story = {
  render: () => ({
    props: { active: 'clients:all', expanded: 'clients' as string | null },
    template: `
      <div
        style="height: 28rem; border: 1px solid var(--bw-color-border); border-radius: var(--bw-radius-xl); overflow: hidden; background-color: var(--bw-color-background);"
      >
        <bw-sidebar-layout>
          <bw-sidebar [width]="256">
            <bw-sidebar-content>
              <bw-sidebar-group heading="Sections" [accordion]="true" [(expandedValue)]="expanded">
                <bw-sidebar-item value="clients" label="Clients" [active]="active.startsWith('clients')" (itemClick)="active = 'clients:all'">
                  <bw-icon bwSideBarIcon name="eye" />
                  <bw-sidebar-item label="All clients" [badge]="24" [active]="active === 'clients:all'" (itemClick)="active = 'clients:all'" />
                  <bw-sidebar-item label="VIP" [badge]="6" [active]="active === 'clients:vip'" (itemClick)="active = 'clients:vip'" />
                </bw-sidebar-item>
                <bw-sidebar-item value="employees" label="Employees" [active]="active.startsWith('employees')" (itemClick)="active = 'employees:all'">
                  <bw-icon bwSideBarIcon name="copy" />
                  <bw-sidebar-item label="All employees" [badge]="12" [active]="active === 'employees:all'" (itemClick)="active = 'employees:all'" />
                  <bw-sidebar-item label="Instructors" [badge]="7" [active]="active === 'employees:inst'" (itemClick)="active = 'employees:inst'" />
                </bw-sidebar-item>
                <bw-sidebar-item value="settings" label="Settings" [active]="active === 'settings'" (itemClick)="active = 'settings'">
                  <bw-icon bwSideBarIcon name="settings" />
                </bw-sidebar-item>
              </bw-sidebar-group>
            </bw-sidebar-content>
          </bw-sidebar>
          <bw-sidebar-main style="padding: 1.5rem;">
            <p style="margin: 0; font-size: 0.875rem; color: var(--bw-color-foreground-secondary);">
              Active item: <strong>{{ active }}</strong> · Open section: <strong>{{ expanded || 'none' }}</strong>
            </p>
          </bw-sidebar-main>
        </bw-sidebar-layout>
      </div>
    `,
  }),
};
