import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular';
import { BwAlertComponent } from '@biwork/angular/alert';
import { BwAvatarComponent } from '@biwork/angular/avatar';
import { BwBadgeComponent } from '@biwork/angular/badge';
import { BwButtonComponent } from '@biwork/angular/button';
import { BwIconComponent } from '@biwork/angular/icon';
import { BwInputFieldComponent } from '@biwork/angular/input-field';
import { BwKbdComponent } from '@biwork/angular/kbd';
import {
  BwSideBarComponent,
  BwSideBarContentComponent,
  BwSideBarDividerComponent,
  BwSideBarFooterComponent,
  BwSideBarGroupComponent,
  BwSideBarHeaderComponent,
  BwSideBarItemComponent,
  BwSideBarToggleComponent,
} from '@biwork/angular/sidebar';
import { BwStatusComponent } from '@biwork/angular/status';
import { BwTableComponent } from '@biwork/angular/table';
import {
  BwAppLayoutComponent,
  BwAppLayoutContentComponent,
  BwAppLayoutFooterComponent,
  BwAppLayoutMainComponent,
  BwAppLayoutSidebarComponent,
  BwAppLayoutTopbarComponent,
  BwPageHeaderComponent,
} from './app-layout.component';

const SERVICE_ROWS = [
  {
    name: 'payments-api',
    region: 'eu-west-1',
    version: 'v2.14.3',
    latency: '42 ms',
    status: 'Healthy',
    tone: 'success',
  },
  {
    name: 'notifications-worker',
    region: 'us-east-1',
    version: 'v1.9.0',
    latency: '118 ms',
    status: 'Degraded',
    tone: 'warning',
  },
  {
    name: 'search-indexer',
    region: 'eu-central-1',
    version: 'v3.2.1',
    latency: '29 ms',
    status: 'Healthy',
    tone: 'success',
  },
  {
    name: 'webhook-relay',
    region: 'ap-southeast-1',
    version: 'v1.4.8',
    latency: '64 ms',
    status: 'Healthy',
    tone: 'success',
  },
  {
    name: 'pdf-renderer',
    region: 'us-west-2',
    version: 'v0.18.2',
    latency: '312 ms',
    status: 'Retrying',
    tone: 'error',
  },
];

const FOOTER_LINKS = [
  { label: 'Docs', href: '#docs' },
  { label: 'Status', href: '#status' },
  { label: 'Security', href: '#security' },
  { label: 'Privacy', href: '#privacy' },
];

const meta: Meta<BwAppLayoutComponent> = {
  title: 'Layout/AppLayout',
  component: BwAppLayoutComponent,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    moduleMetadata({
      imports: [
        BwAppLayoutComponent,
        BwAppLayoutSidebarComponent,
        BwAppLayoutMainComponent,
        BwAppLayoutTopbarComponent,
        BwAppLayoutContentComponent,
        BwPageHeaderComponent,
        BwAppLayoutFooterComponent,
        BwAlertComponent,
        BwAvatarComponent,
        BwBadgeComponent,
        BwButtonComponent,
        BwIconComponent,
        BwInputFieldComponent,
        BwKbdComponent,
        BwSideBarComponent,
        BwSideBarHeaderComponent,
        BwSideBarContentComponent,
        BwSideBarFooterComponent,
        BwSideBarGroupComponent,
        BwSideBarItemComponent,
        BwSideBarDividerComponent,
        BwSideBarToggleComponent,
        BwStatusComponent,
        BwTableComponent,
      ],
    }),
  ],
  args: {
    embedded: true,
    sidebarHidden: false,
  },
};

export default meta;
type Story = StoryObj<BwAppLayoutComponent>;

