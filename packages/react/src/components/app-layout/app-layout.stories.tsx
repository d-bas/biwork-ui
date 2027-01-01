import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconBolt,
  IconCheck,
  IconInfoCircle,
  IconPlus,
  IconSearch,
  IconSettings,
} from '@tabler/icons-react';
import { Alert } from '../alert/index.js';
import { Avatar } from '../avatar/index.js';
import { Badge } from '../badge/index.js';
import { Button } from '../button/index.js';
import { Icon } from '../icon/index.js';
import { InputField } from '../input-field/index.js';
import { Kbd } from '../kbd/index.js';
import {
  SideBar,
  SideBarContent,
  SideBarDivider,
  SideBarFooter,
  SideBarGroup,
  SideBarHeader,
  SideBarItem,
  SideBarToggle,
} from '../sidebar/index.js';
import { Status } from '../status/index.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/index.js';
import {
  AppLayout,
  AppLayoutContent,
  AppLayoutFooter,
  AppLayoutMain,
  AppLayoutSidebar,
  AppLayoutTopbar,
  PageHeader,
} from './app-layout.js';

const SERVICE_ROWS = [
  { name: 'payments-api', region: 'eu-west-1', version: 'v2.14.3', latency: '42 ms', status: 'Healthy', tone: 'success' as const },
  { name: 'notifications-worker', region: 'us-east-1', version: 'v1.9.0', latency: '118 ms', status: 'Degraded', tone: 'warning' as const },
  { name: 'search-indexer', region: 'eu-central-1', version: 'v3.2.1', latency: '29 ms', status: 'Healthy', tone: 'success' as const },
  { name: 'webhook-relay', region: 'ap-southeast-1', version: 'v1.4.8', latency: '64 ms', status: 'Healthy', tone: 'success' as const },
  { name: 'pdf-renderer', region: 'us-west-2', version: 'v0.18.2', latency: '312 ms', status: 'Retrying', tone: 'error' as const },
];

const FOOTER_LINKS = [
  { label: 'Docs', href: '#docs' },
  { label: 'Status', href: '#status' },
  { label: 'Security', href: '#security' },
  { label: 'Privacy', href: '#privacy' },
];

const meta = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    embedded: true,
    sidebarHidden: false,
  },
} satisfies Meta<typeof AppLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const [active, setActive] = useState('services');
    const [collapsed, setCollapsed] = useState(false);

    return (
      <div style={{ padding: '1rem' }}>
        <AppLayout {...args}>
          <AppLayoutSidebar>
            <SideBar
              width={248}
              collapsedWidth={64}
              collapsed={collapsed}
              onCollapsedChange={setCollapsed}
              expandOnHover
              hoverMode="overlay"
              resizable
            >
              <SideBarHeader>
                <span
                  style={{
                    width: '1.75rem',
                    height: '1.75rem',
                    borderRadius: 'var(--bw-radius-sm)',
                    backgroundColor: 'var(--bw-color-primary)',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    flexShrink: 0,
                  }}
                >
                  N
                </span>
                <div className="bw-sidebar__hide-collapsed" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
                    Northstar Ops
                  </div>
                </div>
                <div className="bw-sidebar__hide-collapsed">
                  <SideBarToggle />
                </div>
              </SideBarHeader>

              <SideBarContent>
                <div className="bw-sidebar__hide-collapsed" style={{ width: '100%' }}>
                  <InputField
                    size="sm"
                    placeholder="Quick search..."
                    prefix={<Icon icon={IconSearch} />}
                    suffix={<Kbd>Ctrl K</Kbd>}
                  />
                </div>

                <SideBarGroup heading="Platform">
                  <SideBarItem
                    label="Overview"
                    icon={<Icon icon={IconInfoCircle} />}
                    active={active === 'overview'}
                    onClick={() => setActive('overview')}
                  />
                  <SideBarItem
                    label="Metrics"
                    icon={<Icon icon={IconBolt} />}
                    badge="Live"
                    active={active === 'metrics'}
                    onClick={() => setActive('metrics')}
                  />
                </SideBarGroup>

                <SideBarDivider />

                <SideBarGroup heading="Cluster" collapsible>
                  <SideBarItem
                    label="Services"
                    icon={<Icon icon={IconSettings} />}
                    badge={5}
                    active={active === 'services'}
                    onClick={() => setActive('services')}
                  />
                  <SideBarItem
                    label="Deployments"
                    icon={<Icon icon={IconCheck} />}
                    active={active === 'deployments'}
                    onClick={() => setActive('deployments')}
                  />
                </SideBarGroup>
              </SideBarContent>

              <SideBarFooter>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.25rem 0.375rem', width: '100%', boxSizing: 'border-box' }}>
                  <Avatar name="Noa Cohen" size="xs" status="online" />
                  <div className="bw-sidebar__hide-collapsed" style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      Noa Cohen
                    </div>
                    <div style={{ fontSize: '0.6875rem', color: 'var(--bw-color-foreground-muted)', whiteSpace: 'nowrap' }}>
                      SRE Lead
                    </div>
                  </div>
                </div>
              </SideBarFooter>
            </SideBar>
          </AppLayoutSidebar>

          <AppLayoutMain>
            <AppLayoutTopbar
              start={
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>prod-cluster-01</span>
                  <Badge size="sm" color="success">active</Badge>
                </div>
              }
              end={
                <>
                  <Button variant="ghost" size="sm">Help</Button>
                  <Avatar name="Noa Cohen" size="xs" status="online" />
                </>
              }
            />

            <AppLayoutContent maxWidth="xl">
              <PageHeader
                title="Services Overview"
                description="Monitor deployments, regional latency, and health checks across your production cluster."
                actions={
                  <>
                    <Badge color="neutral" size="md">Region: Multi</Badge>
                    <Button variant="secondary" size="sm">Runbook</Button>
                  </>
                }
              />

              <Alert tone="info" variant="soft" title="Release window notice">
                Scheduled maintenance for <strong>pdf-renderer</strong> starts tomorrow at 02:00 UTC with zero expected downtime.
              </Alert>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ width: 'min(20rem, 100%)' }}>
                  <InputField size="sm" placeholder="Filter services..." prefix={<Icon icon={IconSearch} />} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Button variant="secondary" size="sm">Export CSV</Button>
                  <Button variant="primary" size="sm" iconStart={<Icon icon={IconPlus} />}>
                    Deploy service
                  </Button>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead align="end">P95 Latency</TableHead>
                    <TableHead>Health</TableHead>
                    <TableHead align="end">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SERVICE_ROWS.map((row) => (
                    <TableRow key={row.name}>
                      <TableCell style={{ fontWeight: 500 }}>{row.name}</TableCell>
                      <TableCell>{row.region}</TableCell>
                      <TableCell style={{ fontVariantNumeric: 'tabular-nums' }}>{row.version}</TableCell>
                      <TableCell align="end" style={{ fontVariantNumeric: 'tabular-nums' }}>{row.latency}</TableCell>
                      <TableCell><Status tone={row.tone}>{row.status}</Status></TableCell>
                      <TableCell align="end"><Button variant="ghost" size="sm">Inspect</Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AppLayoutContent>

            <AppLayoutFooter links={FOOTER_LINKS} copyright="© 2026 Northstar Cloud" />
          </AppLayoutMain>
        </AppLayout>
      </div>
    );
  },
};
