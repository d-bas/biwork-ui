import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  getAppLayoutClasses,
  getPageHeaderClasses,
  type AppLayoutContentTone,
  type AppLayoutFooterAlign,
  type AppLayoutFooterLink,
  type AppLayoutMaxWidth,
} from '@biwork/core';

interface AppLayoutContextValue {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const AppLayoutContext = createContext<AppLayoutContextValue | null>(null);

export interface AppLayoutProps {
  /** Renders with fixed preview height & rounded border (useful for Storybook/embedded previews). */
  embedded?: boolean;
  /** Hides the sidebar column completely (single-column page). */
  sidebarHidden?: boolean;
  /** Controlled mobile drawer state. */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  className?: string;
  children?: ReactNode;
}

export function AppLayout({
  embedded = false,
  sidebarHidden = false,
  mobileOpen,
  onMobileOpenChange,
  className,
  children,
}: AppLayoutProps) {
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const isMobileOpen = mobileOpen ?? internalMobileOpen;

  const setMobileOpen = (next: boolean) => {
    if (mobileOpen === undefined) setInternalMobileOpen(next);
    onMobileOpenChange?.(next);
  };

  return (
    <AppLayoutContext.Provider value={{ mobileOpen: isMobileOpen, setMobileOpen }}>
      <div
        className={getAppLayoutClasses(className)}
        data-embedded={embedded ? 'true' : undefined}
        data-sidebar-hidden={sidebarHidden ? 'true' : undefined}
        data-mobile-open={isMobileOpen ? 'true' : undefined}
      >
        {children}
        {!sidebarHidden && isMobileOpen && (
          <div
            className="bw-app-layout__backdrop"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </div>
    </AppLayoutContext.Provider>
  );
}

export interface AppLayoutSidebarProps {
  /** Top workspace/account switcher aligned vertically with the Topbar. Omit when nesting SideBar. */
  header?: ReactNode;
  /** Footer slot. Omit when nesting SideBar. */
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function AppLayoutSidebar({
  header,
  footer,
  className,
  children,
}: AppLayoutSidebarProps) {
  return (
    <aside className={className ? `bw-app-layout__sidebar ${className}` : 'bw-app-layout__sidebar'}>
      {header != null && header !== false && (
        <div className="bw-app-layout__sidebar-header">{header}</div>
      )}
      <div className="bw-app-layout__sidebar-body">{children}</div>
      {footer != null && footer !== false && (
        <div className="bw-app-layout__sidebar-footer">{footer}</div>
      )}
    </aside>
  );
}

export interface AppLayoutMainProps {
  className?: string;
  children?: ReactNode;
}

export function AppLayoutMain({ className, children }: AppLayoutMainProps) {
  return (
    <div className={className ? `bw-app-layout__main ${className}` : 'bw-app-layout__main'}>
      {children}
    </div>
  );
}

export interface AppLayoutTopbarProps {
  start?: ReactNode;
  center?: ReactNode;
  end?: ReactNode;
  /** Shows mobile sidebar drawer toggle button automatically on narrow screens (default `true`). */
  showMenuButton?: boolean;
  className?: string;
  children?: ReactNode;
}

export function AppLayoutTopbar({
  start,
  center,
  end,
  showMenuButton = true,
  className,
  children,
}: AppLayoutTopbarProps) {
  const ctx = useContext(AppLayoutContext);

  return (
    <header className={className ? `bw-app-layout__topbar ${className}` : 'bw-app-layout__topbar'}>
      <div className="bw-app-layout__topbar-start">
        {showMenuButton && ctx && (
          <button
            type="button"
            className="bw-app-layout__menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={ctx.mobileOpen}
            onClick={() => ctx.setMobileOpen(!ctx.mobileOpen)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>
        )}
        {start}
        {children}
      </div>

      {center != null && center !== false && (
        <div className="bw-app-layout__topbar-center">{center}</div>
      )}

      {end != null && end !== false && <div className="bw-app-layout__topbar-end">{end}</div>}
    </header>
  );
}

export interface AppLayoutContentProps {
  maxWidth?: AppLayoutMaxWidth;
  tone?: AppLayoutContentTone;
  className?: string;
  children?: ReactNode;
}

export function AppLayoutContent({
  maxWidth = 'xl',
  tone = 'surface',
  className,
  children,
}: AppLayoutContentProps) {
  return (
    <main
      className={className ? `bw-app-layout__content ${className}` : 'bw-app-layout__content'}
      data-max-width={maxWidth}
      data-tone={tone}
    >
      <div className="bw-app-layout__content-inner">{children}</div>
    </main>
  );
}

export interface PageHeaderProps {
  breadcrumb?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  breadcrumb,
  title,
  description,
  badge,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div className={getPageHeaderClasses(className)}>
      {breadcrumb != null && breadcrumb !== false && (
        <div className="bw-page-header__breadcrumb">{breadcrumb}</div>
      )}
      <div className="bw-page-header__row">
        <div className="bw-page-header__titles">
          <div className="bw-page-header__title-line">
            <h1 className="bw-page-header__title">{title}</h1>
            {badge}
          </div>
          {description != null && description !== false && (
            <p className="bw-page-header__description">{description}</p>
          )}
        </div>
        {actions != null && actions !== false && (
          <div className="bw-page-header__actions">{actions}</div>
        )}
      </div>
    </div>
  );
}

export interface AppLayoutFooterProps {
  links?: ReadonlyArray<AppLayoutFooterLink>;
  copyright?: ReactNode;
  align?: AppLayoutFooterAlign;
  className?: string;
  children?: ReactNode;
}

export function AppLayoutFooter({
  links,
  copyright,
  align = 'center',
  className,
  children,
}: AppLayoutFooterProps) {
  return (
    <footer
      className={className ? `bw-app-layout__footer ${className}` : 'bw-app-layout__footer'}
      data-align={align}
    >
      {links && links.length > 0 && (
        <nav className="bw-app-layout__footer-links" aria-label="Footer links">
          {links.map((link, idx) => (
            <span key={link.label} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.875rem' }}>
              <a
                className="bw-app-layout__footer-link"
                href={link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noreferrer' : undefined}
              >
                {link.label}
              </a>
              {idx < links.length - 1 && <span className="bw-app-layout__footer-sep" aria-hidden="true" />}
            </span>
          ))}
        </nav>
      )}
      {children}
      {copyright != null && copyright !== false && <span>{copyright}</span>}
    </footer>
  );
}
