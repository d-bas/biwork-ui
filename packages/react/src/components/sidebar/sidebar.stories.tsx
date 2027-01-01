import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  IconBolt,
  IconCopy,
  IconEye,
  IconLink,
  IconPlus,
  IconSearch,
  IconSettings,
} from '@tabler/icons-react';
import { Avatar } from '../avatar/index.js';
import { Icon } from '../icon/index.js';
import {
  SideBar,
  SideBarContent,
  SideBarDivider,
  SideBarFooter,
  SideBarGroup,
  SideBarHeader,
  SideBarItem,
  SideBarLayout,
  SideBarMain,
  SideBarToggle,
} from './sidebar.js';

const meta = {
  title: 'Layout/SideBar',
  component: SideBar,
  tags: ['autodocs'],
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
} satisfies Meta<typeof SideBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullFeatured: Story = {
  render: (args) => {
    const [active, setActive] = useState('dashboard');
    const [collapsed, setCollapsed] = useState(false);

    return (
      <div
        style={{
          height: '32rem',
          border: '1px solid var(--bw-color-border)',
          borderRadius: 'var(--bw-radius-xl)',
          overflow: 'hidden',
          backgroundColor: 'var(--bw-color-background)',
        }}
      >
        <SideBarLayout>
          <SideBar {...args} collapsed={collapsed} onCollapsedChange={setCollapsed}>
            <SideBarHeader>
              <div
                style={{
                  width: '1.875rem',
                  height: '1.875rem',
                  borderRadius: '0.5rem',
                  backgroundColor: 'var(--bw-color-primary)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  flexShrink: 0,
                }}
              >
                B
              </div>
              <div className="bw-sidebar__hide-collapsed" style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>BiWork</div>
                <div style={{ fontSize: '0.6875rem', color: 'var(--bw-color-foreground-muted)' }}>
                  Design System
                </div>
              </div>
              <div className="bw-sidebar__hide-collapsed">
                <SideBarToggle />
              </div>
            </SideBarHeader>

            <SideBarContent>
              <SideBarGroup heading="Workspace">
                <SideBarItem
                  label="Overview"
                  icon={<Icon icon={IconEye} />}
                  active={active === 'dashboard'}
                  onClick={() => setActive('dashboard')}
                />
                <SideBarItem
                  label="Search"
                  icon={<Icon icon={IconSearch} />}
                  active={active === 'search'}
                  onClick={() => setActive('search')}
                />
                <SideBarItem
                  label="Forms"
                  icon={<Icon icon={IconCopy} />}
                  badge={12}
                  defaultExpanded
                >
                  <SideBarItem
                    label="Eligibility Quiz"
                    active={active === 'quiz'}
                    onClick={() => setActive('quiz')}
                  />
                  <SideBarItem
                    label="Grant Proposal"
                    active={active === 'grant'}
                    onClick={() => setActive('grant')}
                  />
                </SideBarItem>
              </SideBarGroup>

              <SideBarDivider />

              <SideBarGroup heading="Automation" collapsible>
                <SideBarItem
                  label="Rules"
                  icon={<Icon icon={IconBolt} />}
                  badge={3}
                  active={active === 'rules'}
                  onClick={() => setActive('rules')}
                />
                <SideBarItem
                  label="Integrations"
                  icon={<Icon icon={IconLink} />}
                  active={active === 'integrations'}
                  onClick={() => setActive('integrations')}
                />
                <SideBarItem label="New Flow" icon={<Icon icon={IconPlus} />} disabled />
              </SideBarGroup>
            </SideBarContent>

            <SideBarFooter>
              <SideBarItem
                label="Settings"
                icon={<Icon icon={IconSettings} />}
                active={active === 'settings'}
                onClick={() => setActive('settings')}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  padding: '0.375rem 0.5rem',
                }}
              >
                <Avatar name="Alex Morgan" size="sm" status="online" />
                <div className="bw-sidebar__hide-collapsed" style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    Alex Morgan
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--bw-color-foreground-muted)' }}>
                    Admin
                  </div>
                </div>
              </div>
            </SideBarFooter>
          </SideBar>

          <SideBarMain style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.125rem' }}>Active route: {active}</h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.875rem',
                color: 'var(--bw-color-foreground-secondary)',
              }}
            >
              Collapse the sidebar using the edge button or header toggle. With{' '}
              <code>expandOnHover</code> enabled, moving your cursor over the collapsed icon rail
              smoothly expands it in <strong>{args.hoverMode}</strong> mode. Drag the inner border
              to resize when expanded.
            </p>
          </SideBarMain>
        </SideBarLayout>
      </div>
    );
  },
};