export const Default: Story = {
  render: (args) => ({
    props: {
      ...args,
      active: 'services',
      collapsed: false,
      rows: SERVICE_ROWS,
      footerLinks: FOOTER_LINKS,
    },
    template: `
      <div style="padding: 1rem;">
        <bw-app-layout [embedded]="embedded" [sidebarHidden]="sidebarHidden">
          <bw-app-layout-sidebar>
            <bw-sidebar
              [width]="248"
              [collapsedWidth]="64"
              [(collapsed)]="collapsed"
              [expandOnHover]="true"
              hoverMode="overlay"
              [resizable]="true"
            >
              <bw-sidebar-header>
                <span
                  style="width: 1.75rem; height: 1.75rem; border-radius: var(--bw-radius-sm); background-color: var(--bw-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8125rem; flex-shrink: 0;"
                >N</span>
                <div class="bw-sidebar__hide-collapsed" style="flex: 1; min-width: 0;">
                  <div style="font-weight: 600; font-size: 0.875rem; white-space: nowrap;">Northstar Ops</div>
                </div>
                <div class="bw-sidebar__hide-collapsed">
                  <bw-sidebar-toggle />
                </div>
              </bw-sidebar-header>

              <bw-sidebar-content>
                <div class="bw-sidebar__hide-collapsed" style="width: 100%;">
                  <bw-input-field size="sm" placeholder="Quick search...">
                    <bw-icon bwPrefix name="search" />
                    <bw-kbd bwSuffix>Ctrl K</bw-kbd>
                  </bw-input-field>
                </div>

                <bw-sidebar-group heading="Platform">
                  <bw-sidebar-item label="Overview" [active]="active === 'overview'" (itemClick)="active = 'overview'">
                    <bw-icon bwSideBarIcon name="info-circle" />
                  </bw-sidebar-item>
                  <bw-sidebar-item label="Metrics" badge="Live" [active]="active === 'metrics'" (itemClick)="active = 'metrics'">
                    <bw-icon bwSideBarIcon name="bolt" />
                  </bw-sidebar-item>
                </bw-sidebar-group>

                <bw-sidebar-divider />

                <bw-sidebar-group heading="Cluster" [collapsible]="true">
                  <bw-sidebar-item label="Services" [badge]="5" [active]="active === 'services'" (itemClick)="active = 'services'">
                    <bw-icon bwSideBarIcon name="settings" />
                  </bw-sidebar-item>
                  <bw-sidebar-item label="Deployments" [active]="active === 'deployments'" (itemClick)="active = 'deployments'">
                    <bw-icon bwSideBarIcon name="check" />
                  </bw-sidebar-item>
                </bw-sidebar-group>
              </bw-sidebar-content>

              <bw-sidebar-footer>
                <div style="display: flex; align-items: center; gap: 0.625rem; padding: 0.25rem 0.375rem; width: 100%; box-sizing: border-box;">
                  <bw-avatar name="Noa Cohen" size="xs" status="online" />
                  <div class="bw-sidebar__hide-collapsed" style="min-width: 0; flex: 1;">
                    <div style="font-size: 0.8125rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Noa Cohen</div>
                    <div style="font-size: 0.6875rem; color: var(--bw-color-foreground-muted); white-space: nowrap;">SRE Lead</div>
                  </div>
                </div>
              </bw-sidebar-footer>
            </bw-sidebar>
          </bw-app-layout-sidebar>

          <bw-app-layout-main>
            <bw-app-layout-topbar>
              <div bwTopbarStart style="display: flex; align-items: center; gap: 0.5rem;">
                <span style="font-weight: 600; font-size: 0.875rem;">prod-cluster-01</span>
                <bw-badge size="sm" color="success">active</bw-badge>
              </div>
              <ng-container bwTopbarEnd>
                <bw-button variant="ghost" size="sm">Help</bw-button>
                <bw-avatar name="Noa Cohen" size="xs" status="online" />
              </ng-container>
            </bw-app-layout-topbar>

            <bw-app-layout-content maxWidth="xl">
              <bw-page-header
                title="Services Overview"
                description="Monitor deployments, regional latency, and health checks across your production cluster."
              >
                <ng-container bwPageActions>
                  <bw-badge color="neutral" size="md">Region: Multi</bw-badge>
                  <bw-button variant="secondary" size="sm">Runbook</bw-button>
                </ng-container>
              </bw-page-header>

              <bw-alert tone="info" variant="soft" title="Release window notice">
                Scheduled maintenance for <strong>pdf-renderer</strong> starts tomorrow at 02:00 UTC with zero expected downtime.
              </bw-alert>

              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap;">
                <div style="width: min(20rem, 100%);">
                  <bw-input-field size="sm" placeholder="Filter services...">
                    <bw-icon bwPrefix name="search" />
                  </bw-input-field>
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <bw-button variant="secondary" size="sm">Export CSV</bw-button>
                  <bw-button variant="primary" size="sm">
                    <bw-icon bwStart name="plus" />
                    Deploy service
                  </bw-button>
                </div>
              </div>

              <bw-table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Region</th>
                    <th>Version</th>
                    <th data-align="end">P95 Latency</th>
                    <th>Health</th>
                    <th data-align="end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of rows; track row.name) {
                    <tr>
                      <td style="font-weight: 500;">{{ row.name }}</td>
                      <td>{{ row.region }}</td>
                      <td style="font-variant-numeric: tabular-nums;">{{ row.version }}</td>
                      <td data-align="end" style="font-variant-numeric: tabular-nums;">{{ row.latency }}</td>
                      <td><bw-status [tone]="$any(row.tone)">{{ row.status }}</bw-status></td>
                      <td data-align="end"><bw-button variant="ghost" size="sm">Inspect</bw-button></td>
                    </tr>
                  }
                </tbody>
              </bw-table>
            </bw-app-layout-content>

            <bw-app-layout-footer [links]="footerLinks" copyright="© 2026 Northstar Cloud" />
          </bw-app-layout-main>
        </bw-app-layout>
      </div>
    `,
  }),
};