export const CollapsedWithHoverExpand: Story = {
  render: () => (
    <div
      style={{
        height: '24rem',
        border: '1px solid var(--bw-color-border)',
        borderRadius: 'var(--bw-radius-xl)',
        overflow: 'hidden',
        backgroundColor: 'var(--bw-color-background)',
      }}
    >
      <SideBarLayout>
        <SideBar defaultCollapsed expandOnHover hoverMode="overlay" variant="floating">
          <SideBarHeader>
            <div
              style={{
                width: '1.75rem',
                height: '1.75rem',
                borderRadius: '0.5rem',
                backgroundColor: 'var(--bw-color-primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8125rem',
                flexShrink: 0,
              }}
            >
              B
            </div>
            <span className="bw-sidebar__hide-collapsed" style={{ fontWeight: 600 }}>
              BiWork
            </span>
          </SideBarHeader>
          <SideBarContent>
            <SideBarItem label="Overview" icon={<Icon icon={IconEye} />} active />
            <SideBarItem label="Automation" icon={<Icon icon={IconBolt} />} badge={4} />
            <SideBarItem label="Integrations" icon={<Icon icon={IconLink} />} />
          </SideBarContent>
          <SideBarFooter>
            <SideBarItem label="Settings" icon={<Icon icon={IconSettings} />} />
          </SideBarFooter>
        </SideBar>
        <SideBarMain style={{ padding: '1.5rem' }}>
          <p
            style={{
              margin: 0,
              fontSize: '0.875rem',
              color: 'var(--bw-color-foreground-secondary)',
            }}
          >
            Hover over the floating icon rail on the left to expand it smoothly over this content.
          </p>
        </SideBarMain>
      </SideBarLayout>
    </div>
  ),
};

export const AccordionNested: Story = {
  render: () => {
    const [active, setActive] = useState('clients:all');
    const [expanded, setExpanded] = useState<string | null>('clients');

    return (
      <div
        style={{
          height: '28rem',
          border: '1px solid var(--bw-color-border)',
          borderRadius: 'var(--bw-radius-xl)',
          overflow: 'hidden',
          backgroundColor: 'var(--bw-color-background)',
        }}
      >
        <SideBarLayout>
          <SideBar width={256}>
            <SideBarContent>
              <SideBarGroup
                heading="Sections"
                accordion
                expandedValue={expanded}
                onExpandedValueChange={setExpanded}
              >
                <SideBarItem
                  value="clients"
                  label="Clients"
                  icon={<Icon icon={IconEye} />}
                  active={active.startsWith('clients')}
                  onClick={() => setActive('clients:all')}
                >
                  <SideBarItem
                    label="All clients"
                    badge={24}
                    active={active === 'clients:all'}
                    onClick={() => setActive('clients:all')}
                  />
                  <SideBarItem
                    label="VIP"
                    badge={6}
                    active={active === 'clients:vip'}
                    onClick={() => setActive('clients:vip')}
                  />
                  <SideBarItem
                    label="Corporate"
                    badge={8}
                    active={active === 'clients:corp'}
                    onClick={() => setActive('clients:corp')}
                  />
                </SideBarItem>
                <SideBarItem
                  value="employees"
                  label="Employees"
                  icon={<Icon icon={IconCopy} />}
                  active={active.startsWith('employees')}
                  onClick={() => setActive('employees:all')}
                >
                  <SideBarItem
                    label="All employees"
                    badge={12}
                    active={active === 'employees:all'}
                    onClick={() => setActive('employees:all')}
                  />
                  <SideBarItem
                    label="Instructors"
                    badge={7}
                    active={active === 'employees:inst'}
                    onClick={() => setActive('employees:inst')}
                  />
                </SideBarItem>
                <SideBarItem
                  value="settings"
                  label="Settings"
                  icon={<Icon icon={IconSettings} />}
                  active={active === 'settings'}
                  onClick={() => setActive('settings')}
                />
              </SideBarGroup>
            </SideBarContent>
          </SideBar>
          <SideBarMain style={{ padding: '1.5rem' }}>
            <p
              style={{
                margin: 0,
                fontSize: '0.875rem',
                color: 'var(--bw-color-foreground-secondary)',
              }}
            >
              Active item: <strong>{active}</strong> · Open section:{' '}
              <strong>{expanded ?? 'none'}</strong>
            </p>
          </SideBarMain>
        </SideBarLayout>
      </div>
    );
  },
};
